// Tidy warm-linen minimal HUD for Copperleaf Potager v2:
// Full 4-Season (24-day) Calendar Strip, slim Seasonal Festival & Strategy Ribbon,
// Active Market Order Pill, Copper Water Gauge, Gold, 4 Tools + 10 Seed Pouches +
// Harvest Basket Dock, and Compact Twilight Day-End Ledger.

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

function drawWeatherDot(ctx, weather, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (weather === 'rain') {
    ctx.fillStyle = '#29B6F6';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (weather === 'heatwave') {
    ctx.fillStyle = '#E65100';
    ctx.beginPath();
    ctx.arc(0, 0, 3.4, 0, Math.PI * 2);
    ctx.fill();
  } else if (weather === 'frost') {
    ctx.fillStyle = '#81D4FA';
    ctx.beginPath();
    ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (weather === 'festival') {
    ctx.fillStyle = '#8E24AA';
    ctx.beginPath();
    ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#FFB300';
    ctx.beginPath();
    ctx.arc(0, 0, 3.0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function renderTopBar(ctx, state) {
  const { season, seasonIndex, dayInSeason } = getSeasonForDay(state.day);
  const order = getActiveOrder(state);
  const orderReady = canFulfillOrder(state, order);

  // Warm linen top bar (52px)
  ctx.fillStyle = LINEN;
  ctx.fillRect(0, 0, CANVAS_W, 52);

  // Brand emblem
  ctx.fillStyle = COPPER;
  ctx.beginPath();
  ctx.roundRect(12, 8, 34, 34, 8);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#FFF8E1';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('C', 29, 31);

  ctx.textAlign = 'left';
  ctx.fillStyle = INK;
  ctx.font = 'bold 15.5px Georgia, serif';
  ctx.fillText('COPPERLEAF POTAGER', 54, 24);
  ctx.fillStyle = '#6D5843';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.fillText(`${season.label} · Day ${dayInSeason}/6 (Day ${state.day}/${state.maxDays})`, 54, 41);

  // Full 4-Season (24-Day) Calendar Strip (x: 266..674)
  const calX = 266;
  const calW = 408;
  ctx.fillStyle = LINEN_DEEP;
  ctx.strokeStyle = '#C4B399';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(calX, 5, calW, 42, 8);
  ctx.fill();
  ctx.stroke();

  const seasonW = 97;
  for (let s = 0; s < SEASONS.length; s++) {
    const sx = calX + 7 + s * (seasonW + 2);
    const activeSeason = s === seasonIndex;
    ctx.fillStyle = activeSeason ? '#FFF8E1' : 'rgba(255,255,255,0.45)';
    ctx.strokeStyle = activeSeason ? COPPER : '#D4C6AA';
    ctx.lineWidth = activeSeason ? 1.8 : 1;
    ctx.beginPath();
    ctx.roundRect(sx, 8, seasonW, 36, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = activeSeason ? '#8C3B0B' : '#7A6855';
    ctx.font = 'bold 9.5px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(SEASONS[s].label.toUpperCase(), sx + seasonW * 0.5, 19);

    for (let d = 0; d < 6; d++) {
      const dayNum = s * 6 + d + 1;
      const dx = sx + 10 + d * 15.2;
      const dy = 33;
      if (dayNum === state.day) {
        ctx.fillStyle = COPPER;
        ctx.beginPath();
        ctx.arc(dx, dy, 6.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      drawWeatherDot(ctx, YEAR_WEATHER[dayNum - 1], dx, dy);
    }
  }

  // Seasonal Market Order Pill (x: 684..946)
  const ordX = 684;
  const ordW = 262;
  ctx.fillStyle = orderReady ? '#E8F5E9' : LINEN_DEEP;
  ctx.strokeStyle = orderReady ? '#2E7D32' : '#C4B399';
  ctx.lineWidth = orderReady ? 2 : 1.4;
  ctx.beginPath();
  ctx.roundRect(ordX, 5, ordW, 42, 8);
  ctx.fill();
  ctx.stroke();
  pushHit(state, 'order', ordX, 5, ordW, 42);

  ctx.textAlign = 'left';
  ctx.fillStyle = orderReady ? '#1B5E20' : '#7A3B1E';
  ctx.font = 'bold 11px Georgia, serif';
  const orderLabel = state.completedOrders[order.id]
    ? `✓ ${order.title} Delivered`
    : `${order.title} (+${order.reward}g)`;
  ctx.fillText(orderLabel, ordX + 10, 20);

  let reqX = ordX + 10;
  ctx.font = 'bold 10.5px Georgia, serif';
  for (const [cid, need] of Object.entries(order.needs)) {
    const have = state.harvest[cid] || 0;
    const crop = CROP_BY_ID[cid];
    ctx.fillStyle = have >= need ? '#2E7D32' : INK;
    const txt = `${crop.shortName} ${have}/${need}`;
    ctx.fillText(txt, reqX, 38);
    reqX += ctx.measureText(txt).width + 10;
  }

  // Copper Can Water Gauge (x: 954..1048)
  ctx.fillStyle = LINEN_DEEP;
  ctx.strokeStyle = '#C4B399';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(954, 5, 94, 42, 8);
  ctx.fill();
  ctx.stroke();
  pushHit(state, 'refill', 954, 5, 94, 42);

  ctx.fillStyle = '#1B4F72';
  ctx.font = 'bold 10.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Can ${Math.round(state.waterLevel)}%`, 963, 20);
  ctx.fillStyle = '#D7CBB6';
  ctx.beginPath();
  ctx.roundRect(963, 27, 76, 11, 5);
  ctx.fill();
  ctx.fillStyle = '#29B6F6';
  ctx.beginPath();
  ctx.roundRect(964, 28, Math.max(4, (74 * state.waterLevel) / state.maxWater), 9, 4);
  ctx.fill();

  // Gold Purse (x: 1056..1144)
  ctx.fillStyle = '#FFF8E1';
  ctx.strokeStyle = '#D4A037';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(1056, 5, 88, 42, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#B87400';
  ctx.beginPath();
  ctx.arc(1073, 26, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFE082';
  ctx.beginPath();
  ctx.arc(1073, 26, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = 'bold 16.5px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${state.gold}g`, 1087, 32);

  // End Day Button (x: 1152..1268)
  ctx.fillStyle = COPPER;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(1152, 7, 116, 38, 9);
  ctx.fill();
  ctx.stroke();
  pushHit(state, 'endDay', 1152, 7, 116, 38);

  ctx.fillStyle = '#FFFDF7';
  ctx.font = 'bold 13.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('End Day ▸', 1210, 31);

  // Slim Seasonal Festival & Strategy Ribbon (y: 52..76)
  ctx.fillStyle = '#3E2B1E';
  ctx.fillRect(0, 52, CANVAS_W, 24);
  ctx.fillStyle = '#FFE082';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(season.banner, CANVAS_W * 0.5, 68);
}

function renderBottomDock(ctx, state) {
  const dockY = CANVAS_H - 84;
  ctx.fillStyle = LINEN;
  ctx.fillRect(0, dockY, CANVAS_W, 84);
  ctx.strokeStyle = '#9D8C73';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, dockY);
  ctx.lineTo(CANVAS_W, dockY);
  ctx.stroke();

  // Left: 4 Compact Tools (Water, Harvest, Compost, Mulch)
  const tools = [
    { id: 'water', key: 'Q', label: 'Can', sub: `${Math.round(state.waterLevel)}%`, accent: '#29B6F6' },
    { id: 'harvest', key: 'W', label: 'Pick', sub: 'Ripe', accent: '#E53935' },
    { id: 'compost', key: 'E', label: 'Comp', sub: `${state.compostBags}×`, accent: '#8D6E63' },
    { id: 'mulch', key: 'F', label: 'Mulch', sub: `${state.mulchBales}×`, accent: '#D4A017' },
  ];

  for (let i = 0; i < tools.length; i++) {
    const t = tools[i];
    const tx = 10 + i * 64;
    const ty = dockY + 8;
    const active = state.activeTool === t.id;
    ctx.fillStyle = active ? '#FFFDF7' : LINEN_DEEP;
    ctx.strokeStyle = active ? COPPER : '#C4B399';
    ctx.lineWidth = active ? 2.5 : 1.3;
    ctx.beginPath();
    ctx.roundRect(tx, ty, 60, 68, 8);
    ctx.fill();
    ctx.stroke();
    pushHit(state, 'tool', tx, ty, 60, 68, t.id);

    ctx.fillStyle = t.accent;
    ctx.beginPath();
    ctx.roundRect(tx + 5, ty + 5, 18, 16, 4);
    ctx.fill();
    ctx.fillStyle = '#FFFDF7';
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(t.key, tx + 14, ty + 16.5);

    ctx.fillStyle = INK;
    ctx.font = 'bold 11.5px Georgia, serif';
    ctx.fillText(t.label, tx + 30, ty + 42);
    ctx.fillStyle = '#6D5843';
    ctx.font = '10.5px Georgia, serif';
    ctx.fillText(t.sub, tx + 30, ty + 58);
  }

  // Center: 10 Illustrated Seed Pouches (keys 1-0, x: 272..998)
  const seedStartX = 272;
  const cardW = 69;
  for (let i = 0; i < CROPS.length; i++) {
    const crop = CROPS[i];
    const cx = seedStartX + i * (cardW + 3.5);
    const cy = dockY + 8;
    const active = state.activeTool === 'seed' && state.selectedSeed === crop.id;
    const stock = state.seeds[crop.id] || 0;

    ctx.fillStyle = active ? '#FFFDF7' : LINEN_DEEP;
    ctx.strokeStyle = active ? crop.accent : '#C4B399';
    ctx.lineWidth = active ? 2.6 : 1.2;
    ctx.beginPath();
    ctx.roundRect(cx, cy, cardW, 68, 8);
    ctx.fill();
    ctx.stroke();
    pushHit(state, 'seed', cx, cy, cardW, 68, crop.id);

    ctx.fillStyle = '#7A6855';
    ctx.font = 'bold 9.5px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(crop.key, cx + 5, cy + 13);

    ctx.fillStyle = stock > 0 ? '#2E7D32' : '#9E6B47';
    ctx.font = 'bold 9.5px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText(stock > 0 ? `×${stock}` : `${crop.seedCost}g`, cx + cardW - 5, cy + 13);

    drawMiniCropIcon(ctx, crop.id, cx + cardW * 0.5, cy + 29, 13);

    ctx.fillStyle = INK;
    ctx.font = 'bold 10px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(crop.shortName, cx + cardW * 0.5, cy + 51);

    ctx.fillStyle = '#6D5843';
    ctx.font = '9.5px Georgia, serif';
    ctx.fillText(`${crop.growDays}d·${crop.sellValue}g`, cx + cardW * 0.5, cy + 63);
  }

  // Right: Harvest Basket Inventory + Instant Sell CTA (x: 1002..1270)
  const bx = 1002;
  const by = dockY + 8;
  const bw = 268;
  const totalHarvest = getTotalHarvestCount(state);
  const sellVal = getBasketSellValue(state);

  ctx.fillStyle = '#FAF3E3';
  ctx.strokeStyle = '#B88B58';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, 68, 9);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#6D4C2D';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`HARVEST BASKET (${totalHarvest})`, bx + 10, by + 17);

  let hx = bx + 18;
  let shown = 0;
  for (const crop of CROPS) {
    const cnt = state.harvest[crop.id] || 0;
    if (cnt <= 0) continue;
    if (shown >= 4) break;
    drawMiniCropIcon(ctx, crop.id, hx, by + 40, 10.5);
    ctx.fillStyle = INK;
    ctx.font = 'bold 11.5px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText(`×${cnt}`, hx + 10, by + 48);
    hx += 43;
    shown++;
  }
  if (shown === 0) {
    ctx.fillStyle = '#8C7A66';
    ctx.font = 'italic 11px Georgia, serif';
    ctx.fillText('Pick ripe crops to fill basket', bx + 10, by + 46);
  }

  const sellX = bx + bw - 78;
  ctx.fillStyle = sellVal > 0 ? '#2E7D32' : '#C9BCA6';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(sellX, by + 22, 70, 38, 8);
  ctx.fill();
  ctx.stroke();
  pushHit(state, 'sell', sellX, by + 22, 70, 38);

  ctx.fillStyle = '#FFFDF7';
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('Sell', sellX + 35, by + 38);
  ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText(`+${sellVal}g`, sellX + 35, by + 53);
}

function renderHoveredBedTooltip(ctx, state) {
  if (state.showLedger || state.hoveredBedId < 0) return;
  const bed = state.beds[state.hoveredBedId];
  if (!bed) return;

  const crop = bed.cropId ? CROP_BY_ID[bed.cropId] : null;
  const extras = [
    bed.inGlasshouse ? 'Glasshouse' : null,
    bed.mulched ? 'Mulched' : null,
  ].filter(Boolean).join(' · ');

  const label = crop
    ? `${crop.name} (${bed.stage >= 3 ? 'Ripe!' : `Day ${Math.floor(bed.daysGrown)}/${crop.growDays}`}) · Soil ${Math.round(bed.moisture)}% · Compost ${bed.compost}/3${extras ? ` · ${extras}` : ''} · ${crop.trait}`
    : `Cedar Bed · Soil ${Math.round(bed.moisture)}% · Compost ${bed.compost}/3${extras ? ` · ${extras}` : ''} · Pick seed (1–0) to sow`;

  ctx.font = 'bold 11.5px Georgia, serif';
  const tw = Math.min(CANVAS_W - 40, ctx.measureText(label).width + 26);
  const tx = (CANVAS_W - tw) * 0.5;
  const ty = CANVAS_H - 114;

  ctx.fillStyle = 'rgba(246, 239, 224, 0.95)';
  ctx.strokeStyle = '#9C7B52';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(tx, ty, tw, 24, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.fillText(label, CANVAS_W * 0.5, ty + 15.5);
}

function renderTwilightLedger(ctx, state) {
  if (!state.showLedger) return;
  const sum = state.lastDaySummary;
  const { season, dayInSeason } = getSeasonForDay(sum.dayEnded);

  const w = 564;
  const h = 382;
  const x = (CANVAS_W - w) * 0.5;
  const y = 186;

  ctx.save();
  ctx.fillStyle = 'rgba(22, 15, 10, 0.36)';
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

  ctx.strokeStyle = '#D4C3A3';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(x + 10, y + 10, w - 20, h - 20, 10);
  ctx.stroke();

  ctx.fillStyle = '#7A3B1E';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center';
  const heading = state.yearComplete
    ? 'Solstice Feast Complete — Year Ledger'
    : `End of ${season.label} Day ${dayInSeason} Ledger`;
  ctx.fillText(heading, x + w * 0.5, y + 44);

  ctx.fillStyle = '#6D5843';
  ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillText('Moisture, compost tilth & straw mulch carry cleanly into tomorrow.', x + w * 0.5, y + 66);

  const col1X = x + 26;
  const col2X = x + 290;
  const boxY = y + 84;

  // Left card: Today's Harvest & Sales
  ctx.fillStyle = LINEN_DEEP;
  ctx.strokeStyle = '#C9B89A';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.roundRect(col1X, boxY, 248, 198, 10);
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
      ctx.fillText(`×${qty}`, col1X + 234, rowY);
      ctx.textAlign = 'left';
      rowY += 32;
    }
  }

  ctx.strokeStyle = '#C9B89A';
  ctx.beginPath();
  ctx.moveTo(col1X + 14, boxY + 158);
  ctx.lineTo(col1X + 234, boxY + 158);
  ctx.stroke();
  ctx.fillStyle = '#8C3B0B';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.fillText(`Earned Today: +${sum.goldEarnedToday}g`, col1X + 14, boxY + 182);

  // Right card: Overnight Soil Carryover & Forecast
  ctx.fillStyle = LINEN_DEEP;
  ctx.strokeStyle = '#C9B89A';
  ctx.beginPath();
  ctx.roundRect(col2X, boxY, 248, 198, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.font = 'bold 13.5px Georgia, serif';
  ctx.fillText('Overnight Soil Carryover', col2X + 14, boxY + 24);

  ctx.font = '12.5px Georgia, serif';
  ctx.fillStyle = '#3E2723';
  ctx.fillText(`• Crops growing tonight: ${sum.bedsGrown}`, col2X + 14, boxY + 52);
  ctx.fillText(`• Avg soil moisture: ${sum.avgMoistureCarried}%`, col2X + 14, boxY + 76);
  ctx.fillText(`• Compost-rich beds: ${sum.compostBedsCount}/12`, col2X + 14, boxY + 100);
  ctx.fillText(`• Mulched beds: ${sum.mulchedBedsCount}/12`, col2X + 14, boxY + 124);
  ctx.fillText(`• Treasury: ${state.gold}g total`, col2X + 14, boxY + 148);

  const weatherLabel =
    sum.nextWeather === 'rain'
      ? 'Gentle Rain (+Water)'
      : sum.nextWeather === 'heatwave'
        ? 'Heatwave (Mulch!)'
        : sum.nextWeather === 'frost'
          ? 'Winter Frost (Glasshouse!)'
          : sum.nextWeather === 'festival'
            ? 'Season Festival!'
            : 'Bright Sun';
  ctx.fillStyle = '#1B4F72';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText(`Tomorrow: ${weatherLabel}`, col2X + 14, boxY + 180);

  const btnW = 224;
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
