# He Drank a Coffee, Then Took a Nap

~41 s vertical short in the RicksClips story formula, built with this repo's 3D engine (same office crew as `open-windows`).

hook (2 PM zombie office) → Kevin's hour-long nap → he wakes up worse (sleep inertia: past ~30 min you drop into deep sleep,
and waking from it leaves you groggy for up to an hour) → Dave chugs a coffee and naps → "That's not how coffee works" →
science (caffeine takes ~20 min to kick in, so a 20-min nap ends before deep sleep, just as it hits) →
payoff (Reyner & Horne 1997, Loughborough University: sleepy drivers made the fewest mistakes after caffeine + a short nap) →
"Kevin is still under the desk."

## Rebuild
```bash
cd shorts/coffee-nap
python3 tts_kokoro.py <dir with kokoro-v1.0.onnx + voices-v1.0.bin> am_michael 1.1
ffmpeg -y -i voice_raw.wav voice_raw.mp3 && python3 ../../tools/fit.py --target 39 --gap 0.5
cp timing.json ../../engine/film/story_nap.json     # + lip-sync envelope film/story_nap_env.json (RMS of voice.wav per 1/30 s)
cd ../../engine && SFX_OUT=$PWD/out/sfx_nap.json XQ="&viewer=1&story=nap" node render.cjs out/nap_raw.mp4 1080 1920 30
cd ../shorts/coffee-nap && cp ../../engine/out/sfx_nap.json sfx.json && python3 soundtrack.py sfx.json && ./mix.sh
```
Scene code: `engine/story_nap.js`. Output: `out/coffee-nap.mp4`.
