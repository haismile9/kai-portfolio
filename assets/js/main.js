(function () {
  "use strict";
  var S = window.SITE;
  document.documentElement.classList.add("js");

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(t) { var d = document.createElement("div"); d.textContent = t; return d.innerHTML; }
  function logo() {
    return '<a class="logo" href="index.html" aria-label="' + esc(S.owner) + ' home">' + esc(S.owner) + "</a>";
  }
  var page = location.pathname.split("/").pop() || "index.html";

  /* Header + mobile nav */
  var header = $("#site-header");
  if (header) {
    header.className = "site-header";
    header.innerHTML = '<div class="container nav">' + logo() +
      '<button class="nav-toggle" aria-expanded="false" aria-controls="nav-links" aria-label="Menu"><span></span><span></span><span></span></button>' +
      '<nav class="nav-links" id="nav-links" aria-label="Main">' +
      S.nav.map(function (n) {
        var cur = n.href.split("#")[0] === page && n.href.indexOf("#") < 0 ? ' aria-current="page"' : "";
        return '<a href="' + n.href + '"' + cur + ">" + esc(n.label) + "</a>";
      }).join("") + "</nav></div>";
    var btn = $(".nav-toggle", header), links = $("#nav-links", header);
    var setMenu = function (open) { btn.setAttribute("aria-expanded", open); links.classList.toggle("open", open); };
    btn.addEventListener("click", function () { setMenu(btn.getAttribute("aria-expanded") !== "true"); });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("scroll", function () { header.classList.toggle("scrolled", window.scrollY > 8); }, { passive: true });
  }

  /* Projects (home) */
  var pj = $("#projects");
  if (pj) {
    pj.innerHTML = S.projects.map(function (p, i) {
      return '<a class="project-card' + (i > 2 ? " extra" : "") + '" href="project.html?slug=' + p.slug + '">' +
        '<span class="label">' + esc(p.title) + '</span><div class="thumb"><img src="' + p.img + '" alt="' + esc(p.title) + '" loading="lazy"></div></a>';
    }).join("");
    if (S.projects.length > 3) {
      var more = document.createElement("button");
      more.className = "plus-btn"; more.type = "button"; more.setAttribute("aria-label", "Show more projects"); more.textContent = "+";
      more.addEventListener("click", function () { pj.classList.add("expanded"); more.remove(); });
      pj.appendChild(more);
    } else {
      var m = document.createElement("span"); m.className = "plus-btn"; m.setAttribute("aria-hidden", "true"); m.style.cursor = "default"; m.textContent = "+"; pj.appendChild(m);
    }
  }

  /* Services (accordion) */
  var sv = $("#services");
  if (sv) {
    var nums = ["①", "②", "③", "④", "⑤"];
    sv.innerHTML = S.services.map(function (s, i) {
      return '<li><details' + (i === 0 ? " open" : "") + '><summary><span><span class="num">' + nums[i] + "</span>" + esc(s.title) + "</span></summary>" +
        "<p>" + esc(s.text) + "<em>" + esc(s.price) + "</em></p></details></li>";
    }).join("");
    $$("details", sv).forEach(function (d) {
      d.addEventListener("toggle", function () { if (d.open) $$("details", sv).forEach(function (o) { if (o !== d) o.open = false; }); });
    });
  }

  /* Tools marquee */
  var mq = $("#marquee");
  if (mq) {
    var row = S.tools.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("");
    mq.innerHTML = '<div class="marquee-track" aria-hidden="true">' + row + row + row + row + "</div>";
    mq.setAttribute("aria-label", "Tools: " + S.tools.join(", "));
  }

  /* Testimonial slider */
  var sl = $("#slider");
  if (sl) {
    var idx = 0, timer;
    var view = $(".slide-wrap", sl), dots = $("#dots");
    dots.innerHTML = S.testimonials.map(function (_, i) { return '<button type="button" aria-label="Testimonial ' + (i + 1) + '"></button>'; }).join("");
    var render = function () {
      var t = S.testimonials[idx];
      view.innerHTML = '<div class="slide"><blockquote>“' + esc(t.quote) + '”</blockquote><p class="who">— ' + esc(t.name) + "<i>" + esc(t.role) + "</i></p></div>";
      $$("button", dots).forEach(function (b, i) { b.setAttribute("aria-current", i === idx); });
    };
    var go = function (n) { idx = (n + S.testimonials.length) % S.testimonials.length; render(); restart(); };
    var restart = function () { clearInterval(timer); if (!matchMedia("(prefers-reduced-motion: reduce)").matches) timer = setInterval(function () { go(idx + 1); }, 7000); };
    $(".prev", sl).addEventListener("click", function () { go(idx - 1); });
    $(".next", sl).addEventListener("click", function () { go(idx + 1); });
    dots.addEventListener("click", function (e) { var i = $$("button", dots).indexOf(e.target); if (i > -1) go(i); });
    var x0 = null;
    sl.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    sl.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(idx + (dx < 0 ? 1 : -1)); x0 = null; });
    sl.addEventListener("mouseenter", function () { clearInterval(timer); });
    sl.addEventListener("mouseleave", restart);
    render(); restart();
  }

  /* Blog */
  var bl = $("#blog-list");
  if (bl) {
    bl.innerHTML = S.blog.map(function (b) {
      return '<article class="post"><h3>' + esc(b.title) + "</h3><div><time>" + esc(b.date) + '</time><a href="' + b.href + '">See Now <img src="assets/img/see-now.svg" alt=""></a></div></article>';
    }).join("");
  }

  /* Newsletter + footer */
  var nl = $("#newsletter");
  if (nl) {
    nl.className = "newsletter container";
    nl.innerHTML = "<h2>Join the Newsletter!</h2><p>You’ll receive an email every once in a while about new products, courses, and videos!</p>" +
      '<form class="news-form" novalidate><input type="email" name="email" placeholder="name@example.com" required aria-label="Email address"><button type="submit" aria-label="Subscribe"></button></form>' +
      '<p class="news-msg" role="status"></p><p class="small">We’ll never share your details. See our Privacy Policy</p>';
    bindForm($("form", nl), $(".news-msg", nl), "Thanks for subscribing!");
  }
  var ft = $("#site-footer");
  if (ft) {
    ft.className = "site-footer";
    ft.innerHTML = '<div class="container footer-in">' + logo() + "<small>© " + new Date().getFullYear() + " " + esc(S.owner) + ". All rights reserved.</small>" +
      '<div class="social">' + S.social.map(function (s) { return '<a href="' + s.href + '" aria-label="' + s.name + '"><img src="' + s.icon + '" alt=""></a>'; }).join("") + "</div></div>";
  }

  /* Forms (front-end validation only; connect to a form backend to actually send) */
  function bindForm(form, msg, okText, mailto) {
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); msg.textContent = "Please fill in the required fields."; return; }
      if (mailto) {
        var f = new FormData(form), name = (f.get("first") || "") + " " + (f.get("last") || "");
        location.href = "mailto:" + S.email + "?subject=" + encodeURIComponent((f.get("inquiry") || "Hello") + " — " + name.trim()) +
          "&body=" + encodeURIComponent((f.get("message") || "") + "\n\n" + name.trim() + " <" + (f.get("email") || "") + ">");
        msg.textContent = "Opening your email app…"; return;
      }
      msg.textContent = okText; form.reset();
    });
  }
  bindForm($("#contact-form"), $("#contact-msg") || {}, "", true);

  /* Project detail page */
  var pd = $("#project-detail");
  if (pd) {
    var slug = new URLSearchParams(location.search).get("slug");
    var p = S.projects.filter(function (x) { return x.slug === slug; })[0] || S.projects[0];
    document.title = p.title + " — " + S.owner;
    var im = p.images, rest = im.slice(1), body = "";
    var img = function (src) { return '<div class="p-img reveal"><img src="' + src + '" alt="' + esc(p.title) + '" loading="lazy"></div>'; };
    if (rest.length % 2) body += img(rest.shift());
    for (var q = 0; q < rest.length; q += 2) body += '<div class="p-two">' + img(rest[q]) + img(rest[q + 1]) + "</div>";
    var ref = p.reference ? '<p class="ref"><b>Credit</b><br>Design: <a href="' + esc(p.reference.url) + '" target="_blank" rel="noopener">' + esc(p.reference.title) + "</a> by " + esc(p.reference.by) + " on Dribbble. Shown with credit as a study piece for coursework; all rights belong to the original author.</p>" : "";
    pd.innerHTML = '<div class="p-hero"><img src="' + im[0] + '" alt="' + esc(p.title) + '"></div>' +
      '<div class="p-head reveal"><h1>' + esc(p.title) + "</h1><div><p>" + esc(p.summary) + "</p>" + ref + "</div></div>" +
      '<div class="p-images">' + body + "</div>";
    var mp = $("#more-projects");
    if (mp) mp.innerHTML = S.projects.filter(function (x) { return x !== p; }).slice(0, 3).map(function (x) {
      return '<a href="project.html?slug=' + x.slug + '"><div class="thumb"><img src="' + x.img + '" alt="" loading="lazy"></div><span>' + esc(x.title) + "</span></a>";
    }).join("");
  }

  /* Scroll reveal */
  var targets = $$(".section, .blog-title, .newsletter, .p-head, .p-img");
  targets.forEach(function (el) { el.classList.add("reveal"); });
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    $$(".reveal").forEach(function (el) { io.observe(el); });
  } else { $$(".reveal").forEach(function (el) { el.classList.add("in"); }); }
})();
