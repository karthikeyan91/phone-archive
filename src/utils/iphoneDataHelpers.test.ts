import test from 'node:test';
import assert from 'node:assert/strict';
import { IPHONE_MODELS } from '../data/iphones';
import {
  computeModelDelta,
  filterModelsByEra,
  getAdjacentModelId,
  getModelById,
  getNormalizedSeries,
} from './iphoneDataHelpers';

test('dataset covers every flagship iPhone generation from 3G to 18 Pro chronologically', () => {
  assert.equal(IPHONE_MODELS.length, 20);
  assert.equal(IPHONE_MODELS[0].id, 'iphone-3g');
  assert.equal(IPHONE_MODELS[0].year, 2008);
  assert.equal(IPHONE_MODELS[IPHONE_MODELS.length - 1].id, 'iphone-18-pro');
  assert.equal(IPHONE_MODELS[IPHONE_MODELS.length - 1].year, 2026);

  for (let i = 1; i < IPHONE_MODELS.length; i++) {
    assert.ok(
      IPHONE_MODELS[i].year >= IPHONE_MODELS[i - 1].year,
      `Expected ${IPHONE_MODELS[i].name} year >= ${IPHONE_MODELS[i - 1].name} year`
    );
    assert.ok(IPHONE_MODELS[i].finishes.length >= 2, `Expected >=2 finishes for ${IPHONE_MODELS[i].name}`);
    assert.ok(IPHONE_MODELS[i].os.keySoftwareFeatures.length >= 3);
  }
});

test('getAdjacentModelId wraps smoothly in both directions', () => {
  assert.equal(getAdjacentModelId('iphone-3g', -1), 'iphone-18-pro');
  assert.equal(getAdjacentModelId('iphone-18-pro', 1), 'iphone-3g');
  assert.equal(getAdjacentModelId('iphone-3g', 1), 'iphone-3gs');
});

test('filterModelsByEra filters by era and keyword query accurately', () => {
  const classic = filterModelsByEra(IPHONE_MODELS, 'classic-compact');
  assert.equal(classic.length, 6);
  assert.equal(classic[0].id, 'iphone-3g');
  assert.equal(classic[classic.length - 1].id, 'iphone-5s');

  const usbC = filterModelsByEra(IPHONE_MODELS, 'all', 'USB-C');
  assert.deepEqual(
    usbC.map((m) => m.id),
    ['iphone-15-pro', 'iphone-16-pro', 'iphone-17-pro', 'iphone-18-pro']
  );
});

test('computeModelDelta accurately compares iPhone 3G and iPhone 18 Pro', () => {
  const m3g = getModelById('iphone-3g');
  const m18 = getModelById('iphone-18-pro');
  const delta = computeModelDelta(m3g, m18);

  assert.equal(delta.yearSpan, 18);
  assert.equal(delta.screenDeltaInches, 2.8);
  assert.equal(delta.cameraMultiplier, 24);
  assert.equal(delta.computeMultiplier, 540);
  assert.ok(delta.batteryDeltaPercent > 300);
});

test('getNormalizedSeries normalizes metric values to [0, 1] with max ratio 1', () => {
  const series = getNormalizedSeries(IPHONE_MODELS, 'cameraMp');
  assert.equal(series.length, 20);
  assert.equal(Math.max(...series.map((s) => s.ratio)), 1);
  assert.ok(series.every((s) => s.ratio > 0 && s.ratio <= 1));
});
