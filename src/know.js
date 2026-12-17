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
        "La sabía. Coca-Cola: la que no puede faltar en un encebollado. Esta era fácil.",
      pepsi:
        "¿Pepsi? Igual te conozco, en un encebollado de verdad la que no puede faltar sigue siendo una Coquita.",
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
        "Obvio. Guatita, de tus comidas favoritas. Podrías comerte una olla entera.",
      higado:
        "¿Hígado? Esto es imposibol.",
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
        "Era obvio. Verde, en cualquiera de sus formas, si es verde, ya va contigo.",
      maduro:
        "¿Maduro? Contigo el que manda es el verde.",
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
        "Ahora mismo la playa es lo mejor para ti: aire, agua, sol, bajarle al ruido. Te leí bien.",
      montana:
        "Montaña también te queda, pero aun así, ahora mismo lo que más necesitas es la playa.",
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
        "Románticas, claro. Aunque haces el esfuerzo de meterte en otros géneros por mí…",
      miedo:
        "¿Miedo? Hmm no lo creo.",
    },
  },
];

export const closing = {
  title: "El claro",
  text: "Gracias por jugarlo. No era un examen: era una forma de decirte que te presto atención en lo concreto y planeo aprender mucho más sobre ti.",
};
