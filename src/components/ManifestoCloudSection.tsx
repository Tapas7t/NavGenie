import { useEffect, useRef } from 'react';
import { BookOpen, Compass, Globe, Plane, ShieldCheck, Sparkles } from 'lucide-react';

interface ManifestoCloudSectionProps {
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

// Volumetric billowing cumulus cloud skirt bridging bottom-to-top from Hero (transparent)
// cleanly into solid pure-white studio canvas (#ffffff) at its lower edge.
const FRAG_SRC = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uRes;
uniform float uTime;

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
  // vUv.y: 1.0 = top edge of skirt (transparent over Hero), 0.0 = bottom edge (100% solid white)
  float aspect = uRes.x / max(1.0, uRes.y);
  vec2 st = vec2((vUv.x - 0.5) * aspect + 0.5, vUv.y);

  vec2 driftA = vec2(uTime * 0.022, -uTime * 0.008);
  vec2 driftB = vec2(-uTime * 0.015, uTime * 0.005);

  float warp = fbm(st * 2.1 + driftA * 0.7);
  float nMain = fbm(st * vec2(2.6, 2.2) + vec2(warp * 0.55, 0.0) + driftA);
  float nFine = fbm(st * vec2(5.2, 4.4) + driftB);
  float cumulus = clamp(nMain * 0.66 + nFine * 0.36, 0.0, 1.0);

  // Height from top down: bottom 38% guarantees solid pure #ffffff into the white promise section
  float down = 1.0 - vUv.y;
  float edge = down + (cumulus - 0.5) * 0.44;
  float alpha = smoothstep(0.10, 0.58, edge);
  float solidFloor = smoothstep(0.56, 0.78, down);
  alpha = max(alpha, solidFloor);

  // Volumetric cumulus shading matching sunlit pure-white cloud bank
  float hi = fbm(st * 2.6 + vec2(0.05, 0.14) + driftA);
  float lightShade = clamp((cumulus - hi) * 2.1 + 0.64, 0.0, 1.0);

  vec3 cloudShadow = vec3(0.84, 0.88, 0.93);
  vec3 cloudMid = vec3(0.96, 0.97, 0.985);
  vec3 cloudPure = vec3(1.0, 1.0, 1.0);

  vec3 col = mix(cloudShadow, cloudMid, smoothstep(0.2, 0.65, lightShade));
  col = mix(col, cloudPure, smoothstep(0.45, 0.76, max(cumulus * 0.68, solidFloor)));

  fragColor = vec4(col, alpha);
}
`;

// Generates smooth scalloped flower SVG path (top-left yellow badge)
function buildScallopPath(lobes = 12, rOuter = 94, rInner = 82): string {
  const pts: string[] = [];
  const steps = lobes * 2;
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const nextAngle = ((i + 1) / steps) * Math.PI * 2 - Math.PI / 2;
    const midAngle = (angle + nextAngle) / 2;
    const r0 = i % 2 === 0 ? rInner : rOuter;
    const x1 = 100 + r0 * Math.cos(angle);
    const y1 = 100 + r0 * Math.sin(angle);
    if (i === 0) pts.push(`M ${x1.toFixed(1)} ${y1.toFixed(1)}`);
    const ctrlR = i % 2 === 0 ? rOuter + 7 : rInner - 3;
    const cx = 100 + ctrlR * Math.cos(midAngle);
    const cy = 100 + ctrlR * Math.sin(midAngle);
    const rNext = (i + 1) % 2 === 0 ? rInner : rOuter;
    const x2 = 100 + rNext * Math.cos(nextAngle);
    const y2 = 100 + rNext * Math.sin(nextAngle);
    pts.push(`Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`);
  }
  return pts.join(' ') + ' Z';
}

// Generates crisp starburst SVG path (top-right blush badge)
function buildStarburstPath(points = 14, rOuter = 96, rInner = 76): string {
  const cmds: string[] = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = 100 + r * Math.cos(a);
    const y = 100 + r * Math.sin(a);
    cmds.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return cmds.join(' ') + ' Z';
}

const SCALLOP_PATH = buildScallopPath(12, 92, 83);
const STARBURST_PATH = buildStarburstPath(14, 96, 77);

export function ManifestoCloudSection({ onLightZoneChange }: ManifestoCloudSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const skirtRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const badgeRefs = useRef<(HTMLDivElement | null)[]>([]);
  const lightZoneRef = useRef(false);

  // Render live billowing volumetric cloud skirt only while visible
  useEffect(() => {
    const skirt = skirtRef.current;
    const canvas = canvasRef.current;
    if (!skirt || !canvas) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const gl = !reduceMotion.matches
      ? canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false, antialias: false })
      : null;

    if (!gl) {
      canvas.style.display = 'none';
      return;
    }

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) return;

    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const uResLoc = gl.getUniformLocation(prog, 'uRes');
    const uTimeLoc = gl.getUniformLocation(prog, 'uTime');

    const vao = gl.createVertexArray();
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

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(skirt.clientWidth * dpr * 0.7));
      canvas.height = Math.max(1, Math.floor(skirt.clientHeight * dpr * 0.7));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    let inView = false;
    let rafId = 0;

    const draw = (now: number) => {
      if (!inView) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(draw);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniform2f(uResLoc, canvas.width, canvas.height);
      gl.uniform1f(uTimeLoc, now * 0.001);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !rafId) {
          rafId = requestAnimationFrame(draw);
        }
      },
      { rootMargin: '120px' }
    );
    io.observe(skirt);

    return () => {
      io.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      gl.deleteProgram(prog);
    };
  }, []);

  // Sync light-theme Navbar + gentle scroll parallax on the 4 promise badges
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let rafId = 0;

    const sync = () => {
      rafId = requestAnimationFrame(sync);
      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const whiteTop = rect.top + vh * 0.44;
      const inLight = whiteTop <= 76 && rect.bottom >= 76;
      if (inLight !== lightZoneRef.current) {
        lightZoneRef.current = inLight;
        onLightZoneChange?.(inLight);
      }

      if (!reduceMotion.matches && stageRef.current) {
        const sRect = stageRef.current.getBoundingClientRect();
        const rel = Math.max(-1, Math.min(1, (sRect.top + sRect.height * 0.5 - vh * 0.5) / vh));
        const speeds = [-22, 18, -16, 24];
        for (let i = 0; i < 4; i++) {
          const el = badgeRefs.current[i];
          if (!el) continue;
          el.style.transform = `translate3d(0, ${(rel * speeds[i]).toFixed(1)}px, 0)`;
        }
      }
    };

    rafId = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(rafId);
  }, [onLightZoneChange]);

  return (
    <section
      ref={sectionRef}
      id="section-manifesto"
      aria-label="Our Promise to You"
      className="relative z-25 -mt-[100vh] pointer-events-none"
    >
      {/* ─── 1. BILLOWING WHITE CUMULUS CLOUD SKIRT (glides up over Hero) ─── */}
      <div ref={skirtRef} className="relative h-[100vh] w-full overflow-hidden">
        <canvas ref={canvasRef} className="h-full w-full block" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%]"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.68) 60%, #ffffff 100%)',
          }}
        />
      </div>

      {/* ─── 2. PURE WHITE "OUR PROMISE TO YOU" EDITORIAL STAGE ─── */}
      <div
        ref={stageRef}
        className="relative bg-[#ffffff] text-[#14161a] pointer-events-auto overflow-hidden py-24 md:py-0 md:min-h-[92vh] flex flex-col items-center justify-center px-6"
      >
        {/* Center Statement */}
        <div className="relative z-20 mx-auto max-w-[880px] text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#14161a]/12 bg-white px-4 py-1.5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] mb-6">
            <Sparkles className="h-3.5 w-3.5 text-[#f39419]" strokeWidth={1.8} />
            <span className="font-s3-sans text-xs sm:text-[13px] font-medium tracking-[0.01em] text-[#14161a]/80">
              Our Promise to You
            </span>
            <Sparkles className="h-3.5 w-3.5 text-[#f39419]" strokeWidth={1.8} />
          </div>

          <h2
            className="font-s3-sans font-semibold tracking-[-0.035em] leading-[1.09] text-[#14161a]"
            style={{ fontSize: 'clamp(30px, 3.9vw, 56px)' }}
          >
            We don&apos;t just book trips, We
            <br className="hidden sm:inline" /> craft{' '}
            <span className="font-s3-display italic font-medium">Journeys</span>{' '}
            that stay with
            <br className="hidden sm:inline" /> you for a{' '}
            <span className="font-s3-display italic font-medium">Lifetime</span>
          </h2>
        </div>

        {/* 4 Floating Pastel Badges — Desktop Freeform Corners / Mobile 2x2 Clean Grid */}
        <div className="mt-14 grid grid-cols-2 gap-6 sm:gap-8 md:mt-0 md:block">
          {/* 1. Top-Left: Scalloped Pastel Yellow — Expert Local Guides */}
          <div
            ref={(el) => {
              badgeRefs.current[0] = el;
            }}
            className="md:absolute md:top-[11%] md:left-[5%] lg:left-[7%] z-10 will-change-transform"
          >
            <div className="group relative flex h-[176px] w-[176px] sm:h-[210px] sm:w-[210px] items-center justify-center transition-transform duration-300 hover:scale-[1.04] hover:-rotate-2">
              <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full drop-shadow-[0_14px_30px_rgba(243,210,110,0.2)]" aria-hidden="true">
                <path d={SCALLOP_PATH} fill="#fef3bd" />
              </svg>
              <div className="relative z-10 flex flex-col items-center text-center px-4">
                <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white text-[#14161a] shadow-sm">
                  <BookOpen className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <span className="font-s3-sans mt-3 text-[15px] sm:text-[17px] font-semibold leading-[1.2] text-[#14161a]">
                  Expert Local
                  <span className="block">Guides</span>
                </span>
              </div>
            </div>
          </div>

          {/* 2. Top-Right: Starburst Pastel Pink — Travel With Confidence */}
          <div
            ref={(el) => {
              badgeRefs.current[1] = el;
            }}
            className="md:absolute md:top-[10%] md:right-[5%] lg:right-[7%] z-10 will-change-transform"
          >
            <div className="group relative flex h-[176px] w-[176px] sm:h-[212px] sm:w-[212px] items-center justify-center transition-transform duration-300 hover:scale-[1.04] hover:rotate-2">
              <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full drop-shadow-[0_14px_30px_rgba(244,170,196,0.2)]" aria-hidden="true">
                <path d={STARBURST_PATH} fill="#ffd9e6" />
              </svg>
              <div className="relative z-10 flex flex-col items-center text-center px-4">
                <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white text-[#14161a] shadow-sm">
                  <ShieldCheck className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <span className="font-s3-sans mt-3 text-[15px] sm:text-[17px] font-semibold leading-[1.2] text-[#14161a]">
                  Travel With
                  <span className="block">Confidence</span>
                </span>
              </div>
            </div>
          </div>

          {/* 3. Bottom-Left: 4-Lobe Peach Clover — Fully Custom Trips */}
          <div
            ref={(el) => {
              badgeRefs.current[2] = el;
            }}
            className="md:absolute md:bottom-[10%] md:left-[10%] lg:left-[15%] z-10 will-change-transform"
          >
            <div className="group relative flex h-[176px] w-[176px] sm:h-[208px] sm:w-[208px] items-center justify-center transition-transform duration-300 hover:scale-[1.04] hover:-rotate-2">
              <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full drop-shadow-[0_14px_30px_rgba(245,190,150,0.22)]" aria-hidden="true">
                <rect x="34" y="8" width="132" height="184" rx="52" fill="#ffe4d1" />
                <rect x="8" y="34" width="184" height="132" rx="52" fill="#ffe4d1" />
              </svg>
              <div className="relative z-10 flex flex-col items-center text-center px-4">
                <div className="relative flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white text-[#14161a] shadow-sm">
                  <Globe className="h-5 w-5" strokeWidth={1.7} />
                  <Plane className="absolute -left-0.5 -top-0.5 h-3.5 w-3.5 translate-x-1 translate-y-1 fill-[#14161a]" />
                </div>
                <span className="font-s3-sans mt-3 text-[15px] sm:text-[17px] font-semibold leading-[1.2] text-[#14161a]">
                  Fully Custom
                  <span className="block">Trips</span>
                </span>
              </div>
            </div>
          </div>

          {/* 4. Bottom-Right: Rounded Sky-Blue Diamond — 80+ Destinations */}
          <div
            ref={(el) => {
              badgeRefs.current[3] = el;
            }}
            className="md:absolute md:bottom-[10%] md:right-[10%] lg:right-[15%] z-10 will-change-transform"
          >
            <div className="group relative flex h-[176px] w-[176px] sm:h-[208px] sm:w-[208px] items-center justify-center transition-transform duration-300 hover:scale-[1.04] hover:rotate-2">
              <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full drop-shadow-[0_14px_30px_rgba(165,205,245,0.24)]" aria-hidden="true">
                <rect
                  x="32"
                  y="32"
                  width="136"
                  height="136"
                  rx="42"
                  transform="rotate(45 100 100)"
                  fill="#d7ecff"
                />
              </svg>
              <div className="relative z-10 flex flex-col items-center text-center px-4">
                <div className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-white text-[#14161a] shadow-sm">
                  <Compass className="h-5 w-5" strokeWidth={1.8} />
                </div>
                <span className="font-s3-sans mt-3 text-[15px] sm:text-[17px] font-semibold leading-[1.2] text-[#14161a]">
                  80+
                  <span className="block">Destinations</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
