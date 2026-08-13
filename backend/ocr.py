import io
import threading

import easyocr
import numpy as np
from PIL import Image

SUPPORTED_LANGUAGES = ["en", "tr", "de", "fr", "es"]

_reader = None
_lock = threading.Lock()


def get_reader():
    global _reader
    with _lock:
        if _reader is None:
            _reader = easyocr.Reader(SUPPORTED_LANGUAGES, gpu=False)
        return _reader


def extract_text(image_bytes):
    reader = get_reader()
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
    result = reader.readtext(np.array(image), detail=0, paragraph=True)
    return "\n".join(result)
