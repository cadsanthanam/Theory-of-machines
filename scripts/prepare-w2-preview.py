"""Promote verified W2 preview bytes, never rebuild or deploy production."""
import hashlib
import io
import json
import pathlib
import subprocess
import zipfile

record = json.loads(pathlib.Path("deployment/w2-preview-promotion.json").read_text())
def sha(b):
    return hashlib.sha256(b).hexdigest()

def api(path):
    return json.loads(subprocess.check_output(["gh", "api", path]))
def archive(ident, expected, run_id, commit):
    meta = api(f"repos/{repo}/actions/artifacts/{ident}")
    assert not meta["expired"]
    assert meta["workflow_run"]["id"] == run_id
    assert meta["workflow_run"]["head_sha"] == commit
    assert meta["digest"] == "sha256:" + expected
    data = subprocess.check_output(["gh", "api", f"repos/{repo}/actions/artifacts/{ident}/zip"])
    assert sha(data) == expected
    return zipfile.ZipFile(io.BytesIO(data))

import os
repo = os.environ["GITHUB_REPOSITORY"]
assert repo == "cadsanthanam/Theory-of-machines"
run = api(f"repos/{repo}/actions/runs/{record['qualificationRun']}")
assert run["head_sha"] == record["candidateCommit"]
assert run["status"] == "completed" and run["conclusion"] == "success"
assert run["name"] == "Production platform CI (no deployment)"
jobs = api(f"repos/{repo}/actions/runs/{record['qualificationRun']}/jobs")["jobs"]
assert {j["name"]: j["conclusion"] for j in jobs} == {
    "qualify (preview)": "success", "qualify (production)": "success"}
z = archive(record["previewArtifact"], record["previewArchiveSha256"],
            record["qualificationRun"], record["candidateCommit"])
manifest_bytes = z.read("w1-evidence/dist-manifest.json")
assert sha(manifest_bytes) == record["previewManifestSha256"]
manifest = json.loads(manifest_bytes)
assert manifest["info"]["commit"] == record["candidateCommit"]
assert manifest["info"]["mode"] == "preview"
assert manifest["info"]["buildId"] == record["previewBuildId"]
assert manifest["reviewCount"] == 3
files = manifest["files"]
expected = {f["path"] for f in files}
assert len(expected) == len(files) == record['previewFileCount']
assert set(z.namelist()) >= {"dist/" + x for x in expected}
assert {n[5:] for n in z.namelist() if n.startswith("dist/")} == expected
for f in files:
    name = f["path"]
    path = pathlib.PurePosixPath(name)
    assert not path.is_absolute() and ".." not in path.parts
    b = z.read("dist/" + name)
    assert len(b) == f["bytes"] and sha(b) == f["sha256"]
    out = pathlib.Path("site") / path
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(b)
assert json.loads(pathlib.Path("site/build-info.json").read_text()) == manifest["info"]
for name in ("index.html", "style.css", "app.js"):
    assert pathlib.Path("site/review/m03", name).read_bytes() == pathlib.Path("preview", name).read_bytes()
old = api(f"repos/{repo}/actions/runs/{record['rollbackRun']}")
assert old["conclusion"] == "success" and old["head_sha"] == record["rollbackCommit"]
rollback = archive(record["rollbackArtifact"], record["rollbackArchiveSha256"],
                   record["rollbackRun"], record["rollbackCommit"])
rollback_bytes = rollback.read("w1-evidence/dist-manifest.json")
assert sha(rollback_bytes) == record["rollbackManifestSha256"]
old_manifest = json.loads(rollback_bytes)
assert old_manifest["info"]["commit"] == record["rollbackCommit"]
assert old_manifest["info"]["mode"] == "preview"
assert old_manifest["info"]["buildId"] == record["rollbackBuildId"]
old_files = old_manifest["files"]
old_expected = {f["path"] for f in old_files}
assert len(old_expected) == len(old_files) == record['rollbackFileCount']
assert {n[5:] for n in rollback.namelist() if n.startswith("dist/")} == old_expected
for f in old_files:
    name = f["path"]
    path = pathlib.PurePosixPath(name)
    assert not path.is_absolute() and ".." not in path.parts
    b = rollback.read("dist/" + name)
    assert len(b) == f["bytes"] and sha(b) == f["sha256"]
    out = pathlib.Path("rollback-site") / path
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_bytes(b)
for name in ("index.html", "style.css", "app.js"):
    assert pathlib.Path("rollback-site/review/m03", name).read_bytes() == pathlib.Path("preview", name).read_bytes()
pathlib.Path("preview-manifest.json").write_bytes(manifest_bytes)
pathlib.Path("rollback-manifest.json").write_bytes(rollback_bytes)
print("Verified immutable first-topic preview and previous learner-interface rollback archive.")
