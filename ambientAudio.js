// ============================================================================
// THE LAGOS EXAMINATION — Ambient Examination-Room Soundscape
// Procedural psychological-thriller Web Audio soundscape
// Lagos examination chamber at night:
// - Continuous HVAC airflow & ventilation rumble
// - 50Hz Lagos electrical grid & transformer ballast hum
// - Distant muffled outside tropical storm / night city undertone
// - Low tension drone with subtle sub-bass phase beating
// - Occasional subtle textures: fluorescent tube flicker, distant thunder rumble,
//   building creak, soft metallic resonance, faint tension swelling
// - Ducking during spoken dialogue, pause/resume, clean start and fade-out
// ============================================================================

class AmbientAudioSystem {
  constructor() {
    this.ctx = null
    this.masterGain = null
    this.duckGain = null
    this.isPlaying = false
    this.isMuted = false
    this.isDucked = false
    this.nodes = []
    this.intervals = []
    this.nominalVolume = 0.18
    this.duckVolume = 0.05
  }

  init() {
    if (this.ctx) return
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return

    try {
      this.ctx = new AudioCtx()

      // Master Gain -> Duck Gain -> Destination
      this.masterGain = this.ctx.createGain()
      this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime)

      this.duckGain = this.ctx.createGain()
      this.duckGain.gain.setValueAtTime(1.0, this.ctx.currentTime)

      this.masterGain.connect(this.duckGain)
      this.duckGain.connect(this.ctx.destination)
      this.setupUnlockListeners()
    } catch (_err) {
      this.ctx = null
    }
  }

  setupUnlockListeners() {
    if (typeof window === "undefined" || this._unlockAttached) return
    this._unlockAttached = true
    const unlock = () => {
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().then(() => {
          if (this.isPlaying && this.masterGain && !this.isMuted) {
            const now = this.ctx.currentTime
            const target = this.isDucked ? this.duckVolume : this.nominalVolume
            this.masterGain.gain.cancelScheduledValues(now)
            this.masterGain.gain.setValueAtTime(this.masterGain.gain.value || 0, now)
            this.masterGain.gain.linearRampToValueAtTime(target, now + 1.2)
          }
        }).catch(() => {})
      }
    }
    for (const evt of ["pointerdown", "keydown", "touchstart", "click"]) {
      window.addEventListener(evt, unlock, { passive: true })
    }
  }

  ensureContext() {
    this.init()
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {})
    }
  }

  // Generate 5 seconds of seamless looping pink/brown noise
  createNoiseBuffer(duration = 5) {
    if (!this.ctx) return null
    const bufferSize = this.ctx.sampleRate * duration
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate)
    const data = buffer.getChannelData(0)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.96900 * b2 + white * 0.1538520
      b3 = 0.86650 * b3 + white * 0.3104856
      b4 = 0.55000 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.0168980
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055
      b6 = white * 0.115926
    }
    return buffer
  }

  start() {
    this.ensureContext()
    if (!this.ctx || this.isPlaying) return
    this.isPlaying = true

    const now = this.ctx.currentTime

    // ------------------------------------------------------------------------
    // 1. VENTILATION & AIR CONDITIONING AIR RUSH (Continuous HVAC)
    // ------------------------------------------------------------------------
    const hvacBuffer = this.createNoiseBuffer(4)
    if (hvacBuffer) {
      const hvacNoise = this.ctx.createBufferSource()
      hvacNoise.buffer = hvacBuffer
      hvacNoise.loop = true

      // Gentle lowpass filter simulating air vents in high industrial ceiling
      const hvacLowpass = this.ctx.createBiquadFilter()
      hvacLowpass.type = "lowpass"
      hvacLowpass.frequency.setValueAtTime(360, now)
      hvacLowpass.Q.setValueAtTime(0.7, now)

      // Slow resonant bandpass filter simulating acoustic vent chambers
      const hvacBand = this.ctx.createBiquadFilter()
      hvacBand.type = "bandpass"
      hvacBand.frequency.setValueAtTime(230, now)
      hvacBand.Q.setValueAtTime(1.5, now)

      // Slow LFO for subtle ebb & flow of ventilation
      const lfo = this.ctx.createOscillator()
      const lfoGain = this.ctx.createGain()
      lfo.frequency.setValueAtTime(0.07, now) // ~14 second circulation cycle
      lfoGain.gain.setValueAtTime(40, now) // mod depth 40 Hz
      lfo.connect(lfoGain)
      lfoGain.connect(hvacBand.frequency)

      const hvacGain = this.ctx.createGain()
      hvacGain.gain.setValueAtTime(0.55, now)

      hvacNoise.connect(hvacLowpass)
      hvacLowpass.connect(hvacBand)
      hvacBand.connect(hvacGain)
      hvacGain.connect(this.masterGain)

      try {
        lfo.start(now)
        hvacNoise.start(now)
        this.nodes.push(hvacNoise, lfo, hvacLowpass, hvacBand, lfoGain, hvacGain)
      } catch (_e) {}
    }

    // ------------------------------------------------------------------------
    // 2. 50Hz LAGOS ELECTRICAL GRID & BUILDING HUM
    // ------------------------------------------------------------------------
    // 50Hz Fundamental
    const hum50 = this.ctx.createOscillator()
    hum50.type = "sine"
    hum50.frequency.setValueAtTime(50, now)

    const hum50Gain = this.ctx.createGain()
    hum50Gain.gain.setValueAtTime(0.35, now)

    // 100Hz Harmonic (transformer / ballast double-frequency vibration)
    const hum100 = this.ctx.createOscillator()
    hum100.type = "triangle"
    hum100.frequency.setValueAtTime(100, now)

    const hum100Gain = this.ctx.createGain()
    hum100Gain.gain.setValueAtTime(0.10, now)

    // 150Hz Faint Triplen Harmonic
    const hum150 = this.ctx.createOscillator()
    hum150.type = "sine"
    hum150.frequency.setValueAtTime(150, now)

    const hum150Gain = this.ctx.createGain()
    hum150Gain.gain.setValueAtTime(0.035, now)

    // Hum bus filter
    const humFilter = this.ctx.createBiquadFilter()
    humFilter.type = "lowpass"
    humFilter.frequency.setValueAtTime(210, now)

    hum50.connect(hum50Gain)
    hum100.connect(hum100Gain)
    hum150.connect(hum150Gain)

    hum50Gain.connect(humFilter)
    hum100Gain.connect(humFilter)
    hum150Gain.connect(humFilter)
    humFilter.connect(this.masterGain)

    try {
      hum50.start(now)
      hum100.start(now)
      hum150.start(now)
      this.nodes.push(hum50, hum100, hum150, hum50Gain, hum100Gain, hum150Gain, humFilter)
    } catch (_e) {}

    // ------------------------------------------------------------------------
    // 3. DISTANT MUFFLED OUTSIDE STORM / NIGHT RAIN & CITY UNDERTONE
    // Muffled low-frequency patter filtered through thick reinforced walls
    // ------------------------------------------------------------------------
    const rainBuffer = this.createNoiseBuffer(6)
    if (rainBuffer) {
      const rainNoise = this.ctx.createBufferSource()
      rainNoise.buffer = rainBuffer
      rainNoise.loop = true

      const rainFilter = this.ctx.createBiquadFilter()
      rainFilter.type = "bandpass"
      rainFilter.frequency.setValueAtTime(130, now)
      rainFilter.Q.setValueAtTime(0.9, now)

      const rainGain = this.ctx.createGain()
      rainGain.gain.setValueAtTime(0.18, now)

      // Slow rain swell LFO (~19 seconds)
      const rainLfo = this.ctx.createOscillator()
      const rainLfoGain = this.ctx.createGain()
      rainLfo.frequency.setValueAtTime(0.052, now)
      rainLfoGain.gain.setValueAtTime(0.06, now)
      rainLfo.connect(rainLfoGain)
      rainLfoGain.connect(rainGain.gain)

      rainNoise.connect(rainFilter)
      rainFilter.connect(rainGain)
      rainGain.connect(this.masterGain)

      try {
        rainLfo.start(now)
        rainNoise.start(now)
        this.nodes.push(rainNoise, rainFilter, rainGain, rainLfo, rainLfoGain)
      } catch (_e) {}
    }

    // ------------------------------------------------------------------------
    // 4. LOW TENSION DRONE (Subtle sub-bass phase beating)
    // 55 Hz & 55.4 Hz detuned sine pair -> creates hypnotic 0.4 Hz psycho-acoustic tension
    // ------------------------------------------------------------------------
    const drone1 = this.ctx.createOscillator()
    drone1.type = "sine"
    drone1.frequency.setValueAtTime(55.0, now)

    const drone2 = this.ctx.createOscillator()
    drone2.type = "sine"
    drone2.frequency.setValueAtTime(55.4, now) // 0.4 Hz slow tension beat

    const droneFifth = this.ctx.createOscillator()
    droneFifth.type = "sine"
    droneFifth.frequency.setValueAtTime(82.5, now) // minor/neutral fifth overtone

    const droneGain1 = this.ctx.createGain()
    droneGain1.gain.setValueAtTime(0.12, now)

    const droneGain2 = this.ctx.createGain()
    droneGain2.gain.setValueAtTime(0.11, now)

    const droneGainFifth = this.ctx.createGain()
    droneGainFifth.gain.setValueAtTime(0.025, now)

    drone1.connect(droneGain1)
    drone2.connect(droneGain2)
    droneFifth.connect(droneGainFifth)

    droneGain1.connect(this.masterGain)
    droneGain2.connect(this.masterGain)
    droneGainFifth.connect(this.masterGain)

    try {
      drone1.start(now)
      drone2.start(now)
      droneFifth.start(now)
      this.nodes.push(drone1, drone2, droneFifth, droneGain1, droneGain2, droneGainFifth)
    } catch (_e) {}

    // ------------------------------------------------------------------------
    // 5. CONTEMPORARY AFRICAN ATMOSPHERIC BED (Soft, cool, subtle, modal texture)
    // Warm low-end resonance in D modal pentatonic (D2: 73.4Hz, A2: 110Hz, D3: 146.8Hz, F3: 174.6Hz)
    // Breathing resonant filter + slow hypnotic cinematic pulse
    // ------------------------------------------------------------------------
    this.setupAfricanAtmosphericBed(now)

    // ------------------------------------------------------------------------
    // 6. OCCASIONAL SUBTLE AUDIO TEXTURES (Mbira shimmer, fluorescent flicker, thunder, creaks)
    // ------------------------------------------------------------------------
    this.scheduleAtmosphereEvents()

    // Smoothly fade in master volume over 1.8 seconds
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setValueAtTime(0, now)
    this.masterGain.gain.linearRampToValueAtTime(this.nominalVolume, now + 1.8)
  }

  scheduleAtmosphereEvents() {
    // A. Sub-bass tension swell (every 28 - 42 seconds)
    const scheduleSwell = () => {
      const delay = 28000 + Math.random() * 14000
      const timer = setTimeout(() => {
        if (!this.isPlaying || !this.ctx) return
        this.triggerSubBassSwell()
        scheduleSwell()
      }, delay)
      this.intervals.push(timer)
    }
    scheduleSwell()

    // B. Fluorescent ballast tick / flicker (every 18 - 32 seconds)
    const scheduleFlicker = () => {
      const delay = 18000 + Math.random() * 14000
      const timer = setTimeout(() => {
        if (!this.isPlaying || !this.ctx) return
        this.triggerFluorescentFlicker()
        scheduleFlicker()
      }, delay)
      this.intervals.push(timer)
    }
    scheduleFlicker()

    // C. Distant outside thunder rumble (every 36 - 60 seconds)
    const scheduleThunder = () => {
      const delay = 36000 + Math.random() * 24000
      const timer = setTimeout(() => {
        if (!this.isPlaying || !this.ctx) return
        this.triggerDistantThunder()
        scheduleThunder()
      }, delay)
      this.intervals.push(timer)
    }
    scheduleThunder()

    // D. Building creak / metallic resonance (every 25 - 45 seconds)
    const scheduleCreak = () => {
      const delay = 25000 + Math.random() * 20000
      const timer = setTimeout(() => {
        if (!this.isPlaying || !this.ctx) return
        if (Math.random() < 0.5) {
          this.triggerBuildingCreak()
        } else {
          this.triggerMetallicResonance()
        }
        scheduleCreak()
      }, delay)
      this.intervals.push(timer)
    }
    scheduleCreak()

    // E. Contemporary African mbira/kalimba metallic-organic shimmer (every 10 - 18 seconds)
    const scheduleMbira = () => {
      const delay = 10000 + Math.random() * 8000
      const timer = setTimeout(() => {
        if (!this.isPlaying || !this.ctx) return
        this.triggerAfricanMbiraShimmer()
        scheduleMbira()
      }, delay)
      this.intervals.push(timer)
    }
    scheduleMbira()

    // F. Slow African modal atmospheric swell (every 26 - 40 seconds)
    const scheduleModalSwell = () => {
      const delay = 26000 + Math.random() * 14000
      const timer = setTimeout(() => {
        if (!this.isPlaying || !this.ctx) return
        this.triggerAfricanModalSwell()
        scheduleModalSwell()
      }, delay)
      this.intervals.push(timer)
    }
    scheduleModalSwell()
  }

  // Contemporary African modal atmospheric bed (warm D-modal pentatonic, low breathing filter)
  setupAfricanAtmosphericBed(now) {
    if (!this.ctx) return

    // Warm modal chord tones: D2 (73.42Hz), A2 (110.00Hz), D3 (146.83Hz), F3 (174.61Hz)
    const freqs = [73.42, 110.0, 146.83, 174.61]
    const gains = [0.038, 0.024, 0.016, 0.012]

    // Resonant lowpass filter with slow organic breathing movement
    const bedFilter = this.ctx.createBiquadFilter()
    bedFilter.type = "lowpass"
    bedFilter.frequency.setValueAtTime(220, now)
    bedFilter.Q.setValueAtTime(2.0, now)

    // Breathing LFO: ~0.03 Hz (slow 33-second cycle modulating cutoff 160Hz - 320Hz)
    const lfo = this.ctx.createOscillator()
    const lfoGain = this.ctx.createGain()
    lfo.type = "sine"
    lfo.frequency.setValueAtTime(0.03, now)
    lfoGain.gain.setValueAtTime(80, now)
    lfo.connect(bedFilter.frequency)

    const bedMasterGain = this.ctx.createGain()
    bedMasterGain.gain.setValueAtTime(0.7, now)

    freqs.forEach((freq, idx) => {
      const osc = this.ctx.createOscillator()
      const g = this.ctx.createGain()
      osc.type = idx % 2 === 0 ? "sine" : "triangle"
      // Very slight detune for warm organic chorus
      osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 0.35, now)
      g.gain.setValueAtTime(gains[idx], now)
      osc.connect(g)
      g.connect(bedFilter)
      try {
        osc.start(now)
        this.nodes.push(osc, g)
      } catch (_e) {}
    })

    bedFilter.connect(bedMasterGain)
    bedMasterGain.connect(this.masterGain)

    try {
      lfo.start(now)
      this.nodes.push(lfo, lfoGain, bedFilter, bedMasterGain)
    } catch (_e) {}

    // Schedule restrained cinematic pulse
    this.scheduleRestrainedPulse()
  }

  // Restrained cinematic pulse (~50 BPM, subtle subterranean heartbeat)
  scheduleRestrainedPulse() {
    const pulseInterval = 1200 // ~50 BPM
    const runPulse = () => {
      const timer = setTimeout(() => {
        if (!this.isPlaying || !this.ctx) return
        this.triggerRestrainedPulse()
        runPulse()
      }, pulseInterval)
      this.intervals.push(timer)
    }
    runPulse()
  }

  // Single restrained sub-pulse (gentle, warm, felt rather than heard)
  triggerRestrainedPulse() {
    if (!this.ctx || !this.isPlaying || this.isDucked) return
    const now = this.ctx.currentTime

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(46, now)
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.5)

    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.042, now + 0.06)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55)

    osc.connect(gain)
    gain.connect(this.masterGain)

    try {
      osc.start(now)
      osc.stop(now + 0.6)
    } catch (_e) {}
  }

  // Delicate metallic/organic mbira & kalimba shimmer
  triggerAfricanMbiraShimmer() {
    if (!this.ctx || !this.isPlaying || this.isDucked) return
    const now = this.ctx.currentTime

    // Modal D pentatonic notes: D4, F4, G4, A4, C5, D5, E5
    const notes = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 659.25]
    const freq = notes[Math.floor(Math.random() * notes.length)]

    // Fundamental tone (warm wood/tine body)
    const osc1 = this.ctx.createOscillator()
    const gain1 = this.ctx.createGain()
    osc1.type = "sine"
    osc1.frequency.setValueAtTime(freq, now)

    // Overtone (metallic bell shimmer at 2.76x or 4.1x)
    const osc2 = this.ctx.createOscillator()
    const gain2 = this.ctx.createGain()
    osc2.type = "sine"
    osc2.frequency.setValueAtTime(freq * 2.76, now)

    // Highpass to keep delicate and ethereal
    const filter = this.ctx.createBiquadFilter()
    filter.type = "bandpass"
    filter.frequency.setValueAtTime(freq * 1.5, now)
    filter.Q.setValueAtTime(1.8, now)

    const masterShimmer = this.ctx.createGain()
    masterShimmer.gain.setValueAtTime(1.0, now)

    // Envelopes: crisp soft attack, gentle natural acoustic decay
    gain1.gain.setValueAtTime(0, now)
    gain1.gain.linearRampToValueAtTime(0.024, now + 0.008)
    gain1.gain.exponentialRampToValueAtTime(0.0005, now + 1.4)

    gain2.gain.setValueAtTime(0, now)
    gain2.gain.linearRampToValueAtTime(0.012, now + 0.006)
    gain2.gain.exponentialRampToValueAtTime(0.0003, now + 0.9)

    osc1.connect(gain1)
    osc2.connect(gain2)
    gain1.connect(filter)
    gain2.connect(filter)
    filter.connect(masterShimmer)
    masterShimmer.connect(this.masterGain)

    try {
      osc1.start(now)
      osc2.start(now)
      osc1.stop(now + 1.5)
      osc2.stop(now + 1.5)
    } catch (_e) {}
  }

  // Slow African modal atmospheric swell
  triggerAfricanModalSwell() {
    if (!this.ctx || !this.isPlaying || this.isDucked) return
    const now = this.ctx.currentTime

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    const filter = this.ctx.createBiquadFilter()

    osc.type = "sine"
    // Gentle modal fifth swell
    osc.frequency.setValueAtTime(110.0, now)
    osc.frequency.linearRampToValueAtTime(146.83, now + 3.0)

    filter.type = "lowpass"
    filter.frequency.setValueAtTime(180, now)
    filter.frequency.linearRampToValueAtTime(320, now + 2.5)
    filter.frequency.linearRampToValueAtTime(160, now + 5.0)

    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.035, now + 2.2)
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 5.2)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)

    try {
      osc.start(now)
      osc.stop(now + 5.5)
    } catch (_e) {}
  }

  // Faint tension swelling
  triggerSubBassSwell() {
    if (!this.ctx || !this.isPlaying || this.isDucked) return
    const now = this.ctx.currentTime

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(44, now)
    osc.frequency.exponentialRampToValueAtTime(38, now + 3.2)

    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.28, now + 1.4)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 3.8)

    osc.connect(gain)
    gain.connect(this.masterGain)

    try {
      osc.start(now)
      osc.stop(now + 4.0)
    } catch (_e) {}
  }

  // Fluorescent tube flicker
  triggerFluorescentFlicker() {
    if (!this.ctx || !this.isPlaying || this.isDucked) return
    const now = this.ctx.currentTime

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = "triangle"
    osc.frequency.setValueAtTime(2850, now)
    osc.frequency.setValueAtTime(3140, now + 0.02)
    osc.frequency.setValueAtTime(2780, now + 0.04)

    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.02, now + 0.01)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065)

    osc.connect(gain)
    gain.connect(this.masterGain)

    try {
      osc.start(now)
      osc.stop(now + 0.075)
    } catch (_e) {}
  }

  // Distant muffled thunder rumble through concrete walls
  triggerDistantThunder() {
    if (!this.ctx || !this.isPlaying || this.isDucked) return
    const now = this.ctx.currentTime

    const buffer = this.createNoiseBuffer(3.5)
    if (!buffer) return

    const source = this.ctx.createBufferSource()
    source.buffer = buffer

    const filter = this.ctx.createBiquadFilter()
    filter.type = "lowpass"
    filter.frequency.setValueAtTime(55, now)
    filter.frequency.linearRampToValueAtTime(80, now + 1.2)
    filter.frequency.linearRampToValueAtTime(45, now + 3.2)

    const gain = this.ctx.createGain()
    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.22, now + 1.0)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 3.4)

    source.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)

    try {
      source.start(now)
      source.stop(now + 3.5)
    } catch (_e) {}
  }

  // Subtle building creak / thermal expansion
  triggerBuildingCreak() {
    if (!this.ctx || !this.isPlaying || this.isDucked) return
    const now = this.ctx.currentTime

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    const filter = this.ctx.createBiquadFilter()

    osc.type = "sawtooth"
    osc.frequency.setValueAtTime(140, now)
    osc.frequency.linearRampToValueAtTime(118, now + 0.8)

    filter.type = "bandpass"
    filter.frequency.setValueAtTime(190, now)
    filter.Q.setValueAtTime(3.0, now)

    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.025, now + 0.2)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.85)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(this.masterGain)

    try {
      osc.start(now)
      osc.stop(now + 0.9)
    } catch (_e) {}
  }

  // Soft metallic resonance / conduit ring
  triggerMetallicResonance() {
    if (!this.ctx || !this.isPlaying || this.isDucked) return
    const now = this.ctx.currentTime

    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = "sine"
    osc.frequency.setValueAtTime(518, now)

    gain.gain.setValueAtTime(0, now)
    gain.gain.linearRampToValueAtTime(0.018, now + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2)

    osc.connect(gain)
    gain.connect(this.masterGain)

    try {
      osc.start(now)
      osc.stop(now + 2.3)
    } catch (_e) {}
  }

  // Smooth ducking during candidate speech or announcements
  duck() {
    if (!this.ctx || !this.duckGain) return
    this.isDucked = true
    const now = this.ctx.currentTime
    this.duckGain.gain.cancelScheduledValues(now)
    this.duckGain.gain.setValueAtTime(this.duckGain.gain.value, now)
    this.duckGain.gain.linearRampToValueAtTime(this.duckVolume, now + 0.3)
  }

  // Smooth restoration when candidate finishes talking
  unduck() {
    if (!this.ctx || !this.duckGain) return
    this.isDucked = false
    const now = this.ctx.currentTime
    this.duckGain.gain.cancelScheduledValues(now)
    this.duckGain.gain.setValueAtTime(this.duckGain.gain.value, now)
    this.duckGain.gain.linearRampToValueAtTime(1.0, now + 0.6)
  }

  pause() {
    if (!this.ctx || !this.masterGain) return
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now)
    this.masterGain.gain.linearRampToValueAtTime(0, now + 0.3)
  }

  resume() {
    if (!this.ctx || !this.masterGain) return
    if (!this.isPlaying) {
      this.start()
      return
    }
    this.ensureContext()
    const now = this.ctx.currentTime
    this.masterGain.gain.cancelScheduledValues(now)
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now)
    this.masterGain.gain.linearRampToValueAtTime(this.nominalVolume, now + 0.4)
  }

  stop() {
    if (!this.isPlaying) return
    this.isPlaying = false

    this.intervals.forEach((timer) => clearTimeout(timer))
    this.intervals = []

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime
      this.masterGain.gain.cancelScheduledValues(now)
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now)
      this.masterGain.gain.linearRampToValueAtTime(0, now + 0.4)

      setTimeout(() => {
        this.nodes.forEach((node) => {
          try {
            if (node.stop) node.stop()
            if (node.disconnect) node.disconnect()
          } catch (_e) {}
        })
        this.nodes = []
      }, 450)
    }
  }
}

export const ambientAudio = new AmbientAudioSystem()
export const startAmbient = () => ambientAudio.start()
export const stopAmbient = () => ambientAudio.stop()
export const pauseAmbient = () => ambientAudio.pause()
export const resumeAmbient = () => ambientAudio.resume()
export const duckAmbient = () => ambientAudio.duck()
export const unduckAmbient = () => ambientAudio.unduck()