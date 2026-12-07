import test from 'node:test';
import assert from 'node:assert/strict';
import { IPHONE_MODELS } from '../data/iphones';
import { getIosVisualProfile } from './iosTheme';

test('every iPhone generation resolves to a unique historical iOS version key', () => {
  const keys = new Set(IPHONE_MODELS.map((m) => getIosVisualProfile(m).versionKey));
  assert.equal(keys.size, IPHONE_MODELS.length);
});

test('iPhone OS 2.0 and 3.0 use pure black Home Screen, metallic shelf dock, and iPod label', () => {
  const m3g = IPHONE_MODELS.find((m) => m.id === 'iphone-3g')!;
  const m3gs = IPHONE_MODELS.find((m) => m.id === 'iphone-3gs')!;
  for (const m of [m3g, m3gs]) {
    const p = getIosVisualProfile(m);
    assert.equal(p.homeHasWallpaper, false);
    assert.equal(p.dockStyle, 'metal-shelf');
    assert.equal(p.musicLabel, 'iPod');
    assert.equal(p.calcStyle, 'skeuo-lcd');
    assert.equal(p.controlCenterStyle, 'none');
  }
});

test('iOS 4-6 enable Home Screen wallpaper, angled glass shelf dock, and skeuomorphic controls', () => {
  const m4 = IPHONE_MODELS.find((m) => m.id === 'iphone-4')!;
  const m5 = IPHONE_MODELS.find((m) => m.id === 'iphone-5')!;
  assert.equal(getIosVisualProfile(m4).homeHasWallpaper, true);
  assert.equal(getIosVisualProfile(m4).dockStyle, 'glass-shelf');
  assert.equal(getIosVisualProfile(m5).lockHasCameraGrabber, true);
  assert.equal(getIosVisualProfile(m5).musicLabel, 'Music');
});

test('iOS 7-10 use 5 signal dots, flat square calculator tiles, and bottom Control Center', () => {
  const m5s = IPHONE_MODELS.find((m) => m.id === 'iphone-5s')!;
  const m7 = IPHONE_MODELS.find((m) => m.id === 'iphone-7')!;
  const p7 = getIosVisualProfile(m5s);
  const p10 = getIosVisualProfile(m7);

  assert.equal(p7.signalStyle, 'dots');
  assert.equal(p7.lockClockStyle, 'ultralight');
  assert.equal(p7.unlockPrompt, 'slide-bare');
  assert.equal(p7.controlCenterStyle, 'sheet-light');
  assert.equal(p7.calcStyle, 'flat-tiles');

  assert.equal(p10.signalStyle, 'dots');
  assert.equal(p10.unlockPrompt, 'press-home');
  assert.equal(p10.controlCenterStyle, 'card-rich');
});

test('iPhone X (iOS 11.1) through iOS 27 use modern bars, left status time, and era-specific chrome', () => {
  const mx = IPHONE_MODELS.find((m) => m.id === 'iphone-x')!;
  const m14 = IPHONE_MODELS.find((m) => m.id === 'iphone-14-pro')!;
  const m16 = IPHONE_MODELS.find((m) => m.id === 'iphone-16-pro')!;
  const m18 = IPHONE_MODELS.find((m) => m.id === 'iphone-18-pro')!;

  assert.equal(getIosVisualProfile(mx).timePosition, 'left');
  assert.equal(getIosVisualProfile(mx).controlCenterStyle, 'modular-grid');
  assert.equal(getIosVisualProfile(m14).lockClockStyle, 'bold-depth');
  assert.equal(getIosVisualProfile(m16).controlCenterStyle, 'circular-grid');
  assert.equal(getIosVisualProfile(m16).supportsDarkIcons, true);
  assert.equal(getIosVisualProfile(m18).dockStyle, 'liquid-glass-pill');
  assert.equal(getIosVisualProfile(m18).controlCenterStyle, 'liquid-glass-grid');
});
