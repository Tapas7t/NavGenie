import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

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
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top 60%',
          end: 'bottom bottom',
          scrub: 0.65,
        },
      });
      if (openingTitleRef.current) {
        tl.fromTo(
          openingTitleRef.current,
          { opacity: 0, y: 60 },
          { opacity: 1, y: -40, duration: 0.28, ease: 'power1.out' },
          0
        ).to(
          openingTitleRef.current,
          { opacity: 0, y: -140, duration: 0.22, ease: 'power1.in' },
          0.28
        );
      }
      if (creditsRef.current) {
        tl.fromTo(
          creditsRef.current,
          { opacity: 0, y: 140 },
          { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' },
          0.46
        );
      }
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <footer
      ref={sectionRef}
      id="section-footer"
      aria-label="NavGenie Footer"
      className="relative z-30 h-[235vh] bg-[#07080c] text-white"
    >
      <div className="sticky top-0 h-screen w-full overflow-hidden">
        {/* Full-Bleed Cinematic Varanasi / India Reel (browser PiP & overlay marks disabled) */}
        <video
          ref={videoRef}
          src="/videos/footer-india-reel.mp4"
          poster="/images/footer-poster.jpg"
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          controlsList="nodownload noplaybackrate nopictureinpicture"
          tabIndex={-1}
          aria-hidden="true"
          preload="metadata"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />

        {/* Light Bottom Gradient Scrim only so full-screen video stays vibrant */}
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#07080c]/20 to-[#07080c]/72"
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
            You come to explore India.
            <span className="block not-italic font-s3-sans font-semibold tracking-[-0.03em] mt-1">
              You leave with a piece of it.
            </span>
          </h2>
        </div>

        {/* Movie-Credits Transparent Footer Overlay (full-screen video visible behind) */}
        <div
          ref={creditsRef}
          className="relative z-30 flex h-full w-full flex-col justify-end px-5 pb-6 pt-20 sm:px-12 sm:pb-10 sm:pt-24 lg:px-16"
        >
          <div className="mx-auto w-full max-w-[1360px] max-h-[calc(100vh-100px)] overflow-y-auto lg:overflow-visible [text-shadow:0_2px_14px_rgba(0,0,0,0.65)]">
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
                        onClick={() => onScrollTo('section-itinerary')}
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
                    Contact &amp; Socials
                  </h3>
                  <ul className="space-y-2 sm:space-y-2.5 text-sm text-white/75">
                    <li>Indiranagar, Bengaluru</li>
                    <li>Agra · Jaipur · Kochi</li>
                    <li className="pt-1 text-white/90">concierge@navgenie.in</li>
                    <li className="text-white/60">+91 (080) 4120 9800</li>
                  </ul>
                  <div className="mt-4 flex items-center gap-2">
                    {[
                      {
                        label: 'Instagram',
                        href: 'https://instagram.com',
                        svg: (
                          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2">
                            <rect x="3" y="3" width="18" height="18" rx="5" />
                            <circle cx="12" cy="12" r="4" />
                            <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                          </svg>
                        ),
                      },
                      {
                        label: 'LinkedIn',
                        href: 'https://linkedin.com',
                        svg: (
                          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
                            <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.16 8.22C14.37 8.22 13.48 9.2 13.02 9.93V8.5H9.65C9.7 9.48 9.65 19.5 9.65 19.5H13.02V13.36C13.02 13.02 13.05 12.69 13.15 12.45C13.42 11.78 14.03 11.09 15.07 11.09C16.41 11.09 17.06 12.11 17.06 13.6V19.5H20.44V13.02Z" />
                          </svg>
                        ),
                      },
                      {
                        label: 'Facebook',
                        href: 'https://facebook.com',
                        svg: (
                          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
                            <path d="M13.5 21V12.8H16.2L16.6 9.6H13.5V7.6C13.5 6.7 13.8 6.1 15.1 6.1H16.7V3.2C16.4 3.2 15.4 3.1 14.2 3.1C11.8 3.1 10.1 4.6 10.1 7.3V9.6H7.4V12.8H10.1V21H13.5Z" />
                          </svg>
                        ),
                      },
                      {
                        label: 'X',
                        href: 'https://x.com',
                        svg: (
                          <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
                            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                          </svg>
                        ),
                      },
                    ].map(({ label, href, svg }) => (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white hover:bg-white hover:text-[#14161a] transition-colors"
                      >
                        {svg}
                      </a>
                    ))}
                  </div>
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
