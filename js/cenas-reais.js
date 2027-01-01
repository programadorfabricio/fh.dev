/* CENAS REAIS — açaí, lanche e pet shop dentro do "site que vira o seu".
   As fotos e o vídeo só são baixados quando a pessoa monta um desses ramos.
   Uso: vsCenas.monta(ramo, nome, hero, tocar) devolve true se o ramo tem cena real. */
(function () {
  "use strict";
  var base = (document.currentScript && document.currentScript.src || "js/").replace(/js\/[^/]*$/, "") + "cenas/";
  var calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var lim = function (x, a, b) { return Math.max(a === undefined ? 0 : a, Math.min(b === undefined ? 1 : b, x)); };
  var imgs = {};
  function foto(n) { if (!imgs[n]) { var i = new Image(); i.src = base + n + ".webp"; imgs[n] = i; } return imgs[n]; }
  function pronta(i) { return i.complete && i.naturalWidth > 0; }
  var regua = document.createElement("canvas").getContext("2d");

  /* quebra o nome em 1 a 3 linhas e acha a maior letra que cabe */
  function encaixa(nome, fonte, w, h, ent) {
    var ps = nome.trim().split(/\s+/), melhor = null, N = Math.min(3, ps.length);
    regua.font = "100px " + fonte;
    for (var k = 1; k <= N; k++) {
      (function corta(i, lin, falta) {
        if (falta === 1) {
          var l = lin.concat([ps.slice(i).join(" ")]);
          var m = Math.max.apply(0, l.map(function (t) { return regua.measureText(t).width; })) / 100;
          var fs = Math.min(w / m, h / (ent * (l.length - 1) + .95));
          if (!melhor || fs > melhor.fs * 1.04) melhor = { fs: fs, l: l, w: m * fs, h: fs * (ent * (l.length - 1) + .95), ent: ent };
          return;
        }
        for (var j = i + 1; j <= ps.length - falta + 1; j++) corta(j, lin.concat([ps.slice(i, j).join(" ")]), falta - 1);
      })(0, [], k);
    }
    return melhor;
  }

  /* palco comum: canvas nítido, liga só quando aparece na tela e descansa no fim */
  function palco(caixa, desenha) {
    var cv = document.createElement("canvas"), g = cv.getContext("2d"), P = { cv: cv, g: g, W: 1, H: 1, vivo: false };
    var ant = 0, visto = false, fim = false;
    cv.setAttribute("aria-hidden", "true"); caixa.appendChild(cv);
    P.mede = function () {
      var d = Math.min(window.devicePixelRatio || 1, 2); P.W = caixa.clientWidth; P.H = caixa.clientHeight;
      cv.width = Math.round(P.W * d); cv.height = Math.round(P.H * d); P.d = d;
    };
    function roda(t) {
      if (!P.vivo) return;
      var dt = lim((t - ant) / 1000, .001, .034); ant = t;
      if (!desenha(dt)) { P.vivo = false; return; }
      requestAnimationFrame(roda);
    }
    P.acorda = function () { if (P.vivo || !visto || fim || document.hidden) return; P.vivo = true; ant = performance.now(); requestAnimationFrame(roda); };
    var io = new IntersectionObserver(function (e) { visto = e[e.length - 1].intersectionRatio > .35; if (visto) P.acorda(); else P.vivo = false; if (P.aoVer) P.aoVer(visto); }, { threshold: [0, .36, .7] });
    io.observe(caixa);
    P.fecha = function () { fim = true; P.vivo = false; io.disconnect(); };
    P.visto = function () { return visto; };
    P.mede(); return P;
  }

  /* ================= AÇAÍ: o copo e o nome enchem juntos ================= */
  function acai(caixa, nome) {
    var E = 245.3, CX = 380, Z0 = .09, Z1 = 2.78, YB = 262, TOPO = 300;
    var zy = function (z) { return 540 - (z - 1.86) * E; }, raio = function (z) { return (.71 + .0897 * z) * E; };
    var n = 0, m = 0, mv = 0, t = 0, agito = 0, L, C, claro, escuro, F = '"Bagel Fat One"';
    ["copo", "acai", "frutas"].forEach(foto);
    function pinta(cor, bolha) {
      var c = document.createElement("canvas"), d = P.d; c.width = Math.ceil((L.w + 20) * d); c.height = Math.ceil((L.h + L.fs * .35) * d);
      var g = c.getContext("2d"); g.scale(d, d); g.font = L.fs + "px " + F; g.textAlign = "center"; g.fillStyle = cor;
      L.l.forEach(function (s, i) { g.fillText(s, (L.w + 20) / 2, L.fs * .86 + i * L.fs * L.ent); });
      if (bolha) { g.globalCompositeOperation = "source-atop"; g.fillStyle = bolha; for (var i = 0; i < 46; i++) { g.beginPath(); g.arc((i * .618 % 1) * L.w + 10, (i * .377 % 1) * L.h, L.fs * (.008 + i % 5 * .005), 0, 7); g.fill(); } }
      return c;
    }
    function arruma() {
      P.mede(); var W = P.W, H = P.H, lado = W > 700;
      L = encaixa(nome, F, lado ? W * .5 : W - 36, lado ? H * .6 : H * .33, .9);
      var ch = lado ? H * .93 : H - L.h - 34, e = Math.min(ch / (3.95 * E), 1.1);
      if (lado) { L.x = W * .06; L.x = Math.max(24, W * .30 - L.w / 2); L.y = (H - L.h) / 2; C = { e: e, x: W * .78 - CX * e, y: H - 14 - zy(0) * e }; }
      else { L.x = (W - L.w) / 2; L.y = 20; C = { e: e, x: W / 2 - CX * e, y: H - 12 - zy(0) * e }; }
      claro = pinta("#ffffffc4"); escuro = pinta("#4a0f40", "#9a4c8c88");
    }
    function onda(x, f) { return (Math.sin(x * 9 + t * 7.5 + f) * .6 + Math.sin(x * 15 - t * 10) * .4) * agito; }
    function desenha(dt) {
      var g = P.g, W = P.W, H = P.H, i, k, tudo = pronta(foto("copo")) && pronta(foto("acai")) && pronta(foto("frutas"));
      if (tudo) { t += dt; if (t > .15 && n < 1) n = Math.min(1, n + dt * .42 * (1.15 - .5 * n)); }
      agito += ((n < 1 && t > .15 ? 1 : 0) - agito) * Math.min(1, dt * (n < 1 ? 6 : 2.2));
      if (n > .992) { mv += ((1 - m) * 150 - mv * 12) * dt; m = Math.max(0, m + mv * dt); }
      g.setTransform(P.d, 0, 0, P.d, 0, 0); g.clearRect(0, 0, W, H);
      var z = Z0 + (Z1 - Z0) * n, ys = zy(z) - lim(m) * (zy(Z1) - YB), r = raio(z);
      /* jato */
      if (n < 1 && t > .05) {
        g.save(); g.translate(C.x, C.y); g.scale(C.e, C.e); var y0 = -C.y / C.e - 20, yf = y0 + (ys - y0) * lim((t - .05) * 7);
        g.beginPath(); for (i = 0; i <= 14; i++) { k = i / 14; g.lineTo(CX - 34 * (1 - .45 * k) + Math.sin(t * 17 + k * 7) * 3, y0 + (yf - y0) * k); }
        for (i = 14; i >= 0; i--) { k = i / 14; g.lineTo(CX + 34 * (1 - .45 * k) + Math.sin(t * 17 + k * 7) * 3, y0 + (yf - y0) * k); }
        g.fillStyle = "#4a0f40"; g.fill(); g.fillStyle = "#9a4c8c77"; g.fillRect(CX - 14, y0, 7, yf - y0); g.restore();
      }
      /* nome */
      var lx = L.x - 10, lw = claro.width / P.d, lh = claro.height / P.d, yl = L.y + L.h * 1.04 - n * L.h * 1.14;
      g.drawImage(claro, lx, L.y, lw, lh);
      g.save(); g.beginPath(); for (i = 0; i <= 40; i++) g.lineTo(lx + lw * i / 40, yl + onda(i / 40, 0) * L.fs * .07); g.lineTo(lx + lw, L.y + lh + 9); g.lineTo(lx, L.y + lh + 9); g.clip(); g.drawImage(escuro, lx, L.y, lw, lh); g.restore();
      /* copo */
      if (pronta(foto("copo"))) {
        g.save(); g.translate(C.x, C.y); g.scale(C.e, C.e);
        g.fillStyle = "#0000001f"; g.beginPath(); g.ellipse(CX, zy(0) - 2, raio(0) * 1.22, 15, 0, 0, 7); g.fill();
        g.drawImage(foto("copo"), 0, 0, 760, 1080);
        if (n > .004 && tudo) {
          g.save(); g.beginPath(); for (i = 0; i <= 30; i++) g.lineTo(CX - r - 26 + (2 * r + 52) * i / 30, Math.max(YB, ys + onda(i / 30, 2) * 16 - agito * 16 * Math.exp(-Math.pow((i / 30 - .5) / .13, 2)))); g.lineTo(CX + r + 26, 1080); g.lineTo(CX - r - 26, 1080); g.clip();
          g.drawImage(foto("acai"), 0, 0, 760, 1080); g.restore();
          if (z < Z1 - .06) { g.fillStyle = "#9a4c8ce6"; g.beginPath(); for (i = 0; i <= 30; i++) g.lineTo(CX + r * (i / 15 - 1), ys + onda(i / 30, 2) * 16 - 3 - agito * 16 * Math.exp(-Math.pow((i / 30 - .5) / .13, 2))); for (i = 30; i >= 0; i--) { k = i / 15 - 1; g.lineTo(CX + r * k, ys + onda(i / 30, 2) * 16 + 7 * Math.sqrt(Math.max(0, 1 - k * k)) - agito * 16 * Math.exp(-Math.pow((i / 30 - .5) / .13, 2))); } g.fill(); }
          if (m > .01) g.drawImage(foto("frutas"), 0, TOPO - TOPO * m, 760, TOPO * m);
        }
        g.restore();
      }
      return !(n >= 1 && Math.abs(1 - m) < .002 && Math.abs(mv) < .02 && agito < .004);
    }
    var P = palco(caixa, desenha); arruma();
    var acaba = function () { n = 1; m = 1; mv = 0; agito = 0; t = 9; };
    return { toca: function () { n = 0; m = 0; mv = 0; t = 0; agito = 0; P.acorda(); }, parado: function () { acaba(); desenha(.001); },
      nome: function (s) { nome = s; arruma(); if (!P.vivo) desenha(.001); }, mede: function () { arruma(); if (!P.vivo) desenha(.001); }, fecha: P.fecha };
  }

  /* ================= LANCHE: cai, explode e o nome sai de dentro ================= */
  function burger(caixa, nome) {
    var M = { base: [-1.0261, -.538, 2.0553, .7471, .30], molho: [-1.0726, -.2497, 2.1483, .7285, .045], alface: [-1.2989, -.5349, 2.6071, .9734, .14], tomate: [-1.0726, -.3954, 2.1483, .7595, .155], carne: [-1.1129, -.5411, 2.2289, .9052, .31], queijo: [-1.1036, -.2931, 2.2072, .7843, .05], bacon: [-1.4291, -.4109, 2.8768, .775, .10], topo: [-1.0726, -.8573, 2.1483, 1.2214, .8] };
    var PILHA = ["base", "molho", "alface", "tomate", "carne", "queijo", "carne", "queijo", "bacon", "topo"];
    var VOA = [["v1", -.80, -.56, .62], ["v3", .78, -.64, .74], ["v6", .84, .16, .6], ["v5", -.86, .10, .42], ["v8", -.62, .66, .9], ["v2", .62, .70, .56], ["v7", .42, -.9, .8], ["v6", -.42, -.9, .5], ["b1", -.98, .46, 1.1], ["b3", 1.02, .5, 1.2]];
    var t = 0, B = 0, sq = 0, sv = 0, L, U, cy, alt = 0, foi = false, F = '"Anton"', gg = [], i;
    for (i = 0; i < 22; i++) gg.push([Math.cos(i * 2.4) * (.55 + (i * .618 % 1) * .6), Math.sin(i * 2.4) * (.55 + (i * .618 % 1) * .6), i * 63]);
    PILHA.concat(VOA.map(function (v) { return v[0]; })).forEach(function (k) { foto("l-" + k); alt += M[k] ? M[k][4] : 0; });
    function arruma() {
      P.mede(); var W = P.W, H = P.H; L = encaixa(nome.toUpperCase(), F, Math.min(W - 36, 860), H * .36, 1.06);
      var ac = /[ÁÉÍÓÚÂÊÔÃÕÀ]/.test(L.l[0]) ? .2 : 0; if (ac) { L = encaixa(nome.toUpperCase(), F, Math.min(W - 36, 860), H * .3, 1.06); }
      L.y = 20 + ac * L.fs; U = Math.min(W * .25, (H - L.y - L.h * .86 - 20) / 2.75); cy = L.y + L.h * .9 + (H - L.y - L.h * .9) / 2 + 6;
    }
    function bate(x, o) { x = lim(x); return x === 1 ? 1 : 1 + Math.pow(2, -9 * x) * Math.sin((x * 9 - .75) * 2.094) * (o || 1); }
    function desenha(dt) {
      var g = P.g, W = P.W, H = P.H, d = P.d, i, k, x, y, a, s;
      var tudo = PILHA.every(function (k) { return pronta(foto("l-" + k)); }); if (tudo) t += dt;
      var EX = 1.15, e = t - EX; /* hora da explosão */
      if (e > 0 && e < 1.75) B += ((1 + e * .07) - B) * (1 - Math.exp(-dt * 13)); else if (e >= 1.75) { var b0 = B; B = Math.max(0, 1.12 * (1 - Math.pow(lim((e - 1.75) / .38), 3))); if (b0 > 0 && B === 0) sv += 4.5; }
      sv += (-sq * 380 - sv * 13) * dt; sq += sv * dt;
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, W, H);
      /* nome: nasce do meio do lanche */
      if (e > 0 || t > 90) {
        var p = t > 90 ? 1 : bate((e - .02) / .75), nx = W / 2, ny = L.y + L.h / 2, yy = cy + (ny - cy) * p; s = .1 + .9 * p;
        g.save(); g.translate(nx, yy); g.scale(s, s); g.globalAlpha = lim(e * 9); g.font = L.fs + "px " + F; g.textAlign = "center"; g.fillStyle = "#ffc21a";
        L.l.forEach(function (tx, i) { g.fillText(tx, 0, -L.h / 2 + L.fs * .9 + i * L.fs * L.ent); }); g.restore(); g.globalAlpha = 1;
      }
      /* sombra, pedaços e camadas */
      var y0 = cy + alt * U / 2 - .1 * U;
      g.fillStyle = "rgba(40,0,0," + (.38 * lim(1 - B * 1.3) * lim(t * 2)) + ")"; g.beginPath(); g.ellipse(W / 2, y0 + .12 * U, 1.25 * U, .17 * U, 0, 0, 7); g.fill();
      if (B > .015) {
        var aw = Math.min(W / 2, 470), ah = Math.min(H / 2, 330); g.globalAlpha = lim(B * 5);
        gg.forEach(function (q) { x = W / 2 + q[0] * aw * B; y = cy + q[1] * ah * B + B * B * 20; g.save(); g.translate(x, y); g.rotate(q[2] + B * 2); g.fillStyle = "#ffe2a8"; g.beginPath(); g.ellipse(0, 0, 4.6, 2.9, 0, 0, 7); g.fill(); g.restore(); });
        VOA.forEach(function (v, i) { var f = foto("l-" + v[0]); if (!pronta(f)) return; var w = v[3] * U, h = w * f.naturalHeight / f.naturalWidth, z = .25 + .75 * Math.min(1.1, B); g.save(); g.translate(W / 2 + v[1] * aw * B, cy + v[2] * ah * B); g.rotate(i * .8 + B * 2.6 * (i % 2 ? 1 : -1) + t * .15); g.scale(z, z); g.drawImage(f, -w / 2, -h / 2, w, h); g.restore(); });
        g.globalAlpha = 1;
      }
      var z = 0, n = PILHA.length; for (i = 0; i < n; i++) {
        k = PILHA[i]; var c = M[k], u = i / (n - 1) * 2 - 1, lado = i % 2 ? 1 : -1, q = t - i * .055; a = lim(q * 9);
        var cai = q < .42 ? Math.pow(1 - lim(q / .42), 1) * (2.2 + i * .3) * (1 - .0 * q) : 0; if (q >= .42 && q - dt < .42) sv += .55;
        var hh = z + u * .95 * B + cai; z += c[4] * (1 - lim(sq, -.14, .42));
        x = W / 2 + (c[0] + lado * (.16 + .42 * (i * .618 % 1)) * (1 - Math.abs(u) * .45) * B) * U; y = y0 - hh * .974 * U + c[1] * U;
        var f2 = foto("l-" + k); if (!pronta(f2)) continue; g.save(); g.globalAlpha = a; g.translate(x + c[2] * U / 2, y + c[3] * U / 2); g.rotate(lado * (6 + 15 * (i * .37 % 1)) * B * .01745); g.drawImage(f2, -c[2] * U / 2, -c[3] * U / 2, c[2] * U, c[3] * U); g.restore();
      }
      return !(e > 2.4 && Math.abs(sq) < .001 && Math.abs(sv) < .01);
    }
    var P = palco(caixa, desenha); arruma();
    return { toca: function () { t = 0; B = 0; sq = 0; sv = 0; P.acorda(); }, parado: function () { t = 99; B = 0; sq = sv = 0; desenha(.001); },
      nome: function (s) { nome = s; arruma(); if (!P.vivo) desenha(.001); }, mede: function () { arruma(); if (!P.vivo) desenha(.001); }, fecha: P.fecha };
  }

  /* ================= PET: o cachorro sacode e as letras voam do pelo ================= */
  function pet(caixa, nome) {
    var v = document.createElement("video"), h = document.createElement("div"), G = [], voou = false, L, letras = [], quer = false, F = '"Bagel Fat One"', VOLTA = 7.208;
    v.muted = true; v.playsInline = true; v.setAttribute("muted", ""); v.setAttribute("playsinline", ""); v.preload = "auto"; v.poster = base + "cao.webp"; v.src = base + "cao.mp4"; v.setAttribute("aria-label", "Golden retriever molhado se sacudindo"); v.className = "vs-cao";
    h.className = "vs-letreiro"; h.setAttribute("aria-hidden", "true"); caixa.appendChild(v); caixa.appendChild(h);
    function arruma() {
      P.mede(); L = encaixa(nome, F, Math.min(P.W - 36, 820), P.H * .3, .92); h.style.cssText = "font-size:" + L.fs + "px;line-height:.92"; h.textContent = ""; letras = [];
      L.l.forEach(function (s) { var d = document.createElement("div"); Array.from(s).forEach(function (c) { if (c === " ") { d.appendChild(document.createTextNode("\u00a0")); return; } var i = document.createElement("i"); i.textContent = c; d.appendChild(i); letras.push(i); }); h.appendChild(d); });
      h.classList.toggle("espera", !voou && !calmo);
    }
    function cabeca() { return [P.W / 2, P.H * .52, Math.min(P.W, 460)]; }
    function voa() {
      voou = true; h.classList.remove("espera"); var b = caixa.getBoundingClientRect(), c = cabeca();
      letras.forEach(function (l, i) { if (!l.animate) return; var r = l.getBoundingClientRect(), x = c[0] - (r.left - b.left + r.width / 2), y = c[1] - (r.top - b.top + r.height / 2), g = (i % 2 ? 1 : -1) * (120 + i * 37 % 160);
        l.animate([{ transform: "translate(" + x + "px," + y + "px) rotate(" + g + "deg) scale(.1)", opacity: 0, easing: "cubic-bezier(.15,.7,.3,1)" }, { opacity: 1, offset: .12 }, { transform: "translate(" + x * -.03 + "px," + (y * -.05 - 12) + "px) rotate(" + -g * .07 + "deg) scale(1.12)", opacity: 1, offset: .6, easing: "ease-in-out" }, { transform: "translate(0,4px) rotate(" + g * .03 + "deg) scale(.97)", offset: .8, easing: "ease-in-out" }, { transform: "none", opacity: 1 }], { duration: 1100, delay: (i * 7 % letras.length) * 55, fill: "backwards" }); });
    }
    function desenha(dt) {
      var g = P.g, t = v.currentTime, pl = !v.paused, c = cabeca(), i, o, a, s;
      if (pl && !voou && t > .5) voa();
      if (pl && t > .45 && t < 4.4 && G.length < 110 && Math.random() < .8) { a = Math.random() * 6.283; s = c[2] * (.5 + Math.random() * .9); var gr = Math.random() < .16; G.push({ x: c[0] + Math.cos(a) * c[2] * .15, y: c[1] + Math.sin(a) * c[2] * .15, vx: Math.cos(a) * s, vy: Math.sin(a) * s - c[2] * .12, r: gr ? 4 + Math.random() * 8 : 1.3 + Math.random() * 2.6, gr: gr, p: gr ? .15 + Math.random() * .4 : 9, v: gr ? 3.5 + Math.random() * 2 : 1.4 }); }
      g.setTransform(P.d, 0, 0, P.d, 0, 0); g.clearRect(0, 0, P.W, P.H);
      for (i = G.length; i--;) { o = G[i]; o.v -= dt; if (o.gr && o.p <= 0) o.y += (o.r > 8 ? 26 : 6) * dt; else { o.p -= dt; o.vy += P.H * .55 * dt; o.x += o.vx * dt; o.y += o.vy * dt; } if (o.v <= 0 || o.y > P.H + 20) { G.splice(i, 1); continue; }
        g.globalAlpha = Math.min(1, o.v * 1.3);
        if (o.gr && o.p <= 0) { g.fillStyle = "#ffffff38"; g.strokeStyle = "#0a4a6459"; g.lineWidth = 1; g.beginPath(); g.arc(o.x, o.y, o.r, 0, 7); g.fill(); g.stroke(); g.fillStyle = "#ffffffe0"; g.beginPath(); g.ellipse(o.x - o.r * .3, o.y - o.r * .38, o.r * .26, o.r * .16, -.7, 0, 7); g.fill(); }
        else { g.strokeStyle = "#ffffffd9"; g.lineWidth = Math.min(o.r, 3.4); g.lineCap = "round"; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x - o.vx * .016, o.y - o.vy * .016); g.stroke(); } }
      g.globalAlpha = 1; return G.length || (quer && t < 4.5 && P.visto());
    }
    var P = palco(caixa, desenha); P.cv.className = "vs-agua";
    function toca() { if (quer && P.visto()) { var p = v.play(); if (p && p.catch) p.catch(function () { if (!voou) { voou = true; h.classList.remove("espera"); } }); } else v.pause(); }
    P.aoVer = toca; v.addEventListener("ended", function () { v.currentTime = VOLTA; toca(); }); v.addEventListener("playing", function () { if (v.currentTime < 4.5) P.acorda(); });
    var reserva = setTimeout(function () { if (!voou) { voou = true; h.classList.remove("espera"); } }, 6000); arruma();
    return { toca: function () { voou = false; h.classList.add("espera"); try { v.currentTime = .25; } catch (e) {} quer = true; toca(); P.acorda(); },
      parado: function () { voou = true; h.classList.remove("espera"); quer = false; v.addEventListener("loadedmetadata", function () { v.currentTime = 8.6; }, { once: true }); },
      nome: function (s) { nome = s; voou = true; arruma(); }, mede: arruma, fecha: function () { clearTimeout(reserva); P.fecha(); v.pause(); v.removeAttribute("src"); v.load(); } };
  }

  var CENA = { acai: acai, burger: burger, pet: pet }, FONTE = { acai: '60px "Bagel Fat One"', pet: '60px "Bagel Fat One"', burger: '60px "Anton"' }, atual = null, qual = "", caixa = null;
  window.vsCenas = {
    monta: function (ramo, nome, hero, tocar) {
      if (!CENA[ramo]) { this.tira(hero); return false; }
      if (qual !== ramo) {
        this.tira(hero); qual = ramo; caixa = document.createElement("div"); caixa.className = "vs-cena"; hero.insertBefore(caixa, hero.firstChild); hero.dataset.real = ramo;
        atual = CENA[ramo](caixa, nome); var eu = atual; caixa.addEventListener("click", function () { if (!calmo) eu.toca(); });
        if (document.fonts) document.fonts.load(FONTE[ramo], nome).then(function () { if (eu === atual) eu.mede(); }, function () {});
        if (calmo) { ["copo", "acai", "frutas"].concat([]).forEach(function () {}); setTimeout(function () { eu === atual && eu.parado(); }, 900); }
      } else atual.nome(nome);
      if (calmo) atual.parado(); else if (tocar) atual.toca();
      return true;
    },
    tira: function (hero) { if (atual) { atual.fecha(); caixa.remove(); atual = null; qual = ""; delete hero.dataset.real; } }
  };
  var lw = innerWidth; addEventListener("resize", function () { if (innerWidth !== lw) { lw = innerWidth; if (atual) atual.mede(); } });
})();
