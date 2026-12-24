// src/components/fun/sounds.ts
// Made on the spot rather than loaded. Each plays only after a click.
let audio: AudioContext | null = null

function start() {
  try {
    audio ??= new AudioContext()
    if (audio.state !== 'running') audio.resume().catch(() => {})
    return audio
  } catch {
    return null // no sound here; the page works without it
  }
}

// One note that starts at once and dies away
function note(a: AudioContext, at: number, pitch: number, loud: number, length: number, type: OscillatorType = 'sine') {
  const osc = a.createOscillator(), gain = a.createGain()
  osc.type = type
  osc.frequency.value = pitch
  gain.gain.setValueAtTime(0, at)
  gain.gain.linearRampToValueAtTime(loud, at + 0.003)
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length)
  osc.connect(gain).connect(a.destination)
  osc.start(at)
  osc.stop(at + length)
}

// One short knock of filtered noise
function knock(a: AudioContext, at: number, pitch: number, loud: number, length: number) {
  const buffer = a.createBuffer(1, Math.ceil(a.sampleRate * length), a.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3
  const noise = a.createBufferSource(), band = a.createBiquadFilter(), gain = a.createGain()
  noise.buffer = buffer
  band.type = 'bandpass'
  band.frequency.value = pitch
  band.Q.value = 3
  gain.gain.value = loud
  noise.connect(band).connect(gain).connect(a.destination)
  noise.start(at)
}

// The oven's timer ticking over a low hum
export function bake(seconds: number) {
  const a = start()
  if (!a) return
  const now = a.currentTime + 0.02
  for (let t = 0, i = 0; t < seconds - 0.1; t += 0.2, i++) knock(a, now + t, i % 2 ? 1900 : 2600, 0.5, 0.035)
  const hum = a.createOscillator(), gain = a.createGain()
  hum.type = 'triangle'
  hum.frequency.setValueAtTime(95, now)
  hum.frequency.linearRampToValueAtTime(140, now + seconds)
  gain.gain.setValueAtTime(0, now)
  gain.gain.linearRampToValueAtTime(0.09, now + 0.2)
  gain.gain.setValueAtTime(0.09, now + seconds - 0.12)
  gain.gain.linearRampToValueAtTime(0, now + seconds)
  hum.connect(gain).connect(a.destination)
  hum.start(now)
  hum.stop(now + seconds)
}

// A small bell
export function ding() {
  const a = start()
  if (!a) return
  const now = a.currentTime + 0.01
  for (const [ratio, loud, length] of [[1, 0.2, 1.6], [2.01, 0.08, 1], [2.99, 0.05, 0.6], [5.4, 0.03, 0.25]]) note(a, now, 1568 * ratio, loud, length)
}

// Things knocking against glass, hardest at each turn of the shake
export function rattle() {
  const a = start()
  if (!a) return
  const now = a.currentTime + 0.01
  for (let turn = 0; turn < 5; turn++) {
    for (let i = 0; i < 6; i++) {
      const at = now + turn * 0.12 + Math.random() * 0.07, loud = (0.4 + Math.random() * 0.6) * (1 - turn * 0.13)
      knock(a, at, 1400 + Math.random() * 3200, loud * 0.75, 0.04)
      if (i % 2) note(a, at, 2300 + Math.random() * 2400, loud * 0.035, 0.09)
    }
  }
}
