// scenes.js — every background is painted by hand on the canvas: no image files, no network.
// One function per scene, plus small shared painters (sky, sea, rain, lighthouse, vignette).
// A `time` value (seconds since the scene opened) drives flame flicker, rain and the beam sweep.

import { CANVAS_W, CANVAS_H, TITLE_ZH, TITLE_EN, LIGHTHOUSE_NAME, SHIP_NAME, KEEPER_NAME } from './config.js';
import { seededScatter } from './random.js';

const W = CANVAS_W;
const H = CANVAS_H;

function skyGradient(ctx, top, mid, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(0.55, mid);
  g.addColorStop(1, bottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function stars(ctx, seed, count = 90) {
  const pts = seededScatter(seed, count, 0, 0, W, 300);
  for (const p of pts) {
    ctx.globalAlpha = p.a * 0.8;
    ctx.fillStyle = '#e8f0ff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function moon(ctx, x, y, r = 34) {
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 2.2);
  g.addColorStop(0, 'rgba(255,244,214,0.85)');
  g.addColorStop(0.25, 'rgba(255,244,214,0.25)');
  g.addColorStop(1, 'rgba(255,244,214,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 2.5, y - r * 2.5, r * 5, r * 5);
  ctx.fillStyle = '#fff3cf';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(210,190,150,0.5)';
  ctx.beginPath();
  ctx.arc(x - 10, y - 6, 7, 0, Math.PI * 2);
  ctx.arc(x + 8, y + 10, 5, 0, Math.PI * 2);
  ctx.fill();
}

function sea(ctx, y, base, crest, time, seed) {
  const g = ctx.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, base);
  g.addColorStop(1, '#0a1526');
  ctx.fillStyle = g;
  ctx.fillRect(0, y, W, H - y);
  // Rolling wave lines, drifting with time.
  ctx.strokeStyle = crest;
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const wy = y + 26 + row * 34;
    ctx.globalAlpha = 0.55 - row * 0.1;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const yy = wy + Math.sin((x + time * (30 + row * 12) + seed * 7) / 90) * 5;
      if (x === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function rain(ctx, time, seed, count = 110, area = null) {
  const [x0, y0, x1, y1] = area || [0, 0, W, H];
  const rnd = seededScatter(seed, count, x0, y0, x1, y1);
  ctx.strokeStyle = 'rgba(180,200,235,0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (const d of rnd) {
    const fall = (time * 520 + d.y * 3) % (y1 - y0);
    const x = d.x + fall * 0.12;
    const y = y0 + fall;
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 16);
  }
  ctx.stroke();
}

function clouds(ctx, time, seed, y = 60) {
  const rnd = seededScatter(seed, 7, -100, y, W + 100, y + 130);
  ctx.fillStyle = 'rgba(16,22,48,0.85)';
  for (const c of rnd) {
    const cx = ((c.x + time * 9) % (W + 240)) - 120;
    ctx.beginPath();
    ctx.ellipse(cx, c.y, 130, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 70, c.y + 8, 100, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - 80, c.y + 10, 90, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

// The lighthouse tower itself, drawn at (x, baseY) with height h; striped red/white by day,
// a dark silhouette with a lit gallery lamp at night.
function lighthouse(ctx, x, baseY, h, lit, time) {
  const topW = 54;
  const botW = 96;
  const topY = baseY - h;
  // Tower body: tapered, striped.
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - botW / 2, baseY);
  ctx.lineTo(x - topW / 2, topY + 46);
  ctx.lineTo(x + topW / 2, topY + 46);
  ctx.lineTo(x + botW / 2, baseY);
  ctx.closePath();
  ctx.clip();
  const bands = ['#e8e0d0', '#b3402e', '#e8e0d0', '#b3402e', '#e8e0d0'];
  const bandH = (h - 46) / bands.length;
  for (let i = 0; i < bands.length; i++) {
    ctx.fillStyle = bands[i];
    ctx.fillRect(x - botW, topY + 46 + i * bandH, botW * 2, bandH + 1);
  }
  // Night shading on the tower's left side.
  const shade = ctx.createLinearGradient(x - botW / 2, 0, x + botW / 2, 0);
  shade.addColorStop(0, 'rgba(10,16,40,0.55)');
  shade.addColorStop(0.5, 'rgba(10,16,40,0)');
  shade.addColorStop(1, 'rgba(10,16,40,0.25)');
  ctx.fillStyle = shade;
  ctx.fillRect(x - botW, topY, botW * 2, h);
  ctx.restore();
  // Gallery + lamp room.
  ctx.fillStyle = '#2c241c';
  ctx.fillRect(x - 44, topY + 18, 88, 10);
  ctx.fillStyle = '#1a1a22';
  ctx.fillRect(x - 34, topY - 14, 68, 34);
  ctx.fillStyle = lit ? '#ffe9a8' : '#3a3f52';
  ctx.fillRect(x - 26, topY - 8, 52, 22);
  ctx.strokeStyle = '#1a1a22';
  ctx.lineWidth = 3;
  ctx.strokeRect(x - 26, topY - 8, 52, 22);
  ctx.beginPath();
  ctx.moveTo(x - 40, topY - 14);
  ctx.lineTo(x, topY - 40);
  ctx.lineTo(x + 40, topY - 14);
  ctx.closePath();
  ctx.fillStyle = '#b3402e';
  ctx.fill();
  if (lit) {
    const glow = ctx.createRadialGradient(x, topY + 4, 6, x, topY + 4, 150);
    glow.addColorStop(0, 'rgba(255,233,168,0.9)');
    glow.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 150, topY - 150, 300, 300);
    // Sweeping beam.
    const ang = -0.5 + Math.sin(time * 0.5) * 0.45;
    ctx.save();
    ctx.translate(x, topY + 4);
    ctx.rotate(ang);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.75)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(-560, -90);
    ctx.lineTo(-560, 90);
    ctx.lineTo(0, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

function vignette(ctx) {
  const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95);
  g.addColorStop(0, 'rgba(0,0,0,0)');
  g.addColorStop(1, 'rgba(0,0,0,0.38)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function woodenPlank(ctx, x, y, w, h, base, dark) {
  ctx.fillStyle = base;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x + 6, y + h * 0.35);
  ctx.lineTo(x + w - 6, y + h * 0.3);
  ctx.moveTo(x + 8, y + h * 0.7);
  ctx.lineTo(x + w - 8, y + h * 0.75);
  ctx.stroke();
}

// --- The title screen: dusk over the point, the keeper's silhouette on the cliff. ---
export function paintTitle(ctx, time, seed) {
  skyGradient(ctx, '#2b1e4e', '#7a3b5e', '#e0784a');
  stars(ctx, seed, 40);
  // Low sun sinking into the sea.
  const sunG = ctx.createRadialGradient(960, 470, 10, 960, 470, 220);
  sunG.addColorStop(0, 'rgba(255,190,110,0.95)');
  sunG.addColorStop(1, 'rgba(255,190,110,0)');
  ctx.fillStyle = sunG;
  ctx.fillRect(700, 240, 520, 460);
  ctx.fillStyle = '#ffd9a0';
  ctx.beginPath();
  ctx.arc(960, 470, 44, 0, Math.PI * 2);
  ctx.fill();
  sea(ctx, 500, '#3a2a55', 'rgba(255,190,120,0.5)', time, seed);
  // Sun glitter on the water.
  ctx.fillStyle = 'rgba(255,200,130,0.35)';
  for (let i = 0; i < 8; i++) {
    const y = 520 + i * 20;
    ctx.fillRect(900 - i * 14 + Math.sin(time + i) * 6, y, 120 + i * 28, 3);
  }
  // Cliff and lighthouse, keeper silhouette at the edge.
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 600);
  ctx.lineTo(220, 560);
  ctx.lineTo(420, 620);
  ctx.lineTo(560, 720);
  ctx.closePath();
  ctx.fill();
  lighthouse(ctx, 330, 600, 330, true, time);
  // The keeper, small against the tower, scarf fluttering.
  ctx.fillStyle = '#1a1426';
  ctx.beginPath();
  ctx.arc(505, 588, 10, 0, Math.PI * 2); // head
  ctx.fill();
  ctx.fillRect(496, 598, 18, 34); // coat
  ctx.beginPath();
  ctx.moveTo(514, 606);
  ctx.quadraticCurveTo(540 + Math.sin(time * 2) * 6, 600, 548, 612); // scarf
  ctx.lineTo(548, 618);
  ctx.quadraticCurveTo(528, 616, 514, 612);
  ctx.closePath();
  ctx.fill();
  // Gulls.
  ctx.strokeStyle = 'rgba(20,16,32,0.8)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const gx = 700 + i * 90 + Math.sin(time * 0.6 + i) * 12;
    const gy = 180 + i * 34;
    ctx.beginPath();
    ctx.moveTo(gx - 12, gy);
    ctx.quadraticCurveTo(gx - 4, gy - 7, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 7, gx + 12, gy);
    ctx.stroke();
  }
  // Title block.
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(20,14,30,0.45)';
  ctx.fillRect(0, 96, W, 132);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 64px Georgia, "Songti SC", "SimSun", serif';
  ctx.fillText(TITLE_ZH, W / 2, 158);
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '22px Georgia, serif';
  ctx.fillText(TITLE_EN, W / 2, 196);
  ctx.fillStyle = 'rgba(255,243,214,0.85)';
  ctx.font = '17px Georgia, "Songti SC", serif';
  ctx.fillText(`${LIGHTHOUSE_NAME} · 暴风雨夜 · 一盏灯，一艘船`, W / 2, 222 - 6);
  const pulse = 0.65 + Math.sin(time * 2.4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 24px Georgia, "Songti SC", serif';
  ctx.fillText('— 点击开始 —', W / 2, 668);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  vignette(ctx);
}

// --- The cottage: warm wood, a fire, the desk with the logbook, the cat. ---
export function paintCottage(ctx, time, seed, state) {
  // Walls and floor.
  skyGradient(ctx, '#8a5f38', '#7a5230', '#5a3a20');
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(0, 470, W, 250);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let y = 500; y < 720; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  // Window with the storm outside.
  ctx.fillStyle = '#2c241c';
  ctx.fillRect(88, 110, 260, 240);
  ctx.fillStyle = '#16233f';
  ctx.fillRect(102, 124, 232, 212);
  ctx.fillStyle = '#dfe8ff';
  ctx.beginPath();
  ctx.arc(286, 168, 20, 0, Math.PI * 2);
  ctx.fill();
  rain(ctx, time, seed + 5, 40, [102, 124, 334, 336]);
  ctx.strokeStyle = '#2c241c';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(218, 124);
  ctx.lineTo(218, 336);
  ctx.moveTo(102, 230);
  ctx.lineTo(334, 230);
  ctx.stroke();
  // Rain streaks on the glass.
  ctx.strokeStyle = 'rgba(200,220,255,0.35)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 6; i++) {
    const rx = 120 + i * 36 + Math.sin(time * 0.8 + i) * 3;
    ctx.beginPath();
    ctx.moveTo(rx, 150 + (i % 3) * 20);
    ctx.lineTo(rx - 3, 200 + (i % 3) * 20);
    ctx.stroke();
  }
  // Fireplace with a living flame.
  ctx.fillStyle = '#3a2a1c';
  ctx.fillRect(920, 240, 260, 230);
  ctx.fillStyle = '#140f0a';
  ctx.beginPath();
  ctx.moveTo(950, 470);
  ctx.lineTo(950, 350);
  ctx.quadraticCurveTo(1050, 300, 1150, 350);
  ctx.lineTo(1150, 470);
  ctx.closePath();
  ctx.fill();
  const flick = Math.sin(time * 9) * 6 + Math.sin(time * 13.7) * 4;
  const fireG = ctx.createRadialGradient(1050, 430, 8, 1050, 430, 130);
  fireG.addColorStop(0, 'rgba(255,170,60,0.85)');
  fireG.addColorStop(0.5, 'rgba(255,110,30,0.35)');
  fireG.addColorStop(1, 'rgba(255,110,30,0)');
  ctx.fillStyle = fireG;
  ctx.fillRect(920, 300, 260, 170);
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath();
  ctx.moveTo(1050, 468);
  ctx.quadraticCurveTo(1010 - flick, 420, 1032, 380 + flick * 0.4);
  ctx.quadraticCurveTo(1050, 350 + flick * 0.5, 1068, 380 + flick * 0.4);
  ctx.quadraticCurveTo(1090 + flick, 420, 1050, 468);
  ctx.fill();
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath();
  ctx.moveTo(1050, 468);
  ctx.quadraticCurveTo(1028, 430, 1040, 405);
  ctx.quadraticCurveTo(1050, 388, 1060, 405);
  ctx.quadraticCurveTo(1072, 430, 1050, 468);
  ctx.fill();
  // Logs.
  ctx.strokeStyle = '#4a2e18';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(1000, 462);
  ctx.lineTo(1100, 448);
  ctx.moveTo(1100, 462);
  ctx.lineTo(1000, 448);
  ctx.stroke();
  // Shelf with the oil can.
  woodenPlank(ctx, 420, 150, 300, 16, '#6b4423', '#4a2e18');
  if (!state.flags.gotOil) {
    ctx.fillStyle = '#8a5a2b';
    ctx.strokeStyle = '#5a3a1a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(520, 84, 64, 66, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6b4423';
    ctx.fillRect(540, 66, 24, 20);
    ctx.fillStyle = '#c9a227';
    ctx.beginPath();
    ctx.moveTo(564, 74);
    ctx.quadraticCurveTo(600, 70, 604, 92);
    ctx.lineTo(592, 96);
    ctx.quadraticCurveTo(588, 80, 564, 84);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 22px Georgia, serif';
    ctx.fillText('油', 552, 128);
  }
  // Hanging lamp.
  ctx.strokeStyle = '#2c241c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(660, 0);
  ctx.lineTo(660, 84);
  ctx.stroke();
  const lampGlow = ctx.createRadialGradient(660, 120, 4, 660, 120, 110);
  lampGlow.addColorStop(0, 'rgba(255,210,120,0.7)');
  lampGlow.addColorStop(1, 'rgba(255,210,120,0)');
  ctx.fillStyle = lampGlow;
  ctx.fillRect(550, 10, 220, 220);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.moveTo(640, 84);
  ctx.lineTo(680, 84);
  ctx.lineTo(672, 128);
  ctx.lineTo(648, 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.arc(660, 128, 12, 0, Math.PI * 2);
  ctx.fill();
  // Desk with logbook, matches and drawer.
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(400, 380, 420, 18);
  ctx.fillStyle = '#4a2e18';
  ctx.fillRect(410, 398, 16, 120);
  ctx.fillRect(794, 398, 16, 120);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(560, 398, 100, 90);
  ctx.strokeStyle = '#3a2412';
  ctx.lineWidth = 2;
  ctx.strokeRect(560, 398, 100, 90);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(610, 443, 7, 0, Math.PI * 2);
  ctx.fill();
  // Logbook, open.
  ctx.fillStyle = '#e8dcc8';
  ctx.save();
  ctx.translate(470, 330);
  ctx.rotate(-0.06);
  ctx.fillRect(0, 0, 110, 52);
  ctx.fillStyle = '#f5eeda';
  ctx.fillRect(55, 0, 55, 52);
  ctx.strokeStyle = '#9a8a6a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(8, 12 + i * 11);
    ctx.lineTo(48, 12 + i * 11);
    ctx.moveTo(63, 12 + i * 11);
    ctx.lineTo(103, 12 + i * 11);
    ctx.stroke();
  }
  ctx.restore();
  // Matches on the desk.
  if (!state.flags.gotMatches) {
    ctx.fillStyle = '#b3402e';
    ctx.fillRect(720, 356, 72, 26);
    ctx.fillStyle = '#e8dcc8';
    ctx.fillRect(720, 356, 72, 10);
    ctx.fillStyle = '#f5e6c8';
    for (let i = 0; i < 3; i++) ctx.fillRect(730 + i * 18, 370, 4, 8);
  }
  // Rug.
  ctx.fillStyle = '#7e2f26';
  ctx.beginPath();
  ctx.ellipse(640, 600, 260, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(640, 600, 220, 40, 0, 0, Math.PI * 2);
  ctx.stroke();
  // The cat, curled by the fire — it watches you.
  const catX = 880;
  const catY = 560;
  const breathe = Math.sin(time * 1.6) * 2;
  ctx.fillStyle = '#2e2a26';
  ctx.beginPath();
  ctx.ellipse(catX, catY, 52, 26 + breathe, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(catX + 44, catY - 16, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(catX + 30, catY - 30);
  ctx.lineTo(catX + 34, catY - 44);
  ctx.lineTo(catX + 42, catY - 30);
  ctx.closePath();
  ctx.moveTo(catX + 48, catY - 32);
  ctx.lineTo(catX + 54, catY - 45);
  ctx.lineTo(catX + 60, catY - 30);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.arc(catX + 50, catY - 18, 2.4, 0, Math.PI * 2);
  ctx.arc(catX + 38, catY - 18, 2.4, 0, Math.PI * 2);
  ctx.fill();
  // Tail, curled around.
  ctx.strokeStyle = '#2e2a26';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(catX - 48, catY + 8);
  ctx.quadraticCurveTo(catX - 78, catY + 18, catX - 60, catY - 6 + Math.sin(time * 1.2) * 4);
  ctx.stroke();
  // Door to the cliff, right side.
  ctx.fillStyle = '#4a2e18';
  ctx.fillRect(1180, 210, 100, 260);
  ctx.strokeStyle = '#2c1a0c';
  ctx.lineWidth = 4;
  ctx.strokeRect(1180, 210, 100, 260);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(1196, 340, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,243,214,0.9)';
  ctx.font = '15px Georgia, "Songti SC", serif';
  ctx.fillText('通往悬崖', 1192, 200);
  vignette(ctx);
}

// --- The cliff path: the tower in the storm, the locked door, the cloth on its hook. ---
export function paintCliff(ctx, time, seed, state) {
  skyGradient(ctx, '#0b1026', '#1b2a52', '#2c3a5e');
  stars(ctx, seed + 11, 60);
  moon(ctx, 1080, 110);
  clouds(ctx, time, seed + 3, 40);
  sea(ctx, 560, '#12263f', 'rgba(140,170,220,0.5)', time, seed);
  // Distant ship with a faint light, waiting out the storm — out on open water,
  // right of the tower, clear of the cliff line.
  const shipX = 1030 + Math.sin(time * 0.1) * 8;
  ctx.fillStyle = '#0a1220';
  ctx.fillRect(shipX, 542, 150, 14);
  ctx.fillRect(shipX + 60, 514, 10, 30);
  ctx.fillStyle = 'rgba(255,233,168,0.9)';
  ctx.fillRect(shipX + 58, 530, 5, 5);
  ctx.fillRect(shipX + 120, 532, 4, 4);
  // Rocky cliff.
  ctx.fillStyle = '#1c2438';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 560);
  ctx.lineTo(300, 520);
  ctx.lineTo(560, 580);
  ctx.lineTo(820, 540);
  ctx.lineTo(1080, 600);
  ctx.lineTo(1280, 560);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#28324a';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 640);
  ctx.lineTo(240, 610);
  ctx.lineTo(480, 660);
  ctx.lineTo(760, 620);
  ctx.lineTo(1040, 670);
  ctx.lineTo(1280, 640);
  ctx.lineTo(1280, 720);
  ctx.closePath();
  ctx.fill();
  // The lighthouse, unlit, looming over the path.
  lighthouse(ctx, 880, 600, 420, false, time);
  // Its base door.
  ctx.fillStyle = state.flags.doorUnlocked ? '#3a2a1a' : '#241a12';
  ctx.fillRect(838, 480, 84, 120);
  ctx.strokeStyle = '#120c06';
  ctx.lineWidth = 4;
  ctx.strokeRect(838, 480, 84, 120);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(904, 540, 6, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.doorUnlocked) {
    ctx.fillStyle = '#8a7a4a';
    ctx.fillRect(872, 520, 16, 22);
    ctx.beginPath();
    ctx.arc(880, 516, 10, Math.PI, 0);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#8a7a4a';
    ctx.stroke();
  }
  // Lens cloth hanging on a hook by the door.
  if (!state.flags.gotCloth) {
    ctx.strokeStyle = '#8a7a5a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(790, 470);
    ctx.lineTo(790, 486);
    ctx.stroke();
    ctx.fillStyle = '#dfe8f0';
    ctx.beginPath();
    ctx.moveTo(772, 486);
    ctx.lineTo(808, 486);
    ctx.lineTo(802, 540 + Math.sin(time * 1.4) * 3);
    ctx.lineTo(778, 540 + Math.sin(time * 1.4) * 3);
    ctx.closePath();
    ctx.fill();
  }
  // Stone path back to the cottage (bottom-left).
  ctx.fillStyle = '#3a4258';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.ellipse(120 + i * 52, 668 - (i % 2) * 12, 34, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(255,243,214,0.9)';
  ctx.font = '15px Georgia, "Songti SC", serif';
  ctx.fillText('回小屋', 96, 640);
  // A windswept lantern post.
  ctx.strokeStyle = '#14100c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(420, 600);
  ctx.lineTo(420, 440);
  ctx.lineTo(470, 440);
  ctx.stroke();
  const sway = Math.sin(time * 1.8) * 4;
  ctx.fillStyle = '#1a1a22';
  ctx.fillRect(458 + sway, 440, 26, 40);
  ctx.fillStyle = 'rgba(255,220,140,0.85)';
  ctx.fillRect(463 + sway, 448, 16, 24);
  const lg = ctx.createRadialGradient(471 + sway, 460, 4, 471 + sway, 460, 80);
  lg.addColorStop(0, 'rgba(255,220,140,0.5)');
  lg.addColorStop(1, 'rgba(255,220,140,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(391 + sway, 380, 160, 160);
  rain(ctx, time, seed + 21, 130);
  vignette(ctx);
}

// --- The lamp room: the great Fresnel lens, the brass lamp, the crank. ---
export function paintLamp(ctx, time, seed, state) {
  // Round room, brass and deep blue.
  skyGradient(ctx, '#1a2340', '#232c4a', '#141a30');
  // Windows showing the storm sea.
  for (const wx of [90, 990]) {
    ctx.fillStyle = '#0b1026';
    ctx.beginPath();
    ctx.arc(wx + 100, 260, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16233f';
    ctx.beginPath();
    ctx.arc(wx + 100, 260, 82, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2c241c';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(wx + 100, 260, 88, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(wx + 12, 260);
    ctx.lineTo(wx + 188, 260);
    ctx.moveTo(wx + 100, 172);
    ctx.lineTo(wx + 100, 348);
    ctx.stroke();
  }
  // The sea shows only through the round windows (clipped), never across the room.
  ctx.save();
  ctx.beginPath();
  ctx.arc(190, 260, 82, 0, Math.PI * 2);
  ctx.clip();
  sea(ctx, 300, '#12263f', 'rgba(140,170,220,0.4)', time, seed + 40);
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(1090, 260, 82, 0, Math.PI * 2);
  ctx.clip();
  sea(ctx, 300, '#12263f', 'rgba(140,170,220,0.4)', time, seed + 40);
  ctx.restore();
  // Ship light through the right window.
  ctx.fillStyle = 'rgba(255,233,168,0.9)';
  ctx.fillRect(1116, 300, 5, 5);
  // Floor.
  ctx.fillStyle = '#2c241c';
  ctx.fillRect(0, 560, W, 160);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let x = 0; x < W; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 560);
    ctx.lineTo(x - 30, 720);
    ctx.stroke();
  }
  // The great lens: concentric glass rings on a brass frame.
  const cx = 640;
  const cy = 330;
  ctx.fillStyle = '#3a2f1a';
  ctx.fillRect(cx - 150, 560, 300, 26);
  ctx.fillStyle = '#6b5a2a';
  ctx.fillRect(cx - 150, 552, 300, 10);
  const dirty = !state.flags.lensClean;
  for (let r = 150; r > 20; r -= 22) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = dirty ? `rgba(150,160,180,${0.16 + (150 - r) / 900})` : `rgba(190,215,245,${0.1 + (150 - r) / 1100})`;
    ctx.fill();
    ctx.strokeStyle = dirty ? 'rgba(120,128,140,0.5)' : 'rgba(220,235,255,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  if (dirty) {
    ctx.fillStyle = 'rgba(140,145,155,0.35)';
    ctx.beginPath();
    ctx.ellipse(cx - 40, cy - 60, 60, 26, -0.4, 0, Math.PI * 2);
    ctx.ellipse(cx + 50, cy + 40, 70, 30, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  // The lamp flame at the lens's heart.
  if (state.flags.lampLit) {
    const flick = Math.sin(time * 11) * 3 + Math.sin(time * 17) * 2;
    const glow = ctx.createRadialGradient(cx, cy, 6, cx, cy, 260);
    glow.addColorStop(0, 'rgba(255,220,130,0.9)');
    glow.addColorStop(0.4, 'rgba(255,180,80,0.35)');
    glow.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 260, cy - 260, 520, 520);
    ctx.fillStyle = '#ff9a3c';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 26);
    ctx.quadraticCurveTo(cx - 22 - flick, cy - 6, cx - 8, cy - 34 + flick * 0.4);
    ctx.quadraticCurveTo(cx, cy - 52 + flick * 0.5, cx + 8, cy - 34 + flick * 0.4);
    ctx.quadraticCurveTo(cx + 22 + flick, cy - 6, cx, cy + 26);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(cx, cy + 18);
    ctx.quadraticCurveTo(cx - 10, cy - 2, cx, cy - 26);
    ctx.quadraticCurveTo(cx + 10, cy - 2, cx, cy + 18);
    ctx.fill();
  } else {
    // Unlit wick.
    ctx.strokeStyle = '#1a1a1a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, cy + 26);
    ctx.lineTo(cx, cy + 2);
    ctx.stroke();
  }
  // Brass lamp base under the lens.
  ctx.fillStyle = '#8a6d2f';
  ctx.beginPath();
  ctx.moveTo(cx - 34, cy + 26);
  ctx.lineTo(cx + 34, cy + 26);
  ctx.lineTo(cx + 22, cy + 60);
  ctx.lineTo(cx - 22, cy + 60);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  ctx.fillRect(cx - 46, cy + 60, 92, 10);
  // Oil level in the lamp's glass reservoir.
  if (state.flags.oilFilled) {
    ctx.fillStyle = 'rgba(255,200,90,0.75)';
    ctx.fillRect(cx - 30, cy + 34, 60, 20);
  }
  // The crank wheel, right side.
  const crankX = 1060;
  const crankY = 480;
  const rot = state.flags.crankTurned ? time * 1.2 : 0;
  ctx.strokeStyle = '#8a6d2f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(crankX, crankY, 52, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.translate(crankX, crankY);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.moveTo(0, -52);
  ctx.lineTo(0, 52);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(crankX, crankY, 12, 0, Math.PI * 2);
  ctx.fill();
  // Stairs down, bottom-left.
  ctx.fillStyle = '#241c14';
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(60 + i * 14, 640 - i * 20, 130 - i * 14, 18);
  }
  ctx.fillStyle = 'rgba(255,243,214,0.9)';
  ctx.font = '15px Georgia, "Songti SC", serif';
  ctx.fillText('下楼', 90, 560);
  // Rotating beam once the lamp is lit and the crank turns.
  if (state.flags.lampLit && state.flags.crankTurned) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.4 + Math.sin(time * 0.7) * 0.5);
    const beam = ctx.createLinearGradient(0, 0, 560, 0);
    beam.addColorStop(0, 'rgba(255,233,168,0.8)');
    beam.addColorStop(1, 'rgba(255,233,168,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(560, -110);
    ctx.lineTo(560, 110);
    ctx.lineTo(0, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  vignette(ctx);
}

// --- The ending: dawn breaks, the ship passes safe. ---
export function paintEnding(ctx, time, seed, state) {
  skyGradient(ctx, '#3a2a5e', '#c65a6e', '#ffb46a');
  stars(ctx, seed, 24);
  // Dawn sun.
  const sunG = ctx.createRadialGradient(980, 420, 10, 980, 420, 260);
  sunG.addColorStop(0, 'rgba(255,210,130,0.95)');
  sunG.addColorStop(1, 'rgba(255,210,130,0)');
  ctx.fillStyle = sunG;
  ctx.fillRect(700, 150, 560, 540);
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(980, 430, 52, 0, Math.PI * 2);
  ctx.fill();
  sea(ctx, 480, '#5a3a5e', 'rgba(255,200,140,0.55)', time, seed);
  // The ship, safe, sounding its horn.
  const shipX = 560 + Math.sin(time * 0.3) * 10;
  ctx.fillStyle = '#241a33';
  ctx.fillRect(shipX, 452, 220, 26);
  ctx.fillRect(shipX + 40, 420, 60, 34);
  ctx.fillRect(shipX + 130, 428, 16, 26);
  ctx.fillStyle = '#ffe9a8';
  for (let i = 0; i < 4; i++) ctx.fillRect(shipX + 52 + i * 14, 432, 6, 6);
  // Gulls in the dawn.
  ctx.strokeStyle = 'rgba(40,26,50,0.85)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const gx = 240 + i * 110 + Math.sin(time * 0.7 + i) * 10;
    const gy = 170 + (i % 3) * 40;
    ctx.beginPath();
    ctx.moveTo(gx - 12, gy);
    ctx.quadraticCurveTo(gx - 4, gy - 7, gx, gy);
    ctx.quadraticCurveTo(gx + 4, gy - 7, gx + 12, gy);
    ctx.stroke();
  }
  // The lighthouse, lamp still warm, on the cliff.
  ctx.fillStyle = '#2c2140';
  ctx.beginPath();
  ctx.moveTo(0, 720);
  ctx.lineTo(0, 610);
  ctx.lineTo(240, 570);
  ctx.lineTo(420, 630);
  ctx.lineTo(560, 720);
  ctx.closePath();
  ctx.fill();
  lighthouse(ctx, 300, 610, 320, true, time);
  // The cat asleep by the cottage door (tiny, curled).
  ctx.fillStyle = '#241a33';
  ctx.beginPath();
  ctx.ellipse(470, 690, 30, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Ending card.
  ctx.fillStyle = 'rgba(20,14,34,0.55)';
  ctx.fillRect(0, 84, W, 150);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 44px Georgia, "Songti SC", serif';
  ctx.fillText('天亮了', W / 2, 140);
  ctx.fillStyle = '#ffd9a0';
  ctx.font = '20px Georgia, "Songti SC", serif';
  ctx.fillText('海燕号平安驶过礁石，汽笛长鸣，像在说一声谢谢。', W / 2, 178);
  ctx.fillStyle = 'rgba(255,243,214,0.9)';
  ctx.font = '17px Georgia, "Songti SC", serif';
  ctx.fillText(`守望者 ${KEEPER_NAME} · 用了 ${state.steps} 步 · 剩下 ${state.matches} 根火柴`, W / 2, 212);
  const pulse = 0.65 + Math.sin(time * 2.4) * 0.35;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 22px Georgia, "Songti SC", serif';
  ctx.fillText('— 点击再玩一次 —', W / 2, 660);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  vignette(ctx);
}
