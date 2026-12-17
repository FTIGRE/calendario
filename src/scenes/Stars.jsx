import { useMemo, useState } from "react";
import { finale, intro, stars, treasure } from "../stars";

const dustSeed = [
  [6, 12], [14, 48], [9, 78], [22, 18], [28, 66], [35, 8], [38, 42],
  [44, 86], [52, 14], [58, 58], [66, 34], [72, 8], [76, 76], [84, 40],
  [91, 16], [94, 62], [11, 32], [19, 88], [47, 36], [63, 92], [81, 54],
  [33, 28], [41, 72], [55, 48], [69, 22], [87, 84], [4, 56], [26, 4],
  [49, 64], [74, 48], [16, 62], [92, 30], [60, 4], [8, 92], [98, 48],
];

export default function Stars({ onBack }) {
  const [started, setStarted] = useState(false);
  const [visited, setVisited] = useState(() => new Set());
  const [activeId, setActiveId] = useState(null);
  const [finaleId, setFinaleId] = useState(null);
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

  const active = stars.find((star) => star.id === activeId) ?? null;
  const showingFinale = Boolean(finaleId && activeId === finaleId);
  const heard = visited.size;
  const remaining = stars.length - heard;

  const pick = (star) => {
    const isNew = !visited.has(star.id);
    const completes = isNew && visited.size === stars.length - 1;

    setActiveId(star.id);
    if (completes) {
      setFinaleId(star.id);
    }

    if (isNew) {
      setVisited((prev) => {
        const next = new Set(prev);
        next.add(star.id);
        return next;
      });
    }
  };

  const reset = () => {
    setStarted(false);
    setVisited(new Set());
    setActiveId(null);
    setFinaleId(null);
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
            Recorrer el cielo otra vez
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
      <h1>{intro.title}</h1>
      <p className="lead star-clue">
        Toca las que quieras. La última que te falte —la que sea— abre el final.
      </p>

      <div className="starfield" role="group" aria-label="Cielo de estrellas">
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
        {stars.map((star) => {
          const selected = activeId === star.id;
          const heardStar = visited.has(star.id);
          const isFinaleStar = finaleId === star.id;
          return (
            <button
              key={star.id}
              type="button"
              className={`sky-star size-${star.size} ${heardStar ? "heard" : ""} ${selected ? "selected" : ""} ${selected && isFinaleStar ? "won" : ""}`}
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
              aria-label={heardStar ? "Estrella ya escuchada" : "Estrella"}
              aria-pressed={selected}
              onClick={() => pick(star)}
            >
              <span className="sky-star-core" />
              <span className="sky-star-rays" aria-hidden="true" />
            </button>
          );
        })}
        <div className="starfield-horizon" aria-hidden="true" />
      </div>

      {!active && (
        <p className="hint">
          Empieza por cualquiera. Te faltan {remaining} por escuchar.
        </p>
      )}

      {active && !showingFinale && (
        <div className="speech know-speech" key={active.id}>
          <p className="speech-tag">{active.tag}</p>
          <p>{active.text}</p>
        </div>
      )}

      {showingFinale && (
        <div className="speech know-speech" key="finale">
          <p className="speech-tag">{finale.tag}</p>
          <p>{finale.text}</p>
        </div>
      )}

      {active && !showingFinale && (
        <p className="hint">
          {remaining > 0
            ? `Puedes tocar otra. Te faltan ${remaining}.`
            : "Ya las escuchaste todas."}
        </p>
      )}

      <div className="row">
        {showingFinale && (
          <button className="btn btn-primary" onClick={() => setFinished(true)}>
            Ver el mensaje
          </button>
        )}
        <button className="btn btn-ghost" onClick={onBack}>
          Volver al calendario
        </button>
      </div>
    </section>
  );
}
