import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { buildExplodableTajMahal } from '../three/buildTajMahal';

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
  varying vec3 vWorldPos;

  void main() {
    float h = normalize(vWorldPos - cameraPosition).y;
    float up = smoothstep(-0.08, 0.55, h);
    vec3 col = mix(uHorizonColor, uZenithColor, up);
    gl_FragColor = vec4(col, 1.0);
  }
`;

const CLOUD_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CLOUD_FRAG = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uOpacity;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p *= 2.05;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 centered = vUv - 0.5;
    float radial = 1.0 - smoothstep(0.1, 0.5, length(centered));
    float n = fbm(vUv * 3.8 + vec2(uTime * 0.03 + uSeed, uTime * 0.01));
    float alpha = smoothstep(0.32, 0.78, n) * radial * uOpacity;
    vec3 col = mix(vec3(0.55, 0.60, 0.68), vec3(0.95, 0.90, 0.85), n);
    gl_FragColor = vec4(col, alpha);
  }
`;

const FROST_DISPERSION_SHADER = {
  uniforms: {
    tDiffuse: { value: null },
    uDispersion: { value: 0.0 },
    uTime: { value: 0.0 },
    uGrain: { value: 0.018 },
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
      vec2 offset = dir * dist * 0.014 * uDispersion;

      float r = texture2D(tDiffuse, clamp(vUv + offset, 0.001, 0.999)).r;
      float g = texture2D(tDiffuse, vUv).g;
      float b = texture2D(tDiffuse, clamp(vUv - offset, 0.001, 0.999)).b;

      vec3 col = vec3(r, g, b);

      float frostVignette = smoothstep(0.28, 0.85, dist) * uDispersion * 0.25;
      col = mix(col, vec3(0.75, 0.80, 0.88), frostVignette);

      float grain = (hash(vUv * 850.0 + fract(uTime) * 100.0) - 0.5) * uGrain;
      col += grain;

      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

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
    renderer.toneMappingExposure = 0.88;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#04070e');
    const fog = new THREE.FogExp2('#070d18', 0.022);
    scene.fog = fog;

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environmentIntensity = 0.16;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 180);
    camera.position.set(0, 1.6, 21.5);

    // Midnight Sky Dome (#03060c zenith -> #091322 horizon)
    const skyGeo = new THREE.SphereGeometry(110, 32, 24);
    const skyMat = new THREE.ShaderMaterial({
      vertexShader: SKY_VERT,
      fragmentShader: SKY_FRAG,
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uZenithColor: { value: new THREE.Color('#03060c') },
        uHorizonColor: { value: new THREE.Color('#091322') },
      },
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    scene.add(skyDome);

    // Sculpted Key + Midnight Cool Fill + Rim Lighting (real shadow contrast, zero whiteout)
    const hemiLight = new THREE.HemisphereLight('#6888b4', '#1a120d', 0.36);
    scene.add(hemiLight);

    const warmKey = new THREE.DirectionalLight('#ffd099', 1.38);
    warmKey.position.set(11, 12, 13);
    warmKey.castShadow = true;
    warmKey.shadow.mapSize.set(2048, 2048);
    warmKey.shadow.camera.near = 2;
    warmKey.shadow.camera.far = 42;
    warmKey.shadow.camera.left = -9.5;
    warmKey.shadow.camera.right = 9.5;
    warmKey.shadow.camera.top = 9.5;
    warmKey.shadow.camera.bottom = -4.5;
    warmKey.shadow.bias = -0.0005;
    scene.add(warmKey);

    const coolFill = new THREE.DirectionalLight('#496ea0', 0.44);
    coolFill.position.set(-12, 6, 9);
    scene.add(coolFill);

    const midnightRim = new THREE.DirectionalLight('#7ca8df', 0.92);
    midnightRim.position.set(-2, 10, -14);
    scene.add(midnightRim);

    // ─── Explodable 3D Taj Mahal Monument ────────────────────────────────────────
    const taj = buildExplodableTajMahal();
    taj.group.position.set(0, -0.35, -2.5);
    scene.add(taj.group);

    // ─── Wide Seamless Midnight Mirror Water Pool (Reflector) ─────────────────────
    const poolGeo = new THREE.PlaneGeometry(260, 260);
    const reflector = new Reflector(poolGeo, {
      clipBias: 0.003,
      textureWidth: Math.min(1024, container.clientWidth || 1024),
      textureHeight: Math.min(1024, container.clientHeight || 768),
      color: 0x1a2332,
    });
    reflector.rotation.x = -Math.PI / 2;
    reflector.position.set(0, -1.18, 0);
    scene.add(reflector);

    // Soft horizon dark veil ring so pool edges disappear invisibly into the midnight sky
    const horizonMistGeo = new THREE.RingGeometry(18, 120, 48);
    horizonMistGeo.rotateX(-Math.PI / 2);
    const horizonMistMat = new THREE.MeshBasicMaterial({
      color: '#070e19',
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    const horizonMist = new THREE.Mesh(horizonMistGeo, horizonMistMat);
    horizonMist.position.set(0, -1.16, -2.5);
    scene.add(horizonMist);

    // ─── Soft Billowing Mist Clouds Around Plinth Base ───────────────────────────
    const cloudGeo = new THREE.PlaneGeometry(8.5, 4.4);
    const cloudSpecs = [
      { pos: [-5.6, -0.45, 0.8], seed: 1.5, op: 0.28 },
      { pos: [5.7, -0.45, 0.5], seed: 4.2, op: 0.3 },
      { pos: [-6.6, 0.1, -2.0], seed: 8.7, op: 0.22 },
      { pos: [6.6, 0.1, -2.2], seed: 12.1, op: 0.22 },
    ];
    const cloudMats: THREE.ShaderMaterial[] = [];
    const cloudMeshes: THREE.Mesh[] = [];

    for (const c of cloudSpecs) {
      const mat = new THREE.ShaderMaterial({
        vertexShader: CLOUD_VERT,
        fragmentShader: CLOUD_FRAG,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uSeed: { value: c.seed },
          uOpacity: { value: c.op },
        },
      });
      const mesh = new THREE.Mesh(cloudGeo, mat);
      mesh.position.set(c.pos[0], c.pos[1], c.pos[2]);
      scene.add(mesh);
      cloudMats.push(mat);
      cloudMeshes.push(mesh);
    }

    // ─── Post-processing Composer ─────────────────────────────────────────────────
    const composer = new EffectComposer(renderer);
    composer.addPass(new RenderPass(scene, camera));

    const bloomPass = new UnrealBloomPass(
      new THREE.Vector2(container.clientWidth || 1280, container.clientHeight || 720),
      0.16,
      0.42,
      1.15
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

      // Fit full plinth + 4 minarets cleanly on both desktop and mobile
      taj.group.scale.setScalar(w < 768 ? 0.68 : 1.0);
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

      const targetP = THREE.MathUtils.clamp(openingProgressRef.current, 0, 1);
      smoothOpenP = rm ? targetP : smoothOpenP + (targetP - smoothOpenP) * (1 - Math.exp(-dt * 8));

      smoothPX += (pointerX - smoothPX) * 0.055;
      smoothPY += (pointerY - smoothPY) * 0.055;

      // 1. Explode all 3D Taj Mahal tiers smoothly across 0.06 -> 0.72 scroll progress
      const explodeGlobal = THREE.MathUtils.smoothstep(smoothOpenP, 0.05, 0.72);
      for (let i = 0; i < taj.parts.length; i++) {
        const part = taj.parts[i];
        const span = Math.max(0.05, part.phaseEnd - part.phaseStart);
        const localT = THREE.MathUtils.smoothstep(explodeGlobal, part.phaseStart, part.phaseEnd);
        const floatY =
          !rm && explodeGlobal > 0.05
            ? Math.sin(elapsed * 0.85 + i * 0.7) * 0.05 * localT
            : 0;

        part.object.position
          .copy(part.basePos)
          .addScaledVector(part.explodeDelta, localT);
        part.object.position.y += floatY;

        part.object.rotation.set(
          part.rotDelta.x * localT,
          part.rotDelta.y * localT,
          part.rotDelta.z * localT
        );

        // Reveal small suspended stone fragments only once explosion begins
        if (i >= taj.parts.length - 28) {
          const fragScale = THREE.MathUtils.smoothstep(localT, 0.05, 0.5) * 0.95;
          part.object.scale.setScalar(Math.max(0.001, fragScale * (1 - THREE.MathUtils.smoothstep(smoothOpenP, 0.72, 0.96))));
        }
        void span;
      }

      // 2. Camera framing: Assembled wide mirror shot -> Exploded elevation -> Arch dive into Hero
      const frameExplodeT = THREE.MathUtils.smoothstep(smoothOpenP, 0.05, 0.7);
      const diveThroughT = THREE.MathUtils.smoothstep(smoothOpenP, 0.68, 1.0);

      const camZ =
        THREE.MathUtils.lerp(21.5, 19.2, frameExplodeT) - diveThroughT * 17.0;
      const camY =
        THREE.MathUtils.lerp(1.55, 2.55, frameExplodeT) - diveThroughT * 1.4;
      const lookY =
        THREE.MathUtils.lerp(2.55, 3.35, frameExplodeT) - diveThroughT * 2.2;

      const parallaxScale = 1 - diveThroughT * 0.75;
      camera.position.set(
        rm ? 0 : smoothPX * 0.85 * parallaxScale,
        camY + (rm ? 0 : smoothPY * 0.28 * parallaxScale),
        camZ
      );
      camera.lookAt(0, lookY, -2.5);
      skyDome.position.copy(camera.position);

      // Cloud swell during explosion & fade before Hero
      const cloudFade = 1 - THREE.MathUtils.smoothstep(smoothOpenP, 0.72, 0.96);
      for (let i = 0; i < cloudMats.length; i++) {
        cloudMats[i].uniforms.uTime.value = elapsed;
        cloudMats[i].uniforms.uOpacity.value =
          (cloudSpecs[i].op + explodeGlobal * 0.18) * cloudFade;
        cloudMeshes[i].scale.setScalar(1 + explodeGlobal * 0.35);
      }

      taj.archLight.intensity = 2.4 + explodeGlobal * 2.0;
      bloomPass.strength = 0.16 + diveThroughT * 0.2;

      // Chromatic frost dispersion at the Hero transition threshold
      const dispBell = Math.sin(
        Math.PI * THREE.MathUtils.clamp((smoothOpenP - 0.52) / 0.45, 0, 1)
      );
      frostPass.uniforms.uDispersion.value = rm ? 0 : dispBell * 0.88;
      frostPass.uniforms.uTime.value = elapsed;
      frostPass.uniforms.uGrain.value = rm ? 0 : 0.018;

      composer.render();
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      skyGeo.dispose();
      skyMat.dispose();
      taj.dispose();
      poolGeo.dispose();
      reflector.dispose();
      horizonMistGeo.dispose();
      horizonMistMat.dispose();
      cloudGeo.dispose();
      cloudMats.forEach((m) => m.dispose());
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
