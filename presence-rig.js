import * as THREE from "three"

/* =========================================================================
   CANDIDATE 13 — FIRST-PERSON PHYSICAL PRESENCE RIG (plan.md)
   Loaded as a module AFTER game.js (see index.html), attaching to the live
   game via window.__GAME__ — the same pattern as monolith-upgrade.js.
   Scope (per plan):
     - Procedural first-person arms: tailored examination-suit sleeves
       (deep charcoal + gold trim), cuffs, hands, and a biometric chrono
       on the left wrist, parented to the camera in its local space.
     - Grounded kinetics: idle breathing micro-sway (~3.5s period),
       damped footstep stride bob, subtle strafe banking roll (<0.012 rad),
       acceleration/stop pitch dip with spring settle.
     - Restrained interaction gestures: right-hand reach when a dialogue /
       inspect modal opens; left hand raises the examination ledger (tablet)
       into view while the Notebook is open.
     - Discovery micro-reaction: logging a clue (toast observed) triggers a
       subtle FOV focus-pulse, hand recoil, and a low biometric audio tone.
   Comfort guardrails: no third-person switch, no shakes, no full body in
   view. Nothing in game.js, the engine, dialogue, clues, timer, monolith,
   judgment, or endings is modified — this layer is purely additive and
   every entry point is guarded so it can never break the running game.
   ========================================================================= */

const game = typeof window !== "undefined" ? window.__GAME__ : null

if (game && game.scene && game.camera && game.engine) {
  try {
    const camera = game.camera
    const player = camera.parent // firstPerson yaw root (engine/controls.js)

    // -------------------------------------------------------------------
    // Materials — obsidian/gold examination aesthetic. depthTest off +
    // high renderOrder keeps the viewmodel from clipping into walls/desks.
    // -------------------------------------------------------------------
    const viewOrder = 999
    function viewMaterial(opts) {
      const m = new THREE.MeshStandardMaterial(opts)
      m.depthTest = false
      m.depthWrite = false
      return m
    }
    const clothMat = viewMaterial({ color: "#181c28", roughness: 0.85, metalness: 0.08 })
    const trimMat = viewMaterial({ color: "#d4af37", roughness: 0.35, metalness: 0.75, emissive: "#3a2f10", emissiveIntensity: 0.4 })
    const skinMat = viewMaterial({ color: "#6b4a2f", roughness: 0.7, metalness: 0.02 })
    const deviceMat = viewMaterial({ color: "#0d1118", roughness: 0.4, metalness: 0.6 })
    const deviceFaceMat = viewMaterial({ color: "#0a1a1c", emissive: "#37d4c8", emissiveIntensity: 1.1, roughness: 0.3, metalness: 0.2 })
    const ledgerMat = viewMaterial({ color: "#12151d", roughness: 0.6, metalness: 0.2 })
    const ledgerFaceMat = viewMaterial({ color: "#1a1608", emissive: "#d4af37", emissiveIntensity: 0.55, roughness: 0.4, metalness: 0.3 })

    function markView(obj) {
      obj.renderOrder = viewOrder
      obj.traverse?.((c) => { if (c.isMesh) c.renderOrder = viewOrder })
      return obj
    }

    // -------------------------------------------------------------------
    // Arm construction (forearm along -Z, hand at the far end).
    // -------------------------------------------------------------------
    function buildArm(side, withChrono) {
      const g = new THREE.Group()
      const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.062, 0.38, 12), clothMat)
      forearm.rotation.x = Math.PI / 2
      forearm.position.set(0, 0, -0.19)
      const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.056, 0.05, 12), trimMat)
      cuff.rotation.x = Math.PI / 2
      cuff.position.set(0, 0, -0.365)
      const hand = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.05, 0.13), skinMat)
      hand.position.set(0, -0.006, -0.46)
      g.add(forearm, cuff, hand)
      if (withChrono) {
        const chrono = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.04, 0.085), deviceMat)
        chrono.position.set(0, 0.052, -0.30)
        const face = new THREE.Mesh(new THREE.PlaneGeometry(0.04, 0.06), deviceFaceMat)
        face.rotation.x = -Math.PI / 2
        face.rotation.z = Math.PI / 2
        face.position.set(0, 0.074, -0.30)
        g.add(chrono, face)
        g.userData.chronoFace = face
      }
      return markView(g)
    }

    // Examination ledger (Notebook presentation), held by the left hand.
    const ledger = new THREE.Group()
    const ledgerBody = new THREE.Mesh(new THREE.BoxGeometry(0.30, 0.018, 0.24), ledgerMat)
    const ledgerFace = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.20), ledgerFaceMat)
    ledgerFace.rotation.x = -Math.PI / 2
    ledgerFace.position.y = 0.0105
    const ledgerTrim = new THREE.Mesh(new THREE.BoxGeometry(0.315, 0.008, 0.012), trimMat)
    ledgerTrim.position.set(0, 0.004, -0.12)
    ledger.add(ledgerBody, ledgerFace, ledgerTrim)
    ledger.visible = false
    markView(ledger)

    const leftArm = buildArm(-1, true)
    const rightArm = buildArm(1, false)
    leftArm.position.set(-0.235, -0.30, -0.34)
    leftArm.rotation.set(0.42, 0.14, 0.05)
    rightArm.position.set(0.235, -0.32, -0.34)
    rightArm.rotation.set(0.46, -0.14, -0.05)
    ledger.position.set(0.02, 0.02, -0.30)
    ledger.rotation.set(-0.5, 0.18, 0)
    leftArm.add(ledger)

    const presenceRig = new THREE.Group()
    presenceRig.add(leftArm, rightArm)
    camera.add(presenceRig)

    // -------------------------------------------------------------------
    // Motion state (all transitions framerate-independent via exp damping).
    // -------------------------------------------------------------------
    const damp = (cur, target, lambda, dt) => cur + (target - cur) * (1 - Math.exp(-lambda * dt))
    const prevPos = player ? player.position.clone() : new THREE.Vector3()
    const vel = new THREE.Vector3()
    const fwd = new THREE.Vector3()
    const rgt = new THREE.Vector3()
    let walkWeight = 0
    let stridePhase = 0
    let breathTime = Math.random() * 10
    let leanRoll = 0
    let pitchDip = 0
    let settleY = 0
    let settleVel = 0
    let notebookBlend = 0
    let reachBlend = 0
    let pulse = 0
    let wasModalOpen = false
    const baseFov = camera.fov

    const notebookEl = document.getElementById("notebook-modal")
    const dialogueEl = document.getElementById("dialogue-modal")
    const inspectEl = document.getElementById("inspect-modal")
    const isOpen = (n) => !!n && !n.classList.contains("hidden")

    // Discovery pulse: watch for "New clue logged" toasts (addClue in
    // game.js) — purely observational, no game.js hook is modified.
    try {
      const observer = new MutationObserver((muts) => {
        for (const m of muts) {
          for (const n of m.addedNodes) {
            if (n.nodeType === 1 && n.classList?.contains("le-toast") &&
                String(n.textContent || "").includes("New clue logged")) {
              pulse = 1
              try { game.audio?.tone?.({ frequency: 58, duration: 0.32, gain: 0.22 }) } catch (_e) { /* nicety */ }
            }
          }
        }
      })
      observer.observe(document.body, { childList: true })
    } catch (_e) { /* toasts are a nicety; presence still works without */ }

    // -------------------------------------------------------------------
    // Late update: runs after the firstPerson controller has written its
    // absolute pitch (camera.rotation.x) and bob (camera.position.y), so
    // every offset here is additive for the frame and never accumulates.
    // -------------------------------------------------------------------
    game.engine.onLateUpdate((dt) => {
      dt = Math.min(dt || 0, 1 / 15)
      if (dt <= 0) return

      // Instantaneous planar velocity from the yaw root.
      if (player) {
        vel.copy(player.position).sub(prevPos).divideScalar(dt)
        prevPos.copy(player.position)
      } else {
        vel.set(0, 0, 0)
      }
      const speed = Math.hypot(vel.x, vel.z)

      fwd.set(0, 0, -1)
      rgt.set(1, 0, 0)
      if (player) {
        fwd.applyAxisAngle(new THREE.Vector3(0, 1, 0), player.rotation.y)
        rgt.applyAxisAngle(new THREE.Vector3(0, 1, 0), player.rotation.y)
      }
      const vForward = vel.x * fwd.x + vel.z * fwd.z
      const vLateral = vel.x * rgt.x + vel.z * rgt.z

      // Walk weight ramps 0->1 while moving; stride bob is scaled by it.
      const prevWalk = walkWeight
      walkWeight = damp(walkWeight, speed > 0.35 ? Math.min(1, speed / 4.6) : 0, speed > 0.35 ? 7 : 4.5, dt)
      stridePhase += dt * 9.2 * walkWeight

      // Stop-settle spring: a sudden stop kicks the spring, which rings out.
      if (prevWalk - walkWeight > 0.02) settleVel -= (prevWalk - walkWeight) * 0.9
      const springK = 55
      const springC = 7.5
      settleVel += (-springK * settleY - springC * settleVel) * dt
      settleY += settleVel * dt
      settleY = Math.max(-0.05, Math.min(0.05, settleY))

      // Idle breathing: ~3.5s period, amplitude < 0.008 rad / 4mm.
      breathTime += dt
      const idle = 1 - walkWeight
      const breathW = Math.sin((breathTime * Math.PI * 2) / 3.5)
      const breathY = breathW * 0.0035 * idle
      const breathPitch = breathW * 0.0045 * idle
      const breathRoll = Math.sin((breathTime * Math.PI * 2) / 7) * 0.0025 * idle

      // Strafe banking roll (< 0.012 rad) and accel/stop pitch dip.
      leanRoll = damp(leanRoll, Math.max(-0.012, Math.min(0.012, -vLateral * 0.0026)), 6, dt)
      const dipTarget = Math.max(-0.014, Math.min(0.014, -vForward * 0.0016))
      const prevDip = pitchDip
      pitchDip = damp(pitchDip, dipTarget, 5.5, dt)
      if (pitchDip - prevDip < -0.0015) settleVel += (pitchDip - prevDip) * 2.2 // decel feeds the settle

      // Discovery pulse decay (fast attack from the toast observer).
      pulse = damp(pulse, 0, 3.4, dt)
      if (pulse < 0.002) pulse = 0

      // Notebook ledger blend + interaction reach (rising edge of a modal).
      const notebookOpen = isOpen(notebookEl)
      const modalOpen = isOpen(dialogueEl) || isOpen(inspectEl)
      if (modalOpen && !wasModalOpen) reachBlend = 1
      wasModalOpen = modalOpen
      notebookBlend = damp(notebookBlend, notebookOpen ? 1 : 0, 7, dt)
      reachBlend = damp(reachBlend, 0, 3.2, dt)
      if (reachBlend < 0.002) reachBlend = 0
      ledger.visible = notebookBlend > 0.02

      // --- Camera micro-offsets (additive this frame; controller owns the
      // --- absolute pitch/bob baseline written earlier in the same frame).
      const bobY = Math.sin(stridePhase * 2) * 0.011 * walkWeight
      const bobX = Math.cos(stridePhase) * 0.007 * walkWeight
      camera.position.x += bobX + breathY * 0.4
      camera.position.y += bobY + breathY + settleY - pulse * 0.006
      camera.rotation.x += breathPitch + pitchDip - pulse * 0.004
      camera.rotation.z = leanRoll + breathRoll + Math.cos(stridePhase) * 0.004 * walkWeight

      // Subtle biometric focus-pulse: FOV contracts ~1.2° and recovers.
      if (pulse > 0) {
        camera.fov = baseFov - pulse * 1.2
        camera.updateProjectionMatrix()
      } else if (camera.fov !== baseFov) {
        camera.fov = baseFov
        camera.updateProjectionMatrix()
      }

      // --- Arm kinetics: restrained swing, breath sway, ledger raise,
      // --- reach gesture, discovery recoil.
      const swing = Math.sin(stridePhase) * 0.06 * walkWeight
      const recoil = pulse * 0.05
      const breathe = breathW * 0.006 * idle

      leftArm.rotation.x = 0.42 - swing * 0.6 + breathe - notebookBlend * 0.85 - recoil
      leftArm.rotation.z = 0.05 + Math.cos(stridePhase) * 0.015 * walkWeight + notebookBlend * 0.18
      leftArm.position.y = -0.30 + bobY * -0.5 + notebookBlend * 0.16 - recoil * 0.6
      leftArm.position.z = -0.34 - notebookBlend * 0.14 + recoil * 0.5

      rightArm.rotation.x = 0.46 + swing * 0.6 + breathe - reachBlend * 0.55 - recoil
      rightArm.rotation.z = -0.05 - Math.cos(stridePhase) * 0.015 * walkWeight - reachBlend * 0.1
      rightArm.position.y = -0.32 + bobY * -0.5 - reachBlend * 0.05 - recoil * 0.6
      rightArm.position.z = -0.34 - reachBlend * 0.16 + recoil * 0.5

      // Chrono face flickers brighter during a discovery pulse.
      if (leftArm.userData.chronoFace) {
        deviceFaceMat.emissiveIntensity = 1.1 + pulse * 2.2
      }
    })
  } catch (err) {
    // Presence is a cosmetic layer: never let it take the game down.
    console.warn("[presence-rig] disabled:", err)
  }
}
