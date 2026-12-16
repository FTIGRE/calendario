import { useState } from "react";
import Progress from "../components/Progress.jsx";
import { closing, intro, themes } from "../know";

export default function Know({ onBack }) {
  const [started, setStarted] = useState(false);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [finished, setFinished] = useState(false);

  const theme = themes[index];
  const atLast = index === themes.length - 1;
  const reaction = picked ? theme.reactions[picked] : null;
  const choseLean = picked === theme.lean;

  const choose = (optionId) => {
    setPicked(optionId);
  };

  const next = () => {
    if (!picked) return;
    if (atLast) {
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setPicked(null);
  };

  const reset = () => {
    setStarted(false);
    setIndex(0);
    setPicked(null);
    setFinished(false);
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

  if (finished) {
    return (
      <section className="panel">
        <p className="eyebrow">mapa cerrado</p>
        <h1>{closing.title}</h1>
        <article className="reading know-closing">
          <p>{closing.text}</p>
        </article>
        <div className="row">
          <button className="btn btn-ghost" onClick={reset}>
            Jugar otra vez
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
      <p className="eyebrow">
        tema {index + 1} de {themes.length} · {theme.place}
      </p>
      <Progress step={index} total={themes.length} />
      <h1>{theme.place}</h1>
      <p className="lead">{theme.prompt}</p>

      <div className="choices know-choices" role="group" aria-label={theme.prompt}>
        {theme.options.map((option) => {
          const selected = picked === option.id;
          const other = picked && picked !== option.id;
          const matched = selected && option.id === theme.lean;
          return (
            <button
              key={option.id}
              type="button"
              className={`choice ${selected ? "selected" : ""} ${other ? "dim" : ""} ${matched ? "good" : ""}`}
              aria-pressed={selected}
              onClick={() => choose(option.id)}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      {reaction && (
        <div className="speech know-speech" key={`${theme.id}-${picked}`}>
          {choseLean ? (
            <p className="speech-tag">te vi venir</p>
          ) : (
            <p className="speech-tag">giro inesperado</p>
          )}
          <p>{reaction}</p>
        </div>
      )}

      {!picked && <p className="hint">Elige una. No hay respuesta mala.</p>}
      {picked && (
        <p className="hint">También puedes tocar la otra para leer lo que decía.</p>
      )}

      <div className="row">
        {picked && (
          <button className="btn btn-primary" onClick={next}>
            {atLast ? "Cerrar el mapa" : "Siguiente tema"}
          </button>
        )}
        <button className="btn btn-ghost" onClick={onBack}>
          Volver al calendario
        </button>
      </div>
    </section>
  );
}
