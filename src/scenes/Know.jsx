import { useState } from "react";
import Progress from "../components/Progress.jsx";
import { closing, intro, islands } from "../know";

export default function Know({ onBack }) {
  const [started, setStarted] = useState(false);
  const [visited, setVisited] = useState(() => new Set());
  const [selected, setSelected] = useState(null);

  const current = islands.find((item) => item.id === selected) ?? null;
  const doneCount = visited.size;
  const allDone = doneCount === islands.length;

  const openIsland = (id) => {
    setSelected(id);
    setVisited((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  const reset = () => {
    setVisited(new Set());
    setSelected(null);
    setStarted(false);
  };

  if (!started) {
    return (
      <section className="panel">
        <p className="eyebrow">16 de diciembre</p>
        <h1>{intro.title}</h1>
        <p className="lead">{intro.lead}</p>
        <div className="row">
          <button className="btn btn-primary" onClick={() => setStarted(true)}>
            {intro.cta}
          </button>
          <button className="btn btn-ghost" onClick={onBack}>
            Volver al calendario
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="panel">
      <p className="eyebrow">mapa · {doneCount} de {islands.length}</p>
      <h1>{intro.title}</h1>
      <p className="lead">Elige una isla. No hay ruta fija: entra donde quieras.</p>
      <Progress step={Math.max(doneCount - 1, -1)} total={islands.length} />

      <div className="map" role="list">
        {islands.map((item) => {
          const done = visited.has(item.id);
          const here = selected === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="listitem"
              className={`island ${done ? "done" : ""} ${here ? "here" : ""}`}
              onClick={() => openIsland(item.id)}
            >
              <small>{done ? "ya leída" : "sin abrir"}</small>
              <strong>{item.label}</strong>
              <span className="island-hint">{item.hint}</span>
            </button>
          );
        })}
      </div>

      {current && (
        <article className="reading know-reading" key={current.id}>
          <h2>{current.label}</h2>
          <p>{current.text}</p>
        </article>
      )}

      {!current && !allDone && (
        <p className="hint">Toca una isla para leer lo que guardé de ti.</p>
      )}

      {allDone && (
        <article className="reading know-closing">
          <h2>{closing.title}</h2>
          <p>{closing.text}</p>
        </article>
      )}

      <div className="row">
        {allDone && (
          <button className="btn btn-ghost" onClick={reset}>
            Empezar de nuevo
          </button>
        )}
        <button className="btn btn-ghost" onClick={onBack}>
          Volver al calendario
        </button>
      </div>
    </section>
  );
}
