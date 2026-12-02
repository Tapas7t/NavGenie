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

  // Warm ivory Makrana marble base matching the golden-lit Taj Mahal reference
  ctx.fillStyle = '#efe3d2';
  ctx.fillRect(0, 0, size, size);

  let seed = 77;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Delicate warm-taupe marble veining
  for (let i = 0; i < 85; i++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 14; s++) {
      x += (rand() - 0.35) * 85;
      y += (rand() - 0.5) * 40;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(176, 152, 128, ${0.06 + rand() * 0.1})`;
    ctx.lineWidth = 0.8 + rand() * 2.0;
    ctx.stroke();
  }

  // Subtle carved ashlar stone courses
  ctx.strokeStyle = 'rgba(130, 108, 86, 0.16)';
  ctx.lineWidth = 1;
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
  const springY = archH * 0.58;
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
    bevelThickness: 0.025,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
}

function createArchPanelGeometry(archW: number, archH: number, depth: number): THREE.ExtrudeGeometry {
  const ahw = archW / 2;
  const springY = archH * 0.58;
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
      color: '#f3e7d7',
      map,
      roughness: 0.3,
      metalness: 0.05,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
      bumpMap,
      bumpScale: 0.016,
    })
  );

  const trimMarbleMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#fff4e6',
      map,
      roughness: 0.22,
      metalness: 0.08,
      clearcoat: 0.65,
      bumpMap,
      bumpScale: 0.01,
    })
  );

  const warmRecessMat = track(
    new THREE.MeshStandardMaterial({
      color: '#4f3524',
      emissive: new THREE.Color('#c86c22'),
      emissiveIntensity: 0.48,
      roughness: 0.55,
    })
  );

  const innerSanctumMat = track(
    new THREE.MeshBasicMaterial({
      color: '#ffd08a',
    })
  );

  const goldBrassMat = track(
    new THREE.MeshStandardMaterial({
      color: '#ffd078',
      emissive: new THREE.Color('#b86818'),
      emissiveIntensity: 0.6,
      roughness: 0.2,
      metalness: 0.92,
    })
  );

  const foliageMat = track(
    new THREE.MeshStandardMaterial({
      color: '#1b2b20',
      roughness: 0.88,
      metalness: 0.02,
      flatShading: true,
    })
  );

  // 1. Lower Base Foundation Blocks (explode outward/down slightly)
  const subPlinthGeo = track(new THREE.BoxGeometry(10.8, 0.34, 10.8));
  const subPlinth = new THREE.Mesh(subPlinthGeo, marbleMat);
  subPlinth.position.set(0, -0.66, 0);
  group.add(subPlinth);
  registerPart(subPlinth, [0, -0.15, 0], [0, 0, 0], 0.1, 0.75);

  // Upper Plinth Platform (separates cleanly like the right half of the reference)
  const plinthGeo = track(new THREE.BoxGeometry(9.8, 0.72, 9.8));
  const plinth = new THREE.Mesh(plinthGeo, marbleMat);
  plinth.position.set(0, 0.0, 0);
  group.add(plinth);
  registerPart(plinth, [0, 0.28, 0], [0, 0, 0], 0.06, 0.72);

  const plinthCorniceGeo = track(new THREE.BoxGeometry(9.96, 0.1, 9.96));
  const plinthCornice = new THREE.Mesh(plinthCorniceGeo, trimMarbleMat);
  plinthCornice.position.set(0, 0.41, 0);
  group.add(plinthCornice);
  registerPart(plinthCornice, [0, 0.62, 0], [0, 0, 0], 0.05, 0.76);

  // Cypress garden trees along front plinth (only subtle fade/sink on explode)
  const cypressGeo = track(new THREE.ConeGeometry(0.18, 0.95, 7));
  for (const cx of [-4.2, -3.1, -2.0, 2.0, 3.1, 4.2]) {
    const tree = new THREE.Mesh(cypressGeo, foliageMat);
    tree.position.set(cx, -0.34, 5.15);
    group.add(tree);
    registerPart(tree, [cx * 0.12, -0.55, 0.6], [0, 0, 0], 0.0, 0.55);
  }

  const plinthTopY = 0.46;

  // 2. Central Sanctum Core (stays centered as glowing heart when walls explode outward)
  const coreBlockGeo = track(new THREE.BoxGeometry(2.8, 2.25, 2.8));
  const coreBlock = new THREE.Mesh(coreBlockGeo, warmRecessMat);
  coreBlock.position.set(0, plinthTopY + 1.15, 0);
  group.add(coreBlock);
  registerPart(coreBlock, [0, 1.05, 0], [0, 0.08, 0], 0.05, 0.8);

  // 3. Four Pishtaq Facade Walls (each separates radially outward + lifts!)
  const pishtaqGeo = track(createPishtaqArchGeometry(2.45, 3.15, 1.56, 2.38, 0.36));
  const innerArchGeo = track(createArchPanelGeometry(1.48, 2.28, 0.08));
  const sideWingGeo = track(new THREE.BoxGeometry(1.5, 2.52, 0.34));
  const sideNicheGeo = track(createArchPanelGeometry(0.52, 0.96, 0.08));

  const faceDirs = [
    { rotY: 0, dir: [0, 0, 1] },
    { rotY: Math.PI, dir: [0, 0, -1] },
    { rotY: Math.PI / 2, dir: [1, 0, 0] },
    { rotY: -Math.PI / 2, dir: [-1, 0, 0] },
  ];

  for (let idx = 0; idx < faceDirs.length; idx++) {
    const fd = faceDirs[idx];
    const dist = 2.48;
    const faceGroup = new THREE.Group();
    faceGroup.position.set(fd.dir[0] * dist, plinthTopY, fd.dir[2] * dist);
    faceGroup.rotation.y = fd.rotY;

    const pMesh = new THREE.Mesh(pishtaqGeo, marbleMat);
    pMesh.position.z = -0.18;
    faceGroup.add(pMesh);

    const glowPanel = new THREE.Mesh(
      innerArchGeo,
      idx === 0 ? innerSanctumMat : warmRecessMat
    );
    glowPanel.position.z = -0.22;
    faceGroup.add(glowPanel);

    group.add(faceGroup);
    registerPart(
      faceGroup,
      [fd.dir[0] * 1.15, 1.35, fd.dir[2] * 1.15],
      [0, 0, 0],
      0.04,
      0.84
    );

    // Flanking two-story side wings separate separately for ultra-rich exploded layers!
    for (const side of [-1, 1]) {
      const wingGroup = new THREE.Group();
      wingGroup.position.set(
        fd.dir[0] * (dist - 0.14) + Math.cos(fd.rotY) * side * 1.88,
        plinthTopY,
        fd.dir[2] * (dist - 0.14) - Math.sin(fd.rotY) * side * 1.88
      );
      wingGroup.rotation.y = fd.rotY;

      const wingBox = new THREE.Mesh(sideWingGeo, marbleMat);
      wingBox.position.y = 1.26;
      wingGroup.add(wingBox);

      for (const ny of [0.16, 1.32]) {
        const niche = new THREE.Mesh(sideNicheGeo, warmRecessMat);
        niche.position.set(0, ny, 0.14);
        wingGroup.add(niche);
      }

      group.add(wingGroup);
      registerPart(
        wingGroup,
        [
          fd.dir[0] * 1.65 + Math.cos(fd.rotY) * side * 0.72,
          1.15 + (side > 0 ? 0.32 : 0.08),
          fd.dir[2] * 1.65 - Math.sin(fd.rotY) * side * 0.72,
        ],
        [0, side * 0.08, 0],
        0.08,
        0.88
      );
    }
  }

  // 4. Roof Entablature Ring Slab (floats between walls and main dome)
  const roofY = plinthTopY + 2.6;
  const roofRingGeo = track(new THREE.CylinderGeometry(2.35, 2.45, 0.24, 8));
  const roofRing = new THREE.Mesh(roofRingGeo, trimMarbleMat);
  roofRing.position.set(0, roofY, 0);
  roofRing.rotation.y = Math.PI / 8;
  group.add(roofRing);
  registerPart(roofRing, [0, 2.15, 0], [0, 0.12, 0], 0.02, 0.85);

  // 5. Central Drum + Collar Ring + Bulbous Onion Dome + Golden Finial (tiered vertical explosion!)
  const drumGeo = track(new THREE.CylinderGeometry(1.28, 1.32, 0.88, 48));
  const drumMesh = new THREE.Mesh(drumGeo, marbleMat);
  drumMesh.position.set(0, roofY + 0.52, 0);
  group.add(drumMesh);
  registerPart(drumMesh, [0, 2.85, 0], [0, 0, 0], 0.0, 0.82);

  const collarGeo = track(new THREE.TorusGeometry(1.31, 0.05, 14, 56));
  collarGeo.rotateX(Math.PI / 2);
  const collarMesh = new THREE.Mesh(collarGeo, trimMarbleMat);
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

  // 6. Four Corner Chhatri Pavilions (rise higher and flare outward!)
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

    const base = new THREE.Mesh(chhatriBaseGeo, marbleMat);
    base.position.y = 0.05;
    cg.add(base);

    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const col = new THREE.Mesh(chhatriColGeo, marbleMat);
      col.position.set(Math.cos(a) * 0.36, 0.38, Math.sin(a) * 0.36);
      cg.add(col);
    }

    const eave = new THREE.Mesh(chhatriEaveGeo, trimMarbleMat);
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

  // 7. Four Slender Minarets — Split into 5 Explodable Vertical Tiers Each!
  const minPedGeo = track(new THREE.CylinderGeometry(0.34, 0.38, 0.38, 8));
  const minSeg1Geo = track(new THREE.CylinderGeometry(0.25, 0.28, 1.38, 24));
  const minSeg2Geo = track(new THREE.CylinderGeometry(0.22, 0.25, 1.34, 24));
  const minSeg3Geo = track(new THREE.CylinderGeometry(0.18, 0.22, 1.34, 24));
  const minBalGeo = track(new THREE.CylinderGeometry(0.34, 0.28, 0.11, 12));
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

    // Tier 0: Pedestal
    const ped = new THREE.Mesh(minPedGeo, marbleMat);
    ped.position.set(mx, plinthTopY + 0.19, mz);
    group.add(ped);
    registerPart(ped, [outX * 0.5, 0.35, outZ * 0.5], [0, 0, 0], 0.08, 0.76);

    // Tier 1: Lower Shaft + Balcony 1
    const tier1 = new THREE.Group();
    tier1.position.set(mx, plinthTopY + 1.07, mz);
    tier1.add(new THREE.Mesh(minSeg1Geo, marbleMat));
    const bal1 = new THREE.Mesh(minBalGeo, trimMarbleMat);
    bal1.position.y = 0.72;
    tier1.add(bal1);
    group.add(tier1);
    registerPart(tier1, [outX * 0.7, 1.15, outZ * 0.7], [0, 0, 0], 0.05, 0.8);

    // Tier 2: Mid Shaft + Balcony 2
    const tier2 = new THREE.Group();
    tier2.position.set(mx, plinthTopY + 2.48, mz);
    tier2.add(new THREE.Mesh(minSeg2Geo, marbleMat));
    const bal2 = new THREE.Mesh(minBalGeo, trimMarbleMat);
    bal2.scale.setScalar(0.9);
    bal2.position.y = 0.7;
    tier2.add(bal2);
    group.add(tier2);
    registerPart(tier2, [outX * 0.85, 2.15, outZ * 0.85], [0, 0, 0], 0.03, 0.84);

    // Tier 3: Upper Shaft + Balcony 3
    const tier3 = new THREE.Group();
    tier3.position.set(mx, plinthTopY + 3.88, mz);
    tier3.add(new THREE.Mesh(minSeg3Geo, marbleMat));
    const bal3 = new THREE.Mesh(minBalGeo, trimMarbleMat);
    bal3.scale.setScalar(0.82);
    bal3.position.y = 0.7;
    tier3.add(bal3);
    group.add(tier3);
    registerPart(tier3, [outX * 0.95, 3.15, outZ * 0.95], [0, 0, 0], 0.02, 0.88);

    // Tier 4: Top Chhatri Cupola + Dome + Finial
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

  // 8. Small Suspended Stone Fragments around Exploded Elevation
  const fragGeo = track(new THREE.DodecahedronGeometry(0.11, 0));
  for (let f = 0; f < 28; f++) {
    const angle = (f / 28) * Math.PI * 2;
    const rad = 2.6 + (f % 4) * 0.85;
    const baseY = 0.8 + (f % 5) * 0.8;
    const frag = new THREE.Mesh(fragGeo, trimMarbleMat);
    frag.position.set(Math.cos(angle) * rad, baseY, Math.sin(angle) * rad);
    frag.scale.setScalar(0.001); // hidden at 0%, pops cleanly as monument explodes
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

  // Warm golden inner light spilling from central front pishtaq onto marble & reflecting pool
  const archLight = new THREE.PointLight('#ff9c3b', 8.5, 14, 1.4);
  archLight.position.set(0, plinthTopY + 1.35, 3.0);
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
