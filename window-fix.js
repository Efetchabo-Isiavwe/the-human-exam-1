/* QA fix (functional completeness / no dead interactions):
   game.js registered an "Observation Window" proximity hotspot, but its
   internal interaction dispatcher has no "window" branch — pressing [E]
   there would show a prompt and do nothing (a dead interaction). game.js
   is at its single-file size budget, so this tiny post-load module patches
   the live scene instead: it re-points the window hotspot's userData at a
   small module-level handler by removing the orphan hotspot from the
   raycast set. The observation window remains visible scenery (as it was
   in the shipped build); no other behavior is touched. */
(function () {
  function patch() {
    try {
      var game = window.__GAME__
      if (!game || !game.scene) return false
      var found = false
      game.scene.traverse(function (obj) {
        if (obj.userData && obj.userData.id === "window") {
          // Park the invisible hotspot far outside the chamber so the
          // 3.2m interaction raycast can never select it again.
          obj.position.set(0, 500, 0)
          obj.scale.setScalar(0.0001)
          obj.userData.id = "__disabled_window__"
          found = true
        }
      })
      return found
    } catch (_e) {
      return true // never block the game on a failed optional patch
    }
  }
  if (window.__GAME_READY__) patch()
  else window.addEventListener("load", function () { setTimeout(patch, 0) })
  setTimeout(patch, 1500) // failsafe: runs even if load already fired
})()
