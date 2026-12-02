// Core game state for Copperleaf Potager v2:
// 12 raised cedar beds (Row 0 under the sunlit Glasshouse canopy), persistent
// Moisture + Compost Tilth + Straw Mulch, walkable gardener, honeybees, butterflies,
// 21-day 3-season calendar, 10-crop seed pouch, harvest basket, and day-end ledger.

import { CROPS, SEASON_ORDERS, getSeasonForDay, getWeatherForDay } from './cropsCatalog.js';
import { createCourtyardWildlife, createGardener } from './courtyardEcosystem.js';

export const CANVAS_W = 1280;
export const CANVAS_H = 800;
export const BED_COLS = 4;
export const BED_ROWS = 3;

export const ROW_STRATA = [
  {
    id: 'glasshouse',
    label: 'GLASSHOUSE LOAM',
    perk: '+25% Grow · Frost-Safe',
    evapMult: 0.85,
    valueMult: 1.0,
    growBoost: 0.25,
    badgeColor: '#2B5B5E',
  },
  {
    id: 'sun_terrace',
    label: 'SUN TERRACE',
    perk: '+20% Sweet Fruit Gold',
    evapMult: 1.15,
    valueMult: 1.2,
    growBoost: 0,
    badgeColor: '#9C4A1A',
  },
  {
    id: 'cool_clay',
    label: 'COOL CLAY BED',
    perk: 'Holds Water ×1.5',
    evapMult: 0.62,
    valueMult: 1.0,
    growBoost: 0,
    badgeColor: '#4A5D3B',
  },
];

export function createBedLayout() {
  const beds = [];
  const startX = 166;
  const startY = 188;
  const bedW = 212;
  const bedH = 142;
  const gapX = 34;
  const gapY = 26;
  let id = 0;
  for (let row = 0; row < BED_ROWS; row++) {
    for (let col = 0; col < BED_COLS; col++) {
      beds.push({
        id,
        row,
        col,
        x: startX + col * (bedW + gapX),
        y: startY + row * (bedH + gapY),
        w: bedW,
        h: bedH,
        stratum: ROW_STRATA[row],
        inGlasshouse: row === 0,
        moisture: 44 + ((row * 5 + col * 7) % 18),
        compost: (row + col) % 2 === 0 ? 1 : 0,
        mulched: false,
        cropId: null,
        daysGrown: 0,
        stage: 0,
        wateredToday: false,
        harvestedCount: 0,
        bounce: 0,
        waterGlow: 0,
      });
      id++;
    }
  }
  return beds;
}

export function createInitialState() {
  const seeds = {};
  const harvest = {};
  for (const crop of CROPS) {
    seeds[crop.id] =
      crop.id === 'radish' || crop.id === 'strawberry'
        ? 4
        : crop.id === 'carrot' || crop.id === 'pea' || crop.id === 'tomato'
          ? 3
          : 2;
    harvest[crop.id] = 0;
  }

  const wildlife = createCourtyardWildlife();

  return {
    day: 1,
    maxDays: 24,
    gold: 78,
    totalEarned: 0,
    compostBags: 5,
    mulchBales: 4,
    waterLevel: 100,
    maxWater: 100,
    activeTool: 'water', // 'water' | 'seed' | 'harvest' | 'compost' | 'mulch'
    selectedSeed: 'tomato',
    hoveredBedId: 6,
    cursorX: 740,
    cursorY: 420,
    pouringTimer: 0,
    pouringBedId: -1,
    activeRillRow: -1,
    rillTimer: 0,
    time: 0,
    twilightMode: false,
    showLedger: false,
    yearComplete: false,
    beds: createBedLayout(),
    gardener: createGardener(780, 415),
    bees: wildlife.bees,
    butterflies: wildlife.butterflies,
    pollenMotes: wildlife.pollenMotes,
    seeds,
    harvest,
    completedOrders: {},
    particles: [],
    popups: [],
    lastDaySummary: {
      dayEnded: 1,
      harvestedToday: {},
      goldEarnedToday: 0,
      ordersCompletedToday: [],
      bedsGrown: 0,
      avgMoistureCarried: 70,
      compostBedsCount: 6,
      mulchedBedsCount: 0,
      nextWeather: getWeatherForDay(2),
    },
    todayHarvestLog: {},
    todayGoldLog: 0,
    todayOrdersLog: [],
    toast: {
      text: 'Walk with WASD or click any bed to water, sow, mulch, or harvest!',
      timer: 4,
    },
    barrelRect: { x: 40, y: 204, w: 88, h: 112 },
    stallRect: { x: 1054, y: 84, w: 184, h: 66 },
    hitRects: [],
  };
}

export function getActiveOrder(state) {
  const { season } = getSeasonForDay(state.day);
  const seasonOrder = SEASON_ORDERS.find((o) => o.season === season.id && !state.completedOrders[o.id]);
  if (seasonOrder) return seasonOrder;
  return SEASON_ORDERS.find((o) => !state.completedOrders[o.id]) ?? SEASON_ORDERS[SEASON_ORDERS.length - 1];
}

export function getTotalHarvestCount(state) {
  let total = 0;
  for (const crop of CROPS) {
    total += state.harvest[crop.id] || 0;
  }
  return total;
}

export function getBasketSellValue(state) {
  const { season } = getSeasonForDay(state.day);
  let total = 0;
  for (const crop of CROPS) {
    const count = state.harvest[crop.id] || 0;
    if (count > 0) {
      const mult = season.bonusCrops.includes(crop.id) ? 1.5 : 1.0;
      total += Math.round(count * crop.sellValue * mult);
    }
  }
  return total;
}
