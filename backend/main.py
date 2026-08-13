import asyncio

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from ocr import extract_text
from translate import translate_text

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.post("/api/process")
async def process_image(
    file: UploadFile = File(...),
    target_lang: str = Form("EN-US"),
):
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    image_bytes = await file.read()

    loop = asyncio.get_event_loop()
    extracted_text = await loop.run_in_executor(None, extract_text, image_bytes)

    if not extracted_text.strip():
        return {"extracted_text": "", "translated_text": ""}

    translated_text = await loop.run_in_executor(
        None, translate_text, extracted_text, target_lang
    )

    return {"extracted_text": extracted_text, "translated_text": translated_text}


@app.get("/api/health")
async def health():
    return {"status": "ok"}
