// NAV MOBILE
const hamburger = document.getElementById('nav-hamburger');
const mobileMenu = document.getElementById('nav-mobile');
if (hamburger && mobileMenu) {
  hamburger.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
    window.scrollTo({top: 0, behavior: 'smooth'});
  });
}

// PRICING TOGGLE
let currentMode = "dev";
function switchPricing(force) {
  const next = force || (currentMode === "dev" ? "ads" : "dev");
  currentMode = next;
  const panelDev = document.getElementById("panel-dev");
  const panelAds = document.getElementById("panel-ads");
  const toggle = document.getElementById("pricing-toggle");
  const lblDev = document.getElementById("lbl-dev");
  const lblAds = document.getElementById("lbl-ads");
  if (panelDev) panelDev.classList.toggle("active", next === "dev");
  if (panelAds) panelAds.classList.toggle("active", next === "ads");
  if (toggle) toggle.classList.toggle("ads-mode", next === "ads");
  if (lblDev) lblDev.classList.toggle("active", next === "dev");
  if (lblAds) lblAds.classList.toggle("active", next === "ads");
}
window.switchPricing = switchPricing;

// FAQ ACCORDION
document.querySelectorAll(".faq-question").forEach((btn) => {
  btn.addEventListener("click", () => {
    const item = btn.closest(".faq-item");
    const isOpen = item.classList.contains("open");
    document
      .querySelectorAll(".faq-item")
      .forEach((i) => i.classList.remove("open"));
    if (!isOpen) item.classList.add("open");
  });
});

// FORM SUBMISSION
function enviarFormulario(event) {
  event.preventDefault();
  const nome = document.getElementById("f-nome")?.value;
  const email = document.getElementById("f-email")?.value;
  const whats = document.getElementById("f-whats")?.value;
  const servico = document.getElementById("f-servico")?.value;
  const msg = document.getElementById("f-msg")?.value;
  const btn = document.getElementById("btn-enviar");
  if (!btn) return;
  btn.textContent = "Enviando...";
  btn.disabled = true;
  const params = new URLSearchParams({
    nome,
    email,
    whatsapp: whats || "Não informado",
    servico,
    mensagem: msg,
  });
  fetch(
    "https://script.google.com/macros/s/AKfycbzJFL937FzK-0e8rJW9L0QJaxXaKUVL5Ig-qtXZWZP4aCbJT5kKyagUAjTAntCMdYqWvA/exec?" +
      params.toString(),
    {
      method: "GET",
      mode: "no-cors",
    },
  )
    .then(() => {
      const wrapper = document.getElementById("form-wrapper-inner");
      if (wrapper)
        wrapper.innerHTML = `
      <div style="text-align:center;padding:48px 20px;">
        <div style="font-size:3rem;margin-bottom:16px;">✅</div>
        <h3 style="font-family:'Syne',sans-serif;font-size:1.8rem;font-weight:700;margin-bottom:10px;color:#0f172a;">Mensagem enviada, ${nome}!</h3>
        <p style="color:#475569;line-height:1.7;margin-bottom:24px;">Recebi tudo certinho. Entrarei em contato em até <strong style="color:#0f172a;">24 horas</strong>.</p>
        <a href="https://wa.me/5519981577861" target="_blank" style="display:inline-block;background:#25d366;color:#fff;padding:12px 28px;border-radius:100px;text-decoration:none;font-weight:600;font-size:0.9rem;">Falar pelo WhatsApp</a>
      </div>`;
    })
    .catch((err) => {
      alert("Erro ao enviar: " + err);
      btn.textContent = "Enviar mensagem →";
      btn.disabled = false;
    });
}
window.enviarFormulario = enviarFormulario;

// SMOOTH SCROLL ACTIVE NAV
const sections = document.querySelectorAll("section[id]");
const navLinks = document.querySelectorAll(".nav-links a");
window.addEventListener("scroll", () => {
  let current = "";
  sections.forEach((s) => {
    if (window.scrollY >= s.offsetTop - 120) current = s.id;
  });
  navLinks.forEach((a) => {
    a.classList.remove("active");
    if (a.getAttribute("href") === "#" + current) a.classList.add("active");
  });
});

// REVEAL ON SCROLL + CONTADORES (animações leves)
(function () {
  var reduzido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduzido) return;
  var alvos = document.querySelectorAll(
    ".service-card,.benefit-card,.cliente-card,.pricing-card,.testimonial-card,.passo,.plano,.section-title,.section-sub,.cta-banner"
  );
  if ("IntersectionObserver" in window && alvos.length) {
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("fh-in"); io.unobserve(e.target); setTimeout(function(){ e.target.style.transitionDelay = "0ms"; }, 900); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    alvos.forEach(function (el, i) {
      el.classList.add("fh-reveal");
      el.style.transitionDelay = (i % 6) * 90 + "ms";
      io.observe(el);
    });
  }
  // Contador animado nos números de prova social da home
  function animarNumeros(el) {
    if (!el || el.dataset.fhContou) return;
    el.dataset.fhContou = "1";
    var walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var nos = [];
    while (walker.nextNode()) nos.push(walker.currentNode);
    nos.forEach(function (no) {
      var partes = no.nodeValue.split(/(\d+,\d+|\d+)/);
      if (partes.length < 2) return;
      var frag = document.createDocumentFragment();
      partes.forEach(function (p) {
        if (/^\d+(,\d+)?$/.test(p)) {
          var span = document.createElement("span");
          span.dataset.fhNum = p;
          span.textContent = p;
          frag.appendChild(span);
        } else {
          frag.appendChild(document.createTextNode(p));
        }
      });
      no.parentNode.replaceChild(frag, no);
    });
    el.querySelectorAll("[data-fh-num]").forEach(function (span) {
      var bruto = span.dataset.fhNum;
      var decimal = bruto.indexOf(",") > -1;
      var alvo = parseFloat(bruto.replace(",", "."));
      var inicio = null, dur = 900;
      function passo(ts) {
        if (!inicio) inicio = ts;
        var t = Math.min((ts - inicio) / dur, 1);
        var v = alvo * (1 - Math.pow(1 - t, 3));
        span.textContent = decimal ? v.toFixed(1).replace(".", ",") : String(Math.round(v));
        if (t < 1) requestAnimationFrame(passo);
        else span.textContent = bruto;
      }
      requestAnimationFrame(passo);
    });
  }
  animarNumeros(document.querySelector(".prova-google"));
  var provas = document.querySelectorAll(".hero-provas li");
  if (provas.length > 1) animarNumeros(provas[1]);
})();

// MEDICAO DE LEAD: clique em qualquer link de WhatsApp vira evento no Analytics
document.addEventListener('click', function (e) {
  var a = e.target.closest && e.target.closest('a[href*="wa.me/"], a[href*="api.whatsapp.com"]');
  if (!a || typeof gtag !== 'function') return;
  gtag('event', 'clique_whatsapp', {
    link_url: a.href,
    link_text: (a.getAttribute('aria-label') || a.textContent || '').trim().slice(0, 80),
    page_path: location.pathname
  });
});
