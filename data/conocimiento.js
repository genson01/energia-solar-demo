/* ==========================================================================
   CONOCIMIENTO DEL CHAT — respuestas locales (sin internet ni IA)
   --------------------------------------------------------------------------
   Reglas: sobre la EMPRESA, solo lo publicado (docs/auditoria.md). Sobre el
   RUBRO, conceptos generales. Sin precios, plazos ni garantías.
   claves: palabras sin tildes y en minúscula; "wa" = mensaje de empresa.js.
   ========================================================================== */
window.EMPRESA_CONOCIMIENTO = [
  { claves: ["hola", "buenas", "buen dia"], peso: 0.4, texto: "¡Hola! Contame qué querés saber sobre energía solar, bombeo o Luz de Campo." },
  { claves: ["on grid", "ongrid", "conectado a la red"], texto: "Un sistema on-grid genera energía trabajando junto a la red eléctrica. Sin baterías, normalmente se apaga durante un corte, por seguridad.", wa: "hogar" },
  { claves: ["hibrido", "bateria", "corte", "respaldo", "se corta la luz"], texto: "Un sistema híbrido suma baterías al sistema solar para tener respaldo. Cuánto dura depende de las baterías y de qué quieras alimentar.", wa: "hogar" },
  { claves: ["off grid", "offgrid", "aislado", "sin red"], texto: "Un sistema off-grid funciona sin conexión a la red, con baterías. No tengo confirmado si Luz de Campo los instala: consultalo con el equipo.", wa: "tecnico" },
  { claves: ["bombeo", "bomba", "agua", "pozo", "perforacion", "riego", "hacienda", "bebedero", "molino", "campo"], texto: "En el bombeo solar los paneles alimentan la bomba durante las horas de sol y el agua se guarda en un tanque. Se dimensiona según la profundidad, el caudal y el uso.", wa: "bombeo", ancla: ["#bombeo", "Ver cómo funciona"] },
  { claves: ["precio", "costo", "cuesta", "cuanto sale", "presupuesto", "cotizar", "cotizacion", "valor"], peso: 1.5, texto: "El costo depende del consumo, el lugar y el tipo de sistema, así que no puedo darte un precio. En cinco pasos armás la solicitud y se la mandás al equipo.", wa: "general", ancla: ["#proyecto", "Armar mi solicitud"] },
  { claves: ["cuantos paneles", "potencia", "kwp", "dimension", "consumo", "kwh"], texto: "La cantidad de paneles depende de tu consumo en kWh (está en la factura de luz), del sol del lugar y del espacio disponible.", ancla: ["#proyecto", "Cargar mi consumo"] },
  { claves: ["nublado", "lluvia", "invierno", "noche"], texto: "Con nubes los paneles generan menos, y de noche no generan. En invierno hay menos horas de sol. Por eso se dimensiona según el lugar y el uso." },
  { claves: ["inyectar", "vender energia", "medidor", "generacion distribuida", "usuario generador", "ley"], texto: "En Argentina, la Ley 27.424 regula la generación distribuida: permite conectar un sistema a la red y entregar excedentes. Los requisitos dependen de la provincia y la distribuidora; consultalos con el equipo.", wa: "tecnico" },
  { claves: ["empresa", "industria", "comercio", "fabrica"], texto: "Luz de Campo ofrece generación fotovoltaica y sistemas on-grid e híbridos para la industria.", wa: "empresa", ancla: ["#empresa", "Ver soluciones"] },
  { claves: ["casa", "hogar", "vivienda"], texto: "Para el hogar hay sistemas on-grid e híbridos. La diferencia principal es que el híbrido suma baterías.", wa: "hogar", ancla: ["#hogar", "Ver soluciones"] },
  { claves: ["distribuidor", "distribucion", "marca", "comprar panel", "producto"], texto: "Luz de Campo informa que es distribuidor autorizado de marcas del sector. Para marcas y disponibilidad, consultá directamente.", wa: "distribucion" },
  { claves: ["quienes son", "experiencia", "ingeniero", "tecnico", "nosotros"], texto: "Luz de Campo es de Buenos Aires: más de 10 años en el rubro y proyectos desarrollados con ingenieros y técnicos de campo.", ancla: ["#nosotros", "Conocer más"] },
  { claves: ["contacto", "telefono", "whatsapp", "mail", "email", "correo", "llamar", "instagram", "hablar", "persona", "asesor"], peso: 1.2, contacto: true, texto: "Estos son los contactos de Luz de Campo:", wa: "general" },
  { claves: ["donde estan", "direccion", "ubicacion", "local"], contacto: true, texto: "Luz de Campo está en Provincia de Buenos Aires. La dirección exacta conviene confirmarla antes de ir.", wa: "general" },
  { claves: ["horario", "abren", "atienden"], contacto: true, texto: "No tengo los horarios confirmados. Podés consultarlos acá:", wa: "general" },
  { claves: ["garantia", "mantenimiento", "servicio tecnico", "reparacion", "financiacion", "cuotas", "zona", "cobertura"], peso: 1.2, contacto: true, texto: "No tengo ese dato confirmado por la empresa. Consultalo con el equipo:", wa: "tecnico" },
];
