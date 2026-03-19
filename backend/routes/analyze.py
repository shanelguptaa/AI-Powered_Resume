from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import jwt, JWTError
from typing import Optional, List
import logging
import urllib.parse

from ai_engine.resume_parser import parse_resume
from ai_engine.ats_scoring import analyze_resume_logic
from ai_engine.resume_generator import generate_optimized_resume, generate_latex_resume_data, compile_latex_code

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter()
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

# Load configuration from environment
SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = "HS256"

async def get_current_user(token: str = Depends(oauth2_scheme)):
    try:
        if not SECRET_KEY:
            raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail="SECRET_KEY is not set")
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        return email
    except JWTError:
        raise HTTPException(status_code=401, detail="Session expired")



# --- 1. Endpoint: Upload & Analyze Resume ---
@router.post("/upload_resume")
async def upload_resume(
    file: UploadFile = File(...),
    job_description: Optional[str] = Form(None),
    current_user: str = Depends(get_current_user)
):
    try:
        file_bytes = await file.read()
        # Parse text from resume
        resume_text = parse_resume(file_bytes, file.filename)
        
        if not resume_text:
            raise HTTPException(status_code=400, detail="Could not extract text from the file.")

        if job_description:
            # 1. First get missing keywords using keyword_matcher just to pass them if needed
            from ai_engine.keyword_matcher import get_missing_keywords
            missing_keywords = get_missing_keywords(resume_text, job_description)

            # 2. Call combined LLM endpoint for full analysis and optimization
            combined_report = generate_latex_resume_data(resume_text, job_description, missing_keywords)

            # Flatten nested structured_data to satisfy frontend Dashboard.jsx mappings
            if isinstance(combined_report, dict) and "structured_data" in combined_report:
                inner = combined_report.get("structured_data", {})
                if isinstance(inner, dict):
                    combined_report.update(inner)

            # Pre-compile LaTeX so frontend doesn't need a separate API call
            from ai_engine.resume_generator import compile_latex_code
            try:
                combined_report["latex_code"] = compile_latex_code(combined_report)
            except Exception as e:
                combined_report["latex_code"] = f"Error compiling LaTeX: {str(e)}"

            return {
                "extracted_text": resume_text,
                "report": combined_report,
                "filename": file.filename
            }



        # Fallback to algorithmic analysis if no job description provided
        analysis_report = analyze_resume_logic(resume_text, "")

        return {
            "extracted_text": resume_text,
            "report": analysis_report,
            "filename": file.filename
        }


    except Exception as e:
        logger.error(f"Upload error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


from pydantic import BaseModel

class GenerationRequest(BaseModel):
    resume_text: str
    job_description: Optional[str] = ""
    missing_keywords: Optional[List[str]] = []
    special_instructions: Optional[str] = ""


# --- 2. Endpoint: Generate Optimized Review/Resume Text ---
@router.post("/generate_resume")
async def generate_resume_endpoint(
    data: GenerationRequest,
    current_user: str = Depends(get_current_user)
):
    try:
        resume_text = data.resume_text
        job_description = data.job_description
        missing_keywords = data.missing_keywords
        special_instructions = data.special_instructions

        if not resume_text:
            raise HTTPException(status_code=400, detail="Missing resume text.")

        # Deliver structured data for UI rendering
        optimized_data = generate_latex_resume_data(resume_text, job_description, missing_keywords, special_instructions)

        # Flatten nested structured_data to satisfy frontend Dashboard.jsx mappings
        if isinstance(optimized_data, dict) and "structured_data" in optimized_data:
            inner = optimized_data.get("structured_data", {})
            if isinstance(inner, dict):
                optimized_data.update(inner)

        # Pre-compile LaTeX so frontend doesn't need a separate API call
        from ai_engine.resume_generator import compile_latex_code
        try:
            optimized_data["latex_code"] = compile_latex_code(optimized_data)
        except Exception as e:
            optimized_data["latex_code"] = f"Error compiling LaTeX: {str(e)}"

        return {
            "optimized_resume": optimized_data
        }



    except Exception as e:
        logger.error(f"Generate resume error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))



# --- 3. Endpoint: Generate LaTeX Code ---
@router.post("/generate_latex")
async def generate_latex_endpoint(
    data: GenerationRequest,
    current_user: str = Depends(get_current_user)
):
    try:
        resume_text = data.resume_text
        job_description = data.job_description
        missing_keywords = data.missing_keywords
        special_instructions = data.special_instructions

        if not resume_text:
            raise HTTPException(status_code=400, detail="Missing resume text.")

        # 1. Generate Structured Data
        structured_data = generate_latex_resume_data(resume_text, job_description, missing_keywords, special_instructions)
        
        # 2. Compile to LaTeX String
        latex_code = compile_latex_code(structured_data)

        return {
            "latex_code": latex_code
        }

    except Exception as e:
        logger.error(f"Generate LaTeX error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))



# --- 4. Endpoint: Search Job Postings ---
@router.post("/search_jobs")
async def search_jobs_endpoint(
    data: GenerationRequest,
    current_user: str = Depends(get_current_user)
):
    try:
        # For search_jobs, we use missing_keywords or we can use resume_text if no keywords
        missing_keywords = data.missing_keywords

        
        # Define some core target roles if missing keywords are skills
        target_skills = missing_keywords if missing_keywords else ["Software Engineer"]
        query = " ".join(target_skills[:3])
        query_encoded = urllib.parse.quote(query)

        # Generate useful job board URLs
        job_links = [
            {
                "platform": "LinkedIn Jobs",
                "url": f"https://www.linkedin.com/jobs/search/?keywords={query_encoded}"
            },
            {
                "platform": "Indeed",
                "url": f"https://www.indeed.com/jobs?q={query_encoded}"
            },
            {
                "platform": "Naukri",
                "url": f"https://www.naukri.com/{query_encoded}-jobs"
            },
            {
                "platform": "Wellfound (AngelList)",
                "url": f"https://wellfound.com/jobs?q={query_encoded}"
            }
        ]

        return {
            "job_links": job_links
        }

    except Exception as e:
        logger.error(f"Search jobs error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))