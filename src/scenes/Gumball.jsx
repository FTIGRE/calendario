import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { capsules, closing, intro } from "../gumball";

const pile = [
  { color: "#e85d6a", left: "18%", top: "58%", size: 38 },
  { color: "#f0c14a", left: "34%", top: "62%", size: 42 },
  { color: "#5ec4a0", left: "52%", top: "58%", size: 40 },
  { color: "#6aa7e8", left: "68%", top: "60%", size: 36 },
  { color: "#d47a92", left: "26%", top: "42%", size: 40 },
  { color: "#e8c9a0", left: "44%", top: "40%", size: 44 },
  { color: "#9ad7b2", left: "62%", top: "44%", size: 38 },
  { color: "#c9a0d4", left: "36%", top: "24%", size: 36 },
  { color: "#f08a5a", left: "54%", top: "22%", size: 34 },
  { color: "#7ec8e8", left: "48%", top: "52%", size: 32 },
  { color: "#f0c14a", left: "22%", top: "30%", size: 30 },
  { color: "#e85d6a", left: "70%", top: "32%", size: 28 },
  { color: "#5ec4a0", left: "58%", top: "68%", size: 30 },
];

export default function Gumball({ onBack }) {
  const slotRef = useRef(null);
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState("idle");
  const [index, setIndex] = useState(0);
  const [opened, setOpened] = useState([]);
  const [awaitingClose, setAwaitingClose] = useState(false);
  const [finished, setFinished] = useState(false);
  const [drag, setDrag] = useState(null);

  const current = capsules[index];
  const busy = phase === "insert" || phase === "drop";
  const capsuleReady = phase === "open";
  const left = capsules.length - index - (capsuleReady ? 1 : 0);
  const canTakeCoin = phase === "idle" && !awaitingClose && !capsuleReady;

  const insertCoin = () => {
    if (!started || busy || capsuleReady || finished || awaitingClose) return;
    setPhase("insert");
    window.setTimeout(() => setPhase("drop"), 750);
    window.setTimeout(() => setPhase("open"), 1500);
  };

  const openCapsule = () => {
    if (!capsuleReady || !current) return;
    setOpened((list) => [...list, current]);
    if (index >= capsules.length - 1) {
      setAwaitingClose(true);
      setPhase("idle");
      return;
    }
    setIndex((value) => value + 1);
    setPhase("idle");
  };

  const overSlot = (x, y) => {
    const slot = slotRef.current?.getBoundingClientRect();
    if (!slot) return false;
    return x >= slot.left - 18 && x <= slot.right + 18 && y >= slot.top - 18 && y <= slot.bottom + 18;
  };

  const startDrag = (event) => {
    if (!canTakeCoin) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ x: event.clientX, y: event.clientY });
  };

  const moveDrag = (event) => {
    if (!drag) return;
    setDrag({ x: event.clientX, y: event.clientY });
  };

  const endDrag = (event) => {
    if (!drag) return;
    const hit = overSlot(event.clientX, event.clientY);
    setDrag(null);
    if (hit) insertCoin();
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
      <p className="lead">{intro.lead}</p>

      <div className="gumball-play">
        <button
          type="button"
          className={`loose-coin ${canTakeCoin ? "" : "spent"} ${drag ? "held" : ""}`}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={() => setDrag(null)}
          disabled={!canTakeCoin}
          aria-label="Moneda"
        />
        {drag &&
          createPortal(
            <span
              className="loose-coin dragging"
              style={{ left: drag.x, top: drag.y }}
              aria-hidden="true"
            />,
            document.body
          )}

        <div
          className={`gumball-machine ${phase} ${awaitingClose ? "done" : ""}`}
          onClick={() => {
            if (awaitingClose) setFinished(true);
          }}
        >
          <div className="globe-cap" aria-hidden="true" />
          <div className="gumball-globe" aria-hidden="true">
            <div className="globe-shine" />
            {pile.slice(0, Math.max(pile.length - (capsules.length - left), 6)).map((ball, i) => (
              <span
                key={`${ball.color}-${i}`}
                className="gumball"
                style={{
                  background: `radial-gradient(circle at 32% 28%, #fff8, ${ball.color} 42%, #0005)`,
                  left: ball.left,
                  top: ball.top,
                  width: ball.size,
                  height: ball.size,
                }}
              />
            ))}
            <div className="globe-collar" />
          </div>
          <div className="gumball-body">
            <div className="body-plate" aria-hidden="true" />
            <div className="coin-slot" ref={slotRef}>
              <span className={`coin ${phase === "insert" || phase === "drop" ? "in" : ""}`} />
              <span className="slot" />
              <span className={`crank ${phase === "insert" || phase === "drop" ? "turn" : ""}`} />
            </div>
            <div className="gumball-chute" aria-hidden="true" />
            <div className="gumball-tray">
              <span className="tray-flap" aria-hidden="true" />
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
          <div className="gumball-feet" aria-hidden="true">
            <span />
            <span />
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
        <button className="btn btn-ghost" onClick={onBack}>
          Volver al calendario
        </button>
      </div>
    </section>
  );
}
