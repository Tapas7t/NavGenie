import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildMountainBillboard } from '../three/buildMountainBillboard';

interface HeroBillboard3DProps {
  revealProgress: number;
}

export function HeroBillboard3D({ revealProgress }: HeroBillboard3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const revealRef = useRef(revealProgress);
  revealRef.current = revealProgress;

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const scene = new THREE.Scene();

    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
    scene.environmentIntensity = 0.1;
    roomEnv.dispose();
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
    camera.position.set(0, 0.1, 13.5);

    // Match sunlit ridge light from upper-left with deep alpine shadows on 3D extruded right sides
    const hemi = new THREE.HemisphereLight('#a4bad8', '#332b22', 0.48);
    scene.add(hemi);

    const sunKey = new THREE.DirectionalLight('#ffdfb0', 2.2);
    sunKey.position.set(-6, 9, 9.5);
    sunKey.castShadow = true;
    sunKey.shadow.mapSize.set(2048, 2048);
    sunKey.shadow.camera.near = 1;
    sunKey.shadow.camera.far = 30;
    sunKey.shadow.camera.left = -6;
    sunKey.shadow.camera.right = 6;
    sunKey.shadow.camera.top = 4;
    sunKey.shadow.camera.bottom = -4;
    sunKey.shadow.bias = -0.0006;
    scene.add(sunKey);

    const coolAlpineFill = new THREE.DirectionalLight('#5b7396', 0.56);
    coolAlpineFill.position.set(8, 2, 7);
    scene.add(coolAlpineFill);

    const rimBackLight = new THREE.DirectionalLight('#ffdca6', 0.72);
    rimBackLight.position.set(-4, 7, -8);
    scene.add(rimBackLight);

    const rig = buildMountainBillboard();
    rig.group.rotation.set(0.06, -0.34, -0.02);
    scene.add(rig.group);

    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    let viewportW = container.clientWidth || 1280;
    const handleResize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      viewportW = w;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();

      if (w < 640) {
        rig.group.scale.setScalar(0.38);
        rig.group.position.set(0.0, 0.92, 0);
      } else if (w < 1024) {
        rig.group.scale.setScalar(0.55);
        rig.group.position.set(0.75, 0.52, 0);
      } else {
        // Seated cleanly on upper-right sunlit ridge above the misty treeline & hiker
        rig.group.scale.setScalar(0.66);
        rig.group.position.set(1.9, 0.56, 0);
      }
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    handleResize();

    let pointerX = 0;
    let pointerY = 0;
    let smoothPX = 0;
    let smoothPY = 0;
    const onMove = (e: PointerEvent) => {
      pointerX = (e.clientX / (window.innerWidth || 1) - 0.5) * 2;
      pointerY = -(e.clientY / (window.innerHeight || 1) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const rev = revealRef.current;
      if (!isVisible || rev <= 0.01) return;

      const rm = reduceMotion.matches;
      smoothPX += (pointerX - smoothPX) * 0.055;
      smoothPY += (pointerY - smoothPY) * 0.055;

      const entranceOffsetY = (1 - rev) * -0.35;
      camera.position.set(
        rm ? 0 : smoothPX * 0.34,
        0.1 + entranceOffsetY + (rm ? 0 : smoothPY * 0.14),
        13.5 - rev * 0.35
      );
      camera.lookAt(viewportW < 640 ? 0.0 : 0.28, 0.15, 0);

      rig.exploreGroup.position.x = -0.08 + (rm ? 0 : smoothPX * -0.04);
      rig.indiaGroup.position.x = 0.04 + (rm ? 0 : smoothPX * 0.02);

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      rig.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
      style={{
        opacity: Math.max(0, Math.min(1, (revealProgress - 0.08) / 0.85)),
        WebkitMaskImage:
          'linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 48%, rgba(0,0,0,0.65) 54%, rgba(0,0,0,0) 64%)',
        maskImage:
          'linear-gradient(180deg, rgba(0,0,0,1) 0%, rgba(0,0,0,1) 48%, rgba(0,0,0,0.65) 54%, rgba(0,0,0,0) 64%)',
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
