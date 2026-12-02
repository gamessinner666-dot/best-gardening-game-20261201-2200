// Living courtyard ecosystem: walkable straw-hat gardener kinematics,
// honeybee pollination orbits around blooming Lavender/Sunflowers,
// fluttering courtyard butterflies, and drifting golden pollen motes.

import { CROP_BY_ID } from './cropsCatalog.js';

export function createGardener(x, y) {
  return {
    x,
    y,
    targetX: x,
    targetY: y,
    facing: -1, // -1 left, 1 right
    walkPhase: 0,
    isMoving: false,
  };
}

export function moveGardenerTowardBed(state, bed) {
  if (!bed) return;
  // Stand neatly on the right or bottom-right rim of the bed so the watering can pours cleanly into the soil
  const standX = Math.min(1196, bed.x + bed.w - 14);
  const standY = bed.y + bed.h * 0.42;
  state.gardener.targetX = standX;
  state.gardener.targetY = standY;
  state.gardener.facing = -1;
}

export function snapGardenerToBed(state, bed) {
  if (!bed) return;
  state.gardener.x = Math.min(1196, bed.x + bed.w - 14);
  state.gardener.y = bed.y + bed.h * 0.42;
  state.gardener.targetX = state.gardener.x;
  state.gardener.targetY = state.gardener.y;
  state.gardener.facing = -1;
  state.gardener.isMoving = false;
}

export function createCourtyardWildlife() {
  const bees = [];
  for (let i = 0; i < 6; i++) {
    bees.push({
      phase: i * 1.15,
      speed: 1.8 + (i % 3) * 0.45,
      radiusX: 28 + (i % 3) * 10,
      radiusY: 16 + (i % 2) * 8,
      homeBedIndex: i % 12,
      x: 500 + i * 70,
      y: 260 + (i % 3) * 120,
    });
  }

  const butterflies = [
    { x: 240, y: 240, vx: 22, vy: 8, phase: 0.2, color: '#F6C445' },
    { x: 960, y: 490, vx: -19, vy: -9, phase: 2.1, color: '#F08A9B' },
    { x: 560, y: 615, vx: 16, vy: -7, phase: 4.0, color: '#81D4FA' },
  ];

  const pollenMotes = [];
  for (let i = 0; i < 22; i++) {
    pollenMotes.push({
      x: 120 + ((i * 173) % 1060),
      y: 130 + ((i * 97) % 540),
      speedX: 6 + (i % 4) * 3,
      speedY: -4 - (i % 3) * 2,
      size: 1.8 + (i % 3) * 0.8,
      phase: i * 0.7,
    });
  }

  return { bees, butterflies, pollenMotes };
}

export function updateCourtyardEcosystem(state, dt) {
  // Smooth walkable gardener movement
  const g = state.gardener;
  const dx = g.targetX - g.x;
  const dy = g.targetY - g.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 3) {
    const step = Math.min(dist, 260 * dt);
    g.x += (dx / dist) * step;
    g.y += (dy / dist) * step;
    if (Math.abs(dx) > 4) g.facing = dx < 0 ? -1 : 1;
    g.walkPhase += dt * 11;
    g.isMoving = true;
  } else {
    g.isMoving = false;
  }

  // Orbit honeybees around flowering Lavender / Sunflower beds (or hive if none blooming)
  const bloomingBeds = state.beds.filter((b) => {
    if (!b.cropId || b.stage < 2) return false;
    const crop = CROP_BY_ID[b.cropId];
    return Boolean(crop && (crop.attractsBees || b.stage >= 3));
  });

  for (let i = 0; i < state.bees.length; i++) {
    const bee = state.bees[i];
    bee.phase += dt * bee.speed;
    const targetBed = bloomingBeds.length > 0 ? bloomingBeds[i % bloomingBeds.length] : null;
    const cx = targetBed ? targetBed.x + targetBed.w * 0.5 : 886;
    const cy = targetBed ? targetBed.y + targetBed.h * 0.44 : 114;
    bee.x = cx + Math.cos(bee.phase) * bee.radiusX;
    bee.y = cy + Math.sin(bee.phase * 1.4) * bee.radiusY;
  }

  // Gentle fluttering butterflies across the courtyard
  for (const bf of state.butterflies) {
    bf.phase += dt * 7.5;
    bf.x += bf.vx * dt;
    bf.y += (bf.vy + Math.sin(bf.phase * 0.5) * 14) * dt;
    if (bf.x < 120 || bf.x > 1180) bf.vx = -bf.vx;
    if (bf.y < 145 || bf.y > 670) bf.vy = -bf.vy;
  }

  // Drifting golden sunlit pollen motes
  for (const m of state.pollenMotes) {
    m.phase += dt * 2.2;
    m.x += m.speedX * dt;
    m.y += m.speedY * dt;
    if (m.x > 1230) m.x = 60;
    if (m.y < 120) m.y = 675;
  }
}
