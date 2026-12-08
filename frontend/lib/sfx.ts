// tiny sounds made on the spot with the web audio api, no files to load.
// they stay quiet until the visitor has interacted with the page, and the
// whole thing can be switched off (remembered per device).

type Sound = "pop" | "lock" | "star" | "coin" | "wrong" | "fanfare" | "tick";

const KEY = "highfive-sound";
let ctx: AudioContext | null = null;

export function soundOn(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(KEY) !== "off";
}

export function setSound(on: boolean) {
  localStorage.setItem(KEY, on ? "on" : "off");
  window.dispatchEvent(new Event("highfive-sound"));
}

function audio(): AudioContext | null {
  if (typeof window === "undefined" || !soundOn()) return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(ac: AudioContext, freq: number, at: number, dur: number, type: OscillatorType = "sine", gain = 0.12) {
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime + at);
  g.gain.setValueAtTime(0.0001, ac.currentTime + at);
  g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + at + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + at + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + at);
  osc.stop(ac.currentTime + at + dur + 0.02);
  return osc;
}

export function play(sound: Sound) {
  const ac = audio();
  if (!ac) return;
  switch (sound) {
    case "pop":
      tone(ac, 660, 0, 0.09, "triangle", 0.1);
      tone(ac, 990, 0.05, 0.1, "triangle", 0.08);
      break;
    case "tick":
      tone(ac, 1200, 0, 0.04, "square", 0.03);
      break;
    case "lock":
      tone(ac, 523, 0, 0.12, "triangle");
      tone(ac, 784, 0.08, 0.16, "triangle");
      break;
    case "star":
      [784, 988, 1175, 1568].forEach((f, i) => tone(ac, f, i * 0.06, 0.2, "sine", 0.09));
      break;
    case "coin":
      tone(ac, 988, 0, 0.07, "square", 0.05);
      tone(ac, 1319, 0.06, 0.18, "square", 0.05);
      break;
    case "wrong":
      tone(ac, 300, 0, 0.14, "sawtooth", 0.05).frequency.exponentialRampToValueAtTime(180, ac.currentTime + 0.14);
      break;
    case "fanfare":
      [523, 659, 784, 1047].forEach((f, i) => tone(ac, f, i * 0.1, 0.28, "triangle", 0.1));
      tone(ac, 1047, 0.45, 0.5, "sine", 0.08);
      break;
  }
}
