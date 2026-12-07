import { IphoneModel } from '../data/iphones';

export const MM_TO_UNIT = 0.026;

export interface OpticalCircleSpec {
  id: string;
  kind:
    | 'lens'
    | 'aperture-lens'
    | 'flash'
    | 'flash-pill'
    | 'lidar'
    | 'mic'
    | 'sensor-dark'
    | 'speaker-grille'
    | 'rear-fp';
  x: number;
  y: number;
  radius: number;
  /** Used for vertical pill flash (iPhone 5s) */
  pillWidth?: number;
  pillHeight?: number;
  /** Protrusion height for lenses */
  protrusion?: number;
  /** True when the element sits outside the raised camera plateau directly on the back glass */
  outsidePlateau?: boolean;
}

export interface CameraPlateauSpec {
  shape:
    | 'none'
    | 'vertical-pill'
    | 'horizontal-pill'
    | 'square'
    | 'full-width-bar'
    | 'circle'
    | 'contour-cut';
  x: number;
  y: number;
  width: number;
  height: number;
  depth: number;
  cornerRadius: number;
  bevelSize: number;
  /** Optional dark inner optical visor band inside aluminum camera bars (Pixel 7/8/9/10 Pro) */
  innerVisorStyle?: 'none' | 'pixel-7-split' | 'pixel-unified-pill' | 'pixel-capsule-inset';
}

export interface CameraModuleLayout {
  plateau: CameraPlateauSpec;
  elements: OpticalCircleSpec[];
}

const NO_PLATEAU: CameraPlateauSpec = {
  shape: 'none',
  x: 0,
  y: 0,
  width: 0,
  height: 0,
  depth: 0,
  cornerRadius: 0,
  bevelSize: 0,
};

/**
 * Computes exact, factory-accurate 3D rear camera, flash, LiDAR/Laser AF,
 * thermometer, and microphone coordinates for all 43 smartphones across
 * Apple iPhone, Google Pixel, Nothing Phone, and Samsung Galaxy S series.
 *
 * Coordinate system when viewing the BACK of the phone (-Z looking toward +Z, +Y up):
 *   +X = viewer's LEFT
 *   -X = viewer's RIGHT
 *   +Y = TOP
 *   -Y = BOTTOM
 */
export function computeCameraLayout(model: IphoneModel): CameraModuleLayout {
  const w = model.dimensions.widthMm * MM_TO_UNIT;
  const h = model.dimensions.heightMm * MM_TO_UNIT;
  const camStyle = model.hardware.cameraStyle;

  // =========================================================================
  // APPLE iPHONE CAMERAS (3G through 18 Pro)
  // =========================================================================
  if (camStyle === 'flush-single') {
    const isPoly = model.hardware.chassisStyle === 'curved-polycarbonate';
    const isTwoTone = model.hardware.antennaBands === 'two-tone-inlay';

    const lensR = model.year <= 2009 ? 0.072 : 0.084;
    const camX = isPoly ? w * 0.285 : w * 0.31;

    let camY = isPoly ? h * 0.382 : h * 0.405;
    if (isTwoTone) {
      const backInset = 0.038;
      const stripH = h * 0.125;
      camY = h / 2 - stripH / 2 - backInset * 1.15;
    }

    const elements: OpticalCircleSpec[] = [
      { id: 'main-lens', kind: 'lens', x: camX, y: camY, radius: lensR, protrusion: 0.012 },
    ];

    if (model.year >= 2012) {
      elements.push({ id: 'rear-mic', kind: 'mic', x: camX - 0.145, y: camY, radius: 0.015 });
      if (model.id === 'iphone-5s') {
        elements.push({
          id: 'flash',
          kind: 'flash-pill',
          x: camX - 0.245,
          y: camY,
          radius: 0.056,
          pillWidth: 0.058,
          pillHeight: 0.112,
        });
      } else {
        elements.push({ id: 'flash', kind: 'flash', x: camX - 0.245, y: camY, radius: 0.038 });
      }
    } else if (model.year >= 2010) {
      elements.push({ id: 'flash', kind: 'flash', x: camX - 0.205, y: camY, radius: 0.038 });
    }

    return { plateau: { ...NO_PLATEAU, x: camX, y: camY }, elements };
  }

  if (camStyle === 'protruding-single') {
    const isLarger = model.year >= 2016;
    const lensR = isLarger ? 0.132 : 0.112;
    const lensH = isLarger ? 0.044 : 0.034;
    const camX = w * 0.305;
    const camY = h * 0.415;

    return {
      plateau: { ...NO_PLATEAU, x: camX, y: camY },
      elements: [
        { id: 'main-lens', kind: 'lens', x: camX, y: camY, radius: lensR, protrusion: lensH },
        { id: 'rear-mic', kind: 'mic', x: camX - lensR - 0.068, y: camY, radius: 0.016 },
        { id: 'flash', kind: 'flash', x: camX - lensR - 0.172, y: camY, radius: 0.046 },
      ],
    };
  }

  if (camStyle === 'vertical-dual-pill') {
    const pillW = 0.335;
    const pillH = 0.74;
    const pillD = 0.052;
    const px = w * 0.305;
    const py = h * 0.345;
    const lensR = 0.106;

    return {
      plateau: {
        shape: 'vertical-pill',
        x: px,
        y: py,
        width: pillW,
        height: pillH,
        depth: pillD,
        cornerRadius: pillW * 0.48,
        bevelSize: 0.01,
      },
      elements: [
        { id: 'top-lens', kind: 'lens', x: px, y: py + 0.218, radius: lensR, protrusion: 0.016 },
        { id: 'flash', kind: 'flash', x: px, y: py + 0.02, radius: 0.044 },
        { id: 'rear-mic', kind: 'mic', x: px, y: py - 0.064, radius: 0.014 },
        { id: 'bottom-lens', kind: 'lens', x: px, y: py - 0.218, radius: lensR, protrusion: 0.016 },
      ],
    };
  }

  if (camStyle === 'square-triple' || camStyle === 'square-triple-lidar') {
    const isLargePro = model.year >= 2021;
    const isUltraPro = model.year >= 2022;
    const sqSize = isUltraPro ? w * 0.525 : isLargePro ? w * 0.49 : w * 0.445;
    const bumpD = isUltraPro ? 0.066 : isLargePro ? 0.056 : 0.044;
    const margin = 0.11;
    const sqX = w / 2 - sqSize / 2 - margin;
    const sqY = h / 2 - sqSize / 2 - margin;

    const lensR = isUltraPro ? sqSize * 0.178 : sqSize * 0.172;
    const lensH = isUltraPro ? 0.06 : 0.045;
    const leftColX = sqX + sqSize * 0.242;
    const rightColX = sqX - sqSize * 0.215;
    const lensDY = sqSize * 0.242;
    const sensorDY = sqSize * 0.335;

    const elements: OpticalCircleSpec[] = [
      { id: 'lens-top-left', kind: 'lens', x: leftColX, y: sqY + lensDY, radius: lensR, protrusion: lensH },
      { id: 'lens-bottom-left', kind: 'lens', x: leftColX, y: sqY - lensDY, radius: lensR, protrusion: lensH },
      { id: 'lens-mid-right', kind: 'lens', x: rightColX, y: sqY, radius: lensR, protrusion: lensH },
      { id: 'flash', kind: 'flash', x: rightColX, y: sqY + sensorDY, radius: sqSize * 0.066 },
    ];

    if (camStyle === 'square-triple-lidar') {
      elements.push(
        { id: 'lidar', kind: 'lidar', x: rightColX, y: sqY - sensorDY, radius: sqSize * 0.072 },
        { id: 'rear-mic', kind: 'mic', x: sqX - sqSize * 0.365, y: sqY - sqSize * 0.225, radius: 0.017 }
      );
    } else {
      elements.push({ id: 'rear-mic', kind: 'mic', x: rightColX, y: sqY - sensorDY, radius: 0.02 });
    }

    return {
      plateau: {
        shape: 'square',
        x: sqX,
        y: sqY,
        width: sqSize,
        height: sqSize,
        depth: bumpD,
        cornerRadius: sqSize * 0.24,
        bevelSize: 0.016,
      },
      elements,
    };
  }

  if (camStyle === 'full-width-plateau' || camStyle === 'optical-bar-aperture') {
    const is18Pro = camStyle === 'optical-bar-aperture';
    const plateauW = w * 0.88;
    const plateauH = h * 0.252;
    const plateauD = is18Pro ? 0.068 : 0.074;
    const py = h / 2 - plateauH / 2 - 0.13;

    const lensR = plateauH * 0.175;
    const lensH = is18Pro ? 0.058 : 0.06;
    const leftColX = plateauW * 0.335;
    const midColX = plateauW * 0.075;
    const rightColX = -plateauW * 0.355;
    const rowDY = plateauH * 0.238;

    return {
      plateau: {
        shape: 'full-width-bar',
        x: 0,
        y: py,
        width: plateauW,
        height: plateauH,
        depth: plateauD,
        cornerRadius: plateauH * 0.28,
        bevelSize: 0.018,
      },
      elements: [
        {
          id: is18Pro ? 'lens-main-aperture' : 'lens-top-left',
          kind: is18Pro ? 'aperture-lens' : 'lens',
          x: leftColX,
          y: py + rowDY,
          radius: lensR,
          protrusion: lensH,
        },
        {
          id: is18Pro ? 'lens-telephoto' : 'lens-bottom-left',
          kind: 'lens',
          x: leftColX,
          y: py - rowDY,
          radius: lensR,
          protrusion: lensH,
        },
        {
          id: is18Pro ? 'lens-ultrawide' : 'lens-mid',
          kind: 'lens',
          x: midColX,
          y: py,
          radius: lensR,
          protrusion: lensH,
        },
        { id: 'flash', kind: 'flash', x: rightColX, y: py + rowDY, radius: plateauH * 0.066 },
        { id: 'rear-mic', kind: 'mic', x: rightColX, y: py, radius: 0.017 },
        { id: 'lidar', kind: 'lidar', x: rightColX, y: py - rowDY, radius: plateauH * 0.072 },
      ],
    };
  }

  // =========================================================================
  // GOOGLE PIXEL CAMERAS (Pixel 1 through Pixel 10 Pro)
  // =========================================================================
  if (camStyle === 'pixel-flush-single') {
    const camX = w * 0.30;
    const camY = h * 0.385;
    const isPixel2 = model.id === 'pixel-2-xl';
    return {
      plateau: { ...NO_PLATEAU, x: camX, y: camY },
      elements: [
        {
          id: 'main-lens',
          kind: 'lens',
          x: camX,
          y: camY,
          radius: isPixel2 ? 0.118 : 0.095,
          protrusion: isPixel2 ? 0.022 : 0.008,
        },
        { id: 'flash', kind: 'flash', x: camX - (isPixel2 ? 0.21 : 0.18), y: camY, radius: 0.042 },
        { id: 'laser-af', kind: 'mic', x: camX - (isPixel2 ? 0.31 : 0.28), y: camY, radius: 0.018 },
      ],
    };
  }

  if (camStyle === 'pixel-square-dual') {
    // Pixel 4 XL glossy black square dual-camera + spectral sensor + flash
    const sqSize = w * 0.38;
    const sqX = w / 2 - sqSize / 2 - 0.12;
    const sqY = h / 2 - sqSize / 2 - 0.12;
    const lensR = sqSize * 0.165;
    return {
      plateau: {
        shape: 'square',
        x: sqX,
        y: sqY,
        width: sqSize,
        height: sqSize,
        depth: 0.044,
        cornerRadius: sqSize * 0.22,
        bevelSize: 0.012,
      },
      elements: [
        { id: 'lens-main', kind: 'lens', x: sqX + sqSize * 0.22, y: sqY + sqSize * 0.04, radius: lensR, protrusion: 0.016 },
        { id: 'lens-tele', kind: 'lens', x: sqX - sqSize * 0.22, y: sqY + sqSize * 0.04, radius: lensR, protrusion: 0.016 },
        { id: 'spectral', kind: 'mic', x: sqX, y: sqY + sqSize * 0.32, radius: 0.018 },
        { id: 'flash', kind: 'flash', x: sqX, y: sqY - sqSize * 0.28, radius: sqSize * 0.072 },
      ],
    };
  }

  if (camStyle === 'pixel-visor-6' || camStyle === 'pixel-bar-7' || camStyle === 'pixel-bar-8') {
    const plateauW = w * 0.96;
    const plateauH = h * (camStyle === 'pixel-bar-8' ? 0.132 : 0.124);
    const py = h * 0.275;
    const lensR = plateauH * 0.245;

    const elements: OpticalCircleSpec[] = [
      { id: 'lens-main', kind: 'lens', x: plateauW * 0.325, y: py, radius: lensR, protrusion: 0.018 },
      { id: 'lens-ultrawide', kind: 'lens', x: plateauW * 0.135, y: py, radius: lensR, protrusion: 0.018 },
      { id: 'lens-periscope', kind: 'lens', x: -plateauW * 0.07, y: py, radius: lensR, protrusion: 0.018 },
    ];

    if (camStyle === 'pixel-bar-8') {
      // Pixel 8 Pro: vertically stacked Flash (top) + Thermometer sensor (bottom) on far right
      elements.push(
        { id: 'flash', kind: 'flash', x: -plateauW * 0.32, y: py + plateauH * 0.195, radius: plateauH * 0.105 },
        { id: 'thermometer', kind: 'sensor-dark', x: -plateauW * 0.32, y: py - plateauH * 0.195, radius: plateauH * 0.10 },
        { id: 'rear-mic', kind: 'mic', x: -plateauW * 0.22, y: py, radius: 0.015 }
      );
    } else {
      elements.push(
        { id: 'rear-mic', kind: 'mic', x: -plateauW * 0.23, y: py, radius: 0.016 },
        { id: 'flash', kind: 'flash', x: -plateauW * 0.345, y: py, radius: plateauH * 0.115 }
      );
    }

    return {
      plateau: {
        shape: 'full-width-bar',
        x: 0,
        y: py,
        width: plateauW,
        height: plateauH,
        depth: 0.088,
        cornerRadius: 0.036,
        bevelSize: 0.014,
        innerVisorStyle:
          camStyle === 'pixel-bar-7'
            ? 'pixel-7-split'
            : camStyle === 'pixel-bar-8'
            ? 'pixel-unified-pill'
            : 'none',
      },
      elements,
    };
  }

  if (camStyle === 'pixel-capsule-bar') {
    // Pixel 9 Pro & 10 Pro: Floating stadium capsule Camera Bar detached from edges
    const plateauW = w * 0.87;
    const plateauH = h * 0.148;
    const py = h * 0.275;
    const lensR = plateauH * 0.225;

    return {
      plateau: {
        shape: 'horizontal-pill',
        x: 0,
        y: py,
        width: plateauW,
        height: plateauH,
        depth: 0.095,
        cornerRadius: plateauH * 0.49,
        bevelSize: 0.018,
        innerVisorStyle: 'pixel-capsule-inset',
      },
      elements: [
        { id: 'lens-main', kind: 'lens', x: plateauW * 0.305, y: py, radius: lensR, protrusion: 0.018 },
        { id: 'lens-ultrawide', kind: 'lens', x: plateauW * 0.095, y: py, radius: lensR, protrusion: 0.018 },
        { id: 'lens-periscope', kind: 'lens', x: -plateauW * 0.115, y: py, radius: lensR, protrusion: 0.018 },
        { id: 'flash', kind: 'flash', x: -plateauW * 0.32, y: py + plateauH * 0.19, radius: plateauH * 0.105 },
        { id: 'thermometer', kind: 'sensor-dark', x: -plateauW * 0.32, y: py - plateauH * 0.19, radius: plateauH * 0.095 },
      ],
    };
  }

  // =========================================================================
  // NOTHING PHONE CAMERAS (Phone (1) through Phone (3))
  // =========================================================================
  if (camStyle === 'nothing-dual-pill') {
    // Phone (1) & Phone (2): Clean vertical dual-lens pill + flash sitting beside it
    const pillW = 0.36;
    const pillH = 0.78;
    const px = w * 0.31;
    const py = h * 0.32;
    const lensR = 0.122;

    return {
      plateau: {
        shape: 'vertical-pill',
        x: px,
        y: py,
        width: pillW,
        height: pillH,
        depth: 0.048,
        cornerRadius: pillW * 0.48,
        bevelSize: 0.012,
      },
      elements: [
        { id: 'top-lens', kind: 'lens', x: px, y: py + 0.195, radius: lensR, protrusion: 0.022 },
        { id: 'bottom-lens', kind: 'lens', x: px, y: py - 0.195, radius: lensR, protrusion: 0.022 },
        { id: 'flash', kind: 'flash', x: px - 0.285, y: py + 0.195, radius: 0.044, outsidePlateau: true },
        { id: 'rear-mic', kind: 'mic', x: px - 0.285, y: py + 0.06, radius: 0.015, outsidePlateau: true },
      ],
    };
  }

  if (camStyle === 'nothing-center-eyes') {
    // Phone (2a): Iconic centered horizontal dual "Eyes" pill inside circular NFC coil
    const pillW = 0.74;
    const pillH = 0.34;
    const py = h * 0.23;
    const lensR = 0.116;

    return {
      plateau: {
        shape: 'horizontal-pill',
        x: 0,
        y: py,
        width: pillW,
        height: pillH,
        depth: 0.048,
        cornerRadius: pillH * 0.48,
        bevelSize: 0.012,
      },
      elements: [
        { id: 'left-eye-lens', kind: 'lens', x: 0.18, y: py, radius: lensR, protrusion: 0.024 },
        { id: 'right-eye-lens', kind: 'lens', x: -0.18, y: py, radius: lensR, protrusion: 0.024 },
        { id: 'flash', kind: 'flash', x: -0.34, y: py + 0.25, radius: 0.044, outsidePlateau: true },
      ],
    };
  }

  if (camStyle === 'nothing-circle-3a-pro') {
    // Phone (3a) Pro: Oversized circular turret with bold asymmetric triple periscope array
    const diam = 1.06;
    const py = h * 0.215;

    return {
      plateau: {
        shape: 'circle',
        x: 0,
        y: py,
        width: diam,
        height: diam,
        depth: 0.072,
        cornerRadius: diam / 2,
        bevelSize: 0.016,
      },
      elements: [
        { id: 'lens-periscope', kind: 'lens', x: 0.175, y: py + 0.175, radius: 0.132, protrusion: 0.022 },
        { id: 'lens-main', kind: 'lens', x: 0.145, y: py - 0.185, radius: 0.142, protrusion: 0.024 },
        { id: 'lens-ultrawide', kind: 'lens', x: -0.21, y: py - 0.03, radius: 0.12, protrusion: 0.02 },
        { id: 'flash', kind: 'flash', x: -0.175, y: py + 0.22, radius: 0.048 },
      ],
    };
  }

  if (camStyle === 'nothing-asymmetric-3') {
    // Phone (3): Island-less geometric asymmetric triple 50MP lenses + flash (corner Glyph Matrix sits top-right)
    return {
      plateau: { ...NO_PLATEAU, x: 0, y: h * 0.28 },
      elements: [
        { id: 'lens-periscope', kind: 'lens', x: w * 0.26, y: h * 0.365, radius: 0.138, protrusion: 0.046 },
        { id: 'lens-main', kind: 'lens', x: w * 0.29, y: h * 0.195, radius: 0.15, protrusion: 0.052 },
        { id: 'lens-ultrawide', kind: 'lens', x: w * 0.015, y: h * 0.205, radius: 0.142, protrusion: 0.048 },
        { id: 'flash', kind: 'flash', x: -w * 0.03, y: h * 0.365, radius: 0.048 },
      ],
    };
  }

  // =========================================================================
  // SAMSUNG GALAXY S SERIES CAMERAS (Galaxy S through Galaxy S26 Ultra)
  // =========================================================================
  if (camStyle === 'samsung-center-single') {
    // Galaxy S (GT-I9000): Clean top-left flush camera
    const camX = w * 0.24;
    const camY = h * 0.345;
    return {
      plateau: { ...NO_PLATEAU, x: camX, y: camY },
      elements: [{ id: 'main-lens', kind: 'lens', x: camX, y: camY, radius: 0.092, protrusion: 0.014 }],
    };
  }

  if (camStyle === 'samsung-center-s3') {
    // Galaxy S3: Iconic centered camera flanked symmetrically by LED flash (left) & speaker (right)
    const camY = h * 0.31;
    return {
      plateau: { ...NO_PLATEAU, x: 0, y: camY },
      elements: [
        { id: 'flash', kind: 'flash', x: 0.31, y: camY, radius: 0.044 },
        { id: 'main-lens', kind: 'lens', x: 0, y: camY, radius: 0.118, protrusion: 0.022 },
        { id: 'speaker', kind: 'speaker-grille', x: -0.31, y: camY, radius: 0.052 },
      ],
    };
  }

  if (camStyle === 'samsung-center-hrm') {
    // Galaxy S6 edge: Centered protruding camera + stacked Flash & Heart Rate Monitor on right
    const camY = h * 0.295;
    return {
      plateau: { ...NO_PLATEAU, x: 0, y: camY },
      elements: [
        { id: 'main-lens', kind: 'lens', x: 0, y: camY, radius: 0.132, protrusion: 0.042 },
        { id: 'flash', kind: 'flash', x: -0.26, y: camY + 0.072, radius: 0.042 },
        { id: 'hrm-sensor', kind: 'sensor-dark', x: -0.26, y: camY - 0.072, radius: 0.042 },
      ],
    };
  }

  if (camStyle === 'samsung-s8-fp') {
    // Galaxy S8: Centered flush camera + left Flash/HRM + right oval rear fingerprint sensor
    const camY = h * 0.29;
    return {
      plateau: { ...NO_PLATEAU, x: 0, y: camY },
      elements: [
        { id: 'flash', kind: 'flash', x: 0.26, y: camY + 0.072, radius: 0.04 },
        { id: 'hrm-sensor', kind: 'sensor-dark', x: 0.26, y: camY - 0.072, radius: 0.04 },
        { id: 'main-lens', kind: 'lens', x: 0, y: camY, radius: 0.122, protrusion: 0.012 },
        { id: 'rear-fp', kind: 'rear-fp', x: -0.275, y: camY, radius: 0.088 },
      ],
    };
  }

  if (camStyle === 'samsung-s10-bar') {
    // Galaxy S10: Iconic centered horizontal triple-camera bar + Flash + HRM
    const barW = w * 0.74;
    const barH = 0.30;
    const py = h * 0.275;
    const lensR = 0.095;

    return {
      plateau: {
        shape: 'horizontal-pill',
        x: 0,
        y: py,
        width: barW,
        height: barH,
        depth: 0.036,
        cornerRadius: 0.07,
        bevelSize: 0.01,
      },
      elements: [
        { id: 'lens-tele', kind: 'lens', x: barW * 0.34, y: py, radius: lensR, protrusion: 0.014 },
        { id: 'lens-main', kind: 'aperture-lens', x: barW * 0.115, y: py, radius: lensR, protrusion: 0.014 },
        { id: 'lens-ultrawide', kind: 'lens', x: -barW * 0.11, y: py, radius: lensR, protrusion: 0.014 },
        { id: 'flash', kind: 'flash', x: -barW * 0.30, y: py, radius: 0.04 },
        { id: 'hrm-sensor', kind: 'sensor-dark', x: -barW * 0.415, y: py, radius: 0.038 },
      ],
    };
  }

  if (camStyle === 'samsung-contour-ultra') {
    // Galaxy S21 Ultra: Contour Cut metallic housing wrapping top-left corner
    const pW = w * 0.46;
    const pH = h * 0.325;
    const px = w / 2 - pW / 2 - 0.02;
    const py = h / 2 - pH / 2 - 0.02;
    const leftColX = px + pW * 0.185;
    const rightColX = px - pW * 0.235;
    const lensR = 0.132;

    return {
      plateau: {
        shape: 'contour-cut',
        x: px,
        y: py,
        width: pW,
        height: pH,
        depth: 0.072,
        cornerRadius: 0.16,
        bevelSize: 0.016,
      },
      elements: [
        { id: 'lens-uw', kind: 'lens', x: leftColX, y: py + pH * 0.315, radius: lensR, protrusion: 0.024 },
        { id: 'lens-main', kind: 'lens', x: leftColX, y: py, radius: lensR, protrusion: 0.024 },
        { id: 'lens-periscope', kind: 'lens', x: leftColX, y: py - pH * 0.315, radius: lensR, protrusion: 0.024 },
        { id: 'laser-af', kind: 'lidar', x: rightColX, y: py + pH * 0.28, radius: 0.072 },
        { id: 'flash', kind: 'flash', x: rightColX, y: py + pH * 0.055, radius: 0.044 },
        { id: 'lens-tele-3x', kind: 'lens', x: rightColX, y: py - pH * 0.185, radius: 0.096, protrusion: 0.02 },
      ],
    };
  }

  if (camStyle === 'samsung-floating-quad') {
    // Galaxy S22 Ultra, S24 Ultra, S25 Ultra: Iconic island-less floating 5-ring P-array
    const leftColX = w * 0.295;
    const rightColX = w * 0.075;
    const topY = h * 0.372;
    const midY = h * 0.262;
    const botY = h * 0.152;

    return {
      plateau: { ...NO_PLATEAU, x: leftColX, y: midY },
      elements: [
        { id: 'lens-uw', kind: 'lens', x: leftColX, y: topY, radius: 0.14, protrusion: 0.056 },
        { id: 'lens-main', kind: 'lens', x: leftColX, y: midY, radius: 0.146, protrusion: 0.058 },
        { id: 'lens-periscope', kind: 'lens', x: leftColX, y: botY, radius: 0.14, protrusion: 0.056 },
        { id: 'laser-af', kind: 'lidar', x: rightColX, y: topY - 0.045, radius: 0.082 },
        { id: 'flash', kind: 'flash', x: rightColX, y: midY, radius: 0.045 },
        { id: 'lens-tele-3x', kind: 'lens', x: rightColX, y: botY + 0.045, radius: 0.096, protrusion: 0.044 },
      ],
    };
  }

  // Galaxy S26 Ultra (`samsung-pill-quad`): Unified vertical triple-lens pill + floating right column
  const pillW = 0.42;
  const pillH = 1.24;
  const px = w * 0.295;
  const py = h * 0.262;
  const rightColX = w * 0.055;

  return {
    plateau: {
      shape: 'vertical-pill',
      x: px,
      y: py,
      width: pillW,
      height: pillH,
      depth: 0.052,
      cornerRadius: pillW * 0.48,
      bevelSize: 0.014,
    },
    elements: [
      { id: 'lens-uw', kind: 'lens', x: px, y: py + 0.395, radius: 0.14, protrusion: 0.032 },
      { id: 'lens-main', kind: 'lens', x: px, y: py, radius: 0.144, protrusion: 0.034 },
      { id: 'lens-periscope', kind: 'lens', x: px, y: py - 0.395, radius: 0.14, protrusion: 0.032 },
      { id: 'laser-af', kind: 'lidar', x: rightColX, y: py + 0.265, radius: 0.08, outsidePlateau: true },
      { id: 'flash', kind: 'flash', x: rightColX, y: py + 0.02, radius: 0.045, outsidePlateau: true },
      { id: 'lens-tele-3x', kind: 'lens', x: rightColX, y: py - 0.24, radius: 0.096, protrusion: 0.044, outsidePlateau: true },
    ],
  };
}
