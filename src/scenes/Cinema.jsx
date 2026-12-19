import { useState } from "react";
import { cinema } from "../cinema";

export default function Cinema({ onBack }) {
  const [opened, setOpened] = useState(false);
  const [revealed, setRevealed] = useState(false);

  const openCurtains = () => {
    if (opened) return;
    setOpened(true);
    window.setTimeout(() => setRevealed(true), 900);
  };

  return (
    <section className="panel cinema-panel">
      <p className="eyebrow">18 de diciembre</p>
      <h1>{cinema.title}</h1>
      <p className="lead">{opened ? cinema.leadOpen : cinema.leadClosed}</p>

      <div
        className={`cinema-stage ${opened ? "open" : ""}`}
        role="button"
        tabIndex={0}
        aria-label={opened ? "Sala abierta" : "Abrir las cortinas"}
        onClick={openCurtains}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openCurtains();
          }
        }}
      >
        <div className="cinema-screen" aria-hidden={!revealed}>
          <div className={`cinema-glow ${revealed ? "on" : ""}`} />
          {revealed && (
            <article className="cinema-message">
              <p>{cinema.body}</p>
              <p className="cinema-closing">{cinema.closing}</p>
            </article>
          )}
        </div>
        <div className="curtain left" aria-hidden="true" />
        <div className="curtain right" aria-hidden="true" />
        {!opened && <span className="cinema-hint">Toca para abrir</span>}
      </div>

      <div className="row">
        {!opened && (
          <button className="btn btn-primary" onClick={openCurtains}>
            Abrir la sala
          </button>
        )}
        <button className="btn btn-ghost" onClick={onBack}>
          Volver al calendario
        </button>
      </div>
    </section>
  );
}
