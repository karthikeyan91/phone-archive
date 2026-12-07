import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { FinishOption, IphoneModel } from '../data/iphones';
import { buildIphoneModel, disposeObject3D, SharedSurfaceTextures } from '../three/buildIphoneModel';
import {
  createBrushedMetalBumpTexture,
  createCameraLensTexture,
  createContactShadowTexture,
  createFlashTexture,
  createMatteGlassBumpTexture,
  createStudioBackdropTexture,
} from '../three/proceduralTextures';

export type CameraPresetId = 'hero' | 'front' | 'back' | 'profile' | 'camera';

interface CameraPreset {
  pos: [number, number, number];
  target: [number, number, number];
}

const CAMERA_PRESETS: Record<CameraPresetId, CameraPreset> = {
  hero: { pos: [3.6, 2.75, 7.9], target: [0, 1.62, 0] },
  front: { pos: [0, 2.05, 8.7], target: [0, 1.62, 0] },
  back: { pos: [-3.25, 2.75, -8.15], target: [0, 1.62, 0] },
  profile: { pos: [8.4, 2.15, 1.35], target: [0, 1.62, 0] },
  camera: { pos: [-1.4, 3.35, -4.55], target: [0.1, 2.85, -0.15] },
};

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

interface Iphone3DStageProps {
  model: IphoneModel;
  finish: FinishOption;
  cameraPreset: CameraPresetId;
  cameraNonce: number;
  autoRotate: boolean;
  glyphsActive?: boolean;
}

export function Iphone3DStage({
  model,
  finish,
  cameraPreset,
  cameraNonce,
  autoRotate,
  glyphsActive = true,
}: Iphone3DStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const phoneHolderRef = useRef<THREE.Group | null>(null);
  const sharedTexturesRef = useRef<SharedSurfaceTextures | null>(null);
  const requestRenderRef = useRef<() => void>(() => {});
  const isSoftwareGlRef = useRef<boolean>(false);

  // Active smooth camera transition target
  const transitionRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...CAMERA_PRESETS.hero.pos),
    target: new THREE.Vector3(...CAMERA_PRESETS.hero.target),
  });

  const autoRotateRef = useRef(autoRotate);
  autoRotateRef.current = autoRotate;

  // Mount WebGLRenderer + studio scene ONCE
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    isSoftwareGlRef.current = isSoftwareGl;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
        alpha: false,
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.outline = 'none';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Scene with subtle studio cyclorama backdrop & horizon fog
    const scene = new THREE.Scene();
    const backdropTex = createStudioBackdropTexture();
    scene.background = backdropTex;
    scene.fog = new THREE.FogExp2(0xebeff4, 0.028);
    sceneRef.current = scene;

    // Mandatory procedural RoomEnvironment for authentic PBR metal & glass reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.035).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    // Camera
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.hero.pos);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.hero.target);
    controls.enablePan = false;
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 3.0;
    controls.maxDistance = 13.0;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.autoRotate = false;
    controls.autoRotateSpeed = 1.4;
    controls.update();
    controlsRef.current = controls;

    // Shared procedural surface & optical textures (created once per WebGL context)
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const brushedBump = createBrushedMetalBumpTexture(maxAniso);
    brushedBump.userData = { shared: true };
    const matteBump = createMatteGlassBumpTexture(maxAniso);
    matteBump.userData = { shared: true };
    const lensMap = createCameraLensTexture(maxAniso, false);
    lensMap.userData = { shared: true };
    const apertureLensMap = createCameraLensTexture(maxAniso, true);
    apertureLensMap.userData = { shared: true };
    const flashMap = createFlashTexture(maxAniso);
    flashMap.userData = { shared: true };
    sharedTexturesRef.current = { brushedBump, matteBump, lensMap, apertureLensMap, flashMap };

    // Sculptural 4-point warm/cool industrial studio lighting rig
    const hemiLight = new THREE.HemisphereLight(0xf3f7ff, 0xcad1dc, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff7ec, 2.05);
    keyLight.position.set(5.5, 8.2, 6.2);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 22;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -2;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    // Sculptural raking backlight so rear anodized/matte glass & camera rings catch crisp studio gradients
    const backKeyLight = new THREE.DirectionalLight(0xfff2e4, 1.55);
    backKeyLight.position.set(-5.8, 6.4, -6.2);
    scene.add(backKeyLight);

    const rimLight = new THREE.DirectionalLight(0xd4e6ff, 1.15);
    rimLight.position.set(4.5, 3.8, -5.8);
    scene.add(rimLight);

    if (!isSoftwareGl) {
      RectAreaLightUniformsLib.init();
      const softbox = new THREE.RectAreaLight(0xffffff, 2.4, 4.5, 6.0);
      softbox.position.set(-3.8, 3.4, 3.8);
      softbox.lookAt(0, 2.0, 0);
      scene.add(softbox);
    }

    // Ground studio floor + precision museum turntable ring + contact shadow
    const floorGeo = new THREE.CircleGeometry(18, 48);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xeef0f4,
      roughness: 0.85,
      metalness: 0.02,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    // Subtle museum display plinth ring
    const ringGeo = new THREE.RingGeometry(1.42, 1.45, 64);
    ringGeo.rotateX(-Math.PI / 2);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xcbd2dd,
      transparent: true,
      opacity: 0.75,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.position.y = 0.015;
    scene.add(ringMesh);

    const contactTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(2.6, 2.6);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.position.y = 0.022;
    scene.add(shadowPlane);

    const phoneHolder = new THREE.Group();
    scene.add(phoneHolder);
    phoneHolderRef.current = phoneHolder;

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Render scheduling (on-demand + software-WebGL afterDraw pacing)
    let frameId = 0;
    let disposed = false;
    let renderBusy = false;
    let renderDirty = false;
    let lastTime = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (gl && typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const now = performance.now();
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;

        let needsMoreFrames = false;

        // Smooth camera preset transition
        if (transitionRef.current.active) {
          if (isSoftwareGl) {
            camera.position.copy(transitionRef.current.pos);
            controls.target.copy(transitionRef.current.target);
            transitionRef.current.active = false;
          } else {
            const lambda = 7.5;
            const alpha = 1 - Math.exp(-lambda * dt);
            camera.position.lerp(transitionRef.current.pos, alpha);
            controls.target.lerp(transitionRef.current.target, alpha);
            if (
              camera.position.distanceTo(transitionRef.current.pos) < 0.015 &&
              controls.target.distanceTo(transitionRef.current.target) < 0.015
            ) {
              camera.position.copy(transitionRef.current.pos);
              controls.target.copy(transitionRef.current.target);
              transitionRef.current.active = false;
            } else {
              needsMoreFrames = true;
            }
          }
        }

        // Auto-rotate on hardware GPU only (per software-WebGL guideline)
        if (!isSoftwareGl && autoRotateRef.current && !transitionRef.current.active) {
          controls.autoRotate = true;
          needsMoreFrames = true;
        } else {
          controls.autoRotate = false;
        }

        controls.update();
        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || needsMoreFrames) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    requestRenderRef.current = requestRender;

    const onControlStart = () => {
      transitionRef.current.active = false;
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(container);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      controls.dispose();
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      if (phoneHolderRef.current) {
        disposeObject3D(phoneHolderRef.current);
      }
      backdropTex.dispose();
      envTex.dispose();
      brushedBump.dispose();
      matteBump.dispose();
      lensMap.dispose();
      apertureLensMap.dispose();
      flashMap.dispose();
      contactTex.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Swap procedural 3D iPhone geometry whenever model or finish changes
  useEffect(() => {
    const holder = phoneHolderRef.current;
    const renderer = rendererRef.current;
    const sharedTextures = sharedTexturesRef.current;
    if (!holder || !renderer || !sharedTextures) return;

    // Dispose old children
    while (holder.children.length > 0) {
      const child = holder.children[0];
      holder.remove(child);
      disposeObject3D(child);
    }

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const { group } = buildIphoneModel(
      model,
      finish,
      maxAniso,
      isSoftwareGlRef.current,
      sharedTextures,
      glyphsActive
    );
    holder.add(group);
    requestRenderRef.current();
  }, [model, finish, glyphsActive]);

  // Apply camera preset transitions (auto-scaled for tall 6.7–6.9" Android flagships)
  useEffect(() => {
    const preset = CAMERA_PRESETS[cameraPreset];
    if (!preset) return;
    const heightScale = Math.max(1, model.dimensions.heightMm / 150);
    const yLift = (heightScale - 1) * 1.15;
    _targetLook.set(preset.target[0], preset.target[1] + yLift, preset.target[2]);
    _targetPos.set(
      preset.pos[0] * heightScale,
      preset.pos[1] * heightScale + yLift * 0.4,
      preset.pos[2] * heightScale
    );
    transitionRef.current.pos.copy(_targetPos);
    transitionRef.current.target.copy(_targetLook);
    transitionRef.current.active = true;
    requestRenderRef.current();
  }, [cameraPreset, cameraNonce, model.dimensions.heightMm]);

  // Trigger render loop when autoRotate toggles
  useEffect(() => {
    requestRenderRef.current();
  }, [autoRotate]);

  return (
    <div
      data-testid="iphone-3d-stage"
      data-model-id={model.id}
      data-finish-id={finish.id}
      data-camera-preset={cameraPreset}
      className="relative w-full h-full overflow-hidden bg-[#F1F3F6]"
    >
      {/* Dedicated empty mount node for Three.js WebGLRenderer */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#F4F5F7] p-8 text-center">
          <div className="max-w-sm space-y-2">
            <h2 className="text-lg font-semibold text-[#111318]">3D Viewport Unavailable</h2>
            <p className="text-sm text-[#5A6070]">
              WebGL context was interrupted. You can still inspect every hardware specification, timeline comparison, and interactive iOS simulator.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
