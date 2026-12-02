// Responsive keyboard & mouse input controller for Copperleaf Potager v2.
// Supports click-to-walk/act, WASD/Arrows gardener movement, keys 1-0 seeds, Q/W/E/F tools.

import { CROPS } from './cropsCatalog.js';
import { BED_COLS, BED_ROWS, CANVAS_H, CANVAS_W, createInitialState } from './gardenState.js';
import { moveGardenerTowardBed } from './courtyardEcosystem.js';
import {
  beginNextDay,
  fulfillMarketOrder,
  interactWithBed,
  openDayEndLedger,
  refillWateringCan,
  sellHarvestBasket,
} from './growthEngine.js';

function getCanvasPoint(canvas, evt) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((evt.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((evt.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

function hitTestBed(state, x, y) {
  for (const bed of state.beds) {
    if (x >= bed.x && x <= bed.x + bed.w && y >= bed.y && y <= bed.y + bed.h) {
      return bed;
    }
  }
  return null;
}

function insideRect(r, x, y) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function bindInputController(canvas, stateRef, sound) {
  canvas.addEventListener('mousemove', (evt) => {
    const state = stateRef.current;
    const pt = getCanvasPoint(canvas, evt);
    state.cursorX = pt.x;
    state.cursorY = pt.y;
    const bed = hitTestBed(state, pt.x, pt.y);
    if (bed) state.hoveredBedId = bed.id;
  });

  canvas.addEventListener('mousedown', (evt) => {
    const state = stateRef.current;
    const pt = getCanvasPoint(canvas, evt);
    state.cursorX = pt.x;
    state.cursorY = pt.y;

    for (let i = state.hitRects.length - 1; i >= 0; i--) {
      const hr = state.hitRects[i];
      if (!insideRect(hr, pt.x, pt.y)) continue;

      if (hr.id === 'nextDay') {
        if (state.yearComplete) stateRef.current = createInitialState();
        else beginNextDay(state, sound);
        return;
      }
      if (state.showLedger) return;

      if (hr.id === 'tool') {
        state.activeTool = hr.payload;
        return;
      }
      if (hr.id === 'seed') {
        state.activeTool = 'seed';
        state.selectedSeed = hr.payload;
        return;
      }
      if (hr.id === 'sell') {
        sellHarvestBasket(state, sound);
        return;
      }
      if (hr.id === 'order') {
        fulfillMarketOrder(state, sound);
        return;
      }
      if (hr.id === 'refill') {
        refillWateringCan(state, sound);
        return;
      }
      if (hr.id === 'endDay') {
        openDayEndLedger(state, sound);
        return;
      }
    }

    if (state.showLedger) return;

    if (insideRect(state.barrelRect, pt.x, pt.y)) {
      refillWateringCan(state, sound);
      return;
    }
    if (insideRect(state.stallRect, pt.x, pt.y)) {
      sellHarvestBasket(state, sound);
      return;
    }

    const bed = hitTestBed(state, pt.x, pt.y);
    if (bed) {
      state.hoveredBedId = bed.id;
      interactWithBed(state, bed, sound);
    } else if (pt.y > 140 && pt.y < CANVAS_H - 96) {
      state.gardener.targetX = pt.x;
      state.gardener.targetY = pt.y;
    }
  });

  window.addEventListener('keydown', (evt) => {
    const state = stateRef.current;
    const k = evt.key.toLowerCase();

    if (state.showLedger) {
      if (k === 'enter' || k === ' ') {
        evt.preventDefault();
        if (state.yearComplete) stateRef.current = createInitialState();
        else beginNextDay(state, sound);
      }
      return;
    }

    if (k === 'q') state.activeTool = 'water';
    else if (k === 'w') state.activeTool = 'harvest';
    else if (k === 'e') state.activeTool = 'compost';
    else if (k === 'f') state.activeTool = 'mulch';
    else if (k === 'r') refillWateringCan(state, sound);
    else if (k === 's') sellHarvestBasket(state, sound);
    else if (k === 'o') fulfillMarketOrder(state, sound);
    else if (k === 'n' || k === 'enter') openDayEndLedger(state, sound);
    else if ((k >= '1' && k <= '9') || k === '0') {
      const idx = k === '0' ? 9 : Number(k) - 1;
      if (CROPS[idx]) {
        state.activeTool = 'seed';
        state.selectedSeed = CROPS[idx].id;
      }
    } else if (k === 'arrowright' || k === 'd') {
      state.hoveredBedId = (state.hoveredBedId + 1) % (BED_COLS * BED_ROWS);
      moveGardenerTowardBed(state, state.beds[state.hoveredBedId]);
    } else if (k === 'arrowleft' || k === 'a') {
      state.hoveredBedId = (state.hoveredBedId + BED_COLS * BED_ROWS - 1) % (BED_COLS * BED_ROWS);
      moveGardenerTowardBed(state, state.beds[state.hoveredBedId]);
    } else if (k === 'arrowdown') {
      state.hoveredBedId = (state.hoveredBedId + BED_COLS) % (BED_COLS * BED_ROWS);
      moveGardenerTowardBed(state, state.beds[state.hoveredBedId]);
    } else if (k === 'arrowup') {
      state.hoveredBedId = (state.hoveredBedId + BED_COLS * (BED_ROWS - 1)) % (BED_COLS * BED_ROWS);
      moveGardenerTowardBed(state, state.beds[state.hoveredBedId]);
    } else if (k === ' ') {
      evt.preventDefault();
      const bed = state.beds[state.hoveredBedId];
      if (bed) interactWithBed(state, bed, sound);
    }
  });
}
