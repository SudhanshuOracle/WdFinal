(function (global) {
  'use strict';

  var AlBaik = (global.AlBaik = global.AlBaik || {});

  // Interactive 3D Rotating Wireframe of a Vertical Shawarma Rotisserie Spit
  AlBaik.initSpecsCanvas = function initSpecsCanvas(canvas) {
    if (!canvas) return function () {};
    var ctx = canvas.getContext('2d');
    if (!ctx) return function () {};

    var prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    var rotation = 0;
    var baseSpeed = 0.0085;
    var hoverBoost = 0;
    var rafId = 0;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var width = Math.floor(canvas.clientWidth * dpr);
      var height = Math.floor(canvas.clientHeight * dpr);
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
    }

    function onEnter() {
      hoverBoost = 0.022;
    }

    function onLeave() {
      hoverBoost = 0;
    }

    var parent = canvas.parentElement;
    if (parent) {
      parent.addEventListener('pointerenter', onEnter);
      parent.addEventListener('pointerleave', onLeave);
    }
    window.addEventListener('resize', resize, { passive: true });
    resize();

    var spitRings = [
      { y: -0.92, r: 0.56, accent: false },
      { y: -0.78, r: 0.24, accent: false },
      { y: -0.54, r: 0.34, accent: false },
      { y: -0.26, r: 0.43, accent: false },
      { y: 0.04, r: 0.50, accent: true },
      { y: 0.32, r: 0.54, accent: true },
      { y: 0.58, r: 0.51, accent: false },
      { y: 0.78, r: 0.38, accent: false },
      { y: 0.90, r: 0.16, accent: false },
    ];

    function draw() {
      resize();
      var w = canvas.width;
      var h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      var isDark =
        document.documentElement.getAttribute('data-theme') === 'dark';
      var strokeMain = isDark
        ? 'rgba(244, 239, 234, 0.26)'
        : 'rgba(26, 20, 18, 0.22)';
      var strokeAccent = isDark
        ? 'rgba(204, 75, 44, 0.88)'
        : 'rgba(166, 52, 27, 0.82)';

      var cx = w * 0.68;
      var cy = h * 0.45;
      var scaleY = Math.min(w, h) * 0.36;
      var scaleX = scaleY * 0.84;

      if (!prefersReduced) {
        rotation += baseSpeed + hoverBoost;
      }

      ctx.lineWidth = Math.max(1.2, w / 420);

      // Central vertical rotisserie skewer
      ctx.beginPath();
      ctx.strokeStyle = strokeAccent;
      ctx.moveTo(cx, cy - 1.06 * scaleY);
      ctx.lineTo(cx, cy + 1.04 * scaleY);
      ctx.stroke();

      // Horizontal stacked layers
      for (var i = 0; i < spitRings.length; i++) {
        var ring = spitRings[i];
        ctx.beginPath();
        ctx.strokeStyle = ring.accent ? strokeAccent : strokeMain;
        var rx = ring.r * scaleX;
        var ry = ring.r * scaleX * 0.22;
        var py = cy - ring.y * scaleY;
        ctx.ellipse(cx, py, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Rotating vertical meridians
      var meridians = 12;
      for (var m = 0; m < meridians; m++) {
        var theta = rotation + (m * Math.PI * 2) / meridians;
        var cosT = Math.cos(theta);
        var sinT = Math.sin(theta);

        ctx.beginPath();
        ctx.strokeStyle = m % 3 === 0 ? strokeAccent : strokeMain;
        for (var j = 1; j < spitRings.length; j++) {
          var r2 = spitRings[j];
          var px = cx + cosT * r2.r * scaleX;
          var py2 = cy - r2.y * scaleY + sinT * r2.r * scaleX * 0.22;
          if (j === 1) ctx.moveTo(px, py2);
          else ctx.lineTo(px, py2);
        }
        ctx.stroke();
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    }

    rafId = requestAnimationFrame(draw);

    return function cleanup() {
      cancelAnimationFrame(rafId);
      if (parent) {
        parent.removeEventListener('pointerenter', onEnter);
        parent.removeEventListener('pointerleave', onLeave);
      }
      window.removeEventListener('resize', resize);
    };
  };
})(window);
