import { useState } from "react";
import { intro, stops } from "../know";

export default function Know({ onBack }) {
  const [index, setIndex] = useState(0);
  const [reading, setReading] = useState(0);
  const stop = stops[reading];
  const atEnd = index === stops.length - 1;

  const go = (next) => {
    if (next > index || next < 0) return;
    setReading(next);
  };

  const forward = () => {
    if (atEnd) return;
    const next = index + 1;
    setIndex(next);
    setReading(next);
  };

  return (
    <section className="panel">
      <p className="eyebrow">
        marca {reading + 1} de {stops.length}
      </p>
      <h1>{intro.title}</h1>
      <p className="lead">{intro.lead}</p>
      <div className="trail know-trail">
        <ol className="stations">
          {stops.map((item, i) => {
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
        <article className="reading" key={stop.id}>
          <h2>{stop.place}</h2>
          <p>{stop.text}</p>
        </article>
      </div>
      <div className="row">
        {!atEnd && (
          <button className="btn btn-primary" onClick={forward}>
            Seguir el mapa
          </button>
        )}
        {atEnd && reading === index && (
          <button
            className="btn btn-ghost"
            onClick={() => {
              setIndex(0);
              setReading(0);
            }}
          >
            Recorrerlo otra vez
          </button>
        )}
        <button className="btn btn-ghost" onClick={onBack}>
          Volver al calendario
        </button>
      </div>
    </section>
  );
}
