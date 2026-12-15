(() => {
  "use strict";
  const canvas = document.getElementById("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const glyphs = "0123456789アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン";
  const size = 16;
  let width, height, drops, last = 0;
  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    drops = Array.from({length: Math.ceil(width / size)}, () => Math.random() * height / size);
  }
  function draw() {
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
    if (now - last >= 50) { draw(); last = now; }
    requestAnimationFrame(frame);
  }
  resize();
  draw();
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) requestAnimationFrame(frame);
  window.addEventListener("resize", () => { resize(); draw(); });
})();
