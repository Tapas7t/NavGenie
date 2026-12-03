import { useEffect, useRef } from 'react';

interface HeroBillboard3DProps {
  revealProgress: number;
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

uniform sampler2D uTex;
uniform float uLoaded;
uniform float uTime;
uniform vec2 uResolution;
uniform float uImgAspect;
uniform vec2 uCamShift;
uniform float uReveal;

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
  float a = 0.52;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02 + vec2(9.2, 4.1);
    a *= 0.5;
  }
  return v;
}

// Responsive cover framing: desktop shows full panorama; portrait phones center cleanly on EXPLORE INDIA + hiker
vec2 toCoverUv(vec2 screenUv) {
  float screenAspect = uResolution.x / max(1.0, uResolution.y);
  vec2 uv = screenUv;
  if (screenAspect > uImgAspect) {
    float scaleY = uImgAspect / screenAspect;
    uv.y = (uv.y - 0.52) * scaleY + 0.52;
  } else {
    float scaleX = screenAspect / uImgAspect;
    float focusX = mix(0.5, 0.795, clamp((1.25 - screenAspect) / 0.75, 0.0, 1.0));
    uv.x = (uv.x - focusX) * scaleX + focusX;
  }
  return uv;
}

// Pseudo-3D depth map: foreground boulders & hiker closest -> EXPLORE INDIA ridge mid -> distant valleys farthest
float approxDepth(vec2 uv) {
  float fgRocks = smoothstep(0.45, 0.05, uv.y) * smoothstep(0.42, 0.85, uv.x);
  float leftPeak = exp(-pow((uv.x - 0.22) * 5.0, 2.0)) * smoothstep(0.52, 0.2, uv.y);
  float ridgeSign = exp(-pow((uv.x - 0.74) * 5.2, 2.0) - pow((uv.y - 0.60) * 6.0, 2.0));
  return clamp(0.10 + ridgeSign * 0.38 + leftPeak * 0.65 + fgRocks * 0.85, 0.0, 1.0);
}

void main() {
  if (uLoaded < 0.5) {
    fragColor = vec4(0.03, 0.035, 0.05, 1.0);
    return;
  }

  vec2 uv = toCoverUv(vUv);

  // Subtle 2.5D depth parallax + gentle entrance breath matching cloud exit
  float dHint = approxDepth(uv);
  float breatheZoom = 1.015 + (1.0 - uReveal) * 0.04 + sin(uTime * 0.22) * 0.004;
  vec2 focal = vec2(0.68, 0.52);
  vec2 camUv = (uv - focal) / breatheZoom + focal;
  camUv -= uCamShift * (0.004 + dHint * 0.018);
  camUv = clamp(camUv, vec2(0.002), vec2(0.998));

  vec3 col = texture(uTex, camUv).rgb;

  // Living sunlit valley mist drifting slowly through pine ravine & curling over billboard plinth base
  float ravineBand = exp(-pow((camUv.y - 0.44) * 8.5, 2.0)) * smoothstep(0.22, 0.78, camUv.x);
  if (ravineBand > 0.015) {
    vec2 w = vec2(fbm(camUv * 3.5 + vec2(uTime * 0.018, 0.0)), fbm(camUv * 3.5 + vec2(3.1, uTime * 0.01)));
    float mist = fbm(camUv * vec2(4.2, 7.0) + w * 0.75 + vec2(-uTime * 0.022, uTime * 0.004));
    float alpha = smoothstep(0.42, 0.76, mist) * ravineBand * 0.34;
    col = mix(col, vec3(0.84, 0.82, 0.74), alpha);
  }

  // Subtle upper-right sunlight dust motes floating across mountain ridge
  vec2 pGrid = camUv * vec2(26.0, 15.0) - vec2(uTime * 0.045, uTime * 0.07);
  vec2 pid = floor(pGrid);
  vec2 puv = fract(pGrid) - 0.5;
  float pr = hash(pid);
  if (pr > 0.945 && camUv.y > 0.32) {
    vec2 pOff = vec2(hash(pid + 2.3) - 0.5, hash(pid + 5.7) - 0.5) * 0.45;
    float d = length(puv - pOff);
    float glint = smoothstep(0.11, 0.0, d) * (0.4 + 0.6 * sin(uTime * 2.1 + pr * 30.0));
    col += vec3(1.0, 0.88, 0.66) * glint * 0.28;
  }

  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export function HeroBillboard3D({ revealProgress }: HeroBillboard3DProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const revealRef = useRef(revealProgress);
  revealRef.current = revealProgress;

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

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        gl.deleteShader(s);
        return null;
      }
      return s;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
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
    const loc = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      uTex: gl.getUniformLocation(program, 'uTex'),
      uLoaded: gl.getUniformLocation(program, 'uLoaded'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uImgAspect: gl.getUniformLocation(program, 'uImgAspect'),
      uCamShift: gl.getUniformLocation(program, 'uCamShift'),
      uReveal: gl.getUniformLocation(program, 'uReveal'),
    };

    let tex: WebGLTexture | null = null;
    let loaded = 0;
    let imgAspect = 1376 / 768;
    let disposed = false;

    const img = new Image();
    img.onload = () => {
      if (disposed) return;
      tex = gl.createTexture();
      if (!tex) return;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      if (img.naturalHeight > 0) imgAspect = img.naturalWidth / img.naturalHeight;
      loaded = 1;
    };
    img.src = '/images/hero-mountain-explore.jpg';

    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.01 }
    );
    io.observe(container);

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
    const start = performance.now();
    let rafId = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const rev = revealRef.current;
      if (!isVisible || rev <= 0.005) return;

      const rm = reduceMotion.matches;
      const elapsed = rm ? 0 : (now - start) / 1000;
      smoothPX += (pointerX - smoothPX) * 0.055;
      smoothPY += (pointerY - smoothPY) * 0.055;

      gl.useProgram(program);
      gl.uniform1i(uniforms.uTex, 0);
      gl.uniform1f(uniforms.uLoaded, loaded);
      gl.uniform1f(uniforms.uTime, elapsed);
      gl.uniform2f(uniforms.uResolution, width, height);
      gl.uniform1f(uniforms.uImgAspect, imgAspect);
      gl.uniform2f(uniforms.uCamShift, rm ? 0 : smoothPX, rm ? 0 : smoothPY);
      gl.uniform1f(uniforms.uReveal, rev);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      if (tex) gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
