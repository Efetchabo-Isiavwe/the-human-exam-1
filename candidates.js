import * as THREE from "three"
import { models } from "./engine/index.js"
import {
  createExecutiveDesk,
  createCandidateNameplate,
  createExaminationPaperProp,
} from "./environmentProps.js"

const GOLD = "#d4af37"
export const candidateAnimators = []

export function createExecutiveChair() {
  const chairGroup = new THREE.Group()
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0x4a5568, metalness: 0.85, roughness: 0.25 })
  const darkLeather = new THREE.MeshStandardMaterial({ color: 0x141822, roughness: 0.7, metalness: 0.1 })
  const cushionTrim = new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.8, metalness: 0.05 })

  // 5-star wheeled base
  const centerHub = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.06, 16), chromeMat)
  centerHub.position.y = 0.09
  chairGroup.add(centerHub)

  for (let i = 0; i < 5; i++) {
    const angle = (i * Math.PI * 2) / 5
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.04), chromeMat)
    spoke.position.set(Math.cos(angle) * 0.16, 0.08, Math.sin(angle) * 0.16)
    spoke.rotation.y = -angle
    chairGroup.add(spoke)

    // Caster wheel
    const caster = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), darkLeather)
    caster.position.set(Math.cos(angle) * 0.3, 0.03, Math.sin(angle) * 0.3)
    chairGroup.add(caster)
  }

  // Pneumatic piston cylinder
  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.36, 16), chromeMat)
  piston.position.y = 0.26
  chairGroup.add(piston)

  // Seat mount bracket
  const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.03, 0.26), chromeMat)
  bracket.position.y = 0.43
  chairGroup.add(bracket)

  // Contoured seat cushion with rounded bolsters
  const seatCushion = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.52), darkLeather)
  seatCushion.position.set(0, 0.48, 0)
  chairGroup.add(seatCushion)

  // Left & right bolster lips
  const leftBolster = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 12), cushionTrim)
  leftBolster.rotation.x = Math.PI / 2
  leftBolster.position.set(-0.25, 0.51, 0)
  chairGroup.add(leftBolster)

  const rightBolster = leftBolster.clone()
  rightBolster.position.x = 0.25
  chairGroup.add(rightBolster)

  // Ergonomic curved backrest with lumbar support
  const backPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.04), chromeMat)
  backPost.position.set(0, 0.72, -0.24)
  backPost.rotation.x = 0.08
  chairGroup.add(backPost)

  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.54, 0.06), darkLeather)
  backrest.position.set(0, 0.8, -0.23)
  backrest.rotation.x = 0.08
  chairGroup.add(backrest)

  const lumbarSupport = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.42, 12), cushionTrim)
  lumbarSupport.rotation.z = Math.PI / 2
  lumbarSupport.position.set(0, 0.68, -0.2)
  chairGroup.add(lumbarSupport)

  // Armrests with metal stanchions
  for (const s of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.2, 8), chromeMat)
    post.position.set(s * 0.27, 0.58, -0.02)
    chairGroup.add(post)

    const armPad = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.03, 0.3), darkLeather)
    armPad.position.set(s * 0.27, 0.69, -0.02)
    chairGroup.add(armPad)
  }

  return chairGroup
}

export function createCinematicCandidate(spec) {
  const root = new THREE.Group()

  // High quality realistic materials
  const skinColor = new THREE.Color(spec.skin || "#7a4e32")
  const skinMat = new THREE.MeshStandardMaterial({
    color: skinColor,
    roughness: 0.68,
    metalness: 0.08,
  })
  const lipsMat = new THREE.MeshStandardMaterial({
    color: skinColor.clone().multiplyScalar(0.82).offsetHSL(0, 0.08, 0.02),
    roughness: 0.55,
    metalness: 0.05,
  })
  const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f6f8, roughness: 0.2, metalness: 0.05 })
  const irisMat = new THREE.MeshStandardMaterial({ color: 0x22130c, roughness: 0.3, metalness: 0.1 })
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050505 })

  const suitColor = new THREE.Color(spec.shirt || "#1e3a5c")
  const suitMat = new THREE.MeshStandardMaterial({
    color: suitColor,
    roughness: 0.78,
    metalness: 0.12,
  })
  const lapelMat = new THREE.MeshStandardMaterial({
    color: suitColor.clone().multiplyScalar(0.85),
    roughness: 0.72,
    metalness: 0.16,
  })
  const shirtInnerMat = new THREE.MeshStandardMaterial({ color: 0xedeff2, roughness: 0.8, metalness: 0.04 })
  const trouserMat = new THREE.MeshStandardMaterial({ color: 0x141824, roughness: 0.85, metalness: 0.05 })
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0x0c0c10, roughness: 0.35, metalness: 0.4 })
  const goldMetalMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, metalness: 0.9, roughness: 0.25 })
  const hairBlackMat = new THREE.MeshStandardMaterial({ color: 0x111114, roughness: 0.92, metalness: 0.02 })
  const hairGrayMat = new THREE.MeshStandardMaterial({ color: 0x4a4d52, roughness: 0.9, metalness: 0.05 })

  // 1. Lower Body: Pelvis, Seated Thighs, Shins, Shoes
  const pelvis = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.16, 0.32), trouserMat)
  pelvis.position.set(0, 0.54, -0.04)
  root.add(pelvis)

  for (const s of [-1, 1]) {
    // Thighs extending horizontally forward to desk
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.082, 0.44, 14), trouserMat)
    thigh.rotation.x = Math.PI / 2
    thigh.position.set(s * 0.12, 0.52, 0.18)
    root.add(thigh)

    // Knee cap
    const knee = new THREE.Mesh(new THREE.SphereGeometry(0.078, 12, 10), trouserMat)
    knee.position.set(s * 0.12, 0.51, 0.41)
    root.add(knee)

    // Lower Leg descending to floor
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.058, 0.42, 14), trouserMat)
    shin.position.set(s * 0.12, 0.29, 0.42)
    shin.rotation.x = -0.05
    root.add(shin)

    // Dress shoes
    const shoeGroup = new THREE.Group()
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.025, 0.25), shoeMat)
    sole.position.set(0, 0.015, 0.02)
    shoeGroup.add(sole)

    const heel = new THREE.Mesh(new THREE.BoxGeometry(0.096, 0.03, 0.08), shoeMat)
    heel.position.set(0, 0.02, -0.06)
    shoeGroup.add(heel)

    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.065, 0.22), shoeMat)
    upper.position.set(0, 0.055, 0.01)
    shoeGroup.add(upper)

    const toeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.048, 0.09, 12), shoeMat)
    toeCap.rotation.z = Math.PI / 2
    toeCap.position.set(0, 0.045, 0.1)
    shoeGroup.add(toeCap)

    shoeGroup.position.set(s * 0.12, 0, 0.44)
    root.add(shoeGroup)
  }

  // 2. Torso & Upper Body
  const torsoGroup = new THREE.Group()
  torsoGroup.position.set(0, 0.62, -0.05)
  root.add(torsoGroup)

  const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.19, 0.14, 16), suitMat)
  waist.position.y = 0.07
  torsoGroup.add(waist)

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.184, 0.184, 0.04, 16), shoeMat)
  belt.position.y = 0.02
  torsoGroup.add(belt)

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.036, 0.02), goldMetalMat)
  buckle.position.set(0, 0.02, 0.18)
  torsoGroup.add(buckle)

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.26), suitMat)
  chest.position.set(0, 0.28, 0.02)
  chest.rotation.x = 0.06
  torsoGroup.add(chest)

  const shirtV = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.24, 0.02), shirtInnerMat)
  shirtV.position.set(0, 0.34, 0.15)
  shirtV.rotation.x = 0.06
  torsoGroup.add(shirtV)

  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.22, 0.015), lapelMat)
  tie.position.set(0, 0.28, 0.16)
  tie.rotation.x = 0.06
  torsoGroup.add(tie)

  for (const s of [-1, 1]) {
    const lapel = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.24, 0.025), lapelMat)
    lapel.position.set(s * 0.09, 0.32, 0.155)
    lapel.rotation.set(0.06, 0, s * -0.18)
    torsoGroup.add(lapel)
  }

  const pocketSquare = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.02, 0.015), goldMetalMat)
  pocketSquare.position.set(-0.13, 0.36, 0.155)
  pocketSquare.rotation.set(0.06, 0, 0.1)
  torsoGroup.add(pocketSquare)

  // 3. Neck & Detailed Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.072, 0.13, 14), skinMat)
  neck.position.set(0, 0.49, 0.04)
  neck.rotation.x = 0.08
  torsoGroup.add(neck)

  const collarLeft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.045, 0.02), shirtInnerMat)
  collarLeft.position.set(-0.06, 0.46, 0.12)
  collarLeft.rotation.set(0.1, -0.3, -0.3)
  torsoGroup.add(collarLeft)

  const collarRight = collarLeft.clone()
  collarRight.position.x = 0.06
  collarRight.rotation.set(0.1, 0.3, 0.3)
  torsoGroup.add(collarRight)

  const headGroup = new THREE.Group()
  headGroup.position.set(0, 0.61, 0.06)
  torsoGroup.add(headGroup)

  // Cranium
  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.128, 20, 18), skinMat)
  cranium.scale.set(1.0, 1.18, 1.12)
  headGroup.add(cranium)

  // Jaw & Chin
  const jaw = new THREE.Mesh(new THREE.ConeGeometry(0.108, 0.14, 16), skinMat)
  jaw.rotation.x = Math.PI
  jaw.scale.set(1.0, 1.0, 0.88)
  jaw.position.set(0, -0.04, 0.035)
  headGroup.add(jaw)

  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 10), skinMat)
  chin.position.set(0, -0.105, 0.085)
  headGroup.add(chin)

  // Ears
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.012, 10, 14, Math.PI * 1.3), skinMat)
    ear.rotation.set(0, s * (Math.PI / 2 - 0.2), 0.15)
    ear.position.set(s * 0.128, 0.005, -0.01)
    headGroup.add(ear)

    const earLobe = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), skinMat)
    earLobe.position.set(s * 0.128, -0.032, -0.008)
    headGroup.add(earLobe)
  }

  // 3D Sculpted Nose
  const noseBridge = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.062, 0.034), skinMat)
  noseBridge.position.set(0, 0.018, 0.138)
  noseBridge.rotation.x = 0.22
  headGroup.add(noseBridge)

  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 10), skinMat)
  noseTip.position.set(0, -0.012, 0.152)
  headGroup.add(noseTip)

  for (const s of [-1, 1]) {
    const nostril = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 8), skinMat)
    nostril.position.set(s * 0.018, -0.016, 0.144)
    headGroup.add(nostril)
  }

  // Lips
  const upperLip = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.012, 0.052, 10), lipsMat)
  upperLip.rotation.z = Math.PI / 2
  upperLip.position.set(0, -0.048, 0.135)
  headGroup.add(upperLip)

  const lowerLip = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 8), lipsMat)
  lowerLip.scale.set(1.4, 0.8, 1.0)
  lowerLip.position.set(0, -0.068, 0.13)
  headGroup.add(lowerLip)

  // Eyes & Eyebrows
  const eyeLids = []
  const brows = []
  for (const s of [-1, 1]) {
    const eyeSocket = new THREE.Group()
    eyeSocket.position.set(s * 0.046, 0.028, 0.116)
    headGroup.add(eyeSocket)

    const eyeball = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), eyeWhiteMat)
    eyeSocket.add(eyeball)

    const iris = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.004, 12), irisMat)
    iris.rotation.x = Math.PI / 2
    iris.position.z = 0.016
    eyeSocket.add(iris)

    const pupil = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.006, 12), pupilMat)
    pupil.rotation.x = Math.PI / 2
    pupil.position.z = 0.017
    eyeSocket.add(pupil)

    const upperEyelid = new THREE.Mesh(new THREE.CylinderGeometry(0.021, 0.021, 0.042, 12, 1, false, 0, Math.PI), skinMat)
    upperEyelid.rotation.z = Math.PI / 2
    upperEyelid.position.set(0, 0.004, 0.006)
    eyeSocket.add(upperEyelid)
    eyeLids.push(upperEyelid)

    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.012, 0.014), spec.id === "dawit" ? hairGrayMat : hairBlackMat)
    brow.position.set(s * 0.048, 0.054, 0.128)
    brow.rotation.z = s * -0.12
    brow.rotation.y = s * 0.15
    headGroup.add(brow)
    brows.push(brow)
  }

  // 4. Character-Specific Signature Headwear & Hairstyles
  if (spec.id === "ese") {
    // Mama Ese: Majestic Nigerian Gele & pearls
    const geleMat = new THREE.MeshStandardMaterial({ color: 0x881337, roughness: 0.65, metalness: 0.25 })
    const goldTrimMat = new THREE.MeshStandardMaterial({ color: 0xd4af37, roughness: 0.35, metalness: 0.85 })

    const geleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.152, 0.144, 0.14, 20), geleMat)
    geleBase.position.set(0, 0.11, -0.01)
    geleBase.rotation.x = -0.1
    headGroup.add(geleBase)

    for (let t = 0; t < 4; t++) {
      const fanTier = new THREE.Mesh(new THREE.TorusGeometry(0.16 + t * 0.03, 0.035, 8, 24, Math.PI * 1.4), geleMat)
      fanTier.position.set(0, 0.13 + t * 0.045, -0.02 + t * 0.015)
      fanTier.rotation.set(-0.35 + t * 0.08, 0, -0.1 + (t % 2) * 0.2)
      headGroup.add(fanTier)
    }

    const goldCrest = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.016, 8, 24, Math.PI), goldTrimMat)
    goldCrest.position.set(0, 0.15, 0.06)
    goldCrest.rotation.x = 0.4
    headGroup.add(goldCrest)

    const pearlMat = new THREE.MeshStandardMaterial({ color: 0xfbfbf8, roughness: 0.2, metalness: 0.1 })
    for (const s of [-1, 1]) {
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 10), pearlMat)
      pearl.position.set(s * 0.135, -0.05, -0.01)
      headGroup.add(pearl)
    }
  } else if (spec.id === "kofi") {
    // Kofi Mensah: Crisp tailored fade with sharp temple lines
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.136, 18, 16), hairBlackMat)
    hair.scale.set(1.02, 1.12, 1.08)
    hair.position.set(0, 0.04, -0.02)
    headGroup.add(hair)

    for (const s of [-1, 1]) {
      const burn = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.07, 0.03), hairBlackMat)
      burn.position.set(s * 0.128, -0.01, 0.02)
      headGroup.add(burn)
    }
  } else if (spec.id === "naliaka") {
    // Dr. Naliaka: High braided bun + gold wire-frame glasses
    const hairBase = new THREE.Mesh(new THREE.SphereGeometry(0.134, 18, 16), hairBlackMat)
    hairBase.position.set(0, 0.03, -0.02)
    headGroup.add(hairBase)

    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.07, 14, 14), hairBlackMat)
    bun.position.set(0, 0.17, -0.08)
    headGroup.add(bun)

    const bunWrap = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.018, 8, 20), goldMetalMat)
    bunWrap.position.set(0, 0.15, -0.08)
    bunWrap.rotation.x = Math.PI / 2
    headGroup.add(bunWrap)

    for (const s of [-1, 1]) {
      const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0035, 8, 16), goldMetalMat)
      lensRing.position.set(s * 0.046, 0.028, 0.14)
      headGroup.add(lensRing)
    }
    const glassesBridge = new THREE.Mesh(new THREE.BoxGeometry(0.038, 0.004, 0.004), goldMetalMat)
    glassesBridge.position.set(0, 0.03, 0.144)
    headGroup.add(glassesBridge)
  } else if (spec.id === "thandeka") {
    // Thandeka Maseko: Sleek side-swept locks + gold hoop earrings
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.138, 18, 16), hairBlackMat)
    hair.scale.set(1.02, 1.15, 1.12)
    hair.position.set(0, 0.025, -0.02)
    headGroup.add(hair)

    for (let l = 0; l < 4; l++) {
      const lock = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.014, 0.22, 10), hairBlackMat)
      lock.position.set(-0.1 - l * 0.015, -0.04 - l * 0.02, -0.02 + l * 0.03)
      lock.rotation.set(0.1, 0, -0.2)
      headGroup.add(lock)
    }

    for (const s of [-1, 1]) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.0035, 8, 16), goldMetalMat)
      hoop.position.set(s * 0.136, -0.045, -0.005)
      headGroup.add(hoop)
    }
  } else if (spec.id === "dawit") {
    // Dawit Bekele: Silver-flecked crop + trimmed goatee + reading glasses
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.136, 18, 16), hairGrayMat)
    hair.scale.set(1.02, 1.12, 1.08)
    hair.position.set(0, 0.04, -0.02)
    headGroup.add(hair)

    const goatee = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.08, 12), hairGrayMat)
    goatee.rotation.x = Math.PI - 0.2
    goatee.position.set(0, -0.11, 0.09)
    headGroup.add(goatee)

    const mustache = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.015, 0.02), hairGrayMat)
    mustache.position.set(0, -0.036, 0.14)
    headGroup.add(mustache)

    const dGlasses = new THREE.Group()
    dGlasses.position.set(0, 0.005, 0.146)
    dGlasses.rotation.x = 0.22
    for (const s of [-1, 1]) {
      const rim = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.028, 0.004), goldMetalMat)
      rim.position.set(s * 0.046, 0, 0)
      dGlasses.add(rim)
    }
    const dBridge = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.004, 0.004), goldMetalMat)
    dGlasses.add(dBridge)
    headGroup.add(dGlasses)
  } else if (spec.id === "uwase") {
    // Uwase Niyonzima: High-top fade with crisp modern edge
    const topFade = new THREE.Mesh(new THREE.CylinderGeometry(0.118, 0.126, 0.14, 18), hairBlackMat)
    topFade.position.set(0, 0.11, -0.01)
    headGroup.add(topFade)

    const topCap = new THREE.Mesh(new THREE.SphereGeometry(0.122, 16, 12), hairBlackMat)
    topCap.position.set(0, 0.16, -0.01)
    topCap.scale.set(1, 0.4, 1)
    headGroup.add(topCap)
  } else if (spec.id === "fatou") {
    // Fatou Ndiaye: Striking Senegalese wrapped Moussor headpiece
    const moussorMat = new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.65, metalness: 0.15 })
    const goldPatternMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.4 })

    const wrap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.154, 0.14, 0.13, 20), moussorMat)
    wrap1.position.set(0, 0.095, -0.01)
    wrap1.rotation.set(-0.15, 0.1, 0.1)
    headGroup.add(wrap1)

    const foldTorus = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 8, 22), goldPatternMat)
    foldTorus.position.set(0, 0.14, -0.02)
    foldTorus.rotation.set(-0.3, 0.2, -0.15)
    headGroup.add(foldTorus)

    for (const s of [-1, 1]) {
      const drop = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.01, 0.06, 8), goldMetalMat)
      drop.position.set(s * 0.136, -0.065, -0.01)
      headGroup.add(drop)
    }
  } else {
    // Chief Obi / Other: Traditional embroidered Fila cap
    const capMat = new THREE.MeshStandardMaterial({ color: 0x581c87, roughness: 0.7, metalness: 0.2 })
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.138, 0.11, 18), capMat)
    cap.position.set(0, 0.1, -0.01)
    cap.rotation.set(-0.08, 0, 0.22)
    headGroup.add(cap)

    const capTop = new THREE.Mesh(new THREE.SphereGeometry(0.13, 14, 10), capMat)
    capTop.position.set(0.02, 0.14, -0.01)
    capTop.scale.set(0.9, 0.35, 0.9)
    headGroup.add(capTop)
  }

  // 5. Arms & Articulated Hands resting on desk
  const leftUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.054, 0.34, 14), suitMat)
  leftUpperArm.position.set(-0.25, 0.22, 0.04)
  leftUpperArm.rotation.set(0.42, 0, 0.22)
  torsoGroup.add(leftUpperArm)

  const leftElbow = new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 10), suitMat)
  leftElbow.position.set(-0.28, 0.08, 0.14)
  torsoGroup.add(leftElbow)

  const leftForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.34, 14), suitMat)
  leftForearm.position.set(-0.22, 0.14, 0.35)
  leftForearm.rotation.set(-0.35, -0.28, 0.25)
  torsoGroup.add(leftForearm)

  const leftCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.048, 0.04, 14), shirtInnerMat)
  leftCuff.position.set(-0.16, 0.19, 0.49)
  leftCuff.rotation.set(-0.35, -0.28, 0.25)
  torsoGroup.add(leftCuff)

  const leftHand = new THREE.Group()
  leftHand.position.set(-0.15, 0.2, 0.53)
  const leftPalm = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.022, 0.085), skinMat)
  leftHand.add(leftPalm)

  for (let f = 0; f < 4; f++) {
    const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.007, 0.065, 8), skinMat)
    finger.rotation.x = Math.PI / 2
    finger.position.set(-0.03 + f * 0.02, 0, 0.065)
    leftHand.add(finger)
  }
  const leftThumb = new THREE.Mesh(new THREE.CylinderGeometry(0.0085, 0.0075, 0.05, 8), skinMat)
  leftThumb.rotation.set(0, -0.6, 0.2)
  leftThumb.position.set(0.045, 0, 0.02)
  leftHand.add(leftThumb)
  torsoGroup.add(leftHand)

  // Right Arm holding brass exam pen
  const rightUpperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.054, 0.34, 14), suitMat)
  rightUpperArm.position.set(0.25, 0.22, 0.04)
  rightUpperArm.rotation.set(0.48, 0, -0.22)
  torsoGroup.add(rightUpperArm)

  const rightElbow = new THREE.Mesh(new THREE.SphereGeometry(0.054, 10, 10), suitMat)
  rightElbow.position.set(0.28, 0.07, 0.16)
  torsoGroup.add(rightElbow)

  const rightForearm = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.34, 14), suitMat)
  rightForearm.position.set(0.21, 0.13, 0.36)
  rightForearm.rotation.set(-0.35, 0.35, -0.22)
  torsoGroup.add(rightForearm)

  if (spec.id === "kofi" || spec.id === "uwase") {
    const watch = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.03, 14), goldMetalMat)
    watch.position.set(0.16, 0.18, 0.48)
    watch.rotation.set(-0.35, 0.35, -0.22)
    torsoGroup.add(watch)
  }

  const rightCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.048, 0.04, 14), shirtInnerMat)
  rightCuff.position.set(0.15, 0.19, 0.5)
  rightCuff.rotation.set(-0.35, 0.35, -0.22)
  torsoGroup.add(rightCuff)

  const rightHand = new THREE.Group()
  rightHand.position.set(0.13, 0.21, 0.55)
  const rightPalm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.024, 0.08), skinMat)
  rightPalm.rotation.z = -0.2
  rightHand.add(rightPalm)

  for (let f = 0; f < 4; f++) {
    const finger = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.007, 0.058, 8), skinMat)
    finger.rotation.set(Math.PI / 2 + 0.3, 0, -0.15)
    finger.position.set(-0.025 + f * 0.018, -0.01, 0.055)
    rightHand.add(finger)
  }

  const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.15, 8), goldMetalMat)
  pen.rotation.set(0.2, 0.8, -1.1)
  pen.position.set(0.01, -0.005, 0.065)
  rightHand.add(pen)
  torsoGroup.add(rightHand)

  // Lifelike idle animation controller
  const animOffset = Math.random() * Math.PI * 2
  const blinkState = { timer: 2.0 + Math.random() * 2.5, blinking: 0, doubleIn: 0 }
  // Speech performance state: a pseudo-phoneme envelope (syllable cadence +
  // vowel shaping + consonant closures) drives jaw/lip aperture while the
  // candidate's SpeechSynthesis utterance is audibly running. game.js toggles
  // this via setCandidateSpeaking() on utterance start/end events.
  const speechState = { speaking: false, t: 0, open: 0 }
  const JAW_BASE_ROT_X = Math.PI
  const JAW_BASE_Y = -0.04
  const LIP_BASE_Y = -0.068

  const animator = {
    id: spec.id,
    root,
    headGroup,
    torsoGroup,
    eyeLids,
    jaw,
    lowerLip,
    setSpeaking(on) {
      speechState.speaking = !!on
      if (!on) speechState.t = 0
    },
    update(dt, playerPos) {
      const breath = Math.sin(performance.now() * 0.0016 + animOffset) * 0.02
      torsoGroup.position.y = 0.62 + breath * 0.4
      torsoGroup.scale.set(1.0 + breath * 0.025, 1.0 + breath * 0.03, 1.0 + breath * 0.04)

      let targetRotY = Math.sin(performance.now() * 0.0008 + animOffset) * 0.12
      let targetRotX = 0.08 + Math.cos(performance.now() * 0.0012 + animOffset) * 0.05
      let playerNear = false

      if (playerPos) {
        const worldPos = new THREE.Vector3()
        root.getWorldPosition(worldPos)
        const dx = playerPos.x - worldPos.x
        const dz = playerPos.z - worldPos.z
        const dist = Math.sqrt(dx * dx + dz * dz)
        if (dist < 4.5) {
          playerNear = true
          const angleToPlayer = Math.atan2(dx, dz) - root.rotation.y
          const clamped = Math.max(-0.95, Math.min(0.95, angleToPlayer))
          targetRotY = clamped * 0.65
          targetRotX = 0.02
        }
      }

      // QA fix: dt-based exponential damping (frame-rate independent) per plan.
      const damp = Math.min(1, dt * 6.5)
      headGroup.rotation.y += (targetRotY - headGroup.rotation.y) * damp
      headGroup.rotation.x += (targetRotX - headGroup.rotation.x) * damp

      // Attentive eyebrow lift (+0.004m) while Candidate 13 is within range.
      const browLift = Math.min(1, dt * 8)
      for (const brow of brows) {
        brow.position.y += ((playerNear ? 0.058 : 0.054) - brow.position.y) * browLift
      }

      blinkState.timer -= dt
      if (blinkState.timer <= 0) {
        blinkState.blinking = 0.14
        blinkState.timer = 3.0 + Math.random() * 3.5
        // 20% chance of a natural micro double-blink (~240ms after the first).
        blinkState.doubleIn = Math.random() < 0.2 ? 0.24 : 0
      }
      if (blinkState.blinking > 0) {
        blinkState.blinking -= dt
        for (const lid of eyeLids) {
          lid.scale.y = 2.4
        }
      } else {
        if (blinkState.doubleIn > 0) {
          blinkState.doubleIn -= dt
          if (blinkState.doubleIn <= 0) {
            blinkState.doubleIn = 0
            blinkState.blinking = 0.11
          }
        }
        for (const lid of eyeLids) {
          lid.scale.y = 1.0
        }
      }

      // --- Phoneme-aware mouth performance (synced to speech cadence) ---
      if (speechState.speaking) {
        speechState.t += dt
        const t = speechState.t
        const syllable = Math.sin(t * 11.5 + animOffset) * 0.5 + 0.5
        const vowel = Math.sin(t * 4.7 + animOffset * 1.7) * 0.5 + 0.5
        const consonant = Math.sin(t * 23.0 + animOffset) > 0.82 ? 0.18 : 0
        const target = Math.min(1, syllable * (0.42 + vowel * 0.58) + consonant)
        speechState.open += (target - speechState.open) * Math.min(1, dt * 22)
      } else {
        speechState.open += (0 - speechState.open) * Math.min(1, dt * 14)
      }
      const open = speechState.open
      jaw.rotation.x = JAW_BASE_ROT_X + open * 0.26
      jaw.position.y = JAW_BASE_Y - open * 0.016
      lowerLip.position.y = LIP_BASE_Y - open * 0.022
      lowerLip.scale.set(1.4 + open * 0.1, 0.8 - open * 0.16, 1.0)
      // Subtle head emphasis while speaking (restrained, additive on the look-at).
      if (speechState.speaking) {
        headGroup.rotation.x += Math.sin(speechState.t * 2.3 + animOffset) * 0.006
        headGroup.rotation.y += Math.sin(speechState.t * 1.7) * 0.004
      }
    },
  }

  candidateAnimators.push(animator)
  return root
}

const ROW_Z = [7, 4.2, 1.4, -1.4]

export function buildCinematicCandidate(spec, scene, addInteractable) {
  const x = spec.side * 6.2
  const z = ROW_Z[spec.row]

  // Architectural Executive Examination Desk
  const desk = createExecutiveDesk({ candidateSpec: spec })
  desk.position.set(x, 0, z)
  desk.rotation.y = spec.side === -1 ? Math.PI / 2 : -Math.PI / 2
  scene.add(desk)

  // Official Candidate Examination Dossier on desk
  const examDossier = createExaminationPaperProp(false, spec)
  examDossier.position.set(x + spec.side * 0.1, 0.9, z)
  examDossier.rotation.y = spec.side === -1 ? Math.PI / 2 : -Math.PI / 2
  scene.add(examDossier)

  // Executive Office Chair
  const chair = createExecutiveChair()
  chair.position.set(x + spec.side * 0.9, 0, z)
  // QA fix (orientation): match the figure - chair backrest is at local -Z,
  // so the seat faces +Z; side -1 needs +PI/2, side +1 needs -PI/2 to face
  // inward toward the desk and the central aisle.
  chair.rotation.y = spec.side === -1 ? Math.PI / 2 : -Math.PI / 2
  scene.add(chair)

  // High-End Cinematic 3D Human Candidate
  const figure = createCinematicCandidate(spec)
  figure.position.set(x + spec.side * 0.9, 0, z)
  // QA fix (orientation): signs were inverted - figures are built facing
  // local +Z, so side -1 (x=-7.1) needs +PI/2 to face +X and side +1
  // (x=+7.1) needs -PI/2 to face -X: inward toward the desk and the aisle.
  figure.rotation.y = spec.side === -1 ? Math.PI / 2 : -Math.PI / 2
  scene.add(figure)

  // Engraved Precision Brass Nameplate on Desk
  const nameplate = createCandidateNameplate(spec)
  nameplate.position.set(x - spec.side * 0.28, 0.9, z)
  nameplate.rotation.y = spec.side === -1 ? Math.PI / 2 : -Math.PI / 2
  scene.add(nameplate)

  addInteractable([x + spec.side * 0.5, 1.1, z], `npc:${spec.id}`, spec.name, 1.3)
}

export function updateCandidates(dt, playerPosition) {
  for (let i = 0; i < candidateAnimators.length; i++) {
    candidateAnimators[i].update(dt, playerPosition)
  }
}

// Speech-sync hooks used by game.js: toggle the speaking candidate's
// phoneme-driven mouth performance on utterance start/end events.
export function setCandidateSpeaking(id, speaking) {
  for (const a of candidateAnimators) {
    if (a.id === id) a.setSpeaking(speaking)
  }
}

export function stopAllCandidateSpeech() {
  for (const a of candidateAnimators) a.setSpeaking(false)
}