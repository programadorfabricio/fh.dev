/* VIRASEU — abertura das letras FH + mini-site com a marca do visitante (só home).
   Nada sai da página: o nome fica no navegador (localStorage local, opcional). */
(function () {
  "use strict";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var intro = document.getElementById("vs-intro");
  if (!intro) return;
  var stage = document.getElementById("vs-stage");
  var caption = document.getElementById("vs-caption");
  var introParticles = document.getElementById("vs-introParticles");
  var CHAVE = "fh_abertura_vista";
  var timers = [];

  function jaViu() { try { return localStorage.getItem(CHAVE) === "1"; } catch (e) { return false; } }
  function marcarVista() { try { localStorage.setItem(CHAVE, "1"); } catch (e) {} }

  /* ---------- partículas ---------- */
  function spawn(container, type, count, spread) {
    if (reduced || !container) return;
    for (var i = 0; i < count; i++) {
      var p = document.createElement("span");
      p.className = "p p-" + type;
      var angle = Math.random() * Math.PI * 2;
      var dist = spread * (0.45 + Math.random() * 0.75);
      p.style.setProperty("--dx", Math.cos(angle) * dist + "px");
      p.style.setProperty("--dy", Math.sin(angle) * dist * 0.72 - spread * 0.12 + "px");
      p.style.setProperty("--s", 7 + Math.random() * 15 + "px");
      p.style.setProperty("--rot", Math.random() * 320 - 160 + "deg");
      p.style.setProperty("--dur", 0.75 + Math.random() * 0.55 + "s");
      p.style.setProperty("--delay", Math.random() * 0.22 + "s");
      if (type === "paw") {
        p.innerHTML =
          '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="15.6" rx="4.6" ry="3.9"/>' +
          '<ellipse cx="5.4" cy="10.6" rx="2" ry="2.7"/><ellipse cx="9.3" cy="7.4" rx="2.1" ry="2.9"/>' +
          '<ellipse cx="14.7" cy="7.4" rx="2.1" ry="2.9"/><ellipse cx="18.6" cy="10.6" rx="2" ry="2.7"/></svg>';
      }
      container.appendChild(p);
      (function (el) { setTimeout(function () { el.remove(); }, 1700); })(p);
    }
  }

  /* ---------- abertura (~5s, pulável, só na primeira visita) ---------- */
  function setCaption(text) {
    caption.textContent = text;
    caption.classList.remove("vs-pop");
    void caption.offsetWidth;
    caption.classList.add("vs-pop");
  }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; }
  function endIntro(focar) {
    clearTimers();
    marcarVista();
    document.documentElement.classList.remove("vs-travado");
    intro.classList.add("vs-done");
    setTimeout(function () { intro.classList.add("vs-gone"); }, 600);
    if (focar && window.matchMedia("(pointer: fine)").matches) {
      var inp = document.getElementById("vs-bizName");
      if (inp) inp.focus({ preventScroll: true });
    }
  }
  function runIntro() {
    if (reduced) { intro.classList.add("vs-gone"); return; }
    clearTimers();
    document.documentElement.classList.add("vs-travado");
    intro.classList.remove("vs-done", "vs-gone");
    stage.className = "vs-stage";
    void stage.offsetWidth;
    var spread = Math.min(window.innerWidth, 640) * 0.52;
    var steps = [
      [0, function () {
        stage.classList.add("vs-phase-acai");
        setCaption("enche de açaí…");
        spawn(introParticles, "berry", 16, spread);
      }],
      [1350, function () {
        stage.classList.remove("vs-phase-acai");
        stage.classList.add("vs-phase-burger");
        setCaption("explode igual lanche…");
        spawn(introParticles, "sesame", 22, spread * 1.05);
      }],
      [2650, function () {
        stage.classList.remove("vs-phase-burger");
        stage.classList.add("vs-phase-pet");
        setCaption("o cachorro sacode e molha…");
        spawn(introParticles, "drop", 30, spread * 1.1);
        spawn(introParticles, "paw", 5, spread * 0.8);
      }],
      [3950, function () {
        stage.classList.remove("vs-phase-pet");
        stage.classList.add("vs-phase-clean");
        setCaption("e termina limpo. Pronto pro seu.");
        spawn(introParticles, "drop", 8, spread * 0.5);
      }],
      [5050, function () { endIntro(true); }]
    ];
    steps.forEach(function (s) { timers.push(setTimeout(s[1], s[0])); });
  }
  document.getElementById("vs-skip").addEventListener("click", function () { endIntro(true); });
  document.getElementById("vs-replay").addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    runIntro();
  });
  if (reduced || jaViu()) {
    document.documentElement.classList.remove("vs-travado");
    intro.classList.add("vs-gone");
  } else {
    runIntro();
  }

  /* ---------- ramos / temas ---------- */
  var DECOS = {
    imobiliaria:
      '<svg class="vs-deco vs-deco-roof" viewBox="0 0 320 120" aria-hidden="true" fill="none" stroke="#b45309" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M30 105 L160 22 L290 105"/><path d="M62 105 L160 44 L258 105" stroke-width="4" opacity=".55"/></svg>',
    tenis:
      '<svg class="vs-deco vs-deco-shoe" viewBox="0 0 320 150" aria-hidden="true">' +
      '<path d="M28 108c34-4 58-16 84-38 14-12 26-26 34-40 3-5 10-6 14-2l20 20c16 16 40 26 66 30l34 5c10 1 16 8 15 17l-1 10H40c-8 0-14-1-12-2Z" fill="rgba(244,63,94,.28)"/>' +
      '<path d="M24 118h272" stroke="#fb7185" stroke-width="7" stroke-linecap="round" opacity=".8"/>' +
      '<path d="M150 58l18 16M168 46l18 16M186 58l18 14" stroke="#fff1f2" stroke-width="6" stroke-linecap="round" opacity=".85"/></svg>',
    roupas:
      '<svg class="vs-deco vs-deco-hanger" viewBox="0 0 320 190" aria-hidden="true" fill="none" stroke="rgba(157,23,77,.55)" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M160 18a16 16 0 1 1 16 16c0 10-16 12-16 24"/><path d="M160 62 L34 150a8 8 0 0 0 6 14h240a8 8 0 0 0 6-14Z"/></svg>',
    lava:
      '<svg class="vs-deco" viewBox="0 0 340 150" aria-hidden="true">' +
      '<path d="M36 104c6-22 22-34 48-38l28-26c8-8 20-12 34-12h52c16 0 30 6 42 18l24 22c26 4 42 16 46 36l2 14H34Z" fill="rgba(37,99,235,.20)"/>' +
      '<circle cx="96" cy="120" r="20" fill="rgba(23,37,84,.35)"/><circle cx="252" cy="120" r="20" fill="rgba(23,37,84,.35)"/>' +
      '<circle cx="96" cy="120" r="9" fill="#eff6ff"/><circle cx="252" cy="120" r="9" fill="#eff6ff"/></svg>',
    espetaria:
      '<svg class="vs-deco" viewBox="0 0 340 90" aria-hidden="true">' +
      '<path d="M14 66 L326 24" stroke="rgba(253,186,116,.8)" stroke-width="5" stroke-linecap="round"/>' +
      '<g fill="rgba(234,88,12,.55)"><rect x="86" y="34" width="44" height="34" rx="12" transform="rotate(-8 108 51)"/>' +
      '<rect x="150" y="26" width="44" height="34" rx="12" transform="rotate(-8 172 43)"/>' +
      '<rect x="214" y="18" width="44" height="34" rx="12" transform="rotate(-8 236 35)"/></g></svg>',
    academia:
      '<svg class="vs-deco" viewBox="0 0 340 120" aria-hidden="true" fill="rgba(250,250,250,.16)">' +
      '<rect x="96" y="52" width="148" height="16" rx="8"/><rect x="66" y="26" width="24" height="68" rx="8"/>' +
      '<rect x="250" y="26" width="24" height="68" rx="8"/><rect x="38" y="38" width="20" height="44" rx="8"/>' +
      '<rect x="282" y="38" width="20" height="44" rx="8"/></svg>'
  };

  var THEMES = {
    acai: { label: "Açaiteria", wa: "açaiteria",
      tag: "Açaí cremoso, montado do seu jeito — pede que chega geladinho.",
      chips: ["300 ml", "500 ml", "Monte o seu", "Acompanhamentos"],
      cta: "Pedir pelo WhatsApp", particles: ["berry", 18],
      demos: [["Ver site completo", "https://ate-a-boca.vercel.app"]] },
    pet: { label: "Pet shop", wa: "pet shop",
      tag: "Banho, tosa e aquele carinho — com foto do banho pro dono.",
      chips: ["Banho", "Tosa", "Hidratação", "Agendar horário"],
      cta: "Agendar banho", particles: ["drop", 26], extra: ["paw", 5],
      demos: [["Ver site completo", "https://chacoalha-pet-shop.vercel.app"]] },
    burger: { label: "Lanchonete", wa: "lanchonete",
      tag: "Lanche montado na hora, sem miséria — tocou, pediu, chegou.",
      chips: ["Smash", "Artesanal", "Combos", "Porções"],
      cta: "Fazer pedido", particles: ["sesame", 22],
      demos: [["Ver site completo", "https://tora-burger.vercel.app"]] },
    adega: { label: "Adega", wa: "adega",
      tag: "Gelada de verdade, do jeito que você gosta — pede que a gente leva.",
      chips: ["Cervejas", "Destilados", "Vinhos", "Gelo e carvão"],
      cta: "Pedir agora", particles: ["ice", 18],
      demos: [["Ver site completo — estilo 1", "https://adega-nevasca.vercel.app"],
              ["Ver site completo — estilo 2", "https://adega-tres-barris.vercel.app"]] },
    higienizacao: { label: "Higienização de estofados", wa: "higienização de estofados",
      tag: "Sofá, colchão e banco do carro limpos de verdade — pede orçamento com foto.",
      chips: ["Sofás", "Colchões", "Bancos de carro", "Impermeabilização"],
      cta: "Pedir orçamento", particles: ["bubble", 26],
      demos: [["Ver site completo", "https://bolharia.vercel.app"]] },
    arquiteto: { label: "Arquiteto", wa: "arquitetura",
      tag: "Projeto pensado pra sua casa e pro seu bolso — conversa sem compromisso.",
      chips: ["Projetos", "Reformas", "Interiores", "Acompanhamento de obra"],
      cta: "Conversar sobre o projeto", particles: ["line", 16],
      demos: [["Ver site completo", "https://treze-vigas.vercel.app"]] },
    imobiliaria: { label: "Imobiliária / Corretores", wa: "imobiliária",
      tag: "Imóvel bom aparece aqui primeiro — chama que a gente mostra os detalhes.",
      chips: ["Comprar", "Alugar", "Vender seu imóvel", "Avaliação"],
      cta: "Falar com um corretor", particles: ["spark", 16],
      demos: [["Ver site completo — estilo 1", "https://casa-ipe-jade.vercel.app"],
              ["Ver site completo — estilo 2", "https://vitta-imoveis-casa-ipe.vercel.app"]] },
    tenis: { label: "Loja de tênis", wa: "loja de tênis",
      tag: "O par certo pro seu corre — chama e confere o seu número.",
      chips: ["Lançamentos", "Corrida", "Street", "Promoções"],
      cta: "Ver os modelos", particles: ["streak", 18],
      demos: [["Ver site completo", "https://loja-brasa.vercel.app"]] },
    roupas: { label: "Loja de roupas", wa: "loja de roupas",
      tag: "Peça nova toda semana — chama que a gente separa o seu tamanho.",
      chips: ["Novidades", "Feminino", "Masculino", "Promoções"],
      cta: "Ver as peças", particles: ["petal", 16],
      demos: [["Ver site completo", "https://atelie-urbano-moda.vercel.app"]] },
    advocacia: { label: "Advocacia", wa: "advocacia",
      tag: "Atendimento claro e direto, do primeiro contato ao fim do caso.",
      chips: ["Áreas de atuação", "Sobre o escritório", "Agendar conversa"],
      cta: "Agendar conversa", particles: ["spark", 8],
      demos: [["Ver site completo", "https://quartim-advocacia.vercel.app"]] },
    lava: { label: "Lava-rápido / Estética automotiva", wa: "lava-rápido",
      tag: "Carro limpo, brilhando e cheiroso — agenda seu horário pelo WhatsApp.",
      chips: ["Lavagem completa", "Polimento", "Higienização interna", "Agendar horário"],
      cta: "Agendar lavagem", particles: ["bubble", 24],
      demos: [["Ver site completo", "https://brilho-prime-estetica-automotiva.vercel.app"]] },
    barbearia: { label: "Barbearia", wa: "barbearia",
      tag: "Corte na régua e barba alinhada — agenda seu horário sem esperar.",
      chips: ["Corte", "Barba", "Combo", "Agendar horário"],
      cta: "Agendar horário", particles: ["spark", 14],
      demos: [["Ver site completo", "https://navalha-prime-barbearia.vercel.app"]] },
    academia: { label: "Academia", wa: "academia",
      tag: "Treino de verdade, com acompanhamento — vem conhecer e fazer uma aula.",
      chips: ["Planos", "Musculação", "Aulas", "Aula experimental"],
      cta: "Quero treinar", particles: ["dust", 20],
      demos: [["Ver site completo", "https://forja-academia-tau.vercel.app"]] },
    espetaria: { label: "Espetaria", wa: "espetaria",
      tag: "Espeto na brasa e cerveja gelada — pede que a gente separa sua mesa.",
      chips: ["Espetinhos", "Porções", "Bebidas geladas", "Reservar mesa"],
      cta: "Fazer pedido", particles: ["ember", 20], extra: ["smoke", 8],
      demos: [["Ver site completo", "https://casa-da-brasa-espetaria.vercel.app"]] }
  };

  var BADGE_ICONS = {
    acai: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3.5 11.5h17c-.6 4.6-4 7.5-8.5 7.5s-7.9-2.9-8.5-7.5Z"/><circle cx="9" cy="8.4" r="2.1"/></svg>',
    pet: '<svg viewBox="0 0 24 24" fill="currentColor"><ellipse cx="12" cy="15.6" rx="4.6" ry="3.9"/><ellipse cx="5.4" cy="10.6" rx="2" ry="2.7"/><ellipse cx="9.3" cy="7.4" rx="2.1" ry="2.9"/><ellipse cx="14.7" cy="7.4" rx="2.1" ry="2.9"/><ellipse cx="18.6" cy="10.6" rx="2" ry="2.7"/></svg>',
    burger: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 10a8 5.4 0 0 1 16 0Z"/><path d="M4.5 17.4h15a2.6 2.6 0 0 1-2.6 2.6H7.1a2.6 2.6 0 0 1-2.6-2.6Z"/></svg>',
    adega: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 2.8h4V7l1.6 3.2V20a1.4 1.4 0 0 1-1.4 1.4H9.8A1.4 1.4 0 0 1 8.4 20v-9.8L10 7Z"/></svg>',
    higienizacao: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="8" cy="14" r="4.5"/><circle cx="16.5" cy="9" r="3.2"/><circle cx="18" cy="17" r="2.2"/></svg>',
    arquiteto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20L20 4M4 12l8 8M12 4l8 8"/></svg>',
    imobiliaria: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 11L12 3.5 20.5 11M6 9.5V20h12V9.5"/></svg>',
    tenis: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16.5c3-.3 5.2-1.4 7.4-3.4l2.4-2.2 2 2c1.4 1.4 3.4 2.2 5.7 2.6 1 .2 1.5.8 1.4 1.7v1.3H4.2c-.8 0-1.3-.7-1.2-2Z"/></svg>',
    roupas: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4a2 2 0 1 1 2 2c0 1.2-2 1.4-2 2.8L3.5 17a1 1 0 0 0 .8 1.5h15.4a1 1 0 0 0 .8-1.5Z"/></svg>',
    advocacia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 3.5V20M6 20h12M12 6H5m7 0h7M5 6l-2.2 5a3.4 3.4 0 0 0 4.4 0L5 6Zm14 0-2.2 5a3.4 3.4 0 0 0 4.4 0L19 6Z"/></svg>',
    lava: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16l1.2-5A2 2 0 0 1 7.1 9.5h9.8a2 2 0 0 1 1.9 1.5L20 16M4 16h16M4 16v3m16-3v3"/><circle cx="7.5" cy="19" r="1.6"/><circle cx="16.5" cy="19" r="1.6"/></svg>',
    barbearia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="6" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><path d="M8.2 7.8L20 19M8.2 16.2L20 5"/></svg>',
    academia: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 8v8M17 8v8M3.5 10v4M20.5 10v4M7 12h10"/></svg>',
    espetaria: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c1 3.5-3.5 5-3.5 8.5a3.8 3.8 0 0 0 7.6 0C16.1 8 13 6.5 12 3Z"/><path d="M12 21a6.5 6.5 0 0 1-6.5-6.5c0-2 1-3.6 2.2-5M12 21a6.5 6.5 0 0 0 6.5-6.5c0-2-1-3.6-2.2-5"/></svg>'
  };

  var ramo = "acai";
  var ramoBtns = Array.prototype.slice.call(document.querySelectorAll(".vs-ramo"));
  var input = document.getElementById("vs-bizName");
  var formMsg = document.getElementById("vs-formMsg");
  var nameField = document.getElementById("vs-nameField");
  var result = document.getElementById("vs-result");
  var hero = document.getElementById("vs-hero");
  var heroName = document.getElementById("vs-heroName");
  var heroBadge = document.getElementById("vs-heroBadge");
  var heroTag = document.getElementById("vs-heroTag");
  var heroChips = document.getElementById("vs-heroChips");
  var heroCta = document.getElementById("vs-heroCta");
  var heroParticles = document.getElementById("vs-heroParticles");
  var decoSlot = document.getElementById("vs-decoSlot");
  var wantBtn = document.getElementById("vs-wantBtn");
  var demoBox = document.getElementById("vs-demo");
  var built = false;

  function slugify(name) {
    var s = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "");
    return (s || "seunegocio").slice(0, 26);
  }
  function fitName() {
    heroName.style.fontSize = "";
    var len = heroName.textContent.length;
    if (len > 30) heroName.style.fontSize = "clamp(1.55rem,6.4vw,2.5rem)";
    else if (len > 21) heroName.style.fontSize = "clamp(1.85rem,7.8vw,3.1rem)";
    else if (len > 14) heroName.style.fontSize = "clamp(2.05rem,9vw,3.7rem)";
    var guard = 0;
    while (guard++ < 14) {
      var lh = parseFloat(getComputedStyle(heroName).lineHeight) || 48;
      if (heroName.scrollHeight <= lh * 2.15) break;
      var fs = parseFloat(getComputedStyle(heroName).fontSize);
      if (fs <= 21) break;
      heroName.style.fontSize = (fs - 3) + "px";
    }
  }

  /* ---------- versão realista (açaí, lanche, pet): módulo lazy por ramo ----------
     Nada realista baixa antes de montar a prévia num desses ramos: o módulo
     (fotos embutidas / vídeo do demo) só é pedido dentro do applyTheme com
     replay, ou seja, ao montar, trocar de ramo já montado ou rever. Clicar
     no cartão antes de montar não baixa nada. Falha = fica o desenho atual. */
  var REAL = {
    acai: "/js/viraseu-acai.js?v=1",
    burger: "/js/viraseu-burger.js?v=1",
    pet: "/js/viraseu-pet.js?v=1"
  };
  var realCache = {}, realActive = null, realSlot = null;
  function realStop() {
    var entry = realActive && realCache[realActive];
    if (entry && entry.scene) { try { entry.scene.stop(); } catch (e) {} entry.scene = null; }
    hero.classList.remove("vs-real-on");
    if (realSlot) { realSlot.remove(); realSlot = null; }
    realActive = null;
  }
  function realMount() {
    if (!REAL[ramo]) { realStop(); return; }
    var entry = realCache[ramo] || (realCache[ramo] = {});
    if (realActive === ramo && realSlot && entry.scene) {
      entry.scene.setName(input.value.trim());
      entry.scene.replay();
      return;
    }
    realStop();
    realActive = ramo;
    var alvo = ramo;
    var slot = document.createElement("div");
    slot.className = "vs-real";
    slot.setAttribute("aria-hidden", "true");
    hero.insertBefore(slot, decoSlot);
    realSlot = slot;
    var ctx = {
      hero: hero, heroName: heroName, reduced: reduced,
      fail: function () { if (realActive === alvo) realStop(); }
    };
    function start() {
      if (realActive !== alvo) return; /* ramo trocou enquanto baixava */
      try {
        entry.scene = window.__vsReal[alvo](slot, ctx);
        entry.scene.setName(input.value.trim());
      } catch (e) { realStop(); }
    }
    if (window.__vsReal && window.__vsReal[alvo]) { start(); return; }
    if (!entry.loading) {
      entry.loading = new Promise(function (resolve, reject) {
        var sc = document.createElement("script");
        sc.src = REAL[alvo];
        sc.async = true;
        sc.onload = resolve;
        sc.onerror = reject;
        document.head.appendChild(sc);
      });
    }
    entry.loading.then(start).catch(function () {
      entry.loading = null;
      if (realActive === alvo) realStop();
    });
  }
  function realSyncName(name) {
    var entry = realActive && realCache[realActive];
    if (entry && entry.scene) entry.scene.setName(name);
  }

  function applyTheme(replay) {
    var name = input.value.trim();
    var t = THEMES[ramo];
    hero.dataset.theme = ramo;
    heroName.textContent = name;
    heroBadge.innerHTML = BADGE_ICONS[ramo] + "<span></span>";
    heroBadge.querySelector("span").textContent = t.label;
    heroTag.textContent = t.tag;
    heroChips.innerHTML = "";
    t.chips.forEach(function (c) {
      var s = document.createElement("span");
      s.textContent = c;
      heroChips.appendChild(s);
    });
    heroCta.textContent = t.cta;
    decoSlot.innerHTML = DECOS[ramo] || "";
    document.getElementById("vs-fakeUrl").textContent = slugify(name) + ".com.br";
    document.getElementById("vs-kickerName").textContent = name;
    var msg = "Oi! Montei a prévia no site da FH e quero um site assim pro meu negócio: " +
      name + " (" + t.wa + ").";
    wantBtn.href = "https://wa.me/5519981577861?text=" + encodeURIComponent(msg);
    demoBox.innerHTML = "";
    if (t.demos.length) {
      var rot = document.createElement("span");
      rot.textContent = "Quer ver um inteiro, funcionando?";
      demoBox.appendChild(rot);
      t.demos.forEach(function (d) {
        var a = document.createElement("a");
        a.href = d[1];
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = d[0] + " ↗";
        demoBox.appendChild(a);
      });
      demoBox.classList.add("vs-show");
    } else {
      demoBox.classList.remove("vs-show");
    }
    fitName();
    if (replay) realMount(); else realSyncName(name);
    if (replay) {
      hero.classList.remove("vs-play");
      void hero.offsetWidth;
      hero.classList.add("vs-play");
      var spread = Math.min(hero.clientWidth, 720) * 0.5;
      setTimeout(function () { spawn(heroParticles, t.particles[0], t.particles[1], spread); }, 180);
      if (t.extra) {
        setTimeout(function () { spawn(heroParticles, t.extra[0], t.extra[1], spread * 0.75); }, 260);
      }
    } else if (!hero.classList.contains("vs-play")) {
      hero.classList.add("vs-play");
    }
  }
  function build(scroll) {
    var name = input.value.trim();
    if (!name) {
      formMsg.textContent = "Escreve o nome do negócio aí em cima pra montar o site.";
      nameField.classList.remove("vs-shake");
      void nameField.offsetWidth;
      nameField.classList.add("vs-shake");
      input.focus();
      return false;
    }
    formMsg.textContent = "";
    built = true;
    result.classList.add("vs-show");
    applyTheme(true);
    if (scroll) {
      setTimeout(function () {
        result.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }, 60);
    }
    return true;
  }

  ramoBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      ramo = btn.dataset.ramo;
      ramoBtns.forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      if (built && input.value.trim()) applyTheme(true);
    });
  });
  document.getElementById("vs-form").addEventListener("submit", function (e) {
    e.preventDefault();
    build(true);
  });
  input.addEventListener("input", function () {
    formMsg.textContent = "";
    if (built && input.value.trim()) applyTheme(false);
  });
  document.getElementById("vs-again").addEventListener("click", function () {
    applyTheme(true);
    hero.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
  });
  document.getElementById("vs-edit").addEventListener("click", function () {
    document.getElementById("vs-form").scrollIntoView({
      behavior: reduced ? "auto" : "smooth", block: "start"
    });
    setTimeout(function () { input.focus(); input.select(); }, reduced ? 0 : 450);
  });

  var toast = document.getElementById("vs-toast");
  var toastTimer = null;
  heroCta.addEventListener("click", function () {
    toast.textContent = "No site de verdade, esse botão abre o seu WhatsApp já com o pedido começado.";
    toast.classList.add("vs-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("vs-show"); }, 3000);
  });

  window.addEventListener("resize", function () { if (built) fitName(); });
})();
