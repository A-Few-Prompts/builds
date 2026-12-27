// 3D Scene Engine, Orbit & Fly-To Camera Controller, Raycaster, 3D Pins, and Live Multi-Camera CCTV Renderer

import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createMaterialLibrary } from './textures.js';
import { createSkyDome, updateDayNightEnvironment } from './environment.js';
import { buildSmartHouse } from './house.js';
import { ROOM_META, formatTime } from './state.js';

export const VIEW_PRESETS = {
  exterior: { pos: [-18.4, 11.4, 24.4], target: [-0.2, 2.3, 1.8] },
  cutaway: { pos: [-14.2, 14.2, 17.6], target: [-0.2, 2.3, 0.2] },
  floorplan: { pos: [0.0, 28.5, 4.2], target: [0.0, 1.5, 1.2] },
  floor1: { pos: [-13.2, 12.6, 16.2], target: [0.0, 1.2, 0.4] },
  floor2: { pos: [-13.6, 14.8, 15.6], target: [-0.4, 4.8, 0.0] },
};

export function createSceneController(container, state, callbacks) {
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.14;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x524957, 0.0068);

  // Subtle PMREM Environment Map for convincing glass, metal, marble & EV reflections
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.44;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(42, container.clientWidth / container.clientHeight, 0.2, 220);
  camera.position.set(...VIEW_PRESETS.exterior.pos);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...VIEW_PRESETS.exterior.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.minDistance = 5.5;
  controls.maxDistance = 44;
  controls.rotateSpeed = 0.72;
  controls.zoomSpeed = 0.9;
  controls.update();

  // Sky Dome & Dynamic Sun / Moon / Fill Lighting
  const sky = createSkyDome();
  scene.add(sky.mesh);

  const sunLight = new THREE.DirectionalLight(0xffb472, 1.8);
  sunLight.position.set(16, 18, 16);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(2048, 2048);
  sunLight.shadow.camera.near = 2;
  sunLight.shadow.camera.far = 75;
  sunLight.shadow.camera.left = -22;
  sunLight.shadow.camera.right = 22;
  sunLight.shadow.camera.top = 20;
  sunLight.shadow.camera.bottom = -20;
  sunLight.shadow.bias = -0.0005;
  sunLight.shadow.normalBias = 0.025;
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0x987c86, 0x372e2b, 0.65);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0xdce6f5, 0.2);
  scene.add(ambientLight);

  // Build Procedural PBR Materials & Complete Modern Smart House
  const matLib = createMaterialLibrary();
  const house = buildSmartHouse(scene, matLib.materials);

  // Smooth Camera Flight State
  const flight = {
    active: false,
    startPos: new THREE.Vector3(),
    endPos: new THREE.Vector3(),
    startTarget: new THREE.Vector3(),
    endTarget: new THREE.Vector3(),
    progress: 1,
    duration: 0.9,
  };

  function flyTo(posArr, targetArr, duration = 0.85) {
    flight.startPos.copy(camera.position);
    flight.endPos.set(posArr[0], posArr[1], posArr[2]);
    flight.startTarget.copy(controls.target);
    flight.endTarget.set(targetArr[0], targetArr[1], targetArr[2]);
    flight.progress = 0;
    flight.duration = duration;
    flight.active = true;
  }

  // Cancel auto-flight if user actively drags/zooms manually
  controls.addEventListener('start', () => {
    flight.active = false;
  });

  // Pointer Raycasting for 3D Room Hover & Click Selection
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let hoveredRoomId = null;
  let pointerDownPos = { x: 0, y: 0 };

  function getHitRoom(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    // Filter active hit meshes based on visible floor
    const activeHits = house.refs.hitMeshes.filter((m) => {
      const room = ROOM_META.find((r) => r.id === m.userData.roomId);
      if (!room) return false;
      if (state.floorFilter === 1 && room.floor === 2) return false;
      if (state.floorFilter === 2 && room.floor === 1 && room.id !== 'terrace') return false;
      return true;
    });
    const hits = raycaster.intersectObjects(activeHits, false);
    return hits.length > 0 ? hits[0].object.userData.roomId : null;
  }

  renderer.domElement.addEventListener('pointermove', (e) => {
    const hit = getHitRoom(e.clientX, e.clientY);
    if (hit !== hoveredRoomId) {
      hoveredRoomId = hit;
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    }
  });

  renderer.domElement.addEventListener('pointerdown', (e) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  renderer.domElement.addEventListener('pointerup', (e) => {
    const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (dist < 6) {
      const hit = getHitRoom(e.clientX, e.clientY);
      if (hit && callbacks.onSelectRoom) {
        callbacks.onSelectRoom(hit, true);
      }
    }
  });

  // =========================================================================
  // REAL LIVE 3D MULTI-CAMERA CCTV RENDERER (Offscreen RenderTarget -> 2D Canvas)
  // =========================================================================
  const cctvW = 320;
  const cctvH = 180;
  const cctvRT = new THREE.WebGLRenderTarget(cctvW, cctvH);
  const cctvPixels = new Uint8Array(cctvW * cctvH * 4);
  const cctvCam = new THREE.PerspectiveCamera(58, cctvW / cctvH, 0.15, 95);
  let lastCctvRenderTime = 0;

  // Offscreen flip canvas for fast pixel transfer
  const tempCanvas = document.createElement('canvas');
  tempCanvas.width = cctvW;
  tempCanvas.height = cctvH;
  const tempCtx = tempCanvas.getContext('2d');
  const tempImg = tempCtx.createImageData(cctvW, cctvH);

  function renderCctvFeed(targetCanvas, camId, nightFactor, elapsed) {
    if (!targetCanvas) return;
    const camState = state.cameras.find((c) => c.id === camId);
    const camRef = house.refs.cameras[camId];
    if (!camState || !camRef) return;

    // Temporarily ensure cones & camera head don't obstruct its own lens
    const prevConeVis = [];
    Object.values(house.refs.cameras).forEach((c) => {
      prevConeVis.push(c.cone.visible);
      c.cone.visible = false;
    });
    camRef.head.visible = false;

    // Position CCTV camera right in front of the physical lens
    const look = camRef.currentLookAt || camRef.baseLookAt;
    const fwd = look.clone().sub(camRef.basePos).normalize();
    cctvCam.fov = camState.fov;
    cctvCam.updateProjectionMatrix();
    cctvCam.position.copy(camRef.basePos).addScaledVector(fwd, 0.24);
    cctvCam.lookAt(look);

    // Temporarily restore roof/walls during interior/exterior CCTV capture for maximum realism
    const prevRoofVis = house.refs.layers.roof.visible;
    const prevL2Vis = house.refs.layers.level2.visible;
    const prevL1CutVis = house.refs.layers.level1Cutaway.visible;
    const prevL2CutVis = house.refs.layers.level2Cutaway.visible;
    const prevRoofY = house.refs.layers.roof.position.y;
    const prevL2Y = house.refs.layers.level2.position.y;
    const prevL1CutY = house.refs.layers.level1Cutaway.position.y;
    const prevL2CutY = house.refs.layers.level2Cutaway.position.y;

    house.refs.layers.roof.visible = true; house.refs.layers.roof.position.y = 0;
    house.refs.layers.level2.visible = true; house.refs.layers.level2.position.y = 0;
    house.refs.layers.level1Cutaway.visible = true; house.refs.layers.level1Cutaway.position.y = 0;
    house.refs.layers.level2Cutaway.visible = true; house.refs.layers.level2Cutaway.position.y = 0;

    renderer.setRenderTarget(cctvRT);
    renderer.render(scene, cctvCam);
    renderer.readRenderTargetPixels(cctvRT, 0, 0, cctvW, cctvH, cctvPixels);
    renderer.setRenderTarget(null);

    // Restore scene layer state immediately
    house.refs.layers.roof.visible = prevRoofVis; house.refs.layers.roof.position.y = prevRoofY;
    house.refs.layers.level2.visible = prevL2Vis; house.refs.layers.level2.position.y = prevL2Y;
    house.refs.layers.level1Cutaway.visible = prevL1CutVis; house.refs.layers.level1Cutaway.position.y = prevL1CutY;
    house.refs.layers.level2Cutaway.visible = prevL2CutVis; house.refs.layers.level2Cutaway.position.y = prevL2CutY;

    camRef.head.visible = true;
    Object.values(house.refs.cameras).forEach((c, idx) => {
      c.cone.visible = prevConeVis[idx];
    });

    // Flip Y & optionally apply crisp Night Vision IR green/monochrome boost
    const useIR = camState.irForced || (camState.irAuto && nightFactor > 0.62);
    const dst = tempImg.data;
    for (let y = 0; y < cctvH; y++) {
      const srcRow = (cctvH - 1 - y) * cctvW * 4;
      const dstRow = y * cctvW * 4;
      const scanline = y % 3 === 0 ? 0.91 : 1.0;
      for (let x = 0; x < cctvW; x++) {
        const si = srcRow + x * 4;
        const di = dstRow + x * 4;
        let r = cctvPixels[si];
        let g = cctvPixels[si + 1];
        let b = cctvPixels[si + 2];
        if (useIR) {
          const lum = Math.min(255, (0.299 * r + 0.587 * g + 0.114 * b) * 1.45 + 18);
          r = lum * 0.42 * scanline;
          g = Math.min(255, lum * 1.06 * scanline);
          b = lum * 0.62 * scanline;
        } else {
          r *= scanline;
          g *= scanline;
          b *= scanline;
        }
        dst[di] = r;
        dst[di + 1] = g;
        dst[di + 2] = b;
        dst[di + 3] = 255;
      }
    }
    tempCtx.putImageData(tempImg, 0, 0);

    const ctx = targetCanvas.getContext('2d');
    if (targetCanvas.width !== cctvW || targetCanvas.height !== cctvH) {
      targetCanvas.width = cctvW;
      targetCanvas.height = cctvH;
    }
    ctx.drawImage(tempCanvas, 0, 0);

    // Subtle CCTV vignette
    const vig = ctx.createRadialGradient(cctvW / 2, cctvH / 2, cctvH * 0.35, cctvW / 2, cctvH / 2, cctvW * 0.62);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.46)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, cctvW, cctvH);

    // CCTV Corner Reticles & Live HUD Telemetry
    ctx.strokeStyle = useIR ? 'rgba(94, 240, 170, 0.55)' : 'rgba(255, 255, 255, 0.38)';
    ctx.lineWidth = 1.2;
    const m = 10, l = 12;
    ctx.beginPath();
    ctx.moveTo(m, m + l); ctx.lineTo(m, m); ctx.lineTo(m + l, m);
    ctx.moveTo(cctvW - m - l, m); ctx.lineTo(cctvW - m, m); ctx.lineTo(cctvW - m, m + l);
    ctx.moveTo(m, cctvH - m - l); ctx.lineTo(m, cctvH - m); ctx.lineTo(m + l, cctvH - m);
    ctx.moveTo(cctvW - m - l, cctvH - m); ctx.lineTo(cctvW - m, cctvH - m); ctx.lineTo(cctvW - m, cctvH - m - l);
    ctx.stroke();

    // Top-left Camera Badge + Blinking REC
    ctx.fillStyle = 'rgba(8, 12, 18, 0.68)';
    ctx.fillRect(10, 10, 152, 20);
    if (Math.sin(elapsed * 4.5) > -0.2) {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(20, 20, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 10px monospace';
    ctx.fillText(`${camState.code} · ${camState.name.toUpperCase()}`, 29, 23.5);

    // Top-right IR / Live Timestamp
    ctx.fillStyle = 'rgba(8, 12, 18, 0.68)';
    ctx.fillRect(cctvW - 104, 10, 94, 20);
    ctx.fillStyle = useIR ? '#4ade80' : '#d6a96c';
    ctx.fillText(`${useIR ? 'IR-NV' : 'HD 4K'} ${formatTime(state.timeOfDay)}`, cctvW - 97, 23.5);

    // Motion Detection AI Bounding Box
    if (camState.motionDetected) {
      const bx = 112 + Math.sin(elapsed * 1.4) * 14;
      const by = 66 + Math.cos(elapsed * 1.1) * 6;
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, 76, 58);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.85)';
      ctx.fillRect(bx, by - 14, 76, 14);
      ctx.fillStyle = '#111';
      ctx.font = '700 8.5px monospace';
      ctx.fillText('PERSON 98%', bx + 5, by - 4);
    }

    // Bottom Pan/Tilt Telemetry
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.font = '500 9px monospace';
    ctx.fillText(`PAN ${camState.pan >= 0 ? '+' : ''}${camState.pan}°  TILT ${camState.tilt >= 0 ? '+' : ''}${camState.tilt}°  1080p·LIVE`, 12, cctvH - 12);
  }

  // Project 3D Room Pins to Screen Coordinates
  const projVec = new THREE.Vector3();
  function getProjectedRoomPins() {
    const w = renderer.domElement.clientWidth;
    const h = renderer.domElement.clientHeight;
    const result = [];
    for (const room of ROOM_META) {
      if (state.floorFilter === 1 && room.floor === 2) continue;
      if (state.floorFilter === 2 && room.floor === 1 && room.id !== 'terrace') continue;

      projVec.set(room.pinPos[0], room.pinPos[1], room.pinPos[2]);
      if (room.floor === 2) projVec.y += house.refs.layers.level2.position.y;
      projVec.project(camera);

      const visible = projVec.z > -1 && projVec.z < 1;
      const x = (projVec.x * 0.5 + 0.5) * w;
      const y = (-projVec.y * 0.5 + 0.5) * h;
      result.push({ id: room.id, x, y, visible });
    }
    return result;
  }

  // Handle Resize cleanly
  function onResize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w === 0 || h === 0) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }
  window.addEventListener('resize', onResize);

  // Main Animation Loop
  let lastTime = performance.now();
  let elapsed = 0;
  let screenTick = 0;
  let fpsFrames = 0;
  let fpsTimer = 0;
  let currentFps = 60;
  let rafId = 0;

  function animate(now) {
    rafId = requestAnimationFrame(animate);
    const rawDt = (now - lastTime) / 1000;
    const dt = rawDt > 0 ? Math.min(0.05, rawDt) : 0.016;
    lastTime = now;
    elapsed += dt;

    fpsFrames++;
    fpsTimer += dt;
    if (fpsTimer >= 0.6) {
      currentFps = Math.round(fpsFrames / fpsTimer);
      fpsFrames = 0;
      fpsTimer = 0;
    }

    // Smooth camera flight interpolation (cubic ease-in-out)
    if (flight.active) {
      flight.progress = Math.min(1, flight.progress + dt / flight.duration);
      const p = flight.progress;
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      camera.position.lerpVectors(flight.startPos, flight.endPos, ease);
      controls.target.lerpVectors(flight.startTarget, flight.endTarget, ease);
      if (flight.progress >= 1) flight.active = false;
    }
    controls.update();

    // Update sky shader & sun/moon light from timeOfDay
    sky.material.uniforms.uTime.value = elapsed;
    const { nightFactor } = updateDayNightEnvironment(
      state.timeOfDay,
      sky.material,
      sunLight,
      hemiLight,
      ambientLight,
      scene,
      house.refs.waterMat
    );

    // Update dynamic TV / Monitor canvases at ~12 FPS
    screenTick += dt;
    if (screenTick > 0.085) {
      matLib.updateDynamicScreens(elapsed, state);
      screenTick = 0;
    }

    // Sync all smart-home 3D objects, lights, blinds, doors, appliances, cameras
    house.syncVisuals(state, dt, elapsed, hoveredRoomId, nightFactor);

    // Render Main 3D Scene
    renderer.render(scene, camera);

    // Throttled Live 3D CCTV Feed Render when Security tab is visible
    if (callbacks.getCctvCanvas && now - lastCctvRenderTime > 120) {
      const cctvCanvas = callbacks.getCctvCanvas();
      if (cctvCanvas && state.activeTab === 'security' && state.panelOpen) {
        renderCctvFeed(cctvCanvas, state.selectedCamera, nightFactor, elapsed);
        lastCctvRenderTime = now;
      }
    }

    // Notify UI for 3D floating pins & live ticks
    if (callbacks.onFrame) {
      callbacks.onFrame(dt, elapsed, nightFactor, currentFps);
    }
  }
  rafId = requestAnimationFrame(animate);

  return {
    scene,
    camera,
    controls,
    renderer,
    house,
    flyTo,
    getProjectedRoomPins,
    renderCctvNow: (canvas, camId) => renderCctvFeed(canvas, camId, sky.material.uniforms.uNightFactor.value, elapsed),
    getFps: () => currentFps,
    dispose: () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
    },
  };
}
