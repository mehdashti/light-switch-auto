#!/usr/bin/env python3
"""rebuild.py: unpacks the source archive of dist/ in a new folder, follows its own steps there, and holds every file of the add-on made there against the add-on in dist/, byte for byte. Run make.py first."""
import json, pathlib, subprocess, sys, tempfile, zipfile
HERE = pathlib.Path(__file__).resolve().parent.parent; version = json.loads((HERE / "manifest.json").read_text(encoding="utf-8"))["version"]
def files(path):
    with zipfile.ZipFile(path) as z: return {n: z.read(n) for n in z.namelist()}
name = "light-switch-%s-" + version + ".zip"; sent = files(HERE / "dist" / (name % "firefox"))
with tempfile.TemporaryDirectory() as t:
    with zipfile.ZipFile(HERE / "dist" / (name % "source")) as z: z.extractall(t)
    at = pathlib.Path(t) / "light-switch"; before = {f: f.read_bytes() for f in (at / "engine").iterdir()}
    for f in before: f.unlink()      # so that the engine is made there and not only carried there
    subprocess.run([sys.executable, "-I", "make.py"], cwd=at, check=True, stdout=subprocess.DEVNULL)
    made = files(at / "dist" / (name % "firefox")); engine = {f: f.read_bytes() for f in (at / "engine").iterdir()}
other = sorted(n for n in sent.keys() | made.keys() if sent.get(n) != made.get(n))
print("rebuild", "FAILED" if other or engine != before or not sent else "HELD  ", "%d files submitted, %d made again, %d not the same%s" % (len(sent), len(made), len(other), ": " + ", ".join(other) if other else ""))
sys.exit(bool(other or engine != before or not sent))
