import os, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
_tmp = tempfile.mkdtemp()
os.environ.update(APP_ENV="development", RATELIMIT_ENABLED="0", OPENPHISH_ENABLED="0",
                  SILVERCLICK_DB_PATH=os.path.join(_tmp, "users.db"), SILVERCLICK_DATA_DIR=_tmp)
for k in ("GOOGLE_SAFE_BROWSING_API_KEY", "URLHAUS_AUTH_KEY", "SARVAM_API_KEY"):
    os.environ.pop(k, None)
