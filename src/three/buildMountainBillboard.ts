import * as THREE from 'three';

export interface MountainBillboardRig {
  group: THREE.Group;
  exploreGroup: THREE.Group;
  indiaGroup: THREE.Group;
  dispose: () => void;
}

function createAshlarLimestoneMaps(): {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
} {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  // Weathered Himalayan limestone / Makrana stone gradient (brighter top -> weathered base)
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, '#dad2c3');
  grad.addColorStop(0.65, '#c4bba9');
  grad.addColorStop(1, '#98907f');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  let seed = 421;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  // Coarse limestone mineral mottling & weathering patches
  for (let i = 0; i < 3200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const w = 4 + rand() * 24;
    const h = 3 + rand() * 18;
    ctx.fillStyle =
      rand() > 0.45
        ? `rgba(110, 102, 88, ${0.06 + rand() * 0.11})`
        : `rgba(248, 242, 232, ${0.05 + rand() * 0.08})`;
    ctx.fillRect(x, y, w, h);
  }

  // Carved ashlar stone block joints for crisp tactile 3D relief
  const rowH = 96;
  ctx.strokeStyle = 'rgba(72, 66, 56, 0.36)';
  ctx.lineWidth = 2.4;
  for (let y = 0; y < size; y += rowH) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();

    const stagger = ((y / rowH) % 2) * 90;
    for (let x = stagger; x < size; x += 180) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }

  // Subtle vertical water streaks
  for (let i = 0; i < 65; i++) {
    const x = rand() * size;
    const y = rand() * size * 0.5;
    const len = 80 + rand() * 260;
    ctx.strokeStyle = `rgba(62, 58, 50, ${0.05 + rand() * 0.08})`;
    ctx.lineWidth = 1.5 + rand() * 4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + (rand() - 0.5) * 8, y + len);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(1.3, 1.3);

  const bumpMap = new THREE.CanvasTexture(c);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(1.3, 1.3);

  return { map, bumpMap };
}

function createDryStonePlinthMap(): THREE.CanvasTexture {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#6b655a';
  ctx.fillRect(0, 0, size, size);

  let seed = 919;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let y = 0; y < size; y += 28) {
    let x = -((y / 28) % 2) * 26;
    while (x < size) {
      const bw = 38 + rand() * 42;
      const shade = 78 + Math.floor(rand() * 46);
      ctx.fillStyle = `rgb(${shade + 8}, ${shade + 4}, ${shade - 4})`;
      ctx.fillRect(x + 2, y + 2, bw - 4, 24);
      x += bw;
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  return tex;
}

/**
 * Heavy monumental uppercase glyphs in normalized [0..w, 0..1]
 */
function createGlyphShape(char: string): { shape: THREE.Shape; width: number } {
  const s = new THREE.Shape();
  const t = 0.22;

  switch (char) {
    case 'E': {
      const w = 0.72;
      s.moveTo(0, 0);
      s.lineTo(w, 0);
      s.lineTo(w, t);
      s.lineTo(t, t);
      s.lineTo(t, 0.5 - t * 0.45);
      s.lineTo(w * 0.86, 0.5 - t * 0.45);
      s.lineTo(w * 0.86, 0.5 + t * 0.45);
      s.lineTo(t, 0.5 + t * 0.45);
      s.lineTo(t, 1 - t);
      s.lineTo(w, 1 - t);
      s.lineTo(w, 1);
      s.lineTo(0, 1);
      s.closePath();
      return { shape: s, width: w };
    }
    case 'X': {
      const w = 0.8;
      s.moveTo(0, 0);
      s.lineTo(t * 1.05, 0);
      s.lineTo(w * 0.5, 0.5 - t * 0.4);
      s.lineTo(w - t * 1.05, 0);
      s.lineTo(w, 0);
      s.lineTo(w * 0.5 + t * 0.52, 0.5);
      s.lineTo(w, 1);
      s.lineTo(w - t * 1.05, 1);
      s.lineTo(w * 0.5, 0.5 + t * 0.4);
      s.lineTo(t * 1.05, 1);
      s.lineTo(0, 1);
      s.lineTo(w * 0.5 - t * 0.52, 0.5);
      s.closePath();
      return { shape: s, width: w };
    }
    case 'P': {
      const w = 0.76;
      const bowlBot = 0.44;
      s.moveTo(0, 0);
      s.lineTo(t, 0);
      s.lineTo(t, bowlBot);
      s.lineTo(w * 0.62, bowlBot);
      s.quadraticCurveTo(w, bowlBot, w, 0.72);
      s.quadraticCurveTo(w, 1, w * 0.62, 1);
      s.lineTo(0, 1);
      s.closePath();

      const hole = new THREE.Path();
      hole.moveTo(t, bowlBot + t * 0.82);
      hole.lineTo(t, 1 - t * 0.82);
      hole.lineTo(w * 0.56, 1 - t * 0.82);
      hole.quadraticCurveTo(w - t * 0.85, 1 - t * 0.82, w - t * 0.85, 0.72);
      hole.quadraticCurveTo(w - t * 0.85, bowlBot + t * 0.82, w * 0.56, bowlBot + t * 0.82);
      hole.closePath();
      s.holes.push(hole);
      return { shape: s, width: w };
    }
    case 'L': {
      const w = 0.68;
      s.moveTo(0, 0);
      s.lineTo(w, 0);
      s.lineTo(w, t);
      s.lineTo(t, t);
      s.lineTo(t, 1);
      s.lineTo(0, 1);
      s.closePath();
      return { shape: s, width: w };
    }
    case 'O': {
      const w = 0.88;
      const cx = w * 0.5;
      const cy = 0.5;
      s.absellipse(cx, cy, cx, 0.5, 0, Math.PI * 2, false, 0);
      const hole = new THREE.Path();
      hole.absellipse(cx, cy, cx - t, 0.5 - t, 0, Math.PI * 2, true, 0);
      s.holes.push(hole);
      return { shape: s, width: w };
    }
    case 'R': {
      const w = 0.78;
      const bowlBot = 0.44;
      s.moveTo(0, 0);
      s.lineTo(t, 0);
      s.lineTo(t, bowlBot);
      s.lineTo(w * 0.44, bowlBot);
      s.lineTo(w - t * 0.95, 0);
      s.lineTo(w + 0.02, 0);
      s.lineTo(w * 0.66, bowlBot + 0.02);
      s.quadraticCurveTo(w, bowlBot + 0.08, w, 0.72);
      s.quadraticCurveTo(w, 1, w * 0.62, 1);
      s.lineTo(0, 1);
      s.closePath();

      const hole = new THREE.Path();
      hole.moveTo(t, bowlBot + t * 0.82);
      hole.lineTo(t, 1 - t * 0.82);
      hole.lineTo(w * 0.56, 1 - t * 0.82);
      hole.quadraticCurveTo(w - t * 0.85, 1 - t * 0.82, w - t * 0.85, 0.72);
      hole.quadraticCurveTo(w - t * 0.85, bowlBot + t * 0.82, w * 0.56, bowlBot + t * 0.82);
      hole.closePath();
      s.holes.push(hole);
      return { shape: s, width: w };
    }
    case 'I': {
      const w = 0.25;
      s.moveTo(0, 0);
      s.lineTo(w, 0);
      s.lineTo(w, 1);
      s.lineTo(0, 1);
      s.closePath();
      return { shape: s, width: w };
    }
    case 'N': {
      const w = 0.8;
      s.moveTo(0, 0);
      s.lineTo(t, 0);
      s.lineTo(t, 0.64);
      s.lineTo(w - t, 0);
      s.lineTo(w, 0);
      s.lineTo(w, 1);
      s.lineTo(w - t, 1);
      s.lineTo(w - t, 0.36);
      s.lineTo(t, 1);
      s.lineTo(0, 1);
      s.closePath();
      return { shape: s, width: w };
    }
    case 'D': {
      const w = 0.8;
      s.moveTo(0, 0);
      s.lineTo(w * 0.45, 0);
      s.bezierCurveTo(w * 0.92, 0, w, 0.22, w, 0.5);
      s.bezierCurveTo(w, 0.78, w * 0.92, 1, w * 0.45, 1);
      s.lineTo(0, 1);
      s.closePath();

      const hole = new THREE.Path();
      hole.moveTo(t, t * 0.9);
      hole.lineTo(t, 1 - t * 0.9);
      hole.lineTo(w * 0.42, 1 - t * 0.9);
      hole.bezierCurveTo(w * 0.75, 1 - t * 0.9, w - t * 0.9, 0.74, w - t * 0.9, 0.5);
      hole.bezierCurveTo(w - t * 0.9, 0.26, w * 0.75, t * 0.9, w * 0.42, t * 0.9);
      hole.closePath();
      s.holes.push(hole);
      return { shape: s, width: w };
    }
    case 'A':
    default: {
      const w = 0.84;
      s.moveTo(0, 0);
      s.lineTo(t * 1.05, 0);
      s.lineTo(w * 0.24, 0.24);
      s.lineTo(w * 0.76, 0.24);
      s.lineTo(w - t * 1.05, 0);
      s.lineTo(w, 0);
      s.lineTo(w * 0.5 + t * 0.45, 1);
      s.lineTo(w * 0.5 - t * 0.45, 1);
      s.closePath();

      const hole = new THREE.Path();
      hole.moveTo(w * 0.3, 0.41);
      hole.lineTo(w * 0.7, 0.41);
      hole.lineTo(w * 0.5, 0.83);
      hole.closePath();
      s.holes.push(hole);
      return { shape: s, width: w };
    }
  }
}

export function buildMountainBillboard(): MountainBillboardRig {
  const group = new THREE.Group();
  const exploreGroup = new THREE.Group();
  const indiaGroup = new THREE.Group();
  const disposables: { dispose: () => void }[] = [];

  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const { map, bumpMap } = createAshlarLimestoneMaps();
  const plinthMap = createDryStonePlinthMap();
  track(map);
  track(bumpMap);
  track(plinthMap);

  // Carved frosted Makrana limestone block material (bright sunlit ivory -> weathered stone base)
  const stoneMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#efe8db',
      map,
      roughness: 0.72,
      metalness: 0.03,
      clearcoat: 0.12,
      clearcoatRoughness: 0.65,
      envMapIntensity: 0.22,
      bumpMap,
      bumpScale: 0.036,
    })
  );

  // Subtle slim stone footing matching weathered mountain rock
  const terraceMat = track(
    new THREE.MeshStandardMaterial({
      color: '#8e8878',
      map: plinthMap,
      bumpMap: plinthMap,
      bumpScale: 0.03,
      roughness: 0.92,
      metalness: 0.02,
      envMapIntensity: 0.12,
    })
  );

  // Dark brushed structural steel bracing angled into the rear mountain slope
  const strutMat = track(
    new THREE.MeshStandardMaterial({
      color: '#222832',
      roughness: 0.72,
      metalness: 0.55,
    })
  );

  const buildTieredRow = (
    word: string,
    targetGroup: THREE.Group,
    letterHeight: number,
    spacing: number,
    depth: number,
    slopeTilt: number,
    withFooting: boolean
  ) => {
    const glyphs = [...word].map((ch) => createGlyphShape(ch));
    const totalW =
      glyphs.reduce((acc, g) => acc + g.width * letterHeight, 0) +
      Math.max(0, glyphs.length - 1) * spacing;

    let cursorX = -totalW * 0.5;

    // Slim stone sill ONLY beneath the lower INDIA base so there's no floating dark plank under EXPLORE
    if (withFooting) {
      const ledgeW = totalW + 0.26;
      const ledgeGeo = track(new THREE.BoxGeometry(ledgeW, 0.075, depth + 0.14));
      const ledge = new THREE.Mesh(ledgeGeo, terraceMat);
      ledge.position.set(0, -0.04, depth * 0.42);
      ledge.castShadow = true;
      ledge.receiveShadow = true;
      targetGroup.add(ledge);
    }

    glyphs.forEach((g, idx) => {
      const geo = track(
        new THREE.ExtrudeGeometry(g.shape, {
          depth: depth / letterHeight,
          curveSegments: 24,
          bevelEnabled: true,
          bevelThickness: 0.036,
          bevelSize: 0.024,
          bevelSegments: 3,
        })
      );
      geo.scale(letterHeight, letterHeight, letterHeight);

      const letterW = g.width * letterHeight;
      const letterContainer = new THREE.Group();
      letterContainer.position.set(cursorX, 0, 0);

      const mesh = new THREE.Mesh(geo, stoneMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      letterContainer.add(mesh);

      // Angled rear steel brace struts anchored behind key letters into the slope
      if (idx === 0 || idx === glyphs.length - 1 || idx % 2 === 1) {
        const braceLen = letterHeight * 0.85;
        const braceGeo = track(new THREE.BoxGeometry(0.026, braceLen, 0.026));
        const brace = new THREE.Mesh(braceGeo, strutMat);
        brace.position.set(letterW * 0.52, letterHeight * 0.34, -0.2);
        brace.rotation.x = -0.58;
        brace.castShadow = true;
        letterContainer.add(brace);
      }

      targetGroup.add(letterContainer);
      cursorX += letterW + spacing;
    });

    targetGroup.rotation.z = slopeTilt;
  };

  // Two compact architectural limestone tiers seated on the sunlit hillside ridge
  buildTieredRow('EXPLORE', exploreGroup, 0.54, 0.14, 0.28, -0.022, false);
  exploreGroup.position.set(-0.08, 0.72, -0.26);

  buildTieredRow('INDIA', indiaGroup, 0.76, 0.2, 0.38, -0.032, true);
  indiaGroup.position.set(0.04, -0.18, 0.06);

  group.add(exploreGroup);
  group.add(indiaGroup);

  return {
    group,
    exploreGroup,
    indiaGroup,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
