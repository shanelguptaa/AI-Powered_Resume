import re
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from .keyword_matcher import get_missing_keywords


def analyze_resume_logic(resume_text: str, job_description: str) -> dict:
    resume_lower = resume_text.lower()

    strengths = []
    weaknesses = []

    # ---------------------------------------
    # 1. KEYWORD MATCH SCORE (40 POINTS)
    # ---------------------------------------

    keyword_score = 40
    missing_keywords = []

    if job_description:

        texts = [resume_lower, job_description.lower()]

        cv = CountVectorizer(stop_words="english")

        try:
            count_matrix = cv.fit_transform(texts)

            similarity = cosine_similarity(count_matrix)[0][1]

            keyword_score = int(similarity * 40)

            missing_keywords = get_missing_keywords(resume_text, job_description)

        except Exception:
            keyword_score = 20

        if keyword_score > 30:
            strengths.append(
                "High keyword match with the targeted job description."
            )

        elif keyword_score < 15:
            weaknesses.append(
                "Low keyword match. You are missing core skills mentioned in the JD."
            )

    else:
        strengths.append(
            "General ATS formatting check (No Job Description provided)."
        )

    # ---------------------------------------
    # 2. FORMATTING & SECTIONS (15 POINTS)
    # ---------------------------------------

    sections = ["experience", "education", "skills", "projects", "summary"]

    found_sections = [s for s in sections if s in resume_lower]

    format_score = min(15, len(found_sections) * 3)

    if len(found_sections) >= 3:
        strengths.append(
            f"Good structure. Found standard sections: {', '.join(found_sections).title()}."
        )

    else:
        weaknesses.append(
            "Missing standard sections. An ATS parser might fail to read your layout."
        )

    # ---------------------------------------
    # 3. ACTION VERBS (20 POINTS)
    # ---------------------------------------

    action_verbs = [
        "developed",
        "managed",
        "led",
        "created",
        "improved",
        "increased",
        "designed",
        "built",
        "optimized",
        "engineered",
        "spearheaded"
    ]

    verb_count = sum(1 for verb in action_verbs if verb in resume_lower)

    experience_score = min(20, verb_count * 4)

    if verb_count >= 4:
        strengths.append(
            "Strong use of action verbs to describe your experience."
        )

    else:
        weaknesses.append(
            "Lacks strong action verbs (e.g., developed, managed, optimized)."
        )

    # ---------------------------------------
    # 4. QUANTIFIABLE METRICS (25 POINTS)
    # ---------------------------------------

    metrics_found = len(
        re.findall(r"\b\d+%\b|\b\d+\+?\b", resume_text)
    )

    metrics_score = min(25, metrics_found * 5)

    if metrics_found >= 4:
        strengths.append(
            "Excellent use of quantifiable metrics and data to prove your impact."
        )

    else:
        weaknesses.append(
            "Missing quantifiable achievements. Add numbers and percentages."
        )

    # ---------------------------------------
    # FINAL SCORE
    # ---------------------------------------

    total_score = keyword_score + format_score + experience_score + metrics_score

    suggestions = []

    for w in weaknesses:

        if "keyword" in w.lower():
            suggestions.append(
                f"Inject missing keywords like '{missing_keywords[0] if missing_keywords else 'relevant skills'}' naturally into your experience bullets."
            )

        if "sections" in w.lower():
            suggestions.append(
                "Ensure you use clear headings like Experience, Education, Skills."
            )

        if "verbs" in w.lower():
            suggestions.append(
                "Start bullet points with strong action verbs."
            )

        if "quantifiable" in w.lower():
            suggestions.append(
                "Add measurable achievements like 'Improved load time by 25%'."
            )

    return {
        "ats_score": total_score,
        "strengths": strengths,
        "weaknesses": weaknesses,
        "missing_keywords": missing_keywords[:8],
        "suggestions": suggestions
    }