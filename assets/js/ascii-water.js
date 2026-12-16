// A band of halftone "water" above the footer: the word "kai" and a row of lamps, reflected with ripples.
(function () {
  "use strict";
  var footer = document.getElementById("site-footer"); if (!footer) return;
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var band = document.createElement("div"); band.className = "water"; band.setAttribute("aria-hidden", "true");
  var cv = document.createElement("canvas"); band.appendChild(cv); footer.parentNode.insertBefore(band, footer);
  var ctx = cv.getContext("2d"), P, cols, rows, hor, W, H, src, lamps = [], visible = true, last = 0;

  function build() {
    var dpr = Math.min(2, devicePixelRatio || 1); W = band.clientWidth; H = band.clientHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    P = W < 700 ? 4 : 5; cols = Math.floor(W / P); rows = Math.floor(H / P); hor = Math.floor(rows * .52);
    var o = document.createElement("canvas"); o.width = cols; o.height = hor; var c = o.getContext("2d");
    c.fillStyle = "#fff"; c.fillRect(0, 0, cols, hor); c.fillStyle = "#000"; c.textAlign = "center";
    c.font = "500 " + (hor * 1.05) + 'px "Helvetica Neue", Arial, sans-serif'; c.fillText("kai", cols / 2, hor - 2);
    var d = c.getImageData(0, 0, cols, hor).data; src = new Float32Array(cols * hor);
    for (var i = 0; i < src.length; i++) src[i] = 1 - d[i * 4] / 255;
    lamps = []; for (var x = 3; x < cols - 2; x += 10 + Math.floor(Math.abs(Math.sin(x * 12.9)) * 5)) lamps.push([x, Math.abs(Math.sin(x * 78.2)) * 40]);
  }
  function draw(now) {
    var t = reduce ? 0 : now / 1000, ink = new Path2D(), warm = new Path2D(), dr = P * .56;
    ctx.clearRect(0, 0, W, H);
    var dot = function (p, i, j, lv) { if (lv < .07) return; var r = dr * Math.sqrt(Math.min(1, lv)), x = (i + .5) * P, y = (j + .5) * P; p.moveTo(x + r, y); p.arc(x, y, r, 0, 6.2832); };
    for (var j = 0; j < hor; j++) for (var i = 0; i < cols; i++) dot(ink, i, j, src[j * cols + i]);
    var depth = rows - hor;
    for (var d = 1; d < depth; d++) {
      var m = hor - 1 - Math.round(d * .9), fade = 1 - d / depth * .85; if (m < 0) break;
      for (i = 0; i < cols; i++) {
        var sx = Math.round(i + Math.sin(d * .9 + t * 1.6 + i * .05) * (.8 + d * .18));
        if (sx < 0 || sx >= cols) continue;
        var band_ = .65 + .35 * Math.max(0, Math.sin(d * 1.7 - t * 2.2 + i * .11));
        dot(ink, i, hor + d, src[m * cols + sx] * .95 * band_ * fade);
      }
    }
    for (var k = 0; k < lamps.length; k++) {
      var lx = lamps[k][0], f = .65 + .35 * Math.sin(t * (1.6 + k % 3 * .5) + lamps[k][1]);
      dot(warm, lx, hor - 2, f);
      for (d = 1; d < depth; d++) {
        var wx = lx + Math.sin(d * .9 + t * 1.6 + lx * .05) * (.8 + d * .18), a = f * Math.exp(-d / 6) * (.4 + .6 * Math.max(0, Math.sin(d * 1.7 - t * 2.2 + lx * .11)));
        dot(warm, Math.round(wx), hor + d, a);
      }
    }
    ctx.fillStyle = "#161616"; ctx.fill(ink); ctx.fillStyle = "#c9781f"; ctx.fill(warm);
  }
  function loop(now) { if (visible && now - last > 66) { last = now; draw(now); } if (!reduce) requestAnimationFrame(loop); }
  if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(band);
  addEventListener("resize", function () { build(); if (reduce) draw(0); });
  build(); if (reduce) draw(0); else requestAnimationFrame(loop);
})();
