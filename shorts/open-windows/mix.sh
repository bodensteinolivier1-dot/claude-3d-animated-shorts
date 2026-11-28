#!/usr/bin/env bash
# picture (captions drawn in-engine) + voice + music (ducked under the voice) + sfx + wind → out/he-opened-every-window.mp4 at -14 LUFS (two-pass)
set -euo pipefail; cd "$(dirname "$0")"; mkdir -p out
SRC=../../engine/out/windows_raw.mp4; DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $SRC)
ffmpeg -v error -y -i voice.wav -i music.wav -i sfx.wav -i wind.wav -filter_complex \
 "[0:a]aresample=44100,apad=whole_dur=$DUR,asplit=2[vo][key];[1:a]volume=0.55[mu];[mu][key]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=350[duck];
  [2:a]volume=1.0[fx];[3:a]volume=0.8[wd];[vo][duck][fx][wd]amix=inputs=4:duration=longest:normalize=0,atrim=0:$DUR[a]" -map "[a]" -ar 44100 out/mix_pre.wav
M=$(ffmpeg -hide_banner -i out/mix_pre.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | python3 -c "import sys,json,re; j=json.loads(re.search(r'\{[^{}]*\}', sys.stdin.read()).group()); print(f\"measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}\")")
ffmpeg -v error -y -i $SRC -i out/mix_pre.wav -filter_complex "[0:v]scale=1080:1920:flags=lanczos,format=yuv420p[v];[1:a]loudnorm=I=-14:TP=-1.5:LRA=11:$M:linear=true[a]" \
 -map "[v]" -map "[a]" -c:v libx264 -crf 18 -preset medium -c:a aac -b:a 192k -ar 44100 -shortest -movflags +faststart out/he-opened-every-window.mp4
rm -f out/mix_pre.wav; echo out/he-opened-every-window.mp4
