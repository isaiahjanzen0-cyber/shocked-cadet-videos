#!/usr/bin/env python3
"""Measures a finished film before posting: python3 kit/check.py /tmp/<slug>.mp4
FAIL = fix and render again. LOOK = watch that moment and decide. Also saves two pictures
next to the film: <slug>-opening.jpg (first 3 seconds) and <slug>-cuts.jpg (one frame per picture change)."""
import json, os, re, subprocess, sys

f = sys.argv[1]
base = f.rsplit(".", 1)[0]
PLATE = "crop=iw*980/1080:ih*1400/1920:iw*50/1080:ih*440/1920"  # the picture, without the captions


def run(*a):
    p = subprocess.run(a, capture_output=True, text=True)
    if p.returncode:
        sys.exit(f"FAIL  could not read the film:\n{p.stderr[-600:]}")
    return p.stdout + p.stderr


info = json.loads(run("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", f))
v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
if not v:
    sys.exit("FAIL  no picture")
sound = any(s["codec_type"] == "audio" for s in info["streams"])
dur = float(info["format"]["duration"])
fails, looks = [], []

if (v["width"], v["height"]) != (1080, 1920):
    fails.append(f"size is {v['width']}x{v['height']}, not 1080x1920")
if not 40 <= dur <= 58:
    fails.append(f"length is {dur:.1f} s, not 40 to 58")
if int(info["format"]["size"]) >= 50e6:
    fails.append("file is 50 MB or more")

vf = f"scale=270:-2,{PLATE},freezedetect=n=0.002:d=1,select='gt(scene,0.25)',showinfo"
log = run("ffmpeg", "-hide_banner", "-nostats", "-i", f, "-vf", vf,
          *(["-af", "ebur128=peak=true"] if sound else ["-an"]), "-f", "null", "-")
if sound:
    loud = float(re.findall(r"I:\s+(-?[\d.]+|-inf) LUFS", log)[-1])
    if not -15.5 <= loud <= -12.5:
        fails.append(f"loudness is {loud} LUFS, not near -14")
else:
    fails.append("no sound")

for s, d in zip(re.findall(r"freeze_start: ([\d.]+)", log), re.findall(r"freeze_duration: ([\d.]+)", log)):
    looks.append(f"picture stands still for {float(d):.1f} s from {float(s):.1f} s: give it movement")

cuts = [0.0]  # flashes and fast movement inside a shot count as one cut
hf = os.path.join(os.environ.get("HYPERFRAMES_HOME", os.path.expanduser("~/hyperframes")), "node_modules/hyperframes/bin/hyperframes.mjs")
try:  # HyperFrames tells real cuts from fast movement
    p = subprocess.run(["node", hf, "measure", "cuts", f, "--json"], capture_output=True, text=True, timeout=120,
                       env={**os.environ, "HYPERFRAMES_NO_TELEMETRY": "1", "DO_NOT_TRACK": "1"})
    cuts += [c["t"] for c in json.loads(p.stdout)["cuts"]]
    how = "HyperFrames"
except (OSError, ValueError, KeyError, subprocess.TimeoutExpired):
    how, last = "ffmpeg, less exact", -1.0
    for t in map(float, re.findall(r"pts_time:([\d.]+)", log)):
        if t - last > 0.5 and t - cuts[-1] > 0.5:
            cuts.append(t)
        last = t
for a, b in zip(cuts, cuts[1:] + [dur]):
    if a == 0 and b > 3:
        looks.append(f"first picture change is at {b:.1f} s: something big must happen before 3 s")
    elif b - a > 4.5:
        looks.append(f"same picture from {a:.1f} to {b:.1f} s: cut it, or make something new happen")

# grey = roughly where TikTok puts its own text (bottom) and buttons (right)
COVER = "drawbox=x=0:y=1440:w=1080:h=480:color=gray@0.55:t=fill,drawbox=x=900:y=840:w=180:h=600:color=gray@0.55:t=fill,"
run("ffmpeg", "-v", "error", "-y", "-i", f, "-vf", COVER + "fps=2,scale=360:-2,tile=6x1", "-frames:v", "1", f"{base}-opening.jpg")
mids = [min(a + 0.6 * (b - a), dur - 0.2) for a, b in zip(cuts, cuts[1:] + [dur])]
pick = "+".join(f"between(t,{m:.3f},{m + 0.0415:.3f})" for m in mids)
run("ffmpeg", "-v", "error", "-y", "-i", f, "-vf", COVER + f"select='{pick}',scale=270:-2,tile=8x{-(-len(mids) // 8)}",
    "-fps_mode", "vfr", "-frames:v", "1", f"{base}-cuts.jpg")

print(f"{dur:.1f} s, {len(cuts)} picture changes found ({how}). Pictures: {base}-opening.jpg, {base}-cuts.jpg")
for x in fails:
    print("FAIL ", x)
for x in looks:
    print("LOOK ", x)
if not fails and not looks:
    print("OK    nothing to fix by numbers; now look at the two pictures")
sys.exit(bool(fails))
