import fitz  # PyMuPDF
import docx
import io

def extract_text_from_pdf(file_bytes: bytes) -> str:
    """
    Extract text from a PDF file (bytes input).
    """
    text = ""
    try:
        pdf = fitz.open(stream=file_bytes, filetype="pdf")
        for page in pdf:
            text += page.get_text()
    except Exception as e:
        raise ValueError(f"Error reading PDF: {e}")

    return text.strip()


def extract_text_from_docx(file_bytes: bytes) -> str:
    """
    Extract text from a DOCX file (bytes input).
    """
    try:
        doc = docx.Document(io.BytesIO(file_bytes))
        text = "\n".join([p.text.strip() for p in doc.paragraphs if p.text.strip()])
    except Exception as e:
        raise ValueError(f"Error reading DOCX: {e}")

    return text.strip()


def parse_resume(file_bytes: bytes, filename: str) -> str:
    """
    Detect file type and extract text.
    Supports PDF and DOCX only.
    """
    filename_lower = filename.lower()

    if filename_lower.endswith(".pdf"):
        return extract_text_from_pdf(file_bytes)

    if filename_lower.endswith(".docx"):
        return extract_text_from_docx(file_bytes)

    if filename_lower.endswith(".txt"):
        try:
            return file_bytes.decode("utf-8")
        except:
            return file_bytes.decode("latin-1")

    raise ValueError(f"Unsupported file format: {filename}")