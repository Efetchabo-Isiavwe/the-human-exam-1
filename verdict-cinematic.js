/* =========================================================================
   VERDICT CINEMATIC (plan.md — ending presentation polish)
   Additive subsystem, same attach pattern as monolith-upgrade.js:
   waits for window.__GAME__, then intercepts the ending screen reveal.

   When an ending triggers (judgment submitted or time expired):
     1. The summary overlay is briefly held back.
     2. HUD + crosshair fade away; camera settles toward the Monolith
        with restrained damping and a subtle FOV pull (62 -> 56).
     3. Room lighting dims to obsidian / midnight-indigo while a warm
        gold focus light swells on the Monolith / Judgment Terminal.
     4. A deep, authoritative male voice reads the verdict aloud.
     5. A 55/82.5/110Hz filtered sub-bass drone beds the readout.
     6. After ~5.2s (or any click / key press) the existing ending
        summary + restart flow continues exactly as before.
   Everything is guarded and best-effort: if this module fails, the
   base game ending still works untouched.
   ========================================================================= */
import * as THREE from "three"

const ENDING_ID = "ending-screen"
const MORPH_SECONDS = 2.6
const REVEAL_DELAY_MS = 5200

let game = null
let scene = null
let camera = null
let rig = null // captured light bases + morph targets
let cinematic = null // active presentation state
let drone = null
let speechToken = 0
let selfMutate = false
let observer = null

function lerp(a, b, t) { return a + (b - a) * t }
function smoothstep(t) { return t * t * (3 - 2 * t) }

// ---------------------------------------------------------------------------
// Light rig capture
// ---------------------------------------------------------------------------
function captureRig() {
  const r = { ambient: [], hemi: [], dir: [], spot: [], gold: [], fov: 62 }
  scene.traverse((o) => {
    if (o.isAmbientLight) r.ambient.push({ l: o, i: o.intensity, c: o.color.clone(), to: new THREE.Color(0x141c38), toI: 0.55 })
    else if (o.isHemisphereLight) r.hemi.push({ l: o, i: o.intensity, c: o.color.clone(), to: new THREE.Color(0x2a3560), toI: 0.3 })
    else if (o.isDirectionalLight) r.dir.push({ l: o, i: o.intensity, toI: 0.18 })
    else if (o.isSpotLight) r.spot.push({ l: o, i: o.intensity, toI: 3.5 })
    else if (o.isPointLight) {
      const warm = o.color.r > o.color.b // gold pool (monolith / terminal)
      r.gold.push({ l: o, i: o.intensity, d: o.distance, c: o.color.clone(), warm, toI: warm ? 5.2 : 0.3, toD: warm ? 16 : o.distance })
    }
  })
  if (camera && camera.isPerspectiveCamera) r.fov = camera.fov
  return r
}

function applyMorph(k) {
  if (!rig) return
  rig.ambient.forEach((e) => { e.l.intensity = lerp(e.i, e.toI, k); e.l.color.copy(e.c).lerp(e.to, k) })
  rig.hemi.forEach((e) => { e.l.intensity = lerp(e.i, e.toI, k); e.l.color.copy(e.c).lerp(e.to, k) })
  rig.dir.forEach((e) => { e.l.intensity = lerp(e.i, e.toI, k) })
  rig.spot.forEach((e) => { e.l.intensity = lerp(e.i, e.toI, k) })
  rig.gold.forEach((e) => {
    e.l.intensity = lerp(e.i, e.toI, k)
    e.l.distance = lerp(e.d, e.toD, k)
  })
  if (camera && camera.isPerspectiveCamera) {
    camera.fov = lerp(rig.fov, 56, k)
    camera.updateProjectionMatrix()
  }
  if (cinematic) {
    // Restrained settle toward the Monolith with a faint breathing sway.
    const yaw = lerp(cinematic.startYaw, 0, k)
    camera.rotation.y = yaw + Math.sin(cinematic.t * 9) * 0.004 * (1 - k * 0.5)
  }
}

function resetRig() {
  if (!rig) return
  applyMorph(0)
  rig = null
}

// ---------------------------------------------------------------------------
// Sub-bass drone (Web Audio synthesizer)
// ---------------------------------------------------------------------------
function playDrone() {
  try {
    stopDrone()
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    if (ctx.state === "suspended") ctx.resume?.()
    const master = ctx.createGain()
    master.gain.setValueAtTime(0.0001, ctx.currentTime)
    master.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 2.2)
    const lp = ctx.createBiquadFilter()
    lp.type = "lowpass"
    lp.frequency.value = 200
    lp.Q.value = 0.7
    const oscs = [55, 82.5, 110].map((f, i) => {
      const o = ctx.createOscillator()
      o.type = i === 2 ? "triangle" : "sine"
      o.frequency.value = f
      const g = ctx.createGain()
      g.gain.value = i === 0 ? 1 : i === 1 ? 0.5 : 0.22
      o.connect(g); g.connect(lp); o.start()
      return o
    })
    const lfo = ctx.createOscillator() // gentle tape-warmth cutoff drift
    lfo.frequency.value = 0.12
    const lfoGain = ctx.createGain()
    lfoGain.gain.value = 40
    lfo.connect(lfoGain); lfoGain.connect(lp.frequency); lfo.start()
    lp.connect(master); master.connect(ctx.destination)
    drone = { ctx, nodes: [...oscs, lfo], master }
  } catch (_err) { drone = null }
}
function stopDrone() {
  const d = drone
  drone = null
  if (!d) return
  try {
    d.master.gain.cancelScheduledValues(d.ctx.currentTime)
    d.master.gain.setValueAtTime(Math.max(0.0001, d.master.gain.value), d.ctx.currentTime)
    d.master.gain.exponentialRampToValueAtTime(0.0001, d.ctx.currentTime + 0.6)
    d.nodes.forEach((n) => { try { n.stop(d.ctx.currentTime + 0.7) } catch (_e) { /* done */ } })
    setTimeout(() => { try { d.ctx.close() } catch (_e) { /* best-effort */ } }, 900)
  } catch (_err) { /* best-effort */ }
}

// ---------------------------------------------------------------------------
// Deep authoritative verdict voice (Web Speech synthesizer)
// ---------------------------------------------------------------------------
function speakVerdict(title, text) {
  const speech = window.speechSynthesis
  if (!speech) return
  const token = ++speechToken
  try {
    speech.cancel()
    const voices = speech.getVoices() || []
    const pick = () =>
      voices.find((v) => /male|daniel|arthur|alex|george|james/i.test(v.name || "")) ||
      voices.find((v) => /^en-GB/i.test(v.lang || "")) ||
      voices.find((v) => /^en/i.test(v.lang || "")) || null
    const parts = [title, text].filter(Boolean)
    const say = (i) => {
      if (token !== speechToken || i >= parts.length) return
      const u = new SpeechSynthesisUtterance(parts[i])
      const v = pick()
      if (v) { u.voice = v; u.lang = v.lang } else { u.lang = "en-GB" }
      u.pitch = 0.8
      u.rate = 0.88
      u.volume = 1.0
      u.onerror = () => { /* non-fatal */ }
      u.onend = () => setTimeout(() => say(i + 1), 420)
      speech.speak(u)
    }
    setTimeout(() => say(0), 900)
  } catch (_err) { /* voiceover is a nicety */ }
}
function stopVerdictVoice() {
  speechToken++
  try { window.speechSynthesis?.cancel() } catch (_err) { /* best-effort */ }
}

// ---------------------------------------------------------------------------
// Cinematic sequence
// ---------------------------------------------------------------------------
function setHidden(screenEl, hidden) {
  selfMutate = true
  screenEl.classList.toggle("hidden", hidden)
  requestAnimationFrame(() => { selfMutate = false })
}

function startCinematic(screenEl) {
  const title = document.getElementById("ending-title")?.textContent || ""
  const text = document.getElementById("ending-text")?.textContent || ""
  if (!rig) rig = captureRig()
  let startYaw = camera ? ((camera.rotation.y % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) : 0
  if (startYaw > Math.PI) startYaw -= Math.PI * 2
  cinematic = { t: 0, startYaw, revealed: false, screenEl, revealAt: performance.now() + REVEAL_DELAY_MS }
  // Suppress exploration UI so the verdict readout is visually dominant.
  const hud = document.getElementById("le-hud")
  if (hud) hud.style.opacity = "0"
  const cross = document.getElementById("le-crosshair")
  if (cross) cross.style.opacity = "0"
  playDrone()
  speakVerdict(title.replace(/^ENDING:\s*/, "Ending. "), text)
  game.onUpdate((dt) => {
    if (!cinematic) return
    cinematic.t = Math.min(1, cinematic.t + dt / MORPH_SECONDS)
    applyMorph(smoothstep(cinematic.t))
    if (cinematic.t >= 1 && !cinematic.revealed && performance.now() >= cinematic.revealAt) reveal()
  })
}

function reveal() {
  if (!cinematic || cinematic.revealed) return
  cinematic.revealed = true
  const screenEl = cinematic.screenEl
  cinematic = null
  if (screenEl) setHidden(screenEl, false) // existing summary + restart flow
}

function cancelCinematic() {
  // Restart (or external hide) during the presentation: restore everything.
  cinematic = null
  stopDrone()
  stopVerdictVoice()
  resetRig()
  const hud = document.getElementById("le-hud")
  if (hud) hud.style.opacity = ""
  const cross = document.getElementById("le-crosshair")
  if (cross) cross.style.opacity = ""
}

// Any click / key press during the cinematic advances to the report.
function skip() { if (cinematic && !cinematic.revealed) reveal() }
window.addEventListener("pointerdown", skip, true)
window.addEventListener("keydown", skip, true)

// ---------------------------------------------------------------------------
// Attach
// ---------------------------------------------------------------------------
function watchEnding(screenEl) {
  observer = new MutationObserver(() => {
    if (selfMutate || !screenEl.classList) return
    const shown = !screenEl.classList.contains("hidden")
    if (shown && !cinematic) {
      // Hold the overlay back and play the cinematic presentation first.
      setHidden(screenEl, true)
      try {
        startCinematic(screenEl)
      } catch (_err) {
        cancelCinematic()
        setHidden(screenEl, false)
      }
    } else if (!shown && cinematic) {
      cancelCinematic()
    } else if (!shown) {
      // Restart after the readout: restore room lighting and HUD.
      stopDrone()
      stopVerdictVoice()
      resetRig()
      const hud = document.getElementById("le-hud")
      if (hud) hud.style.opacity = ""
      const cross = document.getElementById("le-crosshair")
      if (cross) cross.style.opacity = ""
    }
  })
  observer.observe(screenEl, { attributes: true, attributeFilter: ["class"] })
}

function attach() {
  game = window.__GAME__
  if (!game || !game.scene || !game.camera) return false
  scene = game.scene
  camera = game.camera
  const screenEl = document.getElementById(ENDING_ID)
  if (!screenEl) return false
  watchEnding(screenEl)
  return true
}

let tries = 0
const poll = setInterval(() => {
  tries++
  let ok = false
  try { ok = attach() } catch (_err) { ok = false }
  if (ok || tries > 100) clearInterval(poll)
}, 100)
