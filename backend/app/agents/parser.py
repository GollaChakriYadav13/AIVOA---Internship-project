import os
import email
from email import policy
import docx2txt
from pypdf import PdfReader

def parse_txt(file_path: str) -> str:
    """Read a plain text file."""
    with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
        return f.read()

def parse_docx(file_path: str) -> str:
    """Read content from a DOCX file."""
    try:
        return docx2txt.process(file_path)
    except Exception as e:
        return f"Error parsing DOCX file: {str(e)}"

def parse_pdf(file_path: str) -> str:
    """Read text from a PDF file using pypdf."""
    try:
        reader = PdfReader(file_path)
        text_content = []
        for page in reader.pages:
            page_text = page.extract_text()
            if page_text:
                text_content.append(page_text)
        return "\n".join(text_content)
    except Exception as e:
        return f"Error parsing PDF file: {str(e)}"

def parse_eml(file_path: str) -> str:
    """Read and parse an EML (email) file."""
    try:
        with open(file_path, "rb") as f:
            msg = email.message_from_binary_file(f, policy=policy.default)
        
        subject = msg.get('subject', 'No Subject')
        sender = msg.get('from', 'Unknown Sender')
        date = msg.get('date', 'Unknown Date')
        
        body = ""
        if msg.is_multipart():
            for part in msg.walk():
                content_type = part.get_content_type()
                content_disposition = str(part.get_content_disposition())
                
                if content_type == "text/plain" and "attachment" not in content_disposition:
                    body = part.get_payload(decode=True).decode(part.get_content_charset() or 'utf-8', errors='ignore')
                    break
        else:
            body = msg.get_payload(decode=True).decode(msg.get_content_charset() or 'utf-8', errors='ignore')
            
        return f"From: {sender}\nDate: {date}\nSubject: {subject}\n\nBody:\n{body}"
    except Exception as e:
        return f"Error parsing EML file: {str(e)}"

def parse_document(file_path: str) -> str:
    """Detect file type and return parsed text content."""
    _, ext = os.path.splitext(file_path.lower())
    
    if ext == ".txt":
        return parse_txt(file_path)
    elif ext == ".pdf":
        return parse_pdf(file_path)
    elif ext == ".docx":
        return parse_docx(file_path)
    elif ext in [".eml", ".msg"]:
        return parse_eml(file_path)
    else:
        # Default fallback to reading as text if possible
        try:
            return parse_txt(file_path)
        except Exception:
            raise ValueError(f"Unsupported file format: {ext}")
