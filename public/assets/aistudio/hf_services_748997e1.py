"""Optional transformer scam classifier for SilverClick.

Set SCAM_MODEL to a Hugging Face model id (for example "yourname/silverclick-scam-xlmr")
and install requirements-hf.txt to blend its score with the bundled scikit-learn model.
Everything loads lazily; without SCAM_MODEL nothing here does any work. Chat and
translation use local Ollama (ollama_client.py), speech uses Sarvam or the browser.
"""
import os

_cache = {}


def status():
    return {"chat": False, "scam_model": bool(os.environ.get("SCAM_MODEL")), "tts": False, "translate": False}


def scam_prob(text):
    repo = os.environ.get("SCAM_MODEL")
    if not repo:
        return None
    try:
        if "clf" not in _cache:
            from transformers import pipeline
            _cache["clf"] = pipeline("text-classification", model=repo, top_k=None, truncation=True, max_length=256)
        out = _cache["clf"](text)
        out = out[0] if isinstance(out[0], list) else out
        for d in out:
            if str(d["label"]).lower() in ("scam", "label_1", "1", "spam"):
                return float(d["score"])
    except Exception as e:
        print("scam model error:", type(e).__name__)
    return None
