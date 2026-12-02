// Botanical crop catalog: 7 distinct heirloom crops with different schedules,
// multi-harvest regrow, soil compost restoration, and companion yield bonuses.

export const SEASONS = [
  {
    id: 'spring',
    label: 'Spring',
    days: 4,
    bonusCrop: 'radish',
    bonusNote: 'Early Market: Radish & Pea +30%',
    skyTint: 'rgba(255, 248, 224, 0.08)',
  },
  {
    id: 'summer',
    label: 'Summer',
    days: 4,
    bonusCrop: 'tomato',
    bonusNote: 'Sun Feast: Tomato & Sunflower +30%',
    skyTint: 'rgba(255, 236, 179, 0.11)',
  },
  {
    id: 'autumn',
    label: 'Autumn',
    days: 4,
    bonusCrop: 'pumpkin',
    bonusNote: 'Harvest Gala: Pumpkin & Carrot +35%',
    skyTint: 'rgba(255, 198, 138, 0.13)',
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
    waterPerDay: 32,
    regrowDays: 0,
    yieldCount: 2,
    favSeason: 'spring',
    trait: 'Fast 2d cash crop',
    accent: '#C2185B',
    leafColor: '#4E8B3B',
  },
  {
    id: 'carrot',
    name: 'Amber Carrot',
    shortName: 'Carrot',
    key: '2',
    seedCost: 9,
    sellValue: 22,
    growDays: 3,
    waterPerDay: 30,
    regrowDays: 0,
    yieldCount: 2,
    favSeason: 'autumn',
    trait: 'Crisp 3d root crop',
    accent: '#FF6D00',
    leafColor: '#689F38',
  },
  {
    id: 'pea',
    name: 'Trellis Pea',
    shortName: 'Pea',
    key: '3',
    seedCost: 11,
    sellValue: 24,
    growDays: 4,
    waterPerDay: 34,
    regrowDays: 2,
    restoresCompost: 1,
    yieldCount: 2,
    favSeason: 'spring',
    trait: 'Restores +1 Compost',
    accent: '#43A047',
    leafColor: '#388E3C',
  },
  {
    id: 'lavender',
    name: 'Lavender Spire',
    shortName: 'Lavender',
    key: '4',
    seedCost: 14,
    sellValue: 28,
    growDays: 4,
    waterPerDay: 22,
    regrowDays: 2,
    companionBonus: 0.25,
    yieldCount: 1,
    favSeason: 'summer',
    trait: 'Adjacent beds +25% gold',
    accent: '#7E57C2',
    leafColor: '#7D9B76',
  },
  {
    id: 'tomato',
    name: 'Sunburst Tomato',
    shortName: 'Tomato',
    key: '5',
    seedCost: 16,
    sellValue: 34,
    growDays: 5,
    waterPerDay: 38,
    regrowDays: 2,
    yieldCount: 2,
    favSeason: 'summer',
    trait: 'Multi-harvest every 2d',
    accent: '#E53935',
    leafColor: '#3F7D3A',
  },
  {
    id: 'sunflower',
    name: 'Suncrest Flower',
    shortName: 'Sunflower',
    key: '6',
    seedCost: 18,
    sellValue: 46,
    growDays: 5,
    waterPerDay: 35,
    regrowDays: 0,
    yieldCount: 1,
    favSeason: 'summer',
    trait: 'High-value solar bloom',
    accent: '#FFB300',
    leafColor: '#558B2F',
  },
  {
    id: 'pumpkin',
    name: 'Heirloom Pumpkin',
    shortName: 'Pumpkin',
    key: '7',
    seedCost: 24,
    sellValue: 82,
    growDays: 7,
    waterPerDay: 40,
    regrowDays: 0,
    yieldCount: 1,
    favSeason: 'autumn',
    trait: '7d Gala prize gourd',
    accent: '#EF6C00',
    leafColor: '#4A7C32',
  },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((crop) => [crop.id, crop]));

export const SEASON_ORDERS = [
  {
    id: 'spring-crate',
    season: 'spring',
    title: 'Spring Herb & Root Crate',
    needs: { radish: 3, pea: 2 },
    reward: 48,
  },
  {
    id: 'summer-feast',
    season: 'summer',
    title: 'Midsummer Sun Basket',
    needs: { tomato: 3, lavender: 1, sunflower: 1 },
    reward: 78,
  },
  {
    id: 'autumn-gala',
    season: 'autumn',
    title: 'Autumn Courtyard Gala',
    needs: { pumpkin: 2, carrot: 3 },
    reward: 125,
  },
];

// Deterministic 12-day weather forecast across the 3-season gardening year
export const YEAR_WEATHER = [
  'sunny', 'sunny', 'rain', 'sunny',
  'sunny', 'breeze', 'sunny', 'rain',
  'breeze', 'sunny', 'rain', 'gala',
];

export function getSeasonForDay(dayNumber) {
  const index = Math.min(SEASONS.length - 1, Math.floor((dayNumber - 1) / 4));
  const season = SEASONS[index];
  const dayInSeason = ((dayNumber - 1) % 4) + 1;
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
  if (ratio >= 0.55) return 2; // Budding
  if (ratio >= 0.22) return 1; // Sprout
  return 0; // Seeded
}
