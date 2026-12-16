import os
import sys
import unittest
import time
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))
import scam_intel

class ScamIntelTests(unittest.TestCase):
    def test_extracts_https_and_bare_domains(self):
        self.assertEqual(scam_intel.extract_urls("Visit https://example.com/a and test.org/path"),
                         ["https://example.com/a", "https://test.org/path"])

    def test_does_not_treat_email_as_url(self):
        self.assertEqual(scam_intel.extract_urls("Contact help@example.com"), [])

    def test_shortener_is_flagged(self):
        result = scam_intel.inspect_url("https://bit.ly/abc")
        self.assertIn("shortener", result["reason_codes"])
        self.assertGreaterEqual(result["score"], 15)

    def test_brand_impersonation_and_sensitive_path(self):
        result = scam_intel.inspect_url("https://sbi-secure-login.xyz/verify")
        self.assertIn("brand_mismatch", result["reason_codes"])
        self.assertIn("sensitive_path", result["reason_codes"])

    def test_openphish_cached_feed_match(self):
        original = dict(scam_intel._FEED_CACHE)
        try:
            scam_intel._FEED_CACHE.update(fetched_at=time.monotonic(), fetched_iso="2026-12-09T00:00:00+00:00",
                                          urls={"phish.example/login"}, error="")
            result = scam_intel._openphish_feed_lookup("https://phish.example/login")
            self.assertEqual(result["checked"], ["OpenPhish community feed"])
            self.assertTrue(result["findings"])
        finally:
            scam_intel._FEED_CACHE.update(original)

    def test_unknown_provider_is_not_clean(self):
        for key in ("GOOGLE_SAFE_BROWSING_API_KEY", "URLHAUS_AUTH_KEY"):
            os.environ.pop(key, None)
        result = scam_intel.scan_text("Open https://example.com")
        self.assertEqual(result[0]["reputation"]["checked"], [])
        self.assertFalse(result[0]["reputation"]["verified_clean"])
        self.assertIn("not_verified", result[0]["reason_codes"])

if __name__ == "__main__":
    unittest.main()
