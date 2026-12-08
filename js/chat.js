/* ==========================================================================
   CHAT — asistente virtual
   --------------------------------------------------------------------------
   Con DATOS.chat.endpoint consulta a Gemini a través de Google Apps Script;
   sin endpoint, o si falla, responde con data/conocimiento.js.
   Todo el texto se inserta con textContent (nunca como HTML).
   ========================================================================== */
(function () {
  "use strict";

  const DATOS = window.EMPRESA || {};
  const BASE = window.EMPRESA_CONOCIMIENTO || [];
  const c = DATOS.contacto;
  if (!c) return;
  const endpoint = DATOS.chat && DATOS.chat.endpoint;
  const historial = [];
  let ocupado = false;

  function crear(tag, clase, texto) {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  }

  const abrir = crear("button", "btn btn--sol chat__abrir", "¿Dudas? Preguntá");
  abrir.type = "button";
  abrir.setAttribute("aria-expanded", "false");
  abrir.setAttribute("aria-controls", "chat");

  const panel = crear("section", "chat__panel");
  panel.id = "chat"; panel.hidden = true;
  panel.setAttribute("role", "dialog");
  panel.setAttribute("aria-label", "Asistente virtual de Luz de Campo");
  const cabeza = crear("div", "chat__cabeza");
  const cerrar = crear("button", "chat__cerrar", "×");
  cerrar.type = "button"; cerrar.setAttribute("aria-label", "Cerrar chat");
  cabeza.append(crear("h2", "", "Asistente virtual"), cerrar);
  const log = crear("div", "chat__log");
  log.setAttribute("role", "log"); log.setAttribute("aria-live", "polite"); log.tabIndex = 0;
  log.setAttribute("aria-label", "Conversación");
  const form = crear("form", "chat__form");
  const entrada = crear("input");
  entrada.maxLength = 400; entrada.placeholder = "Escribí tu pregunta"; entrada.autocomplete = "off";
  entrada.setAttribute("aria-label", "Tu pregunta");
  const enviar = crear("button", "btn btn--sol", "Enviar");
  form.append(entrada, enviar);
  panel.append(cabeza, log, form, crear("p", "chat__aviso", endpoint
    ? "Respuestas automáticas de una IA de Google, pueden tener errores. No escribas datos personales."
    : "Respuestas automáticas. Confirmá los datos con el equipo."));
  document.body.append(abrir, panel);

  function bajar() { log.scrollTop = log.scrollHeight; }
  function mensaje(texto, mio) {
    const m = crear("div", "chat__msj" + (mio ? " chat__msj--yo" : ""), texto);
    log.append(m); bajar();
    return m;
  }
  function enlace(texto, href, externo) {
    const a = crear("a", "chat__accion", texto);
    a.href = href;
    if (externo) { a.target = "_blank"; a.rel = "noopener"; }
    return a;
  }
  function linkWa(clave) {
    const m = DATOS.mensajesWhatsApp || {};
    return "https://wa.me/" + c.whatsapp + "?text=" + encodeURIComponent(m[clave] || m.general || "");
  }
  function acciones(r) {
    const caja = crear("div", "chat__acciones");
    if (r.ancla) {
      const a = enlace(r.ancla[1], r.ancla[0]);
      a.addEventListener("click", function () { alternar(false); });
      caja.append(a);
    }
    if (r.wa) caja.append(enlace("WhatsApp", linkWa(r.wa), true));
    if (r.contacto) {
      caja.append(enlace(c.telefonoVisible, "tel:" + c.telefonoHref), enlace(c.email, "mailto:" + c.email));
      if (DATOS.redes && DATOS.redes.instagram) caja.append(enlace("Instagram", DATOS.redes.instagram, true));
    }
    if (caja.children.length) { log.append(caja); bajar(); }
  }

  // ---- Respuesta local: gana la entrada con más palabras clave presentes
  function normalizar(t) {
    return " " + t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ") + " ";
  }
  function local(pregunta) {
    const t = normalizar(pregunta);
    let mejor = null, max = 0;
    BASE.forEach(function (item) {
      const aciertos = item.claves.filter(function (k) {
        return t.includes(" " + k + " ") || t.includes(" " + k + "s ") || t.includes(" " + k + "es ");
      }).length;
      const puntos = aciertos * (item.peso || 1);
      if (puntos > max) { max = puntos; mejor = item; }
    });
    return mejor || { texto: "No tengo una respuesta para eso. El equipo te puede ayudar:", contacto: true, wa: "general" };
  }

  async function remoto() {
    const corte = new AbortController();
    const reloj = setTimeout(function () { corte.abort(); }, 20000);
    try {
      // text/plain evita la consulta previa (preflight), que Apps Script no responde
      const r = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ mensajes: historial.slice(-8) }),
        signal: corte.signal,
      });
      const d = await r.json();
      if (!d || !d.texto) throw new Error("sin respuesta");
      return { texto: String(d.texto), wa: "general", contacto: !!d.contacto };
    } finally { clearTimeout(reloj); }
  }

  async function preguntar(texto) {
    if (ocupado) return;
    ocupado = true; enviar.disabled = true;
    mensaje(texto, true);
    historial.push({ rol: "usuario", texto: texto });
    let r;
    if (endpoint) {
      const espera = mensaje("Escribiendo…");
      try { r = await remoto(); } catch (e) { r = local(texto); }
      espera.remove();
    } else {
      r = local(texto);
    }
    historial.push({ rol: "asistente", texto: r.texto });
    mensaje(r.texto);
    acciones(r);
    ocupado = false; enviar.disabled = false;
  }

  function saludar() {
    mensaje("Hola, soy el asistente virtual. Puedo orientarte sobre energía solar, bombeo y cómo contactar a Luz de Campo.");
    const caja = crear("div", "chat__acciones");
    ["¿Qué diferencia hay entre on-grid e híbrido?", "¿Cómo funciona el bombeo solar?", "Quiero un presupuesto", "Contacto"].forEach(function (q) {
      const b = crear("button", "chat__accion", q);
      b.type = "button";
      b.addEventListener("click", function () { preguntar(q); });
      caja.append(b);
    });
    log.append(caja);
  }

  function alternar(ver) {
    panel.hidden = !ver;
    abrir.hidden = ver;
    abrir.setAttribute("aria-expanded", String(ver));
    if (ver) {
      if (!log.children.length) saludar();
      entrada.focus();
    }
  }
  // Mientras se completa el formulario, el botón no tapa los campos
  const proyecto = document.getElementById("proyecto");
  if (proyecto && "IntersectionObserver" in window) {
    new IntersectionObserver(function (e) {
      document.documentElement.classList.toggle("en-formulario", e[e.length - 1].isIntersecting);
    }, { rootMargin: "-35% 0px -35% 0px" }).observe(proyecto);
  }
  abrir.addEventListener("click", function () { alternar(true); });
  cerrar.addEventListener("click", function () { alternar(false); abrir.focus(); });
  panel.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { alternar(false); abrir.focus(); }
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    const t = entrada.value.trim();
    if (!t || ocupado) return;
    entrada.value = "";
    preguntar(t);
  });
})();
