import { useState } from "react";
import { letter, noticed } from "../pride";

export default function Pride({ onBack }) {
  const [opened, setOpened] = useState(false);
  const [index, setIndex] = useState(-1);
  const [reading, setReading] = useState(-1);
  const atEnd = index === noticed.length - 1;
  const stop = reading >= 0 ? noticed[reading] : null;

  const forward = () => {
    if (!opened) {
      setOpened(true);
      return;
    }
    if (index < 0) {
      setIndex(0);
      setReading(0);
      return;
    }
    if (atEnd) return;
    const next = index + 1;
    setIndex(next);
    setReading(next);
  };

  const go = (next) => {
    if (next > index || next < 0) return;
    setReading(next);
  };

  return (
    <section className="panel">
      <p className="eyebrow">{opened ? "una carta para ti" : "15 de diciembre"}</p>
      <h1>{letter.title}</h1>
      <p className="lead">
        {opened
          ? "Léela despacio. Después te muestro lo que he visto en tu progreso."
          : "Hoy no hay un camino que recorrer: hay algo que necesitaba decirte."}
      </p>

      <div className="letter-wrap">
        {!opened ? (
          <div
            className="envelope"
            onClick={() => setOpened(true)}
            role="button"
            tabIndex={0}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                setOpened(true);
              }
            }}
            aria-label="Abrir la carta"
          >
            <div className="pocket" />
            <div className="paper sealed" aria-hidden="true">
              <p className="letter-from">{letter.from}</p>
            </div>
            <div className="flap" />
          </div>
        ) : (
          <article className="paper open-letter">
            <p className="letter-from">{letter.from}</p>
            {letter.body.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
            <p className="letter-closing">{letter.closing}</p>
          </article>
        )}
      </div>

      {opened && index < 0 && (
        <p className="hint">Cuando quieras, te cuento lo que he notado en ti.</p>
      )}

      {opened && index >= 0 && (
        <div className="trail pride-trail">
          <ol className="stations">
            {noticed.map((item, i) => {
              const open = i <= index;
              const here = i === reading;
              return (
                <li key={item.id}>
                  <button
                    className={`station ${open ? "open" : ""} ${here ? "here" : ""}`}
                    disabled={!open}
                    onClick={() => go(i)}
                  >
                    <span className="bead" />
                    <span>{item.place}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          {stop && (
            <article className="reading" key={stop.id}>
              <h2>{stop.place}</h2>
              <p>{stop.text}</p>
            </article>
          )}
        </div>
      )}

      <div className="row">
        {(!opened || index < noticed.length - 1) && (
          <button className="btn btn-primary" onClick={forward}>
            {!opened
              ? "Abrir la carta"
              : index < 0
                ? "Ver lo que he notado"
                : "Seguir"}
          </button>
        )}
        {opened && atEnd && reading === index && (
          <button
            className="btn btn-ghost"
            onClick={() => {
              setIndex(0);
              setReading(0);
            }}
          >
            Leer otra vez
          </button>
        )}
        <button className="btn btn-ghost" onClick={onBack}>
          Volver al calendario
        </button>
      </div>
    </section>
  );
}
