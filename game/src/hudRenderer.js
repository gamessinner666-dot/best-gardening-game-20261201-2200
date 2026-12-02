// Tidy warm-linen minimal HUD leaving >=80% of the viewport to the sunlit garden beds.
// Renders the Season Calendar + Weather Strip, Seasonal Order Pill, Copper Water Gauge,
// Gold Balance, Seed Pouch & Harvest Basket Dock, and Compact Twilight Day-End Ledger.

import {
  CROP_BY_ID,
  CROPS,
  SEASONS,
  YEAR_WEATHER,
  getSeasonForDay,
} from './cropsCatalog.js';
import {
  CANVAS_H,
  CANVAS_W,
  getActiveOrder,
  getBasketSellValue,
  getTotalHarvestCount,
} from './gardenState.js';
import { canFulfillOrder } from './growthEngine.js';
import { drawMiniCropIcon } from './botanicalSprites.js';

const INK = '#2A2118';
const LINEN = '#F6EFE0';
const LINEN_DEEP = '#EFE4CE';
const COPPER = '#C86D3B';

function pushHit(state, id, x, y, w, h, payload = null) {
  state.hitRects.push({ id, x, y, w, h, payload });
}

function drawWeatherGlyph(ctx, weather, cx, cy, r = 6) {
  ctx.save();
  ctx.translate(cx, cy);
  if (weather === 'rain') {
    ctx.fillStyle = '#5C9EAD';
    ctx.beginPath();
    ctx.arc(-3, -1, 4, 0, Math.PI * 2);
    ctx.arc(3, -1, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#29B6F6';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-3, 4);
    ctx.lineTo(-4, 8);
    ctx.moveTo(2, 4);
    ctx.lineTo(1, 8);
    ctx.stroke();
  } else if (weather === 'gala') {
    ctx.fillStyle = '#EF6C00';
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFF59D';
    ctx.beginPath();
    ctx.arc(0, 0, 2.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (weather === 'breeze') {
    ctx.strokeStyle = '#5E8C61';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-6, -2);
    ctx.quadraticCurveTo(0, -5, 6, -2);
    ctx.moveTo(-5, 3);
    ctx.quadraticCurveTo(1, 0, 6, 3);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#FFB300';
    ctx.beginPath();
    ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#F57C00';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }
  ctx.restore();
}

function renderTopBar(ctx, state) {
  const { season, dayInSeason } = getSeasonForDay(state.day);
  const order = getActiveOrder(state);
  const orderReady = canFulfillOrder(state, order);

  // Warm linen top bar (54px tall)
  ctx.fillStyle = LINEN;
  ctx.fillRect(0, 0, CANVAS_W, 54);
  ctx.strokeStyle = '#B9A88A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 54);
  ctx.lineTo(CANVAS_W, 54);
  ctx.stroke();

  // Brand emblem (left)
  ctx.fillStyle = COPPER;
  ctx.beginPath();
  ctx.roundRect(14, 9, 34, 34, 8);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#FFF8E1';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('C', 31, 32);

  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.fillText('COPPERLEAF POTAGER', 56, 25);
  ctx.fillStyle = '#6D5843';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(`${season.label} · Day ${dayInSeason}/4 (Day ${state.day}/${state.maxDays})`, 56, 43);

  // 12-Day Season Calendar Strip (center-left: x 290..666)
  const calX = 286;
  const calW = 368;
  ctx.fillStyle = LINEN_DEEP;
  ctx.strokeStyle = '#C4B399';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(calX, 6, calW, 42, 8);
  ctx.fill();
  ctx.stroke();

  // Season headers & 12 day cells
  const cellW = 29;
  for (let s = 0; s < SEASONS.length; s++) {
    const sx = calX + 10 + s * (cellW * 4 + 4);
    ctx.fillStyle = s === Math.floor((state.day - 1) / 4) ? '#8C3B0B' : '#7A6855';
    ctx.font = 'bold 9.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(SEASONS[s].label.toUpperCase(), sx + cellW * 2 - 2, 16);
  }

  for (let d = 1; d <= 12; d++) {
    const sIdx = Math.floor((d - 1) / 4);
    const dx = calX + 10 + (d - 1) * cellW + sIdx * 4;
    const isToday = d === state.day;
    const isPast = d < state.day;
    ctx.fillStyle = isToday ? '#C86D3B' : isPast ? '#DFD4BE' : '#FAF5EA';
    ctx.strokeStyle = isToday ? INK : '#C7B89E';
    ctx.lineWidth = isToday ? 1.8 : 1;
    ctx.beginPath();
    ctx.roundRect(dx, 20, cellW - 3, 24, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isToday ? '#FFFDF7' : INK;
    ctx.font = 'bold 9.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), dx + (cellW - 3) * 0.5, 29);
    drawWeatherGlyph(ctx, YEAR_WEATHER[d - 1], dx + (cellW - 3) * 0.5, 37.5, 4.2);
  }

  // Seasonal Market Order Pill (x 668..932)
  const ordX = 668;
  const ordW = 266;
  ctx.fillStyle = orderReady ? '#E8F5E9' : LINEN_DEEP;
  ctx.strokeStyle = orderReady ? '#2E7D32' : '#C4B399';
  ctx.lineWidth = orderReady ? 2 : 1.4;
  ctx.beginPath();
  ctx.roundRect(ordX, 6, ordW, 42, 8);
  ctx.fill();
  ctx.stroke();
  pushHit(state, 'order', ordX, 6, ordW, 42);

  ctx.textAlign = 'left';
  ctx.fillStyle = orderReady ? '#1B5E20' : '#7A3B1E';
  ctx.font = 'bold 11px Georgia, serif';
  const orderLabel = state.completedOrders[order.id]
    ? `✓ ${order.title} Delivered`
    : `${order.title} (+${order.reward}g)`;
  ctx.fillText(orderLabel, ordX + 10, 21);

  let reqX = ordX + 10;
  ctx.font = 'bold 11px Georgia, serif';
  for (const [cid, need] of Object.entries(order.needs)) {
    const have = state.harvest[cid] || 0;
    const crop = CROP_BY_ID[cid];
    ctx.fillStyle = have >= need ? '#2E7D32' : INK;
    const txt = `${crop.shortName} ${have}/${need}`;
    ctx.fillText(txt, reqX, 39);
    reqX += ctx.measureText(txt).width + 12;
  }

  // Copper Can Water Gauge (x 946..1046)
  ctx.fillStyle = LINEN_DEEP;
  ctx.strokeStyle = '#C4B399';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(946, 6, 98, 42, 8);
  ctx.fill();
  ctx.stroke();
  pushHit(state, 'refill', 946, 6, 98, 42);

  ctx.fillStyle = '#1B4F72';
  ctx.font = 'bold 10.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Can ${Math.round(state.waterLevel)}%`, 956, 21);
  ctx.fillStyle = '#D7CBB6';
  ctx.beginPath();
  ctx.roundRect(956, 28, 78, 11, 5);
  ctx.fill();
  ctx.fillStyle = '#29B6F6';
  ctx.beginPath();
  ctx.roundRect(957, 29, Math.max(4, (76 * state.waterLevel) / state.maxWater), 9, 4);
  ctx.fill();

  // Gold Coin Purse (x 1054..1142)
  ctx.fillStyle = '#FFF8E1';
  ctx.strokeStyle = '#D4A037';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(1054, 6, 88, 42, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#B87400';
  ctx.beginPath();
  ctx.arc(1072, 27, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFE082';
  ctx.beginPath();
  ctx.arc(1072, 27, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.gold}g`, 1087, 33);

  // End Day Button (x 1152..1266)
  ctx.fillStyle = '#C86D3B';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(1152, 8, 114, 38, 9);
  ctx.fill();
  ctx.stroke();
  pushHit(state, 'endDay', 1152, 8, 114, 38);

  ctx.fillStyle = '#FFFDF7';
  ctx.font = 'bold 13.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('End Day ▸', 1209, 32);
}

function renderBottomDock(ctx, state) {
  const dockY = CANVAS_H - 86;
  ctx.fillStyle = LINEN;
  ctx.fillRect(0, dockY, CANVAS_W, 86);
  ctx.strokeStyle = '#B9A88A';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, dockY);
  ctx.lineTo(CANVAS_W, dockY);
  ctx.stroke();

  // Left: 3 Core Tools (Water Can, Harvest/Trowel, Compost)
  const tools = [
    { id: 'water', key: 'Q', label: 'Copper Can', sub: `${Math.round(state.waterLevel)}%`, accent: '#29B6F6' },
    { id: 'harvest', key: 'W', label: 'Harvest', sub: 'Pick Ripe', accent: '#E53935' },
    { id: 'compost', key: 'E', label: 'Compost', sub: `${state.compostBags} bags`, accent: '#8D6E63' },
  ];

  for (let i = 0; i < tools.length; i++) {
    const t = tools[i];
    const tx = 14 + i * 94;
    const ty = dockY + 9;
    const active = state.activeTool === t.id;
    ctx.fillStyle = active ? '#FFFDF7' : LINEN_DEEP;
    ctx.strokeStyle = active ? COPPER : '#C4B399';
    ctx.lineWidth = active ? 2.6 : 1.4;
    ctx.beginPath();
    ctx.roundRect(tx, ty, 88, 68, 9);
    ctx.fill();
    ctx.stroke();
    pushHit(state, 'tool', tx, ty, 88, 68, t.id);

    ctx.fillStyle = t.accent;
    ctx.beginPath();
    ctx.roundRect(tx + 6, ty + 6, 20, 18, 5);
    ctx.fill();
    ctx.fillStyle = '#FFFDF7';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.key, tx + 16, ty + 19);

    ctx.fillStyle = INK;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(t.label, tx + 8, ty + 43);
    ctx.fillStyle = '#6D5843';
    ctx.font = '11px Georgia, serif';
    ctx.fillText(t.sub, tx + 8, ty + 59);
  }

  // Center: 7 Seed Pouches (x 304..962)
  const seedStartX = 306;
  const cardW = 91;
  for (let i = 0; i < CROPS.length; i++) {
    const crop = CROPS[i];
    const cx = seedStartX + i * (cardW + 5);
    const cy = dockY + 9;
    const active = state.activeTool === 'seed' && state.selectedSeed === crop.id;
    const stock = state.seeds[crop.id] || 0;

    ctx.fillStyle = active ? '#FFFDF7' : LINEN_DEEP;
    ctx.strokeStyle = active ? crop.accent : '#C4B399';
    ctx.lineWidth = active ? 2.8 : 1.3;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cardW, 68, 9);
    ctx.fill();
    ctx.stroke();
    pushHit(state, 'seed', cx, cy, cardW, 68, crop.id);

    // Key badge & stock count
    ctx.fillStyle = '#7A6855';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.key, cx + 6, cy + 14);

    ctx.fillStyle = stock > 0 ? '#2E7D32' : '#9E6B47';
    ctx.font = 'bold 10.5px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(stock > 0 ? `×${stock}` : `${crop.seedCost}g`, cx + cardW - 6, cy + 14);

    drawMiniCropIcon(ctx, crop.id, cx + cardW * 0.5, cy + 28, 14);

    ctx.fillStyle = INK;
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.shortName, cx + cardW * 0.5, cy + 50);

    ctx.fillStyle = '#6D5843';
    ctx.font = '10px Georgia, serif';
    ctx.fillText(`${crop.growDays}d · ${crop.sellValue}g`, cx + cardW * 0.5, cy + 63);
  }

  // Right: Harvest Basket Inventory + Instant Sell Button (x 984..1266)
  const bx = 984;
  const by = dockY + 9;
  const bw = 282;
  const totalHarvest = getTotalHarvestCount(state);
  const sellVal = getBasketSellValue(state);

  ctx.fillStyle = '#FAF3E3';
  ctx.strokeStyle = '#B88B58';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, 68, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6D4C2D';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`HARVEST BASKET (${totalHarvest})`, bx + 10, by + 17);

  // Show harvested crops with mini icons & counts
  let hx = bx + 18;
  let shown = 0;
  for (const crop of CROPS) {
    const cnt = state.harvest[crop.id] || 0;
    if (cnt <= 0) continue;
    if (shown >= 4) break;
    drawMiniCropIcon(ctx, crop.id, hx, by + 40, 11);
    ctx.fillStyle = INK;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`×${cnt}`, hx + 11, by + 48);
    hx += 46;
    shown++;
  }
  if (shown === 0) {
    ctx.fillStyle = '#8C7A66';
    ctx.font = 'italic 11.5px Georgia, serif';
    ctx.fillText('Pick ripe crops to fill basket', bx + 10, by + 46);
  }

  // Sell Basket Button
  const sellX = bx + bw - 82;
  ctx.fillStyle = sellVal > 0 ? '#2E7D32' : '#C9BCA6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(sellX, by + 22, 74, 38, 8);
  ctx.fill();
  ctx.stroke();
  pushHit(state, 'sell', sellX, by + 22, 74, 38);

  ctx.fillStyle = '#FFFDF7';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell', sellX + 37, by + 38);
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText(`+${sellVal}g`, sellX + 37, by + 53);
}

function renderHoveredBedTooltip(ctx, state) {
  if (state.showLedger || state.hoveredBedId < 0) return;
  const bed = state.beds[state.hoveredBedId];
  if (!bed) return;

  // Compact floating pill at bottom-left above dock so it NEVER covers the beds!
  const crop = bed.cropId ? CROP_BY_ID[bed.cropId] : null;
  const label = crop
    ? `${crop.name} (${bed.stage >= 3 ? 'Ripe to Harvest!' : `Day ${Math.floor(bed.daysGrown)}/${crop.growDays}`}) · Soil ${Math.round(bed.moisture)}% · Compost ${bed.compost}/3 · ${crop.trait}`
    : `Empty Cedar Bed · Soil Moisture ${Math.round(bed.moisture)}% · Compost Tilth ${bed.compost}/3 · Pick a seed (1–7) to plant`;

  ctx.font = 'bold 12px Georgia, serif';
  const tw = Math.min(CANVAS_W - 40, ctx.measureText(label).width + 28);
  const tx = (CANVAS_W - tw) * 0.5;
  const ty = CANVAS_H - 118;

  ctx.fillStyle = 'rgba(246, 239, 224, 0.94)';
  ctx.strokeStyle = '#9C7B52';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(tx, ty, tw, 26, 13);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(label, CANVAS_W * 0.5, ty + 17);
}

function renderTwilightLedger(ctx, state) {
  if (!state.showLedger) return;
  const sum = state.lastDaySummary;
  const { season, dayInSeason } = getSeasonForDay(sum.dayEnded);

  // Compact warm-linen ledger centered neatly so surrounding twilight garden beds stay visible!
  const w = 556;
  const h = 376;
  const x = (CANVAS_W - w) * 0.5;
  const y = 172;

  ctx.save();
  ctx.fillStyle = 'rgba(26, 17, 11, 0.32)';
  ctx.beginPath();
  ctx.roundRect(x + 8, y + 12, w, h, 16);
  ctx.fill();

  ctx.fillStyle = LINEN;
  ctx.strokeStyle = '#8C6239';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();

  // Inner botanical hairline border
  ctx.strokeStyle = '#D4C3A3';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x + 10, y + 10, w - 20, h - 20, 10);
  ctx.stroke();

  ctx.fillStyle = '#7A3B1E';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.textAlign = 'center';
  const heading = state.yearComplete
    ? 'Harvest Gala Complete — Season Ledger'
    : `End of ${season.label} Day ${dayInSeason} Ledger`;
  ctx.fillText(heading, x + w * 0.5, y + 44);

  ctx.fillStyle = '#6D5843';
  ctx.font = 'italic 13px Georgia, serif';
  ctx.fillText('Soil moisture & compost carry cleanly overnight into tomorrow.', x + w * 0.5, y + 66);

  // Two clean summary columns
  const col1X = x + 26;
  const col2X = x + 286;
  const boxY = y + 84;

  // Left card: Today's Harvest & Market Earnings
  ctx.fillStyle = LINEN_DEEP;
  ctx.strokeStyle = '#C9B89A';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(col1X, boxY, 244, 194, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.font = 'bold 13.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText("Today's Harvest & Sales", col1X + 14, boxY + 24);

  let rowY = boxY + 52;
  const entries = Object.entries(sum.harvestedToday);
  if (entries.length === 0) {
    ctx.fillStyle = '#7A6855';
    ctx.font = '12.5px Georgia, serif';
    ctx.fillText('Tended & watered beds today.', col1X + 14, rowY);
  } else {
    for (const [cid, qty] of entries.slice(0, 3)) {
      const crop = CROP_BY_ID[cid];
      drawMiniCropIcon(ctx, cid, col1X + 24, rowY - 4, 8.5);
      ctx.fillStyle = INK;
      ctx.font = '13px Georgia, serif';
      ctx.fillText(`${crop.name}`, col1X + 44, rowY);
      ctx.textAlign = 'right';
      ctx.font = 'bold 13px Georgia, serif';
      ctx.fillText(`×${qty}`, col1X + 230, rowY);
      ctx.textAlign = 'left';
      rowY += 32;
    }
  }

  ctx.strokeStyle = '#C9B89A';
  ctx.beginPath();
  ctx.moveTo(col1X + 14, boxY + 154);
  ctx.lineTo(col1X + 230, boxY + 154);
  ctx.stroke();
  ctx.fillStyle = '#8C3B0B';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`Earned Today: +${sum.goldEarnedToday}g`, col1X + 14, boxY + 178);

  // Right card: Overnight Soil Carryover & Tomorrow's Forecast
  ctx.fillStyle = LINEN_DEEP;
  ctx.strokeStyle = '#C9B89A';
  ctx.beginPath();
  ctx.roundRect(col2X, boxY, 244, 194, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.font = 'bold 13.5px Georgia, serif';
  ctx.fillText('Overnight Soil Carryover', col2X + 14, boxY + 24);

  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#3E2723';
  ctx.fillText(`• Crops growing tonight: ${sum.bedsGrown}`, col2X + 14, boxY + 54);
  ctx.fillText(`• Avg soil moisture: ${sum.avgMoistureCarried}%`, col2X + 14, boxY + 80);
  ctx.fillText(`• Compost-rich beds: ${sum.compostBedsCount}/12`, col2X + 14, boxY + 106);
  ctx.fillText(`• Treasury: ${state.gold}g total`, col2X + 14, boxY + 132);

  const weatherLabel = sum.nextWeather === 'rain' ? 'Gentle Rain (+Water)' : sum.nextWeather === 'gala' ? 'Autumn Harvest Gala' : sum.nextWeather === 'breeze' ? 'Warm Breeze' : 'Bright Sun';
  ctx.fillStyle = '#1B4F72';
  ctx.font = 'bold 12.5px Georgia, serif';
  ctx.fillText(`Tomorrow: ${weatherLabel}`, col2X + 14, boxY + 172);

  // Action button
  const btnW = 220;
  const btnX = x + (w - btnW) * 0.5;
  const btnY = y + h - 66;
  ctx.fillStyle = COPPER;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(btnX, btnY, btnW, 44, 10);
  ctx.fill();
  ctx.stroke();
  pushHit(state, 'nextDay', btnX, btnY, btnW, 44);

  ctx.fillStyle = '#FFFDF7';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  const btnText = state.yearComplete ? 'Start New Year ▸' : `Begin Day ${state.day + 1} ▸`;
  ctx.fillText(btnText, x + w * 0.5, btnY + 28);

  ctx.restore();
}

export function renderHud(ctx, state) {
  state.hitRects = [];
  renderTopBar(ctx, state);
  renderBottomDock(ctx, state);
  renderHoveredBedTooltip(ctx, state);
  renderTwilightLedger(ctx, state);
}
