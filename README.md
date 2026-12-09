# AMB-1 for iPhone

AMB-1's generative ambient engine running in Safari on the iPhone. It works offline and can be added to the Home Screen.
The layout follows the M-VAVE FM-1's panel: seven pages with four knobs each, PLAY / REC (freeze) / EDIT (next chord) / SAVE,
presets, mode, bell octave, and one octave of keys that set the scale.

## Build

```
./build.sh          # needs emcc (brew install emscripten) and node; output in dist/
node tools/make_icons.mjs   # only if the icons should be redrawn
```

`dist/` is a static folder. It has to be served over HTTPS (or from localhost) because AudioWorklet and the service worker need a secure origin.

## Use on the phone

Open the URL in Safari, tap Begin, then Share → Add to Home Screen. The ring/silent switch doesn't mute it.
Safari may stop the sound when the screen locks; set the Setup page's **Awake** knob to On to keep the screen on while it plays.

Controls: drag a knob up or right to turn it up, and double-tap it for the piece's value. Tap a key, or a note on the ring,
to put that note into the scale or take it out. Hold any button to see what it does, and hold SAVE for 1.5 s to put the piece back to its recipe.

## Credits and licence

AMB-1 is by Charles Vestal: <https://github.com/charlesvestal/fm1-amb> (v1.3.3, in `vendor/fm1-amb`, unchanged).
Its engine (`app/dsp/amb.c`), the WebAssembly API (`web/app/amb_api.c`) and the AudioWorklet (`web/app/worklet.js`)
are used as they are, under the Mozilla Public License 2.0. `src/index.html` follows upstream's web app (`web/app/index.html`)
for how it stores settings, starts the audio and draws the garden, and is MPL-2.0 too. AMB-1 builds on fm1-base and
felucca-bsp (Leo Kuroshita, Hügelton Instruments), both MPL-2.0.

M-VAVE and FM-1 are trademarks of their owners. Neither this app nor AMB-1 is affiliated with M-VAVE, Brian Eno or Hügelton Instruments.
