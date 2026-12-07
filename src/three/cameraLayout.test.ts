import test from 'node:test';
import assert from 'node:assert/strict';
import { IPHONE_MODELS } from '../data/iphones';
import { ALL_PHONE_MODELS, GOOGLE_MODELS, NOTHING_MODELS, SAMSUNG_MODELS } from '../data/allPhones';
import { computeCameraLayout, MM_TO_UNIT } from './cameraLayout';

test('no camera lens, flash, LiDAR, thermometer, or mic overlaps on any of the 43 phone models', () => {
  assert.equal(ALL_PHONE_MODELS.length, 43);
  for (const model of ALL_PHONE_MODELS) {
    const { elements } = computeCameraLayout(model);
    for (let i = 0; i < elements.length; i++) {
      for (let j = i + 1; j < elements.length; j++) {
        const a = elements[i];
        const b = elements[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        const rA = a.kind === 'lens' || a.kind === 'aperture-lens' ? a.radius * 1.04 : a.radius;
        const rB = b.kind === 'lens' || b.kind === 'aperture-lens' ? b.radius * 1.04 : b.radius;
        const gap = dist - (rA + rB);
        assert.ok(
          gap > 0.015,
          `${model.name}: ${a.id} and ${b.id} overlap or crowd (gap=${gap.toFixed(4)})`
        );
      }
    }
  }
});

test('all elements inside a camera plateau stay strictly within the plateau bounds across all brands', () => {
  for (const model of ALL_PHONE_MODELS) {
    const { plateau, elements } = computeCameraLayout(model);
    if (plateau.shape === 'none') continue;

    const minX = plateau.x - plateau.width / 2;
    const maxX = plateau.x + plateau.width / 2;
    const minY = plateau.y - plateau.height / 2;
    const maxY = plateau.y + plateau.height / 2;

    for (const el of elements) {
      if (el.outsidePlateau) continue;
      const r = el.kind === 'lens' || el.kind === 'aperture-lens' ? el.radius * 1.03 : el.radius;
      if (plateau.shape === 'circle') {
        const distFromCenter = Math.hypot(el.x - plateau.x, el.y - plateau.y);
        assert.ok(
          distFromCenter + r < plateau.width / 2 - 0.015,
          `${model.name}: ${el.id} clips circular plateau edge`
        );
      } else {
        assert.ok(el.x - r > minX + 0.015, `${model.name}: ${el.id} clips right edge of plateau`);
        assert.ok(el.x + r < maxX - 0.015, `${model.name}: ${el.id} clips left edge of plateau`);
        assert.ok(el.y - r > minY + 0.015, `${model.name}: ${el.id} clips bottom edge of plateau`);
        assert.ok(el.y + r < maxY - 0.015, `${model.name}: ${el.id} clips top edge of plateau`);
      }
    }
  }
});

test('iPhone 12 Pro through 16 Pro align Flash above and LiDAR symmetrically below the right-center lens', () => {
  const lidarSquares = IPHONE_MODELS.filter((m) => m.hardware.cameraStyle === 'square-triple-lidar');
  assert.equal(lidarSquares.length, 5);

  for (const model of lidarSquares) {
    const { plateau, elements } = computeCameraLayout(model);
    const midRight = elements.find((e) => e.id === 'lens-mid-right')!;
    const flash = elements.find((e) => e.id === 'flash')!;
    const lidar = elements.find((e) => e.id === 'lidar')!;

    assert.equal(flash.x, midRight.x, `${model.name}: Flash X must align with mid-right lens`);
    assert.equal(lidar.x, midRight.x, `${model.name}: LiDAR X must align with mid-right lens`);
    assert.ok(
      Math.abs((flash.y - plateau.y) + (lidar.y - plateau.y)) < 1e-6,
      `${model.name}: Flash and LiDAR must be vertically symmetric around plateau center`
    );
  }
});

test('iPhone 17 Pro and 18 Pro use triangular Pro triple-lens setup with aligned right Flash/Mic/LiDAR', () => {
  for (const id of ['iphone-17-pro', 'iphone-18-pro']) {
    const model = IPHONE_MODELS.find((m) => m.id === id)!;
    const { plateau, elements } = computeCameraLayout(model);
    const lenses = elements.filter((e) => e.kind === 'lens' || e.kind === 'aperture-lens');
    const flash = elements.find((e) => e.id === 'flash')!;
    const mic = elements.find((e) => e.id === 'rear-mic')!;
    const lidar = elements.find((e) => e.id === 'lidar')!;

    assert.equal(lenses.length, 3);
    assert.equal(flash.x, lidar.x);
    assert.equal(mic.x, flash.x);
    assert.equal(mic.y, plateau.y);
  }
});

test('Google Pixel 8/9/10 Pro align three lenses level with stacked Flash and Thermometer', () => {
  const modernPixels = GOOGLE_MODELS.filter((m) => m.year >= 2023);
  assert.equal(modernPixels.length, 3);
  for (const model of modernPixels) {
    const { plateau, elements } = computeCameraLayout(model);
    const lenses = elements.filter((e) => e.kind === 'lens');
    const flash = elements.find((e) => e.id === 'flash')!;
    const therm = elements.find((e) => e.id === 'thermometer')!;
    assert.equal(lenses.length, 3);
    for (const l of lenses) assert.equal(l.y, plateau.y);
    assert.equal(flash.x, therm.x);
    assert.ok(flash.y > therm.y);
  }
});

test('Nothing Phone lineup covers all 5 models with signature Glyph patterns and clean optics', () => {
  assert.equal(NOTHING_MODELS.length, 5);
  for (const model of NOTHING_MODELS) {
    assert.ok(model.hardware.glyphPattern && model.hardware.glyphPattern !== 'none');
    const { elements } = computeCameraLayout(model);
    assert.ok(elements.some((e) => e.kind === 'lens'));
    assert.ok(elements.some((e) => e.kind === 'flash'));
  }
});

test('Samsung Galaxy S Ultra models align 3 vertical main lenses beside Laser AF, Flash, and 3x Tele', () => {
  const ultras = SAMSUNG_MODELS.filter((m) => m.id.includes('ultra'));
  assert.equal(ultras.length, 5);
  for (const model of ultras) {
    const { elements } = computeCameraLayout(model);
    const uw = elements.find((e) => e.id === 'lens-uw')!;
    const main = elements.find((e) => e.id === 'lens-main')!;
    const peri = elements.find((e) => e.id === 'lens-periscope')!;
    const laser = elements.find((e) => e.id === 'laser-af')!;
    const flash = elements.find((e) => e.id === 'flash')!;
    const tele3 = elements.find((e) => e.id === 'lens-tele-3x')!;

    assert.equal(uw.x, main.x);
    assert.equal(main.x, peri.x);
    assert.equal(laser.x, flash.x);
    assert.equal(flash.x, tele3.x);
    assert.ok(uw.y > main.y && main.y > peri.y);
  }
});

test('iPhone 5 and 5s center lens, mic, and flash vertically inside the top glass inlay strip', () => {
  for (const id of ['iphone-5', 'iphone-5s']) {
    const model = IPHONE_MODELS.find((m) => m.id === id)!;
    const h = model.dimensions.heightMm * MM_TO_UNIT;
    const expectedStripCenterY = h / 2 - (h * 0.125) / 2 - 0.038 * 1.15;
    const { elements } = computeCameraLayout(model);
    assert.equal(elements.length, 3);
    for (const el of elements) {
      assert.ok(Math.abs(el.y - expectedStripCenterY) < 1e-6, `${model.name}: ${el.id} must be centered in top glass strip`);
    }
  }
});
