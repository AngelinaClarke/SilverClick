import base64
import json
import os
import sys
import unittest
from unittest.mock import patch
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
import sarvam_tts

class FakeResponse:
    def __init__(self, body): self.body = body
    def __enter__(self): return self
    def __exit__(self, *args): return False
    def read(self): return self.body

class SarvamTtsTests(unittest.TestCase):
    def test_no_key_is_disabled(self):
        old = os.environ.pop("SARVAM_API_KEY", None)
        try: self.assertFalse(sarvam_tts.enabled())
        finally:
            if old is not None: os.environ["SARVAM_API_KEY"] = old

    def test_synthesizes_wav_from_base64_response(self):
        old = os.environ.get("SARVAM_API_KEY")
        os.environ["SARVAM_API_KEY"] = "test-key"
        payload = {"audios": [base64.b64encode(b"RIFF-test").decode()]}
        with patch.object(sarvam_tts.urllib.request, "urlopen", return_value=FakeResponse(json.dumps(payload).encode())) as mocked:
            audio = sarvam_tts.synthesize("வணக்கம்", "ta")
        self.assertEqual(audio, b"RIFF-test")
        req = mocked.call_args.args[0]
        body = json.loads(req.data.decode())
        self.assertEqual(body["language_code"], "ta-IN")
        self.assertEqual(body["model"], "bulbul:v3")
        self.assertEqual(req.get_header("Api-subscription-key"), "test-key")
        if old is None: os.environ.pop("SARVAM_API_KEY", None)
        else: os.environ["SARVAM_API_KEY"] = old

if __name__ == "__main__": unittest.main()
