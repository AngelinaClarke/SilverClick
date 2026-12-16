"""Sarvam Bulbul v3 REST TTS adapter. Requires SARVAM_API_KEY."""
import base64, json, os, urllib.request

LANG = {"en": "en-IN", "kn": "kn-IN", "ta": "ta-IN", "hi": "hi-IN"}
# Official Bulbul v3 speaker recommendations; can be overridden per language.
SPEAKERS = {"en": "ishita", "kn": "ishita", "ta": "ishita", "hi": "priya"}


def enabled():
    return bool(os.environ.get("SARVAM_API_KEY", "").strip())


def synthesize(text, lang):
    key = os.environ.get("SARVAM_API_KEY", "").strip()
    if not key:
        raise RuntimeError("SARVAM_API_KEY is not configured")
    lang = lang if lang in LANG else "en"
    payload = {"text": text[:2500], "language_code": LANG[lang],
               "model": os.environ.get("SARVAM_TTS_MODEL", "bulbul:v3"),
               "speaker": os.environ.get("SARVAM_SPEAKER_" + lang.upper(), SPEAKERS[lang]),
               "pace": 0.92, "temperature": 0.55, "speech_sample_rate": 22050, "output_audio_codec": "wav"}
    req = urllib.request.Request("https://api.sarvam.ai/text-to-speech", data=json.dumps(payload).encode("utf-8"),
                                 headers={"Content-Type": "application/json", "api-subscription-key": key}, method="POST")
    with urllib.request.urlopen(req, timeout=30) as response:
        result = json.loads(response.read().decode("utf-8"))
    audios = result.get("audios") or []
    if not audios:
        raise RuntimeError("Sarvam returned no audio")
    return base64.b64decode(audios[0])
