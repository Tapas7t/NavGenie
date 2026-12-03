import { useEffect, useRef } from 'react';

interface CausticsBackgroundProps {
  className?: string;
}

const VERT_SHADER = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

/**
 * Custom GLSL off-white sunlit alabaster caustics shader.
 * Renders gentle curved caustic filaments, diagonal light shafts, and subtle pointer ripples
 * over a warm alabaster -> #f4f5f8 pearl gradient with zero external CDN dependencies.
 */
const FRAG_SHADER = `
precision highp float;
varying vec2 v_uv;

uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;
uniform float u_mouseAct;

float hash21(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

vec2 hash22(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453123);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
    mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.55;
  for (int i = 0; i < 3; i++) {
    v += a * valueNoise(p);
    p = p * 2.07 + vec2(7.3, 3.1);
    a *= 0.5;
  }
  return v;
}

// Animated cell boundary distance (sqrt F2 - sqrt F1)
float voronoiEdge(vec2 p, float t) {
  vec2 ip = floor(p);
  vec2 fp = fract(p);
  float f1 = 8.0;
  float f2 = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 o = hash22(ip + g);
      o = 0.5 + 0.40 * sin(t + 6.28318 * o);
      vec2 r = g + o - fp;
      float d = dot(r, r);
      if (d < f1) {
        f2 = f1;
        f1 = d;
      } else if (d < f2) {
        f2 = d;
      }
    }
  }
  return sqrt(f2) - sqrt(f1);
}

float filament(float edge, float width) {
  float v = 1.0 - smoothstep(0.0, width, edge);
  v = v * v * v;
  return v * (0.40 + 0.60 * v * v);
}

vec3 alabasterRamp(float t) {
  vec3 c0 = vec3(0.890, 0.878, 0.847); // #e3e0d8 Studio Sandstone
  vec3 c1 = vec3(0.922, 0.914, 0.890); // #ebe9e3 Warm Bone
  vec3 c2 = vec3(0.957, 0.961, 0.973); // #f4f5f8 Section 3 Studio White
  vec3 c3 = vec3(0.980, 0.922, 0.839); // #faebd6 Warm Champagne Halo
  vec3 c4 = vec3(1.000, 1.000, 1.000); // #ffffff Crisp Highlight

  float x = clamp(t, 0.0, 1.0) * 4.0;
  float f = fract(x);
  f = f * f * (3.0 - 2.0 * f);

  if (x < 1.0) return mix(c0, c1, f);
  if (x < 2.0) return mix(c1, c2, f);
  if (x < 3.0) return mix(c2, c3, f);
  return mix(c3, c4, f);
}

vec3 causticField(vec2 p, float t) {
  p += 0.055 * vec2(sin(p.y * 2.3 + t * 0.50), sin(p.x * 2.1 - t * 0.42));

  vec2 pA = p * 3.0 + vec2(t * 0.055, t * 0.030);
  vec2 pB = p * 5.4 + vec2(-t * 0.042, t * 0.051) + vec2(13.7, 7.9);
  vec2 pC = p * 9.2 + vec2(t * 0.020, -t * 0.060) + vec2(31.1, 17.3);

  float n0 = valueNoise(p * 2.4 + vec2(t * 0.16, -t * 0.11));
  float trav = 0.45 + 0.55 * n0;
  float wA = 0.27 * (0.70 + 0.55 * n0);

  float cA = filament(voronoiEdge(pA, t * 0.9), wA);
  float cB = filament(voronoiEdge(pB, t * 0.7 + 11.0), 0.31);
  float cC = filament(voronoiEdge(pC, t * 1.15 + 23.0), 0.34);

  float g = (cA * 0.55 + cB * 0.30 + cA * cB * 0.95) * trav + cC * (0.06 + 0.22 * cA);
  vec2 disp = vec2(0.008, 0.005);
  float cAr = filament(voronoiEdge(pA + disp, t * 0.9), wA);
  float cAb = filament(voronoiEdge(pA - disp, t * 0.9), wA);
  float k = (0.55 + cB * 0.95) * trav;

  return vec3(g + (cAr - cA) * k, g, g + (cAb - cA) * k);
}

void main() {
  float aspect = u_res.x / max(u_res.y, 1.0);
  float t = u_time * 0.34;
  vec2 p0 = vec2(v_uv.x * aspect, v_uv.y);

  // Subtle water-lens ripple under cursor
  vec2 mrel = p0 - u_mouse;
  float md = length(mrel);
  float env = exp(-md * md * 3.0) * (0.55 * u_mouseAct);
  float ring = sin(md * 19.0 - u_time * 3.2) * env;
  vec2 rip = (mrel / max(md, 0.001)) * ring * 0.045 - mrel * env * 0.10;

  // Sunlit caustic web
  vec3 c3 = causticField((p0 + rip) * 0.88 * mix(1.08, 0.92, v_uv.y), t);
  float wash = 0.35 + 0.90 * smoothstep(0.22, 0.78, fbm(p0 * 1.35 + vec2(t * 0.05, -t * 0.03)));
  vec2 sun = vec2(aspect * (0.55 + 0.16 * sin(t * 0.13)), 1.08);
  float glow = exp(-1.7 * length(p0 - sun));
  c3 *= wash * (0.80 + 0.50 * glow) * 0.85 * (1.0 + 0.45 * env);

  // Studio Alabaster -> #f4f5f8 gradient floor
  float depthGrad = smoothstep(0.0, 1.0, v_uv.y);
  vec2 ctr = (p0 - vec2(aspect * 0.5, 0.62)) / vec2(max(aspect, 1.0) * 0.72, 0.72);
  float vig = smoothstep(0.35, 1.45, length(ctr));
  float fl = 0.15 + 0.28 * depthGrad + 0.10 * fbm(p0 * 2.1 + vec2(0.0, t * 0.02)) + glow * 0.24;

  vec3 col = alabasterRamp(clamp(fl, 0.0, 1.0));
  vec3 edgeBase = vec3(0.957, 0.961, 0.973); // #f4f5f8
  col = mix(col, edgeBase, clamp(vig * 0.12 + (1.0 - depthGrad) * 0.06, 0.0, 1.0));

  // Faint diagonal sunlight shafts
  float ra = radians(68.0);
  vec2 rdv = vec2(cos(ra), sin(ra));
  float rx = dot(p0, vec2(rdv.y, -rdv.x));
  float shafts = valueNoise(vec2(rx * 2.3 - t * 0.085, 0.7)) * 0.72
               + 0.28 * valueNoise(vec2(rx * 5.2 + t * 0.06, 4.3));
  shafts = smoothstep(0.42, 0.80, shafts);
  float ray = shafts * pow(v_uv.y, 1.6) * 0.14;

  // Soft screen + warm core highlights
  vec3 webTint = alabasterRamp(0.84);
  vec3 add = clamp(c3, 0.0, 2.0) * webTint;
  col = 1.0 - (1.0 - col) * (1.0 - clamp(add * 0.60, 0.0, 1.0));
  col += vec3(1.0) * pow(clamp(c3.g, 0.0, 1.0), 2.4) * 0.42;
  col += alabasterRamp(0.92) * ray;
  col += webTint * max(ring, 0.0) * 0.10;

  // Light grain dither to prevent gradient banding
  float dither = hash21(gl_FragCoord.xy + fract(t * 3.7) * 117.0);
  col += (dither - 0.5) * 0.008;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export function CausticsBackground({ className = '' }: CausticsBackgroundProps) {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    const gl =
      canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false }) ||
      (canvas.getContext('experimental-webgl') as WebGLRenderingContext | null);

    if (!gl) {
      host.style.background =
        'radial-gradient(ellipse at 50% 0%, #ffffff 0%, #faebd6 35%, #f4f5f8 78%, #e8e5dd 100%)';
      return () => {
        host.style.background = '';
      };
    }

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

    const vs = compile(gl.VERTEX_SHADER, VERT_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SHADER);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;

    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    gl.useProgram(prog);
    host.appendChild(canvas);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');
    const uMouseAct = gl.getUniformLocation(prog, 'u_mouseAct');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.round(host.clientWidth * dpr));
      const h = Math.max(1, Math.round(host.clientHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
        gl.uniform2f(uRes, w, h);
      }
    };

    resize();

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let targetMx = 0.5;
    let targetMy = 0.5;
    let mx = 0.5;
    let my = 0.5;
    let mouseAct = 0;
    let lastMove = -1e9;
    let visible = true;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      targetMx = (e.clientX - rect.left) / rect.width;
      targetMy = (e.clientY - rect.top) / rect.height;
      lastMove = performance.now();
    };

    window.addEventListener('pointermove', onMove, { passive: true });

    const renderFrame = (now: number) => {
      const elapsed = (now - start) / 1000;
      mx += (targetMx - mx) * 0.07;
      my += (targetMy - my) * 0.07;
      mouseAct += ((now - lastMove < 2500 ? 1 : 0) - mouseAct) * 0.045;
      const aspect = host.clientWidth / Math.max(host.clientHeight, 1);

      gl.uniform1f(uTime, elapsed);
      gl.uniform2f(uMouse, mx * aspect, 1.0 - my);
      gl.uniform1f(uMouseAct, mouseAct);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      renderFrame(now);
      if (!reducedMotion && visible) {
        rafId = requestAnimationFrame(tick);
      }
    };

    // Draw first frame immediately even under reduced motion
    renderFrame(start);
    if (!reducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    const io = new IntersectionObserver((entries) => {
      const isShown = entries.some((entry) => entry.isIntersecting);
      if (isShown && !visible) {
        visible = true;
        if (!reducedMotion) rafId = requestAnimationFrame(tick);
      } else if (!isShown && visible) {
        visible = false;
        cancelAnimationFrame(rafId);
      }
    });
    io.observe(host);

    const ro = new ResizeObserver(resize);
    ro.observe(host);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onMove);
      io.disconnect();
      ro.disconnect();
      canvas.remove();
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, []);

  return <div ref={hostRef} className={className} aria-hidden="true" />;
}
