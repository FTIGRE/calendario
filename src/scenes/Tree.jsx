import { useState } from "react";
import { closing, intro, lights } from "../tree";

function Star({ lit }) {
  return (
    <svg className={`tree-star ${lit ? "is-lit" : ""}`} viewBox="0 0 64 64" aria-hidden="true">
      <polygon
        points="32,3 39.5,23.5 61,23.5 43.8,36.2 50.5,57 32,44.2 13.5,57 20.2,36.2 3,23.5 24.5,23.5"
        fill={lit ? "#ffe7a8" : "#5a4630"}
        stroke={lit ? "#fff4d2" : "#7a6244"}
        strokeWidth="1.6"
      />
    </svg>
  );
}

export default function Tree({ onBack }) {
  const [started, setStarted] = useState(false);
  const [lit, setLit] = useState(() => new Set());
  const [showClosing, setShowClosing] = useState(false);

  const allLit = lit.size === lights.length;

  const turnOn = (id) => {
    if (lit.has(id) || allLit) return;
    setLit((current) => {
      const next = new Set(current);
      next.add(id);
      return next;
    });
  };

  if (!started) {
    return (
      <section className="panel">
        <p className="eyebrow">24 de diciembre</p>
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
    <section className="panel tree-panel">
      <p className="eyebrow">24 de diciembre</p>
      <h1>{intro.title}</h1>
      <p className="lead">
        {allLit ? "Se encendió la estrella" : `Luces ${lit.size} de ${lights.length}`}
      </p>

      <div className={`tree-stage ${allLit ? "is-lit" : ""}`}>
        <svg className="tree-art" viewBox="0 0 320 420" aria-hidden="true">
          <ellipse cx="160" cy="392" rx="78" ry="12" fill="rgba(0,0,0,0.28)" />
          <path d="M128 348h64l10 36H118z" fill="#6b3a32" />
          <path d="M124 348h72v10H124z" fill="#8a4d40" />
          <path d="M160 78 L248 196 H72 Z" fill="#1f4a34" />
          <path d="M160 128 L268 258 H52 Z" fill="#24583c" />
          <path d="M160 186 L286 332 H34 Z" fill="#1b4330" />
          <path d="M78 196 Q160 214 242 196" fill="none" stroke="#c9a36a" strokeWidth="3" strokeLinecap="round" />
          <path d="M58 258 Q160 280 262 258" fill="none" stroke="#c9a36a" strokeWidth="3" strokeLinecap="round" />
          <path d="M42 322 Q160 346 278 322" fill="none" stroke="#c9a36a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="108" cy="214" r="7" fill="#8d3140" />
          <circle cx="206" cy="228" r="6" fill="#8d3140" />
          <circle cx="150" cy="286" r="7" fill="#8d3140" />
          <circle cx="214" cy="300" r="6" fill="#7a2d55" />
          <circle cx="96" cy="312" r="6" fill="#7a2d55" />
        </svg>

        <Star lit={allLit} />

        {lights.map((light) => {
          const on = lit.has(light.id);
          return (
            <button
              key={light.id}
              type="button"
              className={`tree-light ${on ? "is-on" : ""}`}
              style={{ left: `${light.x}%`, top: `${light.y}%`, "--glow": light.color }}
              onClick={() => turnOn(light.id)}
              aria-label={on ? `Luz ${light.id} encendida` : `Encender la luz ${light.id}`}
              aria-pressed={on}
            />
          );
        })}
      </div>

      <div className="tree-foot">
        {!allLit && <p className="tree-hint">Toca las luces para encenderlas</p>}

        {allLit && !showClosing && (
          <button className="btn btn-primary tree-seguir" onClick={() => setShowClosing(true)}>
            Seguir
          </button>
        )}

        {showClosing && (
          <article className="tree-note">
            <p>{closing.text}</p>
          </article>
        )}
      </div>

      <div className="row">
        <button className="btn btn-ghost" onClick={onBack}>
          Volver al calendario
        </button>
      </div>
    </section>
  );
}
