/* ==========================================================================
   DATOS DE LA EMPRESA — fuente única de verdad
   --------------------------------------------------------------------------
   Todo dato de contacto o comercial vive acá. El HTML y el JS lo leen desde
   window.EMPRESA, así que para cambiar un teléfono o un mensaje de WhatsApp
   se edita SOLO este archivo. (Los valores escritos en index.html son el
   respaldo para quien navega sin JavaScript.)

   Proyecto de muestra: la marca y los datos son ficticios.

   Por qué es un archivo .js y no .json: así el prototipo funciona abriendo
   index.html con doble clic (los navegadores bloquean fetch() de archivos
   locales). Si más adelante migramos a Astro, esto pasa a ser un .json igual.
   ========================================================================== */

window.EMPRESA = {
  nombre: "Luz de Campo Energía Solar",

  contacto: {
    whatsapp: "5492494490707",
    telefonoVisible: "+54 9 2494 49-0707",
    telefonoHref: "+5492494490707",
    email: "contacto@ejemplo.com",
    localidad: "Buenos Aires",
    provincia: "Buenos Aires",
    direccion: "Provincia de Buenos Aires",
    mapaUrl: null,
    horarios: null,
  },

  redes: {
    instagram: null,
    instagramVisible: null,
    facebook: null,
  },

  /* Mensajes iniciales de WhatsApp según desde dónde consulta la persona.
     En el HTML se usan así:  <a data-wa="bombeo">…</a>
     Si una clave no existe, se usa "general". */
  mensajesWhatsApp: {
    general:  "Hola Luz de Campo, les escribo desde la web. Quisiera hacer una consulta.",
    tecnico:  "Hola Luz de Campo, quisiera hablar con alguien del equipo técnico sobre un proyecto solar.",
    hogar:    "Hola Luz de Campo, me interesa una instalación solar para mi casa. ¿Me pueden asesorar?",
    empresa:  "Hola Luz de Campo, me interesa una instalación solar para mi empresa o comercio. ¿Me pueden asesorar?",
    bombeo:   "Hola Luz de Campo, me interesa un sistema de bombeo solar para el campo. ¿Me pueden asesorar?",
    distribucion: "Hola Luz de Campo, quisiera consultar por la distribución de productos.",
    proyectos: "Hola Luz de Campo, vi sus proyectos en la web y quisiera consultar por uno similar.",
  },

  /* PRESUPUESTO: PENDIENTE. Mientras haya null, el formulario NO muestra números.
     Con horasSolPico y factorRendimiento muestra una potencia orientativa;
     con precioPorKwp (mínimo y máximo) suma un rango de precio. */
  presupuesto: {
    horasSolPico: null,       // horas por día, promedio anual de la zona
    factorRendimiento: null,  // entre 0 y 1 (descuenta pérdidas)
    precioPorKwp: null,       // [mínimo, máximo], instalado
    moneda: "USD",
  },

  /* CHAT (en pausa, la página no lo carga): URL del script de Google (ver servidor/apps-script/LEEME.md).
     Con null, el chat responde solo con data/conocimiento.js. */
  chat: { endpoint: null },
};
