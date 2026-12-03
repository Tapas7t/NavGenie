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

uniform sampler2D uStage0;
uniform sampler2D uStage1;
uniform sampler2D uStage2;
uniform sampler2D uStage3;
uniform sampler2D uStage4;
uniform sampler2D uStage5;

uniform float uLoaded;
uniform float uTime;
uniform vec2 uResolution;
uniform float uImgAspect;
uniform vec2 uCursorScreen;
uniform float uCursorActive;
uniform float uStagePos;     // continuous 0.0 .. 5.0
uniform float uDiveProgress; // 0.0 .. 1.0 volumetric cloud curtain flight into Section 2 Hero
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

// 5-octave smooth noise for billowing volumetric cloud puffs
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

// Volumetric real night cloud density + directional top moonlight self-shadowing
vec4 renderCloudLayer(vec2 uv, vec2 scale, vec2 drift, float densityThreshold, float softness) {
  vec2 p = uv * scale + drift;
  vec2 warp = vec2(fbm5(p * 0.72), fbm5(p * 0.72 + vec2(4.2, 1.9)));
  float d = fbm5(p + warp * 0.85);
  float alpha = smoothstep(densityThreshold, densityThreshold + softness, d);

  float litSample = fbm5(p + warp * 0.85 + vec2(0.055, 0.085));
  float selfShadow = smoothstep(-0.18, 0.16, litSample - d);
  vec3 shadowCol = vec3(0.07, 0.12, 0.21);
  vec3 silverTop = vec3(0.46, 0.58, 0.74);
  vec3 cloudCol = mix(silverTop, shadowCol, selfShadow);
  return vec4(cloudCol, alpha);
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

vec3 sampleStage(int idx, vec2 uv) {
  if (idx <= 0) return texture(uStage0, uv).rgb;
  if (idx == 1) return texture(uStage1, uv).rgb;
  if (idx == 2) return texture(uStage2, uv).rgb;
  if (idx == 3) return texture(uStage3, uv).rgb;
  if (idx == 4) return texture(uStage4, uv).rgb;
  return texture(uStage5, uv).rgb;
}

float approxDepth(vec2 uv) {
  float rightForeground = smoothstep(0.68, 0.92, uv.x) * (1.0 - smoothstep(0.75, 0.98, uv.y));
  float mainMonument = smoothstep(0.22, 0.78, uv.x) * (1.0 - smoothstep(0.65, 0.92, uv.y));
  float domePeak = exp(-pow((uv.x - 0.56) * 4.5, 2.0) - pow((uv.y - 0.65) * 3.8, 2.0));
  return clamp(0.12 + mainMonument * 0.42 + domePeak * 0.22 + rightForeground * 0.68, 0.0, 1.0);
}

void main() {
  if (uLoaded < 0.5) {
    vec3 bg = mix(vec3(0.02, 0.04, 0.08), vec3(0.01, 0.02, 0.045), vUv.y);
    fragColor = vec4(bg, 1.0);
    return;
  }

  // Once the cloud curtain completely parts at dive >= 0.995, clear fully transparent to Hero
  if (uDiveProgress >= 0.995) {
    fragColor = vec4(0.0, 0.0, 0.0, 0.0);
    return;
  }

  vec2 uv = toCoverUv(vUv);
  vec2 cursorImg = toCoverUv(uCursorScreen);

  // Low-angle 2.5D depth parallax & smooth camera push toward glowing central arch
  vec2 focalCenter = mix(vec2(0.54, 0.46), vec2(0.51, 0.43), uDiveProgress);
  float dHint = approxDepth(uv);
  vec2 camUv = (uv - focalCenter) / uZoom + focalCenter;
  camUv -= uCamShift * (0.008 + dHint * 0.024) * (1.0 - uDiveProgress * 0.75);

  // Mirror water pool shimmer strictly below Charbagh horizon (~0.175)
  float waterMask = 1.0 - smoothstep(0.155, 0.185, camUv.y);
  if (waterMask > 0.001) {
    float rip1 = sin(camUv.y * 230.0 - uTime * 2.2 + camUv.x * 16.0) * 0.0014;
    float rip2 = cos(camUv.y * 140.0 + uTime * 1.6 - camUv.x * 24.0) * 0.0009;
    camUv.x += (rip1 + rip2) * waterMask * (0.45 + 0.55 * (1.0 - camUv.y / 0.185));
    camUv.y += rip1 * 0.45 * waterMask;
  }

  vec2 clampedUv = clamp(camUv, vec2(0.002), vec2(0.998));

  // Smooth continuous 6-stage piece-by-piece progression (0.0 -> 5.0)
  float s = clamp(uStagePos, 0.0, 5.0);
  int idxA = int(floor(s));
  int idxB = min(5, idxA + 1);
  float blend = smoothstep(0.0, 1.0, fract(s));

  vec3 colA = sampleStage(idxA, clampedUv);
  vec3 colB = sampleStage(idxB, clampedUv);
  vec3 baseCol = mix(colA, colB, blend);

  // Subtle luminous seam breath across freshly cracked edges
  float seamDiff = length(colB - colA);
  float seamPulse = 4.0 * blend * (1.0 - blend) * smoothstep(0.06, 0.35, seamDiff);
  baseCol += vec3(1.0, 0.66, 0.28) * seamPulse * 0.18;

  // CURSOR INTERACTION: Brightness-only architectural moonlight spotlight (no hover explode)
  if (uCursorActive > 0.001) {
    vec2 aspectVec = vec2(uImgAspect, 1.0);
    float cDist = length((camUv - cursorImg) * aspectVec);
    float mirrorDist = length((camUv - vec2(cursorImg.x, 0.34 - cursorImg.y)) * aspectVec);
    float spot = exp(-pow(cDist * 4.4, 2.0)) * uCursorActive;
    float waterSpot = exp(-pow(mirrorDist * 4.8, 2.0)) * uCursorActive * waterMask;

    float lum = dot(baseCol, vec3(0.299, 0.587, 0.114));
    float detailBoost = smoothstep(0.03, 0.55, lum);
    baseCol += baseCol * spot * (0.34 + 0.42 * detailBoost);
    baseCol += vec3(0.55, 0.72, 0.96) * spot * detailBoost * 0.10;
    baseCol += baseCol * waterSpot * 0.35;
  }

  // Persistent subtle Section 1 clouds (upper night cumulus + low Yamuna riverbank plumes)
  float explodeFactor = clamp(uStagePos / 5.0, 0.0, 1.0);
  float luma = dot(baseCol, vec3(0.299, 0.587, 0.114));
  float bgFade = 1.0 - smoothstep(0.0, 0.42, uDiveProgress);

  if (bgFade > 0.01) {
    float skyZone = smoothstep(0.32, 0.72, camUv.y) * (1.0 - smoothstep(0.84, 1.0, camUv.y));
    float skyVisibility = 1.0 - smoothstep(0.14, 0.32, luma);
    if (skyZone * skyVisibility > 0.01) {
      vec4 skyClouds = renderCloudLayer(camUv, vec2(3.6, 5.2), vec2(-uTime * 0.008, uTime * 0.002), 0.50, 0.28);
      baseCol = mix(baseCol, skyClouds.rgb, skyClouds.a * skyZone * skyVisibility * 0.56 * bgFade);
    }

    float bankHeight = exp(-pow((camUv.y - 0.235) * 9.5, 2.0));
    if (bankHeight > 0.015) {
      float bankFlanks = smoothstep(0.52, 0.10, camUv.x) + smoothstep(0.76, 0.98, camUv.x) * 0.65;
      vec4 bankClouds = renderCloudLayer(camUv, vec2(4.4, 7.5), vec2(-uTime * 0.014 + 2.1, -uTime * 0.003), 0.44, 0.30);
      vec3 warmBankCloud = mix(bankClouds.rgb, vec3(0.76, 0.56, 0.36), explodeFactor * 0.35 * smoothstep(0.0, 0.5, camUv.x));
      float bankAlpha = bankClouds.a * bankHeight * clamp(bankFlanks, 0.16, 1.0) * (0.48 + explodeFactor * 0.22) * bgFade;
      baseCol = mix(baseCol, warmBankCloud, clamp(bankAlpha, 0.0, 0.78));
    }

    if (waterMask > 0.01) {
      float refVis = (1.0 - smoothstep(0.08, 0.26, luma)) * waterMask;
      if (refVis > 0.01) {
        vec2 refUv = vec2(camUv.x, 0.36 - camUv.y);
        vec4 refClouds = renderCloudLayer(refUv, vec2(3.8, 5.6), vec2(-uTime * 0.01 + 1.0, uTime * 0.002), 0.48, 0.28);
        baseCol = mix(baseCol, refClouds.rgb * 0.75, refClouds.a * refVis * 0.36 * bgFade);
      }
    }
  }

  // Subtle suspended midnight frost & golden dust motes
  vec2 particleGrid = camUv * vec2(32.0, 18.0) - vec2(uTime * 0.05, uTime * 0.12);
  vec2 pid = floor(particleGrid);
  vec2 puv = fract(particleGrid) - 0.5;
  float pr = hash(pid);
  if (pr > 0.94) {
    vec2 pOff = vec2(hash(pid + 3.1) - 0.5, hash(pid + 7.7) - 0.5) * 0.45;
    float pd = length(puv - pOff);
    float glint = smoothstep(0.10, 0.0, pd) * (0.45 + 0.55 * sin(uTime * 2.4 + pr * 40.0));
    vec3 pTint = pr > 0.97 ? vec3(1.0, 0.76, 0.42) : vec3(0.68, 0.84, 1.0);
    baseCol += pTint * glint * 0.45 * (1.0 - uDiveProgress * 0.6);
  }

  // Soft perimeter vignette & fine film grain on Section 1 monument base
  float vig = 1.0 - smoothstep(0.5, 0.98, length((vUv - 0.5) * vec2(1.18, 1.0))) * 0.22;
  float grain = (hash(vUv * 920.0 + fract(uTime) * 67.0) - 0.5) * 0.012;
  baseCol = clamp(baseCol * vig + grain, 0.0, 1.0);

  // ─── OPTION 1: Volumetric Cloud-Flight Curtain Into Hero (uDiveProgress: 0 -> 1) ───
  if (uDiveProgress <= 0.001) {
    fragColor = vec4(baseCol, 1.0);
    return;
  }

  // Slow billowing radial flight coordinates
  float screenAspect = uResolution.x / max(1.0, uResolution.y);
  vec2 centered = vUv - vec2(0.51, 0.48);
  vec2 aspectCentered = vec2(centered.x * screenAspect, centered.y);
  float flyScale = 1.0 / (1.0 + uDiveProgress * 0.78);
  vec2 flyUvFar = centered * (0.88 + 0.30 * flyScale) + vec2(0.5);
  vec2 flyUvNear = centered * flyScale * 0.76 + vec2(0.5);

  // Two opposing slow billowing volumetric cloud banks surging inward, then gently parting
  vec4 farClouds = renderCloudLayer(
    flyUvFar,
    vec2(2.8 * screenAspect, 2.8),
    vec2(-uTime * 0.011, uDiveProgress * 0.07),
    0.34,
    0.34
  );
  vec4 nearClouds = renderCloudLayer(
    flyUvNear,
    vec2(1.9 * screenAspect, 1.9),
    vec2(uTime * 0.014 + 5.4, -uDiveProgress * 0.11),
    0.26,
    0.38
  );

  // Warm golden sanctum glow lingering in cloud cores early in flight -> crisp misty slate near Hero
  float warmPhase = 1.0 - smoothstep(0.15, 0.72, uDiveProgress);
  float centerCoreGlow = exp(-pow(length(aspectCentered) * 2.2, 2.0)) * warmPhase;
  vec3 cloudColor = mix(farClouds.rgb * 1.15, nearClouds.rgb * 1.32, nearClouds.a * 0.72);
  cloudColor = mix(cloudColor, vec3(0.95, 0.68, 0.38), centerCoreGlow * 0.52);

  // Subtle moonlight rim contrast across billowing cumulus contours
  float combinedNoise = clamp(farClouds.a * 0.6 + nearClouds.a * 0.75, 0.0, 1.0);

  // Envelope:
  // - Monument backdrop fades out smoothly once clouds thicken (0.10 -> 0.48) so Hero shows underneath
  float tajAlpha = 1.0 - smoothstep(0.10, 0.48, uDiveProgress);

  // - Cloud curtain surges full across view (0.0 -> 0.40), then parts cleanly from center outward (0.40 -> 1.0)
  float cloudSurgeIn = smoothstep(0.0, 0.36, uDiveProgress);
  float centerClear = smoothstep(0.38, 0.96, uDiveProgress + (0.65 - length(aspectCentered)) * 0.38);
  float cloudCurtainAlpha = cloudSurgeIn * (1.0 - centerClear) * clamp(0.45 + combinedNoise * 0.85, 0.0, 1.0);
  cloudCurtainAlpha *= (1.0 - smoothstep(0.84, 1.0, uDiveProgress));

  // Composite Taj Mahal base underneath -> volumetric cloud curtain on top -> transparent over Hero!
  vec3 outRgb = mix(baseCol, cloudColor, clamp(cloudCurtainAlpha / max(0.001, max(tajAlpha, cloudCurtainAlpha)), 0.0, 1.0));
  float outAlpha = clamp(max(tajAlpha, cloudCurtainAlpha), 0.0, 1.0);

  fragColor = vec4(clamp(outRgb, 0.0, 1.0), outAlpha);
}
`;

const STAGE_PATHS = [
  '/images/taj-igloo-assembled.jpg',
  '/images/taj-stage-1-20pct.jpg',
  '/images/taj-stage-2-40pct.jpg',
  '/images/taj-stage-3-65pct.jpg',
  '/images/taj-stage-4-80pct.jpg',
  '/images/taj-igloo-exploded.jpg',
];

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
      alpha: true,
      premultipliedAlpha: false,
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

    const stageUniforms = STAGE_PATHS.map((_, idx) =>
      gl.getUniformLocation(program, `uStage${idx}`)
    );
    const uniforms = {
      uLoaded: gl.getUniformLocation(program, 'uLoaded'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uImgAspect: gl.getUniformLocation(program, 'uImgAspect'),
      uCursorScreen: gl.getUniformLocation(program, 'uCursorScreen'),
      uCursorActive: gl.getUniformLocation(program, 'uCursorActive'),
      uStagePos: gl.getUniformLocation(program, 'uStagePos'),
      uDiveProgress: gl.getUniformLocation(program, 'uDiveProgress'),
      uCamShift: gl.getUniformLocation(program, 'uCamShift'),
      uZoom: gl.getUniformLocation(program, 'uZoom'),
    };

    const textures: WebGLTexture[] = [];
    let loadedCount = 0;
    let imgAspect = 1376 / 768;
    let disposed = false;

    STAGE_PATHS.forEach((src, unit) => {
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
    });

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
      const dampSpeed = smoothOpenP > 0.5 ? 5.2 : 8.5;
      smoothOpenP = rm ? targetP : smoothOpenP + (targetP - smoothOpenP) * (1 - Math.exp(-dt * dampSpeed));

      smoothCursorX += (targetCursorX - smoothCursorX) * (1 - Math.exp(-dt * 10));
      smoothCursorY += (targetCursorY - smoothCursorY) * (1 - Math.exp(-dt * 10));

      const idleSeconds = (now - lastMoveTime) / 1000;
      const explodeProgress = smoothstep(0.03, 0.56, smoothOpenP);
      const diveProgress = smoothstep(0.54, 1.0, smoothOpenP);
      const stagePos = explodeProgress * 5.0;

      const desiredActive =
        lastMoveTime === 0
          ? 0
          : cursorPresence * (idleSeconds > 5.0 ? 0.3 : 1.0) * (1 - diveProgress);
      smoothActive += (desiredActive - smoothActive) * (1 - Math.exp(-dt * 6.5));

      const zoom = 1.0 + explodeProgress * 0.055 + diveProgress * 0.55;
      const camShiftX = rm
        ? 0
        : (smoothCursorX - 0.5) * 0.45 * smoothActive + Math.sin(elapsed * 0.4) * 0.14;
      const camShiftY = rm
        ? 0
        : (smoothCursorY - 0.5) * 0.28 * smoothActive + explodeProgress * 0.22;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      stageUniforms.forEach((loc, idx) => gl.uniform1i(loc, idx));
      gl.uniform1f(uniforms.uLoaded, loadedCount >= STAGE_PATHS.length ? 1 : 0);
      gl.uniform1f(uniforms.uTime, elapsed);
      gl.uniform2f(uniforms.uResolution, width, height);
      gl.uniform1f(uniforms.uImgAspect, imgAspect);
      gl.uniform2f(uniforms.uCursorScreen, smoothCursorX, smoothCursorY);
      gl.uniform1f(uniforms.uCursorActive, rm ? 0 : smoothActive);
      gl.uniform1f(uniforms.uStagePos, stagePos);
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
      className="fixed inset-0 z-20 overflow-hidden pointer-events-none"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
