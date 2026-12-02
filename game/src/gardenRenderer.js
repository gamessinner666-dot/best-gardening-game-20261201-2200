// Sunlit walled potager courtyard renderer: limestone gravel paths, glasshouse,
// copper rain barrel, 3/4 oblique raised cedar beds, high-contrast wet/dry/compost soil,
// lush botanical crop clusters, dappled olive shadows, twilight lanterns, and copper watering can.

import { CROP_BY_ID, getSeasonForDay, getWeatherForDay } from './cropsCatalog.js';
import { CANVAS_H, CANVAS_W } from './gardenState.js';
import { hasAdjacentLavender } from './growthEngine.js';
import { drawCopperWateringCan, drawCropPlant } from './botanicalSprites.js';

const INK = '#2A2118';

function lerpColor(hexA, hexB, t) {
  const c = Math.max(0, Math.min(1, t));
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  const r = Math.round(ar + (br - ar) * c);
  const g = Math.round(ag + (bg - ag) * c);
  const bl = Math.round(ab + (bb - ab) * c);
  return `rgb(${r},${g},${bl})`;
}

function drawCourtyardGround(ctx, state) {
  // Warm sunlit crushed-limestone courtyard floor
  const bgGrad = ctx.createLinearGradient(0, 56, 0, CANVAS_H - 80);
  bgGrad.addColorStop(0, '#EFE6D2');
  bgGrad.addColorStop(0.5, '#E8DEC8');
  bgGrad.addColorStop(1, '#DDD0B5');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 52, CANVAS_W, CANVAS_H - 52);

  // Subtle flagstone stepping pavers along the central courtyard walkways
  ctx.fillStyle = '#E1D5BC';
  ctx.strokeStyle = 'rgba(157, 140, 115, 0.42)';
  ctx.lineWidth = 1.2;
  const paverYs = [324, 502];
  for (const py of paverYs) {
    for (let px = 178; px < 1100; px += 76) {
      ctx.beginPath();
      ctx.roundRect(px, py, 54, 14, 5);
      ctx.fill();
      ctx.stroke();
    }
  }
  const paverXs = [386, 632, 878];
  for (const px of paverXs) {
    for (let py = 174; py < 660; py += 58) {
      ctx.beginPath();
      ctx.roundRect(px, py, 14, 38, 5);
      ctx.fill();
      ctx.stroke();
    }
  }

  // Subtle crushed-pebble texture
  ctx.fillStyle = '#D4C6AA';
  for (let i = 0; i < 160; i++) {
    const px = ((i * 197 + 43) % (CANVAS_W - 40)) + 20;
    const py = ((i * 131 + 89) % (CANVAS_H - 180)) + 110;
    ctx.beginPath();
    ctx.ellipse(px, py, 2.2 + (i % 3), 1.4 + (i % 2) * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Low limestone & terracotta courtyard garden wall along the top edge (y: 52..128)
  ctx.fillStyle = '#D9CBB5';
  ctx.fillRect(0, 52, CANVAS_W, 76);
  ctx.fillStyle = '#C4B399';
  ctx.fillRect(0, 118, CANVAS_W, 12);
  ctx.strokeStyle = '#9D8C73';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 130);
  ctx.lineTo(CANVAS_W, 130);
  ctx.stroke();

  // Dressed limestone block seams
  ctx.strokeStyle = 'rgba(122, 104, 82, 0.35)';
  ctx.lineWidth = 1.4;
  for (let x = 24; x < CANVAS_W; x += 96) {
    ctx.beginPath();
    ctx.moveTo(x, 60);
    ctx.lineTo(x, 118);
    ctx.stroke();
  }

  // Charming sunlit glasshouse bay window along upper-left wall
  ctx.save();
  ctx.fillStyle = 'rgba(215, 238, 240, 0.72)';
  ctx.strokeStyle = '#6E5A46';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(172, 62, 248, 54, [8, 8, 2, 2]);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#8C745B';
  ctx.lineWidth = 1.6;
  for (let gx = 214; gx < 410; gx += 42) {
    ctx.beginPath();
    ctx.moveTo(gx, 62);
    ctx.lineTo(gx, 116);
    ctx.stroke();
  }
  // Diagonal glass reflection
  ctx.fillStyle = 'rgba(255, 252, 235, 0.45)';
  ctx.beginPath();
  ctx.moveTo(196, 114);
  ctx.lineTo(222, 64);
  ctx.lineTo(240, 64);
  ctx.lineTo(214, 114);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Terracotta corner urns with olive/rosemary sprigs
  const urns = [
    { x: 118, y: 122 },
    { x: 1166, y: 122 },
    { x: 1166, y: 668 },
  ];
  for (const u of urns) {
    ctx.save();
    ctx.translate(u.x, u.y);
    ctx.fillStyle = 'rgba(30,20,12,0.22)';
    ctx.beginPath();
    ctx.ellipse(4, 16, 22, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#B85D3B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-16, -6);
    ctx.lineTo(16, -6);
    ctx.lineTo(12, 16);
    ctx.lineTo(-12, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#C96D49';
    ctx.beginPath();
    ctx.roundRect(-19, -11, 38, 7, 3);
    ctx.fill();
    ctx.stroke();
    // Foliage tuft
    ctx.fillStyle = '#5D7D47';
    ctx.beginPath();
    ctx.arc(-8, -16, 9, 0, Math.PI * 2);
    ctx.arc(7, -15, 8.5, 0, Math.PI * 2);
    ctx.arc(0, -22, 9.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.restore();
  }

  // Interactive Copper Rain Barrel on the left stone plinth (click or press R to refill!)
  drawRainBarrel(ctx, state);

  // Garden lanterns on courtyard posts (glow warmly during twilight!)
  const lanterns = [
    { x: 126, y: 390 },
    { x: 1168, y: 390 },
    { x: 126, y: 625 },
  ];
  for (const l of lanterns) {
    ctx.save();
    ctx.translate(l.x, l.y);
    if (state.twilightMode) {
      const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 96);
      glow.addColorStop(0, 'rgba(255, 213, 79, 0.72)');
      glow.addColorStop(0.45, 'rgba(255, 167, 38, 0.28)');
      glow.addColorStop(1, 'rgba(255, 158, 100, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 96, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5D4037';
    ctx.fillRect(-4, 4, 8, 22);
    ctx.fillStyle = state.twilightMode ? '#FFE082' : '#EFE6D2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-10, -14, 20, 20, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8C6239';
    ctx.beginPath();
    ctx.moveTo(-13, -14);
    ctx.lineTo(0, -23);
    ctx.lineTo(13, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawRainBarrel(ctx, state) {
  const b = state.barrelRect;
  ctx.save();
  ctx.translate(b.x, b.y);

  // Drop shadow
  ctx.fillStyle = 'rgba(28, 18, 10, 0.25)';
  ctx.beginPath();
  ctx.ellipse(b.w * 0.52, b.h - 4, 38, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Oak staves body
  const barrelGrad = ctx.createLinearGradient(8, 0, b.w - 8, 0);
  barrelGrad.addColorStop(0, '#7B4F2B');
  barrelGrad.addColorStop(0.45, '#A97142');
  barrelGrad.addColorStop(1, '#5D391D');
  ctx.fillStyle = barrelGrad;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(10, 16, b.w - 20, b.h - 24, 14);
  ctx.fill();
  ctx.stroke();

  // Copper barrel hoops
  ctx.fillStyle = '#C86D3B';
  ctx.fillRect(10, 38, b.w - 20, 7);
  ctx.fillRect(10, 74, b.w - 20, 7);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(10, 38, b.w - 20, 7);
  ctx.strokeRect(10, 74, b.w - 20, 7);

  // Clear blue rainwater surface
  ctx.fillStyle = '#4FC3F7';
  ctx.beginPath();
  ctx.ellipse(b.w * 0.5, 22, 30, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(225, 245, 254, 0.85)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(b.w * 0.5, 22, 16, 4.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Clean small label below barrel
  ctx.fillStyle = '#F6EFE0';
  ctx.strokeStyle = '#8C6239';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(2, b.h + 2, b.w - 4, 22, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Refill [R]', b.w * 0.5, b.h + 17);
  ctx.restore();
}

function drawRaisedBed(ctx, state, bed) {
  const isHovered = state.hoveredBedId === bed.id && !state.showLedger;
  const bounceY = Math.sin(bed.bounce * Math.PI) * -4;

  ctx.save();
  ctx.translate(bed.x, bed.y + bounceY);

  // Crisp SE ground shadow giving 3/4 oblique raised-bed depth
  ctx.fillStyle = 'rgba(34, 24, 15, 0.26)';
  ctx.beginPath();
  ctx.roundRect(7, 13, bed.w, bed.h, 12);
  ctx.fill();

  // Front weathered cedar face (12px physical thickness!)
  ctx.fillStyle = '#8C6239';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(0, 8, bed.w, bed.h, 11);
  ctx.fill();
  ctx.stroke();

  // Wood plank seam line on front face
  ctx.strokeStyle = 'rgba(42, 33, 24, 0.35)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(10, bed.h + 1);
  ctx.lineTo(bed.w - 10, bed.h + 1);
  ctx.stroke();

  // Top weathered cedar rim
  ctx.fillStyle = isHovered ? '#DFBE92' : '#C9A77C';
  ctx.strokeStyle = isHovered ? '#F59E0B' : INK;
  ctx.lineWidth = isHovered ? 2.8 : 2;
  ctx.beginPath();
  ctx.roundRect(0, 0, bed.w, bed.h - 4, 11);
  ctx.fill();
  ctx.stroke();

  // Corner limestone coping caps
  const corners = [
    [3, 3],
    [bed.w - 13, 3],
    [3, bed.h - 17],
    [bed.w - 13, bed.h - 17],
  ];
  ctx.fillStyle = '#D9CBB5';
  for (const [cx, cy] of corners) {
    ctx.fillRect(cx, cy, 10, 10);
  }

  // Interior soil bed — sharp high-contrast dry (#A67B51) vs wet (#4A2E1B) vs compost (#352315)
  const pad = 11;
  const sw = bed.w - pad * 2;
  const sh = bed.h - pad * 2 - 4;
  const moistT = Math.max(0, Math.min(1, (bed.moisture - 18) / 70));
  const dryHex = bed.compost >= 2 ? '#7D5A3B' : '#A67B51';
  const wetHex = bed.compost >= 2 ? '#352315' : '#4A2E1B';
  const soilColor = lerpColor(dryHex, wetHex, moistT);

  ctx.fillStyle = soilColor;
  ctx.beginPath();
  ctx.roundRect(pad, pad, sw, sh, 7);
  ctx.fill();

  // Inner damp rim & tilled soil furrow rows
  ctx.strokeStyle = moistT > 0.45 ? '#6B472E' : '#B99268';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.strokeStyle = moistT > 0.45 ? 'rgba(26, 14, 7, 0.45)' : 'rgba(92, 62, 36, 0.35)';
  ctx.lineWidth = 1.6;
  for (let r = 1; r <= 3; r++) {
    const ry = pad + (sh * r) / 4;
    ctx.beginPath();
    ctx.moveTo(pad + 10, ry);
    ctx.lineTo(pad + sw - 10, ry);
    ctx.stroke();
  }

  // Organic compost flecks when enriched (visual carryover indicator!)
  if (bed.compost > 0) {
    ctx.fillStyle = bed.compost >= 2 ? '#8D6E63' : '#6E4E37';
    for (let f = 0; f < bed.compost * 8; f++) {
      const fx = pad + 12 + ((f * 37 + bed.id * 19) % (sw - 24));
      const fy = pad + 10 + ((f * 23 + bed.id * 13) % (sh - 20));
      ctx.fillRect(fx, fy, 3.2, 2.2);
    }
  }

  // Companion Lavender golden halo when adjacent
  if (bed.cropId && bed.cropId !== 'lavender' && hasAdjacentLavender(state, bed)) {
    ctx.strokeStyle = 'rgba(179, 136, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.roundRect(pad + 2, pad + 2, sw - 4, sh - 4, 6);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Fresh water sheen (keeps rich dark wet loam warm chocolate-brown, never grey!)
  if (bed.waterGlow > 0 || bed.moisture >= 78) {
    ctx.strokeStyle = `rgba(129, 212, 250, ${0.35 + bed.waterGlow * 0.45})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(pad + 1, pad + 1, sw - 2, sh - 2, 6);
    ctx.stroke();
  }

  // Draw lush cluster of 3 plants per bed so every growth stage is unmistakable!
  if (bed.cropId) {
    const sway = Math.sin(state.time * 2.2 + bed.id * 1.1);
    const spots = [
      { x: bed.w * 0.30, y: bed.h * 0.44, s: 0.96 },
      { x: bed.w * 0.70, y: bed.h * 0.44, s: 0.96 },
      { x: bed.w * 0.50, y: bed.h * 0.63, s: 1.08 },
    ];
    for (const sp of spots) {
      drawCropPlant(ctx, bed.cropId, bed.stage, sp.x, sp.y, sp.s, sway);
    }

    // Ripe harvest sparkle badge (high-contrast emerald/gold for 256x160 legibility)
    if (bed.stage >= 3) {
      const pulse = 0.75 + Math.sin(state.time * 5 + bed.id) * 0.25;
      ctx.fillStyle = '#2E7D32';
      ctx.strokeStyle = '#FFD54F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bed.w - 66, 6, 58, 21, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFDF7';
      ctx.font = 'bold 11.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('RIPE!', bed.w - 37, 20.5);

      ctx.fillStyle = `rgba(255, 224, 130, ${pulse})`;
      ctx.beginPath();
      ctx.arc(bed.w - 57, 16.5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Subtle empty-bed prompt when hovered
    if (isHovered) {
      ctx.fillStyle = 'rgba(246, 239, 224, 0.85)';
      ctx.font = 'bold 12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('Plant Seed Here', bed.w * 0.5, bed.h * 0.52);
    }
  }

  // Ultra-tidy bottom-edge bed status strip: Moisture bar + Compost pips (never clutters crops!)
  const barX = 14;
  const barY = bed.h - 21;
  const barW = 68;
  ctx.fillStyle = 'rgba(28, 19, 12, 0.62)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 8, 4);
  ctx.fill();
  ctx.fillStyle = bed.moisture >= 40 ? '#4FC3F7' : '#FFB74D';
  ctx.beginPath();
  ctx.roundRect(barX + 1, barY + 1, Math.max(4, ((barW - 2) * bed.moisture) / 100), 6, 3);
  ctx.fill();

  // Compost tilth dots (up to 3 golden-amber pips)
  for (let c = 0; c < 3; c++) {
    ctx.beginPath();
    ctx.arc(barX + barW + 12 + c * 11, barY + 4, 3.6, 0, Math.PI * 2);
    ctx.fillStyle = c < bed.compost ? '#FFD54F' : 'rgba(255,255,255,0.22)';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Compact growth progress pill on bottom-right of bed if planted
  if (bed.cropId) {
    const crop = CROP_BY_ID[bed.cropId];
    const label = bed.stage >= 3 ? crop.shortName : `${Math.floor(bed.daysGrown)}/${crop.growDays}d`;
    ctx.fillStyle = 'rgba(246, 239, 224, 0.9)';
    ctx.strokeStyle = 'rgba(42, 33, 24, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bed.w - 72, bed.h - 25, 58, 16, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, bed.w - 43, bed.h - 13.5);
  }

  ctx.restore();
}

function drawAtmosphere(ctx, state) {
  const { season } = getSeasonForDay(state.day);
  const weather = getWeatherForDay(state.day);

  // Dappled olive-tree leaf shadows along upper-right & lower-left corners
  ctx.save();
  ctx.fillStyle = 'rgba(45, 59, 36, 0.13)';
  const shadows = [
    [1185, 165, 95, 42, -0.35],
    [1220, 235, 80, 34, -0.2],
    [65, 590, 88, 36, 0.3],
    [115, 650, 74, 30, 0.2],
  ];
  for (const [x, y, rx, ry, a] of shadows) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Seasonal golden sunlight or deep indigo twilight dusk wash
  if (state.twilightMode) {
    const dusk = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
    dusk.addColorStop(0, 'rgba(28, 32, 62, 0.44)');
    dusk.addColorStop(0.5, 'rgba(66, 44, 78, 0.30)');
    dusk.addColorStop(1, 'rgba(26, 20, 42, 0.46)');
    ctx.fillStyle = dusk;
    ctx.fillRect(0, 52, CANVAS_W, CANVAS_H - 52);
  } else {
    ctx.fillStyle = season.skyTint;
    ctx.fillRect(0, 52, CANVAS_W, CANVAS_H - 52);
  }

  // Gentle falling rain streaks on Rain days
  if (weather === 'rain' && !state.twilightMode) {
    ctx.save();
    ctx.strokeStyle = 'rgba(179, 229, 252, 0.45)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 48; i++) {
      const rx = ((i * 89 + state.time * 90) % CANVAS_W);
      const ry = 60 + ((i * 137 + state.time * 340) % (CANVAS_H - 140));
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 18);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function renderGardenWorld(ctx, state) {
  drawCourtyardGround(ctx, state);

  // Draw all 12 raised beds in row order
  for (const bed of state.beds) {
    drawRaisedBed(ctx, state, bed);
  }

  drawAtmosphere(ctx, state);

  // Draw active particles (water splashes, harvest sparkles, compost flecks)
  for (const p of state.particles) {
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Draw floating feedback popups
  for (const pop of state.popups) {
    const alpha = Math.max(0, Math.min(1, pop.life / 0.5));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    const w = ctx.measureText(pop.text).width + 18;
    ctx.fillStyle = pop.accent;
    ctx.beginPath();
    ctx.roundRect(pop.x - w * 0.5, pop.y - 16, w, 24, 12);
    ctx.fill();
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y + 1);
    ctx.restore();
  }

  // Draw the gleaming Copper Watering Can in hand (always visible when watering tool active or pouring!)
  if (!state.showLedger && (state.activeTool === 'water' || state.pouringTimer > 0)) {
    const pouring = state.pouringTimer > 0;
    let canX = state.cursorX + 46;
    let canY = state.cursorY - 22;
    if (pouring && state.pouringBedId >= 0) {
      const b = state.beds[state.pouringBedId];
      canX = b.x + b.w * 0.78;
      canY = b.y + b.h * 0.22;
    }
    drawCopperWateringCan(ctx, canX, canY, pouring, state.time);
  }
}
