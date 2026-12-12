import * as THREE from "three";

// ============================================================================
// THE LAGOS EXAMINATION — HIGH-FIDELITY ENVIRONMENT PROP REFINEMENT
// ============================================================================
// Replaces blank placeholder geometry with visually finished, architectural
// game assets matching the psychological chamber thriller narrative.

// Shared physical materials & palettes
const PALETTE = {
  obsidian: 0x111620,
  mahogany: 0x181a24,
  darkSteel: 0x1a212d,
  titanium: 0x141820,
  brushedBrass: 0xd4af37,
  antiqueGold: 0xc49d3c,
  hazardYellow: 0xeab308,
  hazardDark: 0x18181b,
  screenCyan: 0x06b6d4,
  screenDark: 0x05131a,
  vaultRed: 0xb91c1c,
  waterBlue: 0x2288dd,
  paperParchment: 0xfaf6ee,
};

// ----------------------------------------------------------------------------
// Texture Generator: Canvas-based procedural textures (guaranteed 0 HTTP/CORS errors)
// ----------------------------------------------------------------------------

function makeDeskWoodTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext("2d");

  // Deep dark obsidian / wenge wood composite
  ctx.fillStyle = "#141824";
  ctx.fillRect(0, 0, 512, 512);

  // Subtle directional wenge woodgrain / brushed composite lines
  for (let i = 0; i < 400; i++) {
    const y = Math.random() * 512;
    const h = 1 + Math.random() * 3;
    const a = 0.02 + Math.random() * 0.05;
    ctx.fillStyle = Math.random() > 0.4 ? `rgba(28, 36, 52, ${a})` : `rgba(8, 11, 18, ${a * 1.5})`;
    ctx.fillRect(0, y, 512, h);
  }

  // Soft micro-noise
  for (let i = 0; i < 1200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    ctx.fillStyle = `rgba(255, 255, 255, ${0.01 + Math.random() * 0.02})`;
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNameplateTexture(spec) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext("2d");

  // Rich satin brass/bronze plate gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 0);
  grad.addColorStop(0, "#1c1508");
  grad.addColorStop(0.15, "#2a210d");
  grad.addColorStop(0.5, "#3d3014");
  grad.addColorStop(0.85, "#2a210d");
  grad.addColorStop(1, "#1c1508");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 128);

  // Brushed metal micro-lines
  for (let i = 0; i < 300; i++) {
    const x = Math.random() * 512;
    ctx.fillStyle = `rgba(212, 175, 55, ${0.04 + Math.random() * 0.08})`;
    ctx.fillRect(x, 0, 1 + Math.random() * 2, 128);
  }

  // Thin gold border
  ctx.strokeStyle = "rgba(212, 175, 55, 0.75)";
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 8, 496, 112);
  ctx.strokeStyle = "rgba(245, 215, 110, 0.35)";
  ctx.lineWidth = 1;
  ctx.strokeRect(14, 14, 484, 100);

  // Small corner bolts
  ctx.fillStyle = "#e0be5a";
  for (const [bx, by] of [[20, 20], [492, 20], [20, 108], [492, 108]]) {
    ctx.beginPath();
    ctx.arc(bx, by, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crest / institutional header
  ctx.textAlign = "center";
  ctx.font = "bold 13px 'Trebuchet MS', 'Lucida Sans', sans-serif";
  ctx.letterSpacing = "2px";
  ctx.fillStyle = "rgba(230, 200, 110, 0.75)";
  ctx.fillText("FEDERAL REPUBLIC OF NIGERIA — LAGOS TRIBUNAL", 256, 32);

  // Candidate number
  const numStr = spec.number ? `CANDIDATE ${spec.number}` : (spec.id ? `CANDIDATE ${spec.id.toUpperCase()}` : "EXAMINEE");
  ctx.font = "900 24px 'Arial Black', Impact, sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.shadowColor = "rgba(0, 0, 0, 0.9)";
  ctx.shadowBlur = 4;
  ctx.fillText(numStr, 256, 64);
  ctx.shadowBlur = 0;

  // Candidate Name & Role
  ctx.font = "bold 18px Georgia, serif";
  ctx.fillStyle = "#e8c872";
  const nameText = spec.name ? spec.name.toUpperCase() : "CLASSIFIED CANDIDATE";
  ctx.fillText(nameText, 256, 92);

  ctx.font = "italic 13px Georgia, serif";
  ctx.fillStyle = "rgba(215, 225, 240, 0.85)";
  const roleText = spec.role ? spec.role.toUpperCase() : "PROVISIONAL DEFENDANT";
  ctx.fillText(roleText, 256, 112);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeExamPaperTexture(isPlayer = false) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 724;
  const ctx = c.getContext("2d");

  // Heavy cream/parchment security paper
  ctx.fillStyle = "#f8f5eb";
  ctx.fillRect(0, 0, 512, 724);

  // Micro-security guilloche / subtle texture
  for (let y = 16; y < 708; y += 8) {
    ctx.fillStyle = "rgba(180, 170, 150, 0.08)";
    ctx.fillRect(16, y, 480, 1);
  }

  // Official double border
  ctx.strokeStyle = "#1e293b";
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 472, 684);
  ctx.strokeStyle = "#94a3b8";
  ctx.lineWidth = 1;
  ctx.strokeRect(26, 26, 460, 672);

  // Security classification watermark (faint center)
  ctx.save();
  ctx.translate(256, 362);
  ctx.rotate(-Math.PI / 6);
  ctx.font = "900 52px 'Arial Black', sans-serif";
  ctx.fillStyle = "rgba(185, 28, 28, 0.07)";
  ctx.textAlign = "center";
  ctx.fillText("CLASSIFIED", 0, 0);
  ctx.restore();

  // Header
  ctx.textAlign = "center";
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("FEDERAL REPUBLIC OF NIGERIA", 256, 54);
  ctx.font = "bold 13px sans-serif";
  ctx.fillStyle = "#334155";
  ctx.fillText("SPECIAL EXAMINATION COMMISSION — LAGOS CHAMBER 04", 256, 74);

  // Thin dividing line
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(40, 88);
  ctx.lineTo(472, 88);
  ctx.stroke();

  // Document metadata table
  ctx.textAlign = "left";
  ctx.font = "bold 11px monospace";
  ctx.fillStyle = "#475569";
  ctx.fillText("FILE REF: LG-EXAM-2026-OM-13", 44, 110);
  ctx.fillText("PROTOCOL: DECREE 44-B MANDATE", 44, 126);
  ctx.fillText("SECURITY CLEARANCE: LEVEL 4 ONLY", 44, 142);

  ctx.textAlign = "right";
  ctx.fillText("STATUS: ACTIVE EXAMINATION", 468, 110);
  ctx.fillText("SESSION: 08:00 - VERDICT", 468, 126);

  // Formal question block
  ctx.textAlign = "left";
  ctx.font = "bold 14px Georgia, serif";
  ctx.fillStyle = "#0f172a";
  ctx.fillText("MANDATORY DIRECTIVE / QUESTION 01:", 44, 180);

  ctx.font = "12px Georgia, serif";
  ctx.fillStyle = "#1e293b";
  const lines = [
    "You have been brought before the Lagos Examination Commission under",
    "the provisions of the Special Tribunal. All previous declarations and records",
    "have been sealed into the Central Monolith.",
    "",
    "The Examination requires exactly one truthful submission before sunrise.",
    "Do not formulate an answer to an existing accusation.",
    "",
    "DIRECTIVE:",
    '"Formulate the ONE question worth failing for."',
    "",
    "All other statements shall be construed as contempt and treated as an",
    "automatic forfeiture of immunity under Federal Decree 44-B.",
  ];

  let textY = 210;
  for (const line of lines) {
    if (line === "DIRECTIVE:" || line.includes("worth failing for")) {
      ctx.font = "bold 13px Georgia, serif";
      ctx.fillStyle = "#7f1d1d";
    } else {
      ctx.font = "12px Georgia, serif";
      ctx.fillStyle = "#1e293b";
    }
    ctx.fillText(line, 44, textY);
    textY += 20;
  }

  // Candidate submission area (simulated handwriting / blank lines)
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1;
  for (let l = 0; l < 8; l++) {
    const ly = 480 + l * 24;
    ctx.beginPath();
    ctx.moveTo(44, ly);
    ctx.lineTo(468, ly);
    ctx.stroke();
  }

  // Official red wax seal & signature
  ctx.fillStyle = "#991b1b";
  ctx.beginPath();
  ctx.arc(410, 630, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#7f1d1d";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 10px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SEALED", 410, 626);
  ctx.fillText("DECREE 44", 410, 640);

  // Signature line
  ctx.textAlign = "left";
  ctx.font = "11px sans-serif";
  ctx.fillStyle = "#64748b";
  ctx.fillText("CANDIDATE SIGNATURE: _______________________", 44, 660);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeSecurityScreenTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext("2d");

  // Deep dark CRT terminal background
  ctx.fillStyle = "#071118";
  ctx.fillRect(0, 0, 512, 384);

  // Monitor scanlines
  for (let y = 0; y < 384; y += 3) {
    ctx.fillStyle = "rgba(0, 240, 255, 0.03)";
    ctx.fillRect(0, y, 512, 1);
  }

  // Header banner
  ctx.fillStyle = "#0b2533";
  ctx.fillRect(8, 8, 496, 36);

  ctx.textAlign = "left";
  ctx.font = "bold 14px monospace";
  ctx.fillStyle = "#22d3ee";
  ctx.fillText("LAGOS CHAMBER 04 // INTERNAL TELEMETRY", 18, 32);

  ctx.textAlign = "right";
  ctx.fillStyle = "#ef4444";
  ctx.fillText("● REC  [LIVE]  03:44:12", 494, 32);

  // 4 surveillance / telemetry bays
  const bays = [
    { label: "BAY A: CANDIDATES 01-04", status: "HR: 84 BPM — NORMAL", col: "#10b981", x: 14, y: 56, w: 236, h: 140 },
    { label: "BAY B: CANDIDATES 05-08", status: "HR: 112 BPM — ELEVATED", col: "#f59e0b", x: 262, y: 56, w: 236, h: 140 },
    { label: "MONOLITH INTERFACE", status: "CORE FREQ: 432 Hz", col: "#06b6d4", x: 14, y: 206, w: 236, h: 140 },
    { label: "DEFENDANT 13", status: "NEURAL COGNITION: ACTIVE", col: "#38bdf8", x: 262, y: 206, w: 236, h: 140 },
  ];

  for (const b of bays) {
    ctx.strokeStyle = "#0e3a4e";
    ctx.lineWidth = 1.5;
    ctx.fillStyle = "#081620";
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeRect(b.x, b.y, b.w, b.h);

    ctx.textAlign = "left";
    ctx.font = "bold 11px monospace";
    ctx.fillStyle = "#94a3b8";
    ctx.fillText(b.label, b.x + 8, b.y + 18);

    ctx.font = "bold 10px monospace";
    ctx.fillStyle = b.col;
    ctx.fillText(b.status, b.x + 8, b.y + 36);

    // Oscilloscope wave lines
    ctx.strokeStyle = b.col;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < b.w - 16; i += 4) {
      const wx = b.x + 8 + i;
      const wy = b.y + 80 + Math.sin(i * 0.15 + (b.label.length)) * (15 + Math.sin(i * 0.3) * 8);
      if (i === 0) ctx.moveTo(wx, wy);
      else ctx.lineTo(wx, wy);
    }
    ctx.stroke();

    // Data readouts
    ctx.font = "9px monospace";
    ctx.fillStyle = "#64748b";
    ctx.fillText("SPECTRAL: 98.4% | FLUX: 0.22", b.x + 8, b.y + 124);
  }

  // Footer status bar
  ctx.fillStyle = "#081d27";
  ctx.fillRect(8, 354, 496, 22);
  ctx.textAlign = "center";
  ctx.font = "bold 11px monospace";
  ctx.fillStyle = "#38bdf8";
  ctx.fillText("SYSTEM RESTRICTED — COMMAND CONSOLE READY", 256, 370);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeHazardStripesTexture() {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");

  ctx.fillStyle = "#eab308";
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = "#18181b";
  const stripeW = 32;
  for (let x = -256; x < 512; x += stripeW * 2) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + stripeW, 0);
    ctx.lineTo(x + stripeW - 256, 256);
    ctx.lineTo(x - 256, 256);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 1);
  return tex;
}

function makeCabinetPlaqueTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext("2d");

  // Deep brushed bronze base
  ctx.fillStyle = "#1e1810";
  ctx.fillRect(0, 0, 512, 256);

  ctx.strokeStyle = "#d4af37";
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 232);
  ctx.strokeStyle = "#8c6e28";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(18, 18, 476, 220);

  ctx.textAlign = "center";
  ctx.font = "bold 16px monospace";
  ctx.fillStyle = "#d4af37";
  ctx.fillText("FEDERAL EVIDENCE ARCHIVE", 256, 50);

  ctx.font = "900 28px 'Arial Black', sans-serif";
  ctx.fillStyle = "#fef08a";
  ctx.fillText("VAULT — 07", 256, 92);

  ctx.font = "12px monospace";
  ctx.fillStyle = "#e2e8f0";
  ctx.fillText("RESTRICTED DECREE 44-B CONFISCATIONS", 256, 128);
  ctx.fillText("AUTHORIZED ACCESS: CHIEF EXAMINER ONLY", 256, 148);

  ctx.font = "bold 11px monospace";
  ctx.fillStyle = "#ef4444";
  ctx.fillText("⚠ TAMPER DETECTION SYSTEM ARMED ⚠", 256, 188);

  // Corner rivets
  ctx.fillStyle = "#eab308";
  for (const [rx, ry] of [[28, 28], [484, 28], [28, 228], [484, 228]]) {
    ctx.beginPath();
    ctx.arc(rx, ry, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ----------------------------------------------------------------------------
// 1. EXECUTIVE EXAMINATION DESK
// ----------------------------------------------------------------------------
export function createExecutiveDesk(options = {}) {
  const desk = new THREE.Group();
  desk.name = "executive_desk";

  // Shared Materials
  const woodTex = makeDeskWoodTexture();
  const topMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    color: 0x181e2b,
    roughness: 0.45,
    metalness: 0.15,
  });

  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: PALETTE.brushedBrass,
    roughness: 0.28,
    metalness: 0.88,
  });

  const steelLegMat = new THREE.MeshStandardMaterial({
    color: PALETTE.titanium,
    roughness: 0.35,
    metalness: 0.8,
  });

  const modestyMat = new THREE.MeshStandardMaterial({
    color: 0x111622,
    roughness: 0.65,
    metalness: 0.2,
  });

  // A. Desktop Slab with beveled profile (1.64m wide, 0.06m thick, 0.84m deep)
  const topMesh = new THREE.Mesh(new THREE.BoxGeometry(1.64, 0.06, 0.84), topMat);
  topMesh.position.y = 0.87;
  topMesh.castShadow = true;
  topMesh.receiveShadow = true;
  desk.add(topMesh);

  // B. Brushed Gold Perimeter Inlay Frame
  const inlayFront = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.015, 0.02), goldTrimMat);
  inlayFront.position.set(0, 0.895, 0.41);
  desk.add(inlayFront);

  const inlayBack = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.015, 0.02), goldTrimMat);
  inlayBack.position.set(0, 0.895, -0.41);
  desk.add(inlayBack);

  const inlayLeft = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.015, 0.84), goldTrimMat);
  inlayLeft.position.set(-0.815, 0.895, 0);
  desk.add(inlayLeft);

  const inlayRight = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.015, 0.84), goldTrimMat);
  inlayRight.position.set(0.815, 0.895, 0);
  desk.add(inlayRight);

  // C. Sub-frame structural apron beneath desk
  const apron = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.04, 0.76), steelLegMat);
  apron.position.y = 0.82;
  desk.add(apron);

  // D. Architectural Slatted Modesty Panel (front/outer side)
  const modesty = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.48, 0.03), modestyMat);
  modesty.position.set(0, 0.58, -0.36);
  modesty.castShadow = true;
  desk.add(modesty);

  // Vertical architectural slats on modesty panel
  for (let s = -0.66; s <= 0.66; s += 0.12) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.44, 0.012), steelLegMat);
    slat.position.set(s, 0.58, -0.38);
    desk.add(slat);
  }

  // Institutional brass medallion in center of modesty panel
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.015, 24), goldTrimMat);
  seal.rotation.x = Math.PI / 2;
  seal.position.set(0, 0.58, -0.385);
  desk.add(seal);

  // E. 4 Modernist Angled Legs with Brushed Gold Glides
  const legPositions = [
    [-0.72, -0.34],
    [0.72, -0.34],
    [-0.72, 0.34],
    [0.72, 0.34],
  ];

  for (const [lx, lz] of legPositions) {
    const legGroup = new THREE.Group();
    legGroup.position.set(lx, 0, lz);

    // Main stanchion leg
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.82, 0.05), steelLegMat);
    leg.position.y = 0.42;
    leg.castShadow = true;
    legGroup.add(leg);

    // Brass leveling glide/foot
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.03, 16), goldTrimMat);
    foot.position.y = 0.015;
    legGroup.add(foot);

    // Top mounting bracket
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.02, 0.08), steelLegMat);
    bracket.position.y = 0.82;
    legGroup.add(bracket);

    desk.add(legGroup);
  }

  // F. Recessed Brass Cable Grommet (rear corner)
  const grommet = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.01, 16), goldTrimMat);
  grommet.position.set(0.65, 0.905, -0.3);
  desk.add(grommet);

  return desk;
}

// ----------------------------------------------------------------------------
// 2. CANDIDATE NAMEPLATE (Precision Brass Wedge Plinth)
// ----------------------------------------------------------------------------
export function createCandidateNameplate(spec) {
  const plateGroup = new THREE.Group();
  plateGroup.name = `nameplate_${spec.id || "desk"}`;

  const goldMat = new THREE.MeshStandardMaterial({
    color: PALETTE.brushedBrass,
    roughness: 0.22,
    metalness: 0.88,
  });

  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x0f141f,
    roughness: 0.5,
    metalness: 0.6,
  });

  // Base plinth (weighted foundation)
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.02, 0.12), baseMat);
  base.position.y = 0.01;
  base.castShadow = true;
  plateGroup.add(base);

  // Angled wedge bracket (solid brass)
  const wedgeShape = new THREE.Shape();
  wedgeShape.moveTo(-0.05, 0);
  wedgeShape.lineTo(0.05, 0);
  wedgeShape.lineTo(0.03, 0.07);
  wedgeShape.lineTo(-0.03, 0.07);
  wedgeShape.closePath();

  const extrudeSettings = { depth: 0.46, bevelEnabled: false };
  const wedgeGeo = new THREE.ExtrudeGeometry(wedgeShape, extrudeSettings);
  const wedge = new THREE.Mesh(wedgeGeo, goldMat);
  wedge.rotation.y = Math.PI / 2;
  wedge.position.set(0.23, 0.02, 0);
  plateGroup.add(wedge);

  // Printed plaque face with crisp candidate typography
  const plaqueTex = makeNameplateTexture(spec);
  const plaqueMat = new THREE.MeshStandardMaterial({
    map: plaqueTex,
    roughness: 0.35,
    metalness: 0.3,
    emissive: 0x221a08,
    emissiveMap: plaqueTex,
    emissiveIntensity: 0.15,
  });

  const plaqueFace = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.075), plaqueMat);
  // Angled 30 degrees backward for readability
  plaqueFace.rotation.x = -Math.PI / 6;
  plaqueFace.position.set(0, 0.055, 0.038);
  plateGroup.add(plaqueFace);

  return plateGroup;
}

// ----------------------------------------------------------------------------
// 3. OFFICIAL EXAMINATION PAPER & DOSSIER PROP
// ----------------------------------------------------------------------------
export function createExaminationPaperProp(isPlayer = false, spec = null) {
  const dossierGroup = new THREE.Group();
  dossierGroup.name = isPlayer ? "player_exam_paper" : "candidate_dossier";

  // A. Executive Leatherette Portfolio / Folder
  const folderMat = new THREE.MeshStandardMaterial({
    color: 0x141b29,
    roughness: 0.55,
    metalness: 0.15,
  });
  const folder = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.016, 0.42), folderMat);
  folder.castShadow = true;
  folder.receiveShadow = true;
  dossierGroup.add(folder);

  // Brass corner protectors on folder
  const cornerMat = new THREE.MeshStandardMaterial({
    color: PALETTE.brushedBrass,
    roughness: 0.25,
    metalness: 0.85,
  });
  const corners = [
    [-0.27, -0.2],
    [0.27, -0.2],
    [-0.27, 0.2],
    [0.27, 0.2],
  ];
  for (const [cx, cz] of corners) {
    const cMesh = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.018, 0.03), cornerMat);
    cMesh.position.set(cx, 0.001, cz);
    dossierGroup.add(cMesh);
  }

  // B. Official Crisp Examination Parchment Sheet
  const paperTex = makeExamPaperTexture(isPlayer);
  const paperMat = new THREE.MeshStandardMaterial({
    map: paperTex,
    roughness: 0.88,
    metalness: 0.02,
  });

  const paperSheet = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.008, 0.36), paperMat);
  paperSheet.position.set(0.015, 0.012, 0.01);
  paperSheet.rotation.y = -0.04; // Slight realistic desk angle
  dossierGroup.add(paperSheet);

  // C. Crimson Lacquer Wax Seal with Gold Flakes
  const sealMat = new THREE.MeshStandardMaterial({
    color: 0x991b1b,
    roughness: 0.35,
    metalness: 0.4,
  });
  const waxSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.012, 16), sealMat);
  waxSeal.position.set(0.18, 0.02, 0.12);
  dossierGroup.add(waxSeal);

  // D. Executive Ballpoint Pen resting beside the paper
  const penGroup = new THREE.Group();
  penGroup.position.set(-0.22, 0.015, 0.05);
  penGroup.rotation.y = 0.12;

  // Pen barrel (polished obsidian)
  const barrelMat = new THREE.MeshStandardMaterial({ color: 0x0a0d14, roughness: 0.2, metalness: 0.8 });
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.15, 12), barrelMat);
  barrel.rotation.z = Math.PI / 2;
  penGroup.add(barrel);

  // Gold tip & clip
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.005, 0.02, 12), cornerMat);
  tip.rotation.z = -Math.PI / 2;
  tip.position.x = 0.085;
  penGroup.add(tip);

  const clip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.003, 0.003), cornerMat);
  clip.position.set(-0.04, 0.006, 0);
  penGroup.add(clip);

  dossierGroup.add(penGroup);

  return dossierGroup;
}

// ----------------------------------------------------------------------------
// 4. SECURITY TERMINAL CONSOLE
// ----------------------------------------------------------------------------
export function createSecurityTerminal() {
  const terminal = new THREE.Group();
  terminal.name = "security_terminal_console";

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0x121722,
    roughness: 0.4,
    metalness: 0.65,
  });

  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x0c0f16,
    roughness: 0.3,
    metalness: 0.8,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: PALETTE.brushedBrass,
    roughness: 0.25,
    metalness: 0.85,
  });

  // Base Pedestal Column
  const basePedestal = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 0.75), chassisMat);
  basePedestal.position.y = 0.36;
  basePedestal.castShadow = true;
  basePedestal.receiveShadow = true;
  terminal.add(basePedestal);

  // Base Footing Glides
  const foot = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.82), bezelMat);
  foot.position.y = 0.03;
  terminal.add(foot);

  // Cooling louvers / vents on lower front
  for (let vy = 0.18; vy <= 0.45; vy += 0.05) {
    const louver = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.015, 0.02), bezelMat);
    louver.position.set(0, vy, 0.38);
    terminal.add(louver);
  }

  // Operator Console Deck (angled forward)
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.1, 0.45), chassisMat);
  deck.position.set(0, 0.76, 0.12);
  deck.rotation.x = 0.15;
  terminal.add(deck);

  // Recessed Backlit Mechanical Keyboard
  const kbMat = new THREE.MeshStandardMaterial({
    color: 0x080b12,
    roughness: 0.6,
    metalness: 0.3,
    emissive: 0x031824,
    emissiveIntensity: 0.4,
  });
  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.02, 0.18), kbMat);
  keyboard.position.set(-0.12, 0.81, 0.14);
  keyboard.rotation.x = 0.15;
  terminal.add(keyboard);

  // Biometric Fingerprint Scanner (glowing cyan glass plate)
  const scannerMat = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.8,
    roughness: 0.1,
  });
  const scanner = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.01, 0.1), scannerMat);
  scanner.position.set(0.32, 0.82, 0.12);
  scanner.rotation.x = 0.15;
  terminal.add(scanner);

  // Keycard / Smart Card authentication slot with green indicator
  const cardSlot = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.01, 0.04), bezelMat);
  cardSlot.position.set(0.32, 0.82, 0.22);
  terminal.add(cardSlot);

  const cardLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.01, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x10b981 })
  );
  cardLed.position.set(0.4, 0.83, 0.22);
  terminal.add(cardLed);

  // Main Surveillance Monitor Display on Heavy Articulated Neck
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.25, 12), bezelMat);
  neck.position.set(0, 0.88, -0.15);
  terminal.add(neck);

  const screenBezel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.64, 0.08), bezelMat);
  screenBezel.position.set(0, 1.28, -0.1);
  screenBezel.rotation.x = -0.12;
  screenBezel.castShadow = true;
  terminal.add(screenBezel);

  // Gold corner brackets on display
  for (const [bx, by] of [[-0.46, 0.29], [0.46, 0.29], [-0.46, -0.29], [0.46, -0.29]]) {
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.085), goldMat);
    b.position.set(bx, 1.28 + by, -0.1);
    b.rotation.x = -0.12;
    terminal.add(b);
  }

  // Active Surveillance CRT Display Screen
  const screenTex = makeSecurityScreenTexture();
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTex,
    emissive: 0x163442,
    emissiveMap: screenTex,
    emissiveIntensity: 0.85,
    roughness: 0.2,
    metalness: 0.1,
  });

  const screenDisplay = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.56), screenMat);
  screenDisplay.position.set(0, 1.28, -0.058);
  screenDisplay.rotation.x = -0.12;
  terminal.add(screenDisplay);

  // Top Light Bar / Status Beacon
  const beacon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.02, 0.02, 0.2, 12),
    new THREE.MeshStandardMaterial({ color: 0xeab308, emissive: 0xeab308, emissiveIntensity: 0.9 })
  );
  beacon.rotation.z = Math.PI / 2;
  beacon.position.set(0, 1.63, -0.14);
  terminal.add(beacon);

  return terminal;
}

// ----------------------------------------------------------------------------
// 5. HEAVY EVIDENCE CABINET (VAULT LOCKER)
// ----------------------------------------------------------------------------
export function createEvidenceCabinet() {
  const cabinet = new THREE.Group();
  cabinet.name = "evidence_vault_cabinet";

  const vaultSteel = new THREE.MeshStandardMaterial({
    color: 0x1a202c,
    roughness: 0.45,
    metalness: 0.7,
  });

  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0x8c6e28,
    roughness: 0.3,
    metalness: 0.8,
  });

  const darkTrimMat = new THREE.MeshStandardMaterial({
    color: 0x0f131a,
    roughness: 0.5,
    metalness: 0.7,
  });

  // Main Reinforced Chassis (1.05m wide, 1.25m tall, 0.8m deep)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.25, 0.8), vaultSteel);
  chassis.position.y = 0.625;
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  cabinet.add(chassis);

  // Base Plinth
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.08, 0.86), darkTrimMat);
  base.position.y = 0.04;
  cabinet.add(base);

  // Top Structural Cap
  const cap = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.06, 0.86), darkTrimMat);
  cap.position.y = 1.28;
  cabinet.add(cap);

  // Dual Heavy Vault Doors with Central Recessed Seam
  const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.12, 0.04), vaultSteel);
  leftDoor.position.set(-0.25, 0.64, 0.41);
  cabinet.add(leftDoor);

  const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.12, 0.04), vaultSteel);
  rightDoor.position.set(0.25, 0.64, 0.41);
  cabinet.add(rightDoor);

  // Heavy External Industrial Hinges (left & right sides)
  for (const hy of [0.28, 0.64, 1.02]) {
    // Left hinges
    const hL = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 12), bronzeMat);
    hL.position.set(-0.51, hy, 0.41);
    cabinet.add(hL);

    // Right hinges
    const hR = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 12), bronzeMat);
    hR.position.set(0.51, hy, 0.41);
    cabinet.add(hR);
  }

  // Heavy Vault Rotary Latch Wheel
  const latchWheel = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.02, 12, 24), bronzeMat);
  latchWheel.position.set(0.12, 0.65, 0.45);
  cabinet.add(latchWheel);

  const latchHub = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 16), bronzeMat);
  latchHub.rotation.x = Math.PI / 2;
  latchHub.position.set(0.12, 0.65, 0.44);
  cabinet.add(latchHub);

  // Digital Keypad Lock Console
  const keypadHousing = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.04), darkTrimMat);
  keypadHousing.position.set(-0.16, 0.72, 0.44);
  cabinet.add(keypadHousing);

  // LCD status code display: "[ LOCKED ]"
  const lcdMat = new THREE.MeshBasicMaterial({ color: 0x991b1b });
  const lcd = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.05), lcdMat);
  lcd.position.set(-0.16, 0.81, 0.465);
  cabinet.add(lcd);

  // Red & Green Status LEDs
  const redLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.01, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xef4444 })
  );
  redLed.position.set(-0.21, 0.81, 0.47);
  cabinet.add(redLed);

  const grnLed = new THREE.Mesh(
    new THREE.SphereGeometry(0.01, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0x052e16 })
  );
  grnLed.position.set(-0.11, 0.81, 0.47);
  cabinet.add(grnLed);

  // Keypad push buttons (grid)
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      const btn = new THREE.Mesh(
        new THREE.BoxGeometry(0.025, 0.025, 0.01),
        new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.3 })
      );
      btn.position.set(-0.19 + c * 0.03, 0.75 - r * 0.035, 0.465);
      cabinet.add(btn);
    }
  }

  // Engraved Heavy Brass Tamper Plaque on upper door
  const plaqueTex = makeCabinetPlaqueTexture();
  const plaqueMat = new THREE.MeshStandardMaterial({
    map: plaqueTex,
    roughness: 0.3,
    metalness: 0.6,
  });
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.19), plaqueMat);
  plaque.position.set(0, 1.05, 0.435);
  cabinet.add(plaque);

  return cabinet;
}

// ----------------------------------------------------------------------------
// 6. EMERGENCY OVERRIDE PANEL
// ----------------------------------------------------------------------------
export function createEmergencyOverridePanel() {
  const panel = new THREE.Group();
  panel.name = "emergency_override_panel";

  const boxMat = new THREE.MeshStandardMaterial({
    color: 0x161b24,
    roughness: 0.5,
    metalness: 0.6,
  });

  const hazardTex = makeHazardStripesTexture();
  const hazardMat = new THREE.MeshStandardMaterial({
    map: hazardTex,
    roughness: 0.4,
    metalness: 0.2,
  });

  const redMat = new THREE.MeshStandardMaterial({
    color: 0xb91c1c,
    roughness: 0.3,
    metalness: 0.5,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: PALETTE.brushedBrass,
    roughness: 0.25,
    metalness: 0.85,
  });

  // Wall-mounted Junction Box (0.9m wide, 1.4m tall, 0.32m deep)
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.32), boxMat);
  chassis.castShadow = true;
  chassis.receiveShadow = true;
  panel.add(chassis);

  // Outer Hazard Perimeter Border Frame (Yellow/Black diagonal warning stripes)
  const hazardBorder = new THREE.Mesh(new THREE.BoxGeometry(0.94, 1.44, 0.02), hazardMat);
  hazardBorder.position.z = 0.165;
  panel.add(hazardBorder);

  // Recessed Interior Equipment Well
  const well = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 1.24, 0.12),
    new THREE.MeshStandardMaterial({ color: 0x0a0e16, roughness: 0.7 })
  );
  well.position.z = 0.12;
  panel.add(well);

  // Emergency Master Rotary Cutoff Switch (Large Red Dial)
  const rotaryBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.06, 24), boxMat);
  rotaryBase.rotation.x = Math.PI / 2;
  rotaryBase.position.set(0, 0.24, 0.2);
  panel.add(rotaryBase);

  const rotaryHandle = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.06, 0.08), redMat);
  rotaryHandle.rotation.z = Math.PI / 4;
  rotaryHandle.position.set(0, 0.24, 0.24);
  panel.add(rotaryHandle);

  // Heavy Industrial Knife Breakers (Dual Brass Bars with insulated handles)
  for (const bx of [-0.18, 0.18]) {
    const breakerBase = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.32, 0.04), boxMat);
    breakerBase.position.set(bx, -0.22, 0.18);
    panel.add(breakerBase);

    // Knife blade (brass)
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.24, 0.04), goldMat);
    blade.position.set(bx, -0.2, 0.22);
    panel.add(blade);

    // Phenolic insulated handle
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.08, 12), redMat);
    handle.position.set(bx, -0.06, 0.25);
    panel.add(handle);
  }

  // Warning Label Plate
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.14),
    new THREE.MeshBasicMaterial({ color: 0xeab308 })
  );
  label.position.set(0, 0.5, 0.19);
  panel.add(label);

  // Hinged Polycarbonate Safety Glass Shield (Transparent tinted cover)
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x88bbdd,
    transparent: true,
    opacity: 0.35,
    roughness: 0.1,
    transmission: 0.7,
    thickness: 0.02,
  });
  const glassCover = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.26, 0.02), glassMat);
  glassCover.position.z = 0.26;
  panel.add(glassCover);

  // Safety glass brass frame latch
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.08, 0.04), goldMat);
  latch.position.set(0.38, 0, 0.26);
  panel.add(latch);

  // Industrial conduit pipe running down to floor
  const conduit = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 1.2, 16),
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.35, metalness: 0.85 })
  );
  conduit.position.set(0.2, -1.1, 0.05);
  panel.add(conduit);

  return panel;
}

// ----------------------------------------------------------------------------
// 7. EXECUTIVE WATER DISPENSER
// ----------------------------------------------------------------------------
export function createWaterDispenser() {
  const dispenser = new THREE.Group();
  dispenser.name = "water_dispenser_tower";

  const steelMat = new THREE.MeshStandardMaterial({
    color: 0xcccccc,
    roughness: 0.25,
    metalness: 0.88,
  });

  const navyBodyMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.5,
    metalness: 0.3,
  });

  const blackPlinthMat = new THREE.MeshStandardMaterial({
    color: 0x090d14,
    roughness: 0.6,
  });

  // Base Pedestal Plinth
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.52), blackPlinthMat);
  plinth.position.y = 0.04;
  dispenser.add(plinth);

  // Main Cooler Cabinet Body (0.48m x 1.05m x 0.48m)
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.05, 0.48), navyBodyMat);
  body.position.y = 0.6;
  body.castShadow = true;
  body.receiveShadow = true;
  dispenser.add(body);

  // Brushed Stainless Steel Front Fascia Panel
  const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.02, 0.02), steelMat);
  fascia.position.set(0, 0.6, 0.245);
  dispenser.add(fascia);

  // Recessed Dispensing Alcove / Niche
  const alcove = new THREE.Mesh(
    new THREE.BoxGeometry(0.36, 0.38, 0.2),
    new THREE.MeshStandardMaterial({ color: 0x111622, roughness: 0.5 })
  );
  alcove.position.set(0, 0.76, 0.16);
  dispenser.add(alcove);

  // Stainless Steel Perforated Drip Tray
  const dripTray = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.02, 0.18), steelMat);
  dripTray.position.set(0, 0.58, 0.17);
  dispenser.add(dripTray);

  // Twin Dispensing Push Levers (Cold: Cyan, Ambient: Silver)
  const coldLever = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.08, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x06b6d4, roughness: 0.2 })
  );
  coldLever.position.set(-0.07, 0.88, 0.15);
  dispenser.add(coldLever);

  const ambLever = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.08, 0.06),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2 })
  );
  ambLever.position.set(0.07, 0.88, 0.15);
  dispenser.add(ambLever);

  // Inverted 5-Gallon Water Carboy Jug
  const jugGroup = new THREE.Group();
  jugGroup.position.set(0, 1.25, 0);

  // Blue polycarbonate transparent water jug
  const jugMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.65,
    roughness: 0.12,
    transmission: 0.78,
    thickness: 0.04,
    ior: 1.33,
  });

  const jugMain = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.38, 24), jugMat);
  jugMain.castShadow = true;
  jugGroup.add(jugMain);

  // Molded structural reinforcing ribs around jug
  for (const ry of [-0.08, 0.04]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.182, 0.008, 12, 24), jugMat);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = ry;
    jugGroup.add(rib);
  }

  // Tapered neck seated in the cooler collar
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.18, 0.08, 24), jugMat);
  neck.position.y = -0.22;
  jugGroup.add(neck);

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 24), steelMat);
  collar.position.y = -0.25;
  jugGroup.add(collar);

  // Water level inside jug
  const waterMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.17, 0.17, 0.32, 16),
    new THREE.MeshStandardMaterial({ color: 0x0284c7, transparent: true, opacity: 0.5 })
  );
  waterMesh.position.y = -0.02;
  jugGroup.add(waterMesh);

  dispenser.add(jugGroup);

  // Side-mounted Clear Acrylic Cup Dispenser Column
  const cupTubeMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.4,
    roughness: 0.1,
  });
  const cupTube = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.45, 16), cupTubeMat);
  cupTube.position.set(0.28, 0.85, 0.05);
  dispenser.add(cupTube);

  // Stack of white conical cups inside tube
  const cups = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.038, 0.35, 16),
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.8 })
  );
  cups.position.set(0.28, 0.82, 0.05);
  dispenser.add(cups);

  return dispenser;
}

// ----------------------------------------------------------------------------
// 8. OBSERVATION WINDOW ARCHITECTURAL REFINEMENT
// ----------------------------------------------------------------------------
export function createObservationWindowAssembly(roomD = 24) {
  const windowGroup = new THREE.Group();
  windowGroup.name = "observation_window_assembly";

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x111622,
    roughness: 0.5,
    metalness: 0.7,
  });

  const goldRevealMat = new THREE.MeshStandardMaterial({
    color: PALETTE.brushedBrass,
    roughness: 0.28,
    metalness: 0.88,
  });

  const acousticGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0a1420,
    transparent: true,
    opacity: 0.72,
    roughness: 0.12,
    metalness: 0.85,
    reflectivity: 0.9,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  });

  const sillMat = new THREE.MeshStandardMaterial({
    color: 0x0a0d14,
    roughness: 0.6,
    metalness: 0.4,
  });

  const windowW = 10.4;
  const windowH = 3.2;
  const depthZ = roomD / 2 - 0.2;

  // A. Deep Acoustic Bulkhead Outer Surround Frame
  const topBulkhead = new THREE.Mesh(new THREE.BoxGeometry(windowW + 0.6, 0.35, 0.4), frameMat);
  topBulkhead.position.set(0, 4.6 + windowH / 2 + 0.15, depthZ);
  windowGroup.add(topBulkhead);

  const bottomSill = new THREE.Mesh(new THREE.BoxGeometry(windowW + 0.6, 0.3, 0.45), sillMat);
  bottomSill.position.set(0, 4.6 - windowH / 2 - 0.15, depthZ);
  windowGroup.add(bottomSill);

  const leftPylon = new THREE.Mesh(new THREE.BoxGeometry(0.35, windowH + 0.6, 0.4), frameMat);
  leftPylon.position.set(-windowW / 2 - 0.15, 4.6, depthZ);
  windowGroup.add(leftPylon);

  const rightPylon = new THREE.Mesh(new THREE.BoxGeometry(0.35, windowH + 0.6, 0.4), frameMat);
  rightPylon.position.set(windowW / 2 + 0.15, 4.6, depthZ);
  windowGroup.add(rightPylon);

  // B. Gold Reveal Bezel lining the inside aperture
  const goldTop = new THREE.Mesh(new THREE.BoxGeometry(windowW, 0.04, 0.3), goldRevealMat);
  goldTop.position.set(0, 4.6 + windowH / 2 - 0.02, depthZ + 0.02);
  windowGroup.add(goldTop);

  const goldBottom = new THREE.Mesh(new THREE.BoxGeometry(windowW, 0.04, 0.3), goldRevealMat);
  goldBottom.position.set(0, 4.6 - windowH / 2 + 0.02, depthZ + 0.02);
  windowGroup.add(goldBottom);

  // C. Vertical Acoustic Mullions (dividing into 3 distinct observation bays)
  const mullionPositions = [-windowW / 6, windowW / 6];
  for (const mx of mullionPositions) {
    const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.12, windowH, 0.25), frameMat);
    mullion.position.set(mx, 4.6, depthZ);
    windowGroup.add(mullion);

    const goldMullionTrim = new THREE.Mesh(new THREE.BoxGeometry(0.03, windowH, 0.27), goldRevealMat);
    goldMullionTrim.position.set(mx, 4.6, depthZ + 0.01);
    windowGroup.add(goldMullionTrim);
  }

  // D. Tinted One-Way Observation Glass
  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(windowW, windowH), acousticGlassMat);
  glassPane.position.set(0, 4.6, depthZ);
  windowGroup.add(glassPane);

  // E. Interior Booth Subtle Rim Illumination (Warm backlight on watchers)
  const boothGlow = new THREE.PointLight(0xe8c872, 0.8, 12, 1.8);
  boothGlow.position.set(0, 5.8, roomD / 2 + 1.2);
  windowGroup.add(boothGlow);

  return windowGroup;
}

// ----------------------------------------------------------------------------
// 9. CENTRAL MONOLITH ARCHITECTURAL BASE & LIGHTING TROUGH
// ----------------------------------------------------------------------------
export function createMonolithBaseDetails() {
  const monolithBase = new THREE.Group();
  monolithBase.name = "monolith_architectural_base";

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x090c12,
    roughness: 0.85,
    metalness: 0.15,
  });

  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: PALETTE.brushedBrass,
    roughness: 0.22,
    metalness: 0.9,
  });

  // Step 1: Lower Wide Tiered Plinth (2.2m x 0.12m x 1.1m)
  const lowerPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1.1), obsidianMat);
  lowerPlinth.position.set(0, 0.06, -11);
  lowerPlinth.castShadow = true;
  lowerPlinth.receiveShadow = true;
  monolithBase.add(lowerPlinth);

  // Step 2: Upper Plinth with Gold Reveal Channel (1.9m x 0.12m x 0.95m)
  const upperPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.12, 0.95), obsidianMat);
  upperPlinth.position.set(0, 0.18, -11);
  upperPlinth.castShadow = true;
  monolithBase.add(upperPlinth);

  // Brushed Gold Inlay Trim around upper plinth
  const trimFront = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.02, 0.04), goldTrimMat);
  trimFront.position.set(0, 0.24, -10.52);
  monolithBase.add(trimFront);

  const trimBack = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.02, 0.04), goldTrimMat);
  trimBack.position.set(0, 0.24, -11.48);
  monolithBase.add(trimBack);

  // Recessed Floor Uplight Reflector Trough (directly in front of Monolith)
  const trough = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 0.03, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x181a20, roughness: 0.3 })
  );
  trough.position.set(0, 0.25, -10.42);
  monolithBase.add(trough);

  // Linear Gold Uplight Glow Reflector Bar
  const glowBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.3, 0.015, 0.06),
    new THREE.MeshStandardMaterial({
      color: 0xe8c872,
      emissive: 0xd4af37,
      emissiveIntensity: 0.9,
      roughness: 0.2,
    })
  );
  glowBar.position.set(0, 0.26, -10.42);
  monolithBase.add(glowBar);

  // Warm uplight washing the engraved obsidian slab
  const uplight = new THREE.PointLight(0xe8c872, 1.4, 4.5, 1.5);
  uplight.position.set(0, 0.45, -10.35);
  monolithBase.add(uplight);

  return monolithBase;
}