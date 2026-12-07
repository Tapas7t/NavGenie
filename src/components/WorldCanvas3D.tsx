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

uniform sampler2D uFrameA;
uniform sampler2D uFrameB;
uniform float uFrameBlend;
uniform float uFlightProgress;

uniform float uLoaded;
uniform float uTime;
uniform vec2 uResolution;
uniform float uImgAspect;
uniform vec2 uCursorScreen;
uniform float uCursorActive;
uniform float uDiveProgress; // 0.0 .. 1.0 cloud-parting handoff into Section 2 Hero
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

float fbm5(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.04 + vec2(11.3, 5.7);
    a *= 0.5;
  }
  return v;
}

vec4 renderCloudLayer(vec2 uv, vec2 scale, vec2 drift, float densityThreshold, float softness) {
  vec2 p = uv * scale + drift;
  vec2 warp = vec2(fbm5(p * 0.72), fbm5(p * 0.72 + vec2(4.2, 1.9)));
  float d = fbm5(p + warp * 0.85);
  float alpha = smoothstep(densityThreshold, densityThreshold + softness, d);

  float litSample = fbm5(p + warp * 0.85 + vec2(0.055, 0.085));
  float selfShadow = smoothstep(-0.18, 0.16, litSample - d);
  vec3 shadowCol = vec3(0.11, 0.16, 0.24);
  vec3 silverTop = vec3(0.68, 0.75, 0.85);
  vec3 cloudCol = mix(silverTop, shadowCol, selfShadow);
  return vec4(cloudCol, alpha);
}

// 1:1 aspect-preserving UV mapping centered on the oval airplane window (no distortion)
vec2 toCoverUv(vec2 screenUv) {
  float screenAspect = uResolution.x / max(1.0, uResolution.y);
  vec2 uv = screenUv;
  if (screenAspect > uImgAspect) {
    float scaleY = uImgAspect / screenAspect;
    uv.y = (uv.y - 0.50) * scaleY + 0.50;
  } else {
    float scaleX = screenAspect / uImgAspect;
    uv.x = (uv.x - 0.495) * scaleX + 0.495;
  }
  return uv;
}

// Contrast-Adaptive Sharpening (CAS) to restore 4K micro-contrast without edge ringing
vec3 sampleCrisp(sampler2D tex, vec2 uv, vec2 texel, float sharpAmt) {
  vec3 c = texture(tex, uv).rgb;
  vec3 n = texture(tex, uv + vec2(0.0, texel.y)).rgb;
  vec3 s = texture(tex, uv - vec2(0.0, texel.y)).rgb;
  vec3 e = texture(tex, uv + vec2(texel.x, 0.0)).rgb;
  vec3 w = texture(tex, uv - vec2(texel.x, 0.0)).rgb;
  vec3 minC = min(c, min(min(n, s), min(e, w)));
  vec3 maxC = max(c, max(max(n, s), max(e, w)));
  vec3 amp = clamp(min(minC, 1.0 - maxC) / max(maxC, vec3(0.001)), 0.0, 1.0);
  vec3 wgt = sqrt(amp) * (-0.16 * sharpAmt);
  return clamp((c + (n + s + e + w) * wgt) / (1.0 + 4.0 * wgt), 0.0, 1.0);
}

// Superellipse distance to the aircraft oval window opening (1.0 = inner bezel edge)
float windowOvalDist(vec2 uv) {
  vec2 d = (uv - vec2(0.495, 0.50)) / vec2(0.205, 0.365);
  return pow(pow(abs(d.x), 2.5) + pow(abs(d.y), 2.5), 1.0 / 2.5);
}

void main() {
  if (uLoaded < 0.5) {
    vec3 bg = mix(vec3(0.09, 0.08, 0.07), vec3(0.04, 0.05, 0.07), vUv.y);
    fragColor = vec4(bg, 1.0);
    return;
  }

  // Once cloud/crossfade curtain completes, clear fully transparent to HeroSection
  if (uDiveProgress >= 0.995) {
    fragColor = vec4(0.0, 0.0, 0.0, 0.0);
    return;
  }

  vec2 uv = toCoverUv(vUv);
  vec2 focalCenter = vec2(0.495, 0.50);

  // Compute oval window depth mask: 0.06 = distant scenery, 0.50 = bezel, 0.95 = cabin wall
  vec2 baseZoomUv = (uv - focalCenter) / uZoom + focalCenter;
  float ovalD = windowOvalDist(baseZoomUv);
  float cabinMask = smoothstep(0.96, 1.24, ovalD);
  float bezelMask = smoothstep(0.92, 1.02, ovalD) * (1.0 - smoothstep(1.12, 1.28, ovalD));
  float glassMask = 1.0 - smoothstep(0.92, 1.02, ovalD);

  // Independent layered 3D parallax between cabin wall, metallic rim, and exterior scenery
  float layerDepth = mix(0.08, 0.92, cabinMask) + bezelMask * 0.25;
  vec2 camUv = baseZoomUv - uCamShift * (0.004 + layerDepth * 0.026) * (1.0 - uDiveProgress * 0.8);

  // Subtle 3D perspective barrel depth as the camera approaches and passes through the window
  float radial = dot(vUv - 0.5, vUv - 0.5);
  camUv += (camUv - focalCenter) * radial * (0.035 * cabinMask) * (1.0 - uDiveProgress);

  vec2 clampedUv = clamp(camUv, vec2(0.003), vec2(0.997));

  // Contrast-adaptive sharpened 4K frame sampling + tight crossfade
  vec2 texel = vec2(1.0 / 3840.0, 1.0 / 2160.0);
  vec3 colA = sampleCrisp(uFrameA, clampedUv, texel, 0.90);
  vec3 colB = sampleCrisp(uFrameB, clampedUv, texel, 0.90);
  vec3 baseCol = mix(colA, colB, uFrameBlend);

  // Seamless warm beige cabin wall extension for portrait viewports (prevents edge-clamp streaks)
  float outY = max(-camUv.y, camUv.y - 1.0);
  float outX = max(-camUv.x, camUv.x - 1.0);
  float outAmt = smoothstep(-0.035, 0.055, max(outX, outY));
  if (outAmt > 0.001) {
    float sideLight = smoothstep(0.05, 0.92, vUv.x);
    vec3 cabinLeft = vec3(0.20, 0.16, 0.12);
    vec3 cabinRight = vec3(0.45, 0.37, 0.28);
    float vertShade = 1.0 - 0.25 * abs(vUv.y - 0.5);
    vec3 seamlessCabin = mix(cabinLeft, cabinRight, sideLight) * vertShade;
    baseCol = mix(baseCol, seamlessCabin, outAmt);
  }

  // Subtle diagonal acrylic glass specular sheen strictly inside the oval window
  if (glassMask > 0.01) {
    float sheenCoord = (camUv.x - 0.35) * 1.4 + (camUv.y - 0.5) * 0.7 - uCamShift.x * 0.22;
    float sheen = exp(-pow((sheenCoord - 0.14) * 7.5, 2.0)) * 0.055;
    float cursorSheen = 0.0;
    if (uCursorActive > 0.01) {
      vec2 cursorImg = toCoverUv(uCursorScreen);
      float cDist = length((camUv - cursorImg) * vec2(uImgAspect, 1.0));
      cursorSheen = exp(-pow(cDist * 3.8, 2.0)) * 0.045 * uCursorActive;
    }
    baseCol += vec3(0.95, 0.97, 1.0) * (sheen + cursorSheen) * glassMask * (1.0 - uDiveProgress);
  }

  // Ambient cabin shadow vignette (fades out as window expands full-screen)
  float cabinVig = 1.0 - smoothstep(0.58, 1.05, length((vUv - 0.5) * vec2(1.15, 1.0))) * 0.18 * (1.0 - smoothstep(0.65, 0.9, uFlightProgress));
  baseCol = clamp(baseCol * cabinVig, 0.0, 1.0);

  // Phase 6: Smooth volumetric cloud-parting handoff into HeroSection (uDiveProgress: 0 -> 1)
  if (uDiveProgress <= 0.001) {
    fragColor = vec4(baseCol, 1.0);
    return;
  }

  float screenAspect = uResolution.x / max(1.0, uResolution.y);
  vec2 centered = vUv - vec2(0.50, 0.48);
  vec2 aspectCentered = vec2(centered.x * screenAspect, centered.y);
  float flyScale = 1.0 / (1.0 + uDiveProgress * 0.72);
  vec2 flyUvFar = centered * (0.88 + 0.28 * flyScale) + vec2(0.5);
  vec2 flyUvNear = centered * flyScale * 0.76 + vec2(0.5);

  vec4 farClouds = renderCloudLayer(
    flyUvFar,
    vec2(2.6 * screenAspect, 2.6),
    vec2(-uTime * 0.01, uDiveProgress * 0.06),
    0.36,
    0.34
  );
  vec4 nearClouds = renderCloudLayer(
    flyUvNear,
    vec2(1.8 * screenAspect, 1.8),
    vec2(uTime * 0.013 + 4.2, -uDiveProgress * 0.10),
    0.28,
    0.38
  );

  float combinedNoise = clamp(farClouds.a * 0.55 + nearClouds.a * 0.70, 0.0, 1.0);
  vec3 cloudColor = mix(farClouds.rgb * 1.1, nearClouds.rgb * 1.24, nearClouds.a * 0.7);

  float sceneAlpha = 1.0 - smoothstep(0.08, 0.52, uDiveProgress);
  float cloudSurgeIn = smoothstep(0.0, 0.34, uDiveProgress);
  float centerClear = smoothstep(0.36, 0.96, uDiveProgress + (0.65 - length(aspectCentered)) * 0.38);
  float cloudCurtainAlpha = cloudSurgeIn * (1.0 - centerClear) * clamp(0.42 + combinedNoise * 0.80, 0.0, 1.0);
  cloudCurtainAlpha *= (1.0 - smoothstep(0.84, 1.0, uDiveProgress));

  vec3 outRgb = mix(baseCol, cloudColor, clamp(cloudCurtainAlpha / max(0.001, max(sceneAlpha, cloudCurtainAlpha)), 0.0, 1.0));
  float outAlpha = clamp(max(sceneAlpha, cloudCurtainAlpha), 0.0, 1.0);

  fragColor = vec4(clamp(outRgb, 0.0, 1.0), outAlpha);
}
`;

const TOTAL_FRAMES = 190;
const FRAME_PATHS = Array.from(
  { length: TOTAL_FRAMES },
  (_, i) => `/airplane-window/ezgif-frame-${String(i + 1).padStart(3, '0')}.jpg`
);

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
  const startImgRef = useRef<HTMLImageElement>(null);
  const fallbackImgRef = useRef<HTMLImageElement>(null);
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
        const img = fallbackImgRef.current;
        if (!img) return;
        const idx = Math.min(
          TOTAL_FRAMES - 1,
          Math.max(0, Math.round(smoothstep(0.08, 0.72, p) * (TOTAL_FRAMES - 1)))
        );
        const nextSrc = FRAME_PATHS[idx];
        if (img.dataset.src !== nextSrc) {
          img.dataset.src = nextSrc;
          img.src = nextSrc;
        }
        const expand = smoothstep(0.66, 0.88, p);
        const fade = 1 - smoothstep(0.84, 0.99, p);
        img.style.transform = `perspective(1200px) scale(${1.04 + p * 0.35 + expand * 1.3})`;
        img.style.opacity = String(fade);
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
      uFrameA: gl.getUniformLocation(program, 'uFrameA'),
      uFrameB: gl.getUniformLocation(program, 'uFrameB'),
      uFrameBlend: gl.getUniformLocation(program, 'uFrameBlend'),
      uFlightProgress: gl.getUniformLocation(program, 'uFlightProgress'),
      uLoaded: gl.getUniformLocation(program, 'uLoaded'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uImgAspect: gl.getUniformLocation(program, 'uImgAspect'),
      uCursorScreen: gl.getUniformLocation(program, 'uCursorScreen'),
      uCursorActive: gl.getUniformLocation(program, 'uCursorActive'),
      uDiveProgress: gl.getUniformLocation(program, 'uDiveProgress'),
      uCamShift: gl.getUniformLocation(program, 'uCamShift'),
      uZoom: gl.getUniformLocation(program, 'uZoom'),
    };

    const createFrameTexture = (unit: number) => {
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

    const texA = createFrameTexture(0);
    const texB = createFrameTexture(1);
    const frameCache = new Map<number, ImageBitmap>();
    const inFlight = new Map<number, AbortController>();
    let firstFrameReady = false;
    let imgAspect = 3840 / 2160;
    let disposed = false;
    let lastUploadedA = -1;
    let lastUploadedB = -1;

    const WINDOW_RADIUS = 22;
    const EVICT_RADIUS = 32;
    const MAX_CONCURRENT = 10;

    const requestFrame = (idx: number) => {
      if (disposed || idx < 0 || idx >= TOTAL_FRAMES) return;
      if (frameCache.has(idx) || inFlight.has(idx)) return;
      if (inFlight.size >= MAX_CONCURRENT) return;

      const controller = new AbortController();
      inFlight.set(idx, controller);
      fetch(FRAME_PATHS[idx], { signal: controller.signal })
        .then((res) => res.blob())
        .then((blob) => createImageBitmap(blob, { imageOrientation: 'flipY' }))
        .then((bitmap) => {
          inFlight.delete(idx);
          if (disposed) {
            bitmap.close();
            return;
          }
          frameCache.set(idx, bitmap);
          if (idx === 0 && bitmap.height > 0) {
            imgAspect = bitmap.width / bitmap.height;
            firstFrameReady = true;
          }
        })
        .catch(() => {
          inFlight.delete(idx);
        });
    };

    const syncWindow = (centerIdx: number) => {
      requestFrame(0);
      requestFrame(centerIdx);
      for (let d = 1; d <= WINDOW_RADIUS; d += 1) {
        if (centerIdx + d < TOTAL_FRAMES) requestFrame(centerIdx + d);
        if (centerIdx - d >= 0) requestFrame(centerIdx - d);
      }
      for (const [k, ctrl] of inFlight.entries()) {
        if (k !== 0 && Math.abs(k - centerIdx) > EVICT_RADIUS) {
          ctrl.abort();
          inFlight.delete(k);
        }
      }
      for (const [k, bmp] of frameCache.entries()) {
        if (k !== 0 && Math.abs(k - centerIdx) > EVICT_RADIUS) {
          bmp.close();
          frameCache.delete(k);
        }
      }
    };

    syncWindow(0);

    const resolveLoadedFrame = (targetIdx: number): number => {
      if (frameCache.has(targetIdx)) return targetIdx;
      for (let d = 1; d < TOTAL_FRAMES; d += 1) {
        if (targetIdx - d >= 0 && frameCache.has(targetIdx - d)) return targetIdx - d;
        if (targetIdx + d < TOTAL_FRAMES && frameCache.has(targetIdx + d)) return targetIdx + d;
      }
      return 0;
    };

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
      const dampSpeed = smoothOpenP > 0.5 ? 5.8 : 7.5;
      smoothOpenP = rm ? targetP : smoothOpenP + (targetP - smoothOpenP) * (1 - Math.exp(-dt * dampSpeed));

      smoothCursorX += (targetCursorX - smoothCursorX) * (1 - Math.exp(-dt * 10));
      smoothCursorY += (targetCursorY - smoothCursorY) * (1 - Math.exp(-dt * 10));

      const idleSeconds = (now - lastMoveTime) / 1000;

      // Phase 1 (0..0.10): Initial cabin reveal (first 4K frame crisp at 1.02x)
      // Phase 2-4 (0.06..0.64): Camera approach + 238-frame aerial flight sequence
      // Phase 5 (0.58..0.82): Balanced window expansion (caps zoom to preserve 4K detail)
      // Phase 6 (0.70..1.0): Smooth Hero reveal via volumetric cloud parting
      const flightProgress = smoothstep(0.06, 0.66, smoothOpenP);
      const approachZoom = smoothstep(0.0, 0.58, smoothOpenP);
      const expandZoom = smoothstep(0.58, 0.82, smoothOpenP);
      const diveProgress = smoothstep(0.70, 1.0, smoothOpenP);

      const framePos = flightProgress * (TOTAL_FRAMES - 1);
      const rawA = Math.floor(framePos);
      const rawB = Math.min(TOTAL_FRAMES - 1, rawA + 1);
      const frameBlend = smoothstep(0.38, 0.62, framePos - rawA);

      syncWindow(rawA);

      if (firstFrameReady) {
        const idxA = resolveLoadedFrame(rawA);
        const idxB = resolveLoadedFrame(rawB);
        const bmpA = frameCache.get(idxA);
        const bmpB = frameCache.get(idxB);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        if (texA && bmpA && idxA !== lastUploadedA) {
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, texA);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmpA);
          lastUploadedA = idxA;
        }
        if (texB && bmpB && idxB !== lastUploadedB) {
          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, texB);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmpB);
          lastUploadedB = idxB;
        }
      }

      if (startImgRef.current) {
        const startFade = 1 - smoothstep(0.01, 0.06, smoothOpenP);
        startImgRef.current.style.opacity = String(startFade);
      }

      const desiredActive =
        lastMoveTime === 0
          ? 0
          : cursorPresence * (idleSeconds > 5.0 ? 0.3 : 1.0) * (1 - diveProgress);
      smoothActive += (desiredActive - smoothActive) * (1 - Math.exp(-dt * 6.5));

      // Responsive base scale: keeps 0% crisp & caps Phase 5 zoom (~2.42x) to preserve 4K detail
      const screenAspect = width / Math.max(1, height);
      const portraitFit = mix(1.02, 0.58, smoothstep(1.05, 0.45, screenAspect));
      const expandTarget = mix(2.42, 3.10, smoothstep(1.05, 0.45, screenAspect));
      const zoom = portraitFit + approachZoom * 0.28 + expandZoom * (expandTarget - portraitFit - 0.28);

      const camShiftX = rm
        ? 0
        : (smoothCursorX - 0.5) * 0.45 * smoothActive + Math.sin(elapsed * 0.35) * 0.08;
      const camShiftY = rm
        ? 0
        : (smoothCursorY - 0.5) * 0.28 * smoothActive;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      gl.uniform1i(uniforms.uFrameA, 0);
      gl.uniform1i(uniforms.uFrameB, 1);
      gl.uniform1f(uniforms.uFrameBlend, frameBlend);
      gl.uniform1f(uniforms.uFlightProgress, flightProgress);
      gl.uniform1f(uniforms.uLoaded, firstFrameReady ? 1 : 0);
      gl.uniform1f(uniforms.uTime, elapsed);
      gl.uniform2f(uniforms.uResolution, width, height);
      gl.uniform1f(uniforms.uImgAspect, imgAspect);
      gl.uniform2f(uniforms.uCursorScreen, smoothCursorX, smoothCursorY);
      gl.uniform1f(uniforms.uCursorActive, rm ? 0 : smoothActive);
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
      inFlight.forEach((ctrl) => ctrl.abort());
      inFlight.clear();
      frameCache.forEach((bmp) => bmp.close());
      frameCache.clear();
      if (texA) gl.deleteTexture(texA);
      if (texB) gl.deleteTexture(texB);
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
        <img
          ref={fallbackImgRef}
          src={FRAME_PATHS[0]}
          alt=""
          className="h-full w-full object-cover will-change-transform"
        />
      ) : (
        <>
          <canvas ref={canvasRef} className="block h-full w-full" />
          {/* Exact native 4K starting image at 0% scroll (fades seamlessly into 3D WebGL on scroll) */}
          <img
            ref={startImgRef}
            src={FRAME_PATHS[0]}
            alt=""
            decoding="async"
            className="hidden md:block absolute inset-0 h-full w-full object-cover pointer-events-none select-none will-change-opacity"
          />
        </>
      )}
    </div>
  );
}
