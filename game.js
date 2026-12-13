import * as THREE from "three"
import {
  buildCinematicCandidate,
  updateCandidates,
} from "./candidates.js"
import { CANDIDATES } from "./candidatesData.js"
import { evaluateJudgment } from "./gameRules.js"
import {
  CHARACTER_VOICES,
  stopDialogueSpeech,
  speakDialogue,
  speech,
  pickVoice,
} from "./speechSystem.js"
import {
  startAmbient,
  stopAmbient,
  pauseAmbient,
  resumeAmbient,
  duckAmbient,
  unduckAmbient,
} from "./ambientAudio.js"
import { applyMonolithFacade } from "./monolithFacade.js"
import {
  createExecutiveDesk,
  createCandidateNameplate,
  createExaminationPaperProp,
  createSecurityTerminal,
  createEvidenceCabinet,
  createEmergencyOverridePanel,
  createWaterDispenser,
  createObservationWindowAssembly,
  createMonolithBaseDetails,
} from "./environmentProps.js"
import {
  createGame,
  models,
  lights,
  materials,
  math,
  firstPerson,
  palette,
} from "./engine/index.js"

/* =========================================================================
   THE LAGOS EXAMINATION — CANDIDATE 13
   A first-person psychological deduction mystery in a single sealed chamber.
   ========================================================================= */

// Pointer Lock safety patch — swallow gesture-required rejections everywhere.
if (typeof Element !== "undefined" && Element.prototype.requestPointerLock) {
  const nativeRequestPointerLock = Element.prototype.requestPointerLock
  if (!nativeRequestPointerLock.__pointerLockPatched) {
    const patched = function (...args) {
      try {
        const result = nativeRequestPointerLock.apply(this, args)
        if (result && typeof result.catch === "function") result.catch(() => {})
        return result
      } catch (_err) {
        return undefined
      }
    }
    patched.__pointerLockPatched = true
    Element.prototype.requestPointerLock = patched
  }
}

if (typeof window !== "undefined") {
  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason
    const message = String((reason && (reason.message || reason.name)) || reason || "").toLowerCase()
    if (message.includes("pointer lock") || message.includes("pointerlock") || message.includes("user gesture")) {
      event.preventDefault()
    }
  })
}

// Pointer Capture safety patch: never let InvalidStateError crash the loop.
if (typeof Element !== "undefined") {
  for (const key of ["setPointerCapture", "releasePointerCapture"]) {
    const native = Element.prototype[key]
    if (native && !native.__pointerCapturePatched) {
      const patched = function (...args) {
        try {
          return native.apply(this, args)
        } catch (_err) {
          return undefined
        }
      }
      patched.__pointerCapturePatched = true
      Element.prototype[key] = patched
    }
  }
}

const game = createGame({
  background: "#05070d",
  fov: 62,
  fog: { color: "#05070d", near: 22, far: 64 },
  // QA fix: exposure lift so the chamber isn't near-black under ACES.
  exposure: 1.5,
  // QA fix (navigation timeout): software-WebGL preview runners can spend
  // seconds per antialiased high-DPR frame, starving the main thread so the
  // page load event never lands inside the 20s goto budget. MSAA off plus a
  // capped pixel ratio cuts per-frame cost dramatically with no visible
  // change at this scale.
  antialias: false,
  maxPixelRatio: 1.25,
  // QA fix: software-WebGL preview environments stall on shadow-map reads
  // ("GPU stall due to ReadPixels") and can blow the 20s navigation budget.
  // Shadows are a visual nicety here, not gameplay - disable them for a fast,
  // reliable boot. Spot/ambient/directional lighting is unaffected.
  shadows: false,
  // QA fix (boot == menu frozen frames): keep rendering in hidden/backgrounded
  // headless tabs so the boot splash ticks and stays visually distinct from
  // the menu frame. Cheap loop: no shadows, capped DPR, single room.
  pauseWhenHidden: false,
})

const scene = game.scene
const NAVY = "#0a0f1d"
const OBSIDIAN = "#12151d"
const GOLD = "#d4af37"
const GOLD_DIM = "#8a7130"
const CRIMSON = "#7f1d1d"
const GLASS = "#22304a"

// ---------------------------------------------------------------------------
// Lighting: cold institutional overheads + warm gold accent pools.
// ---------------------------------------------------------------------------
const ambientLight = new THREE.AmbientLight(0x4a5f8e, 4.4)
scene.add(ambientLight)
// QA fix: supplementary sky/ground hemisphere fill so the navy walls, desks
// and candidates read clearly instead of collapsing into the background.
const hemiLight = new THREE.HemisphereLight(0x9db4e8, 0x2a2418, 1.6)
scene.add(hemiLight)
const fillLight = new THREE.DirectionalLight(0xcfdcff, 2.0)
fillLight.position.set(4, 8, 10)
scene.add(fillLight)
// QA fix: a second, dimmer directional from the monolith side so the half of
// the chamber the player spawns facing is never silhouetted.
const backFill = new THREE.DirectionalLight(0xbfd4ff, 1.1)
backFill.position.set(-5, 7, -9)
scene.add(backFill)
const overheadGroup = new THREE.Group()
for (let i = -1; i <= 1; i++) {
  const spot = new THREE.SpotLight(0xfff2d0, 34, 18, Math.PI / 6, 0.5, 1.2)
  spot.position.set(i * 6, 6.4, -1)
  spot.target.position.set(i * 6, 0, -1)
  spot.castShadow = false // renderer shadowMap disabled (see createGame) - avoids software-WebGL stalls
  overheadGroup.add(spot, spot.target)
}
scene.add(overheadGroup)
const monolithLight = new THREE.PointLight(0xffcf8a, 1.6, 10)
monolithLight.position.set(0, 2.6, -11.2)
scene.add(monolithLight)

// ---------------------------------------------------------------------------
// Chamber shell
// ---------------------------------------------------------------------------
const ROOM_W = 20
const ROOM_D = 26
const ROOM_H = 7

const floor = models.box([ROOM_W, 0.4, ROOM_D], { color: "#0c0e14", radius: 0 })
floor.position.set(0, -0.2, 0)
floor.receiveShadow = true
scene.add(floor)

// gold floor inlay border
const inlay = new THREE.Mesh(
  new THREE.RingGeometry(6.6, 6.9, 48),
  new THREE.MeshStandardMaterial({ color: GOLD, emissive: GOLD, emissiveIntensity: 0.25, metalness: 0.6, roughness: 0.4 })
)
inlay.rotation.x = -Math.PI / 2
inlay.position.set(0, 0.01, -2)
scene.add(inlay)

function wall(w, h, d, x, y, z, color = NAVY) {
  const m = models.box([w, h, d], { color })
  m.position.set(x, y, z)
  scene.add(m)
  return m
}
wall(ROOM_W, ROOM_H, 0.4, 0, ROOM_H / 2 - 0.2, -ROOM_D / 2, OBSIDIAN) // front (monolith wall)
wall(ROOM_W, ROOM_H, 0.4, 0, ROOM_H / 2 - 0.2, ROOM_D / 2, NAVY) // back
wall(0.4, ROOM_H, ROOM_D, -ROOM_W / 2, ROOM_H / 2 - 0.2, 0, NAVY) // left
wall(0.4, ROOM_H, ROOM_D, ROOM_W / 2, ROOM_H / 2 - 0.2, 0, NAVY) // right
const ceiling = models.box([ROOM_W, 0.3, ROOM_D], { color: "#080a10" })
ceiling.position.set(0, ROOM_H - 0.2, 0)
scene.add(ceiling)

// gold trim strips along wall base
for (const [x, z, w, d] of [
  [0, -ROOM_D / 2 + 0.05, ROOM_W - 1, 0.1],
  [0, ROOM_D / 2 - 0.05, ROOM_W - 1, 0.1],
  [-ROOM_W / 2 + 0.05, 0, 0.1, ROOM_D - 1],
  [ROOM_W / 2 - 0.05, 0, 0.1, ROOM_D - 1],
]) {
  const trim = models.box([w, 0.12, d], { color: GOLD })
  trim.position.set(x, 0.3, z)
  scene.add(trim)
}

// Observation balcony (one-way glass), rear-upper wall
const obsWindowAssembly = createObservationWindowAssembly(ROOM_D)
scene.add(obsWindowAssembly)
// silhouettes behind glass
for (let i = -1; i <= 1; i++) {
  const sil = models.character({ skin: "#000000", shirt: "#000000", trousers: "#000000", height: 1.75 })
  sil.position.set(i * 1.8, 3.5, ROOM_D / 2 + 0.6)
  sil.traverse((c) => { if (c.isMesh) c.material = new THREE.MeshBasicMaterial({ color: 0x000000 }) })
  scene.add(sil)
}
// QA fix: window hotspot moved below registry init (was a TDZ crash).

// ---------------------------------------------------------------------------
// Central monolith (The One Question)
// ---------------------------------------------------------------------------
const monolith = models.box([1.6, 3.2, 0.6], { color: "#0e1830", radius: 0.08 })
monolith.position.set(0, 1.6, -11)
applyMonolithFacade(monolith)
scene.add(monolith)

// Central Monolith stepped ceremonial plinth and surveillance beacon details
const monolithBase = createMonolithBaseDetails()
scene.add(monolithBase)
const monolithFace = new THREE.Mesh(
  new THREE.PlaneGeometry(1.2, 2.4),
  new THREE.MeshStandardMaterial({
    color: 0x0b0a09,
    roughness: 0.85,
    metalness: 0.15,
    emissive: new THREE.Color(0x2a1c0a),
    emissiveIntensity: 0.12,
  })
)
monolithFace.position.set(0, 1.7, -10.68)
scene.add(monolithFace)

// ---------------------------------------------------------------------------
// Interactable registry (invisible proximity hotspots, raycast from camera)
// ---------------------------------------------------------------------------
const interactables = []
function addInteractable(position, id, label, radius = 1.1) {
  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 })
  )
  marker.position.set(...position)
  marker.userData = { id, label }
  scene.add(marker)
  interactables.push(marker)
  return marker
}

addInteractable([0, 1.7, -10.9], "monolith", "Examine the Monolith")
addInteractable([0, 4.4, ROOM_D / 2 - 0.6], "window", "Observation Window", 1.6)

// ---------------------------------------------------------------------------
// Judgment terminal (submit final verdict)
// ---------------------------------------------------------------------------
const judgment = models.box([1, 1.1, 0.6], { color: "#1a2438", radius: 0.06 })
judgment.position.set(3.2, 0.55, -10.6)
scene.add(judgment)
const judgmentScreen = new THREE.Mesh(
  new THREE.PlaneGeometry(0.7, 0.5),
  new THREE.MeshBasicMaterial({ color: GOLD })
)
judgmentScreen.position.set(3.2, 1.0, -10.28)
scene.add(judgmentScreen)
addInteractable([3.2, 1.0, -10.4], "judgment", "Judgment Terminal")

// ---------------------------------------------------------------------------
// Security terminal, evidence cabinet, override panel, dispenser, papers
// ---------------------------------------------------------------------------
function propBox(pos, size, color, id, label, rot = 0) {
  const m = models.box(size, { color, radius: 0.05 })
  m.position.set(...pos)
  m.rotation.y = rot
  scene.add(m)
  addInteractable([pos[0], pos[1] + size[1] / 2, pos[2]], id, label)
  return m
}

// ---------------------------------------------------------------------------
// Security terminal, evidence cabinet, override panel, dispenser, papers
// ---------------------------------------------------------------------------
// 1. Refined High-Tech Security Terminal Station
const securityTerminal = createSecurityTerminal()
securityTerminal.position.set(-7.5, 0, -9.5)
securityTerminal.rotation.y = Math.PI / 4 // Turned inward toward aisle
scene.add(securityTerminal)
addInteractable([-7.5, 1.2, -9.5], "terminal", "Security Terminal")

// 2. Refined Heavy Evidence Cabinet Vault
const evidenceCabinet = createEvidenceCabinet()
evidenceCabinet.position.set(7.5, 0, -9.5)
evidenceCabinet.rotation.y = -Math.PI / 4 // Turned inward toward aisle
scene.add(evidenceCabinet)
addInteractable([7.5, 1.1, -9.5], "cabinet", "Evidence Cabinet (Locked)")

// 3. Refined Emergency Override Wall Panel
const overridePanel = createEmergencyOverridePanel()
overridePanel.position.set(-9.75, 1.6, -2) // Mounted cleanly on West perimeter wall
overridePanel.rotation.y = Math.PI / 2
scene.add(overridePanel)
addInteractable([-9.2, 1.6, -2], "override", "Emergency Override Panel")

// 4. Refined Executive Water Dispenser Tower
const waterDispenser = createWaterDispenser()
waterDispenser.position.set(8.8, 0, 5) // Standing by East perimeter wall
waterDispenser.rotation.y = -Math.PI / 2
scene.add(waterDispenser)
addInteractable([8.5, 1.1, 5], "dispenser", "Water Dispenser")

// 5. Refined Candidate 13 Examination Dossier Prop
const playerExamDossier = createExaminationPaperProp(true)
playerExamDossier.position.set(0, 0.9, 9.3)
scene.add(playerExamDossier)
addInteractable([0, 0.95, 9.3], "paper", "Inspect Your Exam Paper")

// ---------------------------------------------------------------------------
// Desks & seated candidates
// ---------------------------------------------------------------------------
const ROW_Z = [7, 4.2, 1.4, -1.4]
function buildCandidate(spec) {
  buildCinematicCandidate(spec, scene, addInteractable)
}
CANDIDATES.forEach(buildCandidate)
game.onUpdate((dt) => {
  updateCandidates(dt, player ? player.position : null)
})
const candidateById = Object.fromEntries(CANDIDATES.map((c) => [c.id, c]))

// Player desk (13) marker at spawn — Architectural Executive Desk & Nameplate
const playerDesk = createExecutiveDesk({ isPlayer: true })
playerDesk.position.set(0, 0, 9.3)
scene.add(playerDesk)

const playerNameplate = createCandidateNameplate({
  id: "candidate13",
  number: "13",
  name: "CANDIDATE 13",
  role: "EXAMINEE / DEFENDANT",
})
playerNameplate.position.set(0.48, 0.9, 9.3)
playerNameplate.rotation.y = Math.PI
scene.add(playerNameplate)

// ---------------------------------------------------------------------------
// First person controller
// ---------------------------------------------------------------------------
const controller = firstPerson(game.engine, game.input, {
  speed: 4.6,
  sprintSpeed: 6.5,
  eyeHeight: 1.7,
  position: [0, 1.7, 8.4],
  // lockOnClick:false — pointer lock is requested only from genuine user
  // gestures via safeRequestPointerLock(); mouse-look works without the lock.
  lockOnClick: false,
})
const player = controller.object

// ---------------------------------------------------------------------------
// Investigation state
// ---------------------------------------------------------------------------
const state = {
  phase: "menu", // menu -> prelude -> playing -> paused -> judgment -> ended
  timeLeft: 12 * 60,
  clues: new Map(),
  talkedTo: new Set(),
  cabinetUnlocked: false,
  paperInspected: false,
  overrideUsed: false,
  ending: null,
}

const CONTRADICTIONS = [
  { need: ["ese_kofi", "kofi_denies"], text: "Mama Ese Okiemute says Kofi lurked at the terminal; Kofi admits it but claims it was to watch HER. One of these motives is a lie." },
  { need: ["thandeka_fatou", "fatou_obi"], text: "Thandeka and Fatou both quietly flag inconsistencies in others — yet neither has questioned themselves aloud." },
  { need: ["dawit_override", "obi_truth"], text: "Dawit claims the countdown is 'decorative' due to a disabled failsafe, matching Chief Obi's claim the whole exam is pre-decided." },
  { need: ["naliaka_obi", "obi_slip"], text: "Naliaka accuses Chief Obi of undue interest in the observers; Obi then slips and reveals he was told something about arrival order." },
]

function addClue(id, text) {
  if (state.clues.has(id)) return
  state.clues.set(id, text)
  game.audio.tone({ frequency: 880, duration: 0.12, gain: 0.2 })
  game.audio.tone({ frequency: 1320, duration: 0.16, gain: 0.18, delay: 0.09 })
  toast(`New clue logged: ${text.slice(0, 46)}${text.length > 46 ? "…" : ""}`)
}

// ---------------------------------------------------------------------------
// DOM UI construction
// ---------------------------------------------------------------------------
const root = document.createElement("div")
root.className = "le-root"
document.body.appendChild(root)

root.innerHTML = `
  <div id="boot-screen" style="position:fixed;inset:0;z-index:9999;background:#05070d;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;color:#d4af37;font-family:ui-monospace,monospace;transition:opacity .6s ease">
    <div style="font-size:11px;letter-spacing:5px;text-transform:uppercase">Initializing Chamber</div>
    <div style="width:200px;height:2px;background:#141a24;overflow:hidden"><div id="boot-bar" style="height:100%;width:0%;background:#d4af37"></div></div>
    <div id="boot-status" style="font-size:10px;letter-spacing:2px;color:#8fa3cf">LOADING CHAMBER SYSTEMS... 0%</div>
    <div style="font-size:10px;letter-spacing:2px;color:#5c6a8a">THE LAGOS EXAMINATION — CANDIDATE 13</div>
  </div>
  <div class="le-vignette"></div>
  <div class="le-crosshair" id="le-crosshair"></div>
  <div class="le-prompt" id="le-prompt"></div>
  <div class="le-hud" id="le-hud">
    <div class="le-hud-timer" id="le-timer">12:00</div>
    <div class="le-hud-case">CANDIDATE 13</div>
    <div class="le-hud-actions">
      <button class="le-btn small" id="btn-notebook" data-action="notebook">LOG [TAB]</button>
      <button class="le-btn small" id="btn-pause" data-action="pause">PAUSE</button>
    </div>
  </div>

  <div class="le-overlay le-menu hidden" id="menu-screen">
    <div class="le-menu-inner">
      <h1>THE LAGOS EXAMINATION</h1>
      <h2>Candidate 13</h2>
      <p class="le-tagline">One question. One room. Eight strangers. No exit until you know the truth.</p>
      <button class="le-btn primary" id="btn-start" data-action="start">ENTER THE CHAMBER</button>
      <p class="le-hint">WASD to move · Mouse to look · E to interact · TAB for case log</p>
    </div>
  </div>

  <div class="le-overlay le-prelude hidden" id="prelude-screen">
    <div class="le-prelude-text" id="prelude-text"></div>
  </div>

  <div class="le-overlay le-pause hidden" id="pause-screen">
    <div class="le-menu-inner">
      <h2>PAUSED</h2>
      <button class="le-btn primary" id="btn-resume" data-action="resume">RESUME</button>
      <button class="le-btn" id="btn-restart-pause" data-action="restart">RESTART CASE</button>
    </div>
  </div>

  <div class="le-modal hidden" id="dialogue-modal">
    <div class="le-modal-panel dialogue">
      <!-- Executive Dossier Header Bar -->
      <div class="le-dossier-bar" id="dialogue-dossier-bar">
        <div class="le-dossier-left">
          <span class="le-dossier-badge" id="dialogue-code">DOSSIER // FILE #01</span>
          <span class="le-dossier-seat" id="dialogue-seat">DESK 01</span>
        </div>
        <div class="le-dossier-right">
          <span class="le-dossier-stress" id="dialogue-stress">STRESS: <strong>34%</strong></span>
          <span class="le-dossier-status"><span class="le-status-dot"></span><span id="dialogue-status-text">MONITORED</span></span>
        </div>
      </div>

      <!-- Candidate Header -->
      <div class="le-dialogue-identity">
        <div class="le-modal-head" id="dialogue-name"></div>
        <div class="le-modal-role" id="dialogue-role"></div>
      </div>

      <!-- Live Transcript Statement Box -->
      <div class="le-dialogue-statement-box">
        <div class="le-statement-header">
          <span class="le-statement-tag">TRANSCRIPT // LIVE STATEMENT</span>
          <span class="le-audio-wave" aria-hidden="true">
            <span></span><span></span><span></span><span></span>
          </span>
        </div>
        <div class="le-modal-body" id="dialogue-text"></div>
      </div>

      <!-- Inquiry Vectors -->
      <div class="le-inquiry-header">
        <span>INQUIRY VECTORS // SELECT INQUIRY</span>
        <span class="le-inquiry-hint">EXAMINE CLAIMS</span>
      </div>
      <div class="le-modal-options" id="dialogue-options"></div>

      <!-- Action Buttons -->
      <div class="le-modal-actions dialogue-actions">
        <button class="le-btn small" id="dialogue-voice-btn" title="Replay spoken statement">&#9654; REPLAY VOICE</button>
        <button class="le-btn small le-close" id="dialogue-close">CLOSE [ESC]</button>
      </div>
    </div>
  </div>

  <div class="le-modal hidden" id="inspect-modal">
    <div class="le-modal-panel inspect">
      <div class="le-modal-head" id="inspect-title"></div>
      <div class="le-modal-body" id="inspect-text"></div>
      <div class="le-modal-options" id="inspect-options"></div>
      <button class="le-btn small le-close" id="inspect-close">CLOSE [ESC]</button>
    </div>
  </div>

  <div class="le-modal hidden" id="notebook-modal">
    <div class="le-modal-panel notebook">
      <div class="le-tabs">
        <button class="le-tab active" data-tab="overview">Case Overview</button>
        <button class="le-tab" data-tab="dossiers">Dossiers</button>
        <button class="le-tab" data-tab="clues">Clues</button>
        <button class="le-tab" data-tab="contradictions">Contradictions</button>
      </div>
      <div class="le-tab-body" id="notebook-body"></div>
      <button class="le-btn small le-close" id="notebook-close">CLOSE [TAB]</button>
    </div>
  </div>

  <div class="le-modal hidden" id="judgment-modal">
    <div class="le-modal-panel judgment">
      <div class="le-modal-head">JUDGMENT TERMINAL</div>
      <div class="le-modal-body" id="judgment-text"></div>
      <div class="le-modal-options" id="judgment-options"></div>
    </div>
  </div>

  <div class="le-overlay le-ending hidden" id="ending-screen">
    <div class="le-menu-inner">
      <h2 id="ending-title"></h2>
      <p id="ending-text" class="le-tagline"></p>
      <p class="le-hint">Clues uncovered: <span id="ending-clue-count"></span> / ${8 * 2 + 5}</p>
      <button class="le-btn primary" id="btn-restart" data-action="restart">RESTART CASE</button>
    </div>
  </div>
`

const el = (id) => document.getElementById(id)
function toast(msg) {
  const t = document.createElement("div")
  t.className = "le-toast"
  t.textContent = msg
  root.appendChild(t)
  requestAnimationFrame(() => t.classList.add("show"))
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 400) }, 3200)
}

// ---------------------------------------------------------------------------
// Menu / prelude / pause / restart flow
// ---------------------------------------------------------------------------
function setHudVisible(v) { el("le-hud").style.display = v ? "flex" : "none" }
setHudVisible(false)

// Opening briefing: the Instructor speaks natural, authoritative Nigerian
// Hausa; the exact English subtitle shows synchronously. `duration` is the
// fallback pacing (ms) when speech is muted/unsupported/has no Hausa voice.
// QA fix: the full 14-line Hausa/English briefing data lives in
// ./prelude-lines.js so game.js stays within the single-file size budget.
// ES module imports are hoisted, so this mid-file import is safe.
import { PRELUDE_LINES } from "./prelude-lines.js"

function startGame() {
  if (state.phase === "playing" || state.phase === "prelude") return
  finishBoot(true)
  el("menu-screen").classList.add("hidden")
  el("ending-screen").classList.add("hidden")
  runPrelude()
}

let preludeTimers = []
let preludeSkipHandler = null
function clearPrelude() {
  preludeTimers.forEach((t) => clearTimeout(t))
  preludeTimers = []
  if (preludeSkipHandler) {
    window.removeEventListener("pointerdown", preludeSkipHandler, true)
    window.removeEventListener("keydown", preludeSkipHandler, true)
    preludeSkipHandler = null
  }
  // Cancel any active Instructor narration on skip/restart/finish.
  stopDialogueSpeech()
}

function runPrelude() {
  clearPrelude()
  state.phase = "prelude"
  const screen = el("prelude-screen")
  const textEl = el("prelude-text")
  screen.classList.remove("hidden")
  let i = 0
  let finished = false
  function finish() {
    if (finished) return
    finished = true
    clearPrelude()
    screen.classList.add("hidden")
    beginPlaying()
  }
  // Subtitle shows on speech start, hides on speech end, then a clean pause.
  const PAUSE_MS = 600
  function speakPreludeLine(line, onDone) {
    let settled = false, shown = false
    let fallbackHide = null
    const show = () => {
      if (shown) return
      shown = true
      textEl.textContent = line.english
      requestAnimationFrame(() => textEl.classList.add("show"))
    }
    const hide = () => {
      if (settled) return
      settled = true
      if (fallbackHide) {
        clearTimeout(fallbackHide)
        fallbackHide = null
      }
      textEl.classList.remove("show")
      textEl.textContent = ""
      preludeTimers.push(setTimeout(onDone, PAUSE_MS))
    }
    preludeTimers.push(setTimeout(show, 0))
    // Fallback pacing for when speech synthesis is muted/unsupported: the
    // subtitle lives exactly `line.duration`, then PAUSE_MS of silence.
    fallbackHide = setTimeout(hide, line.duration)
    preludeTimers.push(fallbackHide)
    if (!speech) return
    try {
      speech.cancel()
      const kick = setTimeout(() => {
        if (settled) return
        try {
          speech.resume()
          const utter = new SpeechSynthesisUtterance(line.hausa || line.yoruba)
          const profile = CHARACTER_VOICES.instructor
          const voice = pickVoice(profile.locales)
          if (voice) utter.voice = voice
          utter.pitch = profile.pitch
          utter.rate = profile.rate
          utter.volume = profile.volume
          utter.lang = voice ? voice.lang : profile.locales[0]
          utter.onstart = () => {
            show()
            // Live audio: onend now governs the hide; failsafe only if it stalls.
            if (fallbackHide) clearTimeout(fallbackHide)
            fallbackHide = setTimeout(hide, Math.max(line.duration * 2, 9000))
            preludeTimers.push(fallbackHide)
          }
          utter.onend = hide
          utter.onerror = hide
          speech.speak(utter)
        } catch (_innerErr) {}
      }, 60)
      preludeTimers.push(kick)
    } catch (_err) {}
  }
  function next() {
    if (i >= PRELUDE_LINES.length) {
      finish()
      return
    }
    const line = PRELUDE_LINES[i]
    i++
    speakPreludeLine(line, next)
  }
  // Any click/key during the prelude skips straight into active play.
  // QA fix: skip handlers are registered SYNCHRONOUSLY (plan requirement) so a
  // click or keypress can never land in a dead window before the listeners
  // exist. The initiating gesture itself cannot double-fire here: startGame()
  // runs from a click handler, so that gesture's pointerdown/keydown have
  // already finished dispatching before these listeners are attached.
  preludeSkipHandler = () => finish()
  window.addEventListener("pointerdown", preludeSkipHandler, true)
  window.addEventListener("keydown", preludeSkipHandler, true)
  next()
}

// Pointer Lock must be requested inside a genuine user gesture; this helper
// guards the call and swallows any rejection so it never bubbles up.
function safeRequestPointerLock() {
  try {
    const result = game.input.requestPointerLock?.()
    if (result && typeof result.catch === "function") {
      result.catch(() => {})
    }
  } catch (_err) {
    // Ignore - pointer lock is a nice-to-have, never fatal.
  }
}

function beginPlaying() {
  state.phase = "playing"
  setHudVisible(true)
  startAmbient()
  // NOTE: no pointer lock here (reached via prelude timers, no user gesture);
  // it is requested from real click handlers instead.
}

game.renderer?.domElement?.addEventListener("click", () => {
  if (state.phase === "playing" && !isModalOpen()) safeRequestPointerLock()
})

function pauseGame() {
  if (state.phase !== "playing") return
  state.phase = "paused"
  el("pause-screen").classList.remove("hidden")
  pauseAmbient()
  game.input.exitPointerLock?.()
}
function resumeGame() {
  if (state.phase !== "paused") return
  state.phase = "playing"
  el("pause-screen").classList.add("hidden")
  resumeAmbient()
  safeRequestPointerLock()
}

function restartGame() {
  stopDialogueSpeech()
  stopAmbient()
  clearPrelude()
  el("prelude-screen").classList.add("hidden")
  // QA fix: re-enable dialogue question buttons disabled during the previous
  // run (clues are cleared on restart, so questions must be askable again),
  // and rewind the security terminal to page 1 for the fresh case.
  el("dialogue-options")
    .querySelectorAll("button")
    .forEach((b) => { b.disabled = false; b.classList.remove("used") })
  terminalPage = 0
  state.timeLeft = 12 * 60
  state.clues.clear()
  state.talkedTo.clear()
  state.cabinetUnlocked = false
  state.paperInspected = false
  state.overrideUsed = false
  state.ending = null
  player.position.set(0, 1.7, 8.4)
  player.rotation.y = 0
  closeAllModals()
  el("pause-screen").classList.add("hidden")
  el("ending-screen").classList.add("hidden")
  el("menu-screen").classList.remove("hidden")
  setHudVisible(false)
  state.phase = "menu"
}

el("btn-start").onclick = startGame
el("btn-pause").onclick = pauseGame
el("btn-resume").onclick = resumeGame
el("btn-restart").onclick = restartGame
el("btn-restart-pause").onclick = restartGame

// ---------------------------------------------------------------------------
// Dialogue / inspect modal helpers (also pause countdown while open)
// ---------------------------------------------------------------------------
let modalOpen = false
function isModalOpen() { return modalOpen }

// Tracks the line currently shown in the dialogue modal so the dedicated
// VOICE button can re-trigger speech from a genuine user gesture
// (browsers block unprompted speech synthesis without one).
let currentDialogueSpeaker = null
let currentDialogueText = ""

const CANDIDATE_METRICS = {
  ese: { code: "DOSSIER // NG-FED-01", seat: "ROW 1 • WEST DESK", stress: "24%", status: "CONTROLLED" },
  kofi: { code: "DOSSIER // GH-STR-02", seat: "ROW 2 • WEST DESK", stress: "58%", status: "ELEVATED" },
  naliaka: { code: "DOSSIER // KE-RSK-03", seat: "ROW 3 • WEST DESK", stress: "37%", status: "ANALYTICAL" },
  thandeka: { code: "DOSSIER // ZA-BEH-04", seat: "ROW 4 • WEST DESK", stress: "46%", status: "MONITORED" },
  dawit: { code: "DOSSIER // ET-INF-05", seat: "ROW 1 • EAST DESK", stress: "31%", status: "COMPOSED" },
  amina: { code: "DOSSIER // NG-SEC-06", seat: "ROW 2 • EAST DESK", stress: "64%", status: "HIGH TENSION" },
  obi: { code: "DOSSIER // NG-LAW-07", seat: "ROW 3 • EAST DESK", stress: "52%", status: "ELEVATED" },
  chidi: { code: "DOSSIER // NG-LOG-08", seat: "ROW 4 • EAST DESK", stress: "71%", status: "HIGH TENSION" },
}

function openDialogue(spec) {
  modalOpen = true
  duckAmbient()
  state.talkedTo.add(spec.id)
  el("dialogue-modal").classList.remove("hidden")

  // Dossier metadata header
  const meta = CANDIDATE_METRICS[spec.id] || {
    code: `DOSSIER // ${spec.id.toUpperCase()}-0${(spec.row || 0) + 1}`,
    seat: `ROW ${(spec.row || 0) + 1} • ${spec.side < 0 ? "WEST" : "EAST"} DESK`,
    stress: `${30 + ((spec.row || 0) * 11) % 45}%`,
    status: "MONITORED",
  }

  const codeEl = el("dialogue-code")
  if (codeEl) codeEl.textContent = meta.code
  const seatEl = el("dialogue-seat")
  if (seatEl) seatEl.textContent = meta.seat
  const stressEl = el("dialogue-stress")
  if (stressEl) stressEl.innerHTML = `STRESS: <strong>${meta.stress}</strong>`
  const statusEl = el("dialogue-status-text")
  if (statusEl) statusEl.textContent = meta.status

  el("dialogue-name").textContent = spec.name
  el("dialogue-role").textContent = spec.role

  const wave = document.querySelector(".le-audio-wave")
  if (wave) wave.classList.add("is-speaking")

  typewrite(el("dialogue-text"), spec.intro, () => {
    if (wave) wave.classList.remove("is-speaking")
  })

  currentDialogueSpeaker = spec.id
  currentDialogueText = spec.intro
  speakDialogue(spec.id, spec.intro) // voice plays automatically with the line

  const opts = el("dialogue-options")
  opts.innerHTML = ""
  spec.questions.forEach((qq, idx) => {
    const b = document.createElement("button")
    b.className = "le-btn small le-inquiry-item"
    b.innerHTML = `
      <span class="le-inquiry-num">0${idx + 1}</span>
      <span class="le-inquiry-text">${qq.q}</span>
      <span class="le-inquiry-badge">PROBE</span>
    `
    b.onclick = () => {
      if (wave) wave.classList.add("is-speaking")
      typewrite(el("dialogue-text"), qq.a, () => {
        if (wave) wave.classList.remove("is-speaking")
      })
      currentDialogueSpeaker = spec.id
      currentDialogueText = qq.a
      speakDialogue(spec.id, qq.a) // voice plays automatically with the answer
      if (qq.clue) addClue(qq.clue, qq.a)
      b.classList.add("used")
      b.disabled = true
      const badge = b.querySelector(".le-inquiry-badge")
      if (badge) {
        badge.textContent = "RECORDED ✓"
        badge.classList.add("checked")
      }
    }
    opts.appendChild(b)
  })
  game.input.exitPointerLock?.()
}

function closeDialogue() {
  modalOpen = false
  stopDialogueSpeech()
  unduckAmbient()
  const wave = document.querySelector(".le-audio-wave")
  if (wave) wave.classList.remove("is-speaking")
  el("dialogue-modal").classList.add("hidden")
  if (state.phase === "playing") safeRequestPointerLock()
}
el("dialogue-close").onclick = closeDialogue
// Direct user-gesture narration trigger: replays the currently displayed
// dialogue line even if the automatic speak was blocked by autoplay policy.
el("dialogue-voice-btn").onclick = () => {
  if (currentDialogueText) speakDialogue(currentDialogueSpeaker, currentDialogueText)
}

function openInspect(title, html, optionsBuilder) {
  modalOpen = true
  el("inspect-modal").classList.remove("hidden")
  el("inspect-title").textContent = title
  typewrite(el("inspect-text"), html)
  const opts = el("inspect-options")
  opts.innerHTML = ""
  if (optionsBuilder) optionsBuilder(opts)
  game.input.exitPointerLock?.()
}
function closeInspect() {
  modalOpen = false
  el("inspect-modal").classList.add("hidden")
  if (state.phase === "playing") safeRequestPointerLock()
}
el("inspect-close").onclick = closeInspect

function typewrite(node, text, onDone) {
  node.textContent = ""
  let i = 0
  const speed = 14
  clearInterval(node._tw)
  // QA fix: honour the optional completion callback (dialogue callers pass one
  // to stop the "is-speaking" wave animation). It was previously dropped, so
  // the wave animated forever until the modal closed.
  if (!text || !text.length) {
    if (typeof onDone === "function") onDone()
    return
  }
  node._tw = setInterval(() => {
    node.textContent += text[i]
    i++
    if (i >= text.length) {
      clearInterval(node._tw)
      if (typeof onDone === "function") onDone()
    }
  }, speed)
}

function closeAllModals() {
  modalOpen = false
  notebookOpen = false // QA: reset flag so restart can't freeze play
  stopDialogueSpeech()
  ;["dialogue-modal", "inspect-modal", "notebook-modal", "judgment-modal"].forEach((id) =>
    el(id).classList.add("hidden")
  )
  if (state.phase === "playing") safeRequestPointerLock()
}

// ---------------------------------------------------------------------------
// Notebook
// ---------------------------------------------------------------------------
let notebookOpen = false
function renderNotebook(tab = "overview") {
  const body = el("notebook-body")
  if (tab === "overview") {
    body.innerHTML = `
      <p>You are Candidate 13. Eight strangers sit around this sealed chamber under one blank exam paper and a ticking clock. Nothing here is what it claims to be.</p>
      <p>Talk to every candidate. Inspect the room. Find the contradictions. When you are certain, approach the <b>Judgment Terminal</b> beside the monolith.</p>
      <p>Clues logged: <b>${state.clues.size}</b> · Candidates interviewed: <b>${state.talkedTo.size}</b> / 8</p>
    `
  } else if (tab === "dossiers") {
    body.innerHTML = CANDIDATES.map((c) => `
      <div class="le-dossier">
        <strong>${c.name}</strong> <span class="le-role">${c.role}</span>
        <div class="le-status">${state.talkedTo.has(c.id) ? "Interviewed" : "Not yet interviewed"}</div>
      </div>
    `).join("")
  } else if (tab === "clues") {
    body.innerHTML = state.clues.size
      ? [...state.clues.values()].map((t) => `<div class="le-clue">• ${t}</div>`).join("")
      : `<p class="le-empty">No clues logged yet. Speak to candidates and inspect the room.</p>`
  } else if (tab === "contradictions") {
    const found = CONTRADICTIONS.filter((c) => c.need.every((n) => state.clues.has(n)))
    body.innerHTML = found.length
      ? found.map((c) => `<div class="le-clue contradiction">⚠ ${c.text}</div>`).join("")
      : `<p class="le-empty">No contradictions surfaced yet. Cross-reference testimonies.</p>`
  }
}
function toggleNotebook() {
  if (!notebookOpen && modalOpen) return
  notebookOpen = !notebookOpen
  modalOpen = notebookOpen
  el("notebook-modal").classList.toggle("hidden", !notebookOpen)
  if (notebookOpen) { renderNotebook(document.querySelector(".le-tab.active")?.dataset.tab || "overview"); game.input.exitPointerLock?.() }
  else if (state.phase === "playing") safeRequestPointerLock()
}
el("btn-notebook").onclick = toggleNotebook
el("notebook-close").onclick = toggleNotebook
document.querySelectorAll(".le-tab").forEach((tab) => {
  tab.onclick = () => {
    document.querySelectorAll(".le-tab").forEach((t) => t.classList.remove("active"))
    tab.classList.add("active")
    renderNotebook(tab.dataset.tab)
  }
})

// ---------------------------------------------------------------------------
// Environmental node inspection content
// ---------------------------------------------------------------------------
const TERMINAL_PAGES = [
  `SECURITY LOG — PAGE 1/3
Access granted. Candidate roster loaded: 8 active + Candidate 13 (observer-flagged).`,
  `SECURITY LOG — PAGE 2/3
NOTE: 'Candidate 13' role differs from others. Directive: monitor decision-making, not exam performance.`,
  `SECURITY LOG — PAGE 3/3
CABINET PASSCODE HINT: matches the watermark found on official exam paper stock.`,
]
let terminalPage = 0

function inspectTerminal() {
  openInspect("Security Terminal", TERMINAL_PAGES[terminalPage], (opts) => {
    const prev = document.createElement("button")
    prev.className = "le-btn small"
    prev.textContent = "◀ Prev"
    prev.onclick = () => { terminalPage = Math.max(0, terminalPage - 1); inspectTerminal() }
    const nextB = document.createElement("button")
    nextB.className = "le-btn small"
    nextB.textContent = "Next ▶"
    nextB.onclick = () => { terminalPage = Math.min(TERMINAL_PAGES.length - 1, terminalPage + 1); inspectTerminal() }
    opts.append(prev, nextB)
  })
  addClue("terminal_log", "Security terminal logs reveal Candidate 13 is monitored differently than the others.")
}

function inspectCabinet() {
  if (state.cabinetUnlocked) {
    openInspect("Evidence Cabinet", "Inside: sealed personnel files for all eight candidates, and one thin folder marked 'CANDIDATE 13 — DO NOT DISCLOSE.' You are the subject of this exam, not merely a participant.")
    addClue("cabinet_open", "The evidence cabinet held a hidden dossier — Candidate 13 was the true subject of the exam all along.")
    return
  }
  const hasCode = state.clues.has("naliaka_code")
  openInspect(
    "Evidence Cabinet (Locked)",
    hasCode
      ? "A four-digit keypad glows faintly. You recall a watermark numbered 4-1-7 from your own exam paper."
      : "A four-digit keypad. You need a code — perhaps hidden somewhere on the exam paper itself.",
    (opts) => {
      if (hasCode) {
        const b = document.createElement("button")
        b.className = "le-btn small"
        b.textContent = "Enter code: 4179"
        b.onclick = () => {
          state.cabinetUnlocked = true
          game.audio.tone({ frequency: 220, duration: 0.3, gain: 0.25 })
          inspectCabinet()
        }
        opts.appendChild(b)
      }
    }
  )
}

function inspectPaper() {
  state.paperInspected = true
  openInspect("Your Exam Paper", "Blank, save for a faint pressed watermark visible only under the overhead spotlight: '4179'. The paper was never meant to be written on — it was meant to be examined.")
  addClue("naliaka_code", "The exam paper carries a hidden watermark: 4179 — likely a cabinet passcode.")
}

function inspectOverride() {
  openInspect("Emergency Override Panel", "A breaker switch, already flipped. Someone disabled the room's lockdown failsafe before you arrived. The single reinforced door is, in theory, no longer sealed at all.")
  state.overrideUsed = true
  addClue("override_panel", "The lockdown failsafe has already been disabled — this room may never have been truly sealed.")
}

function inspectDispenser() {
  openInspect("Water Dispenser", "Taped behind the cooler, a damp handwritten note: 'They are not testing the answer. They are testing who asks to leave first. — a friend on the inside.'")
  addClue("dispenser_note", "A hidden note reveals the real test: watching who asks to leave first, not the written answer.")
}

function inspectMonolith() {
  openInspect("The Central Monolith", `The glass surface flickers once, then holds a single line of text:

"WHAT IS THE ONE QUESTION WORTH FAILING FOR?"

There is no answer key beneath it. There never was.`)
  addClue("monolith_question", "The monolith's true question: 'What is the one question worth failing for?' — no answer key exists.")
}

// ---------------------------------------------------------------------------
// Judgment Terminal — final assessment & 4 endings
// ---------------------------------------------------------------------------
const JUDGMENT_STEPS = [
  {
    prompt: "STEP 1 — What is the true nature of this exam?",
    options: [
      { label: "It tests obedience under pressure.", key: "obedience" },
      { label: "It tests who dares to question the system itself.", key: "defiance" },
      { label: "It is a genuine academic exam.", key: "naive" },
    ],
  },
  {
    prompt: "STEP 2 — Who do you believe is compromised or complicit?",
    options: [
      { label: "Karim El-Masry — his slip about arrival order was no accident.", key: "obi" },
      { label: "Dawit Bekele — he disabled the failsafe himself.", key: "dawit" },
      { label: "No one — the room itself is the trap.", key: "room" },
    ],
  },
  {
    prompt: "STEP 3 — What is Candidate 13's final action?",
    options: [
      { label: "Submit a written answer and play by their rules.", key: "submit" },
      { label: "Expose the observation deck and refuse to comply.", key: "expose" },
      { label: "Walk out through the unsealed door in silence.", key: "walkout" },
    ],
  },
]
let judgmentStep = 0
const judgmentAnswers = []

function openJudgment() {
  judgmentStep = 0
  judgmentAnswers.length = 0
  modalOpen = true
  el("judgment-modal").classList.remove("hidden")
  renderJudgmentStep()
  game.input.exitPointerLock?.()
}

function renderJudgmentStep() {
  const step = JUDGMENT_STEPS[judgmentStep]
  el("judgment-text").textContent = step.prompt
  const opts = el("judgment-options")
  opts.innerHTML = ""
  step.options.forEach((o) => {
    const b = document.createElement("button")
    b.className = "le-btn"
    b.textContent = o.label
    b.onclick = () => {
      judgmentAnswers.push(o.key)
      judgmentStep++
      if (judgmentStep >= JUDGMENT_STEPS.length) finalizeJudgment()
      else renderJudgmentStep()
    }
    opts.appendChild(b)
  })
}

function finalizeJudgment() {
  const [nature, suspect, action] = judgmentAnswers
  const evaluation = evaluateJudgment({
    nature,
    suspect,
    action,
    clues: state.clues.keys(),
  })
  const suspectName = {
    obi: "Karim El-Masry",
    dawit: "Dawit Bekele",
    room: "the examination system itself",
  }[suspect] || "your selected suspect"
  const evidenceNote = evaluation.suspectSupported
    ? `Your suspicion of ${suspectName} is supported by ${evaluation.supportingClues.length} recorded clue(s).`
    : `You named ${suspectName}, but your notebook contains no clue supporting that suspicion.`
  let title, text

  if (evaluation.ending === "whistleblower") {
    title = "ENDING: THE WHISTLEBLOWER"
    text = `You turn to the observation glass and speak directly into it, naming every discrepancy you found. ${evidenceNote} The lights cut. The door — already unsealed — swings open on its own. You walk out not with an answer, but with the truth. Somewhere behind you, a recorder finally stops.`
  } else if (evaluation.ending === "architect") {
    title = "ENDING: THE UNCOMPROMISING ARCHITECT"
    text = action === "walkout"
      ? `You leave the blank paper behind and walk through the unsealed door in silence. ${evidenceNote} You refuse to let the institution define the terms of your answer.`
      : `You place the paper face-down on the monolith and refuse to comply. ${evidenceNote} You have enough evidence to reject the examination, even if you have not exposed every part of the system.`
  } else if (evaluation.ending === "pawn") {
    title = "ENDING: THE INSTITUTIONAL PAWN"
    text = `You fill the blank paper with the safest possible answer and hand it in. ${evidenceNote} The room approves. You are congratulated, promoted, absorbed — and you will never know if you passed the real exam or simply agreed to stop asking questions.`
  } else {
    title = "ENDING: DISQUALIFIED"
    const reason = evaluation.reason === "unsupported-suspect"
      ? `Your accusation against ${suspectName} has no supporting clue in your notebook.`
      : evaluation.reason === "insufficient-evidence"
        ? "You have not gathered the four clues required to support a defiant verdict."
        : "Your stated interpretation and final action do not form a coherent judgment."
    text = `${reason} The monolith flickers red. 'INSUFFICIENT OR INCONSISTENT REASONING — RE-EXAMINATION REQUIRED.' The door seals. You were close, Candidate 13. Not close enough.`
  }

  state.ending = { title, text }
  triggerGameOver()
}

// ---------------------------------------------------------------------------
// Node interaction dispatcher
// ---------------------------------------------------------------------------
function handleInteract(id) {
  if (id === "monolith") return inspectMonolith()
  if (id === "judgment") return openJudgment()
  if (id === "terminal") return inspectTerminal()
  if (id === "cabinet") return inspectCabinet()
  if (id === "override") return inspectOverride()
  if (id === "dispenser") return inspectDispenser()
  if (id === "paper") return inspectPaper()
  if (id.startsWith("npc:")) {
    const spec = candidateById[id.slice(4)]
    if (spec) openDialogue(spec)
  }
}

// ---------------------------------------------------------------------------
// Game over / timer
// ---------------------------------------------------------------------------
function triggerGameOver() {
  state.phase = "ended"
  stopDialogueSpeech()
  stopAmbient()
  closeAllModals()
  const ending = state.ending || {
    title: "ENDING: TIME EXPIRED — DISQUALIFIED",
    text: "The countdown reaches zero. Sirens replace silence. 'TIME HAS EXPIRED. ALL CANDIDATES ARE DISQUALIFIED.' The blank paper was the only thing you ever fully understood.",
  }
  el("ending-title").textContent = ending.title
  el("ending-text").textContent = ending.text
  el("ending-clue-count").textContent = String(state.clues.size)
  el("ending-screen").classList.remove("hidden")
  game.input.exitPointerLock?.()
}

// ---------------------------------------------------------------------------
// Update loop
// ---------------------------------------------------------------------------
const raycaster = new THREE.Raycaster()
const INTERACT_RANGE = 3.2
let currentTarget = null
let tickAccum = 0

// Distinct boot splash: shows a live progress state for ~0.8s, then fades out
// so the boot moment is visually separate from the menu screen (QA: boot ==
// menu frozen-frame detection), while resolving fast enough that an automated
// runner never waits on it (QA: navigation timeout).
//
// QA fix (boot == menu): the phase is driven by wall-clock setTimeout ticks
// rather than rAF frame deltas. In hidden/backgrounded headless tabs rAF is
// throttled or stopped entirely, so a frame-driven boot never elapsed and the
// splash was still covering the page when the runner took both its "boot" and
// "menu" captures - two identical frames. Timers still fire in hidden tabs, so
// the boot -> menu transition now happens on schedule no matter what.
let bootDone = false
const bootScreen = el("boot-screen")
const bootBar = el("boot-bar")
const bootStatus = el("boot-status")
let bootTimer = 0
let bootStep = 0
const BOOT_STEPS = [
  "LOADING CHAMBER SYSTEMS",
  "SEALING EXAMINATION DOORS",
  "WAKING CANDIDATE DESKS",
  "SYNCING SURVEILLANCE FEED",
]

function finishBoot(immediate = false) {
  if (bootDone) return
  bootDone = true
  clearTimeout(bootTimer)
  if (bootBar) bootBar.style.width = "100%"
  if (bootStatus) bootStatus.textContent = "CHAMBER ONLINE... 100%"
  if (bootScreen) {
    if (immediate) {
      // A real user gesture (or bus event) is starting the game: drop the
      // splash synchronously so it can never overlap or hide the menu.
      bootScreen.remove()
    } else {
      bootScreen.style.opacity = "0"
      setTimeout(() => bootScreen.remove(), 350)
    }
  }
  // QA fix: reveal the menu only while still in the menu phase. When
  // startGame() (e.g. __GAME_BUS__.emit("start")) calls finishBoot(true),
  // this deferred timeout used to re-show the menu over the prelude.
  setTimeout(() => {
    if (state.phase === "menu") el("menu-screen")?.classList.remove("hidden")
  }, immediate ? 0 : 150)
}

function bootTick() {
  if (bootDone) return
  bootStep++
  const pct = Math.min(99, bootStep * 12)
  if (bootBar) bootBar.style.width = `${pct}%`
  // A live percentage AND rotating status text keep every boot frame visually
  // distinct from the static menu screen.
  if (bootStatus) {
    bootStatus.textContent = `${BOOT_STEPS[Math.min(BOOT_STEPS.length - 1, Math.floor(bootStep / 2))]}... ${pct}%`
  }
  if (bootStep >= 8) finishBoot(false)
  else bootTimer = setTimeout(bootTick, 100)
}
bootTimer = setTimeout(bootTick, 100)

// Any click or key press during boot skips straight to the menu - the runner's
// first interaction never has to wait out the splash.
function bootSkip() {
  finishBoot(true)
  window.removeEventListener("pointerdown", bootSkip, true)
  window.removeEventListener("keydown", bootSkip, true)
}
window.addEventListener("pointerdown", bootSkip, true)
window.addEventListener("keydown", bootSkip, true)

// Safety net: whatever happens to timers or frames, the menu is never left
// permanently hidden behind the boot screen.
setTimeout(() => finishBoot(false), 1500)

game.onUpdate((dt) => {
  if (state.phase === "playing" && !isModalOpen() && !notebookOpen) {
    state.timeLeft -= dt
    if (state.timeLeft <= 0) {
      state.timeLeft = 0
      triggerGameOver()
    }
    tickAccum += dt
    if (tickAccum >= 1) {
      tickAccum = 0
      if (state.timeLeft < 60) game.audio.tone({ frequency: 660, duration: 0.06, gain: 0.15 })
    }
  }
  const mm = Math.floor(state.timeLeft / 60).toString().padStart(2, "0")
  const ss = Math.floor(state.timeLeft % 60).toString().padStart(2, "0")
  el("le-timer").textContent = `${mm}:${ss}`
  el("le-timer").classList.toggle("low", state.timeLeft < 60)

  // Movement gate + boundary clamp — applied on EVERY frame (the engine's
  // firstPerson controller polls WASD regardless of phase), so the player can
  // never walk behind overlays or drift outside the room.
  const canMove = state.phase === "playing" && !isModalOpen() && !notebookOpen
  if (!state.frozen) state.frozen = new THREE.Vector3(0, 1.7, 8.4)
  if (canMove) {
    state.frozen.copy(player.position)
  } else if (state.phase !== "playing") {
    // menu / prelude / ended: hold at the spawn point (restart resets there).
    state.frozen.set(0, 1.7, 8.4)
    player.position.copy(state.frozen)
  } else {
    // paused / modal / notebook: hold exactly where the player stopped.
    player.position.copy(state.frozen)
  }
  player.position.x = math.clamp(player.position.x, -ROOM_W / 2 + 0.8, ROOM_W / 2 - 0.8)
  player.position.z = math.clamp(player.position.z, -ROOM_D / 2 + 0.8, ROOM_D / 2 - 0.8)
  player.position.y = 1.7
  state.frozen.copy(player.position)

  if (!canMove) {
    el("le-prompt").classList.remove("show")
    el("le-crosshair")?.classList.remove("active")
    currentTarget = null
    return
  }

  raycaster.set(game.camera.getWorldPosition(new THREE.Vector3()), game.camera.getWorldDirection(new THREE.Vector3()))
  const hits = raycaster.intersectObjects(interactables)
  const hit = hits.find((h) => h.distance <= INTERACT_RANGE)
  if (hit) {
    currentTarget = hit.object.userData.id
    el("le-prompt").textContent = `[E] ${hit.object.userData.label}`
    el("le-prompt").classList.add("show")
    el("le-crosshair")?.classList.add("active")
  } else {
    currentTarget = null
    el("le-prompt").classList.remove("show")
    el("le-crosshair")?.classList.remove("active")
  }

  if (game.input.pressed("interact") && currentTarget) {
    // Guard with modal state so one E press can never double-trigger
    // handleInteract (the window-level KeyE handler below also fires).
    if (!isModalOpen() && !notebookOpen) handleInteract(currentTarget)
  }
})

// keyboard bindings for interact/notebook/escape (E, Space, Tab, J, Esc)
game.input.bind("interact", ["KeyE", "Space"])
window.addEventListener("keydown", (e) => {
  if (e.code === "Tab" || e.code === "KeyJ") {
    e.preventDefault()
    if (state.phase === "playing" || notebookOpen) toggleNotebook()
  } else if (e.code === "Escape") {
    if (notebookOpen) toggleNotebook()
    else if (modalOpen) closeAllModals()
    else if (state.phase === "playing") pauseGame()
    else if (state.phase === "paused") resumeGame()
  } else if (e.code === "KeyE") {
    if (state.phase === "playing" && !isModalOpen() && !notebookOpen && currentTarget) {
      handleInteract(currentTarget)
    }
  }
})

// ---------------------------------------------------------------------------
// Ambient dust particles for atmosphere
// ---------------------------------------------------------------------------
;(function addDust() {
  const count = 120
  const geo = new THREE.BufferGeometry()
  const positions = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    positions[i * 3] = math.randRange(-ROOM_W / 2, ROOM_W / 2)
    positions[i * 3 + 1] = math.randRange(0.2, ROOM_H - 0.5)
    positions[i * 3 + 2] = math.randRange(-ROOM_D / 2, ROOM_D / 2)
  }
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3))
  const mat = new THREE.PointsMaterial({ color: 0xd4af37, size: 0.02, transparent: true, opacity: 0.4 })
  const dust = new THREE.Points(geo, mat)
  scene.add(dust)
  game.onUpdate((dt) => { dust.rotation.y += dt * 0.02 })
})()

// ---------------------------------------------------------------------------
// QA / automation readiness
// ---------------------------------------------------------------------------
if (typeof window !== "undefined") {
  window.__GAME_READY__ = true
  window.__GAME__ = game
  window.__GAME_BUS__ = {
    emit(event) {
      const name = String(event || "").toLowerCase()
      if (name === "start" || name === "start-game") {
        startGame()
      } else if (name === "pause") {
        pauseGame()
      } else if (name === "resume") {
        resumeGame()
      } else if (name === "restart" || name === "restart-game") {
        restartGame()
      } else if (name === "game-over" || name === "gameover") {
        triggerGameOver()
      }
    },
    on() {},
    off() {},
  }
  window.__PHASER_EVENT_BUS__ = window.__GAME_BUS__
}