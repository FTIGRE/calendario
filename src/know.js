export const intro = {
  title: "Lo que ya sé de ti",
  lead: "Hoy no hay camino ni carta. Hay temas. En cada uno te dejo escoger entre una cosa u otra… sabiendo bastante bien hacia dónde te vas a inclinar. Lee sola, sin prisa.",
  cta: "Empezar",
};

// Borrador: cambia prompt, options y reactions por pares reales de ella.
// `lean` = la opción que tú crees que elegiría (sirve para el tono de la reacción).
export const themes = [
  {
    id: "bebida",
    place: "Bebida",
    prompt: "Si tienes que elegir, ¿cuál es?",
    lean: "coca",
    options: [
      {
        id: "coca",
        label: "Coca-Cola",
      },
      {
        id: "pepsi",
        label: "Pepsi",
      },
    ],
    reactions: {
      coca:
        "La sabía. Coca-Cola: la que no puede faltar en un encebollado. Contigo eso no es discusión, es tradición.",
      pepsi:
        "¿Pepsi? Hoy te saliste del libreto, loquita. Igual te conozco: en un encebollado de verdad la que no puede faltar sigue siendo la otra.",
    },
  },
  {
    id: "comida",
    place: "Comida",
    prompt: "Si te toca elegir, ¿qué gana?",
    lean: "guatita",
    options: [
      {
        id: "higado",
        label: "Hígado",
      },
      {
        id: "guatita",
        label: "Guatita",
      },
    ],
    reactions: {
      guatita:
        "Obvio. Guatita: de tus comidas favoritas. Si aparece en la mesa, ya sé que el día mejora.",
      higado:
        "¿Hígado? Eso no eres tú. Tú lo odias, loquita. La que te enamora el plato es la guatita.",
    },
  },
  {
    id: "platano",
    place: "Plátano",
    prompt: "¿Verde o maduro?",
    lean: "verde",
    options: [
      {
        id: "verde",
        label: "Verde",
      },
      {
        id: "maduro",
        label: "Maduro",
      },
    ],
    reactions: {
      verde:
        "Te vi venir. Verde, en cualquiera de sus formas: empanada, patacones, lo que sea. Si es verde, ya va contigo.",
      maduro:
        "¿Maduro? Hoy te saliste del libreto. Contigo el que manda es el verde: empanada, patacones… esa familia entera.",
    },
  },
  {
    id: "lugar",
    place: "Lugar",
    prompt: "Si mañana pudieras escaparte, ¿montaña o playa?",
    lean: "playa",
    options: [
      {
        id: "montana",
        label: "Montaña",
      },
      {
        id: "playa",
        label: "Playa",
      },
    ],
    reactions: {
      playa:
        "Esta era difícil, lo sé. Pero ahora mismo la playa es lo mejor para ti: aire, agua, sol, bajarle al ruido. Te leí bien.",
      montana:
        "Montaña también te queda, y por eso esta era difícil. Aun así, ahora mismo lo que más te sienta es la playa.",
    },
  },
  {
    id: "peliculas",
    place: "Películas",
    prompt: "Noche de peli: ¿miedo o románticas?",
    lean: "romanticas",
    options: [
      {
        id: "miedo",
        label: "De miedo",
      },
      {
        id: "romanticas",
        label: "Románticas",
      },
    ],
    reactions: {
      romanticas:
        "Románticas, claro. Aunque haces el esfuerzo de meterte en otros géneros por mí… y eso también te delata: eres de las que cuidan el rato juntas.",
      miedo:
        "¿Miedo? Hoy te veo valiente. Sé que lo intentas por mí, pero tu zona segura —y tu sonrisa fácil— siguen siendo las románticas.",
    },
  },
  {
    id: "risa",
    place: "Tu risa",
    prompt: "Si hoy necesitas reírte de verdad, ¿qué gana?",
    lean: "tonto",
    options: [
      {
        id: "tonto",
        label: "Un chiste tonto de la nada",
      },
      {
        id: "historia",
        label: "Una anécdota absurda del día",
      },
    ],
    reactions: {
      tonto:
        "Sabía que ibas a eso. Te conozco: a veces lo más tonto te desarma más que cualquier historia elaborada. Esa risa rápida… esa.",
      historia:
        "Hoy te saliste un poco del libreto, y también me gusta. Cuando eliges la anécdota, es porque quieres remarla un rato. Te vi venir igual.",
    },
  },
  {
    id: "cansancio",
    place: "Un día pesado",
    prompt: "Cuando el día te deja sin ganas, ¿qué pides primero?",
    lean: "silencio",
    options: [
      {
        id: "silencio",
        label: "Silencio cerca, sin arreglar nada",
      },
      {
        id: "desahogo",
        label: "Contarlo todo de una vez",
      },
    ],
    reactions: {
      silencio:
        "Exacto. No siempre quieres soluciones: quieres que el ruido baje. Yo ya iba a quedarme callado a tu lado.",
      desahogo:
        "A veces sí necesitas vaciarlo todo, y está bien. Aunque hoy hayas elegido esto, yo sé que también hay días en los que el silencio te cuida más.",
    },
  },
  {
    id: "carino",
    place: "Cómo te llega el cariño",
    prompt: "Qué te llega más hondo, sin teatro:",
    lean: "detalle",
    options: [
      {
        id: "detalle",
        label: "Un detalle chiquito que alguien notó",
      },
      {
        id: "palabras",
        label: "Que te lo digan claro, con palabras",
      },
    ],
    reactions: {
      detalle:
        "Te conozco ahí: un gesto mínimo te llega más lejos que un discurso. Por eso guardo los detalles —porque a ti te importan de verdad.",
      palabras:
        "También te gustan las palabras cuando vienen limpias. Hoy elegiste eso, y está bien: a veces necesitas oírlo dicho, no solo insinuado.",
    },
  },
  {
    id: "fuerza",
    place: "Cuando cuesta",
    prompt: "Si algo se pone cuesta arriba, ¿qué sueles hacer primero?",
    lean: "seguir",
    options: [
      {
        id: "seguir",
        label: "Seguir a tu ritmo, aunque sea despacio",
      },
      {
        id: "pausar",
        label: "Parar, respirar y después volver",
      },
    ],
    reactions: {
      seguir:
        "Esa eres tú: no desapareces. Avanzas a tu manera. Me orgullece esa constancia sin teatro.",
      pausar:
        "Parar también es fuerza, loquita. Si hoy elegiste pausa, confío en que vuelves —porque te conozco así también.",
    },
  },
  {
    id: "nosotros",
    place: "Entre nosotros",
    prompt: "Qué prefieres cuando pensamos en “nosotros”:",
    lean: "ordinario",
    options: [
      {
        id: "ordinario",
        label: "Lo ordinario bien hecho (un rato simple)",
      },
      {
        id: "especial",
        label: "Un plan especial que se note",
      },
    ],
    reactions: {
      ordinario:
        "Lo sabía. Contigo lo grande casi siempre está en lo simple: el rato, la conversación, quedarse. Eso también es elegirte.",
      especial:
        "Hoy pediste que se note, y te escucho. Aunque yo sé que tu mapa íntimo también se llena de lo cotidiano.",
    },
  },
];


export const closing = {
  title: "El claro",
  text: "Gracias por jugarlo sola. No era un examen: era una forma de decirte que te presto atención en lo concreto. No tienes que responderme ahora. — yo",
};
