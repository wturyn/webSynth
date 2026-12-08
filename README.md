# webSynth

A small modular synth that runs in the browser. You get a Eurorack-style rack: you drop modules into it, patch them together with cables and play it from a MIDI keyboard. You can also use your computer keyboard if you don't have one plugged in.

There's no backend. It's plain TypeScript and the Web Audio API. All the sound is made in one AudioWorklet, which runs every module sample by sample. Because of that, feedback patches and audio-rate modulation work like they would on real hardware.

It's built for Chrome. Other browsers may work, but Web MIDI support is patchy outside Chromium.

**Try it here: https://wturyn.github.io/webSynth/**

## Running it

```
npm install
npm run dev
```

Open the URL Vite prints and click **Power**. Browsers won't start audio until you click something.

`npm run build` puts a static build in `dist/`. Serve it from any static host. Opening `index.html` straight from disk won't work, because Chrome blocks module scripts and worklets on `file://`.

## Playing

- **MIDI**: pick a device in the top bar, or leave it on "All MIDI inputs".
- **Computer keyboard**: `A`–`;` is the white keys and `W E T Y U O P` the black ones. `Z` / `X` shift the octave.
- **Knobs**: drag up and down to turn. Hold Shift for fine moves. Double-click to reset. The mouse wheel works too.
- **Switches**: click to flip.
- **Cables**: drag from one jack to another. If you drag from an input that already has a cable, you pick that cable up, and you can plug it somewhere else or drop it to unplug. Right-click a cable to delete it.
- **Modules**: add them with "Add module…". Drag a panel to move it, and right-click it to delete.

## Modules

| Module | What it does |
|---|---|
| MIDI-CV | Turns MIDI into pitch, gate, velocity, trigger, mod wheel, bend and aftertouch. Mono, last-note priority, with glide. |
| VCO | Saw, square, triangle and sine with FM, PWM and hard sync. Each one drifts a little, like an analog oscillator. |
| Ladder VCF | 4-pole ladder with LP24, LP12, BP and HP outputs. Self-oscillates at full resonance. |
| VCA | Linear or exponential response. |
| ADSR | Envelope with RC-style curves. |
| LFO | Four waveforms, bipolar or unipolar, with rate CV and reset. |
| Mixer | 4 channels that saturate gently when pushed. |
| Noise | White, pink and red noise. |
| S&H | Sample & hold. With nothing plugged into the input, it samples noise. |
| Atten | Two attenuverters with offset. Leave the input empty and you get a constant voltage. |
| Mult | One input copied to three outputs. |
| Scope | Two-channel oscilloscope. |
| Output | Goes to your speakers, with a bit of soft clipping. |

Signals follow loose Eurorack conventions: audio is ±5 V, pitch is 1 V/octave with 0 V = middle C, and gates are 0/10 V.

## Patches

Your patch saves itself to the browser's localStorage as you work, so a reload puts you back where you were. The **Patch** menu lets you:

- save named patches
- load one of the built-in examples (some of them play on their own, no keyboard needed)
- export or import a patch as JSON

Saved patches stay in that one browser on that one address, so export the ones you want to keep.

## Deploying

There's a GitHub Actions workflow that builds the site and publishes it to GitHub Pages on every push to `master`. Turn it on once under Settings → Pages → Source: GitHub Actions.
