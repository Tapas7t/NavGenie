import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

interface WorldCanvas3DProps {
  openingProgressRef: React.MutableRefObject<number>;
}

const SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const SKY_FRAG = /* glsl */ `
  uniform vec3 uZenithColor;
  uniform vec3 uHorizonColor;
  uniform vec3 uWarmBandColor;
  uniform float uWarmMix;
  varying vec3 vWorldPos;

  void main() {
    float h = normalize(vWorldPos - cameraPosition).y;
    float up = smoothstep(-0.15, 0.65, h);
    vec3 col = mix(uHorizonColor, uZenithColor, up);
    float band = exp(-pow((h + 0.08) * 5.2, 2.0));
    col = mix(col, uWarmBandColor, band * uWarmMix);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const PHOTO_CARD_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PHOTO_CARD_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uFrostEdge;
  varying vec2 vUv;

  float roundedBoxSDF(vec2 centerPos, vec2 size, float radius) {
    return length(max(abs(centerPos) - size + radius, 0.0)) - radius;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float d = roundedBoxSDF(centered, vec2(0.492, 0.492), 0.045);
    float mask = 1.0 - smoothstep(-0.006, 0.006, d);
    if (mask < 0.01) discard;

    vec3 tex = texture2D(uMap, clamp(vUv, 0.002, 0.998)).rgb;
    float rim = smoothstep(-0.032, -0.003, d);
    vec3 col = mix(tex, vec3(0.96, 0.88, 0.82), rim * (0.24 + 0.4 * uFrostEdge));

    gl_FragColor = vec4(col, mask * uOpacity);
  }
`;

const FROST_DISPERSION_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uDispersion: { value: 0.0 },
    uTime: { value: 0.0 },
    uGrain: { value: 0.02 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uDispersion;
    uniform float uTime;
    uniform float uGrain;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    void main() {
      vec2 dir = vUv - 0.5;
      float dist = length(dir);
      vec2 offset = dir * dist * 0.015 * uDispersion;

      float r = texture2D(tDiffuse, clamp(vUv + offset, 0.001, 0.999)).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, clamp(vUv - offset, 0.001, 0.999)).b;

      vec3 col = vec3(r, g, b);

      float frostVignette = smoothstep(0.28, 0.85, dist) * uDispersion * 0.28;
      col = mix(col, vec3(0.74, 0.79, 0.86), frostVignette);

      float grain = (hash(vUv * 850.0 + fract(uTime) * 100.0) - 0.5) * uGrain;
      col += grain;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

interface MonolithSpec {
  id: string;
  image: string;
  pos: [number, number, number];
  rotY: number;
  rotX: number;
  w: number;
  h: number;
  fanX: number;
  fanY: number;
  fanZ: number;
}

const MONOLITH_SPECS: MonolithSpec[] = [
  {
    id: 'ladakh',
    image: '/images/ladakh-4k.jpg',
    pos: [-3.4, 1.35, 0.6],
    rotY: 0.34,
    rotX: 0.06,
    w: 2.35,
    h: 1.55,
    fanX: -4.2,
    fanY: 1.6,
    fanZ: 3.8,
  },
  {
    id: 'udaipur',
    image: '/images/udaipur-4k.jpg',
    pos: [-4.15, -0.7, -0.8],
    rotY: 0.42,
    rotX: -0.05,
    w: 2.55,
    h: 1.42,
    fanX: -4.8,
    fanY: -1.1,
    fanZ: 3.2,
  },
  {
    id: 'spiti',
    image: '/images/spiti-4k.jpg',
    pos: [-1.85, 2.05, -2.5],
    rotY: 0.18,
    rotX: 0.12,
    w: 1.95,
    h: 1.32,
    fanX: -2.4,
    fanY: 2.8,
    fanZ: 2.5,
  },
  {
    id: 'kerala',
    image: '/images/kerala-4k.jpg',
    pos: [-2.15, -2.05, -2.1],
    rotY: 0.24,
    rotX: -0.1,
    w: 2.05,
    h: 1.4,
    fanX: -2.6,
    fanY: -2.6,
    fanZ: 2.9,
  },
  {
    id: 'jaipur',
    image: '/images/jaipur-4k.jpg',
    pos: [3.45, 1.25, 0.4],
    rotY: -0.34,
    rotX: 0.06,
    w: 2.35,
    h: 1.55,
    fanX: 4.2,
    fanY: 1.5,
    fanZ: 3.8,
  },
  {
    id: 'hampi',
    image: '/images/hampi-4k.jpg',
    pos: [4.1, -0.85, -0.9],
    rotY: -0.4,
    rotX: -0.05,
    w: 2.45,
    h: 1.52,
    fanX: 4.7,
    fanY: -1.2,
    fanZ: 3.1,
  },
  {
    id: 'andaman',
    image: '/images/andaman-4k.jpg',
    pos: [1.9, 2.1, -2.6],
    rotY: -0.2,
    rotX: 0.11,
    w: 1.98,
    h: 1.32,
    fanX: 2.5,
    fanY: 2.8,
    fanZ: 2.4,
  },
  {
    id: 'meghalaya',
    image: '/images/meghalaya-4k.jpg',
    pos: [2.25, -2.0, -2.2],
    rotY: -0.22,
    rotX: -0.1,
    w: 2.1,
    h: 1.32,
    fanX: 2.8,
    fanY: -2.5,
    fanZ: 2.8,
  },
];

function createSoftParticleTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(240, 225, 210, 0.65)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function WorldCanvas3D({ openingProgressRef }: WorldCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;

    const scene = new THREE.Scene();
    const fog = new THREE.FogExp2('#07080c', 0.03);
    scene.fog = fog;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 140);
    camera.position.set(0, 0.15, 8.6);

    const hemiLight = new THREE.HemisphereLight('#d6e2ef', '#1a1518', 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight('#ffdec2', 2.2);
    keyLight.position.set(6, 8, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#8ab8dc', 1.6);
    rimLight.position.set(-7, -2, -5);
    scene.add(rimLight);

    const skyGeo = new THREE.SphereGeometry(95, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenithColor: { value: new THREE.Color('#05060a') },
        uHorizonColor: { value: new THREE.Color('#0d1018') },
        uWarmBandColor: { value: new THREE.Color('#472a1e') },
        uWarmMix: { value: 0.12 },
      },
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    const clusterRig = new THREE.Group();
    scene.add(clusterRig);

    const texLoader = new THREE.TextureLoader();
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const glassHousingMat = new THREE.MeshPhysicalMaterial({
      color: '#dbe6f2',
      roughness: 0.12,
      metalness: 0.06,
      transmission: 0.68,
      thickness: 0.45,
      ior: 1.46,
      iridescence: 0.28,
      transparent: true,
      opacity: 0.82,
    });

    interface MonolithEntry {
      spec: MonolithSpec;
      group: THREE.Group;
      basePos: THREE.Vector3;
      fanVec: THREE.Vector3;
      photoMat: THREE.ShaderMaterial;
      glassMat: THREE.MeshPhysicalMaterial;
      edgeMat: THREE.LineBasicMaterial;
      phase: number;
    }

    const monoliths: MonolithEntry[] = [];
    const texturesToDispose: THREE.Texture[] = [];
    const geosToDispose: THREE.BufferGeometry[] = [];

    for (let i = 0; i < MONOLITH_SPECS.length; i++) {
      const spec = MONOLITH_SPECS[i];
      const basePos = new THREE.Vector3(...spec.pos);
      const group = new THREE.Group();
      group.position.copy(basePos);
      group.rotation.set(spec.rotX, spec.rotY, 0);

      const boxGeo = new THREE.BoxGeometry(spec.w + 0.1, spec.h + 0.1, 0.16);
      geosToDispose.push(boxGeo);
      const gMat = glassHousingMat.clone();
      const glassBox = new THREE.Mesh(boxGeo, gMat);
      glassBox.position.z = -0.085;
      group.add(glassBox);

      const edgesGeo = new THREE.EdgesGeometry(boxGeo);
      geosToDispose.push(edgesGeo);
      const edgeMat = new THREE.LineBasicMaterial({
        color: '#ffffff',
        transparent: true,
        opacity: 0.38,
      });
      group.add(new THREE.LineSegments(edgesGeo, edgeMat));

      const tex = texLoader.load(spec.image);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = Math.min(8, maxAniso);
      texturesToDispose.push(tex);

      const photoGeo = new THREE.PlaneGeometry(spec.w, spec.h);
      geosToDispose.push(photoGeo);
      const photoMat = new THREE.ShaderMaterial({
        vertexShader: PHOTO_CARD_VERT,
        fragmentShader: PHOTO_CARD_FRAG,
        transparent: true,
        uniforms: {
          uMap: { value: tex },
          uOpacity: { value: 1 },
          uFrostEdge: { value: 0 },
        },
      });
      const photoMesh = new THREE.Mesh(photoGeo, photoMat);
      photoMesh.position.z = 0.002;
      group.add(photoMesh);

      clusterRig.add(group);
      monoliths.push({
        spec,
        group,
        basePos,
        fanVec: new THREE.Vector3(spec.fanX, spec.fanY, spec.fanZ),
        photoMat,
        glassMat: gMat,
        edgeMat,
        phase: i * 0.85,
      });
    }

    const particleTex = createSoftParticleTexture();
    const pCount = 340;
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (hash2(i, 4.1) - 0.5) * 18;
      pPos[i * 3 + 1] = (hash2(i, 7.2) - 0.55) * 14;
      pPos[i * 3 + 2] = (hash2(i, 9.8) - 0.5) * 12;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const pMat = new THREE.PointsMaterial({
      map: particleTex,
      color: '#f2dcc8',
      size: 0.13,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const particles = new THREE.Points(pGeo, pMat);
    scene.add(particles);

    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth || 1280, container.clientHeight || 720),
      0.24,
      0.55,
      0.84
    );
    composer.addPass(bloomPass);

    const frostPass = new ShaderPass(FROST_DISPERSION_SHADER);
    composer.addPass(frostPass);
    composer.addPass(new OutputPass());

    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      composer.setSize(w, h);
      bloomPass.resolution.set(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      clusterRig.scale.setScalar(w < 768 ? 0.68 : 1.0);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    handleResize();

    let pointerX = 0;
    let pointerY = 0;
    let smoothPX = 0;
    let smoothPY = 0;
    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      pointerY = -(e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let smoothOpenP = openingProgressRef.current;
    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const rm = reduceMotion.matches;
      const elapsed = rm ? 0 : (now - startTime) / 1000;

      const introFactor = rm ? 1 : Math.min(1, elapsed / 1.35);
      const introEase = 1 - Math.pow(1 - introFactor, 3);

      const targetP = THREE.MathUtils.clamp(openingProgressRef.current, 0, 1);
      smoothOpenP = rm ? targetP : smoothOpenP + (targetP - smoothOpenP) * (1 - Math.exp(-dt * 9));

      smoothPX += (pointerX - smoothPX) * 0.06;
      smoothPY += (pointerY - smoothPY) * 0.06;

      if (!rm) {
        clusterRig.rotation.y = smoothPX * 0.1;
        clusterRig.rotation.x = smoothPY * 0.06;
      }

      const fanT = THREE.MathUtils.smoothstep(smoothOpenP, 0.06, 0.82);
      const globalFade = 1 - THREE.MathUtils.smoothstep(smoothOpenP, 0.58, 0.9);

      for (const m of monoliths) {
        const bobY = rm ? 0 : Math.sin(elapsed * 0.75 + m.phase) * 0.08 * (1 - fanT);
        m.group.position.copy(m.basePos).addScaledVector(m.fanVec, fanT);
        m.group.position.y += bobY;

        const sign = m.spec.pos[0] >= 0 ? -1 : 1;
        m.group.rotation.y = m.spec.rotY + fanT * 0.45 * sign;
        m.group.rotation.x = m.spec.rotX + fanT * 0.18;

        const scale = (0.78 + 0.22 * introEase) * (1 + fanT * 0.25);
        m.group.scale.setScalar(scale);

        const op = introEase * globalFade;
        m.photoMat.uniforms.uOpacity.value = op;
        m.photoMat.uniforms.uFrostEdge.value = fanT;
        m.glassMat.opacity = 0.82 * op;
        m.edgeMat.opacity = 0.38 * op;
      }

      const descendT = THREE.MathUtils.smoothstep(smoothOpenP, 0.18, 1.0);
      const camY = THREE.MathUtils.lerp(0.15, -5.6, descendT);
      const camZ = THREE.MathUtils.lerp(8.6, 5.8, descendT);
      const lookY = THREE.MathUtils.lerp(0.0, -6.2, descendT);

      camera.position.set(
        rm ? 0 : smoothPX * 0.26,
        camY + (rm ? 0 : smoothPY * 0.16),
        camZ
      );
      camera.lookAt(0, lookY, -2.0);
      skyDome.position.copy(camera.position);

      skyMat.uniforms.uWarmMix.value = THREE.MathUtils.lerp(0.12, 0.45, descendT);
      fog.density = THREE.MathUtils.lerp(0.03, 0.018, descendT);

      const dispBell = Math.sin(Math.PI * THREE.MathUtils.clamp((smoothOpenP - 0.16) / 0.68, 0, 1));
      frostPass.uniforms.uDispersion.value = rm ? 0 : dispBell * 0.72;
      frostPass.uniforms.uTime.value = elapsed;
      frostPass.uniforms.uGrain.value = rm ? 0 : 0.02;

      if (!rm) {
        particles.rotation.y = elapsed * 0.02;
      }

      composer.render();
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      skyGeo.dispose();
      skyMat.dispose();
      glassHousingMat.dispose();
      geosToDispose.forEach((g) => g.dispose());
      monoliths.forEach((m) => {
        m.photoMat.dispose();
        m.glassMat.dispose();
        m.edgeMat.dispose();
      });
      texturesToDispose.forEach((t) => t.dispose());
      pGeo.dispose();
      pMat.dispose();
      particleTex.dispose();
      composer.dispose();
      renderer.dispose();
    };
  }, [openingProgressRef]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-0 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
