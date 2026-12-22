import { useRef, useState } from "react";
import { intro, turns } from "../musicbox";
import { playMusicPhrase, playWindTick, unlockMusicBox } from "../musicboxAudio";

function shortestDelta(from, to) {
  let delta = to - from;
  if (delta > Math.PI) delta -= Math.PI * 2;
  if (delta < -Math.PI) delta += Math.PI * 2;
  return delta;
}

export default function MusicBox({ onBack }) {
  const crankRef = useRef(null);
  const lastAngle = useRef(null);
  const wound = useRef(0);
  const tickAt = useRef(0);

  const [started, setStarted] = useState(false);
  const [turn, setTurn] = useState(0);
  const [progress, setProgress] = useState(0);
  const [crankAngle, setCrankAngle] = useState(-40);
  const [winding, setWinding] = useState(false);
  const [busy, setBusy] = useState(false);
  const [opened, setOpened] = useState(false);
  const [message, setMessage] = useState(null);
  const [done, setDone] = useState(false);

  const remaining = Math.max(0, turns.length - turn);
  const canWind = started && !busy && !done && turn < turns.length;

  const completeTurn = async () => {
    if (busy || turn >= turns.length) return;
    setBusy(true);
    setProgress(1);
    wound.current = 0;

    const current = turns[turn];
    const duration = await playMusicPhrase(turn);
    setMessage(current.text);

    if (turn === turns.length - 1) {
      setOpened(true);
      window.setTimeout(() => {
        setDone(true);
        setBusy(false);
      }, Math.max(duration, 1200));
    } else {
      window.setTimeout(() => {
        setTurn((value) => value + 1);
        setProgress(0);
        setBusy(false);
      }, Math.max(duration, 900));
    }
  };

  const angleFromEvent = (event) => {
    const node = crankRef.current;
    if (!node) return 0;
    const rect = node.getBoundingClientRect();
    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);
    return Math.atan2(y, x);
  };

  const startWind = (event) => {
    if (!canWind) return;
    const target = event.currentTarget;
    const pointerId = event.pointerId;
    lastAngle.current = angleFromEvent(event);
    target.setPointerCapture(pointerId);
    setWinding(true);
    tickAt.current = wound.current;
    void unlockMusicBox();
  };

  const moveWind = (event) => {
    if (!winding || !canWind) return;
    const angle = angleFromEvent(event);
    const delta = shortestDelta(lastAngle.current, angle);
    lastAngle.current = angle;

    if (delta <= 0) return;

    setCrankAngle((value) => value + (delta * 180) / Math.PI);
    wound.current = Math.min(Math.PI * 2, wound.current + delta);
    setProgress(wound.current / (Math.PI * 2));

    if (wound.current - tickAt.current > Math.PI / 7) {
      tickAt.current = wound.current;
      playWindTick();
    }

    if (wound.current >= Math.PI * 2) {
      setWinding(false);
      lastAngle.current = null;
      completeTurn();
    }
  };

  const endWind = () => {
    setWinding(false);
    lastAngle.current = null;
  };

  if (!started) {
    return (
      <section className="panel">
        <p className="eyebrow">21 de diciembre</p>
        <h1>{intro.title}</h1>
        <p className="lead">{intro.lead}</p>
        <div className="row">
          <button
            className="btn btn-primary"
            onClick={async () => {
              await unlockMusicBox();
              setStarted(true);
            }}
          >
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
    <section className="panel musicbox-panel">
      <p className="eyebrow">21 de diciembre</p>
      <h1>{intro.title}</h1>
      <p className="lead">
        {done
          ? "La caja ya tocó lo que quería decirte"
          : busy
            ? "Escucha…"
            : remaining === 3
              ? "Gira la manivela una vuelta completa"
              : remaining === 2
                ? "Otra vuelta más"
                : "La última vuelta"}
      </p>

      <div className={`musicbox-stage ${opened ? "open" : ""} ${busy ? "playing" : ""}`}>
        {busy && (
          <div className="musicbox-notes" aria-hidden="true">
            <span>♪</span>
            <span>♫</span>
            <span>♪</span>
          </div>
        )}

        <div className="musicbox-body">
          <span className="musicbox-foot left" />
          <span className="musicbox-foot right" />
          <span className="musicbox-corner bl" />
          <span className="musicbox-corner br" />

          <div className="musicbox-lid">
            <span className="musicbox-hinge" />
            <span className="musicbox-mirror" />
            <span className="musicbox-corner tl" />
            <span className="musicbox-corner tr" />
          </div>

          <div className="musicbox-inner">
            <div className="musicbox-velvet" />
            <div className={`musicbox-cylinder ${busy ? "spin" : ""}`}>
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className="musicbox-comb">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
            <div className={`musicbox-dancer ${opened ? "spin" : ""}`} aria-hidden="true">
              <span className="dancer-skirt" />
              <span className="dancer-arm left" />
              <span className="dancer-arm right" />
              <span className="dancer-torso" />
              <span className="dancer-head" />
              <span className="dancer-bun" />
            </div>
            <div className={`musicbox-plate ${busy || opened ? "spin" : ""}`} />
          </div>

          <div className="musicbox-front">
            <div className="musicbox-inlay">
              <span className="musicbox-lock" />
            </div>
            <div className="musicbox-progress" aria-hidden="true">
              <span style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
          </div>
        </div>

        <button
          type="button"
          className={`musicbox-crank ${winding ? "held" : ""} ${!canWind ? "locked" : ""}`}
          ref={crankRef}
          aria-label="Girar la manivela de la caja musical"
          disabled={!canWind}
          onPointerDown={startWind}
          onPointerMove={moveWind}
          onPointerUp={endWind}
          onPointerCancel={endWind}
        >
          <span
            className="crank-arm"
            style={{ transform: `rotate(${crankAngle}deg)` }}
          >
            <span className="crank-knob" />
          </span>
        </button>
      </div>

      <div className="musicbox-note-slot">
        {message && (
          <article key={message} className={`musicbox-note ${done ? "final" : ""}`}>
            <p>{message}</p>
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
