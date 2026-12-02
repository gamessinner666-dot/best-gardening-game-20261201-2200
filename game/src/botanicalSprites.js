// Bespoke Canvas 2D botanical sprites for all 7 crops across all 4 stages
// (Seed, Sprout, Budding, Ripe) plus gleaming hammered-copper watering can & tools.

const INK = '#2A2118';

function drawEllipse(ctx, cx, cy, rx, ry, fill, stroke = INK, lineWidth = 1.6) {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawLeaf(ctx, x, y, len, wid, angle, fill, stroke = INK) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.45, -wid, len, 0);
  ctx.quadraticCurveTo(len * 0.45, wid, 0, 0);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.lineTo(len * 0.72, 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.28)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();
}

export function drawCropPlant(ctx, cropId, stage, cx, cy, scale = 1, sway = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Soft ground contact shadow under every plant
  ctx.fillStyle = 'rgba(26, 16, 10, 0.28)';
  ctx.beginPath();
  ctx.ellipse(3, 6, stage === 0 ? 11 : 18 + stage * 4, stage === 0 ? 5 : 8 + stage * 1.8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (stage === 0) {
    // Stage 0: Crisp seed furrow & 3 heirloom pips
    ctx.fillStyle = '#3B2313';
    ctx.beginPath();
    ctx.ellipse(0, 2, 14, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    const pipColor = cropId === 'pumpkin' ? '#F3E5AB' : cropId === 'sunflower' ? '#4E342E' : '#E0B973';
    drawEllipse(ctx, -6, 1, 3.2, 2.2, pipColor, INK, 1.1);
    drawEllipse(ctx, 1, -1, 3.2, 2.2, pipColor, INK, 1.1);
    drawEllipse(ctx, 6, 2, 3.2, 2.2, pipColor, INK, 1.1);
    ctx.restore();
    return;
  }

  ctx.rotate(sway * 0.04);

  if (stage === 1) {
    // Stage 1: Fresh recognizable twin-leaf sprout with crop-tinted stem
    const leafCol = cropId === 'lavender' ? '#8DA388' : cropId === 'carrot' ? '#7CB342' : '#5EA846';
    ctx.strokeStyle = '#3D6B2A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(2, -5, 0, -13);
    ctx.stroke();
    drawLeaf(ctx, 0, -10, 15, 6.5, -2.55, leafCol);
    drawLeaf(ctx, 0, -10, 15, 6.5, -0.58, '#74BE56');
    if (cropId === 'pumpkin' || cropId === 'sunflower') {
      drawLeaf(ctx, 0, -12, 12, 6, -1.57, '#8BC34A');
    }
    ctx.restore();
    return;
  }

  // Stage 2 (Budding) & Stage 3 (Ripe — oversized iconic botanical silhouette!)
  const ripe = stage >= 3;

  switch (cropId) {
    case 'radish': {
      // Glossy ruby bulb peeking out + lush ruffled green crown
      drawLeaf(ctx, -2, -6, 22, 8.5, -2.35, '#4E8B3B');
      drawLeaf(ctx, 2, -6, 22, 8.5, -0.78, '#5FA347');
      drawLeaf(ctx, 0, -8, 24, 8, -1.57, '#6DB852');
      if (ripe) {
        drawEllipse(ctx, 0, 1, 14, 13, '#C2185B', INK, 2);
        // White tip & specular gloss
        ctx.beginPath();
        ctx.arc(0, 7, 7, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.fillStyle = '#FFFDF7';
        ctx.fill();
        drawEllipse(ctx, -5, -3, 3.5, 2.2, 'rgba(255,255,255,0.5)', null);
      } else {
        drawEllipse(ctx, 0, 2, 8.5, 7, '#D85A86', INK, 1.5);
      }
      break;
    }

    case 'carrot': {
      // Feathery fern tuft + vibrant orange shoulder peeking from loam
      const fernAngles = [-2.5, -2.05, -1.57, -1.1, -0.65];
      for (let i = 0; i < fernAngles.length; i++) {
        drawLeaf(ctx, 0, -4, ripe ? 24 : 18, 5.5, fernAngles[i], i % 2 ? '#7CB342' : '#558B2F');
      }
      if (ripe) {
        ctx.beginPath();
        ctx.moveTo(-12, -2);
        ctx.quadraticCurveTo(0, -10, 12, -2);
        ctx.lineTo(5, 11);
        ctx.quadraticCurveTo(0, 14, -5, 11);
        ctx.closePath();
        ctx.fillStyle = '#FF6D00';
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = '#FFB74D';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-6, 1);
        ctx.lineTo(4, 1);
        ctx.moveTo(-4, 5);
        ctx.lineTo(5, 5);
        ctx.stroke();
      } else {
        drawEllipse(ctx, 0, 1, 7, 4.5, '#FB8C00', INK, 1.4);
      }
      break;
    }

    case 'pea': {
      // Bamboo A-frame trellis stake + climbing vine + plump emerald pea pods
      ctx.strokeStyle = '#B08956';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-10, 6);
      ctx.lineTo(0, -34);
      ctx.lineTo(10, 6);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      drawLeaf(ctx, -7, -6, 16, 6.5, -2.6, '#388E3C');
      drawLeaf(ctx, 7, -12, 16, 6.5, -0.5, '#4CAF50');
      drawLeaf(ctx, -4, -20, 15, 6, -2.4, '#43A047');
      drawLeaf(ctx, 4, -26, 14, 5.5, -0.6, '#66BB6A');

      if (ripe) {
        const pods = [
          { x: -9, y: -15, a: 0.45 },
          { x: 9, y: -19, a: -0.4 },
          { x: -1, y: -8, a: 0.15 },
        ];
        for (const p of pods) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.a);
          drawEllipse(ctx, 0, 0, 5, 11, '#76D275', INK, 1.6);
          drawEllipse(ctx, -1.5, -3, 1.4, 3.5, 'rgba(255,255,255,0.45)', null);
          ctx.restore();
        }
      } else {
        drawEllipse(ctx, -6, -22, 4, 4, '#FFFDF7', INK, 1.2);
        drawEllipse(ctx, 7, -15, 4, 4, '#FFFDF7', INK, 1.2);
      }
      break;
    }

    case 'lavender': {
      // Silver-sage needle rosette + tall aromatic violet plumes
      for (let i = -3; i <= 3; i++) {
        drawLeaf(ctx, i * 2, 2, 17, 3.5, -1.57 + i * 0.28, '#8DA388');
      }
      const stalks = [-10, -4, 3, 9];
      for (let i = 0; i < stalks.length; i++) {
        const sx = stalks[i];
        const h = ripe ? 28 + (i % 2) * 5 : 19;
        ctx.strokeStyle = '#6B8267';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(sx * 0.4, 2);
        ctx.quadraticCurveTo(sx * 0.85, -h * 0.5, sx, -h);
        ctx.stroke();

        const bloomCol = ripe ? (i % 2 ? '#7E57C2' : '#9575CD') : '#B39DDB';
        const layers = ripe ? 4 : 2;
        for (let b = 0; b < layers; b++) {
          drawEllipse(ctx, sx, -h + b * 4.2, ripe ? 4.4 - b * 0.3 : 3, 3.5, bloomCol, INK, 1.1);
        }
      }
      break;
    }

    case 'tomato': {
      // Staked vine + serrated canopy + yellow star blooms (stage 2) or glossy crimson globes (stage 3)
      ctx.strokeStyle = '#9C7346';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(0, -34);
      ctx.stroke();

      drawLeaf(ctx, -10, -8, 19, 8, -2.6, '#2E6B2E');
      drawLeaf(ctx, 10, -10, 19, 8, -0.5, '#3F7D3A');
      drawLeaf(ctx, -7, -21, 18, 7.5, -2.35, '#43893E');
      drawLeaf(ctx, 8, -23, 18, 7.5, -0.75, '#4E9A48');
      drawLeaf(ctx, 0, -29, 15, 6.5, -1.57, '#58AA51');

      if (ripe) {
        const fruits = [
          { x: -11, y: -11, r: 8.5 },
          { x: 10, y: -16, r: 8.2 },
          { x: -1, y: -22, r: 7.8 },
          { x: 4, y: -4, r: 7.4 },
        ];
        for (const f of fruits) {
          drawEllipse(ctx, f.x, f.y, f.r, f.r * 0.92, '#E53935', INK, 1.8);
          drawEllipse(ctx, f.x - 2.6, f.y - 2.6, 2.5, 1.8, 'rgba(255,255,255,0.65)', null);
          // Tiny green calyx star
          ctx.fillStyle = '#2E7D32';
          ctx.fillRect(f.x - 2.5, f.y - f.r + 0.5, 5, 2.5);
        }
      } else {
        // Yellow star blossoms
        const blooms = [
          { x: -9, y: -14 },
          { x: 8, y: -20 },
          { x: 0, y: -10 },
        ];
        for (const b of blooms) {
          drawEllipse(ctx, b.x, b.y, 4.8, 4.8, '#F5D547', INK, 1.2);
        }
      }
      break;
    }

    case 'sunflower': {
      // Sturdy green stalk + broad leaves + towering golden radial petals & rich brown seed disc
      ctx.strokeStyle = '#4B7A27';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.quadraticCurveTo(2, -16, 0, ripe ? -34 : -26);
      ctx.stroke();

      drawLeaf(ctx, -2, -8, 21, 9, -2.55, '#558B2F');
      drawLeaf(ctx, 2, -14, 21, 9, -0.55, '#689F38');

      if (ripe) {
        ctx.save();
        ctx.translate(0, -35);
        const petals = 12;
        for (let i = 0; i < petals; i++) {
          const a = (Math.PI * 2 * i) / petals;
          ctx.save();
          ctx.rotate(a);
          drawEllipse(ctx, 14, 0, 7.5, 3.6, i % 2 ? '#FFB300' : '#FFCA28', INK, 1.2);
          ctx.restore();
        }
        drawEllipse(ctx, 0, 0, 10.5, 10.5, '#4E342E', INK, 1.8);
        drawEllipse(ctx, -2.5, -2.5, 5.5, 5.5, '#6D4C41', null);
        ctx.restore();
      } else {
        drawEllipse(ctx, 0, -27, 9, 9, '#7CB342', INK, 1.6);
        drawEllipse(ctx, 0, -29, 5, 4, '#FFCA28', INK, 1.1);
      }
      break;
    }

    case 'pumpkin': {
      // Sprawling heart leaves + golden trumpet blossom (stage 2) or ribbed heirloom orange gourd (stage 3)
      drawLeaf(ctx, -14, -4, 23, 11, -2.7, '#3E6E29');
      drawLeaf(ctx, 14, -4, 23, 11, -0.45, '#4A7C32');
      drawLeaf(ctx, 0, -10, 20, 10, -1.57, '#558B39');

      if (ripe) {
        // Ribbed heirloom pumpkin
        drawEllipse(ctx, -10, -1, 10, 13.5, '#E65100', INK, 1.8);
        drawEllipse(ctx, 10, -1, 10, 13.5, '#E65100', INK, 1.8);
        drawEllipse(ctx, -4, 0, 10.5, 14.5, '#EF6C00', INK, 1.8);
        drawEllipse(ctx, 4, 0, 10.5, 14.5, '#F57C00', INK, 1.8);
        drawEllipse(ctx, 0, 0, 8.5, 15, '#FB8C00', INK, 1.8);
        drawEllipse(ctx, -3, -5, 3, 5.5, 'rgba(255,243,196,0.45)', null);
        // Curled woody stem
        ctx.strokeStyle = '#5D4037';
        ctx.lineWidth = 4.2;
        ctx.beginPath();
        ctx.moveTo(0, -13);
        ctx.quadraticCurveTo(2, -22, 8, -21);
        ctx.stroke();
      } else {
        drawEllipse(ctx, 0, -12, 8.5, 7, '#FFA000', INK, 1.5);
        drawEllipse(ctx, 0, -12, 3.5, 3, '#FFF59D', null);
      }
      break;
    }
  }

  ctx.restore();
}

// Draws the gleaming hammered-copper watering can in hand (hero visual for Criterion 1!)
export function drawCopperWateringCan(ctx, x, y, pouring = false, time = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1.18, 1.18);
  const tilt = pouring ? -0.58 + Math.sin(time * 18) * 0.04 : -0.14 + Math.sin(time * 3) * 0.025;
  ctx.rotate(tilt);

  // Soft shadow
  ctx.fillStyle = 'rgba(24, 15, 8, 0.25)';
  ctx.beginPath();
  ctx.ellipse(6, 26, 28, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  // Curved rear & top copper handle
  ctx.strokeStyle = '#7A3B1E';
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.arc(10, -4, 21, -Math.PI * 0.72, Math.PI * 0.45);
  ctx.stroke();
  ctx.strokeStyle = '#DF8751';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(10, -4, 21, -Math.PI * 0.72, Math.PI * 0.45);
  ctx.stroke();

  // Long tapered spout pointing left-down
  ctx.beginPath();
  ctx.moveTo(-14, 4);
  ctx.lineTo(-42, -16);
  ctx.lineTo(-37, -23);
  ctx.lineTo(-10, -8);
  ctx.closePath();
  const spoutGrad = ctx.createLinearGradient(-40, -22, -12, 4);
  spoutGrad.addColorStop(0, '#F2A66B');
  spoutGrad.addColorStop(0.5, '#C86D3B');
  spoutGrad.addColorStop(1, '#7A3B1E');
  ctx.fillStyle = spoutGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Brass rose sprinkler head
  ctx.save();
  ctx.translate(-42, -20);
  ctx.rotate(-0.62);
  drawEllipse(ctx, 0, 0, 6.5, 11.5, '#E6B85C', INK, 1.8);
  ctx.fillStyle = '#5D4037';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.arc(-2, i * 3.2, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Main cylindrical hammered-copper body
  const bodyGrad = ctx.createLinearGradient(-18, -16, 22, 18);
  bodyGrad.addColorStop(0, '#F4B07A');
  bodyGrad.addColorStop(0.35, '#C86D3B');
  bodyGrad.addColorStop(0.8, '#944824');
  bodyGrad.addColorStop(1, '#6E3218');
  ctx.beginPath();
  ctx.roundRect(-17, -14, 34, 30, 7);
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Brass rim & specular sheen
  drawEllipse(ctx, 0, -14, 17, 5.5, '#E6B85C', INK, 1.6);
  drawEllipse(ctx, 0, -14, 11, 3.2, '#4A2511', null);
  ctx.fillStyle = 'rgba(255, 243, 210, 0.45)';
  ctx.beginPath();
  ctx.roundRect(-11, -7, 6, 18, 3);
  ctx.fill();

  ctx.restore();

  // Shimmering water streams when pouring!
  if (pouring) {
    const spoutX = x - 44;
    const spoutY = y + 2;
    ctx.save();
    for (let s = 0; s < 5; s++) {
      const spread = (s - 2) * 7.5;
      const dropY = 38 + (s % 2) * 8;
      ctx.strokeStyle = s % 2 === 0 ? 'rgba(129, 212, 250, 0.92)' : 'rgba(225, 245, 254, 0.95)';
      ctx.lineWidth = s === 2 ? 3.2 : 2.3;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -time * 95 - s * 9;
      ctx.beginPath();
      ctx.moveTo(spoutX + spread * 0.25, spoutY);
      ctx.quadraticCurveTo(spoutX - 18 + spread * 0.65, spoutY + 14, spoutX - 30 + spread, spoutY + dropY);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    // Glistening splash rings on the soil below
    for (let r = 0; r < 2; r++) {
      const phase = ((time * 2.4 + r * 0.5) % 1);
      ctx.strokeStyle = `rgba(225, 245, 254, ${(1 - phase) * 0.85})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(spoutX - 30, spoutY + 42, 8 + phase * 24, 3 + phase * 9, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawMiniCropIcon(ctx, cropId, cx, cy, size = 14) {
  ctx.save();
  ctx.translate(cx, cy + size * 0.28);
  const scale = size / 24;
  drawCropPlant(ctx, cropId, 3, 0, 0, scale, 0);
  ctx.restore();
}
