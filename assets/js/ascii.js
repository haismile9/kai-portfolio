// Halftone portrait: dots sized by brightness on a square grid. Brightness doubles as a
// depth map, so bright areas (face, hands) shift more than dark ones with the pointer.
(function () {
  "use strict";
  var D = window.ASCII_KAI, host = document.getElementById("hero-img"), cv = document.getElementById("ascii");
  if (!D || !cv || !host || !cv.getContext) return;
  host.classList.add("live");
  var ctx = cv.getContext("2d"), SC = D.cols, SR = D.rows.length, MAXV = D.ramp.length - 1;
  var src = new Float32Array(SC * SR);
  D.rows.forEach(function (row, y) { for (var x = 0; x < SC; x++) src[y * SC + x] = Math.max(0, D.ramp.indexOf(row[x])) / MAXV; });
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var COLS = 120, ROWS, W, H, pitch, visible = true, last = 0, px = 0, py = 0, t0 = performance.now();

  function size() {
    var dpr = Math.min(2, devicePixelRatio || 1), r = host.getBoundingClientRect();
    W = r.width; H = r.height; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); pitch = W / COLS; ROWS = Math.floor(H / pitch);
  }
  function s(u, v) { // bilinear sample, u and v in 0..1
    var x = u * (SC - 1), y = v * (SR - 1);
    if (x < 0 || y < 0 || x > SC - 1 || y > SR - 1) return 0;
    var x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0, x1 = Math.min(SC - 1, x0 + 1), y1 = Math.min(SR - 1, y0 + 1);
    return (src[y0 * SC + x0] * (1 - fx) + src[y0 * SC + x1] * fx) * (1 - fy) + (src[y1 * SC + x0] * (1 - fx) + src[y1 * SC + x1] * fx) * fy;
  }
  function draw(now) {
    var t = (now - t0) / 1000, reveal = reduce ? 2 : t * .7, scan = (t * .2) % 1.4 - .1;
    var p = window.__pointer || { x: 0, y: 0 };
    var gx = reduce ? 0 : p.x + Math.sin(t * .6) * .35, gy = reduce ? 0 : p.y * .6 + Math.cos(t * .45) * .2;
    px += (gx - px) * .12; py += (gy - py) * .12;
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = "#161616"; ctx.beginPath();
    for (var j = 0; j < ROWS; j++) {
      var v = (j + .5) / ROWS; if (v > reveal) break;
      for (var i = 0; i < COLS; i++) {
        var u = (i + .5) / COLS, d = s(u, v), u2 = u, v2 = v;
        for (var k = 0; k < 2; k++) { u2 = u - px * (d - .45) * .05; v2 = v - py * (d - .45) * .03; d = s(u2, v2); }
        var lv = d;
        if (!reduce) {
          if (Math.abs(v - scan) < .02) lv = Math.min(1, lv * 1.25 + .05);
          if (v > reveal - .1) lv *= Math.random();               // dots grow in at the reveal edge
          else lv *= 1 + (Math.random() - .5) * .08;              // subtle shimmer
        }
        if (lv < .07) continue;
        var r = pitch * .54 * Math.sqrt(Math.min(1, lv)), cx = (i + .5) * pitch, cy = (j + .5) * pitch;
        ctx.moveTo(cx + r, cy); ctx.arc(cx, cy, r, 0, 6.2832);
      }
    }
    ctx.fill();
  }
  function loop(now) { if (visible && now - last > 55) { last = now; draw(now); } if (!reduce || now - t0 < 400) requestAnimationFrame(loop); }
  if ("ResizeObserver" in window) new ResizeObserver(function () { size(); if (reduce) draw(performance.now()); }).observe(host); else addEventListener("resize", size);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(host);
  size(); requestAnimationFrame(loop);
})();
