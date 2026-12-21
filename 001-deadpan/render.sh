#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p build
cd build
python3 ../tune.py
node ../video.js 1920 0 1800 2>render.log | ffmpeg -y -nostdin -loglevel error \
  -f rawvideo -pixel_format rgba -video_size 1920x1080 -framerate 60 -i pipe:0 \
  -i score.wav -map 0:v -map 1:a \
  -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' \
  -colorspace bt709 -color_trc bt709 -color_primaries bt709 -color_range tv \
  -c:v libx264 -threads 7 -preset fast -profile:v high -level:v 4.2 -crf 16 -g 120 -bf 3 \
  -c:a aac -ar 48000 -b:a 256k -af 'volume=-0.7dB' -movflags +faststart \
  -metadata title='Deadpan Boogie' deadpan.mp4
ffprobe -v error -show_entries stream=codec_name,nb_frames,duration deadpan.mp4
