from pydantic import BaseModel, EmailStr
from typing import List


class UserCreate(BaseModel):

    name: str
    email: EmailStr
    password: str


class UserLogin(BaseModel):

    email: EmailStr
    password: str


class UserResponse(BaseModel):

    name: str
    email: str


class Token(BaseModel):

    access_token: str
    token_type: str
    user: UserResponse


class AnalysisReport(BaseModel):

    ats_score: int
    strengths: List[str]
    weaknesses: List[str]
    missing_keywords: List[str]
    suggestions: List[str]


class ResumeAnalysisResponse(BaseModel):

    message: str
    filename: str
    report: AnalysisReport