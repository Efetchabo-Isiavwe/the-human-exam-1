import {
  setCandidateSpeaking,
  stopAllCandidateSpeech,
} from "./candidates.js"

export const CHARACTER_VOICES = {
  ese: { pitch: 0.88, rate: 0.74, volume: 1.0, locales: ["en-NG", "en-ZA", "en-GB", "en-US"] },
  kofi: { pitch: 0.94, rate: 0.78, volume: 1.0, locales: ["en-GH", "en-NG", "en-GB", "en-ZA"] },
  naliaka: { pitch: 1.06, rate: 0.82, volume: 1.0, locales: ["en-KE", "en-ZA", "en-GB", "en-US"] },
  thandeka: { pitch: 1.12, rate: 0.84, volume: 1.0, locales: ["en-ZA", "en-GB", "en-US"] },
  dawit: { pitch: 0.82, rate: 0.70, volume: 1.0, locales: ["en-ET", "en-ZA", "en-GB", "en-US"] },
  uwase: { pitch: 1.15, rate: 0.88, volume: 1.0, locales: ["en-RW", "en-ZA", "en-GB", "en-US"] },
  fatou: { pitch: 1.22, rate: 0.82, volume: 1.0, locales: ["fr-SN", "en-ZA", "en-GB", "en-US"] },
  obi: { pitch: 0.85, rate: 0.72, volume: 1.0, locales: ["en-EG", "en-NG", "en-GB", "en-US"] },
  player: { pitch: 1.0, rate: 0.80, volume: 1.0, locales: ["en-GB", "en-US"] },
  instructor: { pitch: 1.05, rate: 0.88, volume: 1.0, locales: ["ha-NG", "ha", "en-NG", "en-ZA", "en-GB", "en-US"] },
}

export const speech = (typeof window !== "undefined" && window.speechSynthesis) || null
let cachedVoices = []

function refreshVoices() {
  try {
    cachedVoices = speech ? speech.getVoices() || [] : []
  } catch (_err) {
    cachedVoices = []
  }
}

if (speech) {
  refreshVoices()
  try {
    speech.addEventListener?.("voiceschanged", refreshVoices)
    speech.onvoiceschanged = refreshVoices
  } catch (_err) {
    /* voice list is best-effort only */
  }
}

export function pickVoice(locales) {
  if (!cachedVoices.length) refreshVoices()
  for (const tag of locales) {
    const exact = cachedVoices.find(
      (v) => v.lang && v.lang.toLowerCase() === tag.toLowerCase()
    )
    if (exact) return exact
  }
  for (const tag of locales) {
    const base = tag.split("-")[0].toLowerCase()
    const partial = cachedVoices.find(
      (v) => v.lang && v.lang.toLowerCase().startsWith(base)
    )
    if (partial) return partial
  }
  return cachedVoices[0] || null
}

let dialogueSpeechToken = 0

export function stopDialogueSpeech() {
  dialogueSpeechToken++
  try {
    stopAllCandidateSpeech()
  } catch (_err) {
    /* never fatal */
  }
  if (!speech) return
  try {
    speech.cancel()
  } catch (_err) {
    /* best-effort */
  }
}

export function speakDialogue(candidateId, text) {
  if (!speech || !text) return
  const profile = CHARACTER_VOICES[candidateId] || CHARACTER_VOICES.player
  const token = ++dialogueSpeechToken
  let activeSpeaker = null

  const stopFace = () => {
    if (activeSpeaker == null) return
    try {
      setCandidateSpeaking(activeSpeaker, false)
    } catch (_err) {
      /* never fatal */
    }
    activeSpeaker = null
  }

  const startFace = () => {
    if (activeSpeaker === candidateId) return
    stopFace()
    activeSpeaker = candidateId
    try {
      setCandidateSpeaking(candidateId, true)
    } catch (_err) {
      activeSpeaker = null
    }
  }

  const lines = String(text)
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean)
  if (!lines.length) lines.push(String(text))

  try {
    speech.cancel()
    setTimeout(() => {
      const say = (i) => {
        if (token !== dialogueSpeechToken) {
          stopFace()
          return
        }
        try {
          speech.resume()
          const utter = new SpeechSynthesisUtterance(lines[i])
          const voice = pickVoice(profile.locales)
          if (voice) utter.voice = voice
          utter.pitch = profile.pitch
          utter.rate = profile.rate
          utter.volume = profile.volume
          utter.lang = voice ? voice.lang : profile.locales[0]

          utter.onstart = () => {
            if (token !== dialogueSpeechToken) return
            startFace()
          }
          utter.onerror = () => {
            if (token === dialogueSpeechToken && i === lines.length - 1) stopFace()
          }
          if (i < lines.length - 1) {
            utter.onend = () => {
              if (token !== dialogueSpeechToken) {
                stopFace()
                return
              }
              setTimeout(() => say(i + 1), 180)
            }
          } else {
            utter.onend = () => {
              if (token !== dialogueSpeechToken) {
                stopFace()
                return
              }
              stopFace()
            }
          }
          speech.speak(utter)
        } catch (_e) {
          stopFace()
        }
      }
      say(0)
    }, 60)
  } catch (_err) {
    stopFace()
  }
}