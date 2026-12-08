#!/usr/bin/env python3
"""Read-only P4A-R1 archive verification. No extraction or upload."""
import argparse, hashlib, json, pathlib, re, tarfile
ARCHIVE="315a52184a930cb27f2319f76e27abf71c539e9e9d4117c4f9b44368a3b48d67"
MANIFEST="efc27af055c142703ba0572d6e8c263fe96e393b155e72a259d8d32769fb6969"
SUMS="76e8f96d74cda15ad61f2df27737495db44d27acbb84aca474d0688e46c1955b"
COMMIT="316ab4d4b89492a0643eac963e56d28e73cf1b7a"
TREE="a5520feb8d5961eeb8ee6cea76dfa41aab5a345e"
def digest(data): return hashlib.sha256(data).hexdigest()
def need(ok,msg):
    if not ok: raise ValueError(msg)
def safe(path):
    parts=pathlib.PurePosixPath(path).parts
    need(bool(parts) and not path.startswith("/") and "\\" not in path and all(p not in ("..",".") for p in parts),"Unsafe path: "+path)
    return path
def verify(archive):
    with archive.open("rb") as f:
        h=hashlib.sha256()
        for block in iter(lambda:f.read(1024*1024),b""): h.update(block)
    need(h.hexdigest()==ARCHIVE,"Archive hash mismatch")
    files={}
    with tarfile.open(archive,"r:gz") as tf:
        for member in tf:
            name=member.name.removeprefix("./").rstrip("/")
            if not name: need(member.isdir(),"Invalid archive root"); continue
            safe(name)
            if member.isdir(): continue
            need(member.isfile() and not member.issym() and not member.islnk(),"Non-regular archive entry")
            need(name not in files,"Duplicate archive member "+name)
            need(member.size<=100*1024*1024,"Unexpected oversized archive member")
            files[name]=tf.extractfile(member).read()
    candidates=[k for k in files if k.split("/")[-1]=="evidence-manifest.json"]
    need(len(candidates)==1,"Expected unique evidence manifest")
    prefix=candidates[0][:-len("evidence-manifest.json")]
    need(all(k.startswith(prefix) for k in files),"Unexpected files outside evidence directory")
    files={k[len(prefix):]:v for k,v in files.items()}
    manifest_bytes=files.pop("evidence-manifest.json")
    sums_bytes=files.pop("SHA256SUMS")
    need(digest(manifest_bytes)==MANIFEST and digest(sums_bytes)==SUMS,"Manifest/checksum digest mismatch")
    manifest=json.loads(manifest_bytes)
    need(manifest["sourceCommit"]==COMMIT and manifest["sourceTree"]==TREE,"Qualified source mismatch")
    need(manifest["filesCount"]==193 and len(manifest["files"])==193,"Unexpected evidence count")
    index={}
    for row in manifest["files"]:
        path=safe(row["path"])
        need(path not in index,"Duplicate manifest path")
        index[path]=(row["sha256"],row["bytes"])
    sums={}
    for line in sums_bytes.decode("utf-8").splitlines():
        match=re.fullmatch(r"([0-9a-f]{64})  (.+)",line)
        need(match is not None,"Malformed checksum")
        sha,path=match.groups(); safe(path)
        need(path not in sums,"Duplicate checksum")
        sums[path]=sha
    need(set(files)==set(index)==set(sums),"Missing or extra evidence files")
    for path,data in files.items():
        need((digest(data),len(data))==index[path] and sums[path]==index[path][0],"Evidence mismatch: "+path)
    dispositions=json.loads(files["dispositions.json"])
    need(dispositions["summaryCounts"]=={"PASS":42,"FAIL":0,"BLOCKED":1,"NOT RUN":0},"Unexpected recorded disposition counts")
    return {"status":"PASS","scope":"archive integrity only, not independent scientific acceptance","archiveSha256":ARCHIVE,"manifestSha256":MANIFEST,"checksumsSha256":SUMS,"sourceCommit":COMMIT,"sourceTree":TREE,"verifiedFiles":len(files),"reportedDispositions":dispositions["summaryCounts"]}
if __name__=="__main__":
    parser=argparse.ArgumentParser(); parser.add_argument("archive",type=pathlib.Path)
    print(json.dumps(verify(parser.parse_args().archive),indent=2))
