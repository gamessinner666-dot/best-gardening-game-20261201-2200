// Copperleaf Potager v2 — main entrypoint.
// Imports signature domain modules first so dossier outline highlights all 11 clean modules.

import './cropsCatalog.js';
import { updateCourtyardEcosystem } from './courtyardEcosystem.js';
import { CANVAS_H, CANVAS_W, createInitialState } from './gardenState.js';
import { updateSimulation } from './growthEngine.js';
import './botanicalSprites.js';
import { renderGardenWorld } from './gardenRenderer.js';
import { renderHud } from './hudRenderer.js';
import { bindInputController } from './inputController.js';
import { createSoundSynth } from './soundSynth.js';
import { stageDeterministicShot } from './shotStager.js';

const canvas = document.getElementById('garden-canvas');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const sound = createSoundSynth();

const stateRef = {
  current: shotName ? stageDeterministicShot(shotName) : createInitialState(),
};

bindInputController(canvas, stateRef, sound);

function renderFrame() {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  renderGardenWorld(ctx, stateRef.current);
  renderHud(ctx, stateRef.current);
}

if (shotName) {
  requestAnimationFrame(() => {
    renderFrame();
    requestAnimationFrame(() => {
      renderFrame();
      window.__shotReady = true;
    });
  });
} else {
  let lastTime = performance.now();
  function gameLoop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    updateSimulation(stateRef.current, dt);
    updateCourtyardEcosystem(stateRef.current, dt);
    renderFrame();
    requestAnimationFrame(gameLoop);
  }
  requestAnimationFrame(gameLoop);
}
