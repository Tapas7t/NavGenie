import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface FooterSectionProps {
  onScrollTo: (targetId: string) => void;
  onExploreAll: () => void;
}

const CLOUD_VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

// Volumetric billowing cumulus cloud skirt bridging top-to-bottom from solid #f4f5f8
// cleanly into transparent over the full-bleed footer video.
const CLOUD_FRAG = `#version 300 es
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
  float aspect = uRes.x / max(1.0, uRes.y);
  vec2 st = vec2((vUv.x - 0.5) * aspect + 0.5, vUv.y);

  vec2 driftA = vec2(uTime * 0.022, -uTime * 0.008);
  vec2 driftB = vec2(-uTime * 0.015, uTime * 0.005);

  float warp = fbm(st * 2.1 + driftA * 0.7);
  float cA = fbm(st * vec2(2.6, 3.8) + warp * 0.75 + driftA);
  float cB = fbm(st * vec2(4.4, 5.8) - warp * 0.45 + driftB + vec2(3.1, 7.4));
  float puffs = clamp(cA * 0.64 + cB * 0.42, 0.0, 1.0);

  // vUv.y = 1.0 at top edge (matches #f4f5f8 seamlessly), 0.0 at bottom edge (transparent)
  float verticalRamp = smoothstep(0.04, 0.96, vUv.y);
  float alpha = clamp(
    smoothstep(0.18, 0.78, verticalRamp + (puffs - 0.42) * 0.55),
    0.0,
    1.0
  );
  // Guarantee 100% solid top seam into Section 8 (#f4f5f8)
  alpha = mix(alpha, 1.0, smoothstep(0.84, 0.99, vUv.y));

  vec3 shadowCol = vec3(0.86, 0.88, 0.92);
  vec3 midCol = vec3(0.957, 0.961, 0.973); // #f4f5f8
  vec3 brightCol = vec3(1.0, 1.0, 1.0);
  vec3 col = mix(shadowCol, midCol, smoothstep(0.28, 0.68, puffs));
  col = mix(col, brightCol, smoothstep(0.56, 0.88, puffs) * 0.75);
  col = mix(col, midCol, smoothstep(0.82, 0.98, vUv.y));

  fragColor = vec4(col, alpha);
}
`;

export function FooterSection({ onScrollTo, onExploreAll }: FooterSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const cloudCanvasRef = useRef<HTMLCanvasElement>(null);
  const creditsRef = useRef<HTMLDivElement>(null);
  const openingTitleRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  // Volumetric top cloud skirt WebGL2 renderer
  useEffect(() => {
    const canvas = cloudCanvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: false });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, CLOUD_VERT);
    const fs = compile(gl.FRAGMENT_SHADER, CLOUD_FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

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

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uTime = gl.getUniformLocation(prog, 'uTime');

    let w = 1280;
    let h = 320;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const t = rm.matches ? 0 : (now - start) / 1000;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.uniform2f(uRes, w, h);
      gl.uniform1f(uTime, t);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      gl.deleteBuffer(buf);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(prog);
    };
  }, []);

  // Movie-credits scroll choreography across the pinned 235vh footer
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const rm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (rm) return;

    const ctx = gsap.context(() => {
      if (openingTitleRef.current) {
        gsap.fromTo(
          openingTitleRef.current,
          { opacity: 0, y: 70 },
          {
            opacity: 1,
            y: -60,
            ease: 'power1.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 55%',
              end: '48% top',
              scrub: 0.7,
            },
          }
        );
        gsap.to(openingTitleRef.current, {
          opacity: 0,
          y: -150,
          ease: 'power1.in',
          scrollTrigger: {
            trigger: el,
            start: '38% top',
            end: '62% top',
            scrub: 0.7,
          },
        });
      }

      if (creditsRef.current) {
        gsap.fromTo(
          creditsRef.current,
          { opacity: 0, y: 180 },
          {
            opacity: 1,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: '44% top',
              end: '82% bottom',
              scrub: 0.75,
            },
          }
        );
      }
    }, el);

    return () => ctx.revert();
  }, []);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer
      ref={sectionRef}
      id="section-footer"
      aria-label="NavGenie Footer"
      className="relative z-30 h-[235vh] bg-[#07080c] text-white"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Full-Bleed Cinematic Varanasi / India Reel */}
        <video
          ref={videoRef}
          src="/videos/footer-india-reel.mp4"
          poster="/images/footer-poster.jpg"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="absolute inset-0 h-full w-full object-cover"
        />

        {/* Atmospheric Gradient Scrims for Crisp Movie-Credit Readability */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#07080c]/30 via-[#07080c]/45 to-[#07080c]/92"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_32%,rgba(7,8,12,0.72)_100%)]"
          aria-hidden="true"
        />

        {/* Top Volumetric White Cloud Skirt bridging seamlessly from Section 8 (#f4f5f8) */}
        <canvas
          ref={cloudCanvasRef}
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[220px] sm:h-[280px] w-full"
          aria-hidden="true"
        />

        {/* Movie Opening Closing Line (rises & fades out as you scroll deeper into credits) */}
        <div
          ref={openingTitleRef}
          className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-6 text-center"
        >
          <span className="font-mono-coord text-[10px] sm:text-[11px] uppercase tracking-[0.32em] text-[#f39419] mb-4">
            FINALE · KASHI TO KASHMIR
          </span>
          <h2
            className="font-s3-display italic font-normal leading-[1.06] text-white max-w-3xl"
            style={{
              fontSize: 'clamp(34px, 5.2vw, 72px)',
              textShadow: '0 10px 36px rgba(0, 0, 0, 0.72)',
            }}
          >
            Some places are visited.
            <span className="block not-italic font-s3-sans font-semibold tracking-[-0.03em] mt-1">
              India stays with you.
            </span>
          </h2>
        </div>

        {/* Movie-Credits Footer Panel (glides up as you scroll deeper and locks cleanly at bottom) */}
        <div
          ref={creditsRef}
          className="relative z-30 flex h-full w-full flex-col justify-end px-4 pb-5 pt-20 sm:px-12 sm:pb-8 sm:pt-24 lg:px-16"
        >
          <div className="mx-auto w-full max-w-[1360px] max-h-[calc(100vh-100px)] overflow-y-auto lg:overflow-visible rounded-[24px] sm:rounded-[28px] border border-white/14 bg-[#07080c]/72 p-5 sm:p-10 backdrop-blur-xl shadow-[0_32px_90px_rgba(0,0,0,0.55)]">
            <div className="grid grid-cols-1 gap-6 sm:gap-10 lg:grid-cols-12">
              {/* Brand + Newsletter */}
              <div className="lg:col-span-5 flex flex-col justify-between gap-4 sm:gap-6">
                <div>
                  <img
                    src="/images/navgenie-logo-white.png"
                    alt="NavGenie"
                    className="h-7 sm:h-8 w-auto object-contain"
                  />
                  <p className="mt-3 sm:mt-4 max-w-sm text-xs sm:text-sm leading-relaxed text-white/70">
                    Curating slow, deeply personal journeys across India — from high Himalayan passes to quiet Kerala backwaters.
                  </p>

                  <div className="mt-4 sm:mt-5 flex flex-wrap gap-1.5 sm:gap-2">
                    {['Jaipur', 'Ladakh', 'Kerala', 'Varanasi', 'Hampi', 'Spiti'].map((place) => (
                      <span
                        key={place}
                        className="rounded-full border border-white/14 bg-white/6 px-3 py-1 font-mono-coord text-[10.5px] uppercase tracking-[0.14em] text-white/75"
                      >
                        {place}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Travel Dispatch Subscribe */}
                <form onSubmit={handleSubscribe} className="max-w-md">
                  <label
                    htmlFor="footer-email"
                    className="block font-mono-coord text-[10px] uppercase tracking-[0.22em] text-white/55 mb-2"
                  >
                    Monthly Travel Dispatches
                  </label>
                  <div className="flex items-center gap-2 rounded-full border border-white/18 bg-white/8 p-1.5 pl-4 focus-within:border-[#f39419]/60">
                    <input
                      id="footer-email"
                      type="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (subscribed) setSubscribed(false);
                      }}
                      placeholder="Enter your email"
                      className="min-w-0 flex-1 bg-transparent text-sm text-white placeholder:text-white/45 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#14161a] hover:bg-[#f39419] hover:text-white transition-colors cursor-pointer"
                    >
                      {subscribed ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Joined</span>
                        </>
                      ) : (
                        <>
                          <span>Subscribe</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Navigation Columns */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 sm:gap-8 lg:col-span-7">
                <div>
                  <h3 className="font-mono-coord text-[10.5px] uppercase tracking-[0.22em] text-white/45 mb-3 sm:mb-4">
                    Explore
                  </h3>
                  <ul className="space-y-2 sm:space-y-2.5 text-sm text-white/75">
                    <li>
                      <button
                        type="button"
                        onClick={() => onScrollTo('section-hero')}
                        className="hover:text-[#f39419] transition-colors cursor-pointer"
                      >
                        Home
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => onScrollTo('section-discover')}
                        className="hover:text-[#f39419] transition-colors cursor-pointer"
                      >
                        Discover India
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={onExploreAll}
                        className="hover:text-[#f39419] transition-colors cursor-pointer"
                      >
                        All Tours
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => onScrollTo('section-plan')}
                        className="hover:text-[#f39419] transition-colors cursor-pointer"
                      >
                        How We Plan
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={() => onScrollTo('section-stories')}
                        className="hover:text-[#f39419] transition-colors cursor-pointer"
                      >
                        Client Stories
                      </button>
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-mono-coord text-[10.5px] uppercase tracking-[0.22em] text-white/45 mb-3 sm:mb-4">
                    Curated Circuits
                  </h3>
                  <ul className="space-y-2 sm:space-y-2.5 text-sm text-white/75">
                    <li>
                      <button
                        type="button"
                        onClick={onExploreAll}
                        className="hover:text-[#f39419] transition-colors cursor-pointer"
                      >
                        Royal Rajasthan
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={onExploreAll}
                        className="hover:text-[#f39419] transition-colors cursor-pointer"
                      >
                        Ladakh &amp; Spiti
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={onExploreAll}
                        className="hover:text-[#f39419] transition-colors cursor-pointer"
                      >
                        Kerala Backwaters
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={onExploreAll}
                        className="hover:text-[#f39419] transition-colors cursor-pointer"
                      >
                        Sacred Varanasi
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        onClick={onExploreAll}
                        className="hover:text-[#f39419] transition-colors cursor-pointer"
                      >
                        Private Escapes
                      </button>
                    </li>
                  </ul>
                </div>

                <div className="col-span-2 sm:col-span-1">
                  <h3 className="font-mono-coord text-[10.5px] uppercase tracking-[0.22em] text-white/45 mb-3 sm:mb-4">
                    Concierge
                  </h3>
                  <ul className="space-y-2 sm:space-y-2.5 text-sm text-white/75">
                    <li>Indiranagar, Bengaluru</li>
                    <li>Agra · Jaipur · Kochi</li>
                    <li className="pt-1 text-white/90">concierge@navgenie.in</li>
                    <li className="text-white/60">+91 (080) 4120 9800</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Bottom Credits Bar */}
            <div className="mt-6 sm:mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 border-t border-white/10 pt-4 sm:pt-5 text-xs text-white/50">
              <p>© {new Date().getFullYear()} NavGenie India. All rights reserved.</p>
              <p className="font-mono-coord text-[10px] uppercase tracking-[0.2em] text-center sm:text-right">
                27.1751° N · 78.0421° E — CRAFTED FOR INTENTIONAL TRAVEL
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
