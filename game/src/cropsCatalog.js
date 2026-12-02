// Botanical crop catalog for Copperleaf Potager v2:
// 10 distinct heirloom crops across a 21-day year (Spring, Summer, Autumn × 7 days),
// with staggered schedules, multi-harvest regrow, soil compost restoration,
// rosemary moisture-shielding, lavender/sunflower bee pollination, and seasonal festivals.

export const SEASONS = [
  {
    id: 'spring',
    label: 'Spring',
    days: 6,
    festivalDay: 6,
    festivalName: 'Spring Blossom Fair',
    bonusCrops: ['radish', 'strawberry', 'pea'],
    banner: 'SPRING BLOSSOM FAIR (Day 6): Radish & Berry ×1.5 · Glasshouse Row 1 grows +25% faster & frost-free',
    skyTint: 'rgba(255, 248, 224, 0.06)',
  },
  {
    id: 'summer',
    label: 'Summer',
    days: 6,
    festivalDay: 12,
    festivalName: 'Midsummer Sun Fair',
    bonusCrops: ['tomato', 'melon', 'sunflower'],
    banner: 'MIDSUMMER SUN FAIR (Day 12): Tomato & Melon ×1.5 · Mulch shields beds from Heatwaves · Bees +25%',
    skyTint: 'rgba(255, 234, 170, 0.10)',
  },
  {
    id: 'autumn',
    label: 'Autumn',
    days: 6,
    festivalDay: 18,
    festivalName: 'Autumn Harvest Gala',
    bonusCrops: ['pumpkin', 'carrot', 'rosemary'],
    banner: 'AUTUMN HARVEST GALA (Day 18): Pumpkin & Carrot ×1.6 · Peas restore Compost · Lavender boosts neighbors',
    skyTint: 'rgba(255, 196, 132, 0.12)',
  },
  {
    id: 'winter',
    label: 'Winter',
    days: 6,
    festivalDay: 24,
    festivalName: 'Winter Solstice Feast',
    bonusCrops: ['rosemary', 'carrot', 'pumpkin'],
    banner: 'WINTER SOLSTICE FEAST (Day 24): Glasshouse Row 1 & Mulched Beds thrive in Frost · Roots & Herbs ×1.6',
    skyTint: 'rgba(186, 220, 248, 0.12)',
  },
];

export const CROPS = [
  {
    id: 'radish',
    name: 'Ruby Radish',
    shortName: 'Radish',
    key: '1',
    seedCost: 6,
    sellValue: 16,
    growDays: 2,
    waterPerDay: 30,
    regrowDays: 0,
    yieldCount: 2,
    favSeason: 'spring',
    trait: 'Fast 2d cash root',
    accent: '#C2185B',
    leafColor: '#4E8B3B',
  },
  {
    id: 'strawberry',
    name: 'Wild Strawberry',
    shortName: 'Berry',
    key: '2',
    seedCost: 10,
    sellValue: 20,
    growDays: 3,
    waterPerDay: 32,
    regrowDays: 2,
    yieldCount: 2,
    favSeason: 'spring',
    trait: 'Cascading regrower (2d)',
    accent: '#D81B43',
    leafColor: '#438A3E',
  },
  {
    id: 'carrot',
    name: 'Amber Carrot',
    shortName: 'Carrot',
    key: '3',
    seedCost: 9,
    sellValue: 24,
    growDays: 3,
    waterPerDay: 28,
    regrowDays: 0,
    yieldCount: 2,
    favSeason: 'autumn',
    trait: 'Crisp 3d Autumn root',
    accent: '#FF6D00',
    leafColor: '#689F38',
  },
  {
    id: 'pea',
    name: 'Trellis Pea',
    shortName: 'Pea',
    key: '4',
    seedCost: 11,
    sellValue: 24,
    growDays: 4,
    waterPerDay: 32,
    regrowDays: 2,
    restoresCompost: 1,
    yieldCount: 2,
    favSeason: 'spring',
    trait: 'Restores +1 Compost',
    accent: '#43A047',
    leafColor: '#388E3C',
  },
  {
    id: 'rosemary',
    name: 'Rosemary Bush',
    shortName: 'Rosemary',
    key: '5',
    seedCost: 12,
    sellValue: 26,
    growDays: 4,
    waterPerDay: 20,
    regrowDays: 2,
    shadeShield: true,
    yieldCount: 1,
    favSeason: 'autumn',
    trait: 'Cuts neighbor drying 35%',
    accent: '#5C8D76',
    leafColor: '#5B7F65',
  },
  {
    id: 'lavender',
    name: 'Lavender Spire',
    shortName: 'Lavender',
    key: '6',
    seedCost: 14,
    sellValue: 30,
    growDays: 4,
    waterPerDay: 22,
    regrowDays: 2,
    companionBonus: 0.25,
    attractsBees: true,
    yieldCount: 1,
    favSeason: 'summer',
    trait: 'Bees: adjacent +25% gold',
    accent: '#7E57C2',
    leafColor: '#7D9B76',
  },
  {
    id: 'tomato',
    name: 'Sunburst Tomato',
    shortName: 'Tomato',
    key: '7',
    seedCost: 16,
    sellValue: 36,
    growDays: 5,
    waterPerDay: 36,
    regrowDays: 2,
    yieldCount: 2,
    favSeason: 'summer',
    trait: 'Trellis multi-harvest (2d)',
    accent: '#E53935',
    leafColor: '#3F7D3A',
  },
  {
    id: 'sunflower',
    name: 'Suncrest Flower',
    shortName: 'Sunflwr',
    key: '8',
    seedCost: 18,
    sellValue: 48,
    growDays: 5,
    waterPerDay: 34,
    regrowDays: 0,
    attractsBees: true,
    yieldCount: 1,
    favSeason: 'summer',
    trait: 'Solar bee magnet',
    accent: '#FFB300',
    leafColor: '#558B2F',
  },
  {
    id: 'melon',
    name: 'Striped Melon',
    shortName: 'Melon',
    key: '9',
    seedCost: 22,
    sellValue: 68,
    growDays: 6,
    waterPerDay: 38,
    regrowDays: 0,
    yieldCount: 1,
    favSeason: 'summer',
    trait: 'Sprawling Summer prize',
    accent: '#2E7D32',
    leafColor: '#4A8C3A',
  },
  {
    id: 'pumpkin',
    name: 'Heirloom Pumpkin',
    shortName: 'Pumpkin',
    key: '0',
    seedCost: 25,
    sellValue: 92,
    growDays: 7,
    waterPerDay: 40,
    regrowDays: 0,
    yieldCount: 1,
    favSeason: 'autumn',
    trait: '7d Autumn Gala trophy',
    accent: '#EF6C00',
    leafColor: '#4A7C32',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((crop) => [crop.id, crop]));

export const SEASON_ORDERS = [
  {
    id: 'spring-crate',
    season: 'spring',
    title: 'Spring Market Crate',
    needs: { radish: 3, strawberry: 2, pea: 2 },
    reward: 65,
  },
  {
    id: 'summer-feast',
    season: 'summer',
    title: 'Midsummer Sun Basket',
    needs: { tomato: 3, melon: 1, lavender: 1 },
    reward: 115,
  },
  {
    id: 'autumn-gala',
    season: 'autumn',
    title: 'Autumn Courtyard Gala',
    needs: { pumpkin: 2, carrot: 3, rosemary: 1 },
    reward: 165,
  },
  {
    id: 'winter-solstice',
    season: 'winter',
    title: 'Winter Solstice Feast',
    needs: { pumpkin: 2, carrot: 2, rosemary: 2 },
    reward: 185,
  },
];

// Deterministic 24-day weather forecast across Spring (1-6), Summer (7-12), Autumn (13-18), Winter (19-24)
export const YEAR_WEATHER = [
  'sunny', 'sunny', 'rain', 'sunny', 'breeze', 'festival',
  'sunny', 'heatwave', 'sunny', 'rain', 'sunny', 'festival',
  'breeze', 'sunny', 'rain', 'breeze', 'sunny', 'festival',
  'frost', 'sunny', 'frost', 'breeze', 'frost', 'festival',
];

export function getSeasonForDay(dayNumber) {
  const index = Math.min(SEASONS.length - 1, Math.floor((dayNumber - 1) / 6));
  const season = SEASONS[index];
  const dayInSeason = ((dayNumber - 1) % 6) + 1;
  return { season, seasonIndex: index, dayInSeason };
}

export function getWeatherForDay(dayNumber) {
  const idx = Math.max(0, Math.min(YEAR_WEATHER.length - 1, dayNumber - 1));
  return YEAR_WEATHER[idx];
}

export function computeGrowthStage(cropId, daysGrown) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return 0;
  if (daysGrown >= crop.growDays) return 3; // Ripe
  const ratio = daysGrown / crop.growDays;
  if (ratio >= 0.54) return 2; // Budding / Flowering
  if (ratio >= 0.20) return 1; // Sprout
  return 0; // Seeded
}
