(() => {
  "use strict";
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const glyphs = "0123456789アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン";
  const size = 16;
  let width, height, drops, last = 0, raf = 0, mode = 'auto', intensity = 'normal';
  const frameIntervals = {low:100, normal:50, high:32};
  try { const v=localStorage.getItem('mx-rain-intensity'); if (Object.hasOwn(frameIntervals,v)) intensity=v; } catch(e) {}
  let lastDraw = performance.now(), frames = 0, recoveries = 0;
  try { const saved = localStorage.getItem('mx-rain-mode'); if (['auto','play','pause'].includes(saved)) mode = saved; } catch(e) {}
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const running = () => mode !== 'pause' && (mode === 'play' || !motion.matches) && !document.hidden;
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, width <= 600 ? 1.5 : 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    drops = Array.from({length: Math.ceil(width / size)}, () => Math.random() * height / size);
  }
  function draw() {
    lastDraw = performance.now(); frames++;
    ctx.fillStyle = "rgba(0,0,0,0.09)";
    ctx.fillRect(0, 0, width, height);
    ctx.font = size + "px monospace";
    drops.forEach((y, i) => {
      ctx.fillStyle = Math.random() < 0.08 ? "#caffbf" : "#39ff14";
      ctx.fillText(glyphs[Math.floor(Math.random() * glyphs.length)], i * size, y * size);
      drops[i] = y * size > height && Math.random() > 0.96 ? 0 : y + 1;
    });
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
  window.matrixRainStatus = () => ({mode, intensity, reducedMotion:motion.matches, running:!!raf, visible:!document.hidden, frames, recoveries, lastFrameAgeMs:Math.round(performance.now()-lastDraw)});
})();

