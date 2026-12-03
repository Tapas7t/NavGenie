import * as THREE from 'three';

export interface MountainBillboardRig {
  group: THREE.Group;
  exploreGroup: THREE.Group;
  indiaGroup: THREE.Group;
  dispose: () => void;
}

function createFrostedStoneMaps(): { map: THREE.CanvasTexture; bumpMap: THREE.CanvasTexture } {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;

  ctx.fillStyle = '#e7dfd3';
  ctx.fillRect(0, 0, size, size);

  let seed = 313;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 1800; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 1 + rand() * 5;
    ctx.fillStyle =
      rand() > 0.5
        ? `rgba(182, 174, 162, ${0.06 + rand() * 0.08})`
        : `rgba(255, 250, 244, ${0.05 + rand() * 0.08})`;
    ctx.fillRect(x, y, r, r);
  }

  for (let i = 0; i < 42; i++) {
    ctx.beginPath();
    let x = rand() * size;
    let y = rand() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 9; s++) {
      x += (rand() - 0.3) * 48;
      y += (rand() - 0.5) * 28;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(136, 126, 112, ${0.06 + rand() * 0.08})`;
    ctx.lineWidth = 0.8 + rand() * 1.4;
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;

  const bumpMap = new THREE.CanvasTexture(c);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;

  return { map, bumpMap };
}

/**
 * Architectural geometric monolith glyph shapes in normalized unit box [0..w, 0..1]
 */
function createGlyphShape(char: string): { shape: THREE.Shape; width: number } {
  const s = new THREE.Shape();
  const t = 0.21; // clean bold architectural stroke width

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
      const w = 0.24;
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
      hole.moveTo(w * 0.30, 0.41);
      hole.lineTo(w * 0.70, 0.41);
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

  const { map, bumpMap } = createFrostedStoneMaps();
  track(map);
  track(bumpMap);

  // Frosted matte Makrana stone monolith material (matches Taj Mahal aesthetic)
  const stoneMat = track(
    new THREE.MeshPhysicalMaterial({
      color: '#ece4d8',
      map,
      roughness: 0.72,
      metalness: 0.04,
      clearcoat: 0.14,
      clearcoatRoughness: 0.65,
      envMapIntensity: 0.24,
      bumpMap,
      bumpScale: 0.015,
    })
  );

  // Subtle dark brushed architectural anchor struts anchored into mountain slope
  const strutMat = track(
    new THREE.MeshStandardMaterial({
      color: '#1b2029',
      roughness: 0.85,
      metalness: 0.35,
    })
  );

  const buildWord = (
    word: string,
    targetGroup: THREE.Group,
    letterHeight: number,
    spacing: number,
    depth: number,
    ridgeSlopeY: number,
    ridgeCurve: number,
    withBasePiers: boolean
  ) => {
    const glyphs = [...word].map((ch) => createGlyphShape(ch));
    const totalW =
      glyphs.reduce((acc, g) => acc + g.width * letterHeight, 0) +
      Math.max(0, glyphs.length - 1) * spacing;

    let cursorX = -totalW * 0.5;

    glyphs.forEach((g) => {
      const geo = track(
        new THREE.ExtrudeGeometry(g.shape, {
          depth: depth / letterHeight,
          curveSegments: 24,
          bevelEnabled: true,
          bevelThickness: 0.032,
          bevelSize: 0.022,
          bevelSegments: 3,
        })
      );
      geo.scale(letterHeight, letterHeight, letterHeight);

      const letterW = g.width * letterHeight;
      const centerNorm = (cursorX + letterW * 0.5) / (totalW * 0.5);

      const letterContainer = new THREE.Group();
      const yContour =
        centerNorm * ridgeSlopeY - Math.pow(centerNorm, 2) * ridgeCurve;
      letterContainer.position.set(cursorX, yContour, Math.abs(centerNorm) * -0.18);
      letterContainer.rotation.y = -centerNorm * 0.055;

      const mesh = new THREE.Mesh(geo, stoneMat);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      letterContainer.add(mesh);

      if (withBasePiers) {
        for (const sx of [letterW * 0.18, letterW * 0.82]) {
          const pierGeo = track(new THREE.BoxGeometry(0.038, letterHeight * 0.34, 0.05));
          const pier = new THREE.Mesh(pierGeo, strutMat);
          pier.position.set(sx, -letterHeight * 0.15, depth * 0.36);
          letterContainer.add(pier);
        }
      }

      targetGroup.add(letterContainer);
      cursorX += letterW + spacing;
    });
  };

  // Upper tier: clean hovering monolithic crest without piers sitting on top of INDIA
  buildWord('EXPLORE', exploreGroup, 0.72, 0.28, 0.24, -0.16, 0.07, false);
  exploreGroup.position.set(0.05, 1.46, -0.35);

  // Main monumental landmark anchored into hillside slope with piers
  buildWord('INDIA', indiaGroup, 1.88, 0.38, 0.42, -0.36, 0.14, true);
  indiaGroup.position.set(0.15, -0.78, 0);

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
