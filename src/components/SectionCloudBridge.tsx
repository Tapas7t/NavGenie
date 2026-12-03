import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface SectionCloudBridgeProps {
  heroSectionRef: React.RefObject<HTMLElement | null>;
  onLightZoneChange?: (light: boolean) => void;
}

const VERT_SRC = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Sunlit billowing volumetric white cumulus veil (White Desert Hero -> Section 3 transition)
const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uProgress;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.52;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.04 + vec2(1.7, 9.2);
    a *= 0.50;
  }
  return v;
}

void main() {
  float aspect = uRes.x / max(1.0, uRes.y);
  vec2 uv = vUv;
  vec2 st = vec2((uv.x - 0.5) * aspect + 0.5, uv.y);

  // Continuous 3-phase transition envelope synced to Hero-unpin & Discover-pin bounds:
  // 0.00 -> 0.18 : Clouds surge rapidly from bottom across pinned Hero BEFORE unpinning
  // 0.17 -> 0.68 : Luminous opaque white-out cloud veil locks seamlessly across section swap
  // 0.68 -> 1.00 : Clouds thin & lift cleanly to reveal Spiti Valley + rising Discover title
  float surge = smoothstep(0.0, 0.18, uProgress);
  float peakLock = smoothstep(0.15, 0.21, uProgress) * (1.0 - smoothstep(0.67, 0.76, uProgress));
  float clearOut = smoothstep(0.68, 1.0, uProgress);

  // Domain-warped organic cumulus density layers moving gently up & across
  vec2 driftA = vec2(uTime * 0.018, -uProgress * 0.92);
  vec2 driftB = vec2(-uTime * 0.014, -uProgress * 1.28);

  float warp = fbm(st * 1.9 + driftA * 0.6);
  float billowMain = fbm(st * vec2(2.3, 2.0) + vec2(warp * 0.65, 0.0) + driftA);
  float billowFine = fbm(st * vec2(4.6, 3.8) + driftB);
  float cumulus = clamp(billowMain * 0.68 + billowFine * 0.38, 0.0, 1.0);

  // Bottom-up billowing wavefront during Surge
  float frontY = mix(-0.32, 1.48, surge);
  float riseMask = smoothstep(frontY + 0.28, frontY - 0.34, uv.y - (cumulus - 0.5) * 0.55);

  // Parting envelope during Reveal (clears upper sky & center first, leaving brief soft bottom mist)
  float radialClear = length((st - vec2(0.5, 0.54)) * vec2(0.72, 1.05));
  float clearThreshold = mix(-0.35, 1.45, clearOut);
  float partMask = smoothstep(clearThreshold - 0.32, clearThreshold + 0.36, radialClear * 0.55 + (1.0 - uv.y) * 0.38 + (cumulus - 0.48) * 0.55);
  float endFade = 1.0 - smoothstep(0.88, 1.0, uProgress);

  float density = mix(riseMask, partMask, smoothstep(0.64, 0.72, uProgress));
  density = max(density, peakLock) * endFade;

  // Volumetric cumulus shading: luminous white tops + cool silver-ice vapor creases
  float highlightNoise = fbm(st * 2.4 + vec2(0.06, 0.12) + driftA);
  float selfShadow = clamp((cumulus - highlightNoise) * 2.2 + 0.62, 0.0, 1.0);

  vec3 cloudShadow = vec3(0.82, 0.86, 0.91);
  vec3 cloudBody = vec3(0.955, 0.966, 0.980);
  vec3 cloudBright = vec3(1.0, 0.998, 0.994);

  vec3 col = mix(cloudShadow, cloudBody, smoothstep(0.18, 0.62, selfShadow));
  col = mix(col, cloudBright, smoothstep(0.55, 0.92, cumulus * 0.65 + peakLock * 0.45));

  float alpha = clamp(smoothstep(0.04, 0.78, density + cumulus * 0.16 * density), 0.0, 1.0);
  alpha = max(alpha, peakLock);

  fragColor = vec4(col, alpha);
}
`;

export function SectionCloudBridge({
  heroSectionRef,
  onLightZoneChange,
}: SectionCloudBridgeProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);

  const targetProgRef = useRef(0);
  const lightZoneRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let useWebGL = !reduceMotion.matches;

    let gl: WebGL2RenderingContext | null = null;
    let prog: WebGLProgram | null = null;
    let uResLoc: WebGLUniformLocation | null = null;
    let uTimeLoc: WebGLUniformLocation | null = null;
    let uProgLoc: WebGLUniformLocation | null = null;
    let vao: WebGLVertexArrayObject | null = null;

    if (useWebGL) {
      gl = canvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: false,
        antialias: false,
        powerPreference: 'high-performance',
      });
      if (!gl) {
        useWebGL = false;
      } else {
        const compile = (type: number, src: string) => {
          const s = gl!.createShader(type)!;
          gl!.shaderSource(s, src);
          gl!.compileShader(s);
          if (!gl!.getShaderParameter(s, gl!.COMPILE_STATUS)) {
            console.warn('CloudBridge shader error:', gl!.getShaderInfoLog(s));
            return null;
          }
          return s;
        };

        const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
        const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
        if (vs && fs) {
          prog = gl.createProgram()!;
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          if (gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            uResLoc = gl.getUniformLocation(prog, 'uRes');
            uTimeLoc = gl.getUniformLocation(prog, 'uTime');
            uProgLoc = gl.getUniformLocation(prog, 'uProgress');

            vao = gl.createVertexArray();
            gl.bindVertexArray(vao);
            const buf = gl.createBuffer();
            gl.bindBuffer(gl.ARRAY_BUFFER, buf);
            gl.bufferData(
              gl.ARRAY_BUFFER,
              new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
              gl.STATIC_DRAW
            );
            const loc = gl.getAttribLocation(prog, 'aPos');
            gl.enableVertexAttribArray(loc);
            gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
            gl.enable(gl.BLEND);
            gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          } else {
            useWebGL = false;
          }
        } else {
          useWebGL = false;
        }
      }
    }

    const resize = () => {
      if (!gl) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr * 0.75));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr * 0.75));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const st = ScrollTrigger.create({
      start: () => {
        const h = heroSectionRef.current;
        if (!h) return 0;
        return Math.max(0, h.offsetTop + h.offsetHeight - window.innerHeight * 1.4);
      },
      end: () => {
        const h = heroSectionRef.current;
        if (!h) return 1000;
        const tail = window.innerWidth >= 768 ? 0.6 : -0.02;
        return h.offsetTop + h.offsetHeight + window.innerHeight * tail;
      },
      scrub: true,
      onUpdate: (self) => {
        targetProgRef.current = self.progress;
      },
    });

    let smoothP = targetProgRef.current;
    let lastNow = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const target = targetProgRef.current;
      smoothP = reduceMotion.matches
        ? target
        : smoothP + (target - smoothP) * (1 - Math.exp(-dt * 12));

      // Keep Navbar sharp charcoal when bright white clouds blanket top bar
      const inBrightVeil = smoothP >= 0.12 && smoothP <= 0.78;
      if (inBrightVeil !== lightZoneRef.current) {
        lightZoneRef.current = inBrightVeil;
        onLightZoneChange?.(inBrightVeil);
      }

      const active = smoothP > 0.002 && smoothP < 0.998;
      if (!active) {
        if (wrap.style.visibility !== 'hidden') {
          wrap.style.visibility = 'hidden';
        }
        return;
      }

      if (wrap.style.visibility !== 'visible') {
        wrap.style.visibility = 'visible';
      }

      if (useWebGL && gl && prog && vao) {
        if (fallbackRef.current) fallbackRef.current.style.opacity = '0';
        canvas.style.display = 'block';
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.useProgram(prog);
        gl.bindVertexArray(vao);
        gl.uniform2f(uResLoc, canvas.width, canvas.height);
        gl.uniform1f(uTimeLoc, now * 0.001);
        gl.uniform1f(uProgLoc, smoothP);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (fallbackRef.current) {
        canvas.style.display = 'none';
        const peakAlpha =
          smoothP < 0.45
            ? smoothP / 0.45
            : smoothP <= 0.6
              ? 1
              : Math.max(0, 1 - (smoothP - 0.6) / 0.4);
        fallbackRef.current.style.opacity = peakAlpha.toFixed(3);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      st.kill();
      window.removeEventListener('resize', resize);
      if (gl && prog) {
        gl.deleteProgram(prog);
      }
    };
  }, [heroSectionRef, onLightZoneChange]);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[35]"
      style={{ visibility: 'hidden' }}
    >
      <canvas ref={canvasRef} className="h-full w-full block" />
      <div
        ref={fallbackRef}
        className="absolute inset-0 opacity-0"
        style={{
          background:
            'radial-gradient(ellipse at 50% 62%, #ffffff 0%, #f4f6fa 52%, rgba(236, 241, 248, 0.85) 100%)',
        }}
      />
    </div>
  );
}
