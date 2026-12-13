import test from "node:test"
import assert from "node:assert/strict"
import { evaluateJudgment } from "../gameRules.js"

test("exposing the observation deck requires six clues and a supported suspect", () => {
  const result = evaluateJudgment({
    nature: "defiance",
    suspect: "obi",
    action: "expose",
    clues: ["obi_slip", "naliaka_obi", "fatou_obi", "ese_power", "kofi_theory", "fatou_exit"],
  })

  assert.equal(result.ending, "whistleblower")
  assert.equal(result.suspectSupported, true)
  assert.deepEqual(result.supportingClues, ["obi_slip", "naliaka_obi", "fatou_obi"])
})

test("an unsupported suspect cannot produce a successful defiant verdict", () => {
  const result = evaluateJudgment({
    nature: "defiance",
    suspect: "obi",
    action: "expose",
    clues: ["dawit_override", "uwase_priorsession", "fatou_exit", "monolith_question", "ese_power", "kofi_theory"],
  })

  assert.equal(result.ending, "disqualified")
  assert.equal(result.reason, "unsupported-suspect")
})

test("Dawit's recorded admission supports the Dawit suspicion", () => {
  const result = evaluateJudgment({
    nature: "defiance",
    suspect: "dawit",
    action: "walkout",
    clues: ["dawit_override", "ese_power", "kofi_theory", "fatou_exit"],
  })

  assert.equal(result.ending, "architect")
  assert.equal(result.suspectSupported, true)
})

test("institutional clues support the room-as-trap conclusion", () => {
  const result = evaluateJudgment({
    nature: "defiance",
    suspect: "room",
    action: "walkout",
    clues: ["uwase_priorsession", "monolith_question", "ese_power", "kofi_theory"],
  })

  assert.equal(result.ending, "architect")
  assert.equal(result.suspectSupported, true)
})

test("submitting the paper produces the compliance ending", () => {
  const result = evaluateJudgment({
    nature: "defiance",
    suspect: "room",
    action: "submit",
    clues: [],
  })

  assert.equal(result.ending, "pawn")
  assert.equal(result.suspect, "room")
})

test("a defiant verdict with fewer than four clues is not accepted", () => {
  const result = evaluateJudgment({
    nature: "defiance",
    suspect: "obi",
    action: "walkout",
    clues: ["obi_slip", "naliaka_obi", "ese_power"],
  })

  assert.equal(result.ending, "disqualified")
  assert.equal(result.reason, "insufficient-evidence")
})
