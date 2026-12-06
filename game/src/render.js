// render.js — semua gambar dilukis prosedural di canvas 2D: dinding kayu,
// jendela badai, laut, kapal, meja, lampu, camar, dan Mira. Tidak ada aset
// luar; tiap bentuk digambar dari gradien dan path di bawah ini.

import { CANVAS_W, CANVAS_H, FLOOR_Y, PALETTE, HOTSPOTS } from './config.js';
import { ITEM_NAMES } from './world.js';
import { wrapDialogue } from './dialogue.js';

// Hujan deterministik: posisi tetes dari seed tetap, bukan Math.random.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(20261206);
const RAIN = Array.from({ length: 90 }, () => ({
  x: rand() * CANVAS_W, y: rand() * 350, len: 10 + rand() * 18, sp: 320 + rand() * 220,
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawWall(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 560);
  g.addColorStop(0, PALETTE.wall);
  g.addColorStop(1, PALETTE.wallDark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, 560);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 70; y < 560; y += 70) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(760, y); ctx.stroke();
  }
  // Lantai kayu
  const f = ctx.createLinearGradient(0, 460, 0, 560);
  f.addColorStop(0, PALETTE.floorLight);
  f.addColorStop(1, PALETTE.floor);
  ctx.fillStyle = f;
  ctx.fillRect(0, 460, CANVAS_W, 100);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let x = 0; x < CANVAS_W; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, 460); ctx.lineTo(x - 20, 560); ctx.stroke();
  }
}

function drawWindow(ctx, world, t) {
  const x = 790, y = 70, w = 440, h = 350;
  // Langit badai
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#232c44');
  sky.addColorStop(0.6, '#31405e');
  sky.addColorStop(1, '#1a2436');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);
  // Petir samar
  ctx.strokeStyle = 'rgba(255,240,180,0.75)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 90, y + 8); ctx.lineTo(x + 70, y + 55); ctx.lineTo(x + 95, y + 55); ctx.lineTo(x + 60, y + 110);
  ctx.stroke();
  // Laut
  const sea = ctx.createLinearGradient(0, y + 210, 0, y + h);
  sea.addColorStop(0, PALETTE.sea);
  sea.addColorStop(1, PALETTE.seaDark);
  ctx.fillStyle = sea;
  ctx.fillRect(x, y + 210, w, h - 210);
  ctx.strokeStyle = 'rgba(200,230,255,0.25)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const wy = y + 235 + i * 28;
    ctx.beginPath();
    for (let wx = x; wx <= x + w; wx += 20) ctx.lineTo(wx, wy + Math.sin(wx * 0.05 + t * 2 + i) * 4);
    ctx.stroke();
  }
  // Karang
  ctx.fillStyle = '#0a121c';
  ctx.beginPath();
  ctx.moveTo(x + 300, y + h); ctx.lineTo(x + 330, y + 260); ctx.lineTo(x + 365, y + 300); ctx.lineTo(x + 400, y + h);
  ctx.closePath(); ctx.fill();
  // Kapal — menjauh dan berbelok saat lampu menyala
  const shipX = world.won ? x + 130 : x + 235;
  const bob = Math.sin(t * 1.4) * 3;
  ctx.save();
  ctx.translate(shipX, y + 255 + bob);
  if (world.won) ctx.rotate(-0.18);
  ctx.fillStyle = '#0d1622';
  ctx.beginPath(); ctx.moveTo(-55, 0); ctx.lineTo(55, 0); ctx.lineTo(38, 22); ctx.lineTo(-40, 22); ctx.closePath(); ctx.fill();
  ctx.fillRect(-4, -58, 5, 58);
  ctx.fillStyle = '#e8dcc0';
  ctx.beginPath(); ctx.moveTo(2, -56); ctx.lineTo(2, -12); ctx.lineTo(42, -12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(0, -62, 4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Hujan di luar jendela
  ctx.strokeStyle = 'rgba(180,210,240,0.4)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  for (const d of RAIN) {
    const ry = (d.y + t * d.sp) % 350;
    ctx.moveTo(x + (d.x % w), y + ry);
    ctx.lineTo(x + (d.x % w) - 6, y + ry + d.len);
  }
  ctx.stroke();
  // Bingkai jendela + ambang
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 14;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x - 18, y + h, w + 36, 22);
  // Sorot lampu keluar jendela saat menyala
  if (world.lampLit) {
    const beam = ctx.createLinearGradient(x, y + 120, x + w, y + 120);
    beam.addColorStop(0, 'rgba(255,215,106,0.55)');
    beam.addColorStop(1, 'rgba(255,215,106,0.05)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 90); ctx.lineTo(x + w, y + 40); ctx.lineTo(x + w, y + 200); ctx.lineTo(x + 40, y + 150);
    ctx.closePath(); ctx.fill();
  }
}

function drawTable(ctx, world) {
  // Meja kayu
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(120, 440, 460, 22);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(140, 462, 18, 98);
  ctx.fillRect(542, 462, 18, 98);
  // Laci
  ctx.fillStyle = world.drawerOpen ? '#3a2412' : PALETTE.woodDark;
  ctx.fillRect(150, 462, 220, 78);
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.strokeRect(150, 462, 220, 78);
  if (!world.drawerOpen) {
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath(); ctx.arc(260, 501, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2b1a08';
    ctx.beginPath(); ctx.arc(260, 501, 3, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#120a04';
    ctx.fillRect(158, 470, 204, 62);
  }
}

function drawLamp(ctx, world, t) {
  const cx = 260;
  // Alas + badan kuningan
  ctx.fillStyle = PALETTE.brassDark;
  ctx.beginPath(); ctx.ellipse(cx, 442, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath();
  ctx.moveTo(cx - 34, 442); ctx.quadraticCurveTo(cx - 46, 380, cx - 18, 356);
  ctx.lineTo(cx + 18, 356); ctx.quadraticCurveTo(cx + 46, 380, cx + 34, 442);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.brassDark;
  ctx.fillRect(cx - 26, 340, 52, 16);
  // Kaca lampu
  ctx.fillStyle = world.lampLit ? 'rgba(255,215,106,0.95)' : 'rgba(160,190,210,0.35)';
  ctx.beginPath();
  ctx.moveTo(cx - 20, 340); ctx.lineTo(cx - 12, 292); ctx.lineTo(cx + 12, 292); ctx.lineTo(cx + 20, 340);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = PALETTE.brassDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  // Tutup + gagang
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.moveTo(cx - 16, 292); ctx.lineTo(cx, 272); ctx.lineTo(cx + 16, 292); ctx.closePath(); ctx.fill();
  // Api + cahaya
  if (world.lampLit) {
    const flick = Math.sin(t * 9) * 3;
    const glow = ctx.createRadialGradient(cx, 315, 4, cx, 315, 190);
    glow.addColorStop(0, 'rgba(255,215,106,0.5)');
    glow.addColorStop(1, 'rgba(255,215,106,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(cx, 315, 190, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffedb0';
    ctx.beginPath();
    ctx.moveTo(cx, 296 + flick); ctx.quadraticCurveTo(cx + 9, 312, cx, 328);
    ctx.quadraticCurveTo(cx - 9, 312, cx, 296 + flick);
    ctx.fill();
  }
}

function drawLogbook(ctx) {
  ctx.save();
  ctx.translate(455, 420);
  ctx.rotate(-0.06);
  ctx.fillStyle = '#7a2e2e';
  roundRect(ctx, 0, 0, 110, 42, 4); ctx.fill();
  ctx.fillStyle = '#f3e9d2';
  ctx.fillRect(8, 5, 94, 32);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(14, 13 + i * 9); ctx.lineTo(96, 13 + i * 9); ctx.stroke();
  }
  ctx.restore();
}

function drawBasket(ctx) {
  ctx.fillStyle = '#8a6a3a';
  ctx.beginPath();
  ctx.moveTo(60, 500); ctx.lineTo(170, 500); ctx.lineTo(160, 552); ctx.lineTo(70, 552);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5d4028';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(64 + i * 2, 512 + i * 10); ctx.lineTo(166 - i * 2, 512 + i * 10); ctx.stroke();
  }
  ctx.fillStyle = '#9fb4c8';
  ctx.beginPath(); ctx.ellipse(112, 496, 26, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(136, 496); ctx.lineTo(152, 488); ctx.lineTo(152, 504); ctx.closePath(); ctx.fill();
}

function drawGull(ctx, world, t) {
  const x = 905, y = 448;
  const hop = world.gaveFish ? Math.sin(t * 2) * 2 : 0;
  ctx.save();
  ctx.translate(x, y + hop);
  // Satu kaki (Kapten Biskuit si camar berkaki satu)
  ctx.strokeStyle = '#e07840';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 14); ctx.stroke();
  // Badan putih
  ctx.fillStyle = '#f4f1e8';
  ctx.beginPath(); ctx.ellipse(0, -22, 34, 24, -0.15, 0, Math.PI * 2); ctx.fill();
  // Sayap abu-abu
  ctx.fillStyle = '#b9bec8';
  ctx.beginPath(); ctx.ellipse(-6, -24, 26, 13, -0.3, 0, Math.PI * 2); ctx.fill();
  // Kepala + paruh
  ctx.fillStyle = '#f4f1e8';
  ctx.beginPath(); ctx.arc(26, -46, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e07840';
  ctx.beginPath(); ctx.moveTo(38, -50); ctx.lineTo(56, -44); ctx.lineTo(38, -40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath(); ctx.arc(30, -50, 3, 0, Math.PI * 2); ctx.fill();
  // Topi kapten mungil
  ctx.fillStyle = '#1f3a5f';
  ctx.beginPath(); ctx.ellipse(26, -58, 17, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(14, -70, 24, 12);
  ctx.restore();
  // Kunci jatuh di lantai
  if (world.keyDropped && !world.hasKey) {
    ctx.save();
    ctx.translate(915, 520);
    ctx.rotate(0.4);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-8, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, 0); ctx.moveTo(20, 0); ctx.lineTo(20, 8); ctx.moveTo(26, 0); ctx.lineTo(26, 8); ctx.stroke();
    ctx.restore();
    ctx.fillStyle = 'rgba(255,215,106,0.5)';
    ctx.beginPath(); ctx.arc(915, 520, 22 + Math.sin(t * 3) * 4, 0, Math.PI * 2); ctx.fill();
  }
}

function drawMira(ctx, world, t) {
  const x = world.miraX;
  const bob = world.walking ? Math.abs(Math.sin(t * 10)) * 5 : Math.sin(t * 2) * 1.5;
  const legSwing = world.walking ? Math.sin(t * 10) * 10 : 0;
  ctx.save();
  ctx.translate(x, FLOOR_Y - bob);
  ctx.scale(world.miraFacing, 1);
  // Kaki
  ctx.strokeStyle = '#2e1d12';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(-6, -58); ctx.lineTo(-6 + legSwing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -58); ctx.lineTo(6 - legSwing, 0); ctx.stroke();
  // Jubah merah gelap khas penjaga
  ctx.fillStyle = '#7a1f2b';
  ctx.beginPath();
  ctx.moveTo(-14, -128); ctx.quadraticCurveTo(-26, -70, -20, -56);
  ctx.lineTo(20, -56); ctx.quadraticCurveTo(26, -70, 14, -128);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(-20, -62, 40, 4);
  // Lengan
  ctx.strokeStyle = '#7a1f2b';
  ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(10, -118); ctx.lineTo(26, -88); ctx.stroke();
  // Kepala + rambut
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath(); ctx.arc(0, -142, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b1a12';
  ctx.beginPath(); ctx.arc(0, -146, 15, Math.PI, 0); ctx.fill();
  ctx.fillRect(-15, -146, 6, 26);
  ctx.fillRect(9, -146, 6, 26);
  // Syal kuning
  ctx.fillStyle = '#d8a419';
  ctx.fillRect(-13, -130, 26, 7);
  ctx.restore();
}

function drawItemIcon(ctx, item, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 64;
  ctx.scale(s, s);
  if (item === 'fish') {
    ctx.fillStyle = '#9fb4c8';
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(32, -10); ctx.lineTo(32, 10); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(-14, -3, 2.5, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'logbook') {
    ctx.fillStyle = '#7a2e2e';
    roundRect(ctx, -20, -14, 40, 28, 3); ctx.fill();
    ctx.fillStyle = '#f3e9d2';
    ctx.fillRect(-14, -10, 28, 20);
    ctx.strokeStyle = '#8a7a5a';
    ctx.beginPath(); ctx.moveTo(-10, -3); ctx.lineTo(10, -3); ctx.moveTo(-10, 4); ctx.lineTo(10, 4); ctx.stroke();
  } else if (item === 'key') {
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-10, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(24, 0); ctx.moveTo(18, 0); ctx.lineTo(18, 8); ctx.moveTo(24, 0); ctx.lineTo(24, 8); ctx.stroke();
  } else if (item === 'matches') {
    ctx.fillStyle = '#3a5f8a';
    roundRect(ctx, -18, -12, 36, 24, 3); ctx.fill();
    ctx.strokeStyle = '#d8c9a0';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(6, 12); ctx.moveTo(8, -12); ctx.lineTo(14, 12); ctx.stroke();
    ctx.fillStyle = '#e07840';
    ctx.beginPath(); ctx.arc(0, -14, 3, 0, Math.PI * 2); ctx.fill();
  } else if (item === 'oil') {
    ctx.fillStyle = '#5a6a72';
    roundRect(ctx, -16, -10, 32, 26, 4); ctx.fill();
    ctx.fillStyle = '#3a4a52';
    ctx.fillRect(-6, -20, 12, 12);
    ctx.strokeStyle = '#3a4a52';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(14, -14); ctx.quadraticCurveTo(28, -18, 24, 2); ctx.stroke();
  }
  ctx.restore();
}

export function render(ctx, world, t, hoverId) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  drawWall(ctx);
  drawWindow(ctx, world, t);
  drawTable(ctx, world);
  drawLamp(ctx, world, t);
  drawLogbook(ctx);
  drawBasket(ctx);
  drawGull(ctx, world, t);
  drawMira(ctx, world, t);

  // Sorot hotspot yang di-hover + labelnya ("cursor that says what answers back")
  if (hoverId && HOTSPOTS[hoverId]) {
    const h = HOTSPOTS[hoverId];
    ctx.strokeStyle = 'rgba(255,215,106,0.9)';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    roundRect(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.font = 'bold 20px Georgia, serif';
    const tw = ctx.measureText(h.label).width;
    ctx.fillStyle = 'rgba(23,16,8,0.9)';
    roundRect(ctx, h.x + h.w / 2 - tw / 2 - 10, h.y - 38, tw + 20, 30, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.textAlign = 'center';
    ctx.fillText(h.label, h.x + h.w / 2, h.y - 16);
  }

  // Panel dialog
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 560, CANVAS_W, 80);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 560); ctx.lineTo(CANVAS_W, 560); ctx.stroke();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '21px Georgia, serif';
  ctx.textAlign = 'left';
  const lines = wrapDialogue(world.dialogue, 92);
  lines.forEach((line, i) => ctx.fillText(line, 28, 592 + i * 24));

  // Inventory strip — selalu terlihat, minimal 2 objek
  ctx.fillStyle = '#241708';
  ctx.fillRect(0, 640, CANVAS_W, 80);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.beginPath(); ctx.moveTo(0, 640); ctx.lineTo(CANVAS_W, 640); ctx.stroke();
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText('TAS MIRA', 28, 690);
  world.inventory.forEach((item, i) => {
    const sx = 170 + i * 168;
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    roundRect(ctx, sx, 652, 156, 56, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(201,162,39,0.6)';
    ctx.lineWidth = 1.5;
    roundRect(ctx, sx, 652, 156, 56, 8); ctx.stroke();
    drawItemIcon(ctx, item, sx + 30, 680, 44);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = '15px Georgia, serif';
    ctx.fillText(ITEM_NAMES[item] || item, sx + 56, 686);
  });
  ctx.fillStyle = PALETTE.inkDim;
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(world.won ? 'Kapal selamat — lampu menyala!' : 'Klik hotspot untuk berjalan & memakai.', CANVAS_W - 28, 690);
  ctx.textAlign = 'left';

  // Judul di awal permainan
  if (world.showTitle) {
    const g = ctx.createLinearGradient(0, 0, 0, 150);
    g.addColorStop(0, 'rgba(10,8,6,0.85)');
    g.addColorStop(1, 'rgba(10,8,6,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, CANVAS_W, 150);
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('The Lighthouse Keeper\u2019s Last Night', CANVAS_W / 2, 62);
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'italic 21px Georgia, serif';
    ctx.fillText('Malam badai. Lampu padam. Satu kapal menuju karang — klik untuk bermain.', CANVAS_W / 2, 98);
    ctx.textAlign = 'left';
  }

  // Badge tamat
  if (world.won) {
    ctx.fillStyle = 'rgba(23,16,8,0.92)';
    roundRect(ctx, CANVAS_W / 2 - 190, 16, 380, 52, 10); ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 2;
    roundRect(ctx, CANVAS_W / 2 - 190, 16, 380, 52, 10); ctx.stroke();
    ctx.fillStyle = PALETTE.lampGlow;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('\u2605 TAMAT — Kapal Selamat \u2605', CANVAS_W / 2, 50);
    ctx.textAlign = 'left';
  }
}
