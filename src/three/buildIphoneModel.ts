import * as THREE from 'three';
import { FinishOption, IphoneModel } from '../data/iphones';
import {
  createBackEmblemTexture,
  createScreenTexture,
} from './proceduralTextures';
import { computeCameraLayout, MM_TO_UNIT } from './cameraLayout';

export interface SharedSurfaceTextures {
  brushedBump: THREE.CanvasTexture;
  matteBump: THREE.CanvasTexture;
  lensMap: THREE.CanvasTexture;
  apertureLensMap: THREE.CanvasTexture;
  flashMap: THREE.CanvasTexture;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.92, hh * 0.92);
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

function createNormalizedRoundedPlane(width: number, height: number, radius: number): THREE.ShapeGeometry {
  const shape = createRoundedRectShape(width, height, radius);
  const geom = new THREE.ShapeGeometry(shape, 24);
  const pos = geom.attributes.position;
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uvs[i * 2] = (pos.getX(i) + width / 2) / width;
    uvs[i * 2 + 1] = (pos.getY(i) + height / 2) / height;
  }
  geom.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  return geom;
}

function createFrameMaterial(
  finish: FinishOption,
  brushedBump: THREE.CanvasTexture
): THREE.MeshPhysicalMaterial {
  const base = { color: new THREE.Color(finish.frameHex) };
  switch (finish.frameFinish) {
    case 'chrome':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        metalness: 0.98,
        roughness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.45,
      });
    case 'polished-steel':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        metalness: 0.96,
        roughness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 1.4,
      });
    case 'brushed-steel':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        metalness: 0.92,
        roughness: 0.24,
        bumpMap: brushedBump,
        bumpScale: 0.0022,
        envMapIntensity: 1.25,
      });
    case 'brushed-titanium':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        metalness: 0.88,
        roughness: 0.29,
        bumpMap: brushedBump,
        bumpScale: 0.0028,
        clearcoat: 0.2,
        clearcoatRoughness: 0.3,
        envMapIntensity: 1.2,
      });
    case 'anodized-aluminum':
    default:
      return new THREE.MeshPhysicalMaterial({
        ...base,
        metalness: 0.85,
        roughness: 0.28,
        bumpMap: brushedBump,
        bumpScale: 0.0018,
        envMapIntensity: 1.25,
      });
  }
}

function createBackMaterial(
  finish: FinishOption,
  matteBump: THREE.CanvasTexture
): THREE.MeshPhysicalMaterial {
  const base = { color: new THREE.Color(finish.backHex) };
  switch (finish.backFinish) {
    case 'glossy-plastic':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        metalness: 0.04,
        roughness: 0.09,
        clearcoat: 1.0,
        clearcoatRoughness: 0.04,
        envMapIntensity: 1.35,
      });
    case 'glossy-glass':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        metalness: 0.08,
        roughness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        reflectivity: 1.0,
        envMapIntensity: 1.4,
      });
    case 'matte-glass':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        metalness: 0.14,
        roughness: 0.36,
        bumpMap: matteBump,
        bumpScale: 0.0014,
        clearcoat: 0.3,
        clearcoatRoughness: 0.38,
        envMapIntensity: 1.15,
      });
    case 'ceramic-unibody':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        metalness: 0.78,
        roughness: 0.26,
        bumpMap: matteBump,
        bumpScale: 0.0016,
        clearcoat: 0.35,
        clearcoatRoughness: 0.26,
        envMapIntensity: 1.35,
      });
    case 'transparent-tech':
      return new THREE.MeshPhysicalMaterial({
        ...base,
        metalness: 0.06,
        roughness: 0.06,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        reflectivity: 1.0,
        envMapIntensity: 1.45,
      });
    case 'anodized-metal':
    default:
      return new THREE.MeshPhysicalMaterial({
        ...base,
        metalness: 0.82,
        roughness: 0.30,
        bumpMap: matteBump,
        bumpScale: 0.0016,
        envMapIntensity: 1.25,
      });
  }
}

function addGlyphArc(
  parent: THREE.Group,
  cx: number,
  cy: number,
  z: number,
  radius: number,
  thickness: number,
  startAngle: number,
  lengthAngle: number,
  mat: THREE.Material
) {
  const geo = new THREE.RingGeometry(radius - thickness / 2, radius + thickness / 2, 32, 1, startAngle, lengthAngle);
  geo.rotateY(Math.PI);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(cx, cy, z);
  parent.add(mesh);
}

function addGlyphStrip(
  parent: THREE.Group,
  x: number,
  y: number,
  z: number,
  width: number,
  height: number,
  rotZ: number,
  mat: THREE.Material
) {
  const geo = createNormalizedRoundedPlane(width, height, Math.min(width, height) * 0.48);
  geo.rotateY(Math.PI);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, y, z);
  mesh.rotation.z = rotZ;
  parent.add(mesh);
}

function buildNothingGlyphLights(
  model: IphoneModel,
  w: number,
  h: number,
  backZ: number,
  glyphsActive: boolean
): THREE.Group | null {
  const pattern = model.hardware.glyphPattern;
  if (!pattern || pattern === 'none') return null;

  const glyphGroup = new THREE.Group();
  const z = backZ - 0.011;
  const mat = new THREE.MeshStandardMaterial({
    color: glyphsActive ? '#FFFFFF' : '#D5D9E0',
    emissive: new THREE.Color(glyphsActive ? '#F8FAFF' : '#000000'),
    emissiveIntensity: glyphsActive ? 1.45 : 0,
    roughness: 0.25,
    metalness: 0.05,
  });

  const stripT = 0.052;

  if (pattern === 'phone-1') {
    // Classic Phone (1): C-ring around central coil, diagonal top-right strip, vertical bottom strip + dot
    addGlyphArc(glyphGroup, 0, 0.02, z, w * 0.295, stripT, 0.35, Math.PI * 1.62, mat);
    addGlyphStrip(glyphGroup, -w * 0.22, h * 0.31, z, 0.46, stripT, -0.68, mat);
    addGlyphStrip(glyphGroup, 0, -h * 0.26, z, stripT, 0.56, 0, mat);
    const dotGeo = new THREE.CircleGeometry(0.036, 16);
    dotGeo.rotateY(Math.PI);
    const dot = new THREE.Mesh(dotGeo, mat);
    dot.position.set(0, -h * 0.39, z);
    glyphGroup.add(dot);
  } else if (pattern === 'phone-2') {
    // Phone (2): Segmented C-ring (6 discrete LED bars), curved upper camera arcs, diagonal & lower strip
    const segments: Array<[number, number]> = [
      [0.32, 0.72],
      [1.18, 0.62],
      [1.96, 0.76],
      [2.88, 0.66],
      [3.70, 0.74],
      [4.58, 0.64],
    ];
    for (const [start, len] of segments) {
      addGlyphArc(glyphGroup, 0, 0.02, z, w * 0.30, stripT, start, len, mat);
    }
    addGlyphStrip(glyphGroup, -w * 0.23, h * 0.32, z, 0.44, stripT, -0.65, mat);
    addGlyphStrip(glyphGroup, 0, -h * 0.27, z, stripT, 0.54, 0, mat);
    const dotGeo = new THREE.CircleGeometry(0.036, 16);
    dotGeo.rotateY(Math.PI);
    const dot = new THREE.Mesh(dotGeo, mat);
    dot.position.set(0, -h * 0.39, z);
    glyphGroup.add(dot);
  } else if (pattern === 'phone-2a') {
    // Phone (2a): 3 curved Glyph arcs framing the centered upper NFC coil & dual-eye camera pill
    const cy = h * 0.23;
    addGlyphArc(glyphGroup, 0, cy, z, w * 0.31, stripT, 0.25, 1.05, mat);
    addGlyphArc(glyphGroup, 0, cy, z, w * 0.31, stripT, 2.05, 1.02, mat);
    addGlyphArc(glyphGroup, 0, cy, z, w * 0.31, stripT, 4.10, 1.12, mat);
  } else if (pattern === 'phone-3a-pro') {
    // Phone (3a) Pro: 3 sleek arcs orbiting the oversized circular periscope island
    const cy = h * 0.215;
    addGlyphArc(glyphGroup, 0, cy, z, 0.62, stripT * 0.92, 0.15, 0.92, mat);
    addGlyphArc(glyphGroup, 0, cy, z, 0.62, stripT * 0.92, 1.95, 0.95, mat);
    addGlyphArc(glyphGroup, 0, cy, z, 0.62, stripT * 0.92, 3.85, 1.1, mat);
  } else if (pattern === 'phone-3') {
    // Phone (3): Iconic circular corner Glyph Matrix micro-LED display in top-right (-X, +Y)
    const mx = -w * 0.30;
    const my = h * 0.355;
    const discR = 0.21;
    const discGeo = new THREE.CircleGeometry(discR, 32);
    discGeo.rotateY(Math.PI);
    const discMat = new THREE.MeshStandardMaterial({
      color: '#0D0F14',
      metalness: 0.25,
      roughness: 0.2,
    });
    const disc = new THREE.Mesh(discGeo, discMat);
    disc.position.set(mx, my, z + 0.001);
    glyphGroup.add(disc);

    // Precision micro-LED dot matrix inside circle
    const dotGeo = new THREE.CircleGeometry(0.015, 10);
    dotGeo.rotateY(Math.PI);
    for (let gx = -3; gx <= 3; gx++) {
      for (let gy = -3; gy <= 3; gy++) {
        const dx = gx * 0.044;
        const dy = gy * 0.044;
        if (Math.hypot(dx, dy) > discR * 0.78) continue;
        // Render crisp "09" / clock glyph pattern inside matrix when active
        const lit = glyphsActive && (Math.abs(gx) + Math.abs(gy) <= 3 || (gx === 0 && Math.abs(gy) <= 3));
        if (!lit && !glyphsActive) continue;
        const m = new THREE.Mesh(dotGeo, lit ? mat : discMat);
        m.position.set(mx + dx, my + dy, z - 0.002);
        glyphGroup.add(m);
      }
    }
  }

  return glyphGroup;
}

function buildPhotorealLens(
  radius: number,
  protrusion: number,
  ringMat: THREE.Material,
  darkAnodizedMat: THREE.Material,
  lensTex: THREE.CanvasTexture,
  isSoftwareGl: boolean
): THREE.Group {
  const lensGroup = new THREE.Group();

  // 1. Outer stepped machined metal bezel ring (steel / titanium / aluminum)
  const outerRingGeo = new THREE.CylinderGeometry(radius * 0.96, radius * 1.03, protrusion, 36);
  outerRingGeo.rotateX(Math.PI / 2);
  const outerRing = new THREE.Mesh(outerRingGeo, ringMat);
  outerRing.position.z = -protrusion / 2;
  lensGroup.add(outerRing);

  // 2. Gleaming chamfered metallic lip torus right around the sapphire rim
  const lipGeo = new THREE.TorusGeometry(radius * 0.93, Math.max(0.006, radius * 0.045), 12, 36);
  const lipMesh = new THREE.Mesh(lipGeo, ringMat);
  lipMesh.position.z = -protrusion;
  lensGroup.add(lipMesh);

  // 3. Recessed black anodized inner barrel
  const barrelGeo = new THREE.CylinderGeometry(radius * 0.86, radius * 0.86, protrusion * 0.96, 32);
  barrelGeo.rotateX(Math.PI / 2);
  const barrelMesh = new THREE.Mesh(barrelGeo, darkAnodizedMat);
  barrelMesh.position.z = -protrusion / 2 - 0.002;
  lensGroup.add(barrelMesh);

  // 4. Photorealistic multi-element optical lens disc (textured with concentric baffles + AR coatings)
  const opticGeo = new THREE.CircleGeometry(radius * 0.84, 32);
  opticGeo.rotateY(Math.PI);
  const opticMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: lensTex,
    metalness: 0.15,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: isSoftwareGl ? 1.15 : 1.45,
  });
  const opticMesh = new THREE.Mesh(opticGeo, opticMat);
  opticMesh.position.z = -protrusion - 0.005;
  lensGroup.add(opticMesh);

  return lensGroup;
}

export interface BuiltIphoneResult {
  group: THREE.Group;
  heightUnits: number;
}

export function buildIphoneModel(
  model: IphoneModel,
  finish: FinishOption,
  maxAnisotropy: number,
  isSoftwareGl: boolean,
  sharedTextures: SharedSurfaceTextures,
  glyphsActive = true
): BuiltIphoneResult {
  const group = new THREE.Group();
  group.name = `phone-${model.id}`;

  const w = model.dimensions.widthMm * MM_TO_UNIT;
  const h = model.dimensions.heightMm * MM_TO_UNIT;
  const d = model.dimensions.depthMm * MM_TO_UNIT;
  const r = model.dimensions.cornerRadiusMm * MM_TO_UNIT;

  const { brushedBump, matteBump, lensMap, apertureLensMap, flashMap } = sharedTextures;

  const frameMat = createFrameMaterial(finish, brushedBump);
  const backMat = createBackMaterial(finish, matteBump);
  const frontBezelMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(finish.frontBezelHex),
    metalness: 0.06,
    roughness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    envMapIntensity: 1.35,
  });

  const darkOpticalMat = new THREE.MeshStandardMaterial({
    color: '#0A0C10',
    metalness: 0.35,
    roughness: 0.22,
  });

  const flashMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: flashMap,
    metalness: 0.1,
    roughness: 0.18,
    clearcoat: 0.9,
  });

  const antennaMat = new THREE.MeshStandardMaterial({
    color: finish.isDarkBack ? '#3D424C' : '#CFD4DC',
    metalness: 0.1,
    roughness: 0.55,
  });

  const style = model.hardware.chassisStyle;

  // =========================================================================
  // 1. PRIMARY CHASSIS SILHOUETTE (Tailored to each iconic industrial era!)
  // =========================================================================
  let frontZ = d / 2;
  let backZ = -d / 2;

  if (style === 'curved-polycarbonate') {
    // iPhone 3G / 3GS: Smooth sculpted glossy polycarbonate shell (NO clipping sphere!)
    // + iconic gleaming continuous silver chrome front bezel lip!
    const rearBevel = d * 0.42;
    const bodyShape = createRoundedRectShape(w - rearBevel * 1.4, h - rearBevel * 1.4, Math.max(0.08, r - rearBevel * 0.7));
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: d * 0.22,
      bevelEnabled: true,
      bevelThickness: rearBevel,
      bevelSize: rearBevel * 0.7,
      bevelSegments: 8,
      curveSegments: 24,
    });
    bodyGeo.center();
    const bodyMesh = new THREE.Mesh(bodyGeo, backMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Bright chrome front bezel rim wrapping around the front face
    const rimShape = createRoundedRectShape(w * 0.975, h * 0.975, r * 0.95);
    const rimGeo = new THREE.ExtrudeGeometry(rimShape, {
      depth: d * 0.16,
      bevelEnabled: true,
      bevelThickness: 0.022,
      bevelSize: 0.022,
      bevelSegments: 4,
      curveSegments: 24,
    });
    rimGeo.center();
    const chromeRim = new THREE.Mesh(rimGeo, frameMat);
    chromeRim.position.z = d * 0.34;
    group.add(chromeRim);

    frontZ = d * 0.455;
    backZ = -d * 0.54;
  } else if (style === 'flat-steel-sandwich') {
    // iPhone 4 / 4S: Flat brushed stainless steel band sandwiched between slightly raised front & back glass plates!
    const steelBandDepth = d * 0.76;
    const bandShape = createRoundedRectShape(w - 0.02, h - 0.02, r - 0.01);
    const bandGeo = new THREE.ExtrudeGeometry(bandShape, {
      depth: steelBandDepth,
      bevelEnabled: true,
      bevelThickness: 0.01,
      bevelSize: 0.01,
      bevelSegments: 2,
      curveSegments: 24,
    });
    bandGeo.center();
    const bandMesh = new THREE.Mesh(bandGeo, frameMat);
    bandMesh.castShadow = true;
    bandMesh.receiveShadow = true;
    group.add(bandMesh);

    // Raised glossy front & back glass sandwich panes with subtle dark gasket trim
    const glassInset = 0.032;
    const glassSlabDepth = d * 0.12;
    const glassShape = createRoundedRectShape(w - glassInset * 2, h - glassInset * 2, Math.max(0.05, r - glassInset));
    const glassSlabGeo = new THREE.ExtrudeGeometry(glassShape, {
      depth: glassSlabDepth,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
      curveSegments: 24,
    });
    glassSlabGeo.center();

    const frontSlab = new THREE.Mesh(glassSlabGeo, frontBezelMat);
    frontSlab.position.z = d * 0.43;
    group.add(frontSlab);

    const backSlab = new THREE.Mesh(glassSlabGeo, backMat);
    backSlab.position.z = -d * 0.43;
    group.add(backSlab);

    frontZ = d * 0.505;
    backZ = -d * 0.505;
  } else if (style === 'chamfered-aluminum') {
    // iPhone 5 / 5s: Flat anodized aluminum unibody + gleaming 45-degree diamond-cut polished chamfers!
    const chamfer = 0.024;
    const bodyShape = createRoundedRectShape(w - chamfer * 2, h - chamfer * 2, Math.max(0.05, r - chamfer));
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: Math.max(0.04, d - chamfer * 2),
      bevelEnabled: true,
      bevelThickness: chamfer,
      bevelSize: chamfer,
      bevelSegments: 1, // Crisp 45-degree diamond chamfer!
      curveSegments: 24,
    });
    bodyGeo.center();
    const bodyMesh = new THREE.Mesh(bodyGeo, frameMat);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Bright specular chamfer accent rim
    const chamferHighlightMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(finish.frameHex).lerp(new THREE.Color('#ffffff'), 0.28),
      metalness: 0.98,
      roughness: 0.06,
      envMapIntensity: 1.5,
    });
    const backChamferRing = createNormalizedRoundedPlane(w - 0.012, h - 0.012, r - 0.006);
    backChamferRing.rotateY(Math.PI);
    const backRingMesh = new THREE.Mesh(backChamferRing, chamferHighlightMat);
    backRingMesh.position.z = -d / 2 - 0.001;
    group.add(backRingMesh);

    frontZ = d / 2 + 0.003;
    backZ = -d / 2 - 0.004;
  } else {
    // Pillowed 6–8, Curved Stainless X–11 Pro, Flat Stainless 12–14 Pro, Brushed Titanium 15–18 Pro
    const isCurvedEdge =
      style === 'pillowed-aluminum' ||
      style === 'pillowed-glass-aluminum' ||
      style === 'curved-stainless' ||
      style === 'pixel-two-tone' ||
      style === 'pixel-visor-glass' ||
      style === 'nothing-transparent-pillowed' ||
      style === 'samsung-pebble' ||
      style === 'samsung-edge-glass' ||
      style === 'samsung-contour-ultra';

    const bevelSize = isCurvedEdge
      ? Math.min(d * 0.36, 0.062)
      : style === 'samsung-boxy-ultra'
      ? Math.min(d * 0.12, 0.022)
      : style === 'contoured-titanium' ||
        style === 'ultra-titanium' ||
        style === 'unibody-plateau' ||
        style === 'pixel-flat-polished' ||
        style === 'nothing-transparent-flat'
      ? Math.min(d * 0.2, 0.034)
      : Math.min(d * 0.08, 0.016);

    const innerW = w - bevelSize * 2;
    const innerH = h - bevelSize * 2;
    const innerR = Math.max(0.06, r - bevelSize);
    const coreDepth = Math.max(0.04, d - bevelSize * 2);

    const frameShape = createRoundedRectShape(innerW, innerH, innerR);
    const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
      depth: coreDepth,
      bevelEnabled: true,
      bevelThickness: bevelSize,
      bevelSize: bevelSize,
      bevelSegments: isCurvedEdge ? 7 : 3,
      curveSegments: 24,
    });
    frameGeo.center();

    const frameMesh = new THREE.Mesh(frameGeo, frameMat);
    frameMesh.castShadow = true;
    frameMesh.receiveShadow = true;
    group.add(frameMesh);

    frontZ = d / 2 + 0.003;
    backZ = -d / 2 - 0.003;
  }

  // =========================================================================
  // 2. BACK PANEL INLAYS, ANTENNA BANDS & METALLIC EMBLEM
  // =========================================================================
  if (style !== 'curved-polycarbonate' && style !== 'flat-steel-sandwich') {
    const backInset = style === 'chamfered-aluminum' ? 0.038 : style === 'flat-stainless' ? 0.022 : 0.03;
    const backPlaneGeo = createNormalizedRoundedPlane(
      w - backInset * 2,
      h - backInset * 2,
      Math.max(0.05, r - backInset)
    );
    backPlaneGeo.rotateY(Math.PI);
    const backPanel = new THREE.Mesh(backPlaneGeo, backMat);
    backPanel.position.z = backZ;
    group.add(backPanel);

    // iPhone 5 / 5s iconic glossy top & bottom glass back windows
    if (model.hardware.antennaBands === 'two-tone-inlay') {
      const stripH = h * 0.125;
      const glassStripMat = new THREE.MeshPhysicalMaterial({
        color: finish.isDarkBack ? '#0F1116' : '#F6F7F9',
        metalness: 0.05,
        roughness: 0.05,
        clearcoat: 1.0,
        envMapIntensity: 1.4,
      });
      const stripW = w - backInset * 2.1;
      const stripGeo = createNormalizedRoundedPlane(stripW, stripH, 0.04);
      stripGeo.rotateY(Math.PI);

      const topStrip = new THREE.Mesh(stripGeo, glassStripMat);
      topStrip.position.set(0, h / 2 - stripH / 2 - backInset * 1.15, backZ - 0.003);
      group.add(topStrip);

      const botStrip = new THREE.Mesh(stripGeo, glassStripMat);
      botStrip.position.set(0, -h / 2 + stripH / 2 + backInset * 1.15, backZ - 0.003);
      group.add(botStrip);
    }

    // iPhone 6 / 6s iconic U-shaped antenna bands across back
    if (model.hardware.antennaBands === 'curved-back') {
      const bandThickness = 0.028;
      const horizGeo = new THREE.BoxGeometry(w * 0.92, bandThickness, 0.005);
      const topHoriz = new THREE.Mesh(horizGeo, antennaMat);
      topHoriz.position.set(0, h * 0.355, backZ - 0.003);
      group.add(topHoriz);

      const botHoriz = new THREE.Mesh(horizGeo, antennaMat);
      botHoriz.position.set(0, -h * 0.355, backZ - 0.003);
      group.add(botHoriz);

      // Vertical edge wrap connectors
      const sideH = h * 0.12;
      const sideGeo = new THREE.BoxGeometry(bandThickness, sideH, 0.005);
      for (const sx of [-w * 0.455, w * 0.455]) {
        const sTop = new THREE.Mesh(sideGeo, antennaMat);
        sTop.position.set(sx, h * 0.41, backZ - 0.003);
        group.add(sTop);
        const sBot = new THREE.Mesh(sideGeo, antennaMat);
        sBot.position.set(sx, -h * 0.41, backZ - 0.003);
        group.add(sBot);
      }
    }

    // iPhone 17 Pro iconic two-tone inset Ceramic Shield wireless charging window
    if (style === 'unibody-plateau') {
      const winW = w * 0.80;
      const winH = h * 0.56;
      const winGeo = createNormalizedRoundedPlane(winW, winH, 0.22);
      winGeo.rotateY(Math.PI);
      const winColor = new THREE.Color(finish.backHex).lerp(
        new THREE.Color(finish.isDarkBack ? '#ffffff' : '#94A3B8'),
        0.09
      );
      const winMat = new THREE.MeshPhysicalMaterial({
        color: winColor,
        metalness: 0.15,
        roughness: 0.34,
        bumpMap: matteBump,
        bumpScale: 0.001,
        clearcoat: 0.45,
        clearcoatRoughness: 0.32,
      });
      const winMesh = new THREE.Mesh(winGeo, winMat);
      winMesh.position.set(0, -h * 0.115, backZ - 0.003);
      group.add(winMesh);
    }

    // Google Pixel 1 & 2 XL / Pixel 6 Pro iconic two-tone upper glass window
    if (finish.twoToneTopHex) {
      const isVisorTwoTone = style === 'pixel-visor-glass';
      const topH = isVisorTwoTone ? h * 0.22 : h * 0.285;
      const topW = w - backInset * 2.05;
      const topGeo = createNormalizedRoundedPlane(topW, topH, Math.max(0.05, r - backInset));
      topGeo.rotateY(Math.PI);
      const topMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(finish.twoToneTopHex),
        metalness: 0.06,
        roughness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        envMapIntensity: 1.45,
      });
      const topWindow = new THREE.Mesh(topGeo, topMat);
      topWindow.position.set(0, h / 2 - topH / 2 - backInset * 1.05, backZ - 0.0035);
      group.add(topWindow);
    }

    // Google Pixel 1 & 2 XL iconic centered circular rear fingerprint sensor
    if (model.hardware.hasRearFingerprint) {
      const fpY = h * 0.16;
      const fpR = 0.155;
      const fpRimGeo = new THREE.RingGeometry(fpR * 0.92, fpR * 1.08, 32);
      fpRimGeo.rotateY(Math.PI);
      const fpRim = new THREE.Mesh(fpRimGeo, frameMat);
      fpRim.position.set(0, fpY, backZ - 0.005);
      group.add(fpRim);

      const fpPadGeo = new THREE.CircleGeometry(fpR * 0.94, 32);
      fpPadGeo.rotateY(Math.PI);
      const fpPadMat = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(finish.backHex).multiplyScalar(0.86),
        metalness: 0.15,
        roughness: 0.48,
      });
      const fpPad = new THREE.Mesh(fpPadGeo, fpPadMat);
      fpPad.position.set(0, fpY, backZ - 0.0045);
      group.add(fpPad);
    }
  }

  // Nothing Phone luminous 3D Glyph Interface LED strips
  const glyphGroup = buildNothingGlyphLights(model, w, h, backZ, glyphsActive);
  if (glyphGroup) {
    group.add(glyphGroup);
  }

  // Rear brand emblem, wordmark, or Nothing transparent hardware deck
  const emblemTex = createBackEmblemTexture(model, finish, maxAnisotropy);
  const emblemMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: emblemTex,
    transparent: true,
    depthWrite: false,
    metalness: 0.85,
    roughness: 0.18,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const emblemGeo = new THREE.PlaneGeometry(w * 0.90, h * 0.90);
  emblemGeo.rotateY(Math.PI);
  const emblemMesh = new THREE.Mesh(emblemGeo, emblemMat);
  emblemMesh.position.z = backZ - 0.007;
  group.add(emblemMesh);

  // =========================================================================
  // 3. FRONT GLASS BEZEL, ACTIVE DISPLAY, CUTOUTS & HOME BUTTON
  // =========================================================================
  if (style !== 'flat-steel-sandwich') {
    const frontInset = style === 'curved-polycarbonate' ? 0.065 : style === 'chamfered-aluminum' ? 0.032 : 0.026;
    const frontGlassGeo = createNormalizedRoundedPlane(
      w - frontInset * 2,
      h - frontInset * 2,
      Math.max(0.05, r - frontInset)
    );
    const frontGlass = new THREE.Mesh(frontGlassGeo, frontBezelMat);
    frontGlass.position.z = frontZ;
    group.add(frontGlass);
  }

  const fStyle = model.hardware.frontStyle;
  const isClassicFront =
    fStyle === 'classic-bezel' || fStyle === 'android-classic-bezel' || fStyle === 'samsung-oval-home';
  const isSlimInfinity = fStyle === 'infinity-slim-bezel';
  const isUltraThinBezel = model.year >= 2024 && !isClassicFront;
  const screenW = isClassicFront ? w * 0.86 : isUltraThinBezel ? w * 0.935 : w * 0.91;
  const screenH =
    fStyle === 'classic-bezel'
      ? h * 0.725
      : fStyle === 'android-classic-bezel' || fStyle === 'samsung-oval-home'
      ? h * 0.775
      : isSlimInfinity
      ? h * 0.86
      : isUltraThinBezel
      ? h * 0.958
      : h * 0.94;
  const screenR = isClassicFront ? 0.02 : Math.max(0.04, r * 0.82);

  const screenTex = createScreenTexture(model, maxAnisotropy);
  const screenMat = new THREE.MeshBasicMaterial({
    map: screenTex,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const screenGeo = createNormalizedRoundedPlane(screenW, screenH, screenR);
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.set(0, 0, frontZ + 0.006);
  group.add(screenMesh);

  const cutoutMat = new THREE.MeshStandardMaterial({
    color: '#050608',
    metalness: 0.15,
    roughness: 0.12,
  });

  if (fStyle === 'classic-bezel') {
    const earGeo = createNormalizedRoundedPlane(w * 0.19, 0.028, 0.014);
    const earMesh = new THREE.Mesh(earGeo, cutoutMat);
    earMesh.position.set(0, h * 0.432, frontZ + 0.008);
    group.add(earMesh);

    if (model.year >= 2010) {
      const fCamGeo = new THREE.CircleGeometry(0.03, 20);
      const fCam = new THREE.Mesh(fCamGeo, darkOpticalMat);
      fCam.position.set(-w * 0.17, h * 0.432, frontZ + 0.009);
      group.add(fCam);
    }

    const homeY = -h * 0.432;
    const homeRadius = w * 0.088;
    const homeBaseGeo = new THREE.CircleGeometry(homeRadius, 36);
    const isWhiteFront = finish.frontBezelHex.toLowerCase().startsWith('#f');
    const homeBaseMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(isWhiteFront ? '#EFF1F5' : '#0B0C0F'),
      metalness: 0.08,
      roughness: 0.16,
      clearcoat: 0.9,
    });
    const homeBase = new THREE.Mesh(homeBaseGeo, homeBaseMat);
    homeBase.position.set(0, homeY, frontZ + 0.008);
    group.add(homeBase);

    if (model.hardware.homeButton === 'concave-squircle') {
      const rimGeo = new THREE.RingGeometry(homeRadius * 0.9, homeRadius * 1.01, 36);
      const rimMesh = new THREE.Mesh(rimGeo, antennaMat);
      rimMesh.position.set(0, homeY, frontZ + 0.009);
      group.add(rimMesh);

      const sqShape = createRoundedRectShape(homeRadius * 0.62, homeRadius * 0.62, homeRadius * 0.14);
      const sqPoints = sqShape.getPoints(24);
      const sqGeo = new THREE.BufferGeometry().setFromPoints(sqPoints);
      const sqLoop = new THREE.LineLoop(
        sqGeo,
        new THREE.LineBasicMaterial({ color: isWhiteFront ? '#8A919E' : '#9AA1AE' })
      );
      sqLoop.position.set(0, homeY, frontZ + 0.011);
      group.add(sqLoop);
    } else {
      const ringGeo = new THREE.RingGeometry(homeRadius * 0.85, homeRadius * 1.05, 40);
      const ringMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(finish.frameHex),
        metalness: 0.96,
        roughness: 0.12,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.set(0, homeY, frontZ + 0.01);
      group.add(ringMesh);
    }
  } else if (fStyle === 'samsung-oval-home') {
    // Classic Samsung Galaxy S / S3 / S6 edge front bezel + chrome-ringed oval physical Home key
    const earGeo = createNormalizedRoundedPlane(w * 0.21, 0.026, 0.013);
    const earMesh = new THREE.Mesh(earGeo, frameMat);
    earMesh.position.set(0, h * 0.445, frontZ + 0.008);
    group.add(earMesh);

    const fCamGeo = new THREE.CircleGeometry(0.032, 20);
    const fCam = new THREE.Mesh(fCamGeo, darkOpticalMat);
    fCam.position.set(w * 0.24, h * 0.445, frontZ + 0.009);
    group.add(fCam);

    const homeY = -h * 0.442;
    const ovalOuter = createNormalizedRoundedPlane(w * 0.28, h * 0.044, h * 0.022);
    const ovalRim = new THREE.Mesh(ovalOuter, frameMat);
    ovalRim.position.set(0, homeY, frontZ + 0.009);
    group.add(ovalRim);

    const ovalInner = createNormalizedRoundedPlane(w * 0.255, h * 0.036, h * 0.018);
    const ovalKey = new THREE.Mesh(ovalInner, frontBezelMat);
    ovalKey.position.set(0, homeY, frontZ + 0.011);
    group.add(ovalKey);
  } else if (fStyle === 'android-classic-bezel' || fStyle === 'infinity-slim-bezel') {
    // Pixel 1 / 2 XL / 4 XL & Galaxy S8: Clean bezel with top earpiece & selfie cam, no physical Home key
    const earY = isSlimInfinity ? h * 0.462 : h * 0.445;
    const earGeo = createNormalizedRoundedPlane(w * 0.22, 0.024, 0.012);
    const earMesh = new THREE.Mesh(earGeo, cutoutMat);
    earMesh.position.set(0, earY, frontZ + 0.008);
    group.add(earMesh);

    const fCamGeo = new THREE.CircleGeometry(0.032, 20);
    const fCam = new THREE.Mesh(fCamGeo, darkOpticalMat);
    fCam.position.set(-w * 0.22, earY, frontZ + 0.009);
    group.add(fCam);
  } else if (fStyle === 'notch-wide' || fStyle === 'notch-narrow') {
    const notchW = fStyle === 'notch-wide' ? screenW * 0.52 : screenW * 0.39;
    const notchH = h * 0.036;
    const notchGeo = createNormalizedRoundedPlane(notchW, notchH, 0.042);
    const notchMesh = new THREE.Mesh(notchGeo, cutoutMat);
    notchMesh.position.set(0, screenH / 2 - notchH * 0.34, frontZ + 0.008);
    group.add(notchMesh);
  } else if (fStyle === 'dynamic-island') {
    const islandW = screenW * 0.30;
    const islandH = h * 0.025;
    const islandGeo = createNormalizedRoundedPlane(islandW, islandH, islandH * 0.49);
    const islandMesh = new THREE.Mesh(islandGeo, cutoutMat);
    islandMesh.position.set(0, screenH / 2 - islandH * 1.48, frontZ + 0.008);
    group.add(islandMesh);
  } else if (
    fStyle === 'under-display-pinhole' ||
    fStyle === 'punch-hole-center' ||
    fStyle === 'punch-hole-left' ||
    fStyle === 'punch-hole-right'
  ) {
    const pinR = fStyle === 'under-display-pinhole' ? 0.03 : 0.042;
    const pinX =
      fStyle === 'punch-hole-left'
        ? -screenW * 0.38
        : fStyle === 'punch-hole-right'
        ? screenW * 0.38
        : 0;
    const pinGeo = new THREE.CircleGeometry(pinR, 24);
    const pinMesh = new THREE.Mesh(pinGeo, cutoutMat);
    pinMesh.position.set(pinX, screenH / 2 - h * 0.034, frontZ + 0.008);
    group.add(pinMesh);
  }

  // =========================================================================
  // 4. SIDE HARDWARE BUTTONS, ANTENNA BREAKS & BOTTOM PORT
  // =========================================================================
  const sideXLeft = -w / 2 - 0.01;
  const sideXRight = w / 2 + 0.01;

  // Power button: Top edge (classic Apple 3G–5s) vs Right edge (modern & Android), with Pixel accent color support
  const pwrMat = finish.powerButtonAccentHex
    ? new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(finish.powerButtonAccentHex),
        metalness: 0.12,
        roughness: 0.24,
        clearcoat: 0.85,
      })
    : frameMat;

  if ((model.brand ?? 'apple') === 'apple' && model.year <= 2013) {
    const pwrGeo = new THREE.BoxGeometry(0.22, 0.028, d * 0.34);
    const pwrBtn = new THREE.Mesh(pwrGeo, pwrMat);
    pwrBtn.position.set(w * 0.24, h / 2 + 0.012, 0);
    group.add(pwrBtn);
  } else {
    const pwrGeo = new THREE.BoxGeometry(0.026, finish.powerButtonAccentHex ? 0.34 : 0.44, d * 0.34);
    const pwrBtn = new THREE.Mesh(pwrGeo, pwrMat);
    pwrBtn.position.set(sideXRight, h * 0.16, 0);
    group.add(pwrBtn);
  }

  // Capacitive sapphire Camera Control key (16 Pro–18 Pro)
  if (model.hardware.cameraControl) {
    const ccGeo = new THREE.BoxGeometry(0.016, 0.34, d * 0.42);
    const ccMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(finish.frameHex).multiplyScalar(0.84),
      metalness: 0.65,
      roughness: 0.1,
      clearcoat: 1.0,
    });
    const ccBtn = new THREE.Mesh(ccGeo, ccMat);
    ccBtn.position.set(w / 2 + 0.003, -h * 0.16, 0);
    group.add(ccBtn);
  }

  // Left rail: Mute switch / Action Button + Volume buttons
  const topLeftGeo = new THREE.BoxGeometry(0.026, model.hardware.actionButton ? 0.18 : 0.13, d * 0.32);
  const topLeftBtn = new THREE.Mesh(topLeftGeo, frameMat);
  topLeftBtn.position.set(sideXLeft, h * 0.285, 0);
  group.add(topLeftBtn);

  if (style === 'flat-steel-sandwich') {
    const volGeo = new THREE.CylinderGeometry(0.056, 0.056, 0.03, 24);
    volGeo.rotateZ(Math.PI / 2);
    const volUp = new THREE.Mesh(volGeo, frameMat);
    volUp.position.set(sideXLeft, h * 0.17, 0);
    group.add(volUp);

    const volDn = new THREE.Mesh(volGeo, frameMat);
    volDn.position.set(sideXLeft, h * 0.06, 0);
    group.add(volDn);
  } else {
    const volGeo = new THREE.BoxGeometry(0.026, 0.26, d * 0.32);
    const volUp = new THREE.Mesh(volGeo, frameMat);
    volUp.position.set(sideXLeft, h * 0.165, 0);
    group.add(volUp);

    const volDn = new THREE.Mesh(volGeo, frameMat);
    volDn.position.set(sideXLeft, h * 0.035, 0);
    group.add(volDn);
  }

  // Side antenna splits
  if (model.hardware.antennaBands === 'side-splits' || model.hardware.antennaBands === 'perimeter-band') {
    const splitGeo = new THREE.BoxGeometry(0.012, 0.024, d * 0.84);
    for (const py of [h * 0.39, -h * 0.39]) {
      const sL = new THREE.Mesh(splitGeo, antennaMat);
      sL.position.set(-w / 2 - 0.002, py, 0);
      group.add(sL);
      const sR = new THREE.Mesh(splitGeo, antennaMat);
      sR.position.set(w / 2 + 0.002, py, 0);
      group.add(sR);
    }
  }

  // Bottom charging port & speaker grilles
  const portWidth = model.hardware.port === '30-pin' ? 0.54 : model.hardware.port === 'USB-C' ? 0.24 : 0.20;
  const portGeo = new THREE.BoxGeometry(portWidth, 0.018, 0.072);
  const portMesh = new THREE.Mesh(portGeo, darkOpticalMat);
  portMesh.position.set(0, -h / 2 - 0.002, 0);
  group.add(portMesh);

  const holeGeo = new THREE.CircleGeometry(0.015, 10);
  holeGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < 4; i++) {
    const offset = portWidth / 2 + 0.12 + i * 0.055;
    const hR = new THREE.Mesh(holeGeo, darkOpticalMat);
    hR.position.set(offset, -h / 2 - 0.004, 0);
    group.add(hR);

    if (!model.hardware.headphoneJack || model.year <= 2011) {
      const hL = new THREE.Mesh(holeGeo, darkOpticalMat);
      hL.position.set(-offset, -h / 2 - 0.004, 0);
      group.add(hL);
    }
  }

  if (model.hardware.headphoneJack) {
    const jackGeo = new THREE.CircleGeometry(0.042, 18);
    if (model.year <= 2011) {
      jackGeo.rotateX(-Math.PI / 2);
      const jack = new THREE.Mesh(jackGeo, darkOpticalMat);
      jack.position.set(-w * 0.28, h / 2 + 0.005, 0);
      group.add(jack);
    } else {
      jackGeo.rotateX(Math.PI / 2);
      const jack = new THREE.Mesh(jackGeo, darkOpticalMat);
      jack.position.set(-w * 0.34, -h / 2 - 0.005, 0);
      group.add(jack);
    }
  }

  // Samsung Galaxy Ultra integrated S Pen click-endcap on bottom-left edge
  if (model.hardware.hasSPen) {
    const spenGeo = new THREE.BoxGeometry(0.145, 0.02, 0.085);
    const spenMesh = new THREE.Mesh(spenGeo, frameMat);
    spenMesh.position.set(-w * 0.35, -h / 2 - 0.003, 0);
    group.add(spenMesh);
  }

  // =========================================================================
  // 5. REAR CAMERA ARCHITECTURE (Mathematically verified layout per model!)
  // =========================================================================
  const camStyle = model.hardware.cameraStyle;
  const camBaseZ = backZ;
  const camLayout = computeCameraLayout(model);

  const isMetallicPlateau =
    camStyle === 'full-width-plateau' ||
    camStyle === 'optical-bar-aperture' ||
    camStyle === 'pixel-bar-7' ||
    camStyle === 'pixel-bar-8' ||
    camStyle === 'pixel-capsule-bar' ||
    camStyle === 'samsung-contour-ultra' ||
    camStyle === 'samsung-pill-quad' ||
    camStyle === 'nothing-circle-3a-pro';

  const plateauMat = isMetallicPlateau
    ? new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(finish.cameraBumpHex),
        metalness: 0.82,
        roughness: 0.22,
        bumpMap: matteBump,
        bumpScale: 0.0014,
        clearcoat: 0.55,
        clearcoatRoughness: 0.18,
        envMapIntensity: 1.4,
      })
    : new THREE.MeshPhysicalMaterial({
        color: new THREE.Color(finish.cameraBumpHex).lerp(new THREE.Color('#ffffff'), 0.05),
        metalness: 0.12,
        roughness: 0.05,
        clearcoat: 1.0,
        clearcoatRoughness: 0.03,
        reflectivity: 1.0,
        envMapIntensity: 1.45,
      });

  const lidarGlassMat = new THREE.MeshPhysicalMaterial({
    color: '#090C12',
    metalness: 0.22,
    roughness: 0.06,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  // Render camera plateau / island / visor housing when applicable
  let elementBaseZ = camBaseZ;
  const { plateau } = camLayout;

  if (plateau.shape === 'vertical-pill') {
    const outerPillShape = createRoundedRectShape(
      plateau.width + 0.022,
      plateau.height + 0.022,
      (plateau.width + 0.022) * 0.48
    );
    const outerPillGeo = new THREE.ExtrudeGeometry(outerPillShape, {
      depth: plateau.depth,
      bevelEnabled: true,
      bevelThickness: plateau.bevelSize,
      bevelSize: plateau.bevelSize,
      bevelSegments: 3,
      curveSegments: 20,
    });
    outerPillGeo.translate(0, 0, -plateau.depth);
    const outerPill = new THREE.Mesh(
      outerPillGeo,
      camStyle === 'samsung-pill-quad' ? plateauMat : frameMat
    );
    outerPill.position.set(plateau.x, plateau.y, camBaseZ);
    group.add(outerPill);

    if (camStyle !== 'samsung-pill-quad') {
      const innerPillGeo = createNormalizedRoundedPlane(
        plateau.width * 0.93,
        plateau.height * 0.94,
        plateau.width * 0.46
      );
      innerPillGeo.rotateY(Math.PI);
      const innerPill = new THREE.Mesh(innerPillGeo, frontBezelMat);
      innerPill.position.set(plateau.x, plateau.y, camBaseZ - plateau.depth - plateau.bevelSize - 0.002);
      group.add(innerPill);
    }

    elementBaseZ = camBaseZ - plateau.depth - plateau.bevelSize - 0.003;
  } else if (plateau.shape === 'circle') {
    // Nothing Phone (3a) Pro circular periscope camera island
    const cylGeo = new THREE.CylinderGeometry(
      plateau.width * 0.485,
      plateau.width * 0.51,
      plateau.depth,
      48
    );
    cylGeo.rotateX(Math.PI / 2);
    const cylMesh = new THREE.Mesh(cylGeo, plateauMat);
    cylMesh.position.set(plateau.x, plateau.y, camBaseZ - plateau.depth / 2);
    group.add(cylMesh);

    const innerDiscGeo = new THREE.CircleGeometry(plateau.width * 0.455, 48);
    innerDiscGeo.rotateY(Math.PI);
    const innerDisc = new THREE.Mesh(innerDiscGeo, frontBezelMat);
    innerDisc.position.set(plateau.x, plateau.y, camBaseZ - plateau.depth - 0.002);
    group.add(innerDisc);

    elementBaseZ = camBaseZ - plateau.depth - 0.003;
  } else if (
    plateau.shape === 'square' ||
    plateau.shape === 'full-width-bar' ||
    plateau.shape === 'horizontal-pill' ||
    plateau.shape === 'contour-cut'
  ) {
    const pShape = createRoundedRectShape(plateau.width, plateau.height, plateau.cornerRadius);
    const pGeo = new THREE.ExtrudeGeometry(pShape, {
      depth: plateau.depth,
      bevelEnabled: true,
      bevelThickness: plateau.bevelSize,
      bevelSize: plateau.bevelSize,
      bevelSegments: plateau.shape === 'full-width-bar' || plateau.shape === 'horizontal-pill' ? 5 : 4,
      curveSegments: 24,
    });
    pGeo.translate(0, 0, -plateau.depth);
    const pMesh = new THREE.Mesh(pGeo, plateauMat);
    pMesh.position.set(plateau.x, plateau.y, camBaseZ);
    group.add(pMesh);

    const visorZ = camBaseZ - plateau.depth - plateau.bevelSize - 0.002;
    if (plateau.innerVisorStyle === 'pixel-7-split') {
      // Pixel 7 Pro iconic pill + circle dark optical cutouts inside polished aluminum bar
      const leftPillGeo = createNormalizedRoundedPlane(plateau.width * 0.39, plateau.height * 0.62, plateau.height * 0.3);
      leftPillGeo.rotateY(Math.PI);
      const leftPill = new THREE.Mesh(leftPillGeo, frontBezelMat);
      leftPill.position.set(plateau.width * 0.23, plateau.y, visorZ);
      group.add(leftPill);

      const rightCircGeo = new THREE.CircleGeometry(plateau.height * 0.31, 32);
      rightCircGeo.rotateY(Math.PI);
      const rightCirc = new THREE.Mesh(rightCircGeo, frontBezelMat);
      rightCirc.position.set(-plateau.width * 0.07, plateau.y, visorZ);
      group.add(rightCirc);
    } else if (plateau.innerVisorStyle === 'pixel-unified-pill' || plateau.innerVisorStyle === 'pixel-capsule-inset') {
      // Pixel 8/9/10 Pro unified glossy black optical capsule inset inside metallic rim
      const insetW =
        plateau.innerVisorStyle === 'pixel-capsule-inset'
          ? plateau.width * 0.91
          : plateau.width * 0.60;
      const insetX = plateau.innerVisorStyle === 'pixel-capsule-inset' ? 0 : plateau.width * 0.13;
      const insetH = plateau.height * (plateau.innerVisorStyle === 'pixel-capsule-inset' ? 0.78 : 0.64);
      const insetGeo = createNormalizedRoundedPlane(insetW, insetH, insetH * 0.48);
      insetGeo.rotateY(Math.PI);
      const insetMesh = new THREE.Mesh(insetGeo, frontBezelMat);
      insetMesh.position.set(insetX, plateau.y, visorZ);
      group.add(insetMesh);
    } else if (camStyle === 'nothing-center-eyes' || camStyle === 'samsung-s10-bar') {
      const innerGeo = createNormalizedRoundedPlane(
        plateau.width * 0.94,
        plateau.height * 0.88,
        Math.min(plateau.cornerRadius, plateau.height * 0.44)
      );
      innerGeo.rotateY(Math.PI);
      const innerMesh = new THREE.Mesh(innerGeo, frontBezelMat);
      innerMesh.position.set(plateau.x, plateau.y, visorZ);
      group.add(innerMesh);
    }

    elementBaseZ = camBaseZ - plateau.depth - plateau.bevelSize - 0.003;
  }

  // Render every lens, flash, LiDAR/Laser AF, thermometer, speaker, rear FP & mic from exact layout
  const lensRingMat =
    model.id === 'galaxy-s25-ultra'
      ? new THREE.MeshStandardMaterial({
          color: '#1A1D22',
          metalness: 0.88,
          roughness: 0.22,
        })
      : frameMat;

  for (const el of camLayout.elements) {
    const zBase = el.outsidePlateau ? camBaseZ : elementBaseZ;
    if (el.kind === 'lens' || el.kind === 'aperture-lens') {
      const tex = el.kind === 'aperture-lens' ? apertureLensMap : lensMap;
      const lens = buildPhotorealLens(
        el.radius,
        el.protrusion ?? 0.045,
        lensRingMat,
        darkOpticalMat,
        tex,
        isSoftwareGl
      );
      lens.position.set(el.x, el.y, zBase);
      group.add(lens);
    } else if (el.kind === 'flash-pill') {
      const pillGeo = createNormalizedRoundedPlane(
        el.pillWidth ?? 0.058,
        el.pillHeight ?? 0.112,
        (el.pillWidth ?? 0.058) * 0.48
      );
      pillGeo.rotateY(Math.PI);
      const flashMesh = new THREE.Mesh(pillGeo, flashMat);
      flashMesh.position.set(el.x, el.y, zBase - 0.006);
      group.add(flashMesh);
    } else if (el.kind === 'flash') {
      const flashRimGeo = new THREE.RingGeometry(el.radius * 0.94, el.radius * 1.08, 24);
      flashRimGeo.rotateY(Math.PI);
      const flashRim = new THREE.Mesh(flashRimGeo, frameMat);
      flashRim.position.set(el.x, el.y, zBase - 0.0045);
      group.add(flashRim);

      const flashGeo = new THREE.CircleGeometry(el.radius, 24);
      flashGeo.rotateY(Math.PI);
      const flashMesh = new THREE.Mesh(flashGeo, flashMat);
      flashMesh.position.set(el.x, el.y, zBase - 0.0055);
      group.add(flashMesh);
    } else if (el.kind === 'lidar' || el.kind === 'sensor-dark') {
      const lidarRimGeo = new THREE.RingGeometry(el.radius * 0.92, el.radius * 1.07, 24);
      lidarRimGeo.rotateY(Math.PI);
      const lidarRim = new THREE.Mesh(lidarRimGeo, frameMat);
      lidarRim.position.set(el.x, el.y, zBase - 0.0045);
      group.add(lidarRim);

      const lidarGeo = new THREE.CircleGeometry(el.radius, 24);
      lidarGeo.rotateY(Math.PI);
      const lidarMesh = new THREE.Mesh(lidarGeo, lidarGlassMat);
      lidarMesh.position.set(el.x, el.y, zBase - 0.0055);
      group.add(lidarMesh);
    } else if (el.kind === 'speaker-grille') {
      const spkGeo = createNormalizedRoundedPlane(el.radius * 1.6, el.radius * 1.1, 0.015);
      spkGeo.rotateY(Math.PI);
      const spkMesh = new THREE.Mesh(spkGeo, darkOpticalMat);
      spkMesh.position.set(el.x, el.y, zBase - 0.005);
      group.add(spkMesh);
    } else if (el.kind === 'rear-fp') {
      const fpGeo = createNormalizedRoundedPlane(el.radius * 1.25, el.radius * 2.1, el.radius * 0.58);
      fpGeo.rotateY(Math.PI);
      const fpMesh = new THREE.Mesh(fpGeo, lidarGlassMat);
      fpMesh.position.set(el.x, el.y, zBase - 0.005);
      group.add(fpMesh);
    } else if (el.kind === 'mic') {
      const micGeo = new THREE.CircleGeometry(el.radius, 14);
      micGeo.rotateY(Math.PI);
      const micMesh = new THREE.Mesh(micGeo, darkOpticalMat);
      micMesh.position.set(el.x, el.y, zBase - 0.0055);
      group.add(micMesh);
    }
  }

  // Ground cleanly above studio floor
  group.position.set(0, h / 2 + 0.14, 0);

  return { group, heightUnits: h };
}

export function disposeObject3D(root: THREE.Object3D): void {
  const geometries = new Set<THREE.BufferGeometry>();
  const materials = new Set<THREE.Material>();
  const textures = new Set<THREE.Texture>();

  root.traverse((node) => {
    if (
      (node as THREE.Mesh).isMesh ||
      (node as THREE.LineSegments).isLineSegments ||
      (node as THREE.LineLoop).isLineLoop
    ) {
      const obj = node as THREE.Mesh;
      if (obj.geometry) geometries.add(obj.geometry);
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      mats.forEach((m) => {
        if (!m) return;
        materials.add(m);
        const std = m as THREE.MeshStandardMaterial;
        if (std.map && !std.map.userData?.shared) textures.add(std.map);
        if (std.bumpMap && !std.bumpMap.userData?.shared) textures.add(std.bumpMap);
        if (std.normalMap && !std.normalMap.userData?.shared) textures.add(std.normalMap);
        if (std.roughnessMap && !std.roughnessMap.userData?.shared) textures.add(std.roughnessMap);
      });
    }
  });

  textures.forEach((t) => t.dispose());
  materials.forEach((m) => m.dispose());
  geometries.forEach((g) => g.dispose());
}
