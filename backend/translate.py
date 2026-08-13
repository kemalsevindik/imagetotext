import os

import deepl

_translator = None


def get_translator():
    global _translator
    if _translator is None:
        api_key = os.environ["DEEPL_API_KEY"]
        _translator = deepl.Translator(api_key)
    return _translator


def translate_text(text, target_lang):
    translator = get_translator()
    result = translator.translate_text(text, target_lang=target_lang)
    return result.text
