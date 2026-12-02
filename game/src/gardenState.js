// Core game state: 12 raised beds with persistent moisture & compost tilth,
// season calendar, seed pouch, harvest basket, market orders, and day-end ledger.

import { CROPS, SEASON_ORDERS, getSeasonForDay, getWeatherForDay } from './cropsCatalog.js';

export const CANVAS_W = 1280;
export const CANVAS_H = 800;
export const BED_COLS = 4;
export const BED_ROWS = 3;

export function createBedLayout() {
  const beds = [];
  const startX = 164;
  const startY = 166;
  const bedW = 212;
  const bedH = 148;
  const gapX = 34;
  const gapY = 30;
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
        moisture: 42 + ((row * 3 + col * 7) % 18),
        compost: (row + col) % 2 === 0 ? 1 : 0,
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
    seeds[crop.id] = crop.id === 'radish' ? 4 : crop.id === 'carrot' ? 3 : crop.id === 'tomato' ? 2 : crop.id === 'pea' ? 2 : 1;
    harvest[crop.id] = 0;
  }

  return {
    day: 1,
    maxDays: 12,
    gold: 64,
    totalEarned: 0,
    compostBags: 4,
    waterLevel: 100,
    maxWater: 100,
    activeTool: 'water', // 'water' | 'seed' | 'harvest' | 'compost'
    selectedSeed: 'tomato',
    hoveredBedId: 5,
    cursorX: 620,
    cursorY: 360,
    pouringTimer: 0,
    pouringBedId: -1,
    time: 0,
    twilightMode: false,
    showLedger: false,
    yearComplete: false,
    beds: createBedLayout(),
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
      avgMoistureCarried: 68,
      compostBedsCount: 6,
      nextWeather: getWeatherForDay(2),
    },
    todayHarvestLog: {},
    todayGoldLog: 0,
    todayOrdersLog: [],
    toast: {
      text: 'Click beds to water, plant seeds, or harvest ripe crops',
      timer: 4,
    },
    barrelRect: { x: 42, y: 176, w: 86, h: 112 },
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
      const mult = crop.favSeason === season.id ? 1.3 : 1.0;
      total += Math.round(count * crop.sellValue * mult);
    }
  }
  return total;
}
