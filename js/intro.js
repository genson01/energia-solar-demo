/* ==========================================================================
   INTRO — el scroll mueve las horas de un día
   --------------------------------------------------------------------------
   avance 0 → 0.84: el sol recorre el arco completo (06:00 a 18:00)
   avance 0.84 → 1: la cámara entra por el centro del logo hasta la portada
   ========================================================================== */
(function () {
  "use strict";

  const intro = document.querySelector("[data-intro]");
  if (!intro || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const $ = function (s) { return intro.querySelector(s); };
  const FIN_DIA = 0.84;
  const HORIZONTE = 500, ALTO_ARCO = 360;
  const CENTRO = { x: 626, y: 419 }; // cruce de las cuatro celdas del logo
  const sol = $("[data-intro-sol]"), arco = $("[data-intro-arco]"), casa = $("[data-casa]");
  const alba = $("[data-alba]"), dia = $("[data-dia]"), estrellas = $("[data-estrellas]");
  const hora = $("[data-hora]"), fundido = $("[data-fundido]"), textos = $(".intro__textos");
  const celdas = intro.querySelectorAll("[data-celda]");
  const luces = intro.querySelectorAll("[data-luz]");
  const frases = intro.querySelectorAll("[data-frase]");
  let radio = 500;

  const limitar = function (n) { return Math.min(Math.max(n, 0), 1); };
  const tramo = function (v, a, b) { return limitar((v - a) / (b - a)); };

  // Estrellas en posiciones fijas (pseudoaleatorias, siempre iguales)
  const NS = "http://www.w3.org/2000/svg";
  for (let i = 0; i < 60; i++) {
    const c = document.createElementNS(NS, "circle");
    c.setAttribute("cx", String((i * 197) % 1200));
    c.setAttribute("cy", String((i * 83) % 380 + 10));
    c.setAttribute("r", String(0.6 + (i % 3) * 0.4));
    c.setAttribute("opacity", String(0.25 + (i % 4) * 0.15));
    estrellas.appendChild(c);
  }

  // En pantallas angostas el arco se achica para que el sol no salga de cuadro
  function medir() {
    const w = window.innerWidth, h = window.innerHeight;
    radio = Math.min(500, Math.max(110, Math.min(600, 350 * w / h) - 50));
    arco.setAttribute("d", "M" + (600 - radio) + " " + HORIZONTE + " A" + radio + " " + ALTO_ARCO + " 0 0 1 " + (600 + radio) + " " + HORIZONTE);
  }

  function pintar() {
    const total = intro.offsetHeight - window.innerHeight;
    const p = limitar(window.scrollY / (total || 1));
    const t = limitar(p / FIN_DIA);                 // 0 = 06:00, 1 = 18:00
    const luzDia = Math.sin(Math.PI * t);

    sol.setAttribute("transform", "translate(" + (600 - radio * Math.cos(Math.PI * t)).toFixed(1) + " " + (HORIZONTE + 40 - (ALTO_ARCO + 40) * luzDia).toFixed(1) + ")");
    dia.style.opacity = tramo(luzDia, 0.45, 0.95).toFixed(3);
    alba.style.opacity = (tramo(luzDia, 0.02, 0.35) * 0.9).toFixed(3);
    estrellas.style.opacity = (1 - tramo(luzDia, 0.02, 0.3)).toFixed(3);

    celdas.forEach(function (c) {
      const on = tramo(t, +c.dataset.celda - 0.08, +c.dataset.celda);
      c.style.fill = "color-mix(in srgb, var(--c) " + Math.round(on * 100) + "%, var(--grafito-600))";
    });
    luces.forEach(function (l) { l.style.opacity = tramo(t, +l.dataset.luz - 0.08, +l.dataset.luz).toFixed(3); });

    const min = Math.round((6 + t * 12) * 6) * 10;
    hora.textContent = String(Math.floor(min / 60)).padStart(2, "0") + ":" + String(min % 60).padStart(2, "0");

    frases.forEach(function (f) {
      const r = f.dataset.frase.split(",").map(Number);
      const entra = r[0] === 0 ? 1 : tramo(p, r[0], r[0] + 0.03);
      const o = Math.min(entra, 1 - tramo(p, r[1] - 0.03, r[1]));
      f.style.opacity = o.toFixed(3);
      f.style.transform = "translateY(" + ((1 - entra) * 16).toFixed(1) + "px)";
    });

    const k = tramo(p, FIN_DIA, 0.99);
    const escala = Math.pow(60, k);
    casa.setAttribute("transform", "translate(" + CENTRO.x + " " + CENTRO.y + ") scale(" + escala.toFixed(3) + ") translate(" + -CENTRO.x + " " + -CENTRO.y + ")");
    // Durante el zoom el header se oculta: los colores pasan por debajo
    document.documentElement.classList.toggle("en-zoom", k > 0.05 && k < 0.95);
    textos.style.opacity = (1 - tramo(k, 0, 0.25)).toFixed(3);
    textos.style.visibility = k > 0.3 ? "hidden" : "visible";
    fundido.style.opacity = tramo(k, 0.7, 1).toFixed(3);
  }

  let pedido = false;
  function pedir() {
    if (pedido) return;
    pedido = true;
    requestAnimationFrame(function () { pedido = false; pintar(); });
  }
  medir(); pintar();
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", function () { medir(); pedir(); });
})();
