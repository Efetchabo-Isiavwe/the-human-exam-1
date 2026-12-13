/* =========================================================================
   PRELUDE DATA — THE LAGOS EXAMINATION
   The Instructor's full 14-line formal opening briefing, spoken in calm,
   authoritative, formal Nigerian Hausa with synchronized English subtitles.
   `duration` is the fallback pacing (ms, 2.2s–3.8s) used when speech
   synthesis is muted, unsupported, or has no Hausa voice installed.
   Extracted from game.js purely to respect the single-file size budget;
   the prelude state machine (runPrelude / speakPreludeLine) is unchanged.
   The exact Hausa lines and English subtitles below are the mandated
   sequence; the Instructor says nothing after "Fara." / "Begin".
   ========================================================================= */

export const PRELUDE_LINES = [
  { english: "Welcome.", hausa: "Barka da zuwa.", duration: 2200 },
  { english: "You have twelve minutes.", hausa: "Kuna da mintuna goma sha biyu.", duration: 2600 },
  { english: "There is only one question.", hausa: "Tambaya guda ɗaya ce kawai.", duration: 2800 },
  { english: "You will give only one answer.", hausa: "Za ku bayar da amsa guda ɗaya kawai.", duration: 2800 },
  { english: "Listen carefully to all examination rules.", hausa: "Ku saurari duk dokokin jarrabawar a hankali.", duration: 3200 },
  { english: "Remain in your assigned position.", hausa: "Ku zauna a wurin da aka ware muku.", duration: 2800 },
  { english: "Do not leave the examination chamber.", hausa: "Kada ku fita daga ɗakin jarrabawa.", duration: 3000 },
  { english: "You may examine the room.", hausa: "Kuna iya bincika ɗakin.", duration: 2600 },
  { english: "You may speak with the other candidates.", hausa: "Kuna iya magana da sauran masu jarrabawa.", duration: 3000 },
  { english: "Everything you do may have consequences.", hausa: "Duk abin da kuka yi na iya haifar da sakamako.", duration: 3200 },
  { english: "Do not alter or interfere with another candidate's examination.", hausa: "Kada ku canza ko ku tsoma baki cikin jarabawar wani ɗan takara.", duration: 3800 },
  { english: "Do not interrupt the examination.", hausa: "Kada ku katse jarrabawar.", duration: 2600 },
  { english: "When the time expires, your answer must be complete.", hausa: "Lokacin da ya ƙare, dole ne amsarku ta kasance a shirye.", duration: 3400 },
  { english: "Begin.", hausa: "Fara.", duration: 2200 },
]
