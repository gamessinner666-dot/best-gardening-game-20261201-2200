// Deterministic shot stager for capturing genuine, unedited browser renders
// across the 4-screenshot storytelling arc (?shot=cover|planting|harvest|ledger).

import { createInitialState } from './gardenState.js';
import {
  applyCompost,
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

function simulateMorningGarden() {
  const s = createInitialState();
  s.gold = 96;
  s.compostBags = 5;
  // Day 1: Plant early diverse crops across beds 0..9
  const planDay1 = [
    [0, 'tomato'],
    [1, 'sunflower'],
    [2, 'pumpkin'],
    [3, 'lavender'],
    [4, 'pea'],
    [5, 'carrot'],
    [6, 'radish'],
    [7, 'tomato'],
  ];
  for (const [id, cid] of planDay1) {
    s.seeds[cid] = Math.max(s.seeds[cid] || 0, 3);
    plantSeed(s, s.beds[id], cid, null);
    waterBed(s, s.beds[id], null);
    if (s.waterLevel < 25) refillWateringCan(s, null);
  }
  applyCompost(s, s.beds[0], null);
  applyCompost(s, s.beds[2], null);
  applyCompost(s, s.beds[5], null);
  return s;
}

export function stageDeterministicShot(shotName) {
  const s = simulateMorningGarden();

  if (shotName === 'planting') {
    // Shot 2: Early Spring Day 2 — fresh sprouts, composted beds, seed pouch active, dry vs wet contrast
    beginNextDay(s, null);
    s.seeds.pumpkin = 2;
    s.seeds.radish = 3;
    s.seeds.lavender = 2;
    plantSeed(s, s.beds[8], 'radish', null);
    plantSeed(s, s.beds[9], 'carrot', null);
    applyCompost(s, s.beds[8], null);
    waterBed(s, s.beds[8], null);
    s.beds[10].moisture = 24;
    s.beds[11].moisture = 22;
    s.activeTool = 'seed';
    s.selectedSeed = 'pumpkin';
    s.hoveredBedId = 8;
    s.pouringTimer = 0;
    s.particles = [];
    s.popups = [];
    updateSimulation(s, 0.25);
    return s;
  }

  // Advance to Summer Day 6 with staggered plantings so ALL 4 growth stages are visible!
  for (let d = 0; d < 5; d++) {
    for (const bed of s.beds) {
      if (bed.cropId && bed.moisture < 55) {
        if (s.waterLevel < 20) refillWateringCan(s, null);
        waterBed(s, bed, null);
      }
    }
    beginNextDay(s, null);
    if (d === 1) {
      // Day 3: harvest early radishes & plant fresh budding cohort
      if (s.beds[6].stage >= 3) harvestBed(s, s.beds[6], null);
      s.seeds.radish = 3;
      s.seeds.carrot = 3;
      s.seeds.sunflower = 2;
      plantSeed(s, s.beds[8], 'sunflower', null);
      plantSeed(s, s.beds[9], 'carrot', null);
    }
    if (d === 3) {
      // Day 5: plant fresh sprouts & seeds for rich multi-stage variety
      s.seeds.radish = 4;
      s.seeds.pea = 3;
      plantSeed(s, s.beds[6], 'radish', null);
      plantSeed(s, s.beds[10], 'pea', null);
    }
  }

  // Clear particles/popups from simulation ticks
  s.particles = [];
  s.popups = [];

  if (shotName === 'cover') {
    // Shot 1 (Hero Cover): Day 6 Summer — ALL 4 stages visible, copper watering can actively pouring!
    s.seeds.pumpkin = 2;
    s.seeds.tomato = 3;
    s.seeds.lavender = 2;
    plantSeed(s, s.beds[11], 'pumpkin', null); // Stage 0 fresh seeds!
    s.harvest.radish = 3;
    s.harvest.tomato = 2;
    s.harvest.carrot = 1;
    // Leave bed 10 & 11 dry-ish for vivid wet/dry soil contrast, water bed 6 mid-pour!
    s.beds[10].moisture = 24;
    s.beds[11].moisture = 22;
    s.beds[6].moisture = 46;
    s.activeTool = 'water';
    s.hoveredBedId = 6;
    refillWateringCan(s, null);
    s.particles = [];
    s.popups = [];
    waterBed(s, s.beds[6], null);
    s.pouringTimer = 0.55;
    s.pouringBedId = 6;
    s.time = 1.4;
    return s;
  }

  // Advance 1 more day to Day 7 for dramatic visible growth + full harvest action!
  for (const bed of s.beds) {
    if (bed.cropId && bed.moisture < 55) {
      if (s.waterLevel < 20) refillWateringCan(s, null);
      waterBed(s, bed, null);
    }
  }
  beginNextDay(s, null);
  s.particles = [];
  s.popups = [];

  if (shotName === 'harvest') {
    // Shot 3: Day 7 Golden Harvest — visibly grown beds + active harvest popups + brimming basket!
    s.activeTool = 'harvest';
    s.hoveredBedId = 2;
    s.pouringTimer = 0;
    s.pouringBedId = -1;
    s.harvest.radish = 2;
    s.harvest.carrot = 2;
    harvestBed(s, s.beds[0], null);
    harvestBed(s, s.beds[4], null);
    spawnParticles(s, s.beds[2].x + 106, s.beds[2].y + 62, '#FFD54F', 14, 'sparkle');
    spawnPopup(s, s.beds[2].x + 86, s.beds[2].y - 6, 'Heirloom Pumpkin Ripe!', '#FFF8E1', '#6D2C00');
    s.time = 2.1;
    return s;
  }

  if (shotName === 'ledger') {
    // Shot 4: Day 7 Dusk — Twilight lantern glow + clean Day-End Harvest & Soil Carryover Ledger!
    harvestBed(s, s.beds[0], null);
    harvestBed(s, s.beds[1], null);
    harvestBed(s, s.beds[3], null);
    sellHarvestBasket(s, null);
    s.particles = [];
    s.popups = [];
    openDayEndLedger(s, null);
    s.time = 3.0;
    return s;
  }

  return s;
}
