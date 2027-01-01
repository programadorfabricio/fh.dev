/* VIRASEU pet shop realista — carregado só depois que o visitante monta a
   prévia no ramo pet shop. O vídeo da sacudida é o mesmo já publicado no demo
   Chacoalha (stream direto de lá, sem recomprimir); as letras do nome voam
   do pelo do cachorro e pousam no lugar. Nada baixa antes da escolha. */
(function () {
  "use strict";
  var VIDEO = "https://chacoalha-pet-shop.vercel.app/assets/abertura.mp4";
  var POSTER = "https://chacoalha-pet-shop.vercel.app/assets/poster.jpg";

  window.__vsReal = window.__vsReal || {};
  window.__vsReal.pet = function (slot, ctx) {
    var stopped = false, visible = true, flyTimer = 0, name = "";
    var poster = document.createElement("img");
    poster.className = "vs-real-media";
    poster.alt = "";
    slot.appendChild(poster);
    var video = null;
    function fail() { if (!stopped) ctx.fail(); }
    function show() {
      slot.classList.add("vs-on");
      ctx.hero.classList.add("vs-real-on");
    }
    function splitName() {
      var el = ctx.heroName;
      el.textContent = "";
      name.split(/\s+/).filter(Boolean).forEach(function (word, wi, arr) {
        var w = document.createElement("span");
        w.className = word.length > 14 ? "vs-word vs-word-long" : "vs-word";
        word.split("").forEach(function (ch) {
          var s = document.createElement("span");
          s.className = "vs-let";
          s.textContent = ch;
          s.style.setProperty("--lx", (Math.random() * 180 - 90).toFixed(0) + "px");
          s.style.setProperty("--ly", (Math.random() * 110 - 80).toFixed(0) + "px");
          s.style.setProperty("--lr", (Math.random() * 70 - 35).toFixed(0) + "deg");
          s.style.animationDelay = (Math.random() * 0.35).toFixed(2) + "s";
          w.appendChild(s);
        });
        el.appendChild(w);
        if (wi < arr.length - 1) el.appendChild(document.createTextNode(" "));
      });
    }
    function fly() {
      if (ctx.reduced || stopped || !visible) return;
      splitName();
      ctx.heroName.classList.remove("vs-fly");
      void ctx.heroName.offsetWidth;
      ctx.heroName.classList.add("vs-fly");
    }
    function scheduleFly() {
      clearInterval(flyTimer);
      if (ctx.reduced) return;
      flyTimer = setInterval(function () {
        if (visible && !document.hidden) fly();
      }, 6000);
    }
    poster.onload = function () {
      if (stopped) return;
      if (ctx.reduced) { show(); return; }
      video = document.createElement("video");
      video.className = "vs-real-media";
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.setAttribute("playsinline", "");
      video.preload = "auto";
      video.poster = POSTER;
      video.addEventListener("canplay", function () {
        if (stopped) return;
        show();
        fly();
        scheduleFly();
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      });
      video.addEventListener("error", fail);
      slot.appendChild(video);
      video.src = VIDEO;
    };
    poster.onerror = fail;
    poster.src = POSTER;
    var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function (e) {
      visible = e[0].isIntersecting;
      if (!video) return;
      if (visible && !stopped && !ctx.reduced) {
        var p = video.play();
        if (p && p.catch) p.catch(function () {});
      } else {
        video.pause();
      }
    }) : null;
    if (io) io.observe(slot);
    return {
      setName: function (n) {
        name = n || "";
        if (slot.classList.contains("vs-on") && !ctx.reduced) splitName();
      },
      replay: function () {
        if (video && !ctx.reduced) {
          try { video.currentTime = 0; } catch (e) {}
          var p = video.play();
          if (p && p.catch) p.catch(function () {});
        }
        fly();
        scheduleFly();
      },
      stop: function () {
        stopped = true;
        clearInterval(flyTimer);
        if (io) io.disconnect();
        if (video) { video.pause(); video.removeAttribute("src"); video.load(); }
        ctx.heroName.classList.remove("vs-fly");
      }
    };
  };
})();
