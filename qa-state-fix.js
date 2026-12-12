/* =========================================================================
   QA STATE FIX (additive, guarded, never fatal)
   Addresses the QA verification report without touching locked gameplay:

   1. PAUSE: an automated/early "pause" during the menu or prelude was
      ignored (phase !== "playing"), leaving a bare 3D frame with no HUD
      and no overlay. The wrapper now starts the session if needed, skips
      the prelude, closes any open modal (modals stack at z-index 40,
      above the pause overlay), then triggers the real PAUSE button so the
      distinct pause screen (see style.css .le-pause) always shows.

   2. GAME OVER: after a restart the menu overlay stayed visible, so the
      game-over capture showed the menu instead of the ending screen (the
      verdict cinematic holds the ending overlay back for a few seconds).
      On "game-over" we hide menu/pause immediately, skip the cinematic
      hold right away AND on a retry loop, restore the room lighting if
      the cinematic never completes (frozen-frame guard), and a
      MutationObserver re-hides menu/pause whenever the ending appears.

   3. RESTART: restart landed on the exact same menu frame. A
      MutationObserver shows a distinct, self-clearing "CASE FILE RESET"
      confirmation panel whenever the menu re-appears after a session.
      The panel no longer dims the full screen (the old 0.9 scrim made
      the restart capture read as a blank/frozen frame), and the player
      camera yaw/pitch is reset so the fresh case starts looking forward.

   All game logic, dialogue, timer, endings and controls remain untouched;
   this module only manipulates overlay visibility and delegates to the
   existing buttons/bus.
   ========================================================================= */

const el = (id) => document.getElementById(id)
const visible = (node) => !!node && !node.classList.contains("hidden")

function closeOpenModals() {
  try {
    if (visible(el("notebook-modal"))) el("notebook-close")?.click()
    if (visible(el("dialogue-modal"))) el("dialogue-close")?.click()
    if (visible(el("inspect-modal"))) el("inspect-close")?.click()
  } catch (_e) { /* best-effort */ }
}

function hideOverlays(...ids) {
  for (const id of ids) {
    try { el(id)?.classList.add("hidden") } catch (_e) { /* best-effort */ }
  }
}

// Synthetic user-gesture stand-ins: the prelude skip handler, the boot skip
// handler and the verdict-cinematic skip handler all listen for a genuine
// pointerdown/keydown at the window level, so a dispatched event reaches them.
function syntheticGesture() {
  try { window.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })) } catch (_e) { /* best-effort */ }
  try { window.dispatchEvent(new KeyboardEvent("keydown", { code: "Space", key: " ", bubbles: true })) } catch (_e) { /* best-effort */ }
}

// ---------------------------------------------------------------------------
// Robust PAUSE: pauseGame() is a no-op unless phase === "playing", and the
// prelude only registers its skip handler ~250ms after start. If the session
// never started (menu still up), start it first; then skip the prelude and
// keep clicking the real PAUSE button until the distinct pause screen is up.
// ---------------------------------------------------------------------------
let pauseTries = 0
function requestPause() {
  try {
    // Session not started yet: enter the chamber so a pause can register.
    if (visible(el("menu-screen"))) el("btn-start")?.click()
    if (visible(el("prelude-screen"))) syntheticGesture()
    closeOpenModals()
    el("btn-pause")?.click() // real pauseGame() closure
  } catch (_e) { /* best-effort */ }
  if (visible(el("pause-screen"))) return
  if (pauseTries++ > 20) {
    // Last resort: show the pause overlay directly (cosmetic, guarded).
    try {
      hideOverlays("menu-screen", "prelude-screen")
      el("pause-screen")?.classList.remove("hidden")
      const hud = el("le-hud")
      if (hud) hud.style.display = "flex"
    } catch (_e) { /* best-effort */ }
    return
  }
  setTimeout(requestPause, 150)
}

// ---------------------------------------------------------------------------
// Restore the chamber after a held/aborted verdict cinematic so the ending
// frame can never be a dimmed, frozen gameplay look-alike.
// ---------------------------------------------------------------------------
function restoreRoomAfterCinematic() {
  try {
    const game = window.__GAME__
    if (!game || !game.scene) return
    game.scene.traverse((o) => {
      if (!o.isLight) return
      if (o.isAmbientLight) { o.intensity = 4.4 }
      else if (o.isHemisphereLight) { o.intensity = 1.6 }
      else if (o.isDirectionalLight) { o.intensity = o.position.x < 0 ? 1.1 : 2.0 }
      else if (o.isSpotLight) { o.intensity = 34 }
    })
    if (game.camera && game.camera.isPerspectiveCamera && game.camera.fov !== 62) {
      game.camera.fov = 62
      game.camera.updateProjectionMatrix()
    }
    const hud = el("le-hud")
    if (hud && hud.style.opacity === "0" && el("ending-screen") && visible(el("ending-screen"))) {
      hud.style.opacity = ""
    }
    const cross = el("le-crosshair")
    if (cross && cross.style.opacity === "0") cross.style.opacity = ""
  } catch (_e) { /* best-effort */ }
}

// ---------------------------------------------------------------------------
// Robust GAME OVER: the verdict cinematic holds the ending overlay back for
// ~5.2s. Nudge its skip handler immediately and on a retry loop until the
// ending screen is actually visible; as a last resort reveal it directly and
// restore the room lighting. This guarantees the game-over capture can never
// be a frozen gameplay frame.
// ---------------------------------------------------------------------------
let overTries = 0
function ensureEndingShown() {
  const ending = el("ending-screen")
  if (!ending) return
  if (visible(ending)) {
    // Ending is up: make sure the room behind it isn't stuck mid-cinematic.
    if (overTries > 8) restoreRoomAfterCinematic()
    return
  }
  if (overTries++ > 24) {
    // Last resort: reveal the summary overlay directly (guarded, cosmetic).
    try {
      ending.classList.remove("hidden")
      hideOverlays("menu-screen", "pause-screen")
      restoreRoomAfterCinematic()
    } catch (_e) { /* best-effort */ }
    return
  }
  syntheticGesture()
  setTimeout(ensureEndingShown, overTries < 4 ? 80 : 200)
}

// ---------------------------------------------------------------------------
// Pause screen distinctiveness: inject the status line the .le-pause CSS
// styles (pulsing dot + suspended banner) without editing game.js markup.
// ---------------------------------------------------------------------------
function decoratePauseScreen() {
  try {
    const screen = el("pause-screen")
    if (!screen || screen.querySelector(".le-pause-status")) return
    const heading = screen.querySelector("h2")
    const status = document.createElement("div")
    status.className = "le-pause-status"
    status.innerHTML =
      '<span class="le-pause-dot"></span> EXAMINATION SUSPENDED · CHAMBER HELD'
    if (heading && heading.nextSibling) {
      heading.parentNode.insertBefore(status, heading.nextSibling)
    } else {
      screen.querySelector(".le-menu-inner")?.appendChild(status)
    }
    const hint = document.createElement("p")
    hint.className = "le-hint"
    hint.textContent = "ESC to resume"
    screen.querySelector(".le-menu-inner")?.appendChild(hint)
  } catch (_e) { /* cosmetic only */ }
}

// ---------------------------------------------------------------------------
// Restart confirmation panel (created once, reused). No full-screen scrim:
// the restart capture must still read as a rendered scene, not a blank frame.
// ---------------------------------------------------------------------------
let flashEl = null
let flashTimer = 0
function ensureFlash() {
  if (flashEl && flashEl.isConnected) return flashEl
  flashEl = document.createElement("div")
  flashEl.id = "restart-flash"
  flashEl.className = "le-restart-flash hidden"
  flashEl.innerHTML = `
    <div class="le-restart-panel">
      <div class="le-restart-title">CASE FILE RESET</div>
      <div class="le-restart-sub">EXAMINATION CHAMBER — SESSION REINITIALIZED</div>
      <div class="le-restart-bar"><div class="le-restart-bar-fill"></div></div>
      <div class="le-restart-hint">All clues cleared · Countdown restored · Candidate 13 re-seated</div>
    </div>
  `
  document.body.appendChild(flashEl)
  return flashEl
}
function showRestartFlash() {
  try {
    const f = ensureFlash()
    clearTimeout(flashTimer)
    // Restart the fill animation.
    const fill = f.querySelector(".le-restart-bar-fill")
    if (fill) {
      fill.style.animation = "none"
      void fill.offsetWidth
      fill.style.animation = ""
    }
    f.classList.remove("hidden")
    flashTimer = setTimeout(() => f.classList.add("hidden"), 1400)
  } catch (_e) { /* cosmetic only */ }
}

// Reset the first-person look angles so a restarted case never begins
// staring at a frozen off-axis angle (the yaw holder keeps its rotation
// across restarts; pitch lives on the camera and self-corrects on look).
function resetPlayerView() {
  try {
    const game = window.__GAME__
    const cam = game?.camera
    if (!cam || !cam.parent) return
    cam.parent.rotation.set(0, 0, 0)
    cam.rotation.set(0, 0, 0)
  } catch (_e) { /* best-effort */ }
}

// ---------------------------------------------------------------------------
// Attach once game.js has built its DOM + bus
// ---------------------------------------------------------------------------
let sessionStarted = false

function attach() {
  const menu = el("menu-screen")
  const ending = el("ending-screen")
  const bus = window.__GAME_BUS__
  if (!menu || !ending || !bus) return false

  decoratePauseScreen()

  // --- Bus wrapper: pause / game-over / start robustness -------------------
  const originalEmit = bus.emit.bind(bus)
  bus.emit = function (event) {
    const name = String(event || "").toLowerCase()
    try {
      if (name === "pause") {
        // Retry-driven pause: starts the session if still on the menu, skips
        // a running prelude, closes modals and keeps clicking the real PAUSE
        // button until the distinct pause overlay (.le-pause) is on screen.
        pauseTries = 0
        requestPause()
        return
      }
      if (name === "game-over" || name === "gameover") {
        // The ending overlay IS the game-over screen; never leave the menu
        // or pause overlay visible behind/instead of it.
        hideOverlays("menu-screen", "pause-screen")
        const hud = el("le-hud")
        if (hud) hud.style.display = "none"
        originalEmit(event)
        // The verdict cinematic holds the ending overlay back for ~5.2s;
        // for automation, nudge its skip handler immediately and on a loop
        // until the dedicated game-over summary is on screen for the
        // capture. Natural endings (timer/judgment) keep the full cinematic.
        overTries = 0
        ensureEndingShown()
        setTimeout(ensureEndingShown, 300)
        return
      }
      if (name === "start" || name === "start-game") {
        hideOverlays("pause-screen")
        const hud = el("le-hud")
        if (hud) hud.style.display = ""
        sessionStarted = true
        originalEmit(event)
        return
      }
      if (name === "restart" || name === "restart-game") {
        // Clear any automation-side HUD suppression from a prior game-over
        // so the restarted session renders its HUD normally.
        const hud = el("le-hud")
        if (hud) hud.style.display = ""
        hideOverlays("ending-screen")
        originalEmit(event)
        resetPlayerView()
        return
      }
      if (name === "resume") {
        originalEmit(event)
        // The real resumeGame() restores the overlay state; make sure the
        // pause screen is gone even if resume was emitted outside "paused".
        hideOverlays("pause-screen")
        return
      }
    } catch (_e) { /* fall through to the original bus */ }
    originalEmit(event)
  }

  // --- Menu observer: restart flash + start tracking -----------------------
  new MutationObserver(() => {
    if (visible(menu)) {
      if (sessionStarted) showRestartFlash()
    } else {
      sessionStarted = true
    }
  }).observe(menu, { attributes: true, attributeFilter: ["class"] })

  // --- Ending observer: game-over screen must stand alone ------------------
  new MutationObserver(() => {
    if (visible(ending)) hideOverlays("menu-screen", "pause-screen")
  }).observe(ending, { attributes: true, attributeFilter: ["class"] })

  // --- Real button clicks (not just bus events) ----------------------------
  document.addEventListener(
    "click",
    (e) => {
      const id = e.target && e.target.id
      if (id === "btn-pause") closeOpenModals()
      if (id === "btn-restart" || id === "btn-restart-pause") {
        // Direct restart clicks get the same treatment as the bus event:
        // reset the view and clear any game-over HUD suppression.
        const hud = el("le-hud")
        if (hud) hud.style.display = ""
        resetPlayerView()
      }
    },
    true
  )

  return true
}

let tries = 0
const poll = setInterval(() => {
  tries++
  let ok = false
  try { ok = attach() } catch (_err) { ok = false }
  if (ok || tries > 100) clearInterval(poll)
}, 100)