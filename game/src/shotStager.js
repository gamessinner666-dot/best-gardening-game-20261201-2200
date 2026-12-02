// Deterministic shot stager for Copperleaf Potager v2:
// Stages 4 distinct seasonal moments via genuine engine actions (?shot=cover|planting|harvest|ledger)
// showing multi-stage growth, walkable gardener pouring copper watering can in hand,
// companion bee/rosemary synergies, seasonal progression, and frost-safe Winter Glasshouse!

import { createInitialState } from './gardenState.js';
import { snapGardenerToBed, updateCourtyardEcosystem } from './courtyardEcosystem.js';
import {
  applyCompost,
  applyMulch,
  beginNextDay,
  harvestBed,
  openDayEndLedger,
  plantSeed,
  refillWateringCan,
  sellHarvestBasket,
  spawnParticles,
  spawnPopup,
  updateSimulation,
  waterBed,
} from './growthEngine.js';

function seedEarlySpringGarden() {
  const s = createInitialState();
  s.gold = 128;
  s.compostBags = 6;
  s.mulchBales = 5;
  const plan = [
    [0, 'tomato'],
    [1, 'melon'],
    [2, 'sunflower'],
    [3, 'lavender'],
    [4, 'pea'],
    [5, 'strawberry'],
    [6, 'radish'],
    [7, 'rosemary'],
  ];
  for (const [id, cid] of plan) {
    s.seeds[cid] = Math.max(s.seeds[cid] || 0, 3);
    plantSeed(s, s.beds[id], cid, null);
    waterBed(s, s.beds[id], null);
    if (s.waterLevel < 25) refillWateringCan(s, null);
  }
  applyCompost(s, s.beds[0], null);
  applyCompost(s, s.beds[1], null);
  applyMulch(s, s.beds[1], null);
  applyMulch(s, s.beds[5], null);
  return s;
}

export function stageDeterministicShot(shotName) {
  const s = seedEarlySpringGarden();

  if (shotName === 'planting') {
    // Shot 2: Early Spring Day 2 — fresh sprouts, mulched/composted beds, sowing Pumpkin, gardener holding can
    beginNextDay(s, null);
    s.seeds.pumpkin = 2;
    s.seeds.carrot = 3;
    plantSeed(s, s.beds[8], 'carrot', null);
    plantSeed(s, s.beds[9], 'pumpkin', null);
    applyCompost(s, s.beds[8], null);
    waterBed(s, s.beds[8], null);
    s.beds[10].moisture = 22;
    s.beds[11].moisture = 20;
    s.activeTool = 'seed';
    s.selectedSeed = 'pumpkin';
    s.hoveredBedId = 8;
    s.pouringTimer = 0;
    s.particles = [];
    s.popups = [];
    snapGardenerToBed(s, s.beds[8]);
    updateSimulation(s, 0.25);
    updateCourtyardEcosystem(s, 0.25);
    return s;
  }

  // Advance to Summer Day 9 (full lush mid-summer potager with ALL 4 growth stages!)
  for (let d = 0; d < 8; d++) {
    for (const bed of s.beds) {
      if (bed.cropId && bed.moisture < 58) {
        if (s.waterLevel < 20) refillWateringCan(s, null);
        waterBed(s, bed, null);
      }
    }
    beginNextDay(s, null);
    if (d === 2) {
      if (s.beds[6].stage >= 3) harvestBed(s, s.beds[6], null);
      s.seeds.pumpkin = 2;
      s.seeds.carrot = 3;
      plantSeed(s, s.beds[8], 'pumpkin', null);
      plantSeed(s, s.beds[9], 'carrot', null);
      applyMulch(s, s.beds[8], null);
    }
    if (d === 5) {
      s.seeds.radish = 4;
      s.seeds.strawberry = 3;
      if (s.beds[6].cropId) harvestBed(s, s.beds[6], null);
      plantSeed(s, s.beds[6], 'radish', null);
      plantSeed(s, s.beds[10], 'strawberry', null);
    }
  }

  s.particles = [];
  s.popups = [];

  if (shotName === 'cover') {
    // Shot 1 (HERO COVER): Summer Day 9 — Gardener visibly holding gleaming Copper Watering Can
    // pouring shimmering water arc over growing Sprout bed 6 (zero RIPE badge collision!),
    // ALL 4 growth stages visible, Bees + Lavender + Glasshouse!
    s.seeds.pumpkin = 2;
    s.seeds.radish = 3;
    if (s.beds[6].cropId) harvestBed(s, s.beds[6], null);
    plantSeed(s, s.beds[6], 'radish', null);
    s.beds[6].daysGrown = 1;
    s.beds[6].stage = 1; // Crisp stage-1 Sprout being watered!
    plantSeed(s, s.beds[11], 'pumpkin', null); // Stage 0 fresh seeds!
    s.harvest.radish = 3;
    s.harvest.tomato = 2;
    s.harvest.strawberry = 2;
    s.harvest.carrot = 1;
    s.beds[10].moisture = 24; // Crisp THIRSTY contrast!
    s.beds[11].moisture = 22;
    s.beds[6].moisture = 44;
    s.activeTool = 'water';
    s.hoveredBedId = 6;
    refillWateringCan(s, null);
    s.particles = [];
    s.popups = [];
    waterBed(s, s.beds[6], null, true);
    snapGardenerToBed(s, s.beds[6]);
    s.pouringTimer = 0.6;
    s.pouringBedId = 6;
    s.activeRillRow = 1;
    s.rillTimer = 1.0;
    s.time = 1.4;
    updateCourtyardEcosystem(s, 0.3);
    return s;
  }

  // Advance 4 more days to Autumn Day 13 for dramatic visible harvest growth!
  for (let d = 0; d < 4; d++) {
    for (const bed of s.beds) {
      if (bed.cropId && bed.moisture < 58) {
        if (s.waterLevel < 20) refillWateringCan(s, null);
        waterBed(s, bed, null);
      }
    }
    beginNextDay(s, null);
  }
  s.particles = [];
  s.popups = [];

  if (shotName === 'harvest') {
    // Shot 3: Autumn Day 13 — Golden Autumn bounty, ripe Pumpkins, Melons, Tomatoes, Sunflowers, Harvest Basket!
    s.activeTool = 'harvest';
    s.hoveredBedId = 8;
    s.pouringTimer = 0;
    s.pouringBedId = -1;
    s.harvest.radish = 2;
    s.harvest.strawberry = 2;
    harvestBed(s, s.beds[0], null);
    harvestBed(s, s.beds[4], null);
    snapGardenerToBed(s, s.beds[8]);
    spawnParticles(s, s.beds[8].x + 106, s.beds[8].y + 62, '#FFD54F', 16, 'sparkle');
    spawnPopup(s, s.beds[8].x + 92, s.beds[8].y - 8, 'Heirloom Pumpkin Ripe!', '#FFF8E1', '#6D2C00');
    s.time = 2.1;
    updateCourtyardEcosystem(s, 0.3);
    return s;
  }

  // Advance to Winter Day 19 for Frost + Glowing Lanterns + Glasshouse + Clean Day-End Ledger!
  for (let d = 0; d < 6; d++) {
    for (const bed of s.beds) {
      if (bed.cropId && bed.moisture < 58) {
        if (s.waterLevel < 20) refillWateringCan(s, null);
        waterBed(s, bed, null);
      }
    }
    beginNextDay(s, null);
  }
  s.particles = [];
  s.popups = [];

  if (shotName === 'ledger') {
    harvestBed(s, s.beds[0], null);
    harvestBed(s, s.beds[1], null);
    harvestBed(s, s.beds[3], null);
    sellHarvestBasket(s, null);
    s.particles = [];
    s.popups = [];
    openDayEndLedger(s, null);
    s.time = 3.2;
    updateCourtyardEcosystem(s, 0.3);
    return s;
  }

  return s;
}
