import { useEffect, useRef } from 'react';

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
// cleanly into solid pure-white editorial canvas (#ffffff) at its lower edge.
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

  // Height from top down: bottom 38% guarantees solid pure #ffffff into the manifesto page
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

export function ManifestoCloudSection({ onLightZoneChange }: ManifestoCloudSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const skirtRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const peakImgRef = useRef<HTMLImageElement>(null);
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

  // Track Navbar contrast cleanly when solid white canvas crosses behind header & softly parallax bottom mountain peak
  useEffect(() => {
    const sec = sectionRef.current;
    if (!sec) return;
    let rafId = 0;

    const sync = () => {
      rafId = requestAnimationFrame(sync);
      const rect = sec.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Cloud skirt occupies top 100vh; white crest reaches Navbar around rect.top + 0.44 * vh
      const whiteTop = rect.top + vh * 0.44;
      const inLight = whiteTop <= 76 && rect.bottom >= 76;
      if (inLight !== lightZoneRef.current) {
        lightZoneRef.current = inLight;
        onLightZoneChange?.(inLight);
      }

      if (peakImgRef.current) {
        const distFromBottom = Math.max(-200, Math.min(400, rect.bottom - vh));
        const lift = (1 - Math.max(0, Math.min(1, distFromBottom / 400))) * 22;
        peakImgRef.current.style.transform = `translate3d(0, ${(18 - lift).toFixed(1)}px, 0) scale(1.03)`;
      }
    };

    rafId = requestAnimationFrame(sync);
    return () => cancelAnimationFrame(rafId);
  }, [onLightZoneChange]);

  return (
    <section
      ref={sectionRef}
      id="section-manifesto"
      aria-label="The Living Atlas Manifesto"
      className="relative z-25 -mt-[100vh] pointer-events-none"
    >
      {/* ─── 1. BILLOWING WHITE CUMULUS CLOUD SKIRT (glides up over Hero) ─── */}
      <div ref={skirtRef} className="relative h-[100vh] w-full overflow-hidden">
        <canvas ref={canvasRef} className="h-full w-full block" />
        {/* Fallback / soft extra feather if reduced motion */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%]"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.68) 60%, #ffffff 100%)',
          }}
        />
      </div>

      {/* ─── 2. BRIGHT WHITE SWISS-GRID EDITORIAL MANIFESTO CANVAS (White Desert Quote Match) ─── */}
      <div className="relative bg-[#ffffff] text-[#0d1118] pointer-events-auto overflow-hidden">
        {/* Subtle 5-column architectural grid hairlines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 grid grid-cols-5"
        >
          <div className="border-r border-[#0d1118]/[0.055]" />
          <div className="border-r border-[#0d1118]/[0.055]" />
          <div className="border-r border-[#0d1118]/[0.055]" />
          <div className="border-r border-[#0d1118]/[0.055]" />
          <div />
        </div>

        {/* Upper Block: Italic Eyebrow + Indented Monumental Uppercase Serif Quote */}
        <div className="relative z-10 mx-auto max-w-[1440px] px-6 sm:px-14 pt-14 sm:pt-24 pb-24 sm:pb-36">
          <div className="md:ml-[20%] mb-8 sm:mb-10 flex items-center gap-3">
            <span className="font-s3-display italic text-lg sm:text-xl text-[#0d1118]/85">
              The Living Atlas
            </span>
            <span className="h-px w-8 bg-[#0d1118]/25 origin-left -rotate-12" />
          </div>

          <blockquote
            className="font-s3-display uppercase font-normal tracking-[-0.02em] leading-[1.06] text-[#11151d] md:ml-[20%] max-w-[960px] md:[text-indent:24%]"
            style={{ fontSize: 'clamp(28px, 4.1vw, 58px)' }}
          >
            Vast, ancient and unimaginably varied — setting foot across India’s high passes, carved sandstone fortresses and monsoon coastlines remains a rare experience.
          </blockquote>
        </div>

        {/* Lower Block: Our Seasons micro-copy left + Himalayan peak peeking through mist right */}
        <div className="relative z-10 mx-auto max-w-[1440px] px-6 sm:px-14 pt-6 sm:pt-12 pb-32 sm:pb-44 grid grid-cols-1 md:grid-cols-12 items-end gap-12">
          <div className="md:col-start-2 md:col-span-4 pb-6">
            <div className="font-mono-coord text-[12px] font-medium uppercase tracking-[0.22em] text-[#0d1118]">
              OUR SEASONS
            </div>
            <p className="font-s3-sans mt-4 text-[14px] sm:text-[15px] leading-[1.68] text-[#0d1118]/72 max-w-[320px]">
              Between crisp Himalayan autumns and emerald monsoon coasts, we craft intimate routes from Delhi, Udaipur and Leh — moving through deep stillness and living heritage across every frontier.
            </p>
          </div>

          {/* Dramatic Himalayan Peak Floating Above Bright Cloud Horizon (1:1 White Desert lower transition) */}
          <div className="md:col-start-7 md:col-span-6 relative h-[300px] sm:h-[380px] overflow-hidden">
            <img
              ref={peakImgRef}
              src="/images/ladakh-4k.jpg"
              alt="Rugged Himalayan pass rising above luminous morning clouds"
              className="h-full w-full object-cover object-center will-change-transform"
            />
            {/* Full 4-edge feathered pure-white atmospheric cloud vignette */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(180deg, #ffffff 0%, rgba(255,255,255,0.92) 22%, rgba(255,255,255,0.0) 56%, rgba(255,255,255,0.72) 86%, #ffffff 100%), linear-gradient(90deg, #ffffff 0%, rgba(255,255,255,0.0) 24%, rgba(255,255,255,0.0) 76%, #ffffff 100%)',
              }}
            />
          </div>
        </div>

        {/* Luminous Soft White Horizon Blend into Section 3 Spiti Valley */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 z-20"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.92) 72%, #ffffff 100%)',
          }}
        />
      </div>
    </section>
  );
}
