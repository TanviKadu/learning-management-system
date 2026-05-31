from pathlib import Path
from uuid import uuid4

from fastapi import UploadFile

from app.config import settings


def save_upload_file(file: UploadFile, subfolder: str) -> str:
    folder = settings.UPLOAD_DIR / subfolder
    folder.mkdir(parents=True, exist_ok=True)
    extension = Path(file.filename or "").suffix
    safe_name = f"{uuid4().hex}{extension}"
    file_path = folder / safe_name

    with file_path.open("wb") as buffer:
        buffer.write(file.file.read())

    return f"/uploads/{subfolder}/{safe_name}"
