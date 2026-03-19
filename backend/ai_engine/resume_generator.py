# ai_engine/resume_generator.py

import os
import json
import logging
import requests
from dotenv import load_dotenv
from .latex_templates import LATEX_TEMPLATE_1, format_experience, format_education, format_projects


load_dotenv()

logger = logging.getLogger(__name__)

# Load API Key
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")  # Used for Groq fallback



def call_llm_direct(prompt: str):

    """
    Direct model execution prioritizing OpenAI if present, falling back to Groq.
    """
    # 1. OpenAI Pipeline
    if OPENAI_API_KEY:
        try:
            url = "https://api.openai.com/v1/chat/completions"
            headers = {"Authorization": f"Bearer {OPENAI_API_KEY}", "Content-Type": "application/json"}
            payload = {
                "model": "gpt-4o-mini",  # Substantially faster and very accurate
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.3
            }

            res = requests.post(url, headers=headers, json=payload, timeout=45)
            if res.status_code == 200:
                return res.json()["choices"][0]["message"]["content"]
            else:
                logger.warning(f"OpenAI API Error: {res.text}")
        except Exception as e:
            logger.error(f"OpenAI exception: {str(e)}")

    # 2. Groq Pipeline
    if GROQ_API_KEY:
        try:
            url = "https://api.groq.com/openai/v1/chat/completions"
            headers = {"Authorization": f"Bearer {GROQ_API_KEY}", "Content-Type": "application/json"}

            payload = {
                "model": "llama-3.3-70b-versatile",
                "messages": [{"role": "user", "content": prompt}]
            }
            res = requests.post(url, headers=headers, json=payload, timeout=30)
            if res.status_code == 200:
                return res.json()["choices"][0]["message"]["content"]
            else:
                logger.warning(f"Groq API Error: {res.text}")
        except Exception as e:
            logger.error(f"Groq exception: {str(e)}")

    return None


def generate_optimized_resume(resume_text: str, job_description: str, missing_keywords: list, special_instructions: str = ""):
    """
    Generate an improved resume based on input resume, job description, and missing keywords Using HF/Groq.
    """
    prompt = f"""<|system|>
You are an expert AI Resume Builder and Career Coach. 

Your task is to rewrite and optimize the user's resume for the target job role.

1. **Strict Tech Preservation**: NEVER change, replace, or append new languages or tools listed in past projects or experiences to match the job description. Work history must remain 100% factually accurate.
2. **Keyword Integration Strategy**: Missing keywords may be integrated into the general professional Summary or Skills section only. DO NOT integrate new technologies into historical experiences if they were not used on that past project.
3. **Do NOT Add Fake Metrics**: Do NOT add made-up percentages, ratings, or improvements that are not inside original resume text.
4. **Tailor and Align**: Emphasize general architectures and problem-solving parameters relating to the Job Description using the original work history facts.


4. **Factual Integrity**: DO NOT omit or truncate any factual data (GPAs, details) from original layout. Everything must carry over, just better phrased.



<|user|>
Resume Text: {resume_text}
Job Description: {job_description}
Include Missing Keywords into bullets: {', '.join(missing_keywords)}

{f"Special Instructions: {special_instructions}" if special_instructions else ""}

Provide a structured, highly detailed improved resume. 

Rules:
1. DO NOT OMIT factual information.
2. At least 4 high-impact bullet points with quantifiable metrics for each experience section.
3. Output with clear headings: Summary, Core Competencies, Experience, Projects, Education.
<|assistant|>"""



    if not GROQ_API_KEY and not os.getenv("OPENAI_API_KEY"):

        return "ERROR: No LLM API key found in .env."

    # 1. Try OpenAI/Groq Direct
    res = call_llm_direct(prompt)
    if res: 
        return res


    # 2. Hardcoded fallback mock dictionary for safety
    return "ERROR: AI Provider failed to respond. Please check API Key support in .env"

def generate_latex_resume_data(resume_text: str, job_description: str, missing_keywords: list, special_instructions: str = ""):
    """
    Generate structured JSON data for LaTeX resume template
    """
    prompt = f"""<|system|>
You are an expert AI Resume Builder and Career Coach. 

Your task is divided into 3 parts:

-----------------------------------
PART 1: RESUME ANALYSIS
-----------------------------------
- Analyze the resume against the job description.
- Give an ATS match score out of 100.
- Identify missing keywords from the job description.
- Provide strengths of the resume.
- Provide weaknesses and improvement suggestions.

-----------------------------------
PART 2: RESUME OPTIMIZATION
-----------------------------------
- **Process ALL Items**: Include ALL experiences, education rows, and projects present in original resume. DO NOT drop or leave out any historical jobs.
- **Strict Tech Preservation**: NEVER change, replace, or append new languages or tools listed in past projects or experiences to match the job description. Work history must remain 100% factually accurate.
- **Keyword Integration Strategy**: Missing keywords may be integrated into the general professional Summary or Skills section only. DO NOT integrate new job description technologies into historical experiences if they were not used on that past project.
- **Do NOT Add Fake Metrics**: Do NOT add made-up percentages, ratings, or improvements that are not inside original resume text.
- **Tailor and Align**: Emphasize general architectures and problem-solving parameters relating to the Job Description using the original work history facts.

- **Factual Integrity**: Carry over all factual data (GPA, details, exact durations) from previous layout.


-----------------------------------
PART 3: STRUCTURED OUTPUT FOR LATEX
-----------------------------------
MUST output ONLY valid JSON format strictly matching the layout below. Do NOT output any other chat or text outside the JSON.

<|user|>
Resume Text: {resume_text}
Target Job Description: {job_description}
Ensure these keywords are integrated: {', '.join(missing_keywords)}

{f"Special Instructions: {special_instructions}" if special_instructions else ""}

MUST output ONLY valid JSON format in the following format structure:
{{
  "ats_score": 0,
  "missing_keywords": [],
  "strengths": [],
  "weaknesses": [],
  "optimized_resume": "FULL TEXT OF THE OPTIMIZED RESUME HERE",
  "structured_data": {{
    "full_name": "...",
    "email": "...",
    "phone": "...",
    "linkedin": "...",
    "location": "...",
    "summary": "Tailored compelled summary aligning user top qualifications with JD.",
    "skills": {{
      "languages": "...",
      "tools": "...",
      "cloud": "..."
    }},
    "experience": [
      {{
        "title": "...",
        "company": "...",
        "location": "...",
        "date": "...",
        "bullets": [
          "Tailored bullet point 1 with quantifiable impact and relevant skills..."
        ]
      }}
    ],
    "education": [
      {{
        "degree": "Include ALL listed grades, marks, and factual data from original",
        "institution": "...",
        "location": "...",
        "date": "..."
      }}
    ],
    "projects": [
      {{
        "name": "...",
        "tech": "...",
        "date": "...",
        "bullets": [
          "Tailored bullet describing setup, action, and impact related to the job..."
        ]
      }}
    ]
  }}
}}
<|assistant|>"""






    # 1. Try OpenAI/Groq Direct
    res = call_llm_direct(prompt)
    if res:
        start = res.find("{")
        end = res.rfind("}") + 1
        if start != -1 and end != -1:
            try: 
                return json.loads(res[start:end], strict=False)
            except Exception as e: 
                logger.error(f"LLM JSON parse failure: {e}. Raw response: {res[:500]}")
                pass




    # 2. Hardcoded fallback mock dictionary for safety
    missing_keywords = missing_keywords or []
    return {
        "ats_score": 60,
        "missing_keywords": missing_keywords[:3],
        "strengths": ["Clear structural headings found"],
        "weaknesses": ["Low descriptive action verbs used"],
        "optimized_resume": "Fail-safe template loaded. Please check API connections.",
        "structured_data": {
            "full_name": "Full Name",
            "email": "user@example.com",
            "phone": "+1-000-000-0000",
            "linkedin": "linkedin.com/in/user",
            "location": "City, Country",
            "summary": "Expert software professional with optimized keywords for Applicant Tracking Systems.",
            "skills": {
                "languages": "Python, JavaScript, C++, SQL" + (f", {', '.join(missing_keywords[:3])}" if missing_keywords else ""),
                "tools": "Git, Docker, VS Code, Linux",
                "cloud": "AWS, GCP, Firebase"
            },
            "experience": [
                {
                    "title": "Software Engineer (Optimized)",
                    "company": "Tech Company",
                    "location": "Remote",
                    "date": "2023 - Present",
                    "bullets": [
                        f"Optimized software performance by integrating {missing_keywords[0] if missing_keywords else 'cutting-edge techniques'}."
                    ]
                }
            ],
            "education": [{ "degree": "Bachelor of Technology", "institution": "University / Institute", "location": "State, Country", "date": "2022" }],
            "projects": [{ "name": "AI Application System", "tech": "React, Python", "date": "2024", "bullets": ["Engineered end-to-end framework solving critical path challenges."] }]
        }
    }


def compile_latex_code(data):
    """
    Format LaTeX template with structured data Safe for compilation.
    """
    def escape_text(text):
        if isinstance(text, list):
            return ", ".join([escape_text(item) for item in text])
        if not isinstance(text, str): 
            return str(text) if text is not None else ""
        chars = {"&": r"\&", "%": r"\%", "$": r"\$", "#": r"\#", "_": r"\_", "{": r"\{", "}": r"\}"}
        for k, v in chars.items(): text = text.replace(k, v)
        return text

    template = LATEX_TEMPLATE_1

    # Standardized extraction handling both flattened and nested formats
    inner_data = data.get("structured_data", data)
    skills_data = inner_data.get("skills", {}) if isinstance(inner_data.get("skills"), dict) else {}

    for key in ["full_name", "email", "phone", "linkedin", "location", "summary"]:
        template = template.replace(f"[[{key.upper()}]]", escape_text(inner_data.get(key, "")))

    # Handle nested skills mapping if returned grouped by model
    template = template.replace("[[LANGUAGES]]", escape_text(skills_data.get("languages", inner_data.get("languages", ""))))
    template = template.replace("[[TOOLS]]", escape_text(skills_data.get("tools", inner_data.get("tools", ""))))
    template = template.replace("[[CLOUD]]", escape_text(skills_data.get("cloud", inner_data.get("cloud", ""))))

    template = template.replace("[[EXPERIENCE_BLOCK]]", format_experience(inner_data.get("experience", [])))
    template = template.replace("[[EDUCATION_BLOCK]]", format_education(inner_data.get("education", [])) or "")
    template = template.replace("[[PROJECTS_BLOCK]]", format_projects(inner_data.get("projects", [])) or "")

    return template