# Generative Mood Studio

Set a mood with four sliders and watch a generative painting follow it, with a matching ambient soundscape.

**[Open it in the browser →](https://jcamilogarciacano.github.io/Generative-Mood-Studio/)**

## How it works

- **Four mood axes:** calm ↔ chaotic, dark ↔ bright, simple ↔ complex, organic ↔ geometric.
- **Flow-field agents:** a swarm of agents moves through a Perlin-noise flow field. The mood sets their speed, how far the field twists them, how many there are, and whether they draw soft lines or hard-edged shapes.
- **Palette from mood:** background and stroke colours are computed from the sliders.
- **Soundscape:** a sine drone and filtered noise through a low-pass filter and reverb, retuned as the mood changes (p5.sound, opt-in).
- **Randomize** picks a new mood; resizing the window reshapes the field.

## Run it locally

```bash
npm install
npx tsc            # compiles src/main.ts to dist/main.js
python3 -m http.server 8080
```

Then open http://localhost:8080.

## Tech

TypeScript · p5.js and p5.sound (from the CDN) · plain CSS
