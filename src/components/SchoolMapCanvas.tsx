import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CAMPUS_LOCATIONS, OVERVIEW_CAMERA, type CampusLocation } from '../data/campusData';
import { buildCampusScene } from '../scene/campusBuilder';

interface SchoolMapCanvasProps {
  selectedId: string | null;
  resetSeq: number;
  isNight: boolean;
  showLabels: boolean;
  autoRotate: boolean;
  onSelectLocation: (id: string | null) => void;
}

// Reusable math objects outside render loop (zero GC churn)
const _projVec = new THREE.Vector3();
const _daySky = new THREE.Color(0xffeef6);
const _nightSky = new THREE.Color(0x130f26);
const _daySun = new THREE.Color(0xfff5e4);
const _nightMoon = new THREE.Color(0x93c5fd);
const _dayHemiSky = new THREE.Color(0xffe4f2);
const _nightHemiSky = new THREE.Color(0x312e81);
const _dayHemiGround = new THREE.Color(0x86efac);
const _nightHemiGround = new THREE.Color(0x1e1b4b);
const _tmpColor = new THREE.Color();

export default function SchoolMapCanvas({
  selectedId,
  resetSeq,
  isNight,
  showLabels,
  autoRotate,
  onSelectLocation,
}: SchoolMapCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const labelRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [contextLost, setContextLost] = useState(false);

  // Mutable state refs so UI updates never tear down WebGL
  const stateRef = useRef({
    isNight,
    showLabels,
    autoRotate,
    selectedId,
    onSelectLocation,
  });
  stateRef.current = { isNight, showLabels, autoRotate, selectedId, onSelectLocation };

  const cameraGoalRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(...OVERVIEW_CAMERA.position),
    target: new THREE.Vector3(...OVERVIEW_CAMERA.target),
  });

  // Trigger camera transition when selectedId changes
  useEffect(() => {
    if (!selectedId) {
      cameraGoalRef.current.pos.set(...OVERVIEW_CAMERA.position);
      cameraGoalRef.current.target.set(...OVERVIEW_CAMERA.target);
      cameraGoalRef.current.active = true;
      return;
    }
    const loc = CAMPUS_LOCATIONS.find((l) => l.id === selectedId);
    if (!loc) return;
    const tx = loc.position[0];
    const ty = loc.position[1] + (loc.targetYOffset ?? 1.5);
    const tz = loc.position[2];
    cameraGoalRef.current.target.set(tx, ty, tz);
    cameraGoalRef.current.pos.set(
      tx + loc.cameraOffset[0],
      loc.cameraOffset[1],
      tz + loc.cameraOffset[2]
    );
    cameraGoalRef.current.active = true;
  }, [selectedId, resetSeq]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    const scene = new THREE.Scene();
    scene.background = _daySky.clone();
    scene.fog = new THREE.FogExp2(0xffeef6, 0.0052);

    // Studio Environment Reflection (RoomEnvironment)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.55;
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(44, width / height, 0.5, 320);
    camera.position.set(...OVERVIEW_CAMERA.position);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...OVERVIEW_CAMERA.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enableRotate = true;
    controls.enableZoom = true;
    controls.enablePan = true;
    controls.screenSpacePanning = false;
    controls.minDistance = 11;
    controls.maxDistance = 120;
    controls.minPolarAngle = 0.14;
    controls.maxPolarAngle = Math.PI / 2 - 0.05;
    controls.autoRotateSpeed = 0.65;

    controls.addEventListener('start', () => {
      // Cancel scripted fly-to immediately if user takes control
      cameraGoalRef.current.active = false;
    });

    // Warm Key + Cool Fill + Rim Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xffe4f2, 0x86efac, 1.05);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e4, 1.85);
    keyLight.position.set(-48, 66, 42);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 10;
    keyLight.shadow.camera.far = 175;
    keyLight.shadow.camera.left = -58;
    keyLight.shadow.camera.right = 58;
    keyLight.shadow.camera.top = 58;
    keyLight.shadow.camera.bottom = -58;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xfbcfe8, 0.55);
    rimLight.position.set(45, 28, -42);
    scene.add(rimLight);

    // Build Campus 3D World
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const campus = buildCampusScene(maxAniso, isSoftwareGl);
    scene.add(campus.root);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting on pointer click (distinguish click vs drag)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 6) return; // Dragged camera

      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(campus.clickableMeshes, false);
      if (hits.length > 0) {
        const hitId = hits[0].object.userData.locationId as string | undefined;
        if (hitId) {
          stateRef.current.onSelectLocation(hitId);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // Resize handling
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop + Software-WebGL pacing
    let disposed = false;
    let frameId = 0;
    let nightBlend = stateRef.current.isNight ? 1 : 0;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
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
    }

    const updateFloatingLabels = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const labelsVisible = stateRef.current.showLabels;

      for (const loc of CAMPUS_LOCATIONS) {
        const el = labelRefs.current.get(loc.id);
        if (!el) continue;

        if (!labelsVisible) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        _projVec.set(loc.position[0], loc.position[1] + loc.labelHeight, loc.position[2]);
        _projVec.project(camera);

        // Hide if behind camera
        if (_projVec.z > 1 || _projVec.z < -1) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        const sx = (_projVec.x * 0.5 + 0.5) * w;
        const sy = (-_projVec.y * 0.5 + 0.5) * h;

        if (sx < -80 || sx > w + 80 || sy < -50 || sy > h + 50) {
          el.style.opacity = '0';
          el.style.pointerEvents = 'none';
          continue;
        }

        el.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
      }
    };

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      // 1. Smooth Day <-> Night transition
      const targetNight = stateRef.current.isNight ? 1 : 0;
      if (Math.abs(nightBlend - targetNight) > 0.001) {
        nightBlend = THREE.MathUtils.damp(nightBlend, targetNight, 4.5, delta);
      } else {
        nightBlend = targetNight;
      }

      // Sky & Fog colors
      _tmpColor.copy(_daySky).lerp(_nightSky, nightBlend);
      (scene.background as THREE.Color).copy(_tmpColor);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_tmpColor);
        scene.fog.density = THREE.MathUtils.lerp(0.0046, 0.0068, nightBlend);
      }

      // Lighting intensities & temperatures
      keyLight.color.copy(_daySun).lerp(_nightMoon, nightBlend);
      keyLight.intensity = THREE.MathUtils.lerp(1.85, 0.5, nightBlend);
      hemiLight.color.copy(_dayHemiSky).lerp(_nightHemiSky, nightBlend);
      hemiLight.groundColor.copy(_dayHemiGround).lerp(_nightHemiGround, nightBlend);
      hemiLight.intensity = THREE.MathUtils.lerp(1.05, 0.42, nightBlend);
      rimLight.intensity = THREE.MathUtils.lerp(0.55, 0.35, nightBlend);
      scene.environmentIntensity = THREE.MathUtils.lerp(0.58, 0.2, nightBlend);

      // Building Windows, Street Lamps, Floodlights & PointLights at Night
      const winGlow = THREE.MathUtils.lerp(0.05, 1.55, nightBlend);
      for (let i = 0; i < campus.windowMaterials.length; i++) {
        campus.windowMaterials[i].emissiveIntensity = winGlow;
      }
      campus.lampBulbMaterial.emissiveIntensity = THREE.MathUtils.lerp(0.08, 2.4, nightBlend);
      campus.floodlightBulbMaterial.emissiveIntensity = THREE.MathUtils.lerp(0.08, 2.6, nightBlend);

      const ptPower = nightBlend * 22.0;
      for (let i = 0; i < campus.nightPointLights.length; i++) {
        campus.nightPointLights[i].intensity = ptPower;
      }

      campus.starsMaterial.opacity = Math.max(0, (nightBlend - 0.35) * 1.4);
      campus.starsPoints.rotation.y = elapsed * 0.006;

      // 2. Gentle waving Thai Flag animation + live cars & students
      if (campus.flagMesh) {
        campus.flagMesh.rotation.y = Math.sin(elapsed * 2.8) * 0.14;
        campus.flagMesh.rotation.z = Math.cos(elapsed * 2.1) * 0.03;
      }
      campus.updateTraffic(elapsed, delta, nightBlend);

      // 3. Smooth Camera Fly-To Damping
      const goal = cameraGoalRef.current;
      if (goal.active) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, goal.pos.x, 4.8, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, goal.pos.y, 4.8, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, goal.pos.z, 4.8, delta);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, goal.target.x, 5.2, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, goal.target.y, 5.2, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, goal.target.z, 5.2, delta);

        if (
          camera.position.distanceTo(goal.pos) < 0.18 &&
          controls.target.distanceTo(goal.target) < 0.12
        ) {
          goal.active = false;
        }
      }

      controls.autoRotate = !isSoftwareGl && stateRef.current.autoRotate && !goal.active;
      controls.update();

      // Keep pan target inside generous campus grounds
      controls.target.x = THREE.MathUtils.clamp(controls.target.x, -48, 48);
      controls.target.z = THREE.MathUtils.clamp(controls.target.z, -40, 40);
      controls.target.y = THREE.MathUtils.clamp(controls.target.y, 0, 14);

      renderer.render(scene, camera);
      updateFloatingLabels();

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      controls.dispose();
      envTex.dispose();
      campus.disposables.geometries.forEach((g) => g.dispose());
      campus.disposables.materials.forEach((m) => m.dispose());
      campus.disposables.textures.forEach((t) => t.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const setLabelRef = (id: string) => (el: HTMLButtonElement | null) => {
    if (el) {
      labelRefs.current.set(id, el);
    } else {
      labelRefs.current.delete(id);
    }
  };

  return (
    <div className="relative w-full h-full overflow-hidden">
      {/* Isolated WebGL mount container */}
      <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating 3D-projected Thai Building Labels */}
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden">
        {CAMPUS_LOCATIONS.map((loc: CampusLocation) => {
          const isSelected = selectedId === loc.id;
          return (
            <button
              key={loc.id}
              ref={setLabelRef(loc.id)}
              type="button"
              onClick={() => onSelectLocation(loc.id)}
              style={{ opacity: 0, left: 0, top: 0 }}
              className={`fixed pointer-events-auto group flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium shadow-md border transition-colors duration-150 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-pink-500 ${
                isSelected
                  ? 'bg-pink-600 text-white border-pink-400 scale-105 z-20'
                  : isNight
                    ? 'bg-[#251b3d]/92 text-pink-50 border-pink-400/50 hover:bg-pink-600 hover:text-white'
                    : 'bg-white/95 text-pink-950 border-pink-200 hover:bg-pink-500 hover:text-white hover:border-pink-400'
              }`}
            >
              <span
                className="w-2 h-2 rounded-xs shrink-0"
                style={{ backgroundColor: isSelected ? '#ffffff' : loc.accentHex }}
              />
              <span>{loc.shortName}</span>
            </button>
          );
        })}
      </div>

      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-pink-50 text-pink-950 p-6">
          <div className="max-w-sm rounded-2xl bg-white p-6 shadow-xl border border-pink-200 text-center">
            <h2 className="text-lg font-semibold mb-2">กำลังกู้คืนการแสดงผล 3 มิติ</h2>
            <p className="text-sm text-pink-700">
              กรุณารอสักครู่หรือรีเฟรชหน้าเว็บหากแผนที่ไม่ปรากฏ
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
