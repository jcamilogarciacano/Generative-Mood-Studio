const sliderBindings = [
    { id: "calm-chaotic", labelId: "calm-chaotic-value", key: "calmChaotic" },
    { id: "dark-bright", labelId: "dark-bright-value", key: "darkBright" },
    { id: "simple-complex", labelId: "simple-complex-value", key: "simpleComplex" },
    { id: "organic-geometric", labelId: "organic-geometric-value", key: "organicGeometric" },
];
const defaultMood = {
    calmChaotic: 0.5,
    darkBright: 0.5,
    simpleComplex: 0.5,
    organicGeometric: 0.5,
};
class Soundscape {
    constructor() {
        this.active = false;
    }
    attach(p) {
        this.p5Ref = p;
    }
    start(mood) {
        var _a, _b;
        if (!this.p5Ref || this.active)
            return;
        const hasSound = typeof this.p5Ref.Oscillator === "function" &&
            typeof this.p5Ref.Noise === "function" &&
            typeof this.p5Ref.LowPass === "function";
        if (!hasSound) {
            console.warn("p5.sound is not available; skipping audio.");
            return;
        }
        const audioCtx = (_b = (_a = this.p5Ref).getAudioContext) === null || _b === void 0 ? void 0 : _b.call(_a);
        if (audioCtx && audioCtx.state !== "running") {
            audioCtx.resume();
        }
        this.drone = new this.p5Ref.Oscillator("sine");
        this.drone.amp(0);
        this.drone.start();
        this.noise = new this.p5Ref.Noise("brown");
        this.noise.amp(0);
        this.noise.start();
        this.filter = new this.p5Ref.LowPass();
        this.noise.disconnect();
        this.noise.connect(this.filter);
        this.reverb = new this.p5Ref.Reverb();
        this.reverb.process(this.drone, 5, 3);
        this.reverb.process(this.noise, 3, 2);
        this.active = true;
        this.update(mood);
    }
    stop() {
        var _a, _b;
        if (!this.active)
            return;
        (_a = this.drone) === null || _a === void 0 ? void 0 : _a.amp(0, 0.3);
        (_b = this.noise) === null || _b === void 0 ? void 0 : _b.amp(0, 0.3);
        this.active = false;
    }
    update(mood) {
        if (!this.active || !this.p5Ref || !this.drone || !this.noise)
            return;
        const freq = this.p5Ref.lerp(70, 260, mood.darkBright) + this.p5Ref.lerp(0, 120, mood.calmChaotic);
        const oscAmp = this.p5Ref.lerp(0.04, 0.22, mood.darkBright);
        this.drone.freq(freq);
        this.drone.amp(oscAmp, 0.25);
        const noiseAmp = this.p5Ref.lerp(0.0, 0.18, mood.calmChaotic);
        this.noise.amp(noiseAmp, 0.35);
        if (this.filter) {
            this.filter.freq(this.p5Ref.lerp(250, 3200, mood.darkBright));
            this.filter.res(this.p5Ref.lerp(0.2, 0.9, mood.organicGeometric));
        }
    }
    isActive() {
        return this.active;
    }
}
class Agent {
    constructor(p) {
        this.p = p;
        this.seed = this.p.random(1000);
        const start = this.randomPoint();
        this.pos = start.copy();
        this.prev = start.copy();
    }
    move(mood) {
        this.prev.set(this.pos);
        const noiseScale = this.p.lerp(0.0008, 0.0028, mood.simpleComplex);
        const flow = this.p.noise(this.pos.x * noiseScale, this.pos.y * noiseScale, this.seed);
        let angle = flow * this.p.TWO_PI * this.p.lerp(0.6, 2.0, mood.organicGeometric);
        angle += this.p.random(-0.9, 0.9) * mood.calmChaotic;
        const speed = this.p.lerp(0.5, 3.0, mood.calmChaotic);
        const velocity = this.p.createVector(Math.cos(angle), Math.sin(angle)).mult(speed);
        this.pos.add(velocity);
        if (mood.organicGeometric > 0.55) {
            const snap = this.p.map(mood.organicGeometric, 0.55, 1, 34, 12);
            this.pos.x = Math.round(this.pos.x / snap) * snap;
            this.pos.y = Math.round(this.pos.y / snap) * snap;
        }
        this.wrap();
    }
    draw(mood, palette) {
        const organic = 1 - mood.organicGeometric;
        const weight = this.p.lerp(0.9, 3.8, organic) + this.p.lerp(0, 1.6, mood.simpleComplex);
        const chaos = mood.calmChaotic;
        const accentBias = this.p.constrain(mood.simpleComplex * 0.45 + chaos * 0.4, 0, 1);
        const lineColor = this.p.lerpColor(palette.stroke, palette.accent, accentBias);
        this.p.stroke(lineColor);
        this.p.noFill();
        this.p.strokeWeight(weight);
        if (organic > 0.4) {
            const ctrlAmp = this.p.lerp(10, 22, organic) + chaos * 4;
            const c1x = this.prev.x + this.p.random(-ctrlAmp, ctrlAmp);
            const c1y = this.prev.y + this.p.random(-ctrlAmp, ctrlAmp);
            const c2x = this.pos.x + this.p.random(-ctrlAmp, ctrlAmp);
            const c2y = this.pos.y + this.p.random(-ctrlAmp, ctrlAmp);
            this.p.bezier(this.prev.x, this.prev.y, c1x, c1y, c2x, c2y, this.pos.x, this.pos.y);
        }
        else {
            const jitter = chaos * 6;
            this.p.line(this.prev.x, this.prev.y, this.pos.x + this.p.random(-jitter, jitter), this.pos.y + this.p.random(-jitter, jitter));
            if (this.p.random() < chaos * 0.06 + mood.simpleComplex * 0.03) {
                this.drawAccent(palette, mood);
            }
        }
    }
    reseed() {
        this.seed = this.p.random(1000);
        const start = this.randomPoint();
        this.pos = start.copy();
        this.prev = start.copy();
    }
    drawAccent(palette, mood) {
        const alpha = this.p.lerp(20, 70, mood.darkBright);
        const hue = this.p.hue(palette.accent);
        const sat = this.p.saturation(palette.accent);
        const bri = this.p.brightness(palette.accent);
        const size = this.p.lerp(4, 16, mood.simpleComplex);
        this.p.push();
        this.p.noStroke();
        this.p.fill(hue, sat, bri, alpha);
        if (mood.organicGeometric > 0.5) {
            this.p.rect(this.pos.x - size / 2, this.pos.y - size / 2, size, size, 3);
        }
        else {
            this.p.circle(this.pos.x, this.pos.y, size);
        }
        this.p.pop();
    }
    wrap() {
        if (this.pos.x < -10)
            this.pos.x = this.p.width + 10;
        if (this.pos.x > this.p.width + 10)
            this.pos.x = -10;
        if (this.pos.y < -10)
            this.pos.y = this.p.height + 10;
        if (this.pos.y > this.p.height + 10)
            this.pos.y = -10;
    }
    randomPoint() {
        return this.p.createVector(this.p.random(this.p.width), this.p.random(this.p.height));
    }
}
function computePalette(p, mood) {
    const baseHue = p.lerp(220, 42, mood.darkBright);
    const accentHue = (baseHue + p.lerp(-24, 46, mood.calmChaotic) + p.lerp(40, -10, mood.organicGeometric)) % 360;
    const bgHue = (baseHue + p.lerp(-10, 8, mood.calmChaotic) + 360) % 360;
    const bgSat = p.lerp(25, 48, mood.darkBright);
    const bgBright = p.lerp(6, 94, mood.darkBright * 0.9 + 0.1);
    const strokeSat = p.lerp(42, 82, mood.simpleComplex * 0.6 + mood.darkBright * 0.4);
    const strokeBright = p.lerp(32, 96, mood.darkBright);
    const accentSat = p.lerp(55, 90, mood.calmChaotic);
    const accentBright = p.lerp(60, 96, mood.darkBright);
    return {
        bgHue,
        bgSat,
        bgBright,
        stroke: p.color(baseHue, strokeSat, strokeBright, 92),
        accent: p.color(accentHue, accentSat, accentBright, 92),
    };
}
function createMoodSketch(canvasEl, mood, sound) {
    const moodRef = mood;
    const agents = [];
    let currentPalette;
    const sketch = (p) => {
        const desiredAgentCount = () => Math.max(6, Math.floor(p.lerp(10, 120, moodRef.simpleComplex)));
        const syncAgents = () => {
            const target = desiredAgentCount();
            while (agents.length < target) {
                agents.push(new Agent(p));
            }
            while (agents.length > target) {
                agents.pop();
            }
        };
        const overlayBackground = () => {
            if (!currentPalette)
                return;
            const fadeAlpha = p.map(moodRef.calmChaotic, 0, 1, 6, 22);
            p.noStroke();
            p.fill(currentPalette.bgHue, currentPalette.bgSat, currentPalette.bgBright, fadeAlpha);
            p.rect(0, 0, p.width, p.height);
        };
        const resizeCanvas = () => {
            const { clientWidth, clientHeight } = canvasEl;
            p.resizeCanvas(Math.max(clientWidth, 320), Math.max(clientHeight, 320));
        };
        p.setup = () => {
            const { clientWidth, clientHeight } = canvasEl;
            const canvas = p.createCanvas(Math.max(clientWidth, 320), Math.max(clientHeight, 360));
            canvas.parent(canvasEl);
            p.pixelDensity(1.5);
            p.colorMode(p.HSB, 360, 100, 100, 100);
            p.noiseDetail(2.4, 0.42);
            p.frameRate(60);
            currentPalette = computePalette(p, moodRef);
            p.background(currentPalette.bgHue, currentPalette.bgSat, currentPalette.bgBright);
            syncAgents();
            sound.attach(p);
        };
        p.windowResized = () => {
            resizeCanvas();
            syncAgents();
        };
        p.draw = () => {
            currentPalette = computePalette(p, moodRef);
            overlayBackground();
            syncAgents();
            for (const agent of agents) {
                agent.move(moodRef);
                agent.draw(moodRef, currentPalette);
            }
            if (sound.isActive()) {
                sound.update(moodRef);
            }
            if (p.frameCount % 720 === 0) {
                agents.forEach((agent) => agent.reseed());
            }
        };
    };
    new window.p5(sketch);
    return {
        setMood(next) {
            Object.assign(moodRef, next);
        },
        reseed() {
            agents.forEach((agent) => agent.reseed());
        },
    };
}
function setupUI(moodState, controls, sound) {
    const randomizeBtn = document.getElementById("randomize");
    const soundToggle = document.getElementById("sound-toggle");
    const soundStatus = document.getElementById("sound-status");
    const applyMood = () => {
        controls.setMood(moodState);
        if (sound.isActive())
            sound.update(moodState);
    };
    const updateFromInputs = () => {
        sliderBindings.forEach(({ id, labelId, key }) => {
            const slider = document.getElementById(id);
            const label = document.getElementById(labelId);
            if (!slider || !label)
                return;
            const value = Number(slider.value) / 100;
            moodState[key] = value;
            label.textContent = value.toFixed(2);
        });
        applyMood();
    };
    sliderBindings.forEach(({ id }) => {
        const slider = document.getElementById(id);
        slider === null || slider === void 0 ? void 0 : slider.addEventListener("input", updateFromInputs);
    });
    randomizeBtn === null || randomizeBtn === void 0 ? void 0 : randomizeBtn.addEventListener("click", () => {
        sliderBindings.forEach(({ id, labelId, key }) => {
            const slider = document.getElementById(id);
            const label = document.getElementById(labelId);
            if (!slider || !label)
                return;
            const next = Math.round(Math.random() * 100);
            slider.value = String(next);
            moodState[key] = next / 100;
            label.textContent = (next / 100).toFixed(2);
        });
        controls.reseed();
        applyMood();
    });
    soundToggle === null || soundToggle === void 0 ? void 0 : soundToggle.addEventListener("click", () => {
        if (sound.isActive()) {
            sound.stop();
            if (soundStatus)
                soundStatus.textContent = "Sound off";
            soundToggle.textContent = "Enable soundscape";
            return;
        }
        sound.start(moodState);
        if (sound.isActive()) {
            if (soundStatus)
                soundStatus.textContent = "Sound on (drone + noise)";
            soundToggle.textContent = "Disable soundscape";
        }
        else if (soundStatus) {
            soundStatus.textContent = "Sound unavailable (p5.sound missing)";
        }
    });
    updateFromInputs();
}
function mountApp() {
    const canvasEl = document.getElementById("canvas-holder");
    if (!canvasEl)
        return;
    const moodState = { ...defaultMood };
    const sound = new Soundscape();
    const controls = createMoodSketch(canvasEl, moodState, sound);
    setupUI(moodState, controls, sound);
}
document.addEventListener("DOMContentLoaded", mountApp);
