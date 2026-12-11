/* Новогодний снег на всех страницах.
   Чтобы убрать раньше срока: в data/site-config.json поставьте "seasonalSnow": false
   и пересоберите сайт командой python3 _build/generate.py.
   Если флаг не трогать, снег сам пропадёт в дату seasonalSnowUntil. */
(function () {
  "use strict";

  var cfg = window.ALFA_CONFIG || {};
  if (!cfg.seasonalSnow) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (cfg.seasonalSnowUntil) {
    var end = new Date(cfg.seasonalSnowUntil + "T00:00:00");
    if (!isNaN(end.getTime()) && Date.now() >= end.getTime()) return;
  }

  var canvas = document.createElement("canvas");
  canvas.className = "snow";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);

  var ctx = canvas.getContext("2d");
  var flakes = [];
  var running = true;
  var width = 0;
  var height = 0;

  function makeFlake(anywhere) {
    var depth = Math.random();
    return {
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : -8,
      r: 0.7 + depth * 2.1,
      vy: 0.35 + depth * 1.1,
      vx: (Math.random() - 0.5) * 0.3,
      wobble: Math.random() * Math.PI * 2,
      alpha: 0.32 + depth * 0.5
    };
  }

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#ffffff";
    var count = Math.round(Math.min(100, Math.max(32, width / 18)));
    if (flakes.length > count) flakes.length = count;
    while (flakes.length < count) flakes.push(makeFlake(true));
  }

  function frame() {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    for (var i = 0; i < flakes.length; i++) {
      var flake = flakes[i];
      flake.wobble += 0.012;
      flake.x += flake.vx + Math.sin(flake.wobble) * 0.32;
      flake.y += flake.vy;
      if (flake.y > height + 6) {
        flakes[i] = makeFlake(false);
        continue;
      }
      if (flake.x < -6) flake.x = width + 6;
      if (flake.x > width + 6) flake.x = -6;
      ctx.globalAlpha = flake.alpha;
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      running = false;
      return;
    }
    if (!running) {
      running = true;
      requestAnimationFrame(frame);
    }
  });
  requestAnimationFrame(frame);
})();
