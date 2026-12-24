const months = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

export function localDateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatDate(iso) {
  const [, month, day] = iso.split("-");
  return `${Number(day)} de ${months[Number(month) - 1]}`;
}

export function boxState(box, today = localDateKey()) {
  if (today < box.date) return "future";
  if (!box.ready) return "pending";
  return "open";
}

function day(iso) {
  return Number(iso.slice(-2));
}

const later = ["2026-12-24"];

export const boxes = [
  {
    id: "camino",
    date: "2026-12-14",
    title: "El camino",
    scene: "path",
    ready: true,
  },
  {
    id: "orgullo",
    date: "2026-12-15",
    title: "Estoy orgulloso",
    scene: "pride",
    ready: true,
  },
  {
    id: "conozco",
    date: "2026-12-16",
    title: "Lo que ya sé de ti",
    scene: "know",
    ready: true,
  },
  {
    id: "estrella",
    date: "2026-12-17",
    title: "Tu estrella",
    scene: "stars",
    ready: true,
  },
  {
    id: "cine",
    date: "2026-12-18",
    title: "Para pasarla bien",
    scene: "cinema",
    ready: true,
    label: "Cine",
  },
  {
    id: "rasca",
    date: "2026-12-19",
    title: "Rasca y gana",
    scene: "scratch",
    ready: true,
    label: "Rasca",
  },
  {
    id: "chicles",
    date: "2026-12-20",
    title: "Máquina de chicles",
    scene: "gumball",
    ready: true,
    label: "Chicles",
  },
  {
    id: "caja",
    date: "2026-12-21",
    title: "Caja musical",
    scene: "musicbox",
    ready: true,
    label: "Caja",
  },
  {
    id: "momento",
    date: "2026-12-22",
    title: "Un momento lindo",
    scene: "moment",
    ready: true,
    label: "Foto",
  },
  {
    id: "laberinto",
    date: "2026-12-23",
    title: "Laberinto",
    scene: "maze",
    ready: true,
    label: "Laberinto",
  },
  ...later.map((date) => ({
    id: `dia-${day(date)}`,
    date,
    title: `${day(date)} de diciembre`,
    scene: null,
    ready: false,
  })),
];
