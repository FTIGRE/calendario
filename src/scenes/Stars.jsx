import { useMemo, useState } from "react";
import Progress from "../components/Progress.jsx";
import { intro, rounds, treasure } from "../stars";

const dustSeed = [
  [6, 12], [14, 48], [9, 78], [22, 18], [28, 66], [35, 8], [38, 42],
  [44, 86], [52, 14], [58, 58], [66, 34], [72, 8], [76, 76], [84, 40],
  [91, 16], [94, 62], [11, 32], [19, 88], [47, 36], [63, 92], [81, 54],
  [33, 28], [41, 72], [55, 48], [69, 22], [87, 84], [4, 56], [26, 4],
  [49, 64], [74, 48], [16, 62], [92, 30], [60, 4], [8, 92], [98, 48],
];

export default function Stars({ onBack }) {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [status, setStatus] = useState("idle"); // idle | miss | hit
  const [picked, setPicked] = useState(null);
  const [finished, setFinished] = useState(false);

  const dust = useMemo(
    () =>
      dustSeed.map(([left, top], i) => ({
        id: i,
        left,
        top,
        size: i % 5 === 0 ? 3 : i % 3 === 0 ? 2 : 1,
        delay: `${(i % 7) * 0.45}s`,
        dim: i % 4 === 0,
      })),
    []
  );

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

      <div
        className="starfield"
        role="group"
        aria-label="Cielo de estrellas"
        key={round.id}
      >
        <div className="starfield-veil" aria-hidden="true" />
        <div className="starfield-milky" aria-hidden="true" />
        <div className="starfield-haze" aria-hidden="true" />
        <span className="shooting-star one" aria-hidden="true" />
        <span className="shooting-star two" aria-hidden="true" />
        {dust.map((speck) => (
          <span
            key={speck.id}
            className={`dust-star ${speck.dim ? "dim" : ""}`}
            aria-hidden="true"
            style={{
              left: `${speck.left}%`,
              top: `${speck.top}%`,
              width: speck.size,
              height: speck.size,
              animationDelay: speck.delay,
            }}
          />
        ))}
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
            >
              <span className="sky-star-core" />
              <span className="sky-star-rays" aria-hidden="true" />
            </button>
          );
        })}
        <div className="starfield-horizon" aria-hidden="true" />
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
