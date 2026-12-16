export const intro = {
  title: "Lo que ya sé de ti",
  lead: "Hoy no hay camino ni carta. Hay temas. En cada uno te dejo escoger entre una cosa u otra… sabiendo bastante bien hacia dónde te vas a inclinar. Lee sola, sin prisa.",
  cta: "Empezar",
};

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
        "Románticas, claro. Aunque haces el esfuerzo de meterte en otros géneros por mí… y eso también te delata: eres de las que cuidan el rato juntos.",
      miedo:
        "¿Miedo? Hoy te veo valiente. Sé que lo intentas por mí, pero tu zona segura —y tu sonrisa fácil— siguen siendo las románticas.",
    },
  },
];

export const closing = {
  title: "El claro",
  text: "Gracias por jugarlo sola. No era un examen: era una forma de decirte que te presto atención en lo concreto. No tienes que responderme ahora. — yo",
};
