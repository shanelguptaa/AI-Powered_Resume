import spacy

try:
    nlp = spacy.load("en_core_web_sm")

except OSError:
    from spacy.cli import download
    download("en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")


def extract_keywords(text: str):

    doc = nlp(text.lower())

    keywords = set()

    for token in doc:

        if (
            token.pos_ in ["NOUN", "PROPN"]
            and not token.is_stop
            and not token.is_punct
            and len(token.text) > 2
        ):
            keywords.add(token.lemma_)

    return keywords


def get_missing_keywords(resume_text: str, jd_text: str):

    resume_kw = extract_keywords(resume_text)
    jd_kw = extract_keywords(jd_text)

    missing = list(jd_kw - resume_kw)

    return sorted(missing, key=len, reverse=True)