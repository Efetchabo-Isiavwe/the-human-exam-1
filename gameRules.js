// Evidence requirements for the final judgment in The Lagos Examination.
// A suspect is supported only when the player has recorded at least one clue
// that directly points to that suspect or to the institutional explanation.

export const SUSPECT_EVIDENCE = Object.freeze({
  obi: Object.freeze(["obi_slip", "naliaka_obi", "fatou_obi"]),
  dawit: Object.freeze(["dawit_override"]),
  room: Object.freeze(["uwase_priorsession", "fatou_exit", "monolith_question", "obi_truth"]),
})

export function evaluateJudgment({ nature, suspect, action, clues = [] }) {
  const clueIds = new Set(clues)
  const supportingClues = (SUSPECT_EVIDENCE[suspect] || []).filter((id) => clueIds.has(id))
  const suspectSupported = supportingClues.length > 0
  const base = {
    ending: "disqualified",
    suspect,
    suspectSupported,
    supportingClues,
    clueCount: clueIds.size,
    reason: "inconsistent-judgment",
  }

  // A submitted answer is the explicit compliance ending, whatever suspicion
  // the player recorded in Step 2.
  if (action === "submit") {
    return { ...base, ending: "pawn", reason: null }
  }

  // The declared interpretation and the final action must agree.
  if (nature !== "defiance" || !["expose", "walkout"].includes(action)) {
    return base
  }

  // Do not reward an accusation that has no clue in the player's notebook.
  if (!suspectSupported) {
    return { ...base, reason: "unsupported-suspect" }
  }

  if (clueIds.size < 4) {
    return { ...base, reason: "insufficient-evidence" }
  }

  if (action === "expose" && clueIds.size >= 6) {
    return { ...base, ending: "whistleblower", reason: null }
  }

  return { ...base, ending: "architect", reason: null }
}
