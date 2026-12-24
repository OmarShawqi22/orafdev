/*
  Silk 3D: one ribbon of translucent silk with glowing threads, built as real 3D geometry,
  running the full length of the page and twisting through space.

  - The world is built at page scale (1 unit = 1 CSS px at depth 0) and the camera follows
    window.scrollY, so the ribbon scrolls with the content 1:1. Parts that swing closer to the
    camera move faster than parts further away: real depth parallax, not a flat picture.
  - Cheap by construction: every vertex is placed on the GPU from a few uniforms, so a frame is
    two draw calls and no per-pixel loops. JavaScript only updates time and scroll.
  - Readable: the ribbon fades behind the text column in the middle of the screen.
  - On the home page it lives below the projects only, so the project deck scrolls with nothing redrawing behind it.
  - Safe: no WebGL means the pre-rendered silk images stay; reduced motion stops the drift but
    keeps it scrolling with the page; hidden tabs stop rendering; slow devices drop resolution.
*/
(function () {
  const doc = document.documentElement;
  if (!window.WebGLRenderingContext) return; // the CSS silk images remain as the background
  // Claim the background now (hides the silk images, as before), but build the WebGL scene only once the page
  // has loaded and the main thread is free, in small steps, so the first paint and first taps never wait for it.
  doc.classList.add('has-silk3d');
  const giveUp = () => doc.classList.remove('has-silk3d');
  const nextTask = () => new Promise(r => setTimeout(r, 0));
  const whenIdle = (ms) => new Promise(r => (window.requestIdleCallback ? requestIdleCallback(() => r(), { timeout: ms }) : setTimeout(r, 300)));
  const loaded = document.readyState === 'complete' ? Promise.resolve() : new Promise(r => window.addEventListener('load', r, { once: true }));
  // Home page (the silk waits below the project deck): build after load, at idle. Other pages show it from the top: build now.
  const homeGate = !!document.querySelector('#work .deck');
  (homeGate ? loaded.then(() => whenIdle(2500)) : Promise.resolve()).then(init).catch(giveUp);

  async function init() {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = () => window.innerWidth < 760;

  const cv = document.createElement('canvas');
  cv.className = 'silk3d';
  cv.setAttribute('aria-hidden', 'true');
  const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, depth: false, stencil: false, powerPreference: 'default' });
  if (!gl) { giveUp(); return; }
  // No graphics card (WebGL drawn by the CPU): keep the pre-rendered silk images instead
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (/swiftshader|llvmpipe|softpipe|software|basic render/i.test(String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))) { doc.classList.add('silk-cpu'); giveUp(); return; }
  } catch (e) {}
  document.body.prepend(cv);
  await nextTask();

  // ---------- geometry: u = along the ribbon (0..1 over the page), s = across it (0..1) ----------
  const SEG = 520;                       // samples along the page
  const THREADS = small() ? 22 : 34;     // glowing threads on the silk
  const ACROSS = 10;                     // sheet subdivisions across the width

  function buildSheet() {
    const v = [];
    for (let i = 0; i < SEG; i++) {
      const u0 = i / SEG, u1 = (i + 1) / SEG;
      for (let j = 0; j < ACROSS; j++) {
        const s0 = j / ACROSS, s1 = (j + 1) / ACROSS;
        v.push(u0, s0, u1, s0, u0, s1, u0, s1, u1, s0, u1, s1);
      }
    }
    return new Float32Array(v);
  }
  function buildThreads() {
    const v = [];
    for (let k = 0; k < THREADS; k++) {
      const s = (k + 0.5) / THREADS;
      for (let i = 0; i < SEG; i++) v.push(i / SEG, s, (i + 1) / SEG, s); // GL_LINES pairs
    }
    return new Float32Array(v);
  }

  // ---------- shaders ----------
  const VS = `
attribute vec2 a;              // (u, s)
uniform vec2 uView;            // viewport, CSS px
uniform float uScroll, uPage, uTime, uFocal, uWidth, uMode, uSeed;
varying float vFace, vS, vU;
const float PI = 3.14159265;
float th(float x){ float e = exp(2.4 * x); return (e - 1.0 / e) / (e + 1.0 / e) / 0.984; } // tanh, normalised
void main(){
  float y = -300.0 + a.x * (uPage + 600.0);              // page Y in px
  float W = uView.x;
  // the path rests near one edge, then sweeps through space to the other
  float sw = sin(y / 980.0 + 0.6 + uSeed + uTime * 0.03);
  float cx = W * 0.46 * th(sw);
  float cz = 260.0 * sin(y / 760.0 + uSeed * 1.7 + uTime * 0.05);      // swings towards and away from the camera
  float tw = y / 430.0 + uSeed * 2.3 + uTime * 0.28;                   // twist along the ribbon
  float s = a.y - 0.5;
  float wid = uWidth * (0.8 + 0.2 * sin(y / 610.0 + 1.3));
  vec3 across = vec3(cos(tw), 0.18 * sin(tw * 0.5), sin(tw));
  vec3 p = vec3(cx, -y, cz) + across * s * wid;
  p.y += 14.0 * sin(y / 150.0 + a.y * 6.0 + uTime * 0.6) * uMode; // threads ripple a little
  // camera follows the scroll; depth 0 maps 1:1 to CSS px
  vec3 v = p - vec3(0.0, -(uScroll + uView.y * 0.5), uFocal);
  float w = -v.z;
  gl_Position = vec4(v.x * 2.0 * uFocal / (W * w), v.y * 2.0 * uFocal / (uView.y * w), 0.0, 1.0);
  vFace = abs(cos(tw));                                   // 1 = silk facing the viewer
  vS = a.y; vU = a.x;
}`;
  const FS = `
precision mediump float;
uniform vec2 uRes;
uniform vec2 uCalm;              // where the calm text column ends and full strength begins (0 = middle, .5 = edge)
uniform float uKind, uAlpha;   // uKind mirrors uMode (separate name: uniforms shared across stages must match precision)
uniform vec3 uC1, uC2, uShade, uPearl;
varying float vFace, vS, vU;
void main(){
  vec3 body = mix(uC1, uC2, vS);
  vec3 c = mix(uShade, body, smoothstep(0.1, 0.8, vFace));
  float edge = smoothstep(0.32, 0.5, abs(vS - 0.5));      // sheet glows at its edges
  float a;
  if (uKind < 0.5) {                                        // translucent sheet
    a = (0.09 + 0.2 * vFace + 0.38 * edge);
    c = mix(c, uPearl, 0.45 * edge * vFace);
  } else {                                                  // threads
    a = 0.45 + 0.55 * vFace;
    c = mix(c, uPearl, 0.6 * vFace * vFace);
  }
  float side = abs(gl_FragCoord.x / uRes.x - 0.5);          // calm behind the text column
  a *= mix(0.16, 1.0, smoothstep(uCalm.x, uCalm.y, side)) * uAlpha;
  gl_FragColor = vec4(c * a, a);
}`;

  let prog;
  try {
    // compile off the main thread where the browser can (KHR_parallel_shader_compile), checking back each frame
    const par = gl.getExtension('KHR_parallel_shader_compile');
    const vs = gl.createShader(gl.VERTEX_SHADER); gl.shaderSource(vs, VS); gl.compileShader(vs);
    const fs = gl.createShader(gl.FRAGMENT_SHADER); gl.shaderSource(fs, FS); gl.compileShader(fs);
    prog = gl.createProgram(); gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (par) for (let i = 0; i < 300 && !gl.getProgramParameter(prog, par.COMPLETION_STATUS_KHR); i++) await new Promise(r => requestAnimationFrame(r));
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getShaderInfoLog(vs) || gl.getShaderInfoLog(fs) || 'link');
  } catch (e) { cv.remove(); giveUp(); return; }
  await nextTask();
  gl.useProgram(prog);
  const loc = gl.getAttribLocation(prog, 'a');
  const mk = data => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW); return { b, n: data.length / 2 }; };
  const sheet = mk(buildSheet());
  const threads = mk(buildThreads());
  const U = {};
  ['uView', 'uScroll', 'uPage', 'uTime', 'uFocal', 'uWidth', 'uMode', 'uKind', 'uSeed', 'uRes', 'uCalm', 'uAlpha', 'uC1', 'uC2', 'uShade', 'uPearl'].forEach(n => { U[n] = gl.getUniformLocation(prog, n); });
  gl.enable(gl.BLEND);

  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
  const PAL = {
    dark: { c1: hex('#3FD6FF'), c2: hex('#3D6BFF'), shade: hex('#6A35F0'), pearl: hex('#EAF6FF'), alpha: 1.0, additive: true },
    light: { c1: hex('#0E86C9'), c2: hex('#2F5BFB'), shade: hex('#6A3BE0'), pearl: hex('#9DC6FF'), alpha: 0.75, additive: false },
  };

  let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  let pageH = 1;
  function resize() {
    const w = window.innerWidth, h = window.innerHeight;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    gl.viewport(0, 0, cv.width, cv.height);
    pageH = document.documentElement.scrollHeight;
  }

  const t0 = performance.now();
  function draw(now) {
    const pal = PAL[doc.dataset.theme === 'light' ? 'light' : 'dark'];
    const w = window.innerWidth, h = window.innerHeight;
    const focal = h * 1.2; // camera distance: depth 0 is 1:1 with the page
    gl.blendFunc(gl.ONE, pal.additive ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U.uView, w, h);
    gl.uniform2f(U.uRes, cv.width, cv.height);
    // the text column is up to 1280px wide: the silk keeps its strength in the margins and quietens as it passes under text
    const text = Math.min(0.5, 640 / w);
    gl.uniform2f(U.uCalm, Math.max(0.14, text * 0.84), Math.max(0.4, Math.min(0.5, text + 0.056)));
    gl.uniform1f(U.uScroll, window.scrollY);
    gl.uniform1f(U.uPage, pageH);
    gl.uniform1f(U.uTime, reduced ? 0 : (now - t0) / 1000);
    gl.uniform1f(U.uFocal, focal);
    gl.uniform3fv(U.uC1, pal.c1); gl.uniform3fv(U.uC2, pal.c2); gl.uniform3fv(U.uShade, pal.shade); gl.uniform3fv(U.uPearl, pal.pearl);
    // the main ribbon, and a thinner one weaving on the opposite side
    for (const [seed, width, alpha] of [[0, small() ? 180 : 320, 1], [Math.PI, small() ? 110 : 190, 0.7]]) {
      gl.uniform1f(U.uSeed, seed);
      gl.uniform1f(U.uWidth, width);
      gl.uniform1f(U.uAlpha, pal.alpha * alpha * (small() ? 0.55 : 1)); // phones: text spans the whole width
      for (const [buf, mode, prim] of [[sheet, 0, gl.TRIANGLES], [threads, 1, gl.LINES]]) {
        gl.bindBuffer(gl.ARRAY_BUFFER, buf.b);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        gl.uniform1f(U.uMode, mode); gl.uniform1f(U.uKind, mode);
        gl.drawArrays(prim, 0, buf.n);
      }
    }
  }

  // ---------- loop: rAF only (never draw inside scroll events), adaptive quality ----------
  let raf = 0, slow = 0, frames = 0, lastT = 0, dirty = true;

  // ---------- home page: the silk lives below the projects only ----------
  // From the top of the page through the end of "Selected work" the silk is not drawn at all (no frames;
  // the canvas fades out), so the project deck scrolls with nothing else redrawing behind it. It fades back
  // in as the section after the projects comes into view. Pages without the deck keep it everywhere.
  const work = document.getElementById('work');
  const gate = work && work.querySelector('.deck') ? work.nextElementSibling : null;
  let active = !gate || !('IntersectionObserver' in window);

  function loop(now) {
    raf = 0;
    if (document.hidden || !active) return;
    if (!reduced || dirty) { draw(now); dirty = false; }
    if (lastT) {
      const dt = now - lastT; frames++;
      if (dt > 30) slow++;
      if (frames === 90) { // after ~1.5 s: if a third of frames were slow, render lighter
        if (slow > 30 && dpr > 1) { dpr = 1; resize(); }
        frames = 0; slow = 0;
      }
    }
    lastT = now;
    if (!reduced) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf && active) raf = requestAnimationFrame(loop); };
  // The silk starts only once the "+ More" card under the projects has left the top of the screen, and stops as soon
  // as it comes back: nothing starts drawing while that card is in view (that is where phones stuttered).
  const after = (work && work.querySelector('.more-work')) || gate;
  if (gate && !active) {
    new IntersectionObserver(([e]) => {
      const on = after === gate ? (e.isIntersecting || e.boundingClientRect.bottom < 0) : (!e.isIntersecting && e.boundingClientRect.bottom <= 0);
      if (on === active) return;
      active = on;
      cv.classList.toggle('is-on', on);
      if (on) { lastT = 0; dirty = true; kick(); }
    // the watched area reaches far below the screen, so a jump straight past the card counts too (same start moment)
    }, after === gate ? {} : { rootMargin: '0px 0px 100000px 0px' }).observe(after);
  }

  resize();
  if (active) requestAnimationFrame(t => { draw(t); cv.classList.add('is-on'); });
  // Warm the GPU while nobody is scrolling: one frame drawn at idle on the still invisible canvas, so the first
  // visible frame later costs no buffer upload or shader set-up.
  else whenIdle(3000).then(() => { if (!active) draw(performance.now()); });
  window.addEventListener('scroll', () => { dirty = true; kick(); }, { passive: true });
  window.addEventListener('resize', () => { resize(); dirty = true; kick(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { lastT = 0; dirty = true; kick(); });
  new MutationObserver(() => { dirty = true; kick(); }).observe(doc, { attributes: true, attributeFilter: ['data-theme'] });
  if ('ResizeObserver' in window) new ResizeObserver(() => { pageH = document.documentElement.scrollHeight; }).observe(document.body);
  kick();
  }
})();
