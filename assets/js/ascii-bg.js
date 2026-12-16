// Full-page halftone backdrop: a rotating Earth with an orbiting moon and parallax stars, drawn as dots.
(function () {
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var cv = document.createElement("canvas"); cv.className = "ascii-bg"; cv.setAttribute("aria-hidden", "true");
  document.body.insertBefore(cv, document.body.firstChild);
  var ctx = cv.getContext("2d"), P, cols, rows, W, H, buf, zb;
  var px = 0, py = 0, tx = 0, ty = 0, spin = 0, t = 0;

  function hash(x, y) { var h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vnoise(x, y, per) {
    var xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    var x0 = ((xi % per) + per) % per, x1 = (x0 + 1) % per, a = hash(x0, yi), b = hash(x1, yi), c = hash(x0, yi + 1), d = hash(x1, yi + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, per) { var s = 0, n = 0, a = .5, f = 1; for (var i = 0; i < 4; i++) { s += a * vnoise(x * f, y * f, per * f); n += a; a *= .5; f *= 2; } return s / n; }
  var TW = 128, TH = 64, land = new Float32Array(TW * TH), cloud = new Float32Array(TW * TH);
  for (var j = 0; j < TH; j++) for (var i = 0; i < TW; i++) { var k = j * TW + i, lat = Math.abs(j / TH - .5) * 2; land[k] = fbm(i / TW * 8, j / TH * 4, 8) - .06 * lat * lat; cloud[k] = fbm(i / TW * 8 * 1.7 + 5, j / TH * 4 * 2.2 + 9, 14); }
  function tex(A, lon, lat) { var x = Math.floor(((lon / 6.2832) % 1 + 1) % 1 * TW), y = Math.max(0, Math.min(TH - 1, Math.floor((.5 - lat / 3.1416) * TH))); return A[y * TW + x]; }

  function measure() {
    var dpr = Math.min(1.5, devicePixelRatio || 1); W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    P = W < 700 ? 7 : 9; cols = Math.ceil(W / P) + 1; rows = Math.ceil(H / P) + 1;
  }
  var LX = -.55, LY = -.5, LZ = .67, LL = Math.hypot(LX, LY, LZ); LX /= LL; LY /= LL; LZ /= LL;

  function sphere(cx, cy, Rc, shade, zoff, atmo) {
    var c0 = Math.max(0, Math.floor(cx - Rc * 1.1)), c1 = Math.min(cols - 1, Math.ceil(cx + Rc * 1.1));
    var r0 = Math.max(0, Math.floor(cy - Rc * 1.1)), r1 = Math.min(rows - 1, Math.ceil(cy + Rc * 1.1));
    for (var r = r0; r <= r1; r++) for (var c = c0; c <= c1; c++) {
      var nx = (c + .5 - cx) / Rc, ny = (r + .5 - cy) / Rc, q = nx * nx + ny * ny, lv, z;
      if (q < 1) { z = Math.sqrt(1 - q) + zoff; lv = shade(nx, ny, Math.sqrt(1 - q)); }
      else if (atmo && q < 1.1) { lv = nx * LX + ny * LY > -.1 ? .22 : 0; z = -.5 + zoff; }
      else continue;
      var idx = r * cols + c;
      if (zb[idx] < z) { zb[idx] = z; buf[idx] = lv; }
    }
  }
  function earthShade(nx, ny, nz) {
    var a = .38, ca = Math.cos(a), sa = Math.sin(a), y1 = ny * ca - nz * sa, z1 = ny * sa + nz * ca;
    var lat = Math.asin(Math.max(-1, Math.min(1, -y1))), lon = Math.atan2(nx, z1) + spin;
    var h = tex(land, lon, lat), isLand = h > .52, cl = tex(cloud, lon + t * .02, lat), d = nx * LX + ny * LY + nz * LZ, v;
    if (d <= 0) v = .04; else v = (isLand ? .5 + (h - .52) * 1.6 : .24) * (.2 + d);
    if (cl > .6) v = Math.max(v, (cl - .5) * 1.8 * (.25 + d));
    if (isLand && d > 0 && Math.abs(lat) > 1.25) v = .9 * d + .1;
    return Math.min(1, Math.pow(Math.min(1, v), .85));
  }
  function moonShade(nx, ny, nz) {
    var d = nx * LX + ny * LY + nz * LZ; if (d <= 0) return .05;
    return Math.min(1, .15 + .85 * d * (fbm(nx * 3 + 11, ny * 3 + 4, 6) > .6 ? .75 : 1));
  }

  function frame(now) {
    t = now / 1000; if (!reduce) spin = t * .12;
    px += (tx - px) * .06; py += (ty - py) * .06;
    var n = cols * rows; buf = new Float32Array(n); zb = new Float32Array(n).fill(-9);
    var sy = window.scrollY, small = W < 700;
    for (var L = 0; L < 2; L++) {   // two parallax star layers
      var rate = L ? .25 : .08, off = Math.floor(sy * rate / P), ox = Math.round(px * (L ? 3 : 1));
      for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
        var s = hash(c - ox + L * 977, r + off + L * 311);
        if (s > .9935) buf[r * cols + c] = (.35 + .35 * Math.sin(t * (1 + s * 5) + s * 40)) * (L ? 1 : .7);
      }
    }
    var R = Math.min(W * (small ? .4 : .27), H * (small ? .3 : .46)) / P;
    var ex = cols * (small ? .55 : .27) + px * 4, ey = rows * (small ? .72 : .78) - sy * .22 / P + py * 2;
    var ph = t * .22, mx = ex + Math.cos(ph) * R * 1.55, my = ey + Math.sin(ph) * R * .35 - R * .25, front = Math.sin(ph) > 0;
    sphere(ex, ey, R, earthShade, 0, true);
    sphere(mx, my, R * .17, moonShade, front ? 2 : -2, false);
    ctx.clearRect(0, 0, W, H); ctx.fillStyle = "#111"; ctx.beginPath();
    for (var rr = 0; rr < rows; rr++) for (var cc = 0; cc < cols; cc++) {
      var lv = buf[rr * cols + cc]; if (lv < .07) continue;
      var rad = P * .56 * Math.sqrt(Math.min(1, lv)), x = (cc + .5) * P, y = (rr + .5) * P;
      ctx.moveTo(x + rad, y); ctx.arc(x, y, rad, 0, 6.2832);
    }
    ctx.fill();
  }
  var last = 0, running = true;
  function loop(now) { if (running && now - last > 66) { last = now; frame(now); } if (!reduce) requestAnimationFrame(loop); }
  addEventListener("pointermove", function (e) { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; window.__pointer = { x: tx, y: ty }; }, { passive: true });
  addEventListener("resize", function () { measure(); if (reduce) frame(performance.now()); });
  addEventListener("scroll", function () { if (reduce) frame(performance.now()); }, { passive: true });
  document.addEventListener("visibilitychange", function () { running = !document.hidden; });
  measure(); requestAnimationFrame(loop); if (reduce) frame(performance.now());
})();
