export const intro = {
  title: "Tu estrella",
  lead: "Hoy el cielo tiene trampa. En cada ronda hay varias estrellas, pero solo una es la tuya. Lee la pista, tócala… y si fallas, no pasa nada: el cielo espera.",
  cta: "Mirar el cielo",
};

// Borrador: pistas y mensaje final se pueden afinar.
export const rounds = [
  {
    id: "borde",
    clue: "La tuya está casi pegada al borde derecho, un poquito abajo.",
    hit: "Ahí estabas. A veces te busco al costado, donde no hace falta gritar para verte.",
    miss: "Casi… pero esa no. Mira otra vez hacia la derecha.",
    stars: [
      { id: "a", x: 18, y: 28, size: "sm" },
      { id: "b", x: 42, y: 62, size: "md" },
      { id: "c", x: 88, y: 58, size: "md", correct: true },
      { id: "d", x: 30, y: 78, size: "sm" },
      { id: "e", x: 62, y: 22, size: "sm" },
    ],
  },
  {
    id: "grande",
    clue: "Ahora es la más grandecita. No la tímida: la que se hace notar.",
    hit: "Claro. Aunque a veces te hagas la discreta, hay días en los que brillas sin pedir permiso.",
    miss: "Esa es linda, pero no es la grandota. Busca la que más se nota.",
    stars: [
      { id: "a", x: 22, y: 40, size: "sm" },
      { id: "b", x: 70, y: 30, size: "sm" },
      { id: "c", x: 48, y: 55, size: "lg", correct: true },
      { id: "d", x: 15, y: 75, size: "md" },
      { id: "e", x: 82, y: 68, size: "sm" },
      { id: "f", x: 55, y: 18, size: "sm" },
    ],
  },
  {
    id: "dorada",
    clue: "Última: la que brilla dorada, no blanca. Como si llevara un poquito de sol guardado.",
    hit: "Te encontré. Dorada entre tantas iguales… igual que tú en un día cualquiera.",
    miss: "Bonita, pero blanca. La tuya trae un tono más cálido.",
    stars: [
      { id: "a", x: 25, y: 25, size: "md" },
      { id: "b", x: 60, y: 45, size: "md", correct: true, tone: "gold" },
      { id: "c", x: 40, y: 70, size: "sm" },
      { id: "d", x: 78, y: 22, size: "sm" },
      { id: "e", x: 12, y: 58, size: "md" },
      { id: "f", x: 85, y: 72, size: "sm" },
    ],
  },
];

export const treasure = {
  title: "La encontré",
  text: "Tres veces te busqué en el cielo y tres veces estabas. No hace falta que brilles para todos: con que yo sepa cuál es la tuya, me alcanza. — yo",
};
