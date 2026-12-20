import { useState } from "react";
import { capsules, closing, intro } from "../gumball";

export default function Gumball({ onBack }) {
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState("idle"); // idle | coin | drop | open
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState([]);
  const [finished, setFinished] = useState(false);

  const current = capsules[index];
  const busy = phase === "coin" || phase === "drop";
  const capsuleReady = phase === "open";

  const insertCoin = () => {
    if (!started || busy || capsuleReady || finished) return;
    setPhase("coin");
    window.setTimeout(() => setPhase("drop"), 700);
    window.setTimeout(() => setPhase("open"), 1400);
  };

  const openCapsule = () => {
    if (!capsuleReady || !current) return;
    setOpened((list) => [...list, current]);
    if (index >= capsules.length - 1) {
      setFinished(true);
      return;
    }
    setIndex((value) => value + 1);
    setPhase("idle");
  };

  if (!started) {
    return (
      <section className="panel">
        <p className="eyebrow">20 de diciembre</p>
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
        <p className="eyebrow">máquina vacía</p>
        <h1>{closing.title}</h1>
        <div className="capsule-list">
          {opened.map((item) => (
            <p key={item.id}>{item.text}</p>
          ))}
        </div>
        <article className="reading know-closing">
          <p>{closing.text}</p>
        </article>
        <div className="row">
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
      <p className="lead">
        {capsuleReady
          ? "Salió una. Tócala para abrirla."
          : "Pon una moneda para que salga la siguiente."}
      </p>

      <div className={`gumball-machine ${phase}`}>
        <div className="gumball-globe" aria-hidden="true">
          {capsules.map((item, i) => (
            <span
              key={item.id}
              className="gumball"
              style={{
                background: item.color,
                left: `${18 + (i % 2) * 38}%`,
                top: `${22 + Math.floor(i / 2) * 28}%`,
                opacity: i < index || (i === index && capsuleReady) ? 0.25 : 1,
              }}
            />
          ))}
        </div>
        <div className="gumball-body">
          <button
            type="button"
            className="coin-slot"
            onClick={insertCoin}
            disabled={busy || capsuleReady}
            aria-label="Poner una moneda"
          >
            <span className={`coin ${phase === "coin" || phase === "drop" || capsuleReady ? "in" : ""}`} />
            <span className="slot" />
          </button>
          <div className="gumball-tray">
            {capsuleReady && current && (
              <button
                type="button"
                className="capsule"
                style={{ "--cap": current.color }}
                onClick={openCapsule}
                aria-label="Abrir la cápsula"
              />
            )}
          </div>
        </div>
      </div>

      {opened.length > 0 && (
        <div className="capsule-list">
          {opened.map((item) => (
            <p key={item.id}>{item.text}</p>
          ))}
        </div>
      )}

      <div className="row">
        {!capsuleReady && (
          <button className="btn btn-primary" onClick={insertCoin} disabled={busy}>
            Poner moneda
          </button>
        )}
        {capsuleReady && (
          <button className="btn btn-primary" onClick={openCapsule}>
            Abrir cápsula
          </button>
        )}
        <button className="btn btn-ghost" onClick={onBack}>
          Volver al calendario
        </button>
      </div>
    </section>
  );
}
