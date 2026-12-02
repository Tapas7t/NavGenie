import { useEffect, useRef } from 'react';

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

uniform sampler2D uAssembled;
uniform sampler2D uExploded;
uniform float uLoaded;
uniform float uTime;
uniform vec2 uResolution;
uniform float uImgAspect;
uniform vec2 uCursorScreen;
uniform float uCursorActive;
uniform float uCursorBoost;
uniform float uExplodeGlobal;
uniform float uDiveProgress;
uniform vec2 uCamShift;
uniform float uZoom;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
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
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

// Responsive aspect-preserving object-fit: cover mapping centered on monument focal zone
vec2 toCoverUv(vec2 screenUv) {
  float screenAspect = uResolution.x / max(1.0, uResolution.y);
  vec2 uv = screenUv;
  if (screenAspect > uImgAspect) {
    float scaleY = uImgAspect / screenAspect;
    uv.y = (uv.y - 0.45) * scaleY + 0.45;
  } else {
    float scaleX = screenAspect / uImgAspect;
    uv.x = (uv.x - 0.54) * scaleX + 0.54;
  }
  return uv;
}

// Pseudo-3D depth map matching the low-angle 3/4 Taj Mahal composition:
// right foreground minaret closest -> central dome & arches mid -> horizon sky/mist farthest
float approxDepth(vec2 uv) {
  float rightForeground = smoothstep(0.68, 0.92, uv.x) * (1.0 - smoothstep(0.75, 0.98, uv.y));
  float mainMonument = smoothstep(0.22, 0.78, uv.x) * (1.0 - smoothstep(0.65, 0.92, uv.y));
  float domePeak = exp(-pow((uv.x - 0.56) * 4.5, 2.0) - pow((uv.y - 0.65) * 3.8, 2.0));
  return clamp(0.12 + mainMonument * 0.42 + domePeak * 0.22 + rightForeground * 0.68, 0.0, 1.0);
}

void main() {
  if (uLoaded < 0.5) {
    // Deep pre-dawn obsidian base while textures decode
    vec3 bg = mix(vec3(0.02, 0.04, 0.08), vec3(0.01, 0.02, 0.045), vUv.y);
    fragColor = vec4(bg, 1.0);
    return;
  }

  vec2 uv = toCoverUv(vUv);
  vec2 cursorImg = toCoverUv(uCursorScreen);

  // Camera dolly zoom + hero sanctuary dive + 2.5D depth parallax
  vec2 focalCenter = mix(vec2(0.54, 0.46), vec2(0.51, 0.43), uDiveProgress);
  float dHint = approxDepth(uv);
  vec2 camUv = (uv - focalCenter) / uZoom + focalCenter;
  camUv -= uCamShift * (0.008 + dHint * 0.024) * (1.0 - uDiveProgress * 0.75);

  // Mirror water pool shimmer strictly below the Charbagh horizon (~0.175 from bottom)
  float waterMask = 1.0 - smoothstep(0.155, 0.185, camUv.y);
  if (waterMask > 0.001) {
    float rip1 = sin(camUv.y * 230.0 - uTime * 2.2 + camUv.x * 16.0) * 0.0014;
    float rip2 = cos(camUv.y * 140.0 + uTime * 1.6 - camUv.x * 24.0) * 0.0009;
    camUv.x += (rip1 + rip2) * waterMask * (0.45 + 0.55 * (1.0 - camUv.y / 0.185));
    camUv.y += rip1 * 0.45 * waterMask;
  }

  vec2 clampedUv = clamp(camUv, vec2(0.002), vec2(0.998));
  vec3 colA = texture(uAssembled, clampedUv).rgb;
  vec3 colE = texture(uExploded, clampedUv).rgb;

  // Interactive cursor proximity fracture field + water mirror reflection of fracture
  vec2 aspectVec = vec2(uImgAspect, 1.0);
  float cursorDist = length((camUv - cursorImg) * aspectVec);
  float mirrorCursorDist = length((camUv - vec2(cursorImg.x, 0.34 - cursorImg.y)) * aspectVec);

  float fractureContour = fbm(camUv * 12.0 + vec2(0.3, 0.7));
  float cursorRadius = 0.23 + uCursorBoost * 0.07;
  float cursorInfluence =
    smoothstep(cursorRadius, 0.025, cursorDist + (fractureContour - 0.5) * 0.04) *
    uCursorActive;
  float waterCursorInfluence =
    smoothstep(cursorRadius * 0.92, 0.025, mirrorCursorDist) *
    uCursorActive *
    waterMask;

  // Scroll-driven staggered architectural explosion radiating outward from central sanctum
  float monumentDist = length((camUv - vec2(0.55, 0.44)) * vec2(1.4, 1.0));
  float staggeredGlobal = smoothstep(
    0.0,
    0.34,
    uExplodeGlobal * 1.34 - monumentDist * 0.42 + (fractureContour - 0.5) * 0.1
  );

  float explodeT = clamp(
    max(max(cursorInfluence, waterCursorInfluence), staggeredGlobal),
    0.0,
    1.0
  );

  // Subtle glassy structural dispersion along active fracture frontier
  float waveEdge = 4.0 * explodeT * (1.0 - explodeT);
  vec2 outwardDir = normalize(camUv - vec2(0.55, 0.42) + vec2(0.0001));
  vec2 splitOffset = outwardDir * waveEdge * (0.0028 + uDiveProgress * 0.005);

  float diffMag = length(colE - colA);
  vec3 colExplSplit;
  colExplSplit.r = texture(uExploded, clamp(camUv + splitOffset * 0.7, vec2(0.002), vec2(0.998))).r;
  colExplSplit.g = texture(uExploded, clamp(camUv + splitOffset * 0.35, vec2(0.002), vec2(0.998))).g;
  colExplSplit.b = texture(uExploded, clamp(camUv - splitOffset * 0.25, vec2(0.002), vec2(0.998))).b;

  vec3 baseCol = mix(colA, colExplSplit, smoothstep(0.06, 0.94, explodeT));

  // Warm tungsten fissure light spilling along newly separated marble edges
  float crackGlow = waveEdge * smoothstep(0.08, 0.42, diffMag) * 0.28;
  baseCol += vec3(1.0, 0.64, 0.24) * crackGlow;

  // Subtle cool frosted moonlight halo near active cursor field
  float cursorRim =
    smoothstep(cursorRadius * 0.84, cursorRadius * 0.52, cursorDist) *
    smoothstep(0.03, cursorRadius * 0.52, cursorDist) *
    uCursorActive;
  baseCol += vec3(0.45, 0.7, 0.96) * cursorRim * smoothstep(0.08, 0.38, diffMag) * 0.16;

  // Rolling Yamuna River blue-hour mist along lower terrace edge
  float mistBand = exp(-pow((camUv.y - 0.22) * 14.0, 2.0));
  float mistNoise = fbm(vec2(camUv.x * 5.2 - uTime * 0.04, camUv.y * 8.0 + uTime * 0.01));
  float mistAlpha = mistBand * smoothstep(0.35, 0.78, mistNoise) * 0.16;
  baseCol = mix(baseCol, vec3(0.42, 0.52, 0.66), mistAlpha);

  // Subtle suspended midnight frost & golden dust motes
  vec2 particleGrid = camUv * vec2(32.0, 18.0) - vec2(uTime * 0.055, uTime * 0.13);
  vec2 pid = floor(particleGrid);
  vec2 puv = fract(particleGrid) - 0.5;
  float pr = hash(pid);
  if (pr > 0.935) {
    vec2 pOff = vec2(hash(pid + 3.1) - 0.5, hash(pid + 7.7) - 0.5) * 0.45;
    float pd = length(puv - pOff);
    float glint = smoothstep(0.11, 0.0, pd) * (0.45 + 0.55 * sin(uTime * 2.5 + pr * 40.0));
    vec3 pTint = pr > 0.97 ? vec3(1.0, 0.76, 0.42) : vec3(0.68, 0.84, 1.0);
    baseCol += pTint * glint * 0.52;
  }

  // Smooth warm arch entry glow + portal fade into Section 2 Hero
  if (uDiveProgress > 0.001) {
    float archGlow = exp(-pow(length((camUv - vec2(0.51, 0.43)) * aspectVec) * 2.6, 2.0));
    baseCol += vec3(1.0, 0.68, 0.32) * archGlow * uDiveProgress * 0.48;
    baseCol = mix(baseCol, vec3(0.025, 0.03, 0.045), smoothstep(0.35, 1.0, uDiveProgress));
  }

  // Soft perimeter vignette + subtle film grain
  float vig = 1.0 - smoothstep(0.5, 0.98, length((vUv - 0.5) * vec2(1.18, 1.0))) * 0.24;
  float grain = (hash(vUv * 900.0 + fract(uTime) * 67.0) - 0.5) * 0.013;
  baseCol = baseCol * vig + grain;

  fragColor = vec4(clamp(baseCol, 0.0, 1.0), 1.0);
}
`;

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

export function WorldCanvas3D({ openingProgressRef }: WorldCanvas3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext('webgl2', {
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    if (!gl) return;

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
      uAssembled: gl.getUniformLocation(program, 'uAssembled'),
      uExploded: gl.getUniformLocation(program, 'uExploded'),
      uLoaded: gl.getUniformLocation(program, 'uLoaded'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uImgAspect: gl.getUniformLocation(program, 'uImgAspect'),
      uCursorScreen: gl.getUniformLocation(program, 'uCursorScreen'),
      uCursorActive: gl.getUniformLocation(program, 'uCursorActive'),
      uCursorBoost: gl.getUniformLocation(program, 'uCursorBoost'),
      uExplodeGlobal: gl.getUniformLocation(program, 'uExplodeGlobal'),
      uDiveProgress: gl.getUniformLocation(program, 'uDiveProgress'),
      uCamShift: gl.getUniformLocation(program, 'uCamShift'),
      uZoom: gl.getUniformLocation(program, 'uZoom'),
    };

    const textures: WebGLTexture[] = [];
    let loadedCount = 0;
    let imgAspect = 1376 / 768;
    let disposed = false;

    const loadTexture = (src: string, unit: number) => {
      const img = new Image();
      img.onload = () => {
        if (disposed) return;
        const tex = gl.createTexture();
        if (!tex) return;
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        textures.push(tex);
        if (unit === 0 && img.naturalHeight > 0) {
          imgAspect = img.naturalWidth / img.naturalHeight;
        }
        loadedCount += 1;
      };
      img.src = src;
    };

    loadTexture('/images/taj-igloo-assembled.jpg', 0);
    loadTexture('/images/taj-igloo-exploded.jpg', 1);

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

    let targetCursorX = 0.56;
    let targetCursorY = 0.55;
    let smoothCursorX = 0.56;
    let smoothCursorY = 0.55;
    let cursorPresence = 0;
    let cursorVelocity = 0;
    let lastMoveTime = 0;

    const onPointerMove = (e: PointerEvent) => {
      const nx = clamp01(e.clientX / (window.innerWidth || 1));
      const ny = clamp01(1 - e.clientY / (window.innerHeight || 1));
      const dist = Math.hypot(nx - targetCursorX, ny - targetCursorY);
      cursorVelocity = Math.min(1, cursorVelocity + dist * 6.5);
      targetCursorX = nx;
      targetCursorY = ny;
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
      smoothOpenP = rm ? targetP : smoothOpenP + (targetP - smoothOpenP) * (1 - Math.exp(-dt * 8));

      smoothCursorX += (targetCursorX - smoothCursorX) * (1 - Math.exp(-dt * 10));
      smoothCursorY += (targetCursorY - smoothCursorY) * (1 - Math.exp(-dt * 10));
      cursorVelocity *= Math.exp(-dt * 4.5);

      const idleSeconds = (now - lastMoveTime) / 1000;
      const diveProgress = smoothstep(0.68, 1.0, smoothOpenP);
      const explodeGlobal = smoothstep(0.04, 0.7, smoothOpenP);

      // Keep cursor field responsive while exploring assembled monument; gently fade during Hero entry
      const desiredActive =
        lastMoveTime === 0
          ? 0
          : cursorPresence * (idleSeconds > 5.5 ? 0.35 : 1.0) * (1 - diveProgress);
      smoothActive += (desiredActive - smoothActive) * (1 - Math.exp(-dt * 6.5));

      const zoom = 1.0 + explodeGlobal * 0.065 + diveProgress * 0.72;
      const camShiftX = rm
        ? 0
        : (smoothCursorX - 0.5) * 0.55 * smoothActive + Math.sin(elapsed * 0.4) * 0.14;
      const camShiftY = rm
        ? 0
        : (smoothCursorY - 0.5) * 0.32 * smoothActive + explodeGlobal * 0.22;

      gl.useProgram(program);
      gl.uniform1i(uniforms.uAssembled, 0);
      gl.uniform1i(uniforms.uExploded, 1);
      gl.uniform1f(uniforms.uLoaded, loadedCount >= 2 ? 1 : 0);
      gl.uniform1f(uniforms.uTime, elapsed);
      gl.uniform2f(uniforms.uResolution, width, height);
      gl.uniform1f(uniforms.uImgAspect, imgAspect);
      gl.uniform2f(uniforms.uCursorScreen, smoothCursorX, smoothCursorY);
      gl.uniform1f(uniforms.uCursorActive, rm ? 0 : smoothActive);
      gl.uniform1f(uniforms.uCursorBoost, rm ? 0 : cursorVelocity);
      gl.uniform1f(uniforms.uExplodeGlobal, explodeGlobal);
      gl.uniform1f(uniforms.uDiveProgress, diveProgress);
      gl.uniform2f(uniforms.uCamShift, camShiftX, camShiftY);
      gl.uniform1f(uniforms.uZoom, zoom);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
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
