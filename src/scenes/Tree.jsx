import { useEffect, useRef, useState } from "react";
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
      <polygon
        points="32,12 35.4,22.4 46,22.4 37.6,28.6 40.6,39 32,32.8 23.4,39 26.4,28.6 18,22.4 28.6,22.4"
        fill={lit ? "#fff8e4" : "#6d5638"}
        opacity={lit ? 0.9 : 0.55}
      />
    </svg>
  );
}

function Bauble({ x, y, r, fill }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r} fill={fill} />
      <circle cx={x - r * 0.28} cy={y - r * 0.3} r={r * 0.28} fill="rgba(255,255,255,0.38)" />
      <rect x={x - 2.2} y={y - r - 3.2} width="4.4" height="3.4" rx="0.8" fill="#d7b57a" />
    </g>
  );
}

export default function Tree({ onBack }) {
  const [started, setStarted] = useState(false);
  const [lit, setLit] = useState(() => new Set());
  const [showClosing, setShowClosing] = useState(false);
  const noteRef = useRef(null);

  const allLit = lit.size === lights.length;

  useEffect(() => {
    if (!showClosing) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    noteRef.current?.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest",
    });
  }, [showClosing]);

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
    <section className={`panel tree-panel ${showClosing ? "is-closing" : ""}`}>
      <p className="eyebrow">24 de diciembre</p>
      <h1>{intro.title}</h1>
      <p className="lead">
        {allLit ? "Se encendió la estrella" : `Luces ${lit.size} de ${lights.length}`}
      </p>

      <div className={`tree-stage ${allLit ? "is-lit" : ""}`}>
        <svg className="tree-art" viewBox="0 0 320 420" aria-hidden="true">
          <defs>
            <radialGradient id="tree-night" cx="50%" cy="38%" r="62%">
              <stop offset="0%" stopColor="#3a2438" />
              <stop offset="100%" stopColor="#161018" />
            </radialGradient>
            <linearGradient id="tree-leaf" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2f6a48" />
              <stop offset="100%" stopColor="#163828" />
            </linearGradient>
            <linearGradient id="tree-leaf-mid" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#347652" />
              <stop offset="100%" stopColor="#184230" />
            </linearGradient>
            <linearGradient id="tree-pot" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8d5144" />
              <stop offset="100%" stopColor="#5c322c" />
            </linearGradient>
          </defs>

          <rect x="18" y="18" width="284" height="384" rx="28" fill="url(#tree-night)" />
          <circle cx="78" cy="72" r="1.4" fill="#fff6ea" opacity="0.7" />
          <circle cx="246" cy="58" r="1.2" fill="#fff6ea" opacity="0.65" />
          <circle cx="262" cy="118" r="1" fill="#fff6ea" opacity="0.55" />
          <circle cx="54" cy="132" r="1.1" fill="#fff6ea" opacity="0.5" />
          <circle cx="232" cy="168" r="1.3" fill="#fff6ea" opacity="0.45" />
          <path d="M228 46 a16 16 0 1 0 10 28 a13 13 0 1 1 -10 -28" fill="#f3e2b8" opacity="0.9" />

          <ellipse cx="160" cy="392" rx="92" ry="14" fill="#efe6d6" opacity="0.16" />
          <ellipse cx="160" cy="388" rx="78" ry="10" fill="rgba(0,0,0,0.28)" />

          <g>
            <rect x="46" y="352" width="34" height="28" rx="3" fill="#8d3140" />
            <rect x="46" y="352" width="34" height="8" fill="#b24a58" />
            <rect x="60" y="352" width="6" height="28" fill="#e8c9a0" />
            <path d="M63 352 q-8 -10 -2 -12 q6 4 2 12 q8 -8 8 -2 q-4 4 -8 2" fill="#e8c9a0" />
            <rect x="236" y="358" width="30" height="24" rx="3" fill="#6d3d62" />
            <rect x="248" y="358" width="6" height="24" fill="#e8c9a0" />
            <path d="M251 358 q-7 -8 -1 -10 q5 3 1 10 q7 -7 7 -1 q-3 3 -7 1" fill="#f0c36a" />
          </g>

          <path d="M126 346 h68 l12 38 H114 z" fill="url(#tree-pot)" />
          <path d="M120 346 h80 v11 H120 z" fill="#a86456" />
          <path d="M148 346 h24 v38 h-24 z" fill="#c9a36a" opacity="0.85" />
          <path d="M160 346 q-12 -12 -4 -14 q8 5 4 14 q12 -10 12 -2 q-5 5 -12 2" fill="#e7c48a" />

          <path
            d="M160 72 L196 112 L182 112 L226 156 L208 156 L252 198
               L68 198 L112 156 L94 156 L138 112 L124 112 Z"
            fill="url(#tree-leaf)"
          />
          <path
            d="M160 128 L214 178 L196 178 L252 232 L230 232 L274 268
               L46 268 L90 232 L68 232 L124 178 L106 178 Z"
            fill="url(#tree-leaf-mid)"
          />
          <path
            d="M160 188 L226 246 L204 246 L268 304 L242 304 L292 340
               L28 340 L78 304 L52 304 L116 246 L94 246 Z"
            fill="url(#tree-leaf)"
          />

          <path d="M78 196 Q160 214 242 196" fill="none" stroke="#f4efe4" strokeWidth="5" strokeLinecap="round" opacity="0.55" />
          <path d="M56 266 Q160 288 264 266" fill="none" stroke="#f4efe4" strokeWidth="5" strokeLinecap="round" opacity="0.5" />
          <path d="M40 336 Q160 358 280 336" fill="none" stroke="#f4efe4" strokeWidth="5" strokeLinecap="round" opacity="0.45" />

          <path d="M86 188 Q160 210 234 188" fill="none" stroke="#e0b56a" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M64 252 Q160 278 256 252" fill="none" stroke="#e0b56a" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M46 318 Q160 346 274 318" fill="none" stroke="#e0b56a" strokeWidth="2.4" strokeLinecap="round" />

          <circle cx="118" cy="198" r="2.1" fill="#f0c36a" />
          <circle cx="160" cy="206" r="2.1" fill="#e38aa0" />
          <circle cx="202" cy="198" r="2.1" fill="#f4efe4" />
          <circle cx="108" cy="262" r="2.1" fill="#8fbf8a" />
          <circle cx="160" cy="272" r="2.1" fill="#f0c36a" />
          <circle cx="214" cy="262" r="2.1" fill="#e38aa0" />
          <circle cx="92" cy="328" r="2.1" fill="#f4efe4" />
          <circle cx="160" cy="338" r="2.1" fill="#d46572" />
          <circle cx="228" cy="328" r="2.1" fill="#f0c36a" />

          <Bauble x={160} y={158} r={5.5} fill="#8d3140" />
          <Bauble x={78} y={214} r={5.5} fill="#c9a36a" />
          <Bauble x={244} y={216} r={5.5} fill="#7a2d55" />
          <Bauble x={160} y={248} r={5.5} fill="#8d3140" />
          <Bauble x={68} y={300} r={5.5} fill="#c9a36a" />
          <Bauble x={252} y={302} r={5.5} fill="#7a2d55" />
          <Bauble x={160} y={318} r={5.5} fill="#8d3140" />

          <g transform="translate(124 214)">
            <path d="M7 26 V12 Q7 3 16 3 Q25 3 25 12" fill="none" stroke="#f7f1e6" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M7 26 V12 Q7 3 16 3 Q25 3 25 12" fill="none" stroke="#d46572" strokeWidth="5.5" strokeLinecap="round" strokeDasharray="3.2 4.2" />
          </g>
          <g transform="translate(146 278)">
            <path d="M7 26 V12 Q7 3 16 3 Q25 3 25 12" fill="none" stroke="#f7f1e6" strokeWidth="5.5" strokeLinecap="round" />
            <path d="M7 26 V12 Q7 3 16 3 Q25 3 25 12" fill="none" stroke="#d46572" strokeWidth="5.5" strokeLinecap="round" strokeDasharray="3.2 4.2" />
          </g>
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
          <article className="tree-note" ref={noteRef}>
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
