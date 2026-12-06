import * as THREE from 'three';
import { CAMPUS_LOCATIONS, type CampusLocation } from '../data/campusData';
import {
  createBasketballTexture,
  createBuildingSignTexture,
  createContactShadowTexture,
  createCrosswalkTexture,
  createFootballFieldTexture,
  createFootprintTexture,
  createFutsalTexture,
  createKindergartenHallTexture,
  createRunningTrackTexture,
  createThaiFlagTexture,
  createVolleyballTexture,
} from './textures';

export interface CampusSceneRefs {
  root: THREE.Group;
  locationGroups: Map<string, THREE.Group>;
  clickableMeshes: THREE.Object3D[];
  windowMaterials: THREE.MeshStandardMaterial[];
  lampBulbMaterial: THREE.MeshStandardMaterial;
  floodlightBulbMaterial: THREE.MeshStandardMaterial;
  nightPointLights: THREE.PointLight[];
  flagMesh: THREE.Mesh;
  starsPoints: THREE.Points;
  starsMaterial: THREE.PointsMaterial;
  updateTraffic: (elapsed: number, delta: number, nightBlend: number) => void;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

export function buildCampusScene(maxAnisotropy: number, isSoftwareGl: boolean): CampusSceneRefs {
  const root = new THREE.Group();
  const locationGroups = new Map<string, THREE.Group>();
  const clickableMeshes: THREE.Object3D[] = [];
  const windowMaterials: THREE.MeshStandardMaterial[] = [];
  const nightPointLights: THREE.PointLight[] = [];

  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    textures.push(t);
    return t;
  };

  // --- Shared Cute Pink & White Materials ---
  const matWhiteWall = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfffafb, roughness: 0.78, metalness: 0.02 })
  );
  const matCreamPlinth = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfce7f3, roughness: 0.85, metalness: 0.02 })
  );
  const matSoftPinkRoof = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.44, metalness: 0.08 })
  );
  const matRoseRoof = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.42, metalness: 0.1 })
  );
  const matDeepPinkTrim = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xdb2777, roughness: 0.48, metalness: 0.1 })
  );
  const matCrimsonDome = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.36, metalness: 0.15 })
  );
  const matCrimsonBase = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x9f1239, roughness: 0.65, metalness: 0.05 })
  );
  const matPastelPink = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.65, metalness: 0.04 })
  );
  const matRailingWhite = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4, metalness: 0.15 })
  );
  const matSkyAccent = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.48, metalness: 0.08 })
  );
  const matMetalSilver = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.28, metalness: 0.72 })
  );
  const matRoad = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9, metalness: 0.0 })
  );
  const matSidewalk = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfdf2f8, roughness: 0.85, metalness: 0.0 })
  );
  const matCampusLawn = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.95, metalness: 0.0 })
  );
  const matOuterGrass = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xa7f3d0, roughness: 0.95, metalness: 0.0 })
  );
  const matSmoothDomeRoof = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfbcfe8,
      roughness: 0.34,
      metalness: 0.12,
      side: THREE.DoubleSide,
    })
  );

  const createWindowMaterial = (baseColor = 0xbae6fd, emissiveColor = 0xfde68a) => {
    const mat = trackMat(
      new THREE.MeshStandardMaterial({
        color: baseColor,
        roughness: 0.18,
        metalness: 0.25,
        emissive: emissiveColor,
        emissiveIntensity: 0.05,
      })
    );
    windowMaterials.push(mat);
    return mat;
  };

  const matWindowMain = createWindowMaterial(0xbae6fd, 0xffd166);
  const matWindowWarm = createWindowMaterial(0xfef3c7, 0xffb703);
  const matStainedGlass = createWindowMaterial(0x7dd3fc, 0xfbbf24);

  const lampBulbMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      roughness: 0.2,
      emissive: 0xffd166,
      emissiveIntensity: 0.1,
    })
  );

  const floodlightBulbMaterial = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.2,
      emissive: 0xfef08a,
      emissiveIntensity: 0.1,
    })
  );

  const contactShadowTex = trackTex(createContactShadowTexture());
  const matContactShadow = trackMat(
    new THREE.MeshBasicMaterial({
      map: contactShadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.42,
    })
  );

  const setShadows = (obj: THREE.Object3D, cast = true, receive = true) => {
    obj.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        child.castShadow = cast;
        child.receiveShadow = receive;
      }
    });
  };

  const registerLocation = (
    id: string,
    group: THREE.Group,
    hitboxSize: [number, number, number],
    hitboxOffset = [0, 0, 0]
  ) => {
    group.userData.locationId = id;
    locationGroups.set(id, group);
    root.add(group);

    const hitGeo = trackGeo(new THREE.BoxGeometry(hitboxSize[0], hitboxSize[1], hitboxSize[2]));
    const hitMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.position.set(hitboxOffset[0], hitboxSize[1] / 2 + hitboxOffset[1], hitboxOffset[2]);
    hitMesh.userData.locationId = id;
    hitMesh.layers.set(1);
    group.add(hitMesh);
    clickableMeshes.push(hitMesh);
  };

  const addContactShadow = (parent: THREE.Group, width: number, depth: number) => {
    const plane = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(width, depth)), matContactShadow);
    plane.rotation.x = -Math.PI / 2;
    plane.position.y = 0.03;
    parent.add(plane);
  };

  // --- Shared Modern Architectural Helpers ---
  const addModernFlatRoof = (
    parent: THREE.Group,
    width: number,
    depth: number,
    topY: number,
    fasciaMat: THREE.Material,
    accentColorHex: number,
    centerOffsetX = 0,
    centerOffsetZ = 0
  ) => {
    // Sleek cantilevered flat slab overhang
    const overhang = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(width + 1.1, 0.24, depth + 1.1)),
      fasciaMat
    );
    overhang.position.set(centerOffsetX, topY + 0.12, centerOffsetZ);
    parent.add(overhang);

    // Crisp white upper parapet rim
    const parapet = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(width + 0.5, 0.34, depth + 0.5)),
      matWhiteWall
    );
    parapet.position.set(centerOffsetX, topY + 0.41, centerOffsetZ);
    parent.add(parapet);

    // Recessed roof deck with subtle accent color
    const deckMat = trackMat(new THREE.MeshStandardMaterial({ color: accentColorHex, roughness: 0.6 }));
    const deck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(width - 0.3, 0.08, depth - 0.3)),
      deckMat
    );
    deck.position.set(centerOffsetX, topY + 0.58, centerOffsetZ);
    parent.add(deck);

    // Modern architectural rooftop skylight / louver rib accents
    const ribCount = Math.max(2, Math.floor(width / 5));
    for (let i = 0; i < ribCount; i++) {
      const rx = centerOffsetX - width * 0.32 + (i * width * 0.64) / Math.max(1, ribCount - 1);
      const pod = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(1.1, 0.28, depth * 0.45)),
        matPastelPink
      );
      pod.position.set(rx, topY + 0.72, centerOffsetZ);
      parent.add(pod);
    }
  };

  const addBalconyStrip = (
    parent: THREE.Group,
    spanLen: number,
    floorY: number,
    offsetZ: number,
    floorH: number,
    hasRailing: boolean,
    colSpacing = 3.4,
    centerX = 0,
    rotateY = 0
  ) => {
    const bGroup = new THREE.Group();
    bGroup.position.set(centerX, floorY, offsetZ);
    bGroup.rotation.y = rotateY;

    // Balcony floor slab overhang
    const slab = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(spanLen, 0.16, 1.15)),
      matWhiteWall
    );
    slab.position.set(0, 0.08, 0.52);
    bGroup.add(slab);

    // Subtle pink front edge trim
    const edge = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(spanLen + 0.04, 0.12, 0.1)),
      matPastelPink
    );
    edge.position.set(0, 0.08, 1.08);
    bGroup.add(edge);

    // Slim support columns along the outer balcony line
    const colCount = Math.max(2, Math.round(spanLen / colSpacing) + 1);
    for (let i = 0; i < colCount; i++) {
      const cx = -spanLen / 2 + 0.25 + (i * (spanLen - 0.5)) / Math.max(1, colCount - 1);
      const col = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.1, 0.11, floorH, 8)),
        matWhiteWall
      );
      col.position.set(cx, floorH / 2, 0.96);
      bGroup.add(col);
    }

    if (hasRailing) {
      // Top handrail + mid-rail + vertical balusters for airy look
      const railTop = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(spanLen - 0.2, 0.08, 0.08)),
        matRailingWhite
      );
      railTop.position.set(0, 0.72, 1.02);
      bGroup.add(railTop);

      const railBand = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(spanLen - 0.2, 0.24, 0.05)),
        matPastelPink
      );
      railBand.position.set(0, 0.36, 1.02);
      bGroup.add(railBand);
    }

    parent.add(bGroup);
  };

  // =========================================================================
  // 1. EXPANSIVE GROUND, HORIZON HILLS & PERIMETER ROAD LOOP
  // =========================================================================
  const outerGround = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(360, 360)), matOuterGrass);
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.04;
  outerGround.receiveShadow = true;
  root.add(outerGround);

  // Distant low-poly hills around campus
  const hillGeo = trackGeo(new THREE.ConeGeometry(20, 10, 7));
  const hillMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x6ee7b7, roughness: 0.92, flatShading: true })
  );
  const hillCoords: [number, number, number, number][] = [
    [-95, -85, 1.4, 0.9],
    [-40, -98, 1.8, 1.1],
    [25, -98, 1.6, 1.0],
    [88, -82, 1.5, 0.85],
    [104, -20, 1.7, 1.0],
    [100, 52, 1.5, 0.95],
    [42, 98, 1.6, 0.9],
    [-38, 96, 1.4, 0.85],
    [-98, 66, 1.5, 1.0],
    [-102, -12, 1.6, 0.9],
  ];
  hillCoords.forEach(([hx, hz, sx, sy]) => {
    const hill = new THREE.Mesh(hillGeo, hillMat);
    hill.position.set(hx, (10 * sy) / 2 - 0.5, hz);
    hill.scale.set(sx, sy, sx);
    hill.rotation.y = hx * 0.1;
    hill.receiveShadow = true;
    root.add(hill);
  });

  // Campus main lawn platform (100 x 84)
  const campusBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(100, 0.2, 84)), matCampusLawn);
  campusBase.position.set(0, -0.1, 0);
  campusBase.receiveShadow = true;
  root.add(campusBase);

  // Cute pink-and-white perimeter school fence
  const addFenceSegment = (x: number, z: number, w: number, d: number) => {
    const wall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.9, d)), matWhiteWall);
    wall.position.set(x, 0.45, z);
    wall.castShadow = true;
    wall.receiveShadow = true;
    root.add(wall);

    const cap = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w + 0.12, 0.18, d + 0.12)),
      matSoftPinkRoof
    );
    cap.position.set(x, 0.95, z);
    root.add(cap);
  };
  addFenceSegment(0, -40.5, 94, 0.45);
  addFenceSegment(46.5, 0, 0.45, 81);
  addFenceSegment(0, 40.5, 94, 0.45);
  addFenceSegment(-46.5, -11.5, 0.45, 58);
  addFenceSegment(-46.5, 34.5, 0.45, 12);

  // =========================================================================
  // 1B. SMOOTH ROUNDED VEHICLE ROADS (GREY) & PEDESTRIAN WALKWAYS (LIGHT BLUE)
  // =========================================================================
  interface Waypoint {
    x: number;
    z: number;
    r?: number;
  }

  const sampleRoundedPath = (
    waypoints: Waypoint[],
    closed: boolean,
    arcSteps = 12
  ): THREE.Vector2[] => {
    const n = waypoints.length;
    const out: THREE.Vector2[] = [];
    for (let i = 0; i < n; i++) {
      const curr = waypoints[i];
      const isEndpoint = !closed && (i === 0 || i === n - 1);
      const radius = curr.r ?? 0;
      if (isEndpoint || radius <= 0.05) {
        out.push(new THREE.Vector2(curr.x, curr.z));
        continue;
      }
      const prev = waypoints[(i - 1 + n) % n];
      const next = waypoints[(i + 1) % n];
      const pCurr = new THREE.Vector2(curr.x, curr.z);
      const vIn = new THREE.Vector2(prev.x - curr.x, prev.z - curr.z);
      const vOut = new THREE.Vector2(next.x - curr.x, next.z - curr.z);
      const lenIn = vIn.length();
      const lenOut = vOut.length();
      if (lenIn < 1e-4 || lenOut < 1e-4) {
        out.push(pCurr);
        continue;
      }
      vIn.divideScalar(lenIn);
      vOut.divideScalar(lenOut);

      const dot = THREE.MathUtils.clamp(vIn.dot(vOut), -0.999, 0.999);
      const angle = Math.acos(dot);
      const halfAngle = angle / 2;
      if (Math.abs(Math.sin(halfAngle)) < 1e-3) {
        out.push(pCurr);
        continue;
      }

      const maxDist = Math.min(lenIn, lenOut) * 0.46;
      const tanDist = Math.min(radius / Math.tan(halfAngle), maxDist);
      const effR = tanDist * Math.tan(halfAngle);

      const tStart = pCurr.clone().addScaledVector(vIn, tanDist);
      const tEnd = pCurr.clone().addScaledVector(vOut, tanDist);

      const bisector = vIn.clone().add(vOut).normalize();
      const centerDist = effR / Math.sin(halfAngle);
      const center = pCurr.clone().addScaledVector(bisector, centerDist);

      const aStart = Math.atan2(tStart.y - center.y, tStart.x - center.x);
      let aEnd = Math.atan2(tEnd.y - center.y, tEnd.x - center.x);
      let diff = aEnd - aStart;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      aEnd = aStart + diff;

      for (let s = 0; s <= arcSteps; s++) {
        const a = aStart + (diff * s) / arcSteps;
        out.push(new THREE.Vector2(center.x + Math.cos(a) * effR, center.y + Math.sin(a) * effR));
      }
    }
    return out;
  };

  const getPathNormals = (pts: THREE.Vector2[], closed: boolean): THREE.Vector2[] => {
    const n = pts.length;
    const normals: THREE.Vector2[] = [];
    for (let i = 0; i < n; i++) {
      const prev = pts[(i - 1 + n) % n];
      const next = pts[(i + 1) % n];
      let tx = 0;
      let tz = 0;
      if (!closed && i === 0) {
        tx = next.x - pts[i].x;
        tz = next.y - pts[i].y;
      } else if (!closed && i === n - 1) {
        tx = pts[i].x - prev.x;
        tz = pts[i].y - prev.y;
      } else {
        const d1x = pts[i].x - prev.x;
        const d1z = pts[i].y - prev.y;
        const l1 = Math.hypot(d1x, d1z) || 1;
        const d2x = next.x - pts[i].x;
        const d2z = next.y - pts[i].y;
        const l2 = Math.hypot(d2x, d2z) || 1;
        tx = d1x / l1 + d2x / l2;
        tz = d1z / l1 + d2z / l2;
      }
      const tl = Math.hypot(tx, tz) || 1;
      normals.push(new THREE.Vector2(-tz / tl, tx / tl));
    }
    return normals;
  };

  const createRibbonGeometry = (
    pts: THREE.Vector2[],
    width: number,
    y: number,
    closed: boolean,
    lateralOffset = 0
  ): THREE.BufferGeometry => {
    const normals = getPathNormals(pts, closed);
    const n = pts.length;
    const count = closed ? n + 1 : n;
    const halfW = width / 2;

    const positions = new Float32Array(count * 2 * 3);
    const upNormals = new Float32Array(count * 2 * 3);
    const indices: number[] = [];

    for (let i = 0; i < count; i++) {
      const idx = i % n;
      const p = pts[idx];
      const nm = normals[idx];

      const lx = p.x + nm.x * (lateralOffset - halfW);
      const lz = p.y + nm.y * (lateralOffset - halfW);
      const rx = p.x + nm.x * (lateralOffset + halfW);
      const rz = p.y + nm.y * (lateralOffset + halfW);

      const vi = i * 6;
      positions[vi] = lx;
      positions[vi + 1] = y;
      positions[vi + 2] = lz;
      positions[vi + 3] = rx;
      positions[vi + 4] = y;
      positions[vi + 5] = rz;

      upNormals[vi + 1] = 1;
      upNormals[vi + 4] = 1;

      if (i < count - 1) {
        const a = i * 2;
        const b = a + 1;
        const c = a + 2;
        const d = a + 3;
        indices.push(a, b, c, b, d, c);
      }
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(upNormals, 3));
    geo.setIndex(indices);
    return trackGeo(geo);
  };

  const createPathSampler = (pts: THREE.Vector2[], closed: boolean) => {
    const segCount = closed ? pts.length : pts.length - 1;
    const cumLen: number[] = [0];
    let total = 0;
    for (let i = 0; i < segCount; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      total += a.distanceTo(b);
      cumLen.push(total);
    }
    const sample = (dist: number) => {
      let d = dist % total;
      if (d < 0) d += total;
      let lo = 0;
      let hi = segCount - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (cumLen[mid + 1] < d) lo = mid + 1;
        else hi = mid;
      }
      const segLen = Math.max(1e-5, cumLen[lo + 1] - cumLen[lo]);
      const t = (d - cumLen[lo]) / segLen;
      const a = pts[lo];
      const b = pts[(lo + 1) % pts.length];
      const x = a.x + (b.x - a.x) * t;
      const z = a.y + (b.y - a.y) * t;
      const dx = b.x - a.x;
      const dz = b.y - a.y;
      return { x, z, angle: Math.atan2(dx, dz) };
    };
    return { total, sample };
  };

  const matPedestrianBlue = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.78,
      metalness: 0.0,
      side: THREE.DoubleSide,
    })
  );
  const footprintTex = trackTex(createFootprintTexture(maxAnisotropy));
  const matFootprint = trackMat(
    new THREE.MeshStandardMaterial({
      map: footprintTex,
      transparent: true,
      depthWrite: false,
      roughness: 0.8,
      metalness: 0.0,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  const footprintLeftGeo = trackGeo(new THREE.PlaneGeometry(0.4, 0.58));
  footprintLeftGeo.rotateX(-Math.PI / 2);
  footprintLeftGeo.rotateY(Math.PI);

  const footprintRightGeo = trackGeo(new THREE.PlaneGeometry(0.4, 0.58));
  const uvAttr = footprintRightGeo.attributes.uv;
  for (let i = 0; i < uvAttr.count; i++) {
    uvAttr.setX(i, 1 - uvAttr.getX(i));
  }
  uvAttr.needsUpdate = true;
  footprintRightGeo.rotateX(-Math.PI / 2);
  footprintRightGeo.rotateY(Math.PI);
  const matPedestrianEdge = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf0f9ff,
      roughness: 0.65,
      side: THREE.DoubleSide,
    })
  );
  const matRoadLineWhite = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.7,
      side: THREE.DoubleSide,
    })
  );
  const matRoadSurface = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.88,
      metalness: 0.0,
      side: THREE.DoubleSide,
    })
  );

  const addDashedCenterline = (
    pts: THREE.Vector2[],
    closed: boolean,
    y: number,
    dashLen = 1.4,
    gapLen = 1.3,
    lineW = 0.14,
    mat: THREE.Material = matRoadLineWhite
  ) => {
    const sampler = createPathSampler(pts, closed);
    const step = dashLen + gapLen;
    const count = Math.floor(sampler.total / step);
    const dashGeo = trackGeo(new THREE.PlaneGeometry(lineW, dashLen));
    dashGeo.rotateX(-Math.PI / 2);
    const inst = new THREE.InstancedMesh(dashGeo, mat, count);
    const dObj = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const s = sampler.sample(i * step + dashLen * 0.5);
      dObj.position.set(s.x, y, s.z);
      dObj.rotation.set(0, s.angle, 0);
      dObj.updateMatrix();
      inst.setMatrixAt(i, dObj.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
    inst.computeBoundingSphere();
    root.add(inst);
  };

  const addRoundedRoad = (pts: THREE.Vector2[], width: number, closed: boolean, yBase = 0.045) => {
    const roadMesh = new THREE.Mesh(
      createRibbonGeometry(pts, width, yBase, closed),
      matRoadSurface
    );
    roadMesh.receiveShadow = true;
    root.add(roadMesh);

    // Crisp white edge lines on both sides
    const edgeOffset = width / 2 - 0.14;
    [-edgeOffset, edgeOffset].forEach((off) => {
      const edge = new THREE.Mesh(
        createRibbonGeometry(pts, 0.12, yBase + 0.005, closed, off),
        matRoadLineWhite
      );
      edge.receiveShadow = true;
      root.add(edge);
    });
  };

  const addRoundedWalkway = (
    pts: THREE.Vector2[],
    width: number,
    closed: boolean,
    yBase = 0.052
  ) => {
    const walkMesh = new THREE.Mesh(
      createRibbonGeometry(pts, width, yBase, closed),
      matPedestrianBlue
    );
    walkMesh.receiveShadow = true;
    root.add(walkMesh);

    // Cute alternating left & right little footprints along the white walkway
    const sampler = createPathSampler(pts, closed);
    const margin = closed ? 0 : 0.7;
    const usable = sampler.total - margin * 2;
    const step = 1.25;
    const count = usable >= 0.4 ? Math.floor(usable / step) + 1 : 0;
    if (count > 0) {
      const leftCount = Math.ceil(count / 2);
      const rightCount = Math.floor(count / 2);
      const leftInst = new THREE.InstancedMesh(footprintLeftGeo, matFootprint, leftCount);
      const rightInst =
        rightCount > 0 ? new THREE.InstancedMesh(footprintRightGeo, matFootprint, rightCount) : null;
      const dObj = new THREE.Object3D();
      let li = 0;
      let ri = 0;
      for (let i = 0; i < count; i++) {
        const d = margin + i * step + (usable - (count - 1) * step) * 0.5;
        const s = sampler.sample(d);
        const isRight = i % 2 === 1;
        // Looking along +Z (forward), +X is walker's left and -X is walker's right
        const side = isRight ? -0.21 : 0.21;
        const perpX = Math.cos(s.angle) * side;
        const perpZ = -Math.sin(s.angle) * side;
        dObj.position.set(s.x + perpX, yBase + 0.008, s.z + perpZ);
        dObj.rotation.set(0, s.angle + (isRight ? -0.1 : 0.1), 0);
        dObj.scale.set(1, 1, 1);
        dObj.updateMatrix();
        if (isRight && rightInst) {
          rightInst.setMatrixAt(ri++, dObj.matrix);
        } else {
          leftInst.setMatrixAt(li++, dObj.matrix);
        }
      }
      leftInst.instanceMatrix.needsUpdate = true;
      leftInst.computeBoundingSphere();
      root.add(leftInst);
      if (rightInst) {
        rightInst.instanceMatrix.needsUpdate = true;
        rightInst.computeBoundingSphere();
        root.add(rightInst);
      }
    }
  };

  const dedupePoints = (pts: THREE.Vector2[], closed: boolean): THREE.Vector2[] => {
    const out: THREE.Vector2[] = [];
    for (const p of pts) {
      if (out.length === 0 || out[out.length - 1].distanceTo(p) > 0.05) {
        out.push(p);
      }
    }
    if (closed && out.length > 2 && out[out.length - 1].distanceTo(out[0]) < 0.05) {
      out.pop();
    }
    return out;
  };

  // --- 1) GREY CAR ROAD (curves right along the Football Field oval + smooth rounded corners) ---
  const ovalCx = 10.0;
  const ovalCz = 0.44;
  const ovalRoadRx = 12.8; // East tangent at X = 22.8
  const ovalRoadRz = 13.6; // South apex at Z = 14.04 (clear of Basketball 2 at 17.0)
  const footballArcPts: THREE.Vector2[] = [];
  const arcEndAngle = THREE.MathUtils.degToRad(108);
  const ovalArcSteps = 22;
  for (let i = 0; i <= ovalArcSteps; i++) {
    const a = (arcEndAngle * i) / ovalArcSteps;
    footballArcPts.push(
      new THREE.Vector2(ovalCx + Math.cos(a) * ovalRoadRx, ovalCz + Math.sin(a) * ovalRoadRz)
    );
  }
  // Smooth C1 cubic Bezier transition from the oval curve into the straight inner road Z = 12.8
  const bendCurve = new THREE.CubicBezierCurve(
    footballArcPts[footballArcPts.length - 1].clone(),
    new THREE.Vector2(4.2, 12.8),
    new THREE.Vector2(2.5, 12.8),
    new THREE.Vector2(0.6, 12.8)
  );
  const bendPts = bendCurve.getPoints(10).slice(1);

  const westNorthEastPts = sampleRoundedPath(
    [
      { x: 0.6, z: 12.8 },
      { x: -24.8, z: 12.8, r: 3.6 },  // SW junction meeting gate curve
      { x: -24.8, z: -21.8, r: 4.2 }, // NW rounded corner
      { x: 22.8, z: -21.8, r: 4.4 },  // NE rounded corner
      { x: 22.8, z: ovalCz },         // Tangent entry into football field oval curve
    ],
    false,
    16
  );

  const carLoopPts = dedupePoints(
    [...westNorthEastPts, ...footballArcPts.slice(1), ...bendPts],
    true
  );
  addRoundedRoad(carLoopPts, 3.2, true, 0.045);
  addDashedCenterline(carLoopPts, true, 0.068, 1.35, 1.35, 0.13);

  // Curved Main Gate entrance/exit driveway merging smoothly into West Road at X = -24.8
  // Distinct Y layer (+polygonOffset on crosswalks) prevents any z-fighting flicker at the junction
  const gateRoadWaypoints: Waypoint[] = [
    { x: -50.5, z: 22.0 },
    { x: -24.8, z: 22.0, r: 6.4 },
    { x: -24.8, z: 8.4 },
  ];
  const gateRoadPts = dedupePoints(sampleRoundedPath(gateRoadWaypoints, false, 16), false);
  addRoundedRoad(gateRoadPts, 3.2, false, 0.036);
  addDashedCenterline(gateRoadPts, false, 0.042, 1.2, 1.2, 0.12);

  // Flush T-junction asphalt fill strictly inside the white outer edge lines (hides crossing border line)
  const junctionFill = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(2.76, 6.2)),
    matRoadSurface
  );
  junctionFill.rotation.x = -Math.PI / 2;
  junctionFill.position.set(-24.8, 0.056, 12.2);
  junctionFill.receiveShadow = true;
  root.add(junctionFill);

  // --- 2) CLEAN BRIGHT LIGHT-BLUE PEDESTRIAN WALKWAYS (NO road lines, concentric parallel corners!) ---
  // Offset by exact 3.6m outside grey road on West (-28.4), North (-25.4), and East (+26.4)
  // Concentric radii: NW = 4.2 + 3.6 = 7.8, NE = 4.4 + 3.6 = 8.0
  const outerWalkWaypoints: Waypoint[] = [
    { x: -28.4, z: 16.5 },          // Parallel to West road beside Playground
    { x: -28.4, z: -25.4, r: 7.8 }, // Concentric NW rounded corner (exact parallel to car road!)
    { x: 26.4, z: -25.4, r: 8.0 },  // Concentric NE rounded corner (exact parallel to car road!)
    { x: 26.4, z: 25.4, r: 4.2 },   // Continues straight past football curve to SE corner (Bldg 6)
    { x: -45.5, z: 25.4 },          // Parallel to gate driveway along Co-op, Bldg 2, Canteen 1
  ];
  const outerWalkPts = dedupePoints(sampleRoundedPath(outerWalkWaypoints, false, 18), false);
  addRoundedWalkway(outerWalkPts, 1.9, false, 0.055);

  // Central Cover Way blue pedestrian spine (X = -6.8), broken cleanly at the 2 grey road crossings
  const coverSegNorth = [new THREE.Vector2(-6.8, -25.4), new THREE.Vector2(-6.8, -23.4)];
  const coverSegMid = [new THREE.Vector2(-6.8, -20.2), new THREE.Vector2(-6.8, 11.2)];
  const coverSegSouth = [new THREE.Vector2(-6.8, 14.4), new THREE.Vector2(-6.8, 25.4)];
  addRoundedWalkway(coverSegNorth, 2.1, false, 0.055);
  addRoundedWalkway(coverSegMid, 2.2, false, 0.055);
  addRoundedWalkway(coverSegSouth, 2.1, false, 0.055);

  // --- 3) EXACTLY TWO HORIZONTAL ZEBRA CROSSWALKS (Cover Way <-> Kindergarten Hall & Cover Way <-> Bldg 2) ---
  const crosswalkTex = trackTex(createCrosswalkTexture(maxAnisotropy));
  const crosswalkMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: crosswalkTex,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  const crosswalkGeo = trackGeo(new THREE.PlaneGeometry(3.25, 2.6));
  crosswalkGeo.rotateX(-Math.PI / 2);
  crosswalkGeo.rotateY(Math.PI / 2); // Horizontal zebra stripes stepping across the crossing
  [-21.8, 12.8].forEach((cz) => {
    const cw = new THREE.Mesh(crosswalkGeo, crosswalkMat);
    cw.position.set(-6.8, 0.082, cz);
    cw.receiveShadow = true;
    root.add(cw);
  });

  // Unused edge material reference kept clean
  void matPedestrianEdge;

  // Subtle directional arrows on the grey vehicle road
  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(0.46, 0);
  arrowShape.lineTo(-0.26, -0.3);
  arrowShape.lineTo(-0.12, 0);
  arrowShape.lineTo(-0.26, 0.3);
  arrowShape.closePath();
  const arrowGeo = trackGeo(new THREE.ShapeGeometry(arrowShape));
  arrowGeo.rotateX(-Math.PI / 2);
  const arrowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xe2e8f0 }));
  const arrowPositions: [number, number, number][] = [
    [-16, -21.8, 0],
    [8, -21.8, 0],
    [22.8, -8, -Math.PI / 2],
    [-15, 12.8, Math.PI],
    [-24.8, -5, Math.PI / 2],
    [-38, 22.0, 0],
  ];
  const arrowInstanced = new THREE.InstancedMesh(arrowGeo, arrowMat, arrowPositions.length);
  const dummy = new THREE.Object3D();
  arrowPositions.forEach(([ax, az, rotY], idx) => {
    dummy.position.set(ax, 0.068, az);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    arrowInstanced.setMatrixAt(idx, dummy.matrix);
  });
  arrowInstanced.instanceMatrix.needsUpdate = true;
  arrowInstanced.computeBoundingSphere();
  root.add(arrowInstanced);

  // Subtle helper reference kept unused by old code
  void matRoad;

  // =========================================================================
  // 2. MODERN 2-STORY SCHOOL BUILDINGS WITH BALCONIES (อาคาร 3, 4, 5)
  // =========================================================================
  const buildModernTwoStoryBuilding = (
    loc: CampusLocation,
    width: number,
    depth: number,
    roofMat: THREE.Material,
    trimColorHex: number,
    facing: 'north' | 'south' | 'east' | 'west',
    signTitle: string,
    signSubtitle: string
  ) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    const floors = 2;
    const floorH = 1.85;
    const bodyH = floors * floorH;
    const corridorRecess = 1.05;
    const innerDepth = depth - corridorRecess;

    addContactShadow(group, width + 3, depth + 3);

    // Foundation plinth
    const plinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(width + 0.6, 0.38, depth + 0.6)),
      matCreamPlinth
    );
    plinth.position.y = 0.19;
    group.add(plinth);

    // Recessed classroom core (shifted toward -Z local so +Z front has open airy balconies!)
    const core = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(width, bodyH, innerDepth)),
      matWhiteWall
    );
    core.position.set(0, 0.38 + bodyH / 2, -corridorRecess / 2);
    group.add(core);

    // Side end-walls framing the open balconies cleanly
    [-width / 2 + 0.25, width / 2 - 0.25].forEach((sx) => {
      const endWall = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.48, bodyH, depth)),
        matWhiteWall
      );
      endWall.position.set(sx, 0.38 + bodyH / 2, 0);
      group.add(endWall);
    });

    // Open Corridor Walkways & Balconies on both Floor 1 & Floor 2
    addBalconyStrip(group, width - 0.4, 0.38, depth / 2 - 1.05, floorH, false, 3.5);
    addBalconyStrip(group, width - 0.4, 0.38 + floorH, depth / 2 - 1.05, floorH, true, 3.5);

    // Windows on front corridor wall & back wall
    const winCols = Math.max(4, Math.floor(width / 2.2));
    const winGeo = trackGeo(new THREE.BoxGeometry(1.15, 0.9, 0.12));
    for (let f = 0; f < floors; f++) {
      const wy = 0.38 + f * floorH + floorH * 0.56;
      for (let c = 0; c < winCols; c++) {
        const wx = -width / 2 + 1.6 + (c * (width - 3.2)) / Math.max(1, winCols - 1);
        const wFront = new THREE.Mesh(winGeo, matWindowMain);
        wFront.position.set(wx, wy, depth / 2 - corridorRecess + 0.04);
        group.add(wFront);

        const wBack = new THREE.Mesh(winGeo, matWindowMain);
        wBack.position.set(wx, wy, -depth / 2 - 0.02);
        group.add(wBack);
      }
    }

    // Modern cantilevered flat roof (no boxy triangle!)
    addModernFlatRoof(group, width, depth, 0.38 + bodyH, roofMat, trimColorHex);

    // Subtle facade signboard mounted cleanly at the balcony fascia (no road intrusion)
    const signTex = trackTex(
      createBuildingSignTexture(signTitle, signSubtitle, '#ec4899', '#ffffff', maxAnisotropy)
    );
    const signMat = trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }));
    const signBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.0, 0.78, 0.14)), signMat);
    signBoard.position.set(0, 0.38 + bodyH + 0.12, depth / 2 + 0.56);
    group.add(signBoard);

    const rotMap = { south: 0, east: Math.PI / 2, north: Math.PI, west: -Math.PI / 2 };
    group.rotation.y = rotMap[facing];

    setShadows(group, true, true);
    const boxW = facing === 'east' || facing === 'west' ? depth : width;
    const boxD = facing === 'east' || facing === 'west' ? width : depth;
    registerLocation(loc.id, group, [boxW + 1, bodyH + 1.5, boxD + 1]);
  };

  // =========================================================================
  // 3. BUILDING 2 (อาคาร 2 งานธุรการ — 4 ชั้น, ชั้น 1 ไม่ทึบ, เหมือนภาพถ่ายที่ 3)
  // =========================================================================
  const buildBuilding2 = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    group.rotation.y = Math.PI; // Faces North (-Z world) toward Flagpole!

    const totalW = 22.0;
    const wingW = 5.0;
    const centerW = 12.0;
    const wingD = 7.4;
    const centerD = 6.2;
    const floors = 4;
    const floorH = 1.7;
    const totalH = floors * floorH; // 6.8m

    addContactShadow(group, totalW + 3, wingD + 3);

    // Ground platform plinth
    const plinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(totalW + 0.8, 0.35, wingD + 0.8)),
      matCreamPlinth
    );
    plinth.position.y = 0.175;
    group.add(plinth);

    // Left & Right 4-story protruding side pavilions (matching Image 3!)
    [-totalW / 2 + wingW / 2, totalW / 2 - wingW / 2].forEach((wx) => {
      const sideWing = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(wingW, totalH, wingD)),
        matWhiteWall
      );
      sideWing.position.set(wx, 0.35 + totalH / 2, 0);
      group.add(sideWing);

      // Windows on every floor of both side wings
      for (let f = 0; f < floors; f++) {
        const wy = 0.35 + f * floorH + floorH * 0.55;
        [-1.3, 1.3].forEach((ox) => {
          const wF = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.82, 0.14)), matWindowMain);
          wF.position.set(wx + ox, wy, wingD / 2 + 0.04);
          group.add(wF);

          const wB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.82, 0.14)), matWindowMain);
          wB.position.set(wx + ox, wy, -wingD / 2 - 0.04);
          group.add(wB);
        });
      }

      // Modern flat roof on side wings
      addModernFlatRoof(group, wingW, wingD, 0.35 + totalH, matSoftPinkRoof, 0xfbbf24, wx, 0);
    });

    // Central 4-Story Wing: FLOOR 1 IS OPEN-AIR (ชั้น 1 ไม่ทึบ - ใต้ถุนโล่ง)!
    // Structural columns on Floor 1 supporting Floors 2-4
    for (let cx = -centerW / 2 + 1.0; cx <= centerW / 2 - 1.0; cx += 2.5) {
      [-centerD / 2 + 0.6, centerD / 2 - 0.3].forEach((cz) => {
        const col = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.16, 0.18, floorH, 8)),
          matWhiteWall
        );
        col.position.set(cx, 0.35 + floorH / 2, cz);
        group.add(col);
      });
    }

    // Cute pink courtyard benches inside the open 1st floor breezeway
    [-2.5, 2.5].forEach((bx) => {
      const bench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.35, 0.6)), matPastelPink);
      bench.position.set(bx, 0.52, 0);
      group.add(bench);
    });

    // Floors 2, 3, 4 recessed classroom core above the open 1st floor
    const upperH = 3 * floorH;
    const upperCore = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(centerW, upperH, centerD - 1.1)),
      matWhiteWall
    );
    upperCore.position.set(0, 0.35 + floorH + upperH / 2, -0.55);
    group.add(upperCore);

    // Open-air Balcony Corridors on Floors 2, 3, and 4 (matching Image 3!)
    for (let f = 1; f < floors; f++) {
      const fy = 0.35 + f * floorH;
      addBalconyStrip(group, centerW, fy, centerD / 2 - 1.1, floorH, true, 3.0);

      // Recessed classroom windows behind each balcony
      for (let wx = -centerW / 2 + 1.3; wx <= centerW / 2 - 1.3; wx += 2.3) {
        const wF = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.82, 0.12)), matWindowWarm);
        wF.position.set(wx, fy + floorH * 0.56, centerD / 2 - 1.08);
        group.add(wF);

        const wB = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.82, 0.12)), matWindowMain);
        wB.position.set(wx, fy + floorH * 0.56, -centerD / 2 - 0.02);
        group.add(wB);
      }
    }

    // Modern flat cantilevered roof on central wing
    addModernFlatRoof(group, centerW, centerD, 0.35 + totalH, matRoseRoof, 0xfbbf24, 0, -0.1);

    // Cute Signboard above open 1st-floor lobby fascia (kept inside building line, clear of road!)
    const signTex = trackTex(
      createBuildingSignTexture('อาคาร 2', 'งานธุรการ · 4 ชั้น', '#f59e0b', '#ffffff', maxAnisotropy)
    );
    const signMat = trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }));
    const signBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.8, 0.85, 0.14)), signMat);
    signBoard.position.set(0, 0.35 + floorH + 0.35, centerD / 2 + 0.15);
    group.add(signBoard);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [totalW + 1, totalH + 1.5, wingD + 1]);
  };

  // =========================================================================
  // 4. BUILDING 6 (อาคาร 6 — 5 ชั้น รูปตัวแอล, ชั้น 1 จุดหักมุมไม่ทึบ)
  // =========================================================================
  const buildBuilding6 = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    addContactShadow(group, 22, 20);

    const floors = 5;
    const floorH = 1.62;
    const totalH = floors * floorH; // 8.1m
    const upperH = 4 * floorH;

    // L-shape layout:
    // Corner hub at (x: +4.0, z: +4.0), South wing extends left to x: -11.5, East wing extends north to z: -7.5
    // Ground plinth
    const pS = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(19.0, 0.35, 7.2)), matCreamPlinth);
    pS.position.set(-2.0, 0.175, 4.0);
    const pE = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 0.35, 14.5)), matCreamPlinth);
    pE.position.set(4.0, 0.175, -0.2);
    group.add(pS, pE);

    // 1st Floor SOLID sections (away from the corner bend so the corner bend is OPEN!)
    // South wing 1st floor (X: -11.0 to -0.5)
    const sFloor1 = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(10.5, floorH, 5.6)),
      matWhiteWall
    );
    sFloor1.position.set(-5.75, 0.35 + floorH / 2, 4.4);
    group.add(sFloor1);

    // East wing 1st floor (Z: -7.0 to +0.5)
    const eFloor1 = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.6, floorH, 7.5)),
      matWhiteWall
    );
    eFloor1.position.set(4.4, 0.35 + floorH / 2, -3.25);
    group.add(eFloor1);

    // OPEN CORNER BEND ON FLOOR 1 (ชั้น 1 บริเวณจุดหักมุมไม่ทึบ - Open Pillared Pass-Through!)
    const cornerCols: [number, number][] = [
      [0.8, 1.2],
      [3.8, 1.2],
      [6.8, 1.2],
      [0.8, 4.0],
      [6.8, 4.0],
      [0.8, 6.8],
      [3.8, 6.8],
      [6.8, 6.8],
    ];
    cornerCols.forEach(([cx, cz]) => {
      const col = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.22, 0.24, floorH, 8)),
        matWhiteWall
      );
      col.position.set(cx, 0.35 + floorH / 2, cz);
      group.add(col);
    });

    // Upper Floors 2–5 (full L-shape spanning over the open corner!)
    const sUpper = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(18.5, upperH, 5.6)),
      matWhiteWall
    );
    sUpper.position.set(-1.75, 0.35 + floorH + upperH / 2, 4.4);
    group.add(sUpper);

    const eUpper = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.6, upperH, 14.0)),
      matWhiteWall
    );
    eUpper.position.set(4.4, 0.35 + floorH + upperH / 2, 0.0);
    group.add(eUpper);

    // Open Balconies facing Courtyard on EVERY floor (S wing faces -Z, E wing faces -X)
    for (let f = 0; f < floors; f++) {
      const fy = 0.35 + f * floorH;
      const hasRail = f > 0;
      // South arm balcony facing North (-Z)
      addBalconyStrip(group, 11.2, fy, 1.6, floorH, hasRail, 3.2, -5.4, Math.PI);
      // East arm balcony facing West (-X)
      addBalconyStrip(group, 8.2, fy, -3.2, floorH, hasRail, 3.2, 1.6, -Math.PI / 2);

      // Windows on South & East inner courtyard walls
      const wy = fy + floorH * 0.56;
      [-9.4, -7.2, -5.0, -2.8, -0.6].forEach((wx) => {
        if (f === 0 && wx > -1.0) return; // Corner open on floor 1
        const w = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 0.82, 0.12)), matWindowMain);
        w.position.set(wx, wy, 1.56);
        group.add(w);
      });
      [-6.0, -3.8, -1.6].forEach((wz) => {
        if (f === 0 && wz > 0) return;
        const w = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.82, 1.1)), matWindowMain);
        w.position.set(1.56, wy, wz);
        group.add(w);
      });
    }

    // Modern Flat Cantilevered Roofs on both L-arms
    addModernFlatRoof(group, 18.8, 7.0, 0.35 + totalH, matRoseRoof, 0xa855f7, -1.75, 4.0);
    addModernFlatRoof(group, 7.0, 14.4, 0.35 + totalH, matSoftPinkRoof, 0xa855f7, 4.0, -0.1);

    // Signboard facing courtyard
    const signTex = trackTex(
      createBuildingSignTexture('อาคาร 6', '5 ชั้น', '#9333ea', '#ffffff', maxAnisotropy)
    );
    const signMat = trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }));
    const signBoard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.0, 0.85, 0.15)), signMat);
    signBoard.position.set(-4.5, 0.35 + totalH + 0.12, 0.42);
    group.add(signBoard);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [20, totalH + 1.5, 17]);
  };

  // =========================================================================
  // 5. BUILDING 7 (อาคาร 7 — 5 ชั้น กว้างพอดีขอบ, ระเบียงทุกชั้น, โดมแดง)
  // =========================================================================
  const buildBuilding7 = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    group.rotation.y = -Math.PI / 2; // Front (+Z local) faces West (-X world) toward Football Field

    const totalW = 28.0;
    const wingD = 7.4;
    const floors = 5;
    const floorH = 1.66;
    const bodyH = floors * floorH; // 8.3m

    addContactShadow(group, totalW + 4, wingD + 5);

    // Crimson-rose base plinth
    const basePlinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(totalW + 0.8, 0.65, wingD + 0.8)),
      matCrimsonBase
    );
    basePlinth.position.y = 0.325;
    group.add(basePlinth);

    // Recessed 5-story symmetrical white wings (leaving front space for balconies!)
    const mainBody = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(totalW, bodyH, wingD - 1.1)),
      matWhiteWall
    );
    mainBody.position.set(0, 0.65 + bodyH / 2, -0.55);
    group.add(mainBody);

    // Central Protruding Grand Pavilion (5 floors)
    const centerW = 6.8;
    const centerD = wingD + 1.6;
    const centerH = bodyH + 0.65;
    const centerPavilion = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(centerW, centerH, centerD)),
      matWhiteWall
    );
    centerPavilion.position.set(0, 0.65 + centerH / 2, 0.45);
    group.add(centerPavilion);

    // Crimson/Pink Center Arch Frame + Tall Stained Glass Window
    const archFrame = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(3.1, 6.2, 0.35)),
      matCrimsonDome
    );
    archFrame.position.set(0, 4.7, centerD / 2 + 0.42);
    group.add(archFrame);

    const stainedGlassRect = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(2.25, 4.7, 0.4)),
      matStainedGlass
    );
    stainedGlassRect.position.set(0, 4.15, centerD / 2 + 0.45);
    group.add(stainedGlassRect);

    const stainedArch = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.125, 1.125, 0.4, 24, 1, false, 0, Math.PI)),
      matStainedGlass
    );
    stainedArch.rotation.z = Math.PI / 2;
    stainedArch.rotation.y = Math.PI / 2;
    stainedArch.position.set(0, 6.5, centerD / 2 + 0.45);
    group.add(stainedArch);

    // White mullions on the grand stained glass window
    const mullionV = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 5.7, 0.46)), matWhiteWall);
    mullionV.position.set(0, 4.7, centerD / 2 + 0.46);
    group.add(mullionV);
    [2.7, 3.8, 4.9, 6.0].forEach((my) => {
      const mullionH = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.3, 0.1, 0.46)), matWhiteWall);
      mullionH.position.set(0, my, centerD / 2 + 0.46);
      group.add(mullionH);
    });

    // White Drum + Iconic Ribbed Crimson-Red Dome + Cupola Spire
    const drumY = 0.65 + centerH;
    const drumBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(2.6, 2.8, 2.0, 16)),
      matWhiteWall
    );
    drumBase.position.set(0, drumY + 1.0, 0.35);
    group.add(drumBase);

    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const dw = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.95, 0.25)), matWindowWarm);
      dw.position.set(Math.sin(ang) * 2.52, drumY + 1.0, 0.35 + Math.cos(ang) * 2.52);
      dw.rotation.y = ang;
      group.add(dw);
    }

    const domeCollar = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(2.75, 2.65, 0.28, 20)),
      matCrimsonDome
    );
    domeCollar.position.set(0, drumY + 2.05, 0.35);
    group.add(domeCollar);

    const domeMesh = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(2.5, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.52)),
      matCrimsonDome
    );
    domeMesh.scale.set(1, 1.15, 1);
    domeMesh.position.set(0, drumY + 2.15, 0.35);
    group.add(domeMesh);

    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const rib = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(2.51, 0.06, 6, 24, Math.PI * 0.5)),
        matWhiteWall
      );
      rib.position.set(0, drumY + 2.15, 0.35);
      rib.rotation.y = ang;
      rib.scale.set(1, 1.15, 1);
      group.add(rib);
    }

    const cupola = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.45, 0.52, 0.8, 12)),
      matWhiteWall
    );
    cupola.position.set(0, drumY + 5.1, 0.35);
    group.add(cupola);

    const spireRoof = new THREE.Mesh(
      trackGeo(new THREE.ConeGeometry(0.55, 1.0, 14)),
      matCrimsonDome
    );
    spireRoof.position.set(0, drumY + 6.0, 0.35);
    group.add(spireRoof);

    // Wider Left & Right 5-Story Wings: Balconies on EVERY floor + Modern Roofs
    [-8.6, 8.6].forEach((wx) => {
      for (let f = 0; f < floors; f++) {
        const fy = 0.65 + f * floorH;
        addBalconyStrip(group, 9.2, fy, wingD / 2 - 1.1, floorH, f > 0, 2.8, wx, 0);
      }
      addModernFlatRoof(group, 10.2, wingD, 0.65 + bodyH, matSoftPinkRoof, 0xf43f5e, wx, -0.1);
    });

    // End Pavilion Corner Towers (5 stories + modern stepped roof caps)
    [-12.2, 12.2].forEach((tx) => {
      const tower = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(3.6, bodyH + 0.8, wingD + 0.4)),
        matWhiteWall
      );
      tower.position.set(tx, 0.65 + (bodyH + 0.8) / 2, 0.1);
      group.add(tower);

      addModernFlatRoof(group, 3.6, wingD + 0.4, 0.65 + bodyH + 0.8, matRoseRoof, 0xe11d48, tx, 0.1);
    });

    // 5-Floor Windows across Wider Wings & Towers
    const winGeo = trackGeo(new THREE.BoxGeometry(0.8, 0.9, 0.14));
    const wingXs = [-12.9, -11.5, -9.6, -8.1, -6.6, -5.1, 5.1, 6.6, 8.1, 9.6, 11.5, 12.9];
    for (let f = 0; f < floors; f++) {
      const wy = 0.65 + f * floorH + 0.9;
      wingXs.forEach((wx) => {
        const isTower = Math.abs(wx) > 10.6;
        const zFront = isTower ? wingD / 2 + 0.34 : wingD / 2 - 1.06;
        const wF = new THREE.Mesh(winGeo, matWindowMain);
        wF.position.set(wx, wy, zFront);
        group.add(wF);

        const wB = new THREE.Mesh(winGeo, matWindowMain);
        wB.position.set(wx, wy, -wingD / 2 - 0.04);
        group.add(wB);
      });

      [-2.3, 2.3].forEach((cx) => {
        const cw = new THREE.Mesh(winGeo, matWindowWarm);
        cw.position.set(cx, wy, centerD / 2 + 0.46);
        group.add(cw);
      });
    }

    // Front Entrance Stairs
    const steps = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(5.6, 0.45, 2.0)),
      matCrimsonBase
    );
    steps.position.set(0, 0.225, centerD / 2 + 1.2);
    group.add(steps);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [wingD + 4, 17.5, totalW + 2]);
  };

  // =========================================================================
  // 6. OPEN-AIR CANTEENS (โรงอาหาร 1 & โรงอาหาร 2 — Modern Curved/Flat Roof)
  // =========================================================================
  const buildCanteen = (loc: CampusLocation, title: string, facingNorth: boolean) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    if (facingNorth) group.rotation.y = Math.PI;

    const w = 15.0;
    const d = 7.4;
    addContactShadow(group, w + 2, d + 2);

    const floor = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.35, d)), matSidewalk);
    floor.position.y = 0.175;
    group.add(floor);

    const backWall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w - 0.6, 2.4, 0.8)), matWhiteWall);
    backWall.position.set(0, 1.55, -d / 2 + 0.6);
    group.add(backWall);

    const stallMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.55 }));
    const counter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w - 1.2, 0.9, 1.1)), stallMat);
    counter.position.set(0, 0.8, -d / 2 + 1.5);
    group.add(counter);

    for (let x = -w / 2 + 0.8; x <= w / 2 - 0.8; x += 3.3) {
      [-d / 2 + 0.5, d / 2 - 0.5].forEach((z) => {
        const col = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.16, 0.18, 3.0, 8)), matWhiteWall);
        col.position.set(x, 1.85, z);
        group.add(col);
      });
    }

    // Multiple neat rows of dining tables + benches (3 rows x 5 columns = 15 sets)
    [-0.5, 0.95, 2.4].forEach((tz) => {
      for (let x = -5.4; x <= 5.4; x += 2.7) {
        // Table top
        const table = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.65, 0.1, 0.65)), matPastelPink);
        table.position.set(x, 0.88, tz);
        group.add(table);

        // Two attached benches along front & back of each table
        [-0.46, 0.46].forEach((bz) => {
          const bench = new THREE.Mesh(
            trackGeo(new THREE.BoxGeometry(1.55, 0.08, 0.22)),
            matWhiteWall
          );
          bench.position.set(x, 0.56, tz + bz);
          group.add(bench);
        });

        // Support legs
        const leg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 0.52, 0.95)), matWhiteWall);
        leg.position.set(x, 0.6, tz);
        group.add(leg);
      }
    });

    [-4, 0, 4].forEach((lx) => {
      const lamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.28, 10, 10)), matWindowWarm);
      lamp.position.set(lx, 3.1, 0.8);
      group.add(lamp);
    });

    // Sleek modern cantilevered roof instead of boxy pyramid
    addModernFlatRoof(group, w, d, 3.35, matSoftPinkRoof, 0x10b981);

    const signTex = trackTex(
      createBuildingSignTexture(title, 'Canteen', '#10b981', '#ffffff', maxAnisotropy)
    );
    const signMat = trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }));
    const sign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.8, 0.85, 0.15)), signMat);
    sign.position.set(0, 3.45, d / 2 + 0.6);
    group.add(sign);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [w + 1, 5.2, d + 1]);
  };

  // =========================================================================
  // 6B. KINDERGARTEN ACTIVITY HALL (ลานกิจกรรมอนุบาล — มีหลังคาโดม, พื้นสีสันสดใส)
  // =========================================================================
  const buildKindergartenHall = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);

    const w = 14.4;
    const d = 7.6;
    addContactShadow(group, w + 2, d + 2);

    // Base plinth
    const plinth = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w + 0.4, 0.24, d + 0.4)),
      matCreamPlinth
    );
    plinth.position.y = 0.12;
    group.add(plinth);

    // Colorful epoxy play floor (blue base, rainbow track, hopscotch grid)
    const floorTex = trackTex(createKindergartenHallTexture(maxAnisotropy));
    const floorMat = trackMat(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.55 }));
    const floorMesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w - 0.1, 0.08, d - 0.1)), floorMat);
    floorMesh.position.y = 0.26;
    floorMesh.receiveShadow = true;
    group.add(floorMesh);

    // Low wooden stage on the right (east) end matching the uploaded photo
    const matWoodStage = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb45309, roughness: 0.65 })
    );
    const matWoodTop = trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd97706, roughness: 0.55 })
    );
    const stageW = 2.6;
    const stageD = 4.4;
    const stageBase = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(stageW, 0.55, stageD)),
      matWoodStage
    );
    stageBase.position.set(w / 2 - stageW / 2 - 0.3, 0.28 + 0.275, -0.4);
    group.add(stageBase);

    const stageDeck = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(stageW + 0.08, 0.08, stageD + 0.08)),
      matWoodTop
    );
    stageDeck.position.set(w / 2 - stageW / 2 - 0.3, 0.86, -0.4);
    group.add(stageDeck);

    // Wooden backdrop wall behind the stage with cute white arch ornament
    const backdrop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.28, 2.3, stageD)),
      matWoodStage
    );
    backdrop.position.set(w / 2 - 0.42, 0.88 + 1.15, -0.4);
    group.add(backdrop);

    const archDecor = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.4, 1.4, 0.12, 20, 1, false, 0, Math.PI)),
      matWhiteWall
    );
    archDecor.rotation.z = Math.PI / 2;
    archDecor.position.set(w / 2 - 0.58, 2.05, -0.4);
    group.add(archDecor);

    // Stage front steps
    const steps = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.55, 0.32, 1.3)),
      matWoodTop
    );
    steps.position.set(w / 2 - stageW - 0.52, 0.44, -0.4);
    group.add(steps);

    // Smooth curved dome roof covering the entire hall (arch spans across Z depth)
    addSmoothDomeCanopy(group, w + 0.4, d + 0.4, 3.3, false);

    // Subtle signboard facing south toward the road (without saying "โดม")
    const signTex = trackTex(
      createBuildingSignTexture('ลานกิจกรรมอนุบาล', 'Activity Hall', '#0ea5e9', '#ffffff', maxAnisotropy)
    );
    const signMat = trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }));
    const sign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 0.78, 0.14)), signMat);
    sign.position.set(0, 3.35, d / 2 + 0.32);
    group.add(sign);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [w + 0.8, 5.8, d + 0.8]);
  };

  // =========================================================================
  // 7. AUDITORIUM (หอประชุมใหญ่ ชิดอาคาร 6 และอาคาร 7) & SCHOOL CO-OP (สหกรณ์)
  // =========================================================================
  const buildAuditorium = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    group.rotation.y = -Math.PI / 2;
    const w = 13.8;
    const d = 8.8;
    addContactShadow(group, w + 2, d + 2);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.6, 0.45, d + 0.6)), matCreamPlinth);
    plinth.position.y = 0.225;
    group.add(plinth);

    const hall = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 4.8, d)), matWhiteWall);
    hall.position.y = 0.45 + 2.4;
    group.add(hall);

    // Smooth curved barrel-vault pink roof
    const vault = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(d / 2 + 0.3, d / 2 + 0.3, w + 0.6, 36, 1, false, 0, Math.PI)),
      matRoseRoof
    );
    vault.rotation.z = Math.PI / 2;
    vault.position.y = 5.25;
    vault.scale.set(0.46, 1, 1);
    group.add(vault);

    const foyer = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.2, 3.2, 0.25)), matWindowWarm);
    foyer.position.set(0, 2.05, d / 2 + 0.05);
    group.add(foyer);

    const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(7.2, 0.3, 1.5)), matDeepPinkTrim);
    canopy.position.set(0, 3.8, d / 2 + 0.7);
    group.add(canopy);

    const signTex = trackTex(
      createBuildingSignTexture('หอประชุม', 'Auditorium', '#ec4899', '#ffffff', maxAnisotropy)
    );
    const signMat = trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }));
    const sign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.6, 0.95, 0.14)), signMat);
    sign.position.set(0, 4.5, d / 2 + 0.2);
    group.add(sign);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [d + 2, 7.8, w + 2]);
  };

  const buildCoop = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    group.rotation.y = Math.PI;
    const w = 6.8;
    const d = 6.4;
    addContactShadow(group, w + 1.5, d + 1.5);

    const plinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w + 0.4, 0.35, d + 0.4)), matCreamPlinth);
    plinth.position.y = 0.175;
    group.add(plinth);

    const shop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 3.2, d)), matWhiteWall);
    shop.position.y = 0.35 + 1.6;
    group.add(shop);

    // Modern flat canopy roof
    addModernFlatRoof(group, w, d, 3.55, matCrimsonBase, 0xfbcfe8);

    const awning = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w - 0.6, 0.22, 1.2)), matSoftPinkRoof);
    awning.position.set(0, 2.35, d / 2 + 0.5);
    awning.rotation.x = 0.2;
    group.add(awning);

    const windowShop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.4, 1.5, 0.18)), matWindowWarm);
    windowShop.position.set(0, 1.45, d / 2 + 0.05);
    group.add(windowShop);

    const signTex = trackTex(
      createBuildingSignTexture('สหกรณ์', 'School Co-op', '#be123c', '#ffffff', maxAnisotropy)
    );
    const signMat = trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.45 }));
    const sign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.8, 0.14)), signMat);
    sign.position.set(0, 3.65, d / 2 + 0.6);
    group.add(sign);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [w + 1, 5.0, d + 1]);
  };

  // =========================================================================
  // 8. SMOOTH CURVED DOME CANOPY FOR SPORTS COURTS (ExtrudeGeometry Arch)
  // =========================================================================
  const createArchRoofGeometry = (
    spanW: number,
    lengthD: number,
    archRise: number,
    thickness: number
  ) => {
    const halfW = spanW / 2;
    const R = (halfW * halfW + archRise * archRise) / (2 * archRise);
    const cy = archRise - R;
    const angRight = Math.atan2(0 - cy, halfW);
    const angLeft = Math.atan2(0 - cy, -halfW);

    const shape = new THREE.Shape();
    shape.absarc(0, cy, R + thickness, angRight, angLeft, false);
    shape.absarc(0, cy, R, angLeft, angRight, true);
    shape.closePath();

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: lengthD,
      bevelEnabled: false,
      curveSegments: 36,
    });
    geo.translate(0, 0, -lengthD / 2);
    return trackGeo(geo);
  };

  const addSmoothDomeCanopy = (
    parent: THREE.Group,
    spanW: number,
    lengthD: number,
    eaveH: number,
    archAcrossX: boolean
  ) => {
    const domeGroup = new THREE.Group();
    if (!archAcrossX) {
      domeGroup.rotation.y = Math.PI / 2;
    }
    const w = archAcrossX ? spanW : lengthD;
    const len = archAcrossX ? lengthD : spanW;

    // Support columns along both long sides
    const colCount = 3;
    for (let i = 0; i < colCount; i++) {
      const lz = -len / 2 + 0.5 + (i * (len - 1.0)) / (colCount - 1);
      [-w / 2 + 0.15, w / 2 - 0.15].forEach((lx) => {
        const col = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.11, 0.13, eaveH, 10)),
          matWhiteWall
        );
        col.position.set(lx, eaveH / 2, lz);
        domeGroup.add(col);
      });
    }

    // Solid smooth curved arch shell via ExtrudeGeometry (curveSegments: 36 -> totally smooth!)
    const archRise = Math.min(2.3, w * 0.28);
    const roofGeo = createArchRoofGeometry(w + 0.35, len + 0.4, archRise, 0.16);
    const roofMesh = new THREE.Mesh(roofGeo, matSmoothDomeRoof);
    roofMesh.position.y = eaveH;
    domeGroup.add(roofMesh);

    // Smooth curved pink steel arch ribs (front, middle, back)
    const ribGeo = createArchRoofGeometry(w + 0.45, 0.22, archRise + 0.04, 0.2);
    [-len / 2 - 0.1, 0, len / 2 + 0.1].forEach((rz) => {
      const rib = new THREE.Mesh(ribGeo, matRoseRoof);
      rib.position.set(0, eaveH, rz);
      domeGroup.add(rib);
    });

    // Side eaves tie-beams
    [-w / 2 + 0.15, w / 2 - 0.15].forEach((bx) => {
      const beam = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.18, 0.2, len + 0.2)),
        matWhiteWall
      );
      beam.position.set(bx, eaveH, 0);
      domeGroup.add(beam);
    });

    // Warm under-dome hanging lights for night illumination
    [-len * 0.25, len * 0.25].forEach((lz) => {
      const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.24, 12, 12)), lampBulbMaterial);
      bulb.position.set(0, eaveH + archRise - 0.24, lz);
      domeGroup.add(bulb);
    });

    parent.add(domeGroup);
  };

  // =========================================================================
  // 9. FOOTBALL FIELD (LARGER, NO DOME, PLAIN GREY SURROUND) & COVERED COURTS
  // =========================================================================
  const buildFootballField = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);

    // Larger grey stadium surround (NO dome roof, NO lane lines!)
    const runningTrackTex = trackTex(createRunningTrackTexture(maxAnisotropy));
    const runningTrackMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: runningTrackTex,
        roughness: 0.85,
        transparent: true,
        alphaTest: 0.2,
      })
    );
    const trackW = 21.0;
    const trackL = 28.8;

    const trackPad = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(trackW, trackL)),
      runningTrackMat
    );
    trackPad.rotation.x = -Math.PI / 2;
    trackPad.position.y = 0.05;
    trackPad.receiveShadow = true;
    group.add(trackPad);

    const pitchTex = trackTex(createFootballFieldTexture(maxAnisotropy));
    const pitchMat = trackMat(
      new THREE.MeshStandardMaterial({
        map: pitchTex,
        roughness: 0.9,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      })
    );
    const pitch = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(14.0, 21.8)), pitchMat);
    pitch.rotation.x = -Math.PI / 2;
    pitch.position.y = 0.08;
    pitch.receiveShadow = true;
    group.add(pitch);

    // 3D White Goalposts
    const addGoal = (gz: number) => {
      const gGroup = new THREE.Group();
      const postGeo = trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 1.25, 8));
      const pL = new THREE.Mesh(postGeo, matWhiteWall);
      pL.position.set(-1.6, 0.62, 0);
      const pR = new THREE.Mesh(postGeo, matWhiteWall);
      pR.position.set(1.6, 0.62, 0);
      const bar = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.09, 0.09, 3.36, 8)),
        matWhiteWall
      );
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0, 1.25, 0);
      gGroup.add(pL, pR, bar);
      gGroup.position.set(0, 0.08, gz);
      group.add(gGroup);
    };
    addGoal(-10.0);
    addGoal(10.0);

    // 4 Stadium Floodlight Towers
    const towerCorners: [number, number][] = [
      [-9.5, -12.8],
      [9.5, -12.8],
      [-9.5, 12.8],
      [9.5, 12.8],
    ];
    towerCorners.forEach(([tx, tz]) => {
      const pole = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.14, 0.2, 6.4, 8)),
        matMetalSilver
      );
      pole.position.set(tx, 3.2, tz);
      group.add(pole);

      const head = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.55, 0.35)), matWhiteWall);
      head.position.set(tx, 6.4, tz);
      head.lookAt(0, 0, 0);
      group.add(head);

      const bulb = new THREE.Mesh(
        trackGeo(new THREE.BoxGeometry(0.95, 0.38, 0.12)),
        floodlightBulbMaterial
      );
      bulb.position.set(0, 0, 0.16);
      head.add(bulb);
    });

    setShadows(group, true, true);
    registerLocation(loc.id, group, [trackW, 3.5, trackL]);
  };

  const buildVolleyballCourt = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    const w = 7.2;
    const d = 10.8;

    const tex = trackTex(createVolleyballTexture(maxAnisotropy));
    const mat = trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    const court = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.12, d)), mat);
    court.position.y = 0.06;
    court.receiveShadow = true;
    group.add(court);

    [-3.1, 3.1].forEach((px) => {
      const post = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 1.5, 8)),
        matWhiteWall
      );
      post.position.set(px, 0.8, 0);
      group.add(post);
    });
    const netMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      })
    );
    const net = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(6.2, 0.7)), netMat);
    net.position.set(0, 1.15, 0);
    group.add(net);

    // Smooth curved dome roof covering the court!
    addSmoothDomeCanopy(group, w + 0.6, d + 0.6, 3.4, true);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [w + 0.8, 5.8, d + 0.8]);
  };

  const buildFutsalCourt = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    const w = 7.2;
    const d = 10.8;

    const tex = trackTex(createFutsalTexture(maxAnisotropy));
    const mat = trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    const court = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.12, d)), mat);
    court.position.y = 0.06;
    court.receiveShadow = true;
    group.add(court);

    [-4.6, 4.6].forEach((gz) => {
      const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 0.9, 0.5)), matWhiteWall);
      frame.position.set(0, 0.52, gz);
      group.add(frame);
    });

    // Smooth curved dome roof covering the court!
    addSmoothDomeCanopy(group, w + 0.6, d + 0.6, 3.4, true);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [w + 0.8, 5.8, d + 0.8]);
  };

  const buildBasketballCourt = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    const w = 10.6;
    const d = 5.6;

    const tex = trackTex(createBasketballTexture(maxAnisotropy));
    const mat = trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82 }));
    const court = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.14, d)), mat);
    court.position.y = 0.07;
    court.receiveShadow = true;
    group.add(court);

    [-4.5, 4.5].forEach((hx) => {
      const dir = hx < 0 ? 1 : -1;
      const pole = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.09, 0.11, 2.1, 8)),
        matDeepPinkTrim
      );
      pole.position.set(hx, 1.1, 0);
      group.add(pole);

      const board = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.1, 0.85, 1.25)), matWhiteWall);
      board.position.set(hx + dir * 0.35, 1.95, 0);
      group.add(board);

      const hoop = new THREE.Mesh(
        trackGeo(new THREE.TorusGeometry(0.22, 0.04, 6, 12)),
        trackMat(new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 }))
      );
      hoop.rotation.x = Math.PI / 2;
      hoop.position.set(hx + dir * 0.62, 1.75, 0);
      group.add(hoop);
    });

    // Smooth curved dome roof covering the basketball court (arch spans across Z depth)!
    addSmoothDomeCanopy(group, w + 0.5, d + 0.6, 3.4, false);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [w + 0.8, 5.8, d + 0.8]);
  };

  const buildCoverWay = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    const len = 28.0;

    const path = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.06, len)), matPedestrianBlue);
    path.position.y = 0.05;
    path.receiveShadow = true;
    group.add(path);

    for (let z = -len / 2 + 1.5; z <= len / 2 - 1.5; z += 3.6) {
      [-1.35, 1.35].forEach((x) => {
        const col = new THREE.Mesh(
          trackGeo(new THREE.CylinderGeometry(0.11, 0.12, 2.6, 8)),
          matWhiteWall
        );
        col.position.set(x, 1.35, z);
        group.add(col);
      });
    }

    // Smooth curved pink canopy along Cover Way (ExtrudeGeometry arch)
    const roofGeo = createArchRoofGeometry(3.4, len, 0.95, 0.14);
    const roofTop = new THREE.Mesh(roofGeo, matSoftPinkRoof);
    roofTop.position.y = 2.62;
    group.add(roofTop);

    for (let z = -12; z <= 12; z += 6) {
      const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 8, 8)), lampBulbMaterial);
      bulb.position.set(0, 2.52, z);
      group.add(bulb);
    }

    setShadows(group, true, true);
    registerLocation(loc.id, group, [4.2, 4.0, len]);
  };

  const buildPlayground = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    const w = 7.4;
    const d = 9.0;

    const pad = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(w, 0.14, d)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0x6ee7b7, roughness: 0.9 }))
    );
    pad.position.y = 0.07;
    pad.receiveShadow = true;
    group.add(pad);

    const slideTower = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.4, 2.0, 1.4)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.5 }))
    );
    slideTower.position.set(-1.4, 1.1, -1.6);
    group.add(slideTower);

    const slideRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(1.1, 0.9, 16)), matRoseRoof);
    slideRoof.position.set(-1.4, 2.55, -1.6);
    group.add(slideRoof);

    const chute = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.9, 0.16, 2.4)), matSoftPinkRoof);
    chute.position.set(-1.4, 0.95, 0.0);
    chute.rotation.x = 0.55;
    group.add(chute);

    const swingFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.14, 0.14)), matSkyAccent);
    swingFrame.position.set(1.4, 2.1, 1.6);
    group.add(swingFrame);
    [-0.1, 2.9].forEach((sx) => {
      const leg = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 2.1, 6)),
        matWhiteWall
      );
      leg.position.set(sx, 1.1, 1.6);
      group.add(leg);
    });

    const f1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.45, 0.15)), matWhiteWall);
    f1.position.set(0, 0.25, -d / 2);
    const f2 = f1.clone();
    f2.position.set(0, 0.25, d / 2);
    group.add(f1, f2);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [w + 1, 3.4, d + 1]);
  };

  const buildFlagpole = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    addContactShadow(group, 7.5, 6.5);

    const step1 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(2.2, 2.45, 0.35, 16)),
      matPastelPink
    );
    step1.position.y = 0.175;
    const step2 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.6, 1.8, 0.35, 16)),
      matWhiteWall
    );
    step2.position.y = 0.525;
    group.add(step1, step2);

    const pole = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.08, 0.13, 7.2, 10)),
      matMetalSilver
    );
    pole.position.y = 4.2;
    group.add(pole);

    const finial = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(0.18, 10, 10)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.7, roughness: 0.25 }))
    );
    finial.position.y = 7.85;
    group.add(finial);

    const flagTex = trackTex(createThaiFlagTexture(maxAnisotropy));
    const flagGeo = trackGeo(new THREE.PlaneGeometry(2.1, 1.35, 8, 4));
    flagGeo.translate(1.05, 0, 0);
    const flagMat = trackMat(
      new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.65, side: THREE.DoubleSide })
    );
    const flagMesh = new THREE.Mesh(flagGeo, flagMat);
    flagMesh.position.set(0.06, 6.9, 0);
    group.add(flagMesh);

    // Cute garden gazebo tucked cleanly beside the flagpole (clear of the new road at Z = 12.8)
    const gazeboBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.15, 1.25, 0.24, 12)),
      matSidewalk
    );
    gazeboBase.position.set(0, 0.12, -2.75);
    group.add(gazeboBase);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const gp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.06, 1.9, 8)), matWhiteWall);
      gp.position.set(Math.cos(a) * 0.96, 1.05, -2.75 + Math.sin(a) * 0.96);
      group.add(gp);
    }
    const gazeboRoof = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.38, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45)),
      matSkyAccent
    );
    gazeboRoof.position.set(0, 1.8, -2.75);
    group.add(gazeboRoof);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [5.8, 8.2, 6.8]);
    return flagMesh;
  };

  const buildMainGate = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);

    // Widen gate slightly so both the grey car driveway (Z=22.0) and blue pedestrian path (Z=25.4) pass cleanly
    [-3.2, 3.8].forEach((gz) => {
      const p = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 4.1, 1.1)), matWhiteWall);
      p.position.set(0, 2.05, gz);
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 0.35, 1.3)), matRoseRoof);
      cap.position.set(0, 4.25, gz);
      group.add(p, cap);
    });

    const archBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.0, 1.1, 8.2)), matSoftPinkRoof);
    archBeam.position.set(0, 4.18, 0.3);
    group.add(archBeam);

    const signTex = trackTex(
      createBuildingSignTexture(
        'โรงเรียนสารสาสน์สุขสวัสดิ์',
        'ทางเข้า - ออก',
        '#db2777',
        '#ffffff',
        maxAnisotropy
      )
    );
    const signMat = trackMat(new THREE.MeshStandardMaterial({ map: signTex, roughness: 0.4 }));
    const sign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.95, 5.4)), signMat);
    sign.position.set(0, 4.18, 0.3);
    group.add(sign);

    const booth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 2.2, 2.0)), matWhiteWall);
    booth.position.set(2.5, 1.1, -4.6);
    const boothRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.3, 2.4)), matRoseRoof);
    boothRoof.position.set(2.5, 2.35, -4.6);
    group.add(booth, boothRoof);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [5.5, 5.2, 9.6]);
  };

  // =========================================================================
  // 10. INSTANTIATE ALL CAMPUS BUILDINGS & COURTS
  // =========================================================================
  let flagMesh!: THREE.Mesh;

  for (const loc of CAMPUS_LOCATIONS) {
    switch (loc.id) {
      case 'building-7':
        buildBuilding7(loc);
        break;
      case 'building-2':
        buildBuilding2(loc);
        break;
      case 'building-3':
        buildModernTwoStoryBuilding(loc, 20, 7.2, matRoseRoof, 0xfb923c, 'east', 'อาคาร 3', '2 ชั้น');
        break;
      case 'building-4':
        buildModernTwoStoryBuilding(loc, 19.5, 7.2, matSoftPinkRoof, 0xfdba74, 'south', 'อาคาร 4', '2 ชั้น');
        break;
      case 'building-5':
        buildModernTwoStoryBuilding(loc, 19.5, 7.2, matRoseRoof, 0x38bdf8, 'south', 'อาคาร 5', '2 ชั้น');
        break;
      case 'building-6':
        buildBuilding6(loc);
        break;
      case 'canteen-1':
        buildCanteen(loc, 'โรงอาหาร 1', true);
        break;
      case 'canteen-2':
        buildCanteen(loc, 'โรงอาหาร 2', false);
        break;
      case 'kindergarten-hall':
        buildKindergartenHall(loc);
        break;
      case 'auditorium':
        buildAuditorium(loc);
        break;
      case 'coop':
        buildCoop(loc);
        break;
      case 'football-field':
        buildFootballField(loc);
        break;
      case 'cover-way':
        buildCoverWay(loc);
        break;
      case 'volleyball-court':
        buildVolleyballCourt(loc);
        break;
      case 'futsal-court':
        buildFutsalCourt(loc);
        break;
      case 'basketball-1':
      case 'basketball-2':
        buildBasketballCourt(loc);
        break;
      case 'playground':
        buildPlayground(loc);
        break;
      case 'flagpole':
        flagMesh = buildFlagpole(loc);
        break;
      case 'gate':
        buildMainGate(loc);
        break;
    }
  }

  // =========================================================================
  // 11. LOW-POLY TREES (STRICTLY CLEAR OF ROADS, COURTS & WIDER FOOTBALL FIELD)
  // =========================================================================
  const treeCoords: [number, number, boolean][] = [];
  // Left & Right tree rows flanking Cover Way (X = -10.3 & -3.2, clear of both roads)
  for (let z = -17.5; z <= 8.5; z += 3.3) {
    treeCoords.push([-10.3, z, Math.abs(z) % 6 < 2]);
    treeCoords.push([-3.2, z, Math.abs(z + 3) % 6 < 2]);
  }
  // Tree row west of Futsal & Multipurpose domes (X = -21.4, clear of West Road at -23.2!)
  for (let z = -16.0; z <= 8.0; z += 3.6) {
    treeCoords.push([-21.4, z, z > 0]);
  }
  // Corner trees in grass pockets beside Flagpole (clear of new road Z=12.8 & blue walk Z=25.4)
  [
    [3.2, 18.6],
    [3.2, 22.4],
    [-4.8, 22.4],
    [19.4, -17.6],
    [19.2, 7.6],
  ].forEach(([tx, tz], idx) => {
    treeCoords.push([tx, tz, idx % 2 === 0]);
  });
  // Decorative outer perimeter trees (outside fence at Z = ±43)
  for (let i = -40; i <= 40; i += 8) {
    treeCoords.push([i, -43.0, i % 16 === 0]);
    treeCoords.push([i, 43.0, i % 16 !== 0]);
  }

  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.26, 1.2, 6));
  trunkGeo.translate(0, 0.6, 0);
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 }));

  const canopyGeo = trackGeo(new THREE.DodecahedronGeometry(0.95, 0));
  canopyGeo.translate(0, 1.9, 0);
  const canopyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85, flatShading: true })
  );

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, treeCoords.length);
  trunkInst.castShadow = true;
  canopyInst.castShadow = true;
  canopyInst.receiveShadow = true;

  const cColor = new THREE.Color();
  treeCoords.forEach(([tx, tz, isPink], i) => {
    const s = 0.85 + ((i * 37) % 30) / 100;
    dummy.position.set(tx, 0, tz);
    dummy.rotation.set(0, (i * 1.1) % (Math.PI * 2), 0);
    dummy.scale.set(s, s * (0.9 + ((i * 13) % 20) / 100), s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);
    canopyInst.setMatrixAt(i, dummy.matrix);

    if (isPink) {
      cColor.setHex(i % 2 === 0 ? 0xf9a8d4 : 0xf472b6);
    } else {
      cColor.setHex(i % 2 === 0 ? 0x4ade80 : 0x22c55e);
    }
    canopyInst.setColorAt(i, cColor);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  canopyInst.computeBoundingSphere();
  root.add(trunkInst, canopyInst);

  // =========================================================================
  // 12. STREET LAMPS (STRICTLY ON GRASS/CURB STRIPS CLEAR OF ROADS & WALKWAYS)
  // =========================================================================
  const lampCoords: [number, number, number][] = [
    [-18, -23.9, Math.PI],
    [-1, -23.9, Math.PI],
    [11, -23.9, Math.PI],
    [24.9, -12, Math.PI / 2],
    [24.9, 0, Math.PI / 2],
    [24.9, 12, Math.PI / 2],
    [18, 24.0, 0],
    [4, 24.0, 0],
    [-11, 24.0, 0],
    [-16, 15.2, 0],
    [-1, 15.2, 0],
    [-26.9, 6, -Math.PI / 2],
    [-26.9, -6, -Math.PI / 2],
    [-26.9, -16, -Math.PI / 2],
    [-36, 24.0, 0],
  ];

  const poleGeo = trackGeo(new THREE.CylinderGeometry(0.06, 0.09, 2.8, 6));
  const armGeo = trackGeo(new THREE.BoxGeometry(0.1, 0.08, 0.65));
  const bulbGeo = trackGeo(new THREE.SphereGeometry(0.2, 8, 8));

  lampCoords.forEach(([lx, lz, rotY]) => {
    const lGroup = new THREE.Group();
    lGroup.position.set(lx, 0, lz);
    lGroup.rotation.y = rotY;

    const p = new THREE.Mesh(poleGeo, matWhiteWall);
    p.position.y = 1.4;
    p.castShadow = !isSoftwareGl;
    const arm = new THREE.Mesh(armGeo, matSoftPinkRoof);
    arm.position.set(0, 2.75, -0.25);
    const bulb = new THREE.Mesh(bulbGeo, lampBulbMaterial);
    bulb.position.set(0, 2.6, -0.52);

    lGroup.add(p, arm, bulb);
    root.add(lGroup);
  });

  // 8 Strategic Warm PointLights for Night Mode
  const lightPositions: [number, number, number, number][] = [
    [-24, 5.0, -22, 32],
    [10, 5.0, -22, 32],
    [28, 6.5, -6, 36],
    [28, 5.0, 20, 32],
    [-3, 5.0, 22, 34],
    [-28, 5.0, 20, 32],
    [-24, 5.0, -6, 32],
    [9.5, 8.5, -3.5, 36],
  ];
  lightPositions.forEach(([x, y, z, dist]) => {
    const pt = new THREE.PointLight(0xffcf70, 0, dist, 1.4);
    pt.position.set(x, y, z);
    root.add(pt);
    nightPointLights.push(pt);
  });

  // =========================================================================
  // 13. NIGHT STARFIELD
  // =========================================================================
  const starCount = 420;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.42;
    const r = 145;
    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.cos(phi) + 12;
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = trackGeo(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starsMaterial = trackMat(
    new THREE.PointsMaterial({
      color: 0xfff1f2,
      size: 1.15,
      transparent: true,
      opacity: 0,
      sizeAttenuation: true,
    })
  );
  const starsPoints = new THREE.Points(starGeo, starsMaterial);
  root.add(starsPoints);

  // =========================================================================
  // 14. SIMULATED LOW-POLY CARS & WALKING SCHOOL STUDENTS
  // =========================================================================
  const carHeadlightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfffbeb,
      emissive: 0xfef08a,
      emissiveIntensity: 0.25,
      roughness: 0.2,
    })
  );
  const carTaillightMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfca5a5,
      emissive: 0xef4444,
      emissiveIntensity: 0.35,
      roughness: 0.25,
    })
  );
  const carGlassMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.2, metalness: 0.3 })
  );
  const wheelMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.85 })
  );
  const wheelGeo = trackGeo(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 10));
  wheelGeo.rotateZ(Math.PI / 2);

  const createLowPolyCar = (bodyColorHex: number, isVan = false) => {
    const car = new THREE.Group();
    const bodyMat = trackMat(
      new THREE.MeshStandardMaterial({ color: bodyColorHex, roughness: 0.38, metalness: 0.12 })
    );
    const bodyL = isVan ? 2.55 : 2.15;
    const bodyW = isVan ? 1.12 : 1.05;
    const bodyH = isVan ? 0.56 : 0.44;

    const chassis = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bodyW, bodyH, bodyL)), bodyMat);
    chassis.position.y = 0.24 + bodyH / 2;
    chassis.castShadow = !isSoftwareGl;
    car.add(chassis);

    const cabinL = isVan ? 1.95 : 1.15;
    const cabinH = isVan ? 0.52 : 0.38;
    const cabinZ = isVan ? -0.06 : -0.08;
    const cabin = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(bodyW * 0.88, cabinH, cabinL)),
      isVan ? matWhiteWall : bodyMat
    );
    cabin.position.set(0, 0.24 + bodyH + cabinH / 2 - 0.02, cabinZ);
    cabin.castShadow = !isSoftwareGl;
    car.add(cabin);

    const glass = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(bodyW * 0.91, cabinH * 0.62, cabinL * 0.84)),
      carGlassMat
    );
    glass.position.set(0, 0.24 + bodyH + cabinH * 0.48, cabinZ);
    car.add(glass);

    const wz = bodyL * 0.32;
    const wx = bodyW * 0.48;
    [
      [-wx, wz],
      [wx, wz],
      [-wx, -wz],
      [wx, -wz],
    ].forEach(([x, z]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(x, 0.24, z);
      car.add(w);
    });

    [-bodyW * 0.3, bodyW * 0.3].forEach((lx) => {
      const hl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.12, 0.08)), carHeadlightMat);
      hl.position.set(lx, 0.46, bodyL / 2 + 0.02);
      car.add(hl);

      const tl = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.12, 0.08)), carTaillightMat);
      tl.position.set(lx, 0.46, -bodyL / 2 - 0.02);
      car.add(tl);
    });

    root.add(car);
    return car;
  };

  // CONTINUOUS CLOSED-LOOP CAR TRAFFIC (no spawn/despawn points, no flickering, no gate deadlock!)
  const carLoopSampler = createPathSampler(carLoopPts, true);
  const carLoopLen = carLoopSampler.total;

  interface SimCar {
    mesh: THREE.Group;
    dist: number;
    speed: number;
    maxSpeed: number;
    x: number;
    z: number;
    angle: number;
  }

  // 4 cars evenly spaced around the closed rounded campus road loop
  const carPalette: { hex: number; isVan: boolean; fraction: number; maxSpeed: number }[] = [
    { hex: 0xf472b6, isVan: false, fraction: 0.0, maxSpeed: 5.2 },
    { hex: 0xfbbf24, isVan: true, fraction: 0.25, maxSpeed: 5.0 },
    { hex: 0xffffff, isVan: false, fraction: 0.5, maxSpeed: 5.2 },
    { hex: 0x38bdf8, isVan: false, fraction: 0.75, maxSpeed: 5.1 },
  ];

  const simCars: SimCar[] = carPalette.map((cfg) => {
    const mesh = createLowPolyCar(cfg.hex, cfg.isVan);
    const dist = cfg.fraction * carLoopLen;
    const p = carLoopSampler.sample(dist);
    mesh.position.set(p.x, 0.055, p.z);
    mesh.rotation.y = p.angle;
    mesh.visible = true;
    return {
      mesh,
      dist,
      speed: cfg.maxSpeed,
      maxSpeed: cfg.maxSpeed,
      x: p.x,
      z: p.z,
      angle: p.angle,
    };
  });

  // Cute Low-Poly Thai School Students (small, clean count = 9 students)
  const skinMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xfde2c8, roughness: 0.75 }));
  const hairMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.85 }));
  const shirtMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75 }));
  const headGeo = trackGeo(new THREE.SphereGeometry(0.19, 10, 10));
  const hairGeo = trackGeo(new THREE.SphereGeometry(0.2, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.58));
  const torsoGeo = trackGeo(new THREE.BoxGeometry(0.32, 0.36, 0.2));
  const legGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 0.34, 6));
  const packGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.26, 0.12));

  interface SimStudent {
    group: THREE.Group;
    leftLeg: THREE.Mesh;
    rightLeg: THREE.Mesh;
    sampler: { total: number; sample: (d: number) => { x: number; z: number; angle: number } };
    dist: number;
    dir: 1 | -1;
    turnTimer: number;   // > 0 while smoothly rotating 180 deg in place at an endpoint
    turnDuration: number;
    maxSpeed: number;
    curSpeed: number;
    laneShift: number;
    phase: number;
    isCoverWay: boolean;
    x: number;
    z: number;
    stridePos: number;
  }

  const createStudent = (bottomHex: number, packHex: number, isSkirt: boolean) => {
    const g = new THREE.Group();
    const bottomMat = trackMat(new THREE.MeshStandardMaterial({ color: bottomHex, roughness: 0.75 }));
    const packMat = trackMat(new THREE.MeshStandardMaterial({ color: packHex, roughness: 0.6 }));

    const leftLeg = new THREE.Mesh(legGeo, skinMat);
    leftLeg.position.set(-0.08, 0.17, 0);
    const rightLeg = new THREE.Mesh(legGeo, skinMat);
    rightLeg.position.set(0.08, 0.17, 0);
    g.add(leftLeg, rightLeg);

    if (isSkirt) {
      const skirt = new THREE.Mesh(
        trackGeo(new THREE.CylinderGeometry(0.15, 0.23, 0.24, 8)),
        bottomMat
      );
      skirt.position.y = 0.42;
      g.add(skirt);
    } else {
      const shorts = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.22, 0.21)), bottomMat);
      shorts.position.y = 0.42;
      g.add(shorts);
    }

    const torso = new THREE.Mesh(torsoGeo, shirtMat);
    torso.position.y = 0.68;
    g.add(torso);

    const pack = new THREE.Mesh(packGeo, packMat);
    pack.position.set(0, 0.69, -0.15);
    g.add(pack);

    const head = new THREE.Mesh(headGeo, skinMat);
    head.position.y = 1.04;
    g.add(head);

    const hair = new THREE.Mesh(hairGeo, hairMat);
    hair.position.y = 1.07;
    hair.rotation.x = -0.18;
    g.add(hair);

    root.add(g);
    return { group: g, leftLeg, rightLeg };
  };

  // Student walk paths strictly on the light-blue walkways & the 2 zebra crosswalks!
  const outerWalkSampler = createPathSampler(outerWalkPts, false);
  const coverFullPts = [new THREE.Vector2(-6.8, -25.2), new THREE.Vector2(-6.8, 25.2)];
  const coverWalkSampler = createPathSampler(coverFullPts, false);

  const studentConfigs: {
    sampler: typeof outerWalkSampler;
    isCoverWay: boolean;
    speed: number;
    initDist: number;
    dir: 1 | -1;
    laneShift: number;
    bottomHex: number;
    packHex: number;
    isSkirt: boolean;
  }[] = [
    // 3 students along Cover Way on distinct parallel lanes (never overlap each other!)
    { sampler: coverWalkSampler, isCoverWay: true, speed: 1.75, initDist: 9, dir: 1, laneShift: -0.52, bottomHex: 0x1e3a8a, packHex: 0xf472b6, isSkirt: true },
    { sampler: coverWalkSampler, isCoverWay: true, speed: 1.65, initDist: 25, dir: -1, laneShift: 0.52, bottomHex: 0x1e3a8a, packHex: 0x38bdf8, isSkirt: false },
    { sampler: coverWalkSampler, isCoverWay: true, speed: 1.85, initDist: 44, dir: -1, laneShift: 0.0, bottomHex: 0xdb2777, packHex: 0xfbbf24, isSkirt: true },
    // 6 students strolling strictly along the outer light-blue pedestrian walkways
    { sampler: outerWalkSampler, isCoverWay: false, speed: 1.7, initDist: 14, dir: 1, laneShift: 0.32, bottomHex: 0x1e3a8a, packHex: 0xec4899, isSkirt: true },
    { sampler: outerWalkSampler, isCoverWay: false, speed: 1.6, initDist: 52, dir: -1, laneShift: -0.32, bottomHex: 0x1f2937, packHex: 0x22c55e, isSkirt: false },
    { sampler: outerWalkSampler, isCoverWay: false, speed: 1.8, initDist: 92, dir: 1, laneShift: 0.28, bottomHex: 0x1e3a8a, packHex: 0xa855f7, isSkirt: true },
    { sampler: outerWalkSampler, isCoverWay: false, speed: 1.68, initDist: 130, dir: -1, laneShift: -0.28, bottomHex: 0x1e3a8a, packHex: 0xf97316, isSkirt: false },
    { sampler: outerWalkSampler, isCoverWay: false, speed: 1.76, initDist: 168, dir: 1, laneShift: 0.3, bottomHex: 0xdb2777, packHex: 0x0ea5e9, isSkirt: true },
    { sampler: outerWalkSampler, isCoverWay: false, speed: 1.62, initDist: 198, dir: -1, laneShift: -0.3, bottomHex: 0x1e3a8a, packHex: 0xf43f5e, isSkirt: false },
  ];

  const simStudents: SimStudent[] = studentConfigs.map((cfg, idx) => {
    const built = createStudent(cfg.bottomHex, cfg.packHex, cfg.isSkirt);
    const p = cfg.sampler.sample(cfg.initDist);
    const perpX = Math.cos(p.angle) * cfg.laneShift;
    const perpZ = -Math.sin(p.angle) * cfg.laneShift;
    const x = p.x + perpX;
    const z = p.z + perpZ;
    built.group.position.set(x, 0.06, z);
    built.group.rotation.y = cfg.dir === 1 ? p.angle : p.angle + Math.PI;
    return {
      ...built,
      sampler: cfg.sampler,
      dist: cfg.initDist,
      dir: cfg.dir,
      turnTimer: 0,
      turnDuration: 0.75,
      maxSpeed: cfg.speed,
      curSpeed: cfg.speed,
      laneShift: cfg.laneShift,
      phase: idx * 1.37,
      isCoverWay: cfg.isCoverWay,
      x,
      z,
      stridePos: idx * 1.1,
    };
  });

  const smoothstep01 = (t: number) => {
    const c = THREE.MathUtils.clamp(t, 0, 1);
    return c * c * (3 - 2 * c);
  };

  // Two zebra crosswalk coordinates along Cover Way (X = -6.8)
  const CROSSWALK_X = -6.8;
  const CROSSWALK_ZS = [-21.8, 12.8];

  const updateTraffic = (_elapsed: number, delta: number, nightBlend: number) => {
    const dt = Math.min(Math.max(delta, 0), 0.08);

    // Headlights & taillights glow brighter at night
    carHeadlightMat.emissiveIntensity = THREE.MathUtils.lerp(0.2, 2.8, nightBlend);
    carTaillightMat.emissiveIntensity = THREE.MathUtils.lerp(0.3, 2.0, nightBlend);

    // --- 1) Check whether any student is actually ON the asphalt of each zebra crosswalk ---
    // Kept strictly < 1.75m (disjoint from the >= 2.0m curb-waiting zone so cars & students never deadlock!)
    const crosswalkOccupied = CROSSWALK_ZS.map((cz) =>
      simStudents.some(
        (st) => st.isCoverWay && Math.abs(st.x - CROSSWALK_X) < 2.2 && Math.abs(st.z - cz) < 1.75
      )
    );

    // --- 2) Update Cars (continuous closed loop, safe spacing, yield cleanly at crosswalks!) ---
    for (let i = 0; i < simCars.length; i++) {
      const c = simCars[i];

      let targetSpeed = c.maxSpeed;
      const fwdX = Math.sin(c.angle);
      const fwdZ = Math.cos(c.angle);

      // (a) Keep generous circular following gap behind any car ahead on the loop
      for (let j = 0; j < simCars.length; j++) {
        if (i === j) continue;
        const ahead = simCars[j];
        const gap = (ahead.dist - c.dist + carLoopLen) % carLoopLen;
        if (gap > 0 && gap < 11.0) {
          if (gap < 6.0) {
            targetSpeed = 0;
          } else {
            targetSpeed = Math.min(targetSpeed, c.maxSpeed * ((gap - 6.0) / 5.0));
          }
        }
      }

      // (b) Yield right before zebra crosswalks whenever a student is crossing
      for (let k = 0; k < CROSSWALK_ZS.length; k++) {
        if (!crosswalkOccupied[k]) continue;
        const cz = CROSSWALK_ZS[k];
        if (Math.abs(c.z - cz) > 2.0) continue;
        const toCw = (CROSSWALK_X - c.x) * fwdX + (cz - c.z) * fwdZ;
        if (toCw > 2.3 && toCw < 7.8) {
          if (toCw < 3.6) {
            targetSpeed = 0;
          } else {
            targetSpeed = Math.min(targetSpeed, c.maxSpeed * ((toCw - 3.6) / 4.2));
          }
        }
      }

      // (c) Forward pedestrian safety shield (never hit any student!)
      for (let s = 0; s < simStudents.length; s++) {
        const st = simStudents[s];
        const dx = st.x - c.x;
        const dz = st.z - c.z;
        const forwardProj = dx * fwdX + dz * fwdZ;
        const sideProj = Math.abs(dx * fwdZ - dz * fwdX);
        if (forwardProj > 0.5 && forwardProj < 4.2 && sideProj < 1.55) {
          targetSpeed = 0;
          break;
        }
      }

      // Smooth acceleration / braking
      const accelRate = targetSpeed < c.speed ? 12.0 : 4.5;
      c.speed = THREE.MathUtils.damp(c.speed, targetSpeed, accelRate, dt);
      if (targetSpeed === 0 && c.speed < 0.08) c.speed = 0;

      c.dist = (c.dist + c.speed * dt) % carLoopLen;

      const p = carLoopSampler.sample(c.dist);
      c.x = p.x;
      c.z = p.z;
      c.angle = p.angle;
      c.mesh.position.set(c.x, 0.055, c.z);
      c.mesh.rotation.y = c.angle;
    }

    // --- 3) Update Students (wait politely at curb if a car is on the crosswalk; smooth in-place turn!) ---
    for (let i = 0; i < simStudents.length; i++) {
      const st = simStudents[i];
      const len = st.sampler.total;

      // Smooth in-place 180-deg turn at walkway ends (never flips lane side, never flickers!)
      if (st.turnTimer > 0) {
        st.turnTimer = Math.max(0, st.turnTimer - dt);
        const progress = 1 - st.turnTimer / st.turnDuration;
        const p = st.sampler.sample(st.dist);
        const fromAngle = st.dir === 1 ? p.angle + Math.PI : p.angle;
        const toAngle = st.dir === 1 ? p.angle : p.angle + Math.PI;
        const heading = fromAngle + (toAngle - fromAngle) * smoothstep01(progress);

        const perpX = Math.cos(p.angle) * st.laneShift;
        const perpZ = -Math.sin(p.angle) * st.laneShift;
        st.x = p.x + perpX;
        st.z = p.z + perpZ;
        st.group.position.set(st.x, 0.06, st.z);
        st.group.rotation.y = heading;
        st.leftLeg.rotation.x = THREE.MathUtils.damp(st.leftLeg.rotation.x, 0, 12, dt);
        st.rightLeg.rotation.x = THREE.MathUtils.damp(st.rightLeg.rotation.x, 0, 12, dt);
        continue;
      }

      let waitAtCurb = false;
      if (st.isCoverWay) {
        // Cover Way runs from Z = -25.2 (dir +1 goes toward +Z) to Z = +25.2
        for (let k = 0; k < CROSSWALK_ZS.length; k++) {
          const cz = CROSSWALK_ZS[k];
          const signedToCw = (cz - st.z) * st.dir;
          // Student is right at the curb edge (>= 2.0m, strictly outside crosswalkOccupied < 1.75m)
          if (signedToCw > 2.0 && signedToCw < 2.85) {
            const carNearCrosswalk = simCars.some((c) => {
              if (Math.abs(c.z - cz) > 2.1) return false;
              // Always wait if a car is physically occupying the crosswalk
              if (Math.abs(c.x - CROSSWALK_X) < 2.6) return true;
              // Only wait for a MOVING car approaching the crosswalk; if it stopped to yield, cross immediately!
              if (c.speed <= 0.6) return false;
              const toCw = (CROSSWALK_X - c.x) * Math.sin(c.angle) + (cz - c.z) * Math.cos(c.angle);
              return toCw > 0 && toCw < 6.4;
            });
            if (carNearCrosswalk) {
              waitAtCurb = true;
              break;
            }
          }
        }
      }

      const targetSpeed = waitAtCurb ? 0 : st.maxSpeed;
      st.curSpeed = THREE.MathUtils.damp(st.curSpeed, targetSpeed, 10, dt);
      if (waitAtCurb && st.curSpeed < 0.05) st.curSpeed = 0;

      st.dist += st.dir * st.curSpeed * dt;

      if (st.dist >= len) {
        st.dist = len - 0.001;
        st.dir = -1;
        st.turnTimer = st.turnDuration;
      } else if (st.dist <= 0) {
        st.dist = 0.001;
        st.dir = 1;
        st.turnTimer = st.turnDuration;
      }

      const p = st.sampler.sample(st.dist);
      // Always offset using FORWARD path normal so lane never snaps on turnaround
      const perpX = Math.cos(p.angle) * st.laneShift;
      const perpZ = -Math.sin(p.angle) * st.laneShift;
      st.x = p.x + perpX;
      st.z = p.z + perpZ;

      const heading = st.dir === 1 ? p.angle : p.angle + Math.PI;
      const walkRatio = st.maxSpeed > 0 ? st.curSpeed / st.maxSpeed : 0;
      st.stridePos += st.curSpeed * 4.8 * dt;
      const bob = Math.abs(Math.sin(st.stridePos + st.phase)) * 0.045 * walkRatio;

      st.group.position.set(st.x, 0.06 + bob, st.z);
      st.group.rotation.y = heading;
      st.leftLeg.rotation.x = Math.sin(st.stridePos + st.phase) * 0.45 * walkRatio;
      st.rightLeg.rotation.x = -Math.sin(st.stridePos + st.phase) * 0.45 * walkRatio;
    }
  };

  // Position cars & students immediately for frame 0
  updateTraffic(0, 0, 0);

  return {
    root,
    locationGroups,
    clickableMeshes,
    windowMaterials,
    lampBulbMaterial,
    floodlightBulbMaterial,
    nightPointLights,
    flagMesh,
    starsPoints,
    starsMaterial,
    updateTraffic,
    disposables: { geometries, materials, textures },
  };
}
