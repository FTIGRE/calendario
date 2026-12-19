import { useState } from "react";
import { site } from "../config";
import { boxState, boxes, formatDate, localDateKey } from "../calendar";

export default function Calendar({ onOpen }) {
  const today = localDateKey();
  const [note, setNote] = useState("Hay cajitas listas para abrir. Las demás esperan su día.");

  const open = (box) => {
    const state = boxState(box, today);
    if (box.note && (state === "pending" || state === "open")) {
      setNote(box.note);
      if (state === "open" && box.scene) onOpen(box);
      return;
    }
    if (state === "open") {
      onOpen(box);
      return;
    }
    if (state === "future") {
      setNote(`Esta se abre el ${formatDate(box.date)}. Todavía no.`);
      return;
    }
    setNote(`El ${formatDate(box.date)} ya llegó, pero esta cajita todavía la estoy preparando.`);
  };

  return (
    <section className="panel">
      <p className="eyebrow">calendario</p>
      <h1>Una cajita por día, {site.herName}.</h1>
      <p className="lead">
        Cada puerta mira la fecha. Si el día no ha llegado, no se abre. Hoy
        puedes entrar en las que ya dejé escritas.
      </p>
      <div className="doors">
        {boxes.map((box) => {
          const state = boxState(box, today);
          return (
            <button
              key={box.id}
              className={`door ${state}`}
              onClick={() => open(box)}
            >
              <span className="door-day">{Number(box.date.slice(-2))}</span>
              {box.label && <span className="door-label">{box.label}</span>}
              <span className="door-state">
                {state === "open" ? "Abrir" : state === "future" ? "Cerrada" : "Pronto"}
              </span>
            </button>
          );
        })}
      </div>
      <p className="hint">{note}</p>
    </section>
  );
}
