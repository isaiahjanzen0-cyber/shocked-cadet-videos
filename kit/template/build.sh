#!/bin/sh
# LIB=<Lemo-Opuscar library> sh build.sh name.mp4   (after voice.py). Needs about 6 minutes for a 47-second film on 2 cores.
set -e
H=$(cd "$(dirname "$0")" && pwd); export LIB; PY="$LIB/.venv/bin/python"; cd "$LIB"
node core/render/events.mjs "$H" | tail -1
"$PY" "$H/mix.py"
node core/render/video.mjs "$H" --size 1080x1920 --fps 24 --workers 3 > "$H/render.log" 2>&1 || { tail -5 "$H/render.log"; exit 1; }
ffmpeg -v error -y -i "$H/out/video.mp4" -i "$H/out/mix.wav" -map 0:v -map 1:a -c:v libx264 -preset medium -crf 25 -maxrate 6M -bufsize 12M -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart "$1"
ffmpeg -v error -y -i "$H/out/video.mp4" -vf "fps=1,scale=270:-1,tile=12x5" -frames:v 1 "$H/out/overview.jpg"
ls -la "$1"; ffprobe -v error -show_entries stream=codec_name,width,height,duration -of csv "$1"
