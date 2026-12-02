// Growth simulation engine: planting, watering, composting, harvesting,
// soil moisture & compost carryover across days, weather effects, and market orders.

import {
  CROP_BY_ID,
  CROPS,
  computeGrowthStage,
  getSeasonForDay,
  getWeatherForDay,
} from './cropsCatalog.js';
import { BED_COLS, BED_ROWS, getActiveOrder, getBasketSellValue } from './gardenState.js';

export function spawnParticles(state, x, y, color, count, kind = 'burst') {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (i % 3) * 0.23;
    const speed = kind === 'water' ? 45 + (i % 4) * 24 : 38 + (i % 5) * 22;
    state.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed * (kind === 'water' ? 0.65 : 1),
      vy: kind === 'water' ? -30 - (i % 3) * 18 : Math.sin(angle) * speed - 30,
      life: 0.45 + (i % 4) * 0.14,
      maxLife: 0.85,
      size: kind === 'water' ? 3.2 + (i % 3) : 4 + (i % 3) * 1.4,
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
    life: 1.5,
    maxLife: 1.5,
  });
}

export function setToast(state, text, duration = 2.6) {
  state.toast.text = text;
  state.toast.timer = duration;
}

export function hasAdjacentLavender(state, bed) {
  for (const other of state.beds) {
    if (other.id === bed.id) continue;
    const dist = Math.abs(other.row - bed.row) + Math.abs(other.col - bed.col);
    if (dist === 1 && other.cropId === 'lavender' && other.stage >= 2) {
      return true;
    }
  }
  return false;
}

export function refillWateringCan(state, sound) {
  state.waterLevel = state.maxWater;
  const cx = state.barrelRect.x + state.barrelRect.w * 0.5;
  const cy = state.barrelRect.y + 24;
  spawnParticles(state, cx, cy, '#81D4FA', 12, 'water');
  spawnPopup(state, cx, cy - 10, 'Can Full!', '#E1F5FE', '#1565C0');
  setToast(state, 'Refilled copper watering can at the rain barrel.');
  if (sound) sound.playWater();
}

export function waterBed(state, bed, sound) {
  if (state.waterLevel < 12) {
    setToast(state, 'Watering can is low — click the Rain Barrel or press R to refill!');
    return false;
  }
  state.waterLevel = Math.max(0, state.waterLevel - 12);
  bed.moisture = Math.min(100, bed.moisture + 46);
  bed.wateredToday = true;
  bed.waterGlow = 1.0;
  bed.bounce = 0.5;
  state.pouringTimer = 0.65;
  state.pouringBedId = bed.id;

  const cx = bed.x + bed.w * 0.5;
  const cy = bed.y + bed.h * 0.52;
  spawnParticles(state, cx, cy, '#81D4FA', 14, 'water');
  spawnPopup(state, bed.x + 66, bed.y - 4, `Moisture ${Math.round(bed.moisture)}%`, '#E1F5FE', '#1B4F72');
  if (sound) sound.playWater();
  return true;
}

export function applyCompost(state, bed, sound) {
  if (bed.compost >= 3) {
    setToast(state, 'This bed already has maximum rich compost tilth (3/3).');
    return false;
  }
  if (state.compostBags <= 0) {
    if (state.gold >= 8) {
      state.gold -= 8;
      state.compostBags += 1;
    } else {
      setToast(state, 'No compost bags left (harvest Trellis Peas or earn 8g).');
      return false;
    }
  }
  state.compostBags -= 1;
  bed.compost = Math.min(3, bed.compost + 1);
  bed.bounce = 0.7;
  const cx = bed.x + bed.w * 0.5;
  const cy = bed.y + bed.h * 0.5;
  spawnParticles(state, cx, cy, '#8D6E63', 12, 'burst');
  spawnPopup(state, cx, bed.y + 20, `Compost ${bed.compost}/3`, '#FFE082', '#3E2723');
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
    if (bed.stage >= 3) {
      return harvestBed(state, bed, sound);
    }
    setToast(state, `Bed already growing ${CROP_BY_ID[bed.cropId].name}.`);
    return false;
  }
  if (!buySeedIfNeeded(state, cropId)) return false;

  const crop = CROP_BY_ID[cropId];
  state.seeds[cropId] -= 1;
  bed.cropId = cropId;
  bed.daysGrown = 0;
  bed.stage = 0;
  bed.bounce = 0.85;

  const cx = bed.x + bed.w * 0.5;
  const cy = bed.y + bed.h * 0.52;
  spawnParticles(state, cx, cy, '#A5D6A7', 10, 'burst');
  spawnPopup(state, cx, bed.y + 18, `Planted ${crop.shortName}`, '#F1F8E9', '#2E7D32');
  if (sound) sound.playPlant();
  return true;
}

export function harvestBed(state, bed, sound) {
  if (!bed.cropId || bed.stage < 3) {
    setToast(state, 'Not ripe yet — keep soil watered and advance the day.');
    return false;
  }
  const crop = CROP_BY_ID[bed.cropId];
  const { season } = getSeasonForDay(state.day);
  const compostBonus = bed.compost >= 2 ? 1 : 0;
  const qty = crop.yieldCount + compostBonus;
  const seasonMult = crop.favSeason === season.id ? 1.3 : 1.0;
  const companionMult = hasAdjacentLavender(state, bed) && crop.id !== 'lavender' ? 1.25 : 1.0;
  const value = Math.round(qty * crop.sellValue * seasonMult * companionMult);

  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + qty;
  state.todayHarvestLog[crop.id] = (state.todayHarvestLog[crop.id] || 0) + qty;
  bed.harvestedCount += 1;
  bed.bounce = 1.0;

  // Trellis Pea restores compost; other crops draw 1 compost when rich
  if (crop.restoresCompost) {
    bed.compost = Math.min(3, bed.compost + crop.restoresCompost);
  } else if (bed.compost > 0) {
    bed.compost -= 1;
  }

  // Multi-harvest crops regrow cleanly; annual crops clear the bed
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
  spawnParticles(state, cx, cy, crop.accent, 16, 'burst');
  spawnParticles(state, cx, cy - 8, '#FFD54F', 8, 'sparkle');
  const tag = companionMult > 1 ? `+${qty} ${crop.shortName} (+25%!)` : `+${qty} ${crop.shortName} (~${value}g)`;
  spawnPopup(state, bed.x + 86, bed.y - 6, tag, '#FFF8E1', '#6D2C00');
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
  spawnPopup(state, 1080, 690, `+${value}g Sold!`, '#FFF59D', '#5D4037');
  setToast(state, `Sold Harvest Basket at the Courtyard Market for +${value}g!`);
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
  spawnPopup(state, 820, 96, `Order Complete +${order.reward}g!`, '#FFF59D', '#4E342E');
  setToast(state, `${order.title} delivered! +${order.reward}g & +2 Compost Bags.`);
  if (sound) sound.playCoin();
  return true;
}

export function interactWithBed(state, bed, sound) {
  if (state.showLedger) return false;
  // Smart harvest: clicking a ripe bed with harvest or seed tool harvests immediately
  if (bed.cropId && bed.stage >= 3 && state.activeTool !== 'water' && state.activeTool !== 'compost') {
    return harvestBed(state, bed, sound);
  }
  if (state.activeTool === 'water') {
    return waterBed(state, bed, sound);
  }
  if (state.activeTool === 'compost') {
    return applyCompost(state, bed, sound);
  }
  if (state.activeTool === 'harvest') {
    return harvestBed(state, bed, sound);
  }
  if (state.activeTool === 'seed') {
    return plantSeed(state, bed, state.selectedSeed, sound);
  }
  return false;
}

export function openDayEndLedger(state, sound) {
  let moistureSum = 0;
  let compostBeds = 0;
  let growingReady = 0;
  for (const bed of state.beds) {
    moistureSum += bed.moisture;
    if (bed.compost > 0) compostBeds++;
    if (bed.cropId && bed.moisture >= 32) growingReady++;
  }
  state.lastDaySummary = {
    dayEnded: state.day,
    harvestedToday: { ...state.todayHarvestLog },
    goldEarnedToday: state.todayGoldLog,
    ordersCompletedToday: [...state.todayOrdersLog],
    bedsGrown: growingReady,
    avgMoistureCarried: Math.round(moistureSum / state.beds.length),
    compostBedsCount: compostBeds,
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
    // Growth happens overnight if soil held sufficient moisture
    if (crop && bed.moisture >= 30) {
      const compostBoost = bed.compost >= 2 && bed.daysGrown < crop.growDays - 1 ? 0.35 : 0;
      bed.daysGrown = Math.min(crop.growDays, bed.daysGrown + 1 + compostBoost);
      bed.stage = computeGrowthStage(crop.id, bed.daysGrown);
      grownCount++;
    }
    // Soil moisture carries over between days, minus evaporation + crop draw (or + rain)
    const evap = weather === 'rain' ? -48 : weather === 'breeze' ? 22 : 16;
    const cropDraw = crop ? Math.round(crop.waterPerDay * 0.48) : 6;
    const mulchHold = bed.compost * 4;
    bed.moisture = Math.max(8, Math.min(100, bed.moisture - Math.max(0, evap + cropDraw - mulchHold) + (weather === 'rain' ? 52 : 0)));
    bed.wateredToday = weather === 'rain';
    bed.waterGlow = weather === 'rain' ? 0.6 : 0;
  }

  state.waterLevel = Math.min(state.maxWater, state.waterLevel + (weather === 'rain' ? 100 : 35));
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
    pop.y -= 28 * dt;
    pop.life -= dt;
    if (pop.life <= 0) state.popups.splice(i, 1);
  }
}
