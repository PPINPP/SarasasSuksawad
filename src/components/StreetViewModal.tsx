import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  ChevronLeft,
  ChevronRight,
  Compass,
  Minus,
  Plus,
  RotateCcw,
  X,
} from 'lucide-react';

interface StreetViewModalProps {
  title: string;
  subtitle: string;
  imageUrl: string;
  isNight: boolean;
  onClose: () => void;
}

export default function StreetViewModal({
  title,
  subtitle,
  imageUrl,
  isNight,
  onClose,
}: StreetViewModalProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [headingDeg, setHeadingDeg] = useState(0);

  // Target camera angles & FOV controlled by mouse/touch/buttons
  const controlStateRef = useRef({
    targetYaw: 0,
    targetPitch: 0,
    targetFov: 48,
    currentYaw: 0,
    currentPitch: 0,
    currentFov: 48,
    maxYaw: THREE.MathUtils.degToRad(58),
    maxPitch: THREE.MathUtils.degToRad(16),
    hSpan: THREE.MathUtils.degToRad(165),
    vSpan: THREE.MathUtils.degToRad(82),
    initFov: 48,
    dragging: false,
    lastX: 0,
    lastY: 0,
  });

  const clampBounds = (container: HTMLDivElement | null) => {
    const s = controlStateRef.current;
    const w = container?.clientWidth || window.innerWidth;
    const h = container?.clientHeight || window.innerHeight;
    const aspect = w / Math.max(1, h);

    const vHalf = THREE.MathUtils.degToRad(s.targetFov) / 2;
    const hHalf = Math.atan(Math.tan(vHalf) * aspect);

    s.maxYaw = Math.max(0.05, s.hSpan / 2 - hHalf - 0.02);
    s.maxPitch = Math.max(0.02, s.vSpan / 2 - vHalf - 0.02);
    s.targetYaw = THREE.MathUtils.clamp(s.targetYaw, -s.maxYaw, s.maxYaw);
    s.targetPitch = THREE.MathUtils.clamp(s.targetPitch, -s.maxPitch, s.maxPitch);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const s = controlStateRef.current;
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowLeft') {
        s.targetYaw = THREE.MathUtils.clamp(s.targetYaw + 0.18, -s.maxYaw, s.maxYaw);
      } else if (e.key === 'ArrowRight') {
        s.targetYaw = THREE.MathUtils.clamp(s.targetYaw - 0.18, -s.maxYaw, s.maxYaw);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  useEffect(() => {
    const container = containerRef.current;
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
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0f172a);

    const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 200);
    camera.position.set(0, 0, 0);
    camera.rotation.order = 'YXZ';

    let panoMesh: THREE.Mesh | null = null;
    let panoGeo: THREE.BufferGeometry | null = null;
    let panoMat: THREE.MeshBasicMaterial | null = null;
    let panoTex: THREE.Texture | null = null;

    const recomputeBounds = () => {
      clampBounds(container);
    };

    const loader = new THREE.TextureLoader();
    loader.load(
      imageUrl,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
        tex.minFilter = THREE.LinearFilter;
        tex.magFilter = THREE.LinearFilter;
        panoTex = tex;

        const img = tex.image as HTMLImageElement | undefined;
        let imgAspect =
          img && img.width && img.height ? img.width / img.height : 2.0;

        // Detect pure-black borders left by wide mobile panorama stitching and gently crop UV inset
        if (img && img.width && img.height) {
          const sampleW = 160;
          const sampleH = Math.max(40, Math.round(sampleW / imgAspect));
          const off = document.createElement('canvas');
          off.width = sampleW;
          off.height = sampleH;
          const ctx = off.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, sampleW, sampleH);
            const px = ctx.getImageData(0, 0, sampleW, sampleH).data;
            const isBlack = (x: number, y: number) => {
              const i = (y * sampleW + x) * 4;
              return px[i] <= 8 && px[i + 1] <= 8 && px[i + 2] <= 8;
            };
            const cols = [
              Math.round(sampleW * 0.08),
              Math.round(sampleW * 0.28),
              Math.round(sampleW * 0.5),
              Math.round(sampleW * 0.72),
              Math.round(sampleW * 0.92),
            ];
            let topPad = 0;
            let bottomPad = 0;
            const maxScanY = Math.floor(sampleH * 0.14);
            for (const cx of cols) {
              let t = 0;
              while (t < maxScanY && isBlack(cx, t)) t++;
              if (t > topPad) topPad = t;

              let b = 0;
              while (b < maxScanY && isBlack(cx, sampleH - 1 - b)) b++;
              if (b > bottomPad) bottomPad = b;
            }
            const hasPanoPadding = topPad >= 3 || bottomPad >= 3;
            if (hasPanoPadding) {
              const padTopNorm = Math.min(0.11, (topPad + 2) / sampleH);
              const padBottomNorm = Math.min(0.11, (bottomPad + 2) / sampleH);
              const padSideNorm = 0.015;
              const uSpan = 1 - padSideNorm * 2;
              const vSpanNorm = 1 - padTopNorm - padBottomNorm;
              tex.repeat.set(uSpan, vSpanNorm);
              tex.offset.set(padSideNorm, padBottomNorm);
              imgAspect = (imgAspect * uSpan) / vSpanNorm;
            }
          }
        }

        // Adapt horizontal spherical arc: wide single shots ~165 deg, ultra-wide stitched panoramas up to ~235 deg
        const hDeg = THREE.MathUtils.clamp(
          imgAspect > 2.25 ? imgAspect * 68 : 165,
          165,
          235
        );
        const H_SPAN = THREE.MathUtils.degToRad(hDeg);
        const V_SPAN = THREE.MathUtils.clamp(
          H_SPAN / imgAspect,
          THREE.MathUtils.degToRad(58),
          THREE.MathUtils.degToRad(105)
        );

        controlStateRef.current.hSpan = H_SPAN;
        controlStateRef.current.vSpan = V_SPAN;

        const phiStart = Math.PI * 1.5 - H_SPAN / 2;
        const thetaStart = Math.PI / 2 - V_SPAN / 2;

        panoGeo = new THREE.SphereGeometry(
          45,
          84,
          44,
          phiStart,
          H_SPAN,
          thetaStart,
          V_SPAN
        );
        // Mirror X so u=0 is left when viewed from center looking toward -Z (FrontSide faces inward)
        panoGeo.scale(-1, 1, 1);

        panoMat = new THREE.MeshBasicMaterial({
          map: tex,
          side: THREE.FrontSide,
        });

        panoMesh = new THREE.Mesh(panoGeo, panoMat);
        scene.add(panoMesh);

        // Fit initial FOV cleanly inside the vertical span on any aspect ratio
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const aspect = w / Math.max(1, h);
        const maxSafeVFov = THREE.MathUtils.radToDeg(V_SPAN) * 0.72;
        const maxSafeHFovVFov =
          THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(H_SPAN / 2) / aspect)) * 0.78;
        const initFov = THREE.MathUtils.clamp(
          Math.min(50, maxSafeVFov, maxSafeHFovVFov),
          28,
          56
        );
        controlStateRef.current.initFov = initFov;
        controlStateRef.current.targetFov = initFov;
        controlStateRef.current.currentFov = initFov;
        controlStateRef.current.targetYaw = 0;
        controlStateRef.current.currentYaw = 0;
        controlStateRef.current.targetPitch = 0;
        controlStateRef.current.currentPitch = 0;
        camera.fov = initFov;
        camera.updateProjectionMatrix();

        recomputeBounds();
        setLoaded(true);
      },
      undefined,
      () => {
        setLoadError(true);
      }
    );

    const onPointerDown = (e: PointerEvent) => {
      const s = controlStateRef.current;
      s.dragging = true;
      s.lastX = e.clientX;
      s.lastY = e.clientY;
    };

    const onPointerMove = (e: PointerEvent) => {
      const s = controlStateRef.current;
      if (!s.dragging) return;
      const dx = e.clientX - s.lastX;
      const dy = e.clientY - s.lastY;
      s.lastX = e.clientX;
      s.lastY = e.clientY;

      const sensitivity = (s.currentFov / 50) * 0.0028;
      s.targetYaw = THREE.MathUtils.clamp(
        s.targetYaw + dx * sensitivity,
        -s.maxYaw,
        s.maxYaw
      );
      s.targetPitch = THREE.MathUtils.clamp(
        s.targetPitch + dy * sensitivity,
        -s.maxPitch,
        s.maxPitch
      );
    };

    const onPointerUp = () => {
      controlStateRef.current.dragging = false;
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const s = controlStateRef.current;
      s.targetFov = THREE.MathUtils.clamp(s.targetFov + e.deltaY * 0.03, 24, 62);
      recomputeBounds();
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      recomputeBounds();
    };

    const canvasEl = renderer.domElement;
    canvasEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    canvasEl.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('resize', onResize);

    let disposed = false;
    let frameId = 0;
    let lastHeading = 999;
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

    const tick = () => {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.1);
      const s = controlStateRef.current;

      s.currentYaw = THREE.MathUtils.damp(s.currentYaw, s.targetYaw, 8.5, delta);
      s.currentPitch = THREE.MathUtils.damp(s.currentPitch, s.targetPitch, 8.5, delta);
      s.currentFov = THREE.MathUtils.damp(s.currentFov, s.targetFov, 8.5, delta);

      if (Math.abs(camera.fov - s.currentFov) > 0.02) {
        camera.fov = s.currentFov;
        camera.updateProjectionMatrix();
      }

      camera.rotation.y = s.currentYaw;
      camera.rotation.x = s.currentPitch;

      const deg = Math.round(-THREE.MathUtils.radToDeg(s.currentYaw));
      if (deg !== lastHeading) {
        lastHeading = deg;
        setHeadingDeg(deg);
      }

      renderer.render(scene, camera);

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
      canvasEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      canvasEl.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);

      if (panoGeo) panoGeo.dispose();
      if (panoMat) panoMat.dispose();
      if (panoTex) panoTex.dispose();
      renderer.dispose();
      if (canvasEl.parentNode === container) {
        container.removeChild(canvasEl);
      }
    };
  }, [imageUrl]);

  const panBy = (deltaYaw: number) => {
    const s = controlStateRef.current;
    s.targetYaw = THREE.MathUtils.clamp(s.targetYaw + deltaYaw, -s.maxYaw, s.maxYaw);
  };

  const zoomBy = (deltaFov: number) => {
    const s = controlStateRef.current;
    s.targetFov = THREE.MathUtils.clamp(s.targetFov + deltaFov, 24, 62);
    clampBounds(containerRef.current);
  };

  const resetView = () => {
    const s = controlStateRef.current;
    s.targetYaw = 0;
    s.targetPitch = 0;
    s.targetFov = s.initFov;
    clampBounds(containerRef.current);
  };

  const hudSurface = isNight
    ? 'bg-[#1f1636]/95 text-pink-50 border-pink-400/30 shadow-xl'
    : 'bg-white/95 text-pink-950 border-pink-200 shadow-xl';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 overflow-hidden select-none">
      {/* Three.js Panoramic Canvas */}
      <div
        ref={containerRef}
        className="w-full h-full touch-none cursor-grab active:cursor-grabbing"
      />

      {/* Loading / Fallback State */}
      {!loaded && !loadError && (
        <div className="pointer-events-none fixed inset-0 flex items-center justify-center bg-slate-950/80 text-white">
          <div className="rounded-2xl bg-white/95 text-pink-950 px-6 py-4 shadow-xl border border-pink-200 text-sm font-medium">
            กำลังโหลดมุมมอง Street View · {title}...
          </div>
        </div>
      )}

      {loadError && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/90 p-6">
          <div className="max-w-sm rounded-2xl bg-white text-pink-950 p-6 text-center shadow-xl border border-pink-200 space-y-3">
            <h3 className="text-base font-semibold">ไม่สามารถโหลดภาพ Street View ได้</h3>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-pink-500 text-white text-sm font-medium hover:bg-pink-600 transition-colors"
            >
              กลับสู่แผนที่
            </button>
          </div>
        </div>
      )}

      {/* Top Street View Header */}
      <div className="pointer-events-none fixed top-4 left-4 right-4 z-10 flex items-start justify-between gap-3">
        <div className={`pointer-events-auto flex items-center gap-3 px-4 py-2.5 rounded-2xl border ${hudSurface}`}>
          <div className="w-9 h-9 rounded-xl bg-pink-500 text-white flex items-center justify-center shrink-0">
            <Compass
              className="w-5 h-5 transition-transform duration-150"
              style={{ transform: `rotate(${headingDeg}deg)` }}
            />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold truncate">Street View · {title}</div>
            <div className={`text-xs truncate ${isNight ? 'text-pink-300' : 'text-pink-600'}`}>
              {subtitle}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className={`pointer-events-auto flex items-center gap-2 px-4 py-2.5 rounded-2xl border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-pink-500 ${hudSurface} hover:bg-pink-500 hover:text-white hover:border-pink-400`}
        >
          <X className="w-4 h-4" />
          <span>กลับสู่มุมมองอาคาร 3 มิติ</span>
        </button>
      </div>

      {/* Bottom Street View Controls Bar */}
      <div className="pointer-events-none fixed bottom-5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2">
        <div className="pointer-events-auto rounded-xl bg-black/55 text-white px-3.5 py-1.5 text-xs font-medium">
          ลากเมาส์ซ้าย-ขวาเพื่อหันมองรอบ{title} · เลื่อนลูกกลิ้งเพื่อซูม
        </div>

        <div className={`pointer-events-auto flex items-center gap-1.5 p-1.5 rounded-2xl border ${hudSurface}`}>
          <button
            type="button"
            onClick={() => panBy(0.32)}
            aria-label="หันซ้าย"
            className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium hover:bg-pink-500 hover:text-white transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>หันซ้าย</span>
          </button>

          <button
            type="button"
            onClick={resetView}
            aria-label="มุมตรงกลาง"
            className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium bg-pink-500 text-white hover:bg-pink-600 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>มุมตรง</span>
          </button>

          <button
            type="button"
            onClick={() => panBy(-0.32)}
            aria-label="หันขวา"
            className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium hover:bg-pink-500 hover:text-white transition-colors"
          >
            <span>หันขวา</span>
            <ChevronRight className="w-4 h-4" />
          </button>

          <div className={`w-px h-5 mx-1 ${isNight ? 'bg-pink-400/25' : 'bg-pink-200'}`} />

          <button
            type="button"
            onClick={() => zoomBy(-7)}
            aria-label="ซูมเข้า"
            className="p-2 rounded-xl hover:bg-pink-500 hover:text-white transition-colors"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => zoomBy(7)}
            aria-label="ซูมออก"
            className="p-2 rounded-xl hover:bg-pink-500 hover:text-white transition-colors"
          >
            <Minus className="w-4 h-4" />
          </button>

          <div
            className={`px-2.5 text-xs font-mono tabular-nums ${
              isNight ? 'text-pink-200' : 'text-pink-700'
            }`}
          >
            {headingDeg > 0 ? `+${headingDeg}°` : `${headingDeg}°`}
          </div>
        </div>
      </div>
    </div>
  );
}
