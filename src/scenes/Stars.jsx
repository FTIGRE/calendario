import { useState } from "react";
import Progress from "../components/Progress.jsx";
import { intro, rounds, treasure } from "../stars";

export default function Stars({ onBack }) {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | miss | hit
  const [picked, setPicked] = useState(null);
  const [finished, setFinished] = useState(false);

  const round = rounds[index];
  const atLast = index === rounds.length - 1;

  const pick = (star) => {
    if (status === "hit") return;
    setPicked(star.id);
    if (star.correct) {
      setStatus("hit");
      return;
    }
    setStatus("miss");
  };

  const next = () => {
    if (status !== "hit") return;
    if (atLast) {
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setStatus("idle");
    setPicked(null);
  };

  const reset = () => {
    setStarted(false);
    setIndex(0);
    setStatus("idle");
    setPicked(null);
    setFinished(false);
  };

  if (!started) {
    return (
      <section className="panel">
        <p className="eyebrow">17 de diciembre</p>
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

  if (finished) {
    return (
      <section className="panel">
        <p className="eyebrow">tesoro</p>
        <h1>{treasure.title}</h1>
        <article className="reading know-closing">
          <p>{treasure.text}</p>
        </article>
        <div className="row">
          <button className="btn btn-ghost" onClick={reset}>
            Buscar otra vez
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
      <Progress step={index} total={rounds.length} />
      <h1>{intro.title}</h1>
      <p className="lead star-clue">{round.clue}</p>

      <div className="starfield" role="group" aria-label="Cielo de estrellas">
        {round.stars.map((star) => {
          const selected = picked === star.id;
          const won = status === "hit" && star.correct;
          const failed = status === "miss" && selected;
          return (
            <button
              key={star.id}
              type="button"
              className={`sky-star size-${star.size} ${star.tone === "gold" ? "gold" : ""} ${won ? "won" : ""} ${failed ? "missed" : ""}`}
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
              aria-label={star.correct ? "Estrella sospechosa" : "Estrella"}
              disabled={status === "hit"}
              onClick={() => pick(star)}
            />
          );
        })}
      </div>

      {status === "idle" && (
        <p className="hint">Toca la que creas que es. Si fallas, puedes intentar de nuevo.</p>
      )}
      {status === "miss" && <p className="hint star-miss">{round.miss}</p>}
      {status === "hit" && (
        <div className="speech know-speech">
          <p className="speech-tag">la encontraste</p>
          <p>{round.hit}</p>
        </div>
      )}

      <div className="row">
        {status === "hit" && (
          <button className="btn btn-primary" onClick={next}>
            {atLast ? "Ver el mensaje" : "Siguiente pista"}
          </button>
        )}
        <button className="btn btn-ghost" onClick={onBack}>
          Volver al calendario
        </button>
      </div>
    </section>
  );
}
