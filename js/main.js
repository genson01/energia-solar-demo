/* ==========================================================================
   MAIN — comportamiento de la portada
   --------------------------------------------------------------------------
   Cada bloque es independiente: si un elemento no existe en la página,
   su función simplemente no hace nada. Así se puede reutilizar este archivo
   en otras páginas del sitio.
   ========================================================================== */

(function () {
  "use strict";

  const DATOS = window.EMPRESA || {};
  const movimientoReducido = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* ------------------------------------------------------------------
     0. Datos de contacto y datos estructurados, desde data/empresa.js
     ------------------------------------------------------------------ */
  function prepararDatos() {
    const c = DATOS.contacto;
    const redes = DATOS.redes || {};
    if (!c) return;
    const valores = {
      telefono:  ["tel:" + c.telefonoHref, c.telefonoVisible],
      email:     ["mailto:" + c.email, c.email],
      instagram: [redes.instagram, redes.instagramVisible],
      direccion: [c.mapaUrl, c.direccion],
    };
    document.querySelectorAll("[data-dato]").forEach(function (a) {
      const v = valores[a.dataset.dato];
      if (!v || !v[0] || !v[1]) return;
      a.href = v[0];
      a.firstChild.nodeValue = v[1]; // conserva el texto para lectores de pantalla
    });
    document.querySelectorAll("[data-red]").forEach(function (a) {
      if (redes[a.dataset.red]) a.href = redes[a.dataset.red];
    });

    const ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      name: DATOS.nombre,
      description: "Generación fotovoltaica, sistemas on-grid e híbridos, bombeo solar y distribución de productos.",
      email: c.email,
      telephone: c.telefonoVisible,
      address: { "@type": "PostalAddress", addressLocality: c.localidad, addressRegion: c.provincia, addressCountry: "AR" },
      sameAs: [redes.instagram, redes.facebook].filter(Boolean),
    });
    document.head.appendChild(ld);
  }

  /* ------------------------------------------------------------------
     1. WhatsApp con mensaje según la sección
     El HTML trae href="https://wa.me/NUMERO" como respaldo (funciona sin JS).
     Acá le agregamos el texto inicial definido en data/empresa.js.
     ------------------------------------------------------------------ */
  function prepararWhatsApp() {
    const numero = DATOS.contacto && DATOS.contacto.whatsapp;
    const mensajes = DATOS.mensajesWhatsApp || {};
    if (!numero) return;

    document.querySelectorAll("[data-wa]").forEach(function (enlace) {
      const clave = enlace.dataset.wa;
      const texto = mensajes[clave] || mensajes.general || "";
      enlace.href = "https://wa.me/" + numero + (texto ? "?text=" + encodeURIComponent(texto) : "");
      enlace.target = "_blank";
      enlace.rel = "noopener";
      if (!enlace.querySelector(".sr-only")) {
        enlace.insertAdjacentHTML("beforeend", '<span class="sr-only"> (abre WhatsApp)</span>');
      }
    });
  }

  /* ------------------------------------------------------------------
     2. Menú móvil accesible
     ------------------------------------------------------------------ */
  function prepararMenu() {
    const boton = document.querySelector("[data-hamburguesa]");
    const menu = document.querySelector("[data-menu]");
    const header = document.querySelector("[data-header]");
    if (!boton || !menu) return;

    const etiqueta = boton.querySelector(".sr-only");

    function cambiar(abrir) {
      boton.setAttribute("aria-expanded", String(abrir));
      menu.classList.toggle("is-abierto", abrir);
      header.classList.toggle("menu-abierto", abrir);
      document.body.classList.toggle("sin-scroll", abrir);
      document.documentElement.classList.toggle("menu-movil-abierto", abrir);
      if (etiqueta) etiqueta.textContent = abrir ? "Cerrar menú" : "Abrir menú";
    }

    boton.addEventListener("click", function () {
      cambiar(boton.getAttribute("aria-expanded") !== "true");
    });
    // Cerrar al elegir una opción
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) cambiar(false);
    });
    // Cerrar con Escape y devolver el foco al botón
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && boton.getAttribute("aria-expanded") === "true") {
        cambiar(false);
        boton.focus();
      }
    });
    // Si se agranda la ventana con el menú abierto, cerrarlo
    window.matchMedia("(min-width: 961px)").addEventListener("change", function (mq) {
      if (mq.matches) cambiar(false);
    });
  }

  /* ------------------------------------------------------------------
     3. Header sólido al bajar + enlace activo según la sección visible
     ------------------------------------------------------------------ */
  function prepararHeader() {
    const header = document.querySelector("[data-header]");
    if (!header) return;

    function actualizar() {
      // El header se vuelve sólido recién al pasar la intro
      const inicio = document.getElementById("inicio");
      const desde = inicio ? inicio.offsetTop : 0;
      header.classList.toggle("is-solido", window.scrollY > desde + 24);
      document.documentElement.classList.toggle("en-intro", window.scrollY < desde - 80);
    }
    actualizar();
    window.addEventListener("scroll", actualizar, { passive: true });
    window.addEventListener("resize", actualizar);

    const enlaces = document.querySelectorAll(".nav__link[href^='#']");
    if (!("IntersectionObserver" in window) || !enlaces.length) return;

    const porId = {};
    enlaces.forEach(function (a) { porId[a.getAttribute("href").slice(1)] = a; });

    const observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        const enlace = porId[entrada.target.id];
        if (enlace && entrada.isIntersecting) {
          enlaces.forEach(function (a) { a.classList.remove("is-activo"); a.removeAttribute("aria-current"); });
          enlace.classList.add("is-activo");
          enlace.setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });

    Object.keys(porId).forEach(function (id) {
      const seccion = document.getElementById(id);
      if (seccion) observador.observe(seccion);
    });
  }

  /* ------------------------------------------------------------------
     4. Aparición suave al hacer scroll
     ------------------------------------------------------------------ */
  function prepararRevelado() {
    const elementos = document.querySelectorAll("[data-revelar]");
    if (!("IntersectionObserver" in window) || movimientoReducido.matches) {
      elementos.forEach(function (el) { el.classList.add("is-visible"); });
      return;
    }
    const observador = new IntersectionObserver(function (entradas, obs) {
      entradas.forEach(function (entrada) {
        if (entrada.isIntersecting) {
          entrada.target.classList.add("is-visible");
          obs.unobserve(entrada.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    elementos.forEach(function (el) { observador.observe(el); });
  }

  /* ------------------------------------------------------------------
     5. Diagrama de bombeo: cada paso resalta su parte del esquema
     ------------------------------------------------------------------ */
  function prepararDiagrama() {
    const pasos = document.querySelectorAll("[data-paso]");
    const diagrama = document.querySelector("[data-diagrama]");
    if (!pasos.length || !diagrama) return;

    let fijo = null; // paso elegido con clic; el mouse solo lo cambia de paso

    function activar(parte) {
      pasos.forEach(function (p) {
        p.setAttribute("aria-pressed", String(p.dataset.paso === parte));
      });
      if (parte) diagrama.setAttribute("data-activa", parte);
      else diagrama.removeAttribute("data-activa");
    }

    const conMouse = window.matchMedia("(hover: hover)");
    pasos.forEach(function (paso) {
      paso.addEventListener("click", function () {
        fijo = fijo === paso.dataset.paso ? null : paso.dataset.paso;
        activar(fijo);
      });
      paso.addEventListener("mouseenter", function () {
        if (conMouse.matches) activar(paso.dataset.paso);
      });
    });
    const lista = document.querySelector("[data-pasos]");
    if (lista) {
      lista.addEventListener("mouseleave", function () {
        if (conMouse.matches) activar(fijo);
      });
    }
  }

  prepararDatos();
  prepararWhatsApp();
  prepararMenu();
  prepararHeader();
  prepararRevelado();
  prepararDiagrama();
})();
