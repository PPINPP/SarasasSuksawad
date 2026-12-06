import * as THREE from 'three';
import { CAMPUS_LOCATIONS, type CampusLocation } from '../data/campusData';
import {
  createBasketballTexture,
  createBuildingSignTexture,
  createContactShadowTexture,
  createCrosswalkTexture,
  createFootballFieldTexture,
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

  // Perimeter Asphalt Road Loop (Zero Overlap with Courts or Buildings!)
  // Inner Courtyard = X: [-24, +24], Z: [-21, +21]
  // Road centerlines: Z = ±23.0, X = ±26.0 (width 4.0)
  const addRoadStrip = (x: number, z: number, w: number, d: number) => {
    const road = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.06, d)), matRoad);
    road.position.set(x, 0.03, z);
    road.receiveShadow = true;
    root.add(road);
  };
  addRoadStrip(0, -23.0, 56, 4.0); // North road (Z: -25..-21)
  addRoadStrip(0, 23.0, 56, 4.0); // South road (Z: +21..+25)
  addRoadStrip(-26.0, 0, 4.0, 50.0); // West road (X: -28..-24)
  addRoadStrip(26.0, 0, 4.0, 50.0); // East road (X: +24..+28)
  addRoadStrip(-37.0, 23.0, 19.0, 4.0); // Entrance driveway from Gate

  // Road directional arrows
  const arrowShape = new THREE.Shape();
  arrowShape.moveTo(0.55, 0);
  arrowShape.lineTo(-0.3, -0.35);
  arrowShape.lineTo(-0.15, 0);
  arrowShape.lineTo(-0.3, 0.35);
  arrowShape.closePath();
  const arrowGeo = trackGeo(new THREE.ShapeGeometry(arrowShape));
  arrowGeo.rotateX(-Math.PI / 2);
  const arrowMat = trackMat(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const arrowPositions: [number, number, number][] = [
    [-16, -23.0, 0],
    [-4, -23.0, 0],
    [8, -23.0, 0],
    [18, -23.0, 0],
    [26.0, -14, -Math.PI / 2],
    [26.0, -2, -Math.PI / 2],
    [26.0, 10, -Math.PI / 2],
    [18, 23.0, Math.PI],
    [6, 23.0, Math.PI],
    [-4, 23.0, Math.PI],
    [-16, 23.0, Math.PI],
    [-26.0, 14, Math.PI / 2],
    [-26.0, 0, Math.PI / 2],
    [-26.0, -14, Math.PI / 2],
    [-33, 23.0, 0],
    [-40, 23.0, 0],
  ];
  const arrowInstanced = new THREE.InstancedMesh(arrowGeo, arrowMat, arrowPositions.length);
  const dummy = new THREE.Object3D();
  arrowPositions.forEach(([ax, az, rotY], idx) => {
    dummy.position.set(ax, 0.08, az);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    arrowInstanced.setMatrixAt(idx, dummy.matrix);
  });
  arrowInstanced.instanceMatrix.needsUpdate = true;
  arrowInstanced.computeBoundingSphere();
  root.add(arrowInstanced);

  // Zebra Crosswalks at North & South ends of Cover Way
  const crosswalkTex = trackTex(createCrosswalkTexture(maxAnisotropy));
  const crosswalkMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: crosswalkTex,
      roughness: 0.85,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  [-23.0, 23.0].forEach((cz) => {
    const cw = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(4.2, 3.6)), crosswalkMat);
    cw.rotation.x = -Math.PI / 2;
    cw.position.set(-6.8, 0.075, cz);
    cw.receiveShadow = true;
    root.add(cw);
  });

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
    const trackW = 22.8;
    const trackL = 31.5;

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
    const pitch = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(15.2, 23.8)), pitchMat);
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
    addGoal(-10.9);
    addGoal(10.9);

    // 4 Stadium Floodlight Towers
    const towerCorners: [number, number][] = [
      [-10.4, -14.2],
      [10.4, -14.2],
      [-10.4, 14.2],
      [10.4, 14.2],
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
    const d = 11.4;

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

    // Smooth curved dome roof covering the volleyball court!
    addSmoothDomeCanopy(group, w + 0.6, d + 0.6, 3.4, true);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [w + 0.8, 5.8, d + 0.8]);
  };

  const buildFutsalCourt = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    const w = 7.2;
    const d = 11.4;

    const tex = trackTex(createFutsalTexture(maxAnisotropy));
    const mat = trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    const court = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.12, d)), mat);
    court.position.y = 0.06;
    court.receiveShadow = true;
    group.add(court);

    [-4.9, 4.9].forEach((gz) => {
      const frame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 0.9, 0.5)), matWhiteWall);
      frame.position.set(0, 0.52, gz);
      group.add(frame);
    });

    // Smooth curved dome roof covering the futsal court!
    addSmoothDomeCanopy(group, w + 0.6, d + 0.6, 3.4, true);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [w + 0.8, 5.8, d + 0.8]);
  };

  const buildBasketballCourt = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);
    const w = 11.0;
    const d = 6.2;

    const tex = trackTex(createBasketballTexture(maxAnisotropy));
    const mat = trackMat(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.82 }));
    const court = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, 0.14, d)), mat);
    court.position.y = 0.07;
    court.receiveShadow = true;
    group.add(court);

    [-4.8, 4.8].forEach((hx) => {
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
    const len = 30.0;

    const path = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.1, len)), matSidewalk);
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
      trackGeo(new THREE.CylinderGeometry(2.6, 2.9, 0.35, 16)),
      matPastelPink
    );
    step1.position.y = 0.175;
    const step2 = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.9, 2.1, 0.35, 16)),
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

    // Cute garden gazebo
    const gazeboBase = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(1.4, 1.5, 0.25, 12)),
      matSidewalk
    );
    gazeboBase.position.set(0, 0.125, -3.4);
    group.add(gazeboBase);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const gp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.07, 0.07, 2.0, 8)), matWhiteWall);
      gp.position.set(Math.cos(a) * 1.15, 1.1, -3.4 + Math.sin(a) * 1.15);
      group.add(gp);
    }
    const gazeboRoof = new THREE.Mesh(
      trackGeo(new THREE.SphereGeometry(1.65, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.45)),
      matSkyAccent
    );
    gazeboRoof.position.set(0, 1.85, -3.4);
    group.add(gazeboRoof);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [6.2, 8.2, 7.8]);
    return flagMesh;
  };

  const buildMainGate = (loc: CampusLocation) => {
    const group = new THREE.Group();
    group.position.set(...loc.position);

    [-2.6, 2.6].forEach((gz) => {
      const p = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.1, 4.0, 1.1)), matWhiteWall);
      p.position.set(0, 2.0, gz);
      const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.3, 0.35, 1.3)), matRoseRoof);
      cap.position.set(0, 4.18, gz);
      group.add(p, cap);
    });

    const archBeam = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.0, 1.1, 6.4)), matSoftPinkRoof);
    archBeam.position.set(0, 4.1, 0);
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
    const sign = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.95, 4.8)), signMat);
    sign.position.set(0, 4.1, 0);
    group.add(sign);

    const booth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.0, 2.2, 2.0)), matWhiteWall);
    booth.position.set(2.5, 1.1, -3.5);
    const boothRoof = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.4, 0.3, 2.4)), matRoseRoof);
    boothRoof.position.set(2.5, 2.35, -3.5);
    group.add(booth, boothRoof);

    setShadows(group, true, true);
    registerLocation(loc.id, group, [5.5, 5.2, 8.2]);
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
  // Left & Right tree rows flanking Cover Way (X = -10.3 & -3.2, Z: -18..+10)
  for (let z = -17.5; z <= 9.5; z += 3.3) {
    treeCoords.push([-10.3, z, Math.abs(z) % 6 < 2]);
    treeCoords.push([-3.2, z, Math.abs(z + 3) % 6 < 2]);
  }
  // Tree row west of Volleyball & Futsal domes (X = -21.6, clear of West Road at -24!)
  for (let z = -16.5; z <= 9.5; z += 3.6) {
    treeCoords.push([-21.6, z, z > 0]);
  }
  // Corner trees east of the enlarged Football Field (X = +22.6, outside oval corners & clear of East Road +24)
  [-19.0, -15.5, 8.5, 11.8].forEach((tz, idx) => {
    treeCoords.push([22.5, tz, idx % 2 === 0]);
  });
  // Trees framing garden & Flagpole at Z = 11.8
  [-4.5, 1.0].forEach((x, idx) => {
    treeCoords.push([x, 11.8, idx % 2 === 0]);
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
  // 12. STREET LAMPS (STRICTLY ON SIDEWALK CURBS ALONG ROADS)
  // =========================================================================
  const lampCoords: [number, number, number][] = [
    [-18, -20.5, 0],
    [-4, -20.5, 0],
    [9, -20.5, 0],
    [20, -20.5, 0],
    [28.5, -12, -Math.PI / 2],
    [28.5, 0, -Math.PI / 2],
    [28.5, 12, -Math.PI / 2],
    [18, 20.5, Math.PI],
    [6, 20.5, Math.PI],
    [-6, 20.5, Math.PI],
    [-18, 20.5, Math.PI],
    [-28.5, 12, Math.PI / 2],
    [-28.5, 0, Math.PI / 2],
    [-28.5, -12, Math.PI / 2],
    [-38, 20.5, 0],
    [-34, 25.5, Math.PI],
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
    disposables: { geometries, materials, textures },
  };
}
