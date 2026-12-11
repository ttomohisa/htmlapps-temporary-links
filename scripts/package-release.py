"""Package the two offline HTML files and the existing versioned download bundle."""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]


def package():
    config = json.loads((ROOT / "app.config.json").read_text(encoding="utf-8"))
    version = config["version"]
    if not re.fullmatch(r"(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)", version, re.ASCII):
        raise ValueError("Expected a stable version")
    repo = config["repository"]
    stem = f"htmlapps-temporary-links-v{version}"
    readable = (ROOT / "dist/index.html").read_bytes()
    if readable != (ROOT / "temporary-links.html").read_bytes():
        raise ValueError("The checked-in download differs from dist/index.html")
    wrapper = (ROOT / config["build"]["selfExtract"]["output"]).read_bytes()
    commit = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    meta = {
        "repository": f"{repo['owner']}/{repo['name']}",
        "tag": f"v{version}",
        "version": version,
        "commit": commit,
        "htmlSha256": hashlib.sha256(readable).hexdigest(),
    }
    output = ROOT / "release"
    output.mkdir(exist_ok=True)
    regular = output / f"{stem}.html"
    compressed = output / f"{stem}.self-extract.html"
    bundle = output / f"{stem}.zip"
    regular.write_bytes(readable)
    compressed.write_bytes(wrapper)
    contents = {"index.html": readable, "index.self-extract.html": wrapper}
    for filename in [
        "README.md", "README.ja.md", "LICENSE", "CHANGELOG.md", "THIRD_PARTY_NOTICES.md",
        "APP_SPEC.md", "VERIFY_OFFLINE.md", "docs/ARCHITECTURE.md", "docs/PR_PREVIEW_SECURITY.md",
        "assets/social-preview.png",
    ]:
        contents[filename] = (ROOT / filename).read_bytes()
    contents["RELEASE.json"] = (json.dumps(meta, indent=2) + "\n").encode()
    with ZipFile(bundle, "w") as archive:
        for name, data in contents.items():
            archive.writestr(ZipInfo(name), data, compress_type=ZIP_DEFLATED)
    sums = "".join(f"{hashlib.sha256(file.read_bytes()).hexdigest()}  {file.name}\n"
                   for file in (regular, compressed, bundle))
    (output / "SHA256SUMS.txt").write_bytes(sums.encode("ascii"))


def verify():
    config = json.loads((ROOT / "app.config.json").read_text(encoding="utf-8"))
    tag = "v" + config["version"]
    sha = subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    stem = f"htmlapps-temporary-links-{tag}"
    output = ROOT / "release"
    bundle = output / f"{stem}.zip"
    with ZipFile(bundle) as archive:
        meta = json.loads(archive.read("RELEASE.json"))
        if meta["commit"] != sha or meta["tag"] != tag:
            raise ValueError("ZIP does not match the tested commit and version")
        readable = archive.read("index.html")
        if hashlib.sha256(readable).hexdigest() != meta["htmlSha256"]:
            raise ValueError("Incorrect HTML digest in RELEASE.json")
        for suffix, member in [(".html", "index.html"), (".self-extract.html", "index.self-extract.html")]:
            if archive.read(member) != (output / (stem + suffix)).read_bytes():
                raise ValueError(f"ZIP and individual download differ: {member}")
        if archive.testzip() is not None:
            raise ValueError("Damaged ZIP member")


if __name__ == "__main__":
    if sys.argv[1:] == []:
        package()
    elif sys.argv[1:] != ["--verify"]:
        raise SystemExit("Usage: package-release.py [--verify]")
    verify()
