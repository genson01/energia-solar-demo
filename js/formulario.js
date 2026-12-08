/* ==========================================================================
   FORMULARIO — "Armá tu proyecto" en cinco pasos
   --------------------------------------------------------------------------
   No guarda ni envía nada por su cuenta: arma un resumen y lo abre en
   WhatsApp o email. La estimación aparece solo si data/empresa.js tiene
   los valores de "presupuesto" (hoy pendientes).
   ========================================================================== */
(function () {
  "use strict";

  const form = document.querySelector("[data-formulario]");
  if (!form) return;
  const DATOS = window.EMPRESA || {};
  const $ = function (s) { return form.querySelector(s); };
  const etapas = Array.from(form.querySelectorAll("[data-etapa]"));
  const error = $("[data-error]");
  let actual = 0;
  let referencia = "";

  const ETIQUETAS = [
    ["tipo", "Proyecto"], ["localidad", "Localidad"], ["zona", "Zona"],
    ["red", "Red eléctrica"], ["consumo", "Consumo", " kWh/mes"],
    ["uso", "Uso del agua"], ["fuente", "Fuente"], ["profundidad", "Profundidad", " m"], ["litros", "Agua por día", " litros"],
    ["objetivo", "Objetivos"], ["lugar", "Paneles en"], ["situacion", "Situación"],
    ["plazo", "Plazo"], ["nombre", "Nombre"], ["comentario", "Comentario"],
  ];

  // Muestra solo las preguntas del tipo elegido; las demás no cuentan
  function filtrarPorTipo() {
    const elegido = form.querySelector("[name=tipo]:checked");
    form.querySelectorAll("[data-si]").forEach(function (g) {
      const va = !!elegido && g.dataset.si.split(" ").includes(elegido.value);
      g.hidden = !va;
      g.querySelectorAll("input, textarea").forEach(function (c) { c.disabled = !va; });
    });
  }

  function mostrar(n, enfocar) {
    actual = n;
    const ultima = n === etapas.length - 1;
    etapas.forEach(function (e, i) { e.hidden = i !== n; });
    $("[data-avance]").textContent = "Paso " + (n + 1) + " de " + etapas.length + " · " + etapas[n].dataset.etapa;
    $("[data-barra]").style.width = ((n + 1) / etapas.length) * 100 + "%";
    $("[data-atras]").hidden = n === 0;
    $("[data-siguiente]").hidden = ultima;
    error.textContent = "";
    if (ultima) armarResumen();
    if (enfocar) {
      const titulo = Array.from(etapas[n].querySelectorAll("h3")).find(function (h) { return h.offsetParent; });
      if (titulo) titulo.focus({ preventScroll: true });
      const arriba = form.getBoundingClientRect().top;
      if (arriba < 80) window.scrollBy(0, arriba - 100);
    }
  }

  function validar() {
    const campos = Array.from(etapas[actual].querySelectorAll("input, textarea"));
    campos.forEach(function (c) { c.removeAttribute("aria-invalid"); });
    const malo = campos.find(function (c) {
      return !c.disabled && (!c.checkValidity() || (c.required && !c.value.trim()));
    });
    if (!malo) return true;
    malo.setAttribute("aria-invalid", "true");
    error.textContent =
      malo.name === "tipo" ? "Elegí un tipo de proyecto para seguir." :
      malo.required ? "Completá este dato para seguir." :
      "Revisá el número ingresado.";
    malo.focus();
    return false;
  }

  function leer() {
    const fd = new FormData(form);
    return ETIQUETAS.map(function (e) {
      const v = fd.getAll(e[0]).map(function (x) { return String(x).trim(); }).filter(Boolean).join(", ");
      return { clave: e[0], rotulo: e[1], valor: v ? v + (e[2] || "") : "", crudo: v };
    }).filter(function (d) { return d.valor; });
  }

  function estimar(datos) {
    const p = DATOS.presupuesto || {};
    const consumo = datos.find(function (d) { return d.clave === "consumo"; });
    if (!consumo || !p.horasSolPico || !p.factorRendimiento) return [];
    const kwp = Number(consumo.crudo) / 30 / (p.horasSolPico * p.factorRendimiento);
    const num = function (n, dec) { return n.toLocaleString("es-AR", { maximumFractionDigits: dec }); };
    const lineas = ["Potencia orientativa: " + num(kwp, 1) + " kWp"];
    if (Array.isArray(p.precioPorKwp)) {
      lineas.push("Rango orientativo: " + p.moneda + " " + num(kwp * p.precioPorKwp[0], 0) + " a " + num(kwp * p.precioPorKwp[1], 0));
    }
    return lineas;
  }

  function armarResumen() {
    if (!referencia) {
      const f = new Date();
      referencia = "AS-" + String(f.getFullYear()).slice(2) + String(f.getMonth() + 1).padStart(2, "0") + String(f.getDate()).padStart(2, "0") +
        "-" + Math.random().toString(36).slice(2, 6).toUpperCase();
    }
    const datos = leer();
    const estimacion = estimar(datos);
    $("[data-referencia]").textContent = "Referencia " + referencia + " · " + new Date().toLocaleDateString("es-AR");

    const lista = $("[data-resumen]");
    lista.textContent = "";
    datos.forEach(function (d) {
      const fila = document.createElement("div");
      const dt = document.createElement("dt"), dd = document.createElement("dd");
      dt.textContent = d.rotulo; dd.textContent = d.valor;
      fila.append(dt, dd); lista.append(fila);
    });

    const caja = $("[data-estimacion]");
    caja.hidden = !estimacion.length;
    caja.textContent = estimacion.length ? estimacion.join(" · ") + ". Sujeto a relevamiento técnico." : "";

    const texto = ["Hola Luz de Campo, armé mi proyecto en la web y quisiera un presupuesto.", "Referencia: " + referencia, ""]
      .concat(datos.map(function (d) { return d.rotulo + ": " + d.valor; }), estimacion).join("\n");
    const c = DATOS.contacto || {};
    $("[data-enviar-wa]").href = "https://wa.me/" + c.whatsapp + "?text=" + encodeURIComponent(texto);
    $("[data-enviar-mail]").href = "mailto:" + c.email + "?subject=" + encodeURIComponent("Solicitud de presupuesto " + referencia) +
      "&body=" + encodeURIComponent(texto.replace(/\n/g, "\r\n"));
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (actual < etapas.length - 1 && validar()) mostrar(actual + 1, true);
  });
  form.addEventListener("change", function (e) { if (e.target.name === "tipo") filtrarPorTipo(); });
  $("[data-atras]").addEventListener("click", function () { mostrar(actual - 1, true); });
  $("[data-imprimir]").addEventListener("click", function () {
    document.documentElement.classList.add("imprime-solicitud");
    window.print();
  });
  window.addEventListener("afterprint", function () { document.documentElement.classList.remove("imprime-solicitud"); });

  filtrarPorTipo();
  mostrar(0, false);
  form.hidden = false;
})();
