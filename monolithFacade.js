import * as THREE from "three";

// Central Monolith facade — SOLID MATTE OBSIDIAN correction (plan.md).
// Visual-only addition: does not alter the monolith geometry, position, scale,
// interaction or collision. The parent monolith mesh remains the raycast target.
//
// QA FIX (round 3): the remote S3 image fetch is REMOVED entirely. It produced
// CORS / [ASSET_FAIL] console errors, and the user directive forbids importing
// new images. The face is now a fully procedural canvas: deep matte obsidian
// stone grain, restrained royal-gold engraved inscription, subtle gold border
// inlay — no bright blue screen, no neon, no portal glow, no large emissive
// rectangle.
const INSCRIPTION_LINES = [
  "WHAT IS THE ONE",
  "QUESTION WORTH",
  "FAILING FOR?",
];

function makeObsidianTexture() {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 1024;
  const ctx = c.getContext("2d");

  // Deep matte obsidian base with a very subtle vertical tonal shift.
  const grad = ctx.createLinearGradient(0, 0, 0, 1024);
  grad.addColorStop(0, "#0d121c");
  grad.addColorStop(0.5, "#080b10");
  grad.addColorStop(1, "#0a0e15");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 1024);

  // Fine stone grain / micro-relief noise (dark, non-emissive).
  for (let i = 0; i < 2600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 1024;
    const a = 0.02 + Math.random() * 0.05;
    ctx.fillStyle =
      Math.random() > 0.5 ? `rgba(255,255,255,${a * 0.5})` : `rgba(0,0,0,${a})`;
    ctx.fillRect(x, y, 1 + Math.random() * 2, 1 + Math.random() * 2);
  }

  // Faint broad mottling so the slab reads as quarried stone, not a screen.
  for (let i = 0; i < 14; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 1024;
    const r = 60 + Math.random() * 140;
    const m = ctx.createRadialGradient(x, y, 1, x, y, r);
    m.addColorStop(0, "rgba(140,160,200,0.025)");
    m.addColorStop(1, "rgba(140,160,200,0)");
    ctx.fillStyle = m;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Restrained royal-gold border inlay (thin, architectural — no glow).
  ctx.strokeStyle = "rgba(212,175,55,0.55)";
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 22, 468, 980);
  ctx.strokeStyle = "rgba(212,175,55,0.22)";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(34, 34, 444, 956);

  // Small gold corner accents.
  ctx.strokeStyle = "rgba(212,175,55,0.5)";
  ctx.lineWidth = 3;
  for (const [cx, cy, sx, sy] of [
    [46, 46, 1, 1],
    [466, 46, -1, 1],
    [46, 978, 1, -1],
    [466, 978, -1, -1],
  ]) {
    ctx.beginPath();
    ctx.moveTo(cx + sx * 34, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + sy * 34);
    ctx.stroke();
  }

  // Engraved gold inscription — subtle, chiseled look (dark shadow under a
  // dim gold face so it reads as lettering cut INTO stone, not a display).
  ctx.textAlign = "center";
  ctx.font = "bold 44px Georgia, 'Times New Roman', serif";
  const startY = 430;
  const lineH = 62;
  INSCRIPTION_LINES.forEach((line, i) => {
    const y = startY + i * lineH;
    // engraved shadow (below/right)
    ctx.fillStyle = "rgba(0,0,0,0.85)";
    ctx.fillText(line, 256 + 2, y + 3);
    // restrained gold lettering
    ctx.fillStyle = "rgba(196,162,58,0.82)";
    ctx.fillText(line, 256, y);
    // faint top highlight for chiseled relief
    ctx.fillStyle = "rgba(232,205,120,0.18)";
    ctx.fillText(line, 256, y - 1);
  });

  // Thin gold rule beneath the inscription.
  ctx.strokeStyle = "rgba(212,175,55,0.4)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(156, startY + 3 * lineH + 26);
  ctx.lineTo(356, startY + 3 * lineH + 26);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function applyMonolithFacade(monolith) {
  const texture = makeObsidianTexture();
  const mat = new THREE.MeshStandardMaterial({
    map: texture,
    // Physical matte stone: high roughness, negligible metalness. The tiny
    // warm emissive only keeps the engraved gold legible in the dim chamber —
    // it is NOT a screen glow (intensity capped far below any "display" look).
    emissive: new THREE.Color(0x2a1f0a),
    emissiveMap: texture,
    emissiveIntensity: 0.05,
    roughness: 0.9,
    metalness: 0.1,
  });
  // Sized/positioned to sit in front of the monolith housing (local z 0.36),
  // leaving the gold bezel and conduits from monolith-upgrade.js visible as an
  // architectural frame.
  const facade = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 2.44), mat);
  facade.position.set(0, 0.1, 0.36);
  // Visual-only: never intercept the monolith's [E]/click raycast — the parent
  // monolith mesh remains the interaction + collision target exactly as before.
  facade.raycast = () => {};
  monolith.add(facade);
  return facade;
}
