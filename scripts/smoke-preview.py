"""Verify published bytes via HTTPS; retry only for CDN propagation."""
import hashlib
import json
import pathlib
import sys
import time
import urllib.parse
import urllib.request
record = json.loads(pathlib.Path("deployment/w2-preview-promotion.json").read_text())
manifest = json.loads(pathlib.Path(sys.argv[1]).read_text())
base = record["url"]
assert base == "https://cadsanthanam.github.io/Theory-of-machines/"
files = [f for f in manifest["files"] if not f["path"].startswith(".")]
for attempt in range(12):
    try:
        for f in files:
            path = urllib.parse.quote(f["path"], safe="/")
            request = urllib.request.Request(base + path + "?verify=" + str(time.time_ns()),
                headers={"Cache-Control":"no-cache", "Accept-Encoding":"identity"})
            with urllib.request.urlopen(request, timeout=15) as response:
                final = urllib.parse.urlsplit(response.geturl())
                assert final.scheme == "https" and final.netloc == "cadsanthanam.github.io"
                assert final.path.startswith("/Theory-of-machines/")
                data = response.read()
                assert response.status == 200
            assert len(data) == f["bytes"] and hashlib.sha256(data).hexdigest() == f["sha256"], f["path"]
        print(f"HTTPS exact-byte smoke PASSED: {len(files)} public files; host {base}")
        break
    except Exception as exc:
        print(f"Attempt {attempt+1}: {exc}", flush=True)
        if attempt == 11:
            raise
        time.sleep(10)
