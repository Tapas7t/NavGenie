import * as THREE from 'three';

export interface ExplodablePart {
  object: THREE.Object3D;
  basePos: THREE.Vector3;
  explodeDelta: THREE.Vector3;
  rotDelta: THREE.Euler;
  phaseStart: number; // 0..0.4 stagger
  phaseEnd: number;   // 0.5..1.0 stagger
}

export interface TajMahalExplodableRig {
  group: THREE.Group;
  parts: ExplodablePart[];
  archLight: THREE.PointLight;
  dispose: () => void;
}

function createMarbleMaps(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 1024;
  const cColor = document.createElement('canvas');
  cColor.width = size;
  cColor.height = size;
  const ctx = cColor.getContext('2d')!;

  // Balanced warm Makrana marble (keeps specular & carved joints legible without clipping white)
  ctx.fillStyle = '#ddd0be';
  ctx.fillRect(0, 0, size, size);

  let seed = 77;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Subtle natural mineral variation
  for (let i = 0; i < 1400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 10 + rand() * 38;
    const h = 8 + rand() * 32;
    ctx.fillStyle =
      rand() > 0.5
        ? `rgba(190, 174, 152, ${0.03 + rand() * 0.05})`
        : `rgba(235, 224, 208, ${0.03 + rand() * 0.05})`;
    ctx.fillRect(x, y, w, h);
  }

  // Delicate warm-taupe marble veining
  for (let i = 0; i < 110; i++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 14; s++) {
      x += (rand() - 0.35) * 80;
      y += (rand() - 0.5) * 38;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(148, 124, 100, ${0.08 + rand() * 0.14})`;
    ctx.lineWidth = 0.8 + rand() * 2.2;
    ctx.stroke();
  }

  // Crisp carved ashlar stone courses & inlaid dado lines
  ctx.strokeStyle = 'rgba(104, 84, 64, 0.26)';
  ctx.lineWidth = 1.4;
  const step = 64;
  for (let y = 0; y < size; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
    const offset = ((y / step) % 2) * (step / 2);
    for (let x = offset; x < size; x += step * 1.5) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + step);
      ctx.stroke();
    }
  }

  const map = new THREE.CanvasTexture(cColor);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(3, 3);

  const bumpMap = new THREE.CanvasTexture(cColor);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  return { map, bumpMap };
}

function createOnionDomeGeometry(
  baseR: number,
  maxR: number,
  height: number,
  radialSegs = 56
): THREE.LatheGeometry {
  const pts: THREE.Vector2[] = [];
  const steps = 32;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    let r: number;
    let y: number;
    if (t < 0.36) {
      const k = t / 0.36;
      r = THREE.MathUtils.lerp(baseR, maxR, Math.sin(k * Math.PI * 0.5));
      y = t * height;
    } else if (t < 0.89) {
      const k = (t - 0.36) / 0.53;
      r = maxR * Math.cos(k * Math.PI * 0.44);
      y = t * height;
    } else {
      const k = (t - 0.89) / 0.11;
      r = maxR * Math.cos(0.44 * Math.PI) * (1 - k);
      y = t * height + k * (height * 0.08);
    }
    pts.push(new THREE.Vector2(Math.max(0.001, r), y));
  }
  return new THREE.LatheGeometry(pts, radialSegs);
}

function createPishtaqArchGeometry(
  width: number,
  height: number,
  archW: number,
  archH: number,
  depth: number
): THREE.ExtrudeGeometry {
  const hw = width / 2;
  const outer = new THREE.Shape();
  outer.moveTo(-hw, 0);
  outer.lineTo(hw, 0);
  outer.lineTo(hw, height);
  outer.lineTo(-hw, height);
  outer.closePath();

  const ahw = archW / 2;
  const springY = archH * 0.56;
  const hole = new THREE.Path();
  hole.moveTo(-ahw, 0);
  hole.lineTo(-ahw, springY);
  hole.bezierCurveTo(-ahw, springY + (archH - springY) * 0.62, -ahw * 0.32, archH * 0.94, 0, archH);
  hole.bezierCurveTo(ahw * 0.32, archH * 0.94, ahw, springY + (archH - springY) * 0.62, ahw, springY);
  hole.lineTo(ahw, 0);
  hole.closePath();
  outer.holes.push(hole);

  return new THREE.ExtrudeGeometry(outer, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
}

function createArchPanelGeometry(archW: number, archH: number, depth: number): THREE.ExtrudeGeometry {
  const ahw = archW / 2;
  const springY = archH * 0.56;
  const shape = new THREE.Shape();
  shape.moveTo(-ahw, 0);
  shape.lineTo(-ahw, springY);
  shape.bezierCurveTo(-ahw, springY + (archH - springY) * 0.62, -ahw * 0.32, archH * 0.94, 0, archH);
  shape.bezierCurveTo(ahw * 0.32, archH * 0.94, ahw, springY + (archH - springY) * 0.62, ahw, springY);
  shape.lineTo(ahw, 0);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false });
}

export function buildExplodableTajMahal(): TajMahalExplodableRig {
  const group = new THREE.Group();
  const parts: ExplodablePart[] = [];
  const disposables: { dispose: () => void }[] = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const registerPart = (
    object: THREE.Object3D,
    explodeDelta: [number, number, number],
    rotDelta: [number, number, number] = [0, 0, 0],
    phaseStart = 0.0,
    phaseEnd = 0.85
  ) => {
    parts.push({
      object,
      basePos: object.position.clone(),
      explodeDelta: new THREE.Vector3(...explodeDelta),
      rotDelta: new THREE.Euler(...rotDelta),
      phaseStart,
      phaseEnd,
    });
  };

  const { map, bumpMap } = createMarbleMaps();
  track(map);
  track(bumpMap);

  const marbleMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#dfd0bc',
      map,
      roughness: 0.38,
      metalness: 0.04,
      clearcoat: 0.3,
      clearcoatRoughness: 0.35,
      envMapIntensity: 0.18,
      bumpMap,
      bumpScale: 0.028,
    })
  );

  const trimMarbleMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#ede0cf',
      map,
      roughness: 0.3,
      metalness: 0.06,
      clearcoat: 0.42,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.22,
      bumpMap,
      bumpScale: 0.018,
    })
  );

  // Dark carved spandrel/molding accent so arch frames stand out crisply
  const carvedBorderMat = track(
    new THREE.MeshStandardMaterial({
      color: '#8f7860',
      map,
      roughness: 0.55,
      metalness: 0.08,
      envMapIntensity: 0.14,
      bumpMap,
      bumpScale: 0.032,
    })
  );

  // Deep shadow-carved alcove material with subtle warm interior bounce
  const warmRecessMat = track(
    new THREE.MeshStandardMaterial({
      color: '#2c1e15',
      emissive: new THREE.Color('#8f4714'),
      emissiveIntensity: 0.22,
      roughness: 0.72,
      envMapIntensity: 0.08,
    })
  );

  // Warm inner sanctum lantern aperture (visible deep inside central archway)
  const innerLanternMat = track(
    new THREE.MeshStandardMaterial({
      color: '#3b2416',
      emissive: new THREE.Color('#ff9d3b'),
      emissiveIntensity: 1.35,
      roughness: 0.5,
      envMapIntensity: 0.1,
    })
  );

  const goldBrassMat = track(
    new THREE.MeshStandardMaterial({
      color: '#eab85a',
      emissive: new THREE.Color('#b06416'),
      emissiveIntensity: 0.65,
      roughness: 0.22,
      metalness: 0.9,
      envMapIntensity: 0.45,
    })
  );

  const foliageMat = track(
    new THREE.MeshStandardMaterial({
      color: '#17261c',
      roughness: 0.9,
      metalness: 0.02,
      flatShading: true,
      envMapIntensity: 0.1,
    })
  );

  // 1. Lower Base Foundation + Plinth + Carved Dado Niches along Front Elevation
  const subPlinthGeo = track(new THREE.BoxGeometry(10.8, 0.34, 10.8));
  const subPlinth = new THREE.Mesh(subPlinthGeo, carvedBorderMat);
  subPlinth.position.set(0, -0.66, 0);
  group.add(subPlinth);
  registerPart(subPlinth, [0, -0.15, 0], [0, 0, 0], 0.1, 0.75);

  const plinthGroup = new THREE.Group();
  plinthGroup.position.set(0, 0, 0);
  const plinthGeo = track(new THREE.BoxGeometry(9.8, 0.72, 9.8));
  const plinthMesh = new THREE.Mesh(plinthGeo, marbleMat);
  plinthGroup.add(plinthMesh);

  // Decorative blind-arch dados along the front plinth face (adds authentic Mughal rhythm!)
  const plinthDadoGeo = track(createArchPanelGeometry(0.32, 0.44, 0.05));
  for (let i = -9; i <= 9; i++) {
    if (i === 0) continue;
    const dado = new THREE.Mesh(plinthDadoGeo, warmRecessMat);
    dado.position.set(i * 0.48, -0.24, 4.9);
    plinthGroup.add(dado);
  }
  group.add(plinthGroup);
  registerPart(plinthGroup, [0, 0.28, 0], [0, 0, 0], 0.06, 0.72);

  const plinthCorniceGeo = track(new THREE.BoxGeometry(10.02, 0.12, 10.02));
  const plinthCornice = new THREE.Mesh(plinthCorniceGeo, trimMarbleMat);
  plinthCornice.position.set(0, 0.42, 0);
  group.add(plinthCornice);
  registerPart(plinthCornice, [0, 0.62, 0], [0, 0, 0], 0.05, 0.76);

  // Cypress trees along front garden terrace
  const cypressGeo = track(new THREE.ConeGeometry(0.18, 0.95, 7));
  for (const cx of [-4.15, -3.1, -2.05, 2.05, 3.1, 4.15]) {
    const tree = new THREE.Mesh(cypressGeo, foliageMat);
    tree.position.set(cx, -0.34, 5.2);
    group.add(tree);
    registerPart(tree, [cx * 0.12, -0.55, 0.6], [0, 0, 0], 0.0, 0.55);
  }

  const plinthTopY = 0.48;

  // 2. Central Sanctum Core + Inner Golden Lantern Doorway (deeply recessed behind front pishtaq!)
  const coreGroup = new THREE.Group();
  coreGroup.position.set(0, plinthTopY + 1.15, 0);
  const coreBlockGeo = track(new THREE.BoxGeometry(2.8, 2.25, 2.8));
  coreGroup.add(new THREE.Mesh(coreBlockGeo, warmRecessMat));

  const innerDoorGeo = track(createArchPanelGeometry(0.76, 1.38, 0.06));
  const innerDoor = new THREE.Mesh(innerDoorGeo, innerLanternMat);
  innerDoor.position.set(0, -1.08, 1.41);
  coreGroup.add(innerDoor);

  group.add(coreGroup);
  registerPart(coreGroup, [0, 1.05, 0], [0, 0.08, 0], 0.05, 0.8);

  // 3. Four Pishtaq Archways + Eight Flanking Two-Tier Wings + Four 45° Chamfered Corners
  const pishtaqGeo = track(createPishtaqArchGeometry(2.38, 3.15, 1.48, 2.34, 0.36));
  const innerArchGeo = track(createArchPanelGeometry(1.42, 2.26, 0.08));
  const pFrameGeo = track(createPishtaqArchGeometry(2.5, 3.24, 1.56, 2.42, 0.05));
  const sideWingGeo = track(new THREE.BoxGeometry(1.36, 2.52, 0.34));
  const sideNicheGeo = track(createArchPanelGeometry(0.5, 0.94, 0.08));

  const faceDirs = [
    { rotY: 0, dir: [0, 0, 1] },
    { rotY: Math.PI, dir: [0, 0, -1] },
    { rotY: Math.PI / 2, dir: [1, 0, 0] },
    { rotY: -Math.PI / 2, dir: [-1, 0, 0] },
  ];

  for (let idx = 0; idx < faceDirs.length; idx++) {
    const fd = faceDirs[idx];
    const dist = 2.46;
    const faceGroup = new THREE.Group();
    faceGroup.position.set(fd.dir[0] * dist, plinthTopY, fd.dir[2] * dist);
    faceGroup.rotation.y = fd.rotY;

    const pMesh = new THREE.Mesh(pishtaqGeo, marbleMat);
    pMesh.position.z = -0.18;
    faceGroup.add(pMesh);

    // Subtle darker carved marble spandrel trim framing the central iwan arch
    const pBorder = new THREE.Mesh(pFrameGeo, carvedBorderMat);
    pBorder.position.set(0, 0, 0.16);
    faceGroup.add(pBorder);

    // Deeply recessed back wall inside the pishtaq vault (stays dark so arch reads in 3D!)
    const vaultBack = new THREE.Mesh(innerArchGeo, warmRecessMat);
    vaultBack.position.z = -0.45;
    faceGroup.add(vaultBack);

    if (idx === 0) {
      // Small arched jali lantern screen at center of deep recess
      const lanternNiche = new THREE.Mesh(sideNicheGeo, innerLanternMat);
      lanternNiche.position.set(0, 0.12, -0.38);
      faceGroup.add(lanternNiche);
    }

    group.add(faceGroup);
    registerPart(
      faceGroup,
      [fd.dir[0] * 1.15, 1.35, fd.dir[2] * 1.15],
      [0, 0, 0],
      0.04,
      0.84
    );

    // Flanking two-story side wings with deep recessed double arches
    for (const side of [-1, 1]) {
      const wingGroup = new THREE.Group();
      wingGroup.position.set(
        fd.dir[0] * (dist - 0.18) + Math.cos(fd.rotY) * side * 1.76,
        plinthTopY,
        fd.dir[2] * (dist - 0.18) - Math.sin(fd.rotY) * side * 1.76
      );
      wingGroup.rotation.y = fd.rotY;

      const wingBox = new THREE.Mesh(sideWingGeo, marbleMat);
      wingBox.position.y = 1.26;
      wingGroup.add(wingBox);

      for (const ny of [0.16, 1.32]) {
        const niche = new THREE.Mesh(sideNicheGeo, warmRecessMat);
        niche.position.set(0, ny, 0.15);
        wingGroup.add(niche);
      }

      group.add(wingGroup);
      registerPart(
        wingGroup,
        [
          fd.dir[0] * 1.65 + Math.cos(fd.rotY) * side * 0.68,
          1.15 + (side > 0 ? 0.32 : 0.08),
          fd.dir[2] * 1.65 - Math.sin(fd.rotY) * side * 0.68,
        ],
        [0, side * 0.08, 0],
        0.08,
        0.88
      );
    }
  }

  // Chamfered 45° Corner Bays (signature octagonal Bagh-e-Taj plan!)
  const cornerAngles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];
  const cornerGeo = track(new THREE.BoxGeometry(0.95, 2.52, 0.32));
  for (const ang of cornerAngles) {
    const cg = new THREE.Group();
    const r = 2.95;
    cg.position.set(Math.sin(ang) * r, plinthTopY, Math.cos(ang) * r);
    cg.rotation.y = ang;

    const cWall = new THREE.Mesh(cornerGeo, marbleMat);
    cWall.position.y = 1.26;
    cg.add(cWall);

    for (const ny of [0.18, 1.34]) {
      const cNiche = new THREE.Mesh(sideNicheGeo, warmRecessMat);
      cNiche.scale.set(0.75, 0.9, 1);
      cNiche.position.set(0, ny, 0.14);
      cg.add(cNiche);
    }

    group.add(cg);
    registerPart(
      cg,
      [Math.sin(ang) * 1.75, 1.0, Math.cos(ang) * 1.75],
      [0, 0.12, 0],
      0.1,
      0.9
    );
  }

  // 4. Roof Entablature Ring Slab + Parapet Merlons
  const roofY = plinthTopY + 2.6;
  const roofRingGeo = track(new THREE.CylinderGeometry(2.38, 2.48, 0.24, 8));
  const roofRing = new THREE.Mesh(roofRingGeo, trimMarbleMat);
  roofRing.position.set(0, roofY, 0);
  roofRing.rotation.y = Math.PI / 8;
  group.add(roofRing);
  registerPart(roofRing, [0, 2.15, 0], [0, 0.12, 0], 0.02, 0.85);

  // 5. Central Drum + Collar Ring + Bulbous Onion Dome + Golden Finial
  const drumGeo = track(new THREE.CylinderGeometry(1.28, 1.32, 0.88, 48));
  const drumMesh = new THREE.Mesh(drumGeo, marbleMat);
  drumMesh.position.set(0, roofY + 0.52, 0);
  group.add(drumMesh);
  registerPart(drumMesh, [0, 2.85, 0], [0, 0, 0], 0.0, 0.82);

  const collarGeo = track(new THREE.TorusGeometry(1.31, 0.055, 14, 56));
  collarGeo.rotateX(Math.PI / 2);
  const collarMesh = new THREE.Mesh(collarGeo, carvedBorderMat);
  collarMesh.position.set(0, roofY + 0.96, 0);
  group.add(collarMesh);
  registerPart(collarMesh, [0, 3.35, 0], [0, 0, 0], 0.0, 0.84);

  const mainDomeGeo = track(createOnionDomeGeometry(1.26, 1.44, 2.38, 56));
  const mainDome = new THREE.Mesh(mainDomeGeo, trimMarbleMat);
  mainDome.position.set(0, roofY + 0.98, 0);
  group.add(mainDome);
  registerPart(mainDome, [0, 4.05, 0], [0, 0, 0], 0.0, 0.86);

  const finialGroup = new THREE.Group();
  finialGroup.position.set(0, roofY + 0.98 + 2.52, 0);
  const fShaftGeo = track(new THREE.CylinderGeometry(0.016, 0.034, 0.72, 12));
  const fOrbGeo = track(new THREE.SphereGeometry(0.08, 14, 14));
  const fShaft = new THREE.Mesh(fShaftGeo, goldBrassMat);
  fShaft.position.y = 0.36;
  finialGroup.add(fShaft);
  const fOrb1 = new THREE.Mesh(fOrbGeo, goldBrassMat);
  fOrb1.position.y = 0.18;
  finialGroup.add(fOrb1);
  const fOrb2 = new THREE.Mesh(fOrbGeo, goldBrassMat);
  fOrb2.scale.setScalar(0.68);
  fOrb2.position.y = 0.4;
  finialGroup.add(fOrb2);
  group.add(finialGroup);
  registerPart(finialGroup, [0, 4.75, 0], [0, 0, 0], 0.0, 0.88);

  // 6. Four Corner Chhatri Pavilions
  const chhatriBaseGeo = track(new THREE.CylinderGeometry(0.46, 0.5, 0.1, 8));
  const chhatriColGeo = track(new THREE.CylinderGeometry(0.025, 0.028, 0.58, 8));
  const chhatriEaveGeo = track(new THREE.CylinderGeometry(0.54, 0.46, 0.08, 8));
  const chhatriDomeGeo = track(createOnionDomeGeometry(0.38, 0.44, 0.72, 28));

  for (const [cx, cz] of [
    [-1.58, 1.58],
    [1.58, 1.58],
    [-1.58, -1.58],
    [1.58, -1.58],
  ]) {
    const cg = new THREE.Group();
    cg.position.set(cx, roofY, cz);

    const base = new THREE.Mesh(chhatriBaseGeo, carvedBorderMat);
    base.position.y = 0.05;
    cg.add(base);

    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const col = new THREE.Mesh(chhatriColGeo, marbleMat);
      col.position.set(Math.cos(a) * 0.36, 0.38, Math.sin(a) * 0.36);
      cg.add(col);
    }

    const eave = new THREE.Mesh(chhatriEaveGeo, carvedBorderMat);
    eave.position.y = 0.71;
    cg.add(eave);

    const cDome = new THREE.Mesh(chhatriDomeGeo, trimMarbleMat);
    cDome.position.y = 0.74;
    cg.add(cDome);

    const cTip = new THREE.Mesh(fShaftGeo, goldBrassMat);
    cTip.scale.setScalar(0.42);
    cTip.position.y = 1.62;
    cg.add(cTip);

    group.add(cg);
    registerPart(
      cg,
      [cx * 0.52, 2.85 + (cz > 0 ? 0.35 : 0.7), cz * 0.52],
      [0, 0, 0],
      0.03,
      0.86
    );
  }

  // 7. Four Slender Minarets — Split into 5 Explodable Vertical Tiers Each
  const minPedGeo = track(new THREE.CylinderGeometry(0.34, 0.38, 0.38, 8));
  const minSeg1Geo = track(new THREE.CylinderGeometry(0.25, 0.28, 1.38, 24));
  const minSeg2Geo = track(new THREE.CylinderGeometry(0.22, 0.25, 1.34, 24));
  const minSeg3Geo = track(new THREE.CylinderGeometry(0.18, 0.22, 1.34, 24));
  const minBalGeo = track(new THREE.CylinderGeometry(0.35, 0.29, 0.11, 12));
  const minColGeo = track(new THREE.CylinderGeometry(0.016, 0.018, 0.44, 8));
  const minDomeGeo = track(createOnionDomeGeometry(0.22, 0.26, 0.46, 20));

  for (const [mx, mz] of [
    [-4.35, 4.35],
    [4.35, 4.35],
    [-4.35, -4.35],
    [4.35, -4.35],
  ]) {
    const outX = Math.sign(mx) * 0.65;
    const outZ = Math.sign(mz) * 0.45;

    const ped = new THREE.Mesh(minPedGeo, carvedBorderMat);
    ped.position.set(mx, plinthTopY + 0.19, mz);
    group.add(ped);
    registerPart(ped, [outX * 0.5, 0.35, outZ * 0.5], [0, 0, 0], 0.08, 0.76);

    const tier1 = new THREE.Group();
    tier1.position.set(mx, plinthTopY + 1.07, mz);
    tier1.add(new THREE.Mesh(minSeg1Geo, marbleMat));
    const bal1 = new THREE.Mesh(minBalGeo, carvedBorderMat);
    bal1.position.y = 0.72;
    tier1.add(bal1);
    group.add(tier1);
    registerPart(tier1, [outX * 0.7, 1.15, outZ * 0.7], [0, 0, 0], 0.05, 0.8);

    const tier2 = new THREE.Group();
    tier2.position.set(mx, plinthTopY + 2.48, mz);
    tier2.add(new THREE.Mesh(minSeg2Geo, marbleMat));
    const bal2 = new THREE.Mesh(minBalGeo, carvedBorderMat);
    bal2.scale.setScalar(0.9);
    bal2.position.y = 0.7;
    tier2.add(bal2);
    group.add(tier2);
    registerPart(tier2, [outX * 0.85, 2.15, outZ * 0.85], [0, 0, 0], 0.03, 0.84);

    const tier3 = new THREE.Group();
    tier3.position.set(mx, plinthTopY + 3.88, mz);
    tier3.add(new THREE.Mesh(minSeg3Geo, marbleMat));
    const bal3 = new THREE.Mesh(minBalGeo, carvedBorderMat);
    bal3.scale.setScalar(0.82);
    bal3.position.y = 0.7;
    tier3.add(bal3);
    group.add(tier3);
    registerPart(tier3, [outX * 0.95, 3.15, outZ * 0.95], [0, 0, 0], 0.02, 0.88);

    const tier4 = new THREE.Group();
    tier4.position.set(mx, plinthTopY + 4.65, mz);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const col = new THREE.Mesh(minColGeo, marbleMat);
      col.position.set(Math.cos(a) * 0.17, 0.22, Math.sin(a) * 0.17);
      tier4.add(col);
    }
    const mDome = new THREE.Mesh(minDomeGeo, trimMarbleMat);
    mDome.position.y = 0.44;
    tier4.add(mDome);
    const mTip = new THREE.Mesh(fShaftGeo, goldBrassMat);
    mTip.scale.setScalar(0.36);
    mTip.position.y = 1.02;
    tier4.add(mTip);
    group.add(tier4);
    registerPart(tier4, [outX * 1.05, 4.15, outZ * 1.05], [0, 0, 0], 0.0, 0.92);
  }

  // 8. Suspended Architectural Fragments during Explosion
  const fragGeo = track(new THREE.DodecahedronGeometry(0.11, 0));
  for (let f = 0; f < 28; f++) {
    const angle = (f / 28) * Math.PI * 2;
    const rad = 2.6 + (f % 4) * 0.85;
    const baseY = 0.8 + (f % 5) * 0.8;
    const frag = new THREE.Mesh(fragGeo, trimMarbleMat);
    frag.position.set(Math.cos(angle) * rad, baseY, Math.sin(angle) * rad);
    frag.scale.setScalar(0.001);
    group.add(frag);
    parts.push({
      object: frag,
      basePos: frag.position.clone(),
      explodeDelta: new THREE.Vector3(Math.cos(angle) * 1.5, 1.4 + (f % 3) * 0.7, Math.sin(angle) * 1.5),
      rotDelta: new THREE.Euler(f * 0.5, f * 0.7, 0),
      phaseStart: 0.12,
      phaseEnd: 0.9,
    });
  }

  // Enable shadow casting & receiving across all architectural meshes
  group.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  // Gentle warm inner lantern light deep INSIDE the central chamber (instead of blinding the front)
  const archLight = new THREE.PointLight('#ff9a38', 2.4, 7.5, 2.0);
  archLight.position.set(0, plinthTopY + 1.1, 1.5);
  group.add(archLight);

  return {
    group,
    parts,
    archLight,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
