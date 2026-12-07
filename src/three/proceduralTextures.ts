import * as THREE from 'three';
import { FinishOption, IphoneModel } from '../data/iphones';
import { getIosVisualProfile } from '../utils/iosTheme';

export function createBrushedMetalBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y++) {
      const shade = 116 + Math.floor(((Math.sin(y * 2.1) + Math.cos(y * 5.7)) * 0.5 + 0.5) * 24);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(0, y, 256, 1);
    }
    for (let i = 0; i < 480; i++) {
      const y = (i * 17) % 256;
      const x = (i * 43) % 256;
      const len = 36 + (i % 100);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.09)' : 'rgba(0,0,0,0.09)';
      ctx.fillRect(x, y, len, 1);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 5);
  tex.anisotropy = anisotropy;
  return tex;
}

export function createMatteGlassBumpTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const img = ctx.createImageData(128, 128);
    let seed = 4219;
    for (let i = 0; i < img.data.length; i += 4) {
      seed = (seed * 16807) % 2147483647;
      const v = 121 + (seed % 14);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 14);
  tex.anisotropy = anisotropy;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
    grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
    grad.addColorStop(0.38, 'rgba(15, 23, 42, 0.22)');
    grad.addColorStop(0.72, 'rgba(15, 23, 42, 0.06)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Photorealistic multi-coated sapphire camera lens texture with concentric optical baffles,
 * deep optical glass coating tint, softbox catchlights, and optional 6-blade mechanical iris.
 */
export function createCameraLensTexture(
  anisotropy: number,
  withVariableAperture = false
): THREE.CanvasTexture {
  const size = 256;
  const c = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    // Deep optical housing base
    ctx.fillStyle = '#07080B';
    ctx.fillRect(0, 0, size, size);

    // Outer recessed metallic chamfer
    const outerGrad = ctx.createLinearGradient(0, 0, size, size);
    outerGrad.addColorStop(0, '#3C424E');
    outerGrad.addColorStop(0.45, '#12151C');
    outerGrad.addColorStop(1, '#2D323D');
    ctx.fillStyle = outerGrad;
    ctx.beginPath();
    ctx.arc(c, c, 124, 0, Math.PI * 2);
    ctx.fill();

    // Inner matte black baffle steps
    const baffles = [
      { r: 112, fill: '#0A0C10', stroke: 'rgba(255,255,255,0.10)' },
      { r: 94, fill: '#11141B', stroke: 'rgba(255,255,255,0.08)' },
      { r: 78, fill: '#080A0E', stroke: 'rgba(255,255,255,0.12)' },
    ];
    for (const b of baffles) {
      ctx.fillStyle = b.fill;
      ctx.beginPath();
      ctx.arc(c, c, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = b.stroke;
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Optional mechanical 6-blade variable aperture iris (iPhone 18 Pro)
    if (withVariableAperture) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(c, c, 74, 0, Math.PI * 2);
      ctx.clip();
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.save();
        ctx.translate(c, c);
        ctx.rotate(a);
        const bladeGrad = ctx.createLinearGradient(-40, -60, 40, -18);
        bladeGrad.addColorStop(0, '#303642');
        bladeGrad.addColorStop(1, '#161A22');
        ctx.fillStyle = bladeGrad;
        ctx.strokeStyle = 'rgba(255,255,255,0.22)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(-70, -75);
        ctx.lineTo(75, -75);
        ctx.lineTo(22, -26);
        ctx.lineTo(-42, -32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    // Center multi-coated optical glass element
    const glassR = withVariableAperture ? 32 : 52;
    const opticGrad = ctx.createRadialGradient(c - 12, c - 12, 4, c, c, glassR);
    opticGrad.addColorStop(0, '#1C3F6E');
    opticGrad.addColorStop(0.35, '#0F2242');
    opticGrad.addColorStop(0.7, '#091120');
    opticGrad.addColorStop(1, '#04060A');
    ctx.fillStyle = opticGrad;
    ctx.beginPath();
    ctx.arc(c, c, glassR, 0, Math.PI * 2);
    ctx.fill();

    // Inner aperture pupil
    ctx.fillStyle = '#020408';
    ctx.beginPath();
    ctx.arc(c, c, glassR * 0.48, 0, Math.PI * 2);
    ctx.fill();

    // Anti-reflective sapphire emerald/violet optical coating glints
    const arGreen = ctx.createRadialGradient(c + 16, c + 14, 1, c + 16, c + 14, 24);
    arGreen.addColorStop(0, 'rgba(52, 211, 153, 0.55)');
    arGreen.addColorStop(0.6, 'rgba(56, 189, 248, 0.18)');
    arGreen.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = arGreen;
    ctx.beginPath();
    ctx.arc(c + 16, c + 14, 24, 0, Math.PI * 2);
    ctx.fill();

    const arViolet = ctx.createRadialGradient(c - 18, c - 16, 1, c - 18, c - 16, 20);
    arViolet.addColorStop(0, 'rgba(147, 197, 253, 0.72)');
    arViolet.addColorStop(0.5, 'rgba(139, 92, 246, 0.25)');
    arViolet.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = arViolet;
    ctx.beginPath();
    ctx.arc(c - 18, c - 16, 20, 0, Math.PI * 2);
    ctx.fill();

    // Crisp studio softbox catchlight arc across sapphire crystal
    ctx.strokeStyle = 'rgba(255,255,255,0.42)';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(c, c, 96, -Math.PI * 0.82, -Math.PI * 0.45);
    ctx.stroke();

    // Pinpoint specular highlight
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.beginPath();
    ctx.ellipse(c - 18, c - 18, 6, 4, -0.6, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function createFlashTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const c = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const bg = ctx.createRadialGradient(c, c, 4, c, c, 60);
    bg.addColorStop(0, '#FFFDF5');
    bg.addColorStop(0.55, '#F6E4B8');
    bg.addColorStop(0.85, '#D7BA7A');
    bg.addColorStop(1, '#8F7A52');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.arc(c, c, 60, 0, Math.PI * 2);
    ctx.fill();

    // Fresnel concentric rings of True Tone LED lens
    ctx.strokeStyle = 'rgba(160, 125, 60, 0.35)';
    ctx.lineWidth = 2;
    for (const r of [16, 28, 40, 50]) {
      ctx.beginPath();
      ctx.arc(c, c, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function createStudioBackdropTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(256, 220, 30, 256, 256, 360);
    grad.addColorStop(0, '#FAFBFD');
    grad.addColorStop(0.55, '#EEF1F5');
    grad.addColorStop(1, '#DFE4EC');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createScreenTexture(
  model: IphoneModel,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const brand = model.brand ?? 'apple';
  const profile = getIosVisualProfile(model);

  if (ctx) {
    const w = canvas.width;
    const h = canvas.height;
    const [c1, c2, c3] = model.os.wallpaperGradient;

    if (brand === 'google') {
      // Google Pixel: Lush Material You sculptural wallpaper + At a Glance + iconic 2-line clock
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, c1);
      bg.addColorStop(0.55, c2);
      bg.addColorStop(1, c3);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Soft Material You organic bloom
      const bloom = ctx.createRadialGradient(w * 0.65, h * 0.52, 20, w * 0.6, h * 0.55, w * 0.78);
      bloom.addColorStop(0, 'rgba(255,255,255,0.28)');
      bloom.addColorStop(0.6, `${model.os.wallpaperAccent}55`);
      bloom.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, w, h);

      // Status bar
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('9:41', 40, 52);
      ctx.textAlign = 'right';
      ctx.fillText('5G  100%', w - 40, 52);

      // At a Glance top-left date + weather
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.font = '500 25px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`Thu, Oct ${model.year >= 2024 ? '18' : '24'}`, 52, 148);
      ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.fillText('72°  Partly Sunny', 52, 184);

      if (model.os.eraStyle === 'pixel-material-you') {
        // Iconic Android 12–16 two-line stacked Material You clock
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,255,255,0.96)';
        ctx.font = '700 184px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('09', w / 2, 430);
        ctx.fillText('41', w / 2, 595);
      } else {
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '300 122px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('9:41', w / 2, 360);
      }

      // Fingerprint unlock ring + OS label
      ctx.strokeStyle = 'rgba(255,255,255,0.82)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(w / 2, h - 185, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h - 185, 22, 0, Math.PI * 1.4);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.84)';
      ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(model.os.osVersion, w / 2, h - 98);

      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      roundRect(ctx, w / 2 - 90, h - 30, 180, 8, 4);
      ctx.fill();
    } else if (brand === 'nothing') {
      // Nothing OS: Architectural dark matte canvas + dot-matrix clock + red signature accent
      ctx.fillStyle = '#090A0D';
      ctx.fillRect(0, 0, w, h);

      // Subtle glass geometric wallpaper curve
      const orb = ctx.createRadialGradient(w * 0.5, h * 0.62, 30, w * 0.5, h * 0.62, w * 0.72);
      orb.addColorStop(0, 'rgba(255,255,255,0.16)');
      orb.addColorStop(0.55, 'rgba(215,25,33,0.16)');
      orb.addColorStop(1, 'rgba(9,10,13,0)');
      ctx.fillStyle = orb;
      ctx.fillRect(0, 0, w, h);

      // Dot grid background pattern
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      for (let gx = 36; gx < w - 20; gx += 28) {
        for (let gy = 540; gy < h - 160; gy += 28) {
          ctx.beginPath();
          ctx.arc(gx, gy, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Status bar
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = '600 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('09:41', 38, 52);
      ctx.textAlign = 'right';
      ctx.fillText('5G 100%', w - 38, 52);

      // Dot-matrix styled Lock Screen Date & Clock
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.72)';
      ctx.font = '600 22px "JetBrains Mono", monospace';
      ctx.fillText('THU · JUL 17', w / 2, 165);

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 124px "JetBrains Mono", monospace';
      ctx.fillText('09:41', w / 2, 305);

      // Nothing circular widgets row
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath();
      ctx.arc(140, 415, 56, 0, Math.PI * 2);
      ctx.fill();
      roundRect(ctx, 224, 359, 210, 112, 56);
      ctx.fill();

      ctx.fillStyle = '#D71921';
      ctx.beginPath();
      ctx.arc(140, 405, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 22px "JetBrains Mono", monospace';
      ctx.fillText('72°', 140, 448);
      ctx.fillText(model.os.osVersion.replace('Nothing ', ''), 329, 422);

      // Fingerprint ring
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(w / 2, h - 180, 34, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#D71921';
      ctx.beginPath();
      ctx.arc(w / 2, h - 180, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      roundRect(ctx, w / 2 - 86, h - 28, 172, 7, 3.5);
      ctx.fill();
    } else if (brand === 'samsung') {
      // Samsung Galaxy S: Vivid Dynamic AMOLED prism wallpaper + One UI / TouchWiz lock clock
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, c1);
      bg.addColorStop(0.5, c2);
      bg.addColorStop(1, c3);
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Sculptural Galaxy glass petal highlights
      const petal = ctx.createRadialGradient(w * 0.5, h * 0.58, 12, w * 0.5, h * 0.58, w * 0.68);
      petal.addColorStop(0, 'rgba(255,255,255,0.36)');
      petal.addColorStop(0.45, `${model.os.wallpaperAccent}77`);
      petal.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = petal;
      ctx.fillRect(0, 0, w, h);

      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('9:41', 40, 52);
      ctx.textAlign = 'right';
      ctx.fillText(model.year >= 2021 ? '5G  100%' : 'LTE  100%', w - 40, 52);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#FFFFFF';
      ctx.font = model.year >= 2024 ? '700 132px "Plus Jakarta Sans", sans-serif' : '300 122px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('9:41', w / 2, 265);

      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`Wed, Feb ${model.year >= 2025 ? '7' : '25'}  ·  ${model.os.osVersion}`, w / 2, 316);

      // One UI 7/8.5 Now Bar pill at bottom for S25/S26 Ultra
      if (model.year >= 2025) {
        ctx.fillStyle = 'rgba(15,23,42,0.72)';
        roundRect(ctx, w / 2 - 140, h - 128, 280, 60, 30);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.32)';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('Now Brief · 72° Clear', w / 2, h - 91);
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.82)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(w / 2, h - 180, 32, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      roundRect(ctx, w / 2 - 90, h - 30, 180, 8, 4);
      ctx.fill();
    } else {
      // APPLE iPHONE — Exact historical iOS Lock Screens (iPhone OS 2.0 → iOS 27)
      if (profile.versionKey === 'os2' || profile.versionKey === 'os3') {
        ctx.fillStyle = '#02050C';
        ctx.fillRect(0, 0, w, h);
        const earth = ctx.createRadialGradient(w * 0.5, h * 0.84, 60, w * 0.5, h * 0.84, w * 0.82);
        earth.addColorStop(0, '#60D5FF');
        earth.addColorStop(0.36, '#1B7CC4');
        earth.addColorStop(0.68, '#0C3B75');
        earth.addColorStop(0.86, '#051633');
        earth.addColorStop(1, '#02050C');
        ctx.fillStyle = earth;
        ctx.fillRect(0, 0, w, h);
      } else if (profile.versionKey === 'ios4' || profile.versionKey === 'ios5') {
        const bg = ctx.createLinearGradient(0, 0, w * 0.3, h);
        bg.addColorStop(0, '#56738C');
        bg.addColorStop(0.5, '#7C9BB3');
        bg.addColorStop(1, '#415B70');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 24; i++) {
          const dx = ((i * 89 + 45) % (w - 70)) + 35;
          const dy = ((i * 137 + 230) % (h - 380)) + 200;
          const r = 10 + (i % 4) * 6;
          const dropGrad = ctx.createRadialGradient(dx - r * 0.3, dy - r * 0.3, 1, dx, dy, r);
          dropGrad.addColorStop(0, 'rgba(255,255,255,0.75)');
          dropGrad.addColorStop(0.55, 'rgba(220,238,255,0.2)');
          dropGrad.addColorStop(1, 'rgba(15,32,50,0.4)');
          ctx.beginPath();
          ctx.arc(dx, dy, r, 0, Math.PI * 2);
          ctx.fillStyle = dropGrad;
          ctx.fill();
        }
      } else if (profile.versionKey === 'ios7') {
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#2784E8');
        bg.addColorStop(0.45, '#56CCF2');
        bg.addColorStop(1, '#A29BFE');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
        const circles: Array<[number, number, number, string]> = [
          [100, 220, 95, 'rgba(255,255,255,0.22)'],
          [390, 190, 115, 'rgba(196,181,253,0.32)'],
          [270, 440, 130, 'rgba(255,255,255,0.18)'],
          [90, 660, 110, 'rgba(56,189,248,0.32)'],
          [410, 740, 120, 'rgba(244,114,182,0.25)'],
        ];
        for (const [cx, cy, r, fill] of circles) {
          ctx.fillStyle = fill;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (model.year >= 2017) {
        ctx.fillStyle = '#05070C';
        ctx.fillRect(0, 0, w, h);

        const glow1 = ctx.createRadialGradient(w * 0.2, h * 0.54, 10, w * 0.3, h * 0.56, w * 0.92);
        glow1.addColorStop(0, c2);
        glow1.addColorStop(0.5, `${c1}CC`);
        glow1.addColorStop(1, 'rgba(5,7,12,0)');
        ctx.fillStyle = glow1;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(-60, h * 0.68);
        ctx.bezierCurveTo(w * 0.25, h * 0.34, w * 0.72, h * 0.74, w + 60, h * 0.38);
        ctx.lineTo(w + 60, h * 0.64);
        ctx.bezierCurveTo(w * 0.72, h * 0.92, w * 0.25, h * 0.58, -60, h * 0.88);
        ctx.closePath();
        const ribbonGrad = ctx.createLinearGradient(0, h * 0.35, w, h * 0.85);
        ribbonGrad.addColorStop(0, `${c3}E8`);
        ribbonGrad.addColorStop(0.45, `${model.os.wallpaperAccent}D8`);
        ribbonGrad.addColorStop(1, `${c2}AA`);
        ctx.fillStyle = ribbonGrad;
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(-40, h * 0.68);
        ctx.bezierCurveTo(w * 0.25, h * 0.34, w * 0.72, h * 0.74, w + 40, h * 0.38);
        ctx.strokeStyle = 'rgba(255,255,255,0.48)';
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.restore();
      } else {
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, c1);
        bg.addColorStop(0.5, c2);
        bg.addColorStop(1, c3);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }

      const isClassic = model.hardware.frontStyle === 'classic-bezel';
      const statusY = isClassic ? 38 : 54;
      if (profile.lockClockStyle === 'skeuo-bar') {
        ctx.fillStyle = 'rgba(0,0,0,0.75)';
        ctx.fillRect(0, 0, w, 54);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.font = '600 22px -apple-system, BlinkMacSystemFont, sans-serif';

      if (profile.signalStyle === 'dots') {
        for (let i = 0; i < 5; i++) {
          ctx.beginPath();
          ctx.arc(38 + i * 16, statusY - 6, 5, 0, Math.PI * 2);
          if (i < 4) ctx.fill();
          else {
            ctx.strokeStyle = 'rgba(255,255,255,0.85)';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
        }
      } else {
        ctx.textAlign = 'left';
        ctx.fillText(profile.timePosition === 'left' ? '9:41' : profile.networkLabel, 42, statusY);
      }

      ctx.textAlign = 'right';
      ctx.fillText(profile.timePosition === 'left' ? `${profile.networkLabel}  100%` : '100%', w - 42, statusY);

      const clockTop = isClassic ? 132 : 184;
      if (profile.lockClockStyle === 'skeuo-bar') {
        ctx.fillStyle = 'rgba(0,0,0,0.52)';
        ctx.fillRect(0, 54, w, 204);
        ctx.fillStyle = 'rgba(255,255,255,0.11)';
        ctx.fillRect(0, 54, w, 102);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,0.9)';
      ctx.font = '500 26px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText(profile.lockDateText, w / 2, clockTop);

      ctx.fillStyle = profile.lockClockStyle === 'liquid-tall' ? 'rgba(255,255,255,0.86)' : '#FFFFFF';
      ctx.font =
        profile.lockClockStyle === 'liquid-tall'
          ? '600 148px -apple-system, BlinkMacSystemFont, sans-serif'
          : profile.lockClockStyle === 'bold-depth'
          ? '700 134px -apple-system, BlinkMacSystemFont, sans-serif'
          : profile.lockClockStyle === 'ultralight'
          ? '200 124px -apple-system, BlinkMacSystemFont, sans-serif'
          : '300 118px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillText('9:41', w / 2, clockTop + 124);

      if (profile.lockClockStyle === 'bold-depth' || profile.lockClockStyle === 'liquid-tall') {
        ctx.fillStyle = 'rgba(255,255,255,0.16)';
        roundRect(ctx, 84, clockTop + 150, 156, 48, 22);
        ctx.fill();
        roundRect(ctx, 268, clockTop + 150, 160, 48, 22);
        ctx.fill();
        if (profile.lockClockStyle === 'liquid-tall') {
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 2;
          roundRect(ctx, 84, clockTop + 150, 156, 48, 22);
          ctx.stroke();
          roundRect(ctx, 268, clockTop + 150, 160, 48, 22);
          ctx.stroke();
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '500 21px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText('72° Clear', 162, clockTop + 182);
        ctx.fillText(model.os.osVersion, 348, clockTop + 182);
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.font = '500 22px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(model.os.osVersion, w / 2, clockTop + 164);
      }

      if (profile.unlockPrompt === 'slide-track') {
        ctx.fillStyle = 'rgba(0,0,0,0.68)';
        ctx.fillRect(0, h - 156, w, 156);
        ctx.fillStyle = 'rgba(18,21,26,0.92)';
        roundRect(ctx, 44, h - 116, w - 88, 76, 16);
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.28)';
        ctx.lineWidth = 2;
        ctx.stroke();

        const knobGrad = ctx.createLinearGradient(0, h - 108, 0, h - 48);
        knobGrad.addColorStop(0, '#FFFFFF');
        knobGrad.addColorStop(1, '#CBD5E1');
        ctx.fillStyle = knobGrad;
        roundRect(ctx, 52, h - 108, 92, 60, 12);
        ctx.fill();

        ctx.fillStyle = '#475569';
        ctx.font = '700 32px sans-serif';
        ctx.fillText('→', 98, h - 66);

        ctx.fillStyle = 'rgba(255,255,255,0.82)';
        ctx.font = '300 28px -apple-system, sans-serif';
        ctx.fillText('slide to unlock', w / 2 + 36, h - 68);
      } else if (profile.unlockPrompt === 'slide-bare') {
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.font = '200 30px -apple-system, sans-serif';
        ctx.fillText('> slide to unlock', w / 2, h - 68);
      } else if (profile.unlockPrompt === 'press-home') {
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.font = '500 24px -apple-system, sans-serif';
        ctx.fillText('Press home to unlock', w / 2, h - 68);
      } else {
        ctx.fillStyle = profile.lockClockStyle === 'liquid-tall' ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.16)';
        ctx.beginPath();
        ctx.arc(88, h - 106, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(w - 88, h - 106, 34, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = 3;
        ctx.strokeRect(79, h - 117, 18, 22);
        ctx.strokeRect(w - 102, h - 116, 28, 20);

        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        roundRect(ctx, w / 2 - 96, h - 32, 192, 9, 4.5);
        ctx.fill();
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

export function createBackEmblemTexture(
  model: IphoneModel,
  finish: FinishOption,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const brand = model.brand ?? 'apple';

  if (ctx) {
    ctx.clearRect(0, 0, 512, 1024);
    const strongInk = finish.isDarkBack ? 'rgba(255,255,255,0.48)' : 'rgba(30,41,59,0.34)';
    const subInk = finish.isDarkBack ? 'rgba(255,255,255,0.28)' : 'rgba(30,41,59,0.20)';

    if (brand === 'google') {
      // Iconic centered geometric Google "G" emblem
      const cx = 256;
      const cy = model.hardware.hasRearFingerprint ? 610 : 535;
      const rOuter = 44;
      const strokeW = 14;

      ctx.save();
      ctx.strokeStyle = strongInk;
      ctx.lineWidth = strokeW;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.arc(cx, cy, rOuter - strokeW / 2, -Math.PI * 0.24, Math.PI * 1.98, true);
      ctx.stroke();

      // Horizontal crossbar of the G
      ctx.fillStyle = strongInk;
      ctx.fillRect(cx + 2, cy - strokeW / 2, rOuter - 2, strokeW);
      ctx.restore();
    } else if (brand === 'samsung') {
      // Sleek geometric SAMSUNG wordmark cleanly in the lower-third of the rear glass
      const cx = 256;
      const cy = model.year <= 2018 ? 445 : 790;
      ctx.save();
      ctx.fillStyle = strongInk;
      ctx.font = '800 34px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.letterSpacing = '6px';
      ctx.fillText('SAMSUNG', cx, cy);
      ctx.restore();
    } else if (brand === 'nothing') {
      // Exposed transparent industrial deck: layered PCB ribs, wireless coil, screws, red indicator & dot-matrix NOTHING
      const panelLight = finish.isDarkBack ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.08)';
      const panelMid = finish.isDarkBack ? 'rgba(255,255,255,0.13)' : 'rgba(15,23,42,0.13)';
      const traceStroke = finish.isDarkBack ? 'rgba(255,255,255,0.22)' : 'rgba(15,23,42,0.22)';
      const coilStroke = finish.isDarkBack ? 'rgba(215,220,232,0.34)' : 'rgba(60,68,82,0.26)';

      // Architectural layered geometric plates under glass
      ctx.fillStyle = panelLight;
      roundRect(ctx, 42, 46, 428, 932, 44);
      ctx.fill();

      ctx.fillStyle = panelMid;
      roundRect(ctx, 56, 360, 170, 310, 20);
      ctx.fill();
      roundRect(ctx, 270, 110, 184, 210, 24);
      ctx.fill();
      roundRect(ctx, 64, 710, 384, 220, 22);
      ctx.fill();

      // Diagonal industrial ribbon cable lines
      ctx.strokeStyle = traceStroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(92, 670);
      ctx.lineTo(190, 765);
      ctx.lineTo(418, 765);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(318, 340);
      ctx.lineTo(418, 435);
      ctx.lineTo(418, 695);
      ctx.stroke();

      // Exposed concentric wireless charging / NFC coil
      const coilY = model.hardware.glyphPattern === 'phone-2a' ? 275 : 515;
      const coilR = model.hardware.glyphPattern === 'phone-2a' ? 148 : 138;
      for (let i = 0; i < 6; i++) {
        ctx.strokeStyle = coilStroke;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(256, coilY, coilR - i * 8, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Precision exposed micro-screws around chassis perimeter
      const screws: Array<[number, number]> = [
        [76, 86],
        [436, 86],
        [76, 490],
        [436, 490],
        [76, 895],
        [436, 895],
        [256, 912],
      ];
      for (const [sx, sy] of screws) {
        ctx.fillStyle = finish.isDarkBack ? 'rgba(220,225,235,0.45)' : 'rgba(45,52,65,0.42)';
        ctx.beginPath();
        ctx.arc(sx, sy, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = finish.isDarkBack ? 'rgba(10,12,16,0.7)' : 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx - 4, sy);
        ctx.lineTo(sx + 4, sy);
        ctx.stroke();
      }

      // Signature Nothing red recording / tally indicator dot/square
      ctx.fillStyle = '#D71921';
      if (model.id === 'nothing-phone-3') {
        ctx.fillRect(365, 375, 22, 22);
      } else {
        ctx.beginPath();
        ctx.arc(386, 428, 11, 0, Math.PI * 2);
        ctx.fill();
      }

      // Signature dot-matrix NOTHING wordmark along bottom-left (strictly clear of center Glyph strip)
      ctx.fillStyle = finish.isDarkBack ? 'rgba(255,255,255,0.72)' : 'rgba(17,19,24,0.65)';
      ctx.font = '700 17px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('NOTHING', 78, 858);
      ctx.fillStyle = subInk;
      ctx.font = '500 11px "JetBrains Mono", monospace';
      ctx.fillText(`LONDON · ${model.year} · CE`, 78, 880);
    } else {
      // Apple: Centered metallic logo silhouette (higher on pre-11 models, dead center on 11 Pro–18 Pro)
      const cx = 256;
      const cy = model.year <= 2018 ? 375 : 512;
      const s = model.year <= 2013 ? 0.92 : 1.04;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(s, s);
      ctx.fillStyle = strongInk;

      ctx.beginPath();
      ctx.moveTo(0, -28);
      ctx.bezierCurveTo(18, -38, 42, -26, 40, 2);
      ctx.bezierCurveTo(39, 28, 22, 52, 8, 52);
      ctx.bezierCurveTo(2, 52, -2, 47, -8, 47);
      ctx.bezierCurveTo(-14, 47, -19, 52, -26, 52);
      ctx.bezierCurveTo(-40, 52, -56, 26, -56, 0);
      ctx.bezierCurveTo(-56, -28, -34, -38, -16, -28);
      ctx.bezierCurveTo(-9, -24, -4, -24, 0, -28);
      ctx.closePath();
      ctx.fill();

      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(41, -3, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';

      ctx.fillStyle = strongInk;
      ctx.beginPath();
      ctx.moveTo(-4, -34);
      ctx.bezierCurveTo(-6, -54, 12, -66, 22, -64);
      ctx.bezierCurveTo(24, -46, 8, -32, -4, -34);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      if (model.year <= 2018) {
        ctx.fillStyle = strongInk;
        ctx.font = '500 30px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('iPhone', cx, 792);

        ctx.fillStyle = subInk;
        ctx.font = '400 12px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(`Designed by Apple in California  ·  ${model.year}`, cx, 824);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = anisotropy;
  return tex;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
