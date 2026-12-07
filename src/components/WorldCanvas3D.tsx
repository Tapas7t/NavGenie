import { useEffect, useRef, useState } from 'react';

interface WorldCanvas3DProps {
  openingProgressRef: React.MutableRefObject<number>;
}

const VERT = /* glsl */ `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG = /* glsl */ `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

uniform sampler2D uCabinWindow;
uniform sampler2D uHeroScene;
uniform float uLoaded;
uniform float uTime;
uniform vec2 uResolution;
uniform float uCabinAspect;
uniform float uHeroAspect;
uniform vec2 uCursorScreen;
uniform float uCursorActive;
uniform float uScrollP;     // damped 0.0 .. 1.0
uniform float uFadeToHero;  // 0.0 .. 1.0 final crossfade into live HeroSection
uniform vec2 uCamShift;
uniform float uCabinZoom;

// Aspect-preserving UV mapping (1:1 ratio, zero distortion)
vec2 toCoverUv(vec2 screenUv, float imgAspect, vec2 center) {
  float screenAspect = uResolution.x / max(1.0, uResolution.y);
  vec2 uv = screenUv;
  if (screenAspect > imgAspect) {
    float scaleY = imgAspect / screenAspect;
    uv.y = (uv.y - center.y) * scaleY + center.y;
  } else {
    float scaleX = screenAspect / imgAspect;
    uv.x = (uv.x - center.x) * scaleX + center.x;
  }
  return uv;
}

// Superellipse distance matching the inner glass rim of airplane-cabin-window.jpg
// Tightened slightly inside the physical rim so zero blue sky from the source leaks through
float windowOvalDist(vec2 uv) {
  vec2 d = (uv - vec2(0.50, 0.518)) / vec2(0.196, 0.368);
  return pow(pow(abs(d.x), 2.55) + pow(abs(d.y), 2.55), 1.0 / 2.55);
}

void main() {
  if (uLoaded < 0.5) {
    vec3 bg = mix(vec3(0.09, 0.08, 0.07), vec3(0.05, 0.06, 0.08), vUv.y);
    fragColor = vec4(bg, 1.0);
    return;
  }

  if (uFadeToHero >= 0.996) {
    fragColor = vec4(0.0, 0.0, 0.0, 0.0);
    return;
  }

  // 1. Sculpted 3D Cabin Window coordinates (zooms past viewport edges during Phase 5)
  vec2 cabinBase = toCoverUv(vUv, uCabinAspect, vec2(0.50, 0.50));
  vec2 focal = vec2(0.50, 0.512);
  vec2 cabinUv = (cabinBase - focal) / uCabinZoom + focal;
  cabinUv -= uCamShift * 0.022 * (1.0 - smoothstep(0.65, 0.92, uScrollP));

  float ovalD = windowOvalDist(cabinUv);
  // Crisp anti-aliased mask: 1.0 inside glass, 0.0 on bezel & cabin wall
  float glassMask = 1.0 - smoothstep(0.955, 1.005, ovalD);
  float rimShadow = smoothstep(0.76, 0.99, ovalD) * glassMask;

  // 2. Live Hero Mountain Ridge ("EXPLORE INDIA") seen through the glass
  vec2 heroBase = toCoverUv(vUv, uHeroAspect, vec2(0.50, 0.50));
  // At 0%, shift slightly right & frame wide so EXPLORE INDIA + hiker sit centered inside the oval
  float heroSettle = smoothstep(0.12, 0.80, uScrollP);
  float heroZoom = mix(0.96, 1.0, heroSettle);
  vec2 heroUv = (heroBase - vec2(0.50)) / heroZoom + vec2(0.50);
  heroUv.x += (1.0 - heroSettle) * 0.135;
  heroUv -= uCamShift * 0.007 * (1.0 - heroSettle);
  heroUv = clamp(heroUv, vec2(0.002), vec2(0.998));

  vec3 heroCol = texture(uHeroScene, heroUv).rgb;

  // Subtle recessed inner-sill ambient shadow + diagonal glass sheen inside window
  heroCol *= 1.0 - rimShadow * 0.28 * (1.0 - smoothstep(0.60, 0.85, uScrollP));
  float sheenCoord = (cabinUv.x - 0.36) * 1.4 + (cabinUv.y - 0.5) * 0.7 - uCamShift.x * 0.2;
  float sheen = exp(-pow((sheenCoord - 0.12) * 7.0, 2.0)) * 0.065;
  float cursorSheen = 0.0;
  if (uCursorActive > 0.01) {
    vec2 cursorCabin = toCoverUv(uCursorScreen, uCabinAspect, vec2(0.50, 0.50));
    float cDist = length((cabinUv - cursorCabin) * vec2(uCabinAspect, 1.0));
    cursorSheen = exp(-pow(cDist * 3.8, 2.0)) * 0.045 * uCursorActive;
  }
  heroCol += vec3(0.96, 0.98, 1.0) * (sheen + cursorSheen) * (1.0 - smoothstep(0.55, 0.82, uScrollP));

  // 3. Sample sculpted cabin bezel & warm ambient wall
  vec2 clampedCabinUv = clamp(cabinUv, vec2(0.002), vec2(0.998));
  vec3 cabinCol = texture(uCabinWindow, clampedCabinUv).rgb;

  // Seamless warm cabin tone extension on narrow portrait mobile screens
  float outY = max(-cabinUv.y, cabinUv.y - 1.0);
  float outX = max(-cabinUv.x, cabinUv.x - 1.0);
  float outAmt = smoothstep(-0.03, 0.05, max(outX, outY));
  if (outAmt > 0.001) {
    float sideLight = smoothstep(0.08, 0.92, vUv.x);
    vec3 wallL = vec3(0.32, 0.27, 0.24);
    vec3 wallR = vec3(0.46, 0.39, 0.34);
    vec3 seamlessWall = mix(wallL, wallR, sideLight) * (1.0 - 0.22 * abs(vUv.y - 0.5));
    cabinCol = mix(cabinCol, seamlessWall, outAmt);
  }

  // Composite Hero scene inside the oval glass, sculpted cabin bezel outside
  vec3 outCol = mix(cabinCol, heroCol, glassMask);

  // Final smooth fade into the live interactive HeroSection underneath
  float alpha = 1.0 - smoothstep(0.0, 1.0, uFadeToHero);
  fragColor = vec4(clamp(outCol, 0.0, 1.0), alpha);
}
`;

const CABIN_WINDOW_SRC = '/images/airplane-cabin-window.jpg';
const HERO_SCENE_SRC = '/images/hero-mountain-explore.jpg';

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

function mix(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function WorldCanvas3D({ openingProgressRef }: WorldCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext('webgl2', {
      antialias: true,
      alpha: true,
      premultipliedAlpha: false,
      powerPreference: 'high-performance',
    });

    if (!gl) {
      setWebglUnavailable(true);
      let rafFallback = 0;
      const tickFallback = () => {
        rafFallback = requestAnimationFrame(tickFallback);
        const p = clamp01(openingProgressRef.current);
        const el = fallbackRef.current;
        if (!el) return;
        const scale = 1 + smoothstep(0.15, 0.85, p) * 2.2;
        const fade = 1 - smoothstep(0.76, 0.98, p);
        el.style.transform = `scale(${scale})`;
        el.style.opacity = String(fade);
      };
      rafFallback = requestAnimationFrame(tickFallback);
      return () => cancelAnimationFrame(rafFallback);
    }

    const compileShader = (type: number, src: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERT);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );
    const posLoc = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      uCabinWindow: gl.getUniformLocation(program, 'uCabinWindow'),
      uHeroScene: gl.getUniformLocation(program, 'uHeroScene'),
      uLoaded: gl.getUniformLocation(program, 'uLoaded'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uCabinAspect: gl.getUniformLocation(program, 'uCabinAspect'),
      uHeroAspect: gl.getUniformLocation(program, 'uHeroAspect'),
      uCursorScreen: gl.getUniformLocation(program, 'uCursorScreen'),
      uCursorActive: gl.getUniformLocation(program, 'uCursorActive'),
      uScrollP: gl.getUniformLocation(program, 'uScrollP'),
      uFadeToHero: gl.getUniformLocation(program, 'uFadeToHero'),
      uCamShift: gl.getUniformLocation(program, 'uCamShift'),
      uCabinZoom: gl.getUniformLocation(program, 'uCabinZoom'),
    };

    const createTex = (unit: number) => {
      const tex = gl.createTexture();
      if (!tex) return null;
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return tex;
    };

    const texCabin = createTex(0);
    const texHero = createTex(1);
    let cabinAspect = 1.4;
    let heroAspect = 16 / 9;
    let loadedMask = 0;
    let disposed = false;

    const loadTex = (src: string, tex: WebGLTexture | null, unit: number, bit: number, onDim: (a: number) => void) => {
      fetch(src)
        .then((r) => r.blob())
        .then((b) => createImageBitmap(b, { imageOrientation: 'flipY' }))
        .then((bmp) => {
          if (disposed || !tex) {
            bmp.close();
            return;
          }
          gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
          if (bmp.height > 0) onDim(bmp.width / bmp.height);
          loadedMask |= bit;
          bmp.close();
        })
        .catch(() => {});
    };

    loadTex(CABIN_WINDOW_SRC, texCabin, 0, 1, (a) => { cabinAspect = a; });
    loadTex(HERO_SCENE_SRC, texHero, 1, 2, (a) => { heroAspect = a; });

    let width = 1280;
    let height = 720;
    const handleResize = () => {
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (!cw || !ch) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.round(cw * dpr);
      height = Math.round(ch * dpr);
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };
    const ro = new ResizeObserver(handleResize);
    ro.observe(container);
    handleResize();

    let targetCursorX = 0.5;
    let targetCursorY = 0.5;
    let smoothCursorX = 0.5;
    let smoothCursorY = 0.5;
    let cursorPresence = 0;
    let lastMoveTime = 0;

    const onPointerMove = (e: PointerEvent) => {
      targetCursorX = clamp01(e.clientX / (window.innerWidth || 1));
      targetCursorY = clamp01(1 - e.clientY / (window.innerHeight || 1));
      cursorPresence = 1;
      lastMoveTime = performance.now();
    };
    const onPointerLeave = () => {
      cursorPresence = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let smoothOpenP = openingProgressRef.current;
    let smoothActive = 0;
    const startTime = performance.now();
    let lastTime = startTime;
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      const rm = reduceMotion.matches;
      const elapsed = rm ? 0 : (now - startTime) / 1000;

      const targetP = clamp01(openingProgressRef.current);
      const dampSpeed = smoothOpenP > 0.5 ? 6.0 : 8.0;
      smoothOpenP = rm ? targetP : smoothOpenP + (targetP - smoothOpenP) * (1 - Math.exp(-dt * dampSpeed));

      smoothCursorX += (targetCursorX - smoothCursorX) * (1 - Math.exp(-dt * 10));
      smoothCursorY += (targetCursorY - smoothCursorY) * (1 - Math.exp(-dt * 10));

      const idleSeconds = (now - lastMoveTime) / 1000;
      const fadeToHero = smoothstep(0.76, 0.98, smoothOpenP);

      const desiredActive =
        lastMoveTime === 0
          ? 0
          : cursorPresence * (idleSeconds > 5.0 ? 0.3 : 1.0) * (1 - fadeToHero);
      smoothActive += (desiredActive - smoothActive) * (1 - Math.exp(-dt * 6.5));

      const screenAspect = width / Math.max(1, height);
      const baseScale = mix(1.0, 0.60, smoothstep(1.05, 0.45, screenAspect));
      const expandScale = mix(3.05, 3.85, smoothstep(1.05, 0.45, screenAspect));
      const approach = smoothstep(0.04, 0.48, smoothOpenP);
      const expand = smoothstep(0.42, 0.84, smoothOpenP);
      const cabinZoom = baseScale + approach * 0.25 + expand * (expandScale - baseScale - 0.25);

      const camShiftX = rm
        ? 0
        : (smoothCursorX - 0.5) * 0.42 * smoothActive + Math.sin(elapsed * 0.35) * 0.06;
      const camShiftY = rm ? 0 : (smoothCursorY - 0.5) * 0.26 * smoothActive;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      gl.uniform1i(uniforms.uCabinWindow, 0);
      gl.uniform1i(uniforms.uHeroScene, 1);
      gl.uniform1f(uniforms.uLoaded, loadedMask === 3 ? 1 : 0);
      gl.uniform1f(uniforms.uTime, elapsed);
      gl.uniform2f(uniforms.uResolution, width, height);
      gl.uniform1f(uniforms.uCabinAspect, cabinAspect);
      gl.uniform1f(uniforms.uHeroAspect, heroAspect);
      gl.uniform2f(uniforms.uCursorScreen, smoothCursorX, smoothCursorY);
      gl.uniform1f(uniforms.uCursorActive, rm ? 0 : smoothActive);
      gl.uniform1f(uniforms.uScrollP, smoothOpenP);
      gl.uniform1f(uniforms.uFadeToHero, fadeToHero);
      gl.uniform2f(uniforms.uCamShift, camShiftX, camShiftY);
      gl.uniform1f(uniforms.uCabinZoom, cabinZoom);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      if (texCabin) gl.deleteTexture(texCabin);
      if (texHero) gl.deleteTexture(texHero);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, [openingProgressRef]);

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-20 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      {webglUnavailable ? (
        <div ref={fallbackRef} className="relative h-full w-full will-change-transform">
          <img src={HERO_SCENE_SRC} alt="" className="h-full w-full object-cover" />
        </div>
      ) : (
        <canvas ref={canvasRef} className="block h-full w-full" />
      )}
    </div>
  );
}
