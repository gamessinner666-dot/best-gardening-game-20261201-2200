// Bespoke painterly Canvas 2D botanical sprites for all 10 heirloom crops across 4 stages,
// plus our walkable 3/4 Straw-Hat Gardener holding the gleaming Copper Watering Can in hand,
// honeybees, butterflies, and crisp HUD icons.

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
  ctx.fillStyle = 'rgba(24, 14, 8, 0.30)';
  ctx.beginPath();
  ctx.ellipse(3, 7, stage === 0 ? 12 : 20 + stage * 5, stage === 0 ? 5 : 9 + stage * 2, 0, 0, Math.PI * 2);
  ctx.fill();

  if (stage === 0) {
    ctx.fillStyle = '#361F10';
    ctx.beginPath();
    ctx.ellipse(0, 2, 15, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();
    const pipColor = cropId === 'pumpkin' || cropId === 'melon' ? '#F3E5AB' : cropId === 'sunflower' ? '#4E342E' : '#E0B973';
    drawEllipse(ctx, -6, 1, 3.4, 2.3, pipColor, INK, 1.1);
    drawEllipse(ctx, 1, -1, 3.4, 2.3, pipColor, INK, 1.1);
    drawEllipse(ctx, 6, 2, 3.4, 2.3, pipColor, INK, 1.1);
    ctx.restore();
    return;
  }

  ctx.rotate(sway * 0.04);

  if (stage === 1) {
    const leafCol = cropId === 'lavender' ? '#8DA388' : cropId === 'rosemary' ? '#6D9278' : '#5EA846';
    ctx.strokeStyle = '#3D6B2A';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(0, 4);
    ctx.quadraticCurveTo(2, -6, 0, -14);
    ctx.stroke();
    drawLeaf(ctx, 0, -10, 17, 7, -2.55, leafCol);
    drawLeaf(ctx, 0, -10, 17, 7, -0.58, '#74BE56');
    if (cropId === 'pumpkin' || cropId === 'melon' || cropId === 'sunflower') {
      drawLeaf(ctx, 0, -13, 13, 6.5, -1.57, '#8BC34A');
    }
    ctx.restore();
    return;
  }

  const ripe = stage >= 3;

  switch (cropId) {
    case 'radish': {
      drawLeaf(ctx, -3, -6, 24, 9.5, -2.4, '#3F7D34');
      drawLeaf(ctx, 3, -6, 24, 9.5, -0.75, '#5FA347');
      drawLeaf(ctx, 0, -9, 26, 9, -1.57, '#6DB852');
      if (ripe) {
        drawEllipse(ctx, 0, 1, 15, 14, '#C2185B', INK, 2);
        ctx.beginPath();
        ctx.arc(0, 7.5, 7.5, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.fillStyle = '#FFFDF7';
        ctx.fill();
        drawEllipse(ctx, -5, -3.5, 3.8, 2.4, 'rgba(255,255,255,0.55)', null);
      } else {
        drawEllipse(ctx, 0, 2, 9, 7.5, '#D85A86', INK, 1.5);
      }
      break;
    }

    case 'strawberry': {
      // Lush trifoliate bush + white blossoms or cascading crimson berries!
      const leaves = [-2.7, -2.15, -1.57, -1.0, -0.45];
      for (let i = 0; i < leaves.length; i++) {
        drawLeaf(ctx, 0, -4, 24, 10, leaves[i], i % 2 ? '#3E8236' : '#559E45');
      }
      if (ripe) {
        const berries = [
          { x: -12, y: 2 },
          { x: 11, y: 3 },
          { x: 0, y: 8 },
          { x: -4, y: -6 },
          { x: 6, y: -5 },
        ];
        for (const b of berries) {
          ctx.beginPath();
          ctx.moveTo(b.x - 6, b.y - 3);
          ctx.quadraticCurveTo(b.x, b.y - 8, b.x + 6, b.y - 3);
          ctx.quadraticCurveTo(b.x + 5, b.y + 6, b.x, b.y + 9);
          ctx.quadraticCurveTo(b.x - 5, b.y + 6, b.x - 6, b.y - 3);
          ctx.fillStyle = '#D81B43';
          ctx.fill();
          ctx.strokeStyle = INK;
          ctx.lineWidth = 1.6;
          ctx.stroke();
          ctx.fillStyle = '#FFE082';
          ctx.fillRect(b.x - 2, b.y - 1, 1.6, 1.6);
          ctx.fillRect(b.x + 1.5, b.y + 1, 1.6, 1.6);
        }
      } else {
        const blooms = [[-9, -6], [8, -7], [0, 1]];
        for (const [bx, by] of blooms) {
          drawEllipse(ctx, bx, by, 5.5, 5.5, '#FFFDF7', INK, 1.2);
          drawEllipse(ctx, bx, by, 2.2, 2.2, '#FFB300', null);
        }
      }
      break;
    }

    case 'carrot': {
      const fernAngles = [-2.55, -2.05, -1.57, -1.08, -0.6];
      for (let i = 0; i < fernAngles.length; i++) {
        drawLeaf(ctx, 0, -5, ripe ? 27 : 20, 6.5, fernAngles[i], i % 2 ? '#7CB342' : '#558B2F');
      }
      if (ripe) {
        ctx.beginPath();
        ctx.moveTo(-13, -2);
        ctx.quadraticCurveTo(0, -11, 13, -2);
        ctx.lineTo(5.5, 12);
        ctx.quadraticCurveTo(0, 15, -5.5, 12);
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
        ctx.lineTo(5, 1);
        ctx.moveTo(-4, 6);
        ctx.lineTo(5, 6);
        ctx.stroke();
      } else {
        drawEllipse(ctx, 0, 1, 7.5, 5, '#FB8C00', INK, 1.4);
      }
      break;
    }

    case 'pea': {
      ctx.strokeStyle = '#B08956';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(-12, 7);
      ctx.lineTo(0, -36);
      ctx.lineTo(12, 7);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      drawLeaf(ctx, -8, -7, 18, 7.5, -2.6, '#388E3C');
      drawLeaf(ctx, 8, -13, 18, 7.5, -0.5, '#4CAF50');
      drawLeaf(ctx, -5, -21, 16, 6.5, -2.4, '#43A047');
      drawLeaf(ctx, 5, -27, 15, 6, -0.6, '#66BB6A');

      if (ripe) {
        const pods = [
          { x: -10, y: -15, a: 0.45 },
          { x: 10, y: -20, a: -0.4 },
          { x: -1, y: -8, a: 0.15 },
          { x: 4, y: -28, a: -0.2 },
        ];
        for (const p of pods) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.a);
          drawEllipse(ctx, 0, 0, 5.4, 11.5, '#76D275', INK, 1.6);
          drawEllipse(ctx, -1.5, -3, 1.5, 3.8, 'rgba(255,255,255,0.45)', null);
          ctx.restore();
        }
      } else {
        drawEllipse(ctx, -6, -22, 4.5, 4.5, '#FFFDF7', INK, 1.2);
        drawEllipse(ctx, 7, -15, 4.5, 4.5, '#FFFDF7', INK, 1.2);
      }
      break;
    }

    case 'rosemary': {
      // Fragrant evergreen pine-needle shrub with pale blue blossoms
      const sprigs = [-2.55, -2.15, -1.8, -1.57, -1.32, -1.0, -0.6];
      for (let i = 0; i < sprigs.length; i++) {
        drawLeaf(ctx, 0, 4, ripe ? 28 : 20, 5.5, sprigs[i], i % 2 ? '#4D7C5F' : '#6A9B7C');
      }
      if (ripe) {
        const buds = [[-11, -15], [-3, -23], [7, -21], [13, -12], [1, -11]];
        for (const [bx, by] of buds) {
          drawEllipse(ctx, bx, by, 3.6, 3.6, '#90CAF9', INK, 1.1);
        }
      }
      break;
    }

    case 'lavender': {
      for (let i = -3; i <= 3; i++) {
        drawLeaf(ctx, i * 2.2, 3, 19, 4, -1.57 + i * 0.28, '#8DA388');
      }
      const stalks = [-12, -5, 2, 10];
      for (let i = 0; i < stalks.length; i++) {
        const sx = stalks[i];
        const h = ripe ? 31 + (i % 2) * 5 : 20;
        ctx.strokeStyle = '#6B8267';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(sx * 0.4, 3);
        ctx.quadraticCurveTo(sx * 0.85, -h * 0.5, sx, -h);
        ctx.stroke();

        const bloomCol = ripe ? (i % 2 ? '#7E57C2' : '#9575CD') : '#B39DDB';
        const layers = ripe ? 4 : 2;
        for (let b = 0; b < layers; b++) {
          drawEllipse(ctx, sx, -h + b * 4.5, ripe ? 4.8 - b * 0.3 : 3.2, 3.8, bloomCol, INK, 1.1);
        }
      }
      break;
    }

    case 'tomato': {
      ctx.strokeStyle = '#9C7346';
      ctx.lineWidth = 4.4;
      ctx.beginPath();
      ctx.moveTo(0, 7);
      ctx.lineTo(0, -36);
      ctx.stroke();

      drawLeaf(ctx, -11, -8, 22, 9, -2.6, '#2E6B2E');
      drawLeaf(ctx, 11, -10, 22, 9, -0.5, '#3F7D3A');
      drawLeaf(ctx, -8, -22, 20, 8.5, -2.35, '#43893E');
      drawLeaf(ctx, 9, -24, 20, 8.5, -0.75, '#4E9A48');
      drawLeaf(ctx, 0, -31, 17, 7.5, -1.57, '#58AA51');

      if (ripe) {
        const fruits = [
          { x: -12, y: -11, r: 9.2 },
          { x: 11, y: -16, r: 8.8 },
          { x: -1, y: -23, r: 8.4 },
          { x: 4, y: -3, r: 8.0 },
        ];
        for (const f of fruits) {
          drawEllipse(ctx, f.x, f.y, f.r, f.r * 0.92, '#E53935', INK, 1.8);
          drawEllipse(ctx, f.x - 2.8, f.y - 2.8, 2.7, 2.0, 'rgba(255,255,255,0.65)', null);
          ctx.fillStyle = '#2E7D32';
          ctx.fillRect(f.x - 2.5, f.y - f.r + 0.5, 5, 2.5);
        }
      } else {
        const blooms = [[-10, -14], [9, -20], [0, -10]];
        for (const [bx, by] of blooms) {
          drawEllipse(ctx, bx, by, 5.2, 5.2, '#F5D547', INK, 1.2);
        }
      }
      break;
    }

    case 'sunflower': {
      ctx.strokeStyle = '#4B7A27';
      ctx.lineWidth = 5.4;
      ctx.beginPath();
      ctx.moveTo(0, 7);
      ctx.quadraticCurveTo(2, -16, 0, ripe ? -36 : -27);
      ctx.stroke();

      drawLeaf(ctx, -2, -8, 23, 10, -2.55, '#558B2F');
      drawLeaf(ctx, 2, -15, 23, 10, -0.55, '#689F38');

      if (ripe) {
        ctx.save();
        ctx.translate(0, -37);
        const petals = 12;
        for (let i = 0; i < petals; i++) {
          const a = (Math.PI * 2 * i) / petals;
          ctx.save();
          ctx.rotate(a);
          drawEllipse(ctx, 15, 0, 8.2, 4.0, i % 2 ? '#FFB300' : '#FFD54F', INK, 1.2);
          ctx.restore();
        }
        drawEllipse(ctx, 0, 0, 11.2, 11.2, '#4E342E', INK, 1.8);
        drawEllipse(ctx, -2.5, -2.5, 5.8, 5.8, '#6D4C41', null);
        ctx.restore();
      } else {
        drawEllipse(ctx, 0, -28, 9.5, 9.5, '#7CB342', INK, 1.6);
        drawEllipse(ctx, 0, -30, 5.2, 4.2, '#FFCA28', INK, 1.1);
      }
      break;
    }

    case 'melon': {
      // Sprawling vine leaves + glossy emerald-striped summer melon!
      drawLeaf(ctx, -16, -4, 24, 11, -2.7, '#387A30');
      drawLeaf(ctx, 16, -4, 24, 11, -0.45, '#4A9340');
      drawLeaf(ctx, 0, -11, 21, 10, -1.57, '#5BA34E');
      if (ripe) {
        drawEllipse(ctx, 0, 1, 17, 14, '#2E7D32', INK, 2);
        // Pale lime heirloom stripes
        ctx.strokeStyle = '#9CCC65';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.arc(0, 1, 11, -1.1, 1.1);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 1, 11, Math.PI - 1.1, Math.PI + 1.1);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(0, 14);
        ctx.stroke();
        drawEllipse(ctx, -5, -4, 3.6, 2.2, 'rgba(255,255,255,0.45)', null);
      } else {
        drawEllipse(ctx, 0, -11, 7.5, 6.5, '#FFEE58', INK, 1.4);
      }
      break;
    }

    case 'pumpkin': {
      drawLeaf(ctx, -16, -4, 25, 12, -2.7, '#3E6E29');
      drawLeaf(ctx, 16, -4, 25, 12, -0.45, '#4A7C32');
      drawLeaf(ctx, 0, -11, 22, 11, -1.57, '#558B39');

      if (ripe) {
        drawEllipse(ctx, -11, -1, 11, 14.5, '#E65100', INK, 1.8);
        drawEllipse(ctx, 11, -1, 11, 14.5, '#E65100', INK, 1.8);
        drawEllipse(ctx, -4.5, 0, 11.5, 15.5, '#EF6C00', INK, 1.8);
        drawEllipse(ctx, 4.5, 0, 11.5, 15.5, '#F57C00', INK, 1.8);
        drawEllipse(ctx, 0, 0, 9.2, 16, '#FB8C00', INK, 1.8);
        drawEllipse(ctx, -3, -5, 3.2, 6, 'rgba(255,243,196,0.45)', null);
        ctx.strokeStyle = '#5D4037';
        ctx.lineWidth = 4.4;
        ctx.beginPath();
        ctx.moveTo(0, -14);
        ctx.quadraticCurveTo(2, -23, 9, -22);
        ctx.stroke();
      } else {
        drawEllipse(ctx, 0, -12, 9, 7.5, '#FFA000', INK, 1.5);
        drawEllipse(ctx, 0, -12, 3.8, 3.2, '#FFF59D', null);
      }
      break;
    }
  }

  ctx.restore();
}

export function drawCopperWateringCan(ctx, x, y, pouring = false, time = 0, scale = 1.05) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const tilt = pouring ? -0.58 + Math.sin(time * 18) * 0.04 : -0.14 + Math.sin(time * 3) * 0.025;
  ctx.rotate(tilt);

  // Rear & top copper handle
  ctx.strokeStyle = '#7A3B1E';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(9, -3, 19, -Math.PI * 0.72, Math.PI * 0.45);
  ctx.stroke();
  ctx.strokeStyle = '#DF8751';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(9, -3, 19, -Math.PI * 0.72, Math.PI * 0.45);
  ctx.stroke();

  // Tapered copper spout
  ctx.beginPath();
  ctx.moveTo(-13, 4);
  ctx.lineTo(-40, -15);
  ctx.lineTo(-35, -22);
  ctx.lineTo(-9, -7);
  ctx.closePath();
  const spoutGrad = ctx.createLinearGradient(-38, -21, -11, 4);
  spoutGrad.addColorStop(0, '#F2A66B');
  spoutGrad.addColorStop(0.5, '#C86D3B');
  spoutGrad.addColorStop(1, '#7A3B1E');
  ctx.fillStyle = spoutGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.stroke();

  // Brass rose sprinkler head
  ctx.save();
  ctx.translate(-40, -19);
  ctx.rotate(-0.62);
  drawEllipse(ctx, 0, 0, 6, 11, '#E6B85C', INK, 1.7);
  ctx.restore();

  // Main cylindrical hammered-copper body
  const bodyGrad = ctx.createLinearGradient(-16, -15, 20, 17);
  bodyGrad.addColorStop(0, '#F4B07A');
  bodyGrad.addColorStop(0.35, '#C86D3B');
  bodyGrad.addColorStop(0.8, '#944824');
  bodyGrad.addColorStop(1, '#6E3218');
  ctx.beginPath();
  ctx.roundRect(-16, -13, 32, 28, 7);
  ctx.fillStyle = bodyGrad;
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.stroke();

  drawEllipse(ctx, 0, -13, 16, 5, '#E6B85C', INK, 1.5);
  drawEllipse(ctx, 0, -13, 10, 3, '#4A2511', null);
  ctx.fillStyle = 'rgba(255, 243, 210, 0.45)';
  ctx.beginPath();
  ctx.roundRect(-10, -6, 5.5, 16, 3);
  ctx.fill();

  ctx.restore();

  // Shimmering water arc & splash ripples when pouring!
  if (pouring) {
    const spoutX = x - 44 * scale;
    const spoutY = y + 2 * scale;
    ctx.save();
    for (let s = 0; s < 5; s++) {
      const spread = (s - 2) * 8;
      const dropY = 44 + (s % 2) * 8;
      ctx.strokeStyle = s % 2 === 0 ? 'rgba(129, 212, 250, 0.94)' : 'rgba(225, 245, 254, 0.96)';
      ctx.lineWidth = s === 2 ? 3.4 : 2.4;
      ctx.setLineDash([7, 5]);
      ctx.lineDashOffset = -time * 95 - s * 9;
      ctx.beginPath();
      ctx.moveTo(spoutX + spread * 0.22, spoutY);
      ctx.quadraticCurveTo(spoutX - 20 + spread * 0.65, spoutY + 15, spoutX - 34 + spread, spoutY + dropY);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    for (let r = 0; r < 2; r++) {
      const phase = ((time * 2.4 + r * 0.5) % 1);
      ctx.strokeStyle = `rgba(225, 245, 254, ${(1 - phase) * 0.9})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(spoutX - 34, spoutY + 48, 9 + phase * 26, 3.5 + phase * 9.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// Walkable 3/4 Straw-Hat Gardener Character holding the Copper Watering Can IN HAND!
export function drawGardenerCharacter(ctx, state) {
  const g = state.gardener;
  const pouring = state.pouringTimer > 0;
  const bob = g.isMoving ? Math.abs(Math.sin(g.walkPhase)) * -4 : Math.sin(state.time * 2.6) * -1.4;

  ctx.save();
  ctx.translate(g.x, g.y + bob);

  // Soft oval ground shadow
  ctx.fillStyle = 'rgba(26, 18, 10, 0.30)';
  ctx.beginPath();
  ctx.ellipse(2, 24 - bob, 20, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  // Leather gardening boots
  const stride = g.isMoving ? Math.sin(g.walkPhase) * 4 : 0;
  drawEllipse(ctx, -6 + stride, 21, 5.5, 4, '#5D3A1A', INK, 1.6);
  drawEllipse(ctx, 6 - stride, 21, 5.5, 4, '#5D3A1A', INK, 1.6);

  // Cream linen tunic & sage-linen apron with pocket
  ctx.fillStyle = '#F4ECDC';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.roundRect(-13, -6, 26, 25, 8);
  ctx.fill();
  ctx.stroke();

  // Sage-linen apron
  ctx.fillStyle = '#6F8F6B';
  ctx.beginPath();
  ctx.roundRect(-10, -2, 20, 21, 6);
  ctx.fill();
  ctx.stroke();
  // Apron pocket & wooden trowel handle peeking out
  ctx.fillStyle = '#5B7A57';
  ctx.beginPath();
  ctx.roundRect(-6, 7, 12, 8, 3);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Warm sunlit head & rosy cheeks
  drawEllipse(ctx, 0, -15, 11.5, 11, '#F6CBA5', INK, 1.9);
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-4, -15, 1.6, 0, Math.PI * 2);
  ctx.arc(3.5, -15, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Rosy cheeks & gentle smile
  ctx.fillStyle = 'rgba(232, 111, 120, 0.45)';
  ctx.beginPath();
  ctx.arc(-6.5, -12.5, 2.3, 0, Math.PI * 2);
  ctx.arc(6, -12.5, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6D3B26';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, -12.5, 3.2, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  // Wide woven straw sunhat with burnt-sienna ribbon!
  drawEllipse(ctx, 0, -23, 21, 6.8, '#E5B869', INK, 1.9);
  ctx.fillStyle = '#D9A754';
  ctx.beginPath();
  ctx.arc(0, -23, 11, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  // Burnt-sienna ribbon band
  ctx.fillStyle = '#B4532A';
  ctx.fillRect(-10.5, -26.5, 21, 3.6);

  // Articulated arm holding the gleaming Copper Watering Can IN HAND!
  ctx.strokeStyle = '#F4ECDC';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-10, -1);
  ctx.lineTo(-22, pouring ? 4 : 7);
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  drawEllipse(ctx, -23, pouring ? 5 : 8, 4.2, 4, '#F6CBA5', INK, 1.5);

  ctx.restore();

  // Draw the gleaming Copper Watering Can right in the gardener's hand!
  const canX = g.x - 30;
  const canY = g.y + bob + (pouring ? 2 : 10);
  drawCopperWateringCan(ctx, canX, canY, pouring, state.time, 1.04);
}

export function drawHoneybee(ctx, x, y, phase) {
  ctx.save();
  ctx.translate(x, y);
  const flap = Math.sin(phase * 14) * 3.5;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.ellipse(-2, -4.5 + flap * 0.3, 4.2, 2.2, -0.4, 0, Math.PI * 2);
  ctx.ellipse(2, -4.5 - flap * 0.3, 4.2, 2.2, 0.4, 0, Math.PI * 2);
  ctx.fill();
  drawEllipse(ctx, 0, 0, 5.2, 3.4, '#FFD54F', INK, 1.2);
  ctx.fillStyle = INK;
  ctx.fillRect(-2, -3, 1.8, 6);
  ctx.fillRect(1.2, -3, 1.8, 6);
  ctx.restore();
}

export function drawButterfly(ctx, x, y, phase, color) {
  ctx.save();
  ctx.translate(x, y);
  const spread = 0.45 + Math.abs(Math.sin(phase)) * 0.65;
  ctx.fillStyle = color;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(-5 * spread, -2, 6 * spread, 4.5, -0.35, 0, Math.PI * 2);
  ctx.ellipse(5 * spread, -2, 6 * spread, 4.5, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.fillRect(-1, -4, 2, 7);
  ctx.restore();
}

export function drawMiniCropIcon(ctx, cropId, cx, cy, size = 14) {
  ctx.save();
  ctx.translate(cx, cy + size * 0.28);
  const scale = size / 25;
  drawCropPlant(ctx, cropId, 3, 0, 0, scale, 0);
  ctx.restore();
}
