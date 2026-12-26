(() => {
  "use strict";
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d", {alpha:false});
  if (!ctx) return;
  const glyphs = "0123456789アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン";
  const size = 16;
  let width, height, drops, atlas, cellPx, rows, last = 0, raf = 0, mode = 'auto', intensity = 'normal';
  const frameIntervals = {low:100, normal:50, high:32};
  try { const v=localStorage.getItem('mx-rain-intensity'); if (Object.hasOwn(frameIntervals,v)) intensity=v; } catch(e) {}
  let lastDraw = performance.now(), frames = 0, recoveries = 0;
  try { const saved = localStorage.getItem('mx-rain-mode'); if (['auto','play','pause'].includes(saved)) mode = saved; } catch(e) {}
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const running = () => mode !== 'pause' && (mode === 'play' || !motion.matches) && !document.hidden;
  // Render a finite trail onto a genuinely black framebuffer on every draw.
  // Repeated translucent black overlays can quantize to a nonzero RGB residue.
  const randomGlyph = () => Math.floor(Math.random() * glyphs.length);
  const randomLength = () => 15 + Math.floor(Math.random() * 15);
  function makeDrop(initial = false) {
    const length = randomLength();
    return {
      head: initial ? Math.floor(Math.random() * rows) : -Math.floor(Math.random() * 12),
      length,
      glyphs: Array.from({length}, randomGlyph),
      delay: Math.floor(Math.random() * 18),
      bright: Math.random() < .12
    };
  }
  function makeAtlas(dpr) {
    cellPx = Math.ceil(size * dpr);
    atlas = document.createElement("canvas");
    atlas.width = cellPx * glyphs.length;
    atlas.height = cellPx * 2;
    const a = atlas.getContext("2d");
    a.font = Math.round(cellPx * .96) + "px monospace";
    a.textBaseline = "middle";
    a.textAlign = "center";
    for (let shade = 0; shade < 2; shade++) {
      a.fillStyle = shade ? "#caffbf" : "#39ff14";
      for (let i = 0; i < glyphs.length; i++) {
        a.save();
        a.beginPath();
        a.rect(i * cellPx, shade * cellPx, cellPx, cellPx);
        a.clip();
        a.fillText(glyphs[i], (i + .5) * cellPx, (shade + .5) * cellPx);
        a.restore();
      }
    }
  }
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, width <= 600 ? 1.5 : 2);
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    ctx.setTransform(canvas.width / Math.max(1, width), 0, 0, canvas.height / Math.max(1, height), 0, 0);
    rows = Math.ceil(height / size);
    makeAtlas(dpr);
    drops = Array.from({length: Math.ceil(width / size)}, () => makeDrop(true));
  }
  function draw() {
    lastDraw = performance.now(); frames++;
    // Clear every physical pixel, including edges on fractional DPR screens.
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
    drops.forEach((drop, i) => {
      const x = i * size;
      for (let age = 0; age < drop.length; age++) {
        const y = drop.head - age;
        if (y < 0 || y >= rows) continue;
        const t = 1 - age / drop.length;
        // A smooth fade with a finite cutoff; no prior pixels survive a frame.
        ctx.globalAlpha = age === 0 ? 1 : .68 * t * t;
        const shade = age === 0 && drop.bright ? 1 : 0;
        ctx.drawImage(atlas, drop.glyphs[age] * cellPx, shade * cellPx, cellPx, cellPx,
          x, y * size, size, size);
      }
      if (drop.head > rows + drop.length + drop.delay) {
        drops[i] = makeDrop();
      } else {
        drop.head++;
        drop.glyphs.pop();
        drop.glyphs.unshift(randomGlyph());
      }
    });
    ctx.globalAlpha = 1;
  }
  function frame(now) {
    raf = 0;
    if (!running()) return;
    if (now - last >= frameIntervals[intensity]) { draw(); last = now; }
    raf = requestAnimationFrame(frame);
  }
  function sync() {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    lastDraw = performance.now();
    if (running()) raf = requestAnimationFrame(frame);
  }
  resize();
  draw();
  sync();
  window.addEventListener("resize", () => { resize(); draw(); sync(); });
  document.addEventListener("visibilitychange", sync);
  window.addEventListener("pageshow", sync);
  window.addEventListener("focus", sync);
  if (motion.addEventListener) motion.addEventListener("change", sync);
  else if (motion.addListener) motion.addListener(sync);
  window.addEventListener("matrix-control", e => {
    if (["auto","play","pause"].includes(e.detail)) mode = e.detail;
    if (e.detail === "restart") { resize(); draw(); mode = "play"; }
    try { localStorage.setItem('mx-rain-mode', mode); } catch(e) {}
    sync();
  });
  window.addEventListener("matrix-intensity", e => {
    if (!Object.hasOwn(frameIntervals,e.detail)) return;
    intensity=e.detail;
    try {localStorage.setItem('mx-rain-intensity',intensity)} catch(e) {}
    sync();
  });
  // Recover initialization without converting automatic motion into forced play.
  setTimeout(() => { if (running()) { resize(); draw(); sync(); } }, 2000);
  // Recover stalled scheduling without overriding accessibility or intentional pause.
  setInterval(() => {
    if (!running() || performance.now() - lastDraw < 1800) return;
    recoveries++;
    draw();
    sync();
  }, 1000);
  window.matrixRainStatus = () => ({mode, intensity, renderer:"finite-trails", reducedMotion:motion.matches, running:!!raf, visible:!document.hidden, frames, recoveries, lastFrameAgeMs:Math.round(performance.now()-lastDraw)});
})();

