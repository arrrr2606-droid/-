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
      y: anywhere ? Math.random() * height : -12,
      r: 3.4 + depth * 3.8,
      vy: 0.28 + depth * 0.85,
      vx: (Math.random() - 0.5) * 0.25,
      wobble: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI,
      spin: (Math.random() - 0.5) * 0.01,
      alpha: 0.55 + depth * 0.4
    };
  }

  function drawFlake(flake) {
    ctx.save();
    ctx.translate(flake.x, flake.y);
    ctx.rotate(flake.rot);
    ctx.globalAlpha = flake.alpha;
    ctx.lineWidth = Math.max(0.9, flake.r * 0.12);
    ctx.beginPath();
    for (var arm = 0; arm < 6; arm++) {
      ctx.rotate(Math.PI / 3);
      ctx.moveTo(0, 0);
      ctx.lineTo(0, flake.r);
      var at = flake.r * 0.58;
      var branch = flake.r * 0.32;
      ctx.moveTo(0, at);
      ctx.lineTo(branch, at + branch * 0.55);
      ctx.moveTo(0, at);
      ctx.lineTo(-branch, at + branch * 0.55);
    }
    ctx.stroke();
    ctx.restore();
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
    ctx.strokeStyle = "#ffffff";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    var count = Math.round(Math.min(70, Math.max(24, width / 24)));
    if (flakes.length > count) flakes.length = count;
    while (flakes.length < count) flakes.push(makeFlake(true));
  }

  function frame() {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    for (var i = 0; i < flakes.length; i++) {
      var flake = flakes[i];
      flake.wobble += 0.008;
      flake.rot += flake.spin;
      flake.x += flake.vx + Math.sin(flake.wobble) * 0.4;
      flake.y += flake.vy;
      if (flake.y > height + flake.r) {
        flakes[i] = makeFlake(false);
        continue;
      }
      if (flake.x < -flake.r) flake.x = width + flake.r;
      if (flake.x > width + flake.r) flake.x = -flake.r;
      drawFlake(flake);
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
