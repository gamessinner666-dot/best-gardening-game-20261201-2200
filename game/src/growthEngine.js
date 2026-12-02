// Growth simulation engine for Copperleaf Potager v2:
// Walkable gardener interactions, watering, sowing, composting, straw mulching,
// Glasshouse warmth, companion Lavender/Rosemary synergies, weather & overnight carryover.

import {
  CROP_BY_ID,
  CROPS,
  computeGrowthStage,
  getSeasonForDay,
  getWeatherForDay,
} from './cropsCatalog.js';
import { moveGardenerTowardBed } from './courtyardEcosystem.js';
import { getActiveOrder, getBasketSellValue } from './gardenState.js';

export function spawnParticles(state, x, y, color, count, kind = 'burst') {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.23;
    const speed = kind === 'water' ? 48 + (i % 4) * 24 : 42 + (i % 5) * 24;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed * (kind === 'water' ? 0.65 : 1),
      vy: kind === 'water' ? -32 - (i % 3) * 18 : Math.sin(angle) * speed - 34,
      life: 0.5 + (i % 4) * 0.14,
      maxLife: 0.9,
      size: kind === 'water' ? 3.4 + (i % 3) : 4.2 + (i % 3) * 1.4,
      color,
      kind,
    });
  }
}

export function spawnPopup(state, x, y, text, color = '#FFF8E1', accent = '#2A2118') {
  state.popups.push({
    x,
    y,
    text,
    color,
    accent,
    life: 1.6,
    maxLife: 1.6,
  });
}

export function setToast(state, text, duration = 2.8) {
  state.toast.text = text;
  state.toast.timer = duration;
}

export function hasAdjacentCrop(state, bed, targetCropId, minStage = 2) {
  for (const other of state.beds) {
    if (other.id === bed.id) continue;
    const dist = Math.abs(other.row - bed.row) + Math.abs(other.col - bed.col);
    if (dist === 1 && other.cropId === targetCropId && other.stage >= minStage) {
      return true;
    }
  }
  return false;
}

export function hasAdjacentLavender(state, bed) {
  return hasAdjacentCrop(state, bed, 'lavender', 2);
}

export function hasAdjacentRosemary(state, bed) {
  return hasAdjacentCrop(state, bed, 'rosemary', 2);
}

export function refillWateringCan(state, sound) {
  state.waterLevel = state.maxWater;
  const cx = state.barrelRect.x + state.barrelRect.w * 0.5;
  const cy = state.barrelRect.y + 24;
  state.gardener.targetX = cx + 44;
  state.gardener.targetY = cy + 28;
  state.gardener.facing = -1;
  spawnParticles(state, cx, cy, '#81D4FA', 14, 'water');
  spawnPopup(state, cx + 10, cy - 12, 'Can Full!', '#E1F5FE', '#1565C0');
  setToast(state, 'Refilled copper watering can at the mossy well & rain barrel.');
  if (sound) sound.playWater();
}

export function waterBed(state, bed, sound, cascadeRill = false) {
  if (state.waterLevel < 10) {
    setToast(state, 'Copper can is low — click the Rain Barrel or press R to refill!');
    return false;
  }
  moveGardenerTowardBed(state, bed);
  state.waterLevel = Math.max(0, state.waterLevel - 10);
  bed.moisture = Math.min(100, bed.moisture + 48);
  bed.wateredToday = true;
  bed.waterGlow = 1.0;
  bed.bounce = 0.55;
  state.pouringTimer = 0.72;
  state.pouringBedId = bed.id;

  // Copper Drip-Rill Cascade: pouring into a bed trickles bonus water along its row trough!
  let rillCount = 1;
  if (cascadeRill || bed.moisture >= 75) {
    state.activeRillRow = bed.row;
    state.rillTimer = 1.1;
    for (const neighbor of state.beds) {
      if (neighbor.row === bed.row && neighbor.id !== bed.id) {
        neighbor.moisture = Math.min(100, neighbor.moisture + 18);
        neighbor.wateredToday = true;
        neighbor.waterGlow = 0.75;
        rillCount++;
      }
    }
  }

  const cx = bed.x + bed.w * 0.5;
  const cy = bed.y + bed.h * 0.52;
  spawnParticles(state, cx, cy, '#81D4FA', 16, 'water');
  const msg = rillCount > 1 ? `Copper Rill → ${rillCount} Beds (${Math.round(bed.moisture)}%)` : `Moisture ${Math.round(bed.moisture)}%`;
  spawnPopup(state, bed.x + 86, bed.y - 6, msg, '#E1F5FE', '#1B4F72');
  if (sound) sound.playWater();
  return true;
}

export function applyCompost(state, bed, sound) {
  if (bed.compost >= 3) {
    setToast(state, 'This bed already has maximum compost tilth (3/3).');
    return false;
  }
  if (state.compostBags <= 0) {
    if (state.gold >= 8) {
      state.gold -= 8;
      state.compostBags += 1;
    } else {
      setToast(state, 'No compost left — harvest Trellis Peas or earn 8g.');
      return false;
    }
  }
  moveGardenerTowardBed(state, bed);
  state.compostBags -= 1;
  bed.compost = Math.min(3, bed.compost + 1);
  bed.bounce = 0.7;
  spawnParticles(state, bed.x + bed.w * 0.5, bed.y + bed.h * 0.5, '#8D6E63', 12, 'burst');
  spawnPopup(state, bed.x + 74, bed.y - 6, `Compost ${bed.compost}/3`, '#FFE082', '#3E2723');
  if (sound) sound.playPlant();
  return true;
}

export function applyMulch(state, bed, sound) {
  if (bed.mulched) {
    setToast(state, 'This bed is already lined with golden straw mulch.');
    return false;
  }
  if (state.mulchBales <= 0) {
    if (state.gold >= 10) {
      state.gold -= 10;
      state.mulchBales += 1;
    } else {
      setToast(state, 'Need 10g for a Straw Mulch bale.');
      return false;
    }
  }
  moveGardenerTowardBed(state, bed);
  state.mulchBales -= 1;
  bed.mulched = true;
  bed.bounce = 0.7;
  spawnParticles(state, bed.x + bed.w * 0.5, bed.y + bed.h * 0.5, '#F6C445', 14, 'burst');
  spawnPopup(state, bed.x + 76, bed.y - 6, 'Mulched (-50% dry)', '#FFF8E1', '#7A4F0B');
  if (sound) sound.playPlant();
  return true;
}

export function buySeedIfNeeded(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return false;
  if ((state.seeds[cropId] || 0) > 0) return true;
  if (state.gold >= crop.seedCost) {
    state.gold -= crop.seedCost;
    state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
    return true;
  }
  setToast(state, `Need ${crop.seedCost}g to buy ${crop.name} seeds.`);
  return false;
}

export function plantSeed(state, bed, cropId, sound) {
  if (bed.cropId) {
    if (bed.stage >= 3) return harvestBed(state, bed, sound);
    setToast(state, `Bed already growing ${CROP_BY_ID[bed.cropId].name}.`);
    return false;
  }
  if (!buySeedIfNeeded(state, cropId)) return false;

  moveGardenerTowardBed(state, bed);
  const crop = CROP_BY_ID[cropId];
  state.seeds[cropId] -= 1;
  bed.cropId = cropId;
  bed.daysGrown = 0;
  bed.stage = 0;
  bed.bounce = 0.85;

  spawnParticles(state, bed.x + bed.w * 0.5, bed.y + bed.h * 0.52, '#A5D6A7', 10, 'burst');
  spawnPopup(state, bed.x + 76, bed.y - 6, `Sowed ${crop.shortName}`, '#F1F8E9', '#2E7D32');
  if (sound) sound.playPlant();
  return true;
}

export function harvestBed(state, bed, sound) {
  if (!bed.cropId || bed.stage < 3) {
    setToast(state, 'Not ripe yet — keep soil watered and advance the day.');
    return false;
  }
  moveGardenerTowardBed(state, bed);
  const crop = CROP_BY_ID[bed.cropId];
  const { season } = getSeasonForDay(state.day);
  const compostBonus = bed.compost >= 2 ? 1 : 0;
  const qty = crop.yieldCount + compostBonus;
  const seasonMult = season.bonusCrops.includes(crop.id) ? 1.5 : 1.0;
  const companionMult = hasAdjacentLavender(state, bed) && crop.id !== 'lavender' ? 1.25 : 1.0;
  const value = Math.round(qty * crop.sellValue * seasonMult * companionMult);

  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + qty;
  state.todayHarvestLog[crop.id] = (state.todayHarvestLog[crop.id] || 0) + qty;
  bed.harvestedCount += 1;
  bed.bounce = 1.0;

  if (crop.restoresCompost) {
    bed.compost = Math.min(3, bed.compost + crop.restoresCompost);
  } else if (bed.compost > 0) {
    bed.compost -= 1;
  }

  if (crop.regrowDays > 0) {
    bed.daysGrown = Math.max(1, crop.growDays - crop.regrowDays);
    bed.stage = computeGrowthStage(crop.id, bed.daysGrown);
  } else {
    bed.cropId = null;
    bed.daysGrown = 0;
    bed.stage = 0;
  }

  const cx = bed.x + bed.w * 0.5;
  const cy = bed.y + bed.h * 0.45;
  spawnParticles(state, cx, cy, crop.accent, 18, 'burst');
  spawnParticles(state, cx, cy - 8, '#FFD54F', 10, 'sparkle');
  const tag = companionMult > 1 ? `+${qty} ${crop.shortName} (+25% Bee!)` : `+${qty} ${crop.shortName} (~${value}g)`;
  spawnPopup(state, bed.x + 88, bed.y - 8, tag, '#FFF8E1', '#6D2C00');
  setToast(state, `Harvested ${qty} ${crop.name} into your Harvest Basket!`);
  if (sound) sound.playHarvest();
  return true;
}

export function sellHarvestBasket(state, sound) {
  const value = getBasketSellValue(state);
  if (value <= 0) {
    setToast(state, 'Harvest ripe crops first to fill your basket.');
    return 0;
  }
  for (const crop of CROPS) {
    state.harvest[crop.id] = 0;
  }
  state.gold += value;
  state.totalEarned += value;
  state.todayGoldLog += value;
  spawnPopup(state, 1135, 686, `+${value}g Sold!`, '#FFF59D', '#5D4037');
  setToast(state, `Sold Harvest Basket at the Courtyard Market Stall for +${value}g!`);
  if (sound) sound.playCoin();
  return value;
}

export function canFulfillOrder(state, order) {
  if (!order || state.completedOrders[order.id]) return false;
  for (const [cropId, qty] of Object.entries(order.needs)) {
    if ((state.harvest[cropId] || 0) < qty) return false;
  }
  return true;
}

export function fulfillMarketOrder(state, sound) {
  const order = getActiveOrder(state);
  if (!canFulfillOrder(state, order)) {
    setToast(state, `Gather the requested crops for ${order.title} first.`);
    return false;
  }
  for (const [cropId, qty] of Object.entries(order.needs)) {
    state.harvest[cropId] -= qty;
  }
  state.completedOrders[order.id] = true;
  state.gold += order.reward;
  state.totalEarned += order.reward;
  state.todayGoldLog += order.reward;
  state.todayOrdersLog.push(order.title);
  state.compostBags += 2;
  state.mulchBales += 2;
  spawnPopup(state, 820, 96, `Order Complete +${order.reward}g!`, '#FFF59D', '#4E342E');
  setToast(state, `${order.title} delivered! +${order.reward}g, +2 Compost & +2 Mulch.`);
  if (sound) sound.playCoin();
  return true;
}

export function interactWithBed(state, bed, sound) {
  if (state.showLedger) return false;
  if (bed.cropId && bed.stage >= 3 && state.activeTool !== 'water' && state.activeTool !== 'compost' && state.activeTool !== 'mulch') {
    return harvestBed(state, bed, sound);
  }
  if (state.activeTool === 'water') return waterBed(state, bed, sound);
  if (state.activeTool === 'compost') return applyCompost(state, bed, sound);
  if (state.activeTool === 'mulch') return applyMulch(state, bed, sound);
  if (state.activeTool === 'harvest') return harvestBed(state, bed, sound);
  if (state.activeTool === 'seed') return plantSeed(state, bed, state.selectedSeed, sound);
  return false;
}

export function openDayEndLedger(state, sound) {
  let moistureSum = 0;
  let compostBeds = 0;
  let mulchedBeds = 0;
  let growingReady = 0;
  for (const bed of state.beds) {
    moistureSum += bed.moisture;
    if (bed.compost > 0) compostBeds++;
    if (bed.mulched) mulchedBeds++;
    if (bed.cropId && bed.moisture >= 28) growingReady++;
  }
  state.lastDaySummary = {
    dayEnded: state.day,
    harvestedToday: { ...state.todayHarvestLog },
    goldEarnedToday: state.todayGoldLog,
    ordersCompletedToday: [...state.todayOrdersLog],
    bedsGrown: growingReady,
    avgMoistureCarried: Math.round(moistureSum / state.beds.length),
    compostBedsCount: compostBeds,
    mulchedBedsCount: mulchedBeds,
    nextWeather: getWeatherForDay(Math.min(state.maxDays, state.day + 1)),
  };
  state.twilightMode = true;
  state.showLedger = true;
  if (sound) sound.playDayTurn();
}

export function beginNextDay(state, sound) {
  if (state.day >= state.maxDays) {
    state.yearComplete = true;
    state.showLedger = true;
    return;
  }
  state.day += 1;
  const weather = getWeatherForDay(state.day);
  let grownCount = 0;

  for (const bed of state.beds) {
    const crop = bed.cropId ? CROP_BY_ID[bed.cropId] : null;
    const frostBlocked = weather === 'frost' && !bed.inGlasshouse && !bed.mulched && crop && crop.favSeason !== 'autumn';
    if (crop && bed.moisture >= 28 && !frostBlocked) {
      const glassBoost = bed.inGlasshouse ? 0.25 : 0;
      const compostBoost = bed.compost >= 2 && bed.daysGrown < crop.growDays - 1 ? 0.25 : 0;
      bed.daysGrown = Math.min(crop.growDays, bed.daysGrown + 1 + glassBoost + compostBoost);
      bed.stage = computeGrowthStage(crop.id, bed.daysGrown);
      grownCount++;
    }

    // Persistent overnight soil moisture carryover shaped by row soil stratum!
    const baseEvap = weather === 'rain' ? -52 : weather === 'heatwave' ? 30 : weather === 'breeze' ? 20 : 15;
    const cropDraw = crop ? Math.round(crop.waterPerDay * 0.44) : 5;
    let totalLoss = Math.max(0, baseEvap + cropDraw - bed.compost * 3);
    totalLoss = Math.round(totalLoss * (bed.stratum ? bed.stratum.evapMult : 1.0));
    if (bed.mulched) totalLoss = Math.round(totalLoss * 0.5);
    if (hasAdjacentRosemary(state, bed)) totalLoss = Math.round(totalLoss * 0.65);

    bed.moisture = Math.max(8, Math.min(100, bed.moisture - totalLoss + (weather === 'rain' ? 54 : 0)));
    bed.wateredToday = weather === 'rain';
    bed.waterGlow = weather === 'rain' ? 0.6 : 0;
  }

  state.waterLevel = Math.min(state.maxWater, state.waterLevel + (weather === 'rain' ? 100 : 40));
  state.pouringTimer = 0;
  state.pouringBedId = -1;
  state.todayHarvestLog = {};
  state.todayGoldLog = 0;
  state.todayOrdersLog = [];
  state.twilightMode = false;
  state.showLedger = false;
  setToast(
    state,
    weather === 'rain'
      ? `Day ${state.day}: Gentle Rain soaked every bed! ${grownCount} crops grew overnight.`
      : weather === 'heatwave'
        ? `Day ${state.day}: Summer Heatwave! Straw Mulch & Rosemary shield soil moisture.`
        : `Day ${state.day} dawns bright — ${grownCount} watered crops grew overnight!`,
    3.2,
  );
  if (sound) sound.playDayTurn();
}

export function updateSimulation(state, dt) {
  state.time += dt;
  if (state.pouringTimer > 0) {
    state.pouringTimer = Math.max(0, state.pouringTimer - dt);
    if (state.pouringTimer === 0) state.pouringBedId = -1;
  }
  if (state.rillTimer > 0) {
    state.rillTimer = Math.max(0, state.rillTimer - dt);
    if (state.rillTimer === 0) state.activeRillRow = -1;
  }
  if (state.toast.timer > 0) {
    state.toast.timer = Math.max(0, state.toast.timer - dt);
  }
  for (const bed of state.beds) {
    if (bed.bounce > 0) bed.bounce = Math.max(0, bed.bounce - dt * 2.8);
    if (bed.waterGlow > 0) bed.waterGlow = Math.max(0, bed.waterGlow - dt * 1.4);
  }
  for (let i = state.particles.length - 1; i >= 0; i--) {
    const p = state.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += (p.kind === 'water' ? 180 : 120) * dt;
    p.life -= dt;
    if (p.life <= 0) state.particles.splice(i, 1);
  }
  for (let i = state.popups.length - 1; i >= 0; i--) {
    const pop = state.popups[i];
    pop.y -= 26 * dt;
    pop.life -= dt;
    if (pop.life <= 0) state.popups.splice(i, 1);
  }
}
