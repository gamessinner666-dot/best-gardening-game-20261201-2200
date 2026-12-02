// Painterly living storybook courtyard renderer for Copperleaf Potager v2:
// Lush sage-clover lawn borders, dry-stone wall with climbing roses, sunlit Glasshouse
// conservatory canopy over Row 1, Cedar Potting Bench & Bee Skep, Courtyard Market Stall,
// Mossy Well & Copper Rain Barrel, stepping-stone paths, oversized botanical beds,
// walkable Straw-Hat Gardener holding Copper Watering Can in hand, bees & butterflies.

import { CROP_BY_ID, getSeasonForDay, getWeatherForDay } from './cropsCatalog.js';
import { CANVAS_H, CANVAS_W } from './gardenState.js';
import { hasAdjacentLavender, hasAdjacentRosemary } from './growthEngine.js';
import {
  drawButterfly,
  drawCropPlant,
  drawGardenerCharacter,
  drawHoneybee,
} from './botanicalSprites.js';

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
  return `rgb(${Math.round(ar + (br - ar) * c)},${Math.round(ag + (bg - ag) * c)},${Math.round(ab + (bb - ab) * c)})`;
}

function drawCourtyardEnvironment(ctx, state) {
  const { season } = getSeasonForDay(state.day);
  const isWinter = season.id === 'winter';
  const isAutumn = season.id === 'autumn';

  // 1. Lush sage-moss & clover lawn perimeter (replaces flat beige!)
  const lawnGrad = ctx.createLinearGradient(0, 76, 0, CANVAS_H - 84);
  if (isWinter) {
    lawnGrad.addColorStop(0, '#9FB8A8');
    lawnGrad.addColorStop(1, '#7D9B8B');
  } else if (isAutumn) {
    lawnGrad.addColorStop(0, '#9DA35C');
    lawnGrad.addColorStop(1, '#7B8242');
  } else {
    lawnGrad.addColorStop(0, '#89A864');
    lawnGrad.addColorStop(1, '#6D8F4E');
  }
  ctx.fillStyle = lawnGrad;
  ctx.fillRect(0, 76, CANVAS_W, CANVAS_H - 160);

  // Scattered clover & wildflower tufts along the lush outer lawn margins
  for (let i = 0; i < 64; i++) {
    const px = i % 2 === 0 ? 12 + ((i * 47) % 128) : 1144 + ((i * 53) % 124);
    const py = 154 + ((i * 97) % 536);
    ctx.fillStyle = isWinter ? '#E3F2FD' : i % 3 === 0 ? '#F6F2E2' : i % 3 === 1 ? '#FFE082' : '#F4A6B8';
    ctx.beginPath();
    ctx.arc(px, py, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#55783C';
    ctx.fillRect(px - 1, py + 2, 2, 4);
  }

  // 2. Warm crushed-limestone inner potager terrace with stone coping edge
  ctx.fillStyle = '#B8A88A';
  ctx.beginPath();
  ctx.roundRect(142, 152, 996, 542, 22);
  ctx.fill();
  ctx.strokeStyle = '#6D5C46';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  const courtGrad = ctx.createLinearGradient(0, 156, 0, 690);
  courtGrad.addColorStop(0, isWinter ? '#E5E2D9' : '#EFE5CE');
  courtGrad.addColorStop(0.5, isWinter ? '#DDD9CE' : '#E7DAC0');
  courtGrad.addColorStop(1, isWinter ? '#CFCAC0' : '#DCCBA9');
  ctx.fillStyle = courtGrad;
  ctx.beginPath();
  ctx.roundRect(148, 158, 984, 530, 18);
  ctx.fill();

  // Warm limestone stepping-stone paths with mossy seams weaving between all 12 beds
  ctx.fillStyle = '#DFD3BA';
  ctx.strokeStyle = isWinter ? '#90A4AE' : '#5F7D47';
  ctx.lineWidth = 1.6;
  for (const py of [336, 504]) {
    for (let px = 176; px < 1104; px += 74) {
      ctx.beginPath();
      ctx.roundRect(px, py, 56, 15, 6);
      ctx.fill();
      ctx.stroke();
    }
  }
  for (const px of [386, 632, 878]) {
    for (let py = 196; py < 668; py += 54) {
      ctx.beginPath();
      ctx.roundRect(px, py, 16, 36, 6);
      ctx.fill();
      ctx.stroke();
    }
  }

  // 3. Dry-stone cottage garden wall along top (y: 76..152) draped with climbing roses & ivy
  ctx.fillStyle = '#D8CAB0';
  ctx.fillRect(0, 76, CANVAS_W, 74);
  ctx.fillStyle = '#C2B193';
  ctx.fillRect(0, 140, CANVAS_W, 12);
  ctx.strokeStyle = '#7E6E58';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 152);
  ctx.lineTo(CANVAS_W, 152);
  ctx.stroke();

  // Dressed stone wall joints
  ctx.strokeStyle = 'rgba(110, 94, 72, 0.35)';
  ctx.lineWidth = 1.4;
  for (let x = 28; x < CANVAS_W; x += 84) {
    ctx.beginPath();
    ctx.moveTo(x, 82);
    ctx.lineTo(x, 140);
    ctx.stroke();
  }

  // Climbing ivy & rose vines draping along the stone wall
  const vineSpots = [54, 112, 650, 712, 768, 990];
  for (const vx of vineSpots) {
    ctx.fillStyle = '#4B7B3D';
    ctx.beginPath();
    ctx.arc(vx, 96, 13, 0, Math.PI * 2);
    ctx.arc(vx + 14, 108, 11, 0, Math.PI * 2);
    ctx.arc(vx - 11, 112, 10, 0, Math.PI * 2);
    ctx.fill();
    if (!isWinter) {
      ctx.fillStyle = '#E86F78';
      ctx.beginPath();
      ctx.arc(vx - 2, 95, 4.2, 0, Math.PI * 2);
      ctx.arc(vx + 13, 107, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 4. Arched Sunlit Conservatory Glasshouse bay along upper-left wall (behind Row 1!)
  ctx.save();
  ctx.fillStyle = 'rgba(184, 219, 218, 0.82)';
  ctx.strokeStyle = '#5D4C3B';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(166, 84, 446, 56, [12, 12, 2, 2]);
  ctx.fill();
  ctx.stroke();
  // Glasshouse interior potted ferns
  for (let fx = 200; fx < 590; fx += 74) {
    ctx.fillStyle = '#B85D3B';
    ctx.fillRect(fx - 7, 124, 14, 12);
    ctx.fillStyle = '#4E8B3B';
    ctx.beginPath();
    ctx.arc(fx, 118, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#7A6855';
  ctx.lineWidth = 1.6;
  for (let gx = 216; gx < 600; gx += 50) {
    ctx.beginPath();
    ctx.moveTo(gx, 84);
    ctx.lineTo(gx, 140);
    ctx.stroke();
  }
  // Sunlit diagonal glass glint
  ctx.fillStyle = 'rgba(255, 253, 240, 0.42)';
  ctx.beginPath();
  ctx.moveTo(220, 138);
  ctx.lineTo(256, 86);
  ctx.lineTo(286, 86);
  ctx.lineTo(250, 138);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // 5. Cedar Potting Bench + Woven Honeybee Skep (upper center-right)
  ctx.save();
  // Cedar Potting Bench
  ctx.fillStyle = '#8C6239';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.fillRect(796, 108, 70, 32);
  ctx.strokeRect(796, 108, 70, 32);
  ctx.fillStyle = '#C9A77C';
  ctx.fillRect(792, 102, 78, 9);
  ctx.strokeRect(792, 102, 78, 9);
  // Terracotta pots on bench
  ctx.fillStyle = '#B85D3B';
  ctx.fillRect(806, 88, 14, 14);
  ctx.fillRect(828, 90, 12, 12);
  ctx.fillRect(846, 86, 15, 16);

  // Woven Straw Honeybee Skep (`BEES +25%`)
  const bx = 918;
  const by = 122;
  ctx.fillStyle = '#8C6239';
  ctx.fillRect(bx - 22, by + 8, 44, 10);
  for (let r = 0; r < 4; r++) {
    ctx.fillStyle = r % 2 === 0 ? '#E5B869' : '#D4A14C';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(bx, by + 6 - r * 7, 20 - r * 3.2, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#3E2723';
  ctx.beginPath();
  ctx.arc(bx, by + 6, 4.5, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#FFF8E1';
  ctx.strokeStyle = '#8C6239';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(bx - 34, by + 20, 68, 17, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6D3B0B';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('BEES +25%', bx, by + 32);
  ctx.restore();

  // 6. Courtyard Market Stall with Terracotta-and-Cream Striped Awning (upper right)
  drawMarketStall(ctx, state.stallRect);

  // 7. Mossy Stone Well & Copper Rain Barrel (left flank)
  drawRainBarrelAndWell(ctx, state);

  // 8. Garden Lanterns along courtyard flanks (glow warmly in Twilight/Winter!)
  const lanterns = [
    { x: 112, y: 410 },
    { x: 1176, y: 410 },
    { x: 112, y: 610 },
    { x: 1176, y: 610 },
  ];
  for (const l of lanterns) {
    ctx.save();
    ctx.translate(l.x, l.y);
    if (state.twilightMode || isWinter) {
      const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 106);
      glow.addColorStop(0, 'rgba(255, 213, 79, 0.78)');
      glow.addColorStop(0.45, 'rgba(255, 167, 38, 0.30)');
      glow.addColorStop(1, 'rgba(255, 158, 100, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 106, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#5D4037';
    ctx.fillRect(-4, 4, 8, 22);
    ctx.fillStyle = state.twilightMode || isWinter ? '#FFE082' : '#EFE6D2';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(-10, -14, 20, 20, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8C6239';
    ctx.beginPath();
    ctx.moveTo(-13, -14);
    ctx.lineTo(0, -24);
    ctx.lineTo(13, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
}

function drawMarketStall(ctx, rect) {
  ctx.save();
  ctx.translate(rect.x, rect.y);
  // Wooden stall counter
  ctx.fillStyle = '#8C6239';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(6, 30, rect.w - 12, 34, 5);
  ctx.fill();
  ctx.stroke();

  // Friendly market villager behind counter
  ctx.fillStyle = '#F6CBA5';
  ctx.beginPath();
  ctx.arc(rect.w * 0.5, 27, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5D4037';
  ctx.beginPath();
  ctx.arc(rect.w * 0.5, 24, 9.2, Math.PI, 0);
  ctx.fill();

  // Terracotta & cream striped awning
  const stripes = 6;
  const sw = rect.w / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#C85A3A' : '#FAF3E3';
    ctx.beginPath();
    ctx.roundRect(i * sw, 0, sw + 1, 22, [3, 3, 6, 6]);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  // Stall sign
  ctx.fillStyle = '#FFF8E1';
  ctx.strokeStyle = '#6D4C2D';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(22, 41, rect.w - 44, 18, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6D2C00';
  ctx.font = 'bold 10.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MARKET STALL', rect.w * 0.5, 53.5);
  ctx.restore();
}

function drawRainBarrelAndWell(ctx, state) {
  const b = state.barrelRect;
  ctx.save();
  ctx.translate(b.x, b.y);

  // Soft shadow
  ctx.fillStyle = 'rgba(24, 16, 10, 0.28)';
  ctx.beginPath();
  ctx.ellipse(b.w * 0.52, b.h - 4, 40, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mossy stone well base + copper-hooped oak rain barrel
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

  // Copper hoops
  ctx.fillStyle = '#C86D3B';
  ctx.fillRect(10, 38, b.w - 20, 7);
  ctx.fillRect(10, 74, b.w - 20, 7);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.strokeRect(10, 38, b.w - 20, 7);
  ctx.strokeRect(10, 74, b.w - 20, 7);

  // Sparkling blue rainwater surface
  ctx.fillStyle = '#4FC3F7';
  ctx.beginPath();
  ctx.ellipse(b.w * 0.5, 22, 30, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(225, 245, 254, 0.9)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.ellipse(b.w * 0.5, 22, 16, 4.5, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Moss accents on base
  ctx.fillStyle = '#5F8D4E';
  ctx.beginPath();
  ctx.arc(16, b.h - 12, 7, 0, Math.PI * 2);
  ctx.arc(b.w - 16, b.h - 10, 6, 0, Math.PI * 2);
  ctx.fill();

  // Clean button tag
  ctx.fillStyle = '#F6EFE0';
  ctx.strokeStyle = '#8C6239';
  ctx.lineWidth = 1.5;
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

function drawGlasshouseAndStrataRills(ctx, state) {
  // 1. Translucent sunlit conservatory roof framing Row 1's 4 beds cleanly!
  ctx.save();
  ctx.strokeStyle = 'rgba(92, 134, 138, 0.72)';
  ctx.lineWidth = 2.4;
  ctx.fillStyle = 'rgba(205, 240, 242, 0.14)';
  ctx.beginPath();
  ctx.roundRect(156, 172, 968, 166, 14);
  ctx.fill();
  ctx.stroke();

  // Crisp crest badge along the top-center of Row 1 (Glasshouse Loam)
  ctx.fillStyle = '#2B5B5E';
  ctx.strokeStyle = '#E0F2F1';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(458, 160, 364, 22, 11);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFDF7';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('1 · GLASSHOUSE LOAM · +25% GROWTH · FROST-SAFE', 640, 174.5);

  // Crisp soil-stratum plaques left-aligned cleanly between Row 2 & Row 3 (zero popup overlap!)
  const rowPlaques = [
    { y: 334, bg: '#9C4A1A', text: '2 · SUN TERRACE · +20% SWEET FRUIT GOLD · COPPER DRIP RILL' },
    { y: 502, bg: '#4A5D3B', text: '3 · COOL CLAY BED · HOLDS MOISTURE ×1.5 OVERNIGHT' },
  ];
  for (const p of rowPlaques) {
    ctx.fillStyle = p.bg;
    ctx.strokeStyle = '#F6EFE0';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(166, p.y, 408, 20, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFDF7';
    ctx.font = 'bold 10.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, 370, p.y + 13.5);
  }

  // 2. Gleaming Copper Drip-Rill Channel linking all 4 beds in each row!
  for (let row = 0; row < 3; row++) {
    const ry = 188 + row * (142 + 26) + 70;
    const isFlowing = state.activeRillRow === row && state.rillTimer > 0;
    for (let col = 0; col < 3; col++) {
      const rx = 166 + col * (212 + 34) + 212;
      // Copper trough pipe connecting bed -> bed
      ctx.fillStyle = '#B86335';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.5;
      ctx.fillRect(rx - 2, ry - 4, 38, 8);
      ctx.strokeRect(rx - 2, ry - 4, 38, 8);
      // Shimmering blue water flowing through the copper rill when pouring!
      if (isFlowing) {
        ctx.strokeStyle = '#81D4FA';
        ctx.lineWidth = 3.5;
        ctx.setLineDash([6, 4]);
        ctx.lineDashOffset = -state.time * 90;
        ctx.beginPath();
        ctx.moveTo(rx - 2, ry);
        ctx.lineTo(rx + 36, ry);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  ctx.restore();
}

function drawCompanionSynergyLinks(ctx, state) {
  ctx.save();
  for (const bed of state.beds) {
    if (!bed.cropId || bed.stage < 2) continue;
    if (bed.cropId !== 'lavender' && bed.cropId !== 'rosemary') continue;
    const isLav = bed.cropId === 'lavender';
    const x1 = bed.x + bed.w * 0.5;
    const y1 = bed.y + bed.h * 0.5;
    for (const other of state.beds) {
      if (!other.cropId || other.id === bed.id) continue;
      const dist = Math.abs(other.row - bed.row) + Math.abs(other.col - bed.col);
      if (dist !== 1) continue;
      const x2 = other.x + other.w * 0.5;
      const y2 = other.y + other.h * 0.5;
      ctx.strokeStyle = isLav ? 'rgba(179, 136, 255, 0.58)' : 'rgba(129, 212, 250, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 5]);
      ctx.lineDashOffset = -state.time * 24;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo((x1 + x2) * 0.5, (y1 + y2) * 0.5 - 14, x2, y2);
      ctx.stroke();
    }
  }
  ctx.setLineDash([]);
  ctx.restore();
}

function drawRaisedBed(ctx, state, bed) {
  const isHovered = state.hoveredBedId === bed.id && !state.showLedger;
  const bounceY = Math.sin(bed.bounce * Math.PI) * -4;

  ctx.save();
  ctx.translate(bed.x, bed.y + bounceY);

  // 3/4 oblique ground shadow
  ctx.fillStyle = 'rgba(28, 19, 11, 0.28)';
  ctx.beginPath();
  ctx.roundRect(7, 13, bed.w, bed.h, 12);
  ctx.fill();

  // Front weathered cedar face (12px depth)
  ctx.fillStyle = '#8C6239';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(0, 8, bed.w, bed.h, 11);
  ctx.fill();
  ctx.stroke();

  // Top weathered cedar rim
  ctx.fillStyle = isHovered ? '#E5C69A' : '#C9A77C';
  ctx.strokeStyle = isHovered ? '#F59E0B' : INK;
  ctx.lineWidth = isHovered ? 2.8 : 2;
  ctx.beginPath();
  ctx.roundRect(0, 0, bed.w, bed.h - 4, 11);
  ctx.fill();
  ctx.stroke();

  // Corner limestone coping caps
  ctx.fillStyle = '#D9CBB5';
  ctx.fillRect(3, 3, 9, 9);
  ctx.fillRect(bed.w - 12, 3, 9, 9);
  ctx.fillRect(3, bed.h - 16, 9, 9);
  ctx.fillRect(bed.w - 12, bed.h - 16, 9, 9);

  // High-contrast interior soil: parched tan (#A9845B) vs glossy wet espresso (#3F2718)
  const pad = 10;
  const sw = bed.w - pad * 2;
  const sh = bed.h - pad * 2 - 4;
  const moistT = Math.max(0, Math.min(1, (bed.moisture - 16) / 68));
  const dryHex = bed.compost >= 2 ? '#7C593A' : '#A9845B';
  const wetHex = bed.compost >= 2 ? '#311E12' : '#452A19';
  const soilColor = lerpColor(dryHex, wetHex, moistT);

  ctx.fillStyle = soilColor;
  ctx.beginPath();
  ctx.roundRect(pad, pad, sw, sh, 7);
  ctx.fill();

  // Tilled soil furrow rows & loam clods
  ctx.strokeStyle = moistT > 0.45 ? 'rgba(22, 12, 6, 0.45)' : 'rgba(98, 68, 40, 0.36)';
  ctx.lineWidth = 1.6;
  for (let r = 1; r <= 3; r++) {
    const ry = pad + (sh * r) / 4;
    ctx.beginPath();
    ctx.moveTo(pad + 8, ry);
    ctx.lineTo(pad + sw - 8, ry);
    ctx.stroke();
  }

  // Compost organic flecks
  if (bed.compost > 0) {
    ctx.fillStyle = bed.compost >= 2 ? '#8D6E63' : '#6E4E37';
    for (let f = 0; f < bed.compost * 7; f++) {
      const fx = pad + 12 + ((f * 37 + bed.id * 19) % (sw - 24));
      const fy = pad + 10 + ((f * 23 + bed.id * 13) % (sh - 20));
      ctx.fillRect(fx, fy, 3.2, 2.2);
    }
  }

  // Golden Straw Mulch border weave when mulched!
  if (bed.mulched) {
    ctx.strokeStyle = '#F6C445';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([7, 4]);
    ctx.beginPath();
    ctx.roundRect(pad + 2, pad + 2, sw - 4, sh - 4, 6);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Water sheen outline on freshly watered beds
  if (bed.waterGlow > 0 || bed.moisture >= 78) {
    ctx.strokeStyle = `rgba(129, 212, 250, ${0.35 + bed.waterGlow * 0.45})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pad + 1, pad + 1, sw - 2, sh - 2, 6);
    ctx.stroke();
  }

  // Lush oversized botanical cluster (3 dense plants filling ~75% of the bed!)
  if (bed.cropId) {
    const sway = Math.sin(state.time * 2.3 + bed.id * 1.1);
    const spots = [
      { x: bed.w * 0.28, y: bed.h * 0.43, s: 1.08 },
      { x: bed.w * 0.72, y: bed.h * 0.43, s: 1.08 },
      { x: bed.w * 0.50, y: bed.h * 0.64, s: 1.22 },
    ];
    for (const sp of spots) {
      drawCropPlant(ctx, bed.cropId, bed.stage, sp.x, sp.y, sp.s, sway);
    }

    // Crisp thumbnail-legible RIPE! or THIRSTY badge
    if (bed.stage >= 3) {
      ctx.fillStyle = '#2E7D32';
      ctx.strokeStyle = '#FFD54F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bed.w - 66, 5, 58, 21, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFDF7';
      ctx.font = 'bold 11.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('RIPE!', bed.w - 37, 19.5);
    } else if (bed.moisture < 32) {
      ctx.fillStyle = '#D84315';
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.roundRect(bed.w - 76, 5, 68, 21, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFDF7';
      ctx.font = 'bold 10.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('THIRSTY', bed.w - 42, 19.5);
    }

    // Companion bonus indicator (Bee +25% or Rosemary shield)
    if (bed.cropId !== 'lavender' && hasAdjacentLavender(state, bed)) {
      ctx.fillStyle = 'rgba(103, 58, 183, 0.90)';
      ctx.beginPath();
      ctx.roundRect(10, 6, 54, 17, 8);
      ctx.fill();
      ctx.fillStyle = '#FFF8E1';
      ctx.font = 'bold 9.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('BEE +25%', 37, 17.5);
    } else if (bed.cropId !== 'rosemary' && hasAdjacentRosemary(state, bed)) {
      ctx.fillStyle = 'rgba(46, 125, 92, 0.90)';
      ctx.beginPath();
      ctx.roundRect(10, 6, 52, 17, 8);
      ctx.fill();
      ctx.fillStyle = '#E8F5E9';
      ctx.font = 'bold 9.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('SHADE', 36, 17.5);
    }
  } else if (isHovered) {
    ctx.fillStyle = 'rgba(246, 239, 224, 0.88)';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Click to Sow Seed', bed.w * 0.5, bed.h * 0.52);
  }

  // Ultra-tidy bottom-edge bed status strip: Moisture bar + Compost pips + Crop/Day pill
  const barX = 12;
  const barY = bed.h - 20;
  const barW = 66;
  ctx.fillStyle = 'rgba(26, 17, 10, 0.68)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 8, 4);
  ctx.fill();
  ctx.fillStyle = bed.moisture >= 35 ? '#4FC3F7' : '#FF8A65';
  ctx.beginPath();
  ctx.roundRect(barX + 1, barY + 1, Math.max(4, ((barW - 2) * bed.moisture) / 100), 6, 3);
  ctx.fill();

  for (let c = 0; c < 3; c++) {
    ctx.beginPath();
    ctx.arc(barX + barW + 11 + c * 10.5, barY + 4, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = c < bed.compost ? '#FFD54F' : 'rgba(255,255,255,0.22)';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  if (bed.cropId) {
    const crop = CROP_BY_ID[bed.cropId];
    const label = bed.stage >= 3 ? crop.shortName : `${Math.floor(bed.daysGrown)}/${crop.growDays}d`;
    ctx.fillStyle = 'rgba(246, 239, 224, 0.94)';
    ctx.strokeStyle = 'rgba(42, 33, 24, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(bed.w - 72, bed.h - 24, 60, 16, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, bed.w - 42, bed.h - 12.5);
  }

  ctx.restore();
}

function drawAtmosphereAndWildlife(ctx, state) {
  const { season } = getSeasonForDay(state.day);
  const weather = getWeatherForDay(state.day);

  // Diagonal dappled golden sunbeams (daytime)
  if (!state.twilightMode && weather !== 'rain') {
    ctx.save();
    ctx.fillStyle = 'rgba(255, 240, 185, 0.11)';
    for (let s = 0; s < 3; s++) {
      const sx = 240 + s * 360;
      ctx.beginPath();
      ctx.moveTo(sx, 76);
      ctx.lineTo(sx + 130, 76);
      ctx.lineTo(sx - 90, 710);
      ctx.lineTo(sx - 220, 710);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Drifting golden pollen motes
  if (!state.twilightMode) {
    ctx.fillStyle = 'rgba(255, 243, 196, 0.65)';
    for (const m of state.pollenMotes) {
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Orbiting Honeybees & fluttering Butterflies
  for (const bee of state.bees) {
    drawHoneybee(ctx, bee.x, bee.y, bee.phase);
  }
  if (!state.twilightMode && season.id !== 'winter') {
    for (const bf of state.butterflies) {
      drawButterfly(ctx, bf.x, bf.y, bf.phase, bf.color);
    }
  }

  // Seasonal tint or deep indigo twilight dusk wash
  if (state.twilightMode) {
    const dusk = ctx.createLinearGradient(0, 76, 0, CANVAS_H - 84);
    dusk.addColorStop(0, 'rgba(26, 30, 60, 0.44)');
    dusk.addColorStop(0.5, 'rgba(64, 42, 76, 0.30)');
    dusk.addColorStop(1, 'rgba(24, 18, 42, 0.46)');
    ctx.fillStyle = dusk;
    ctx.fillRect(0, 76, CANVAS_W, CANVAS_H - 160);
  } else {
    ctx.fillStyle = season.skyTint;
    ctx.fillRect(0, 76, CANVAS_W, CANVAS_H - 160);
  }

  // Rain streaks on Rain days or gentle snow motes on Frost days
  if (weather === 'rain' && !state.twilightMode) {
    ctx.save();
    ctx.strokeStyle = 'rgba(179, 229, 252, 0.50)';
    ctx.lineWidth = 1.6;
    for (let i = 0; i < 52; i++) {
      const rx = (i * 89 + state.time * 90) % CANVAS_W;
      const ry = 80 + ((i * 137 + state.time * 340) % (CANVAS_H - 170));
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 18);
      ctx.stroke();
    }
    ctx.restore();
  } else if (weather === 'frost') {
    ctx.fillStyle = 'rgba(240, 248, 255, 0.72)';
    for (let i = 0; i < 36; i++) {
      const fx = (i * 113 + state.time * 24) % CANVAS_W;
      const fy = 82 + ((i * 79 + state.time * 42) % (CANVAS_H - 170));
      ctx.beginPath();
      ctx.arc(fx, fy, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function renderGardenWorld(ctx, state) {
  drawCourtyardEnvironment(ctx, state);

  // Subtle companion synergy arcs beneath plants
  drawCompanionSynergyLinks(ctx, state);

  // Draw all 12 raised beds
  for (const bed of state.beds) {
    drawRaisedBed(ctx, state, bed);
  }

  // Translucent sunlit Glasshouse canopy + 3 Soil Strata Plaques + Copper Drip-Rill Channels
  drawGlasshouseAndStrataRills(ctx, state);

  // Walkable Straw-Hat Gardener Character holding the Copper Watering Can IN HAND!
  if (!state.showLedger) {
    drawGardenerCharacter(ctx, state);
  }

  drawAtmosphereAndWildlife(ctx, state);

  // Active particles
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

  // Floating feedback popups
  for (const pop of state.popups) {
    const alpha = Math.max(0, Math.min(1, pop.life / 0.5));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = 'bold 13.5px Georgia, serif';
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
}
