import { useState } from "react";
import photo from "../assets/momento.jpg";
import { closing, intro } from "../moment";

export default function Moment({ onBack }) {
  const [started, setStarted] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [showClosing, setShowClosing] = useState(false);

  const flip = () => {
    if (!flipped) setFlipped(true);
  };

  if (!started) {
    return (
      <section className="panel">
        <p className="eyebrow">22 de diciembre</p>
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
    <section className="panel moment-panel">
      <p className="eyebrow">22 de diciembre</p>
      <h1>{intro.title}</h1>
      <p className="lead">
        {flipped ? intro.lead : "Toca la foto para voltearla"}
      </p>

      <button
        type="button"
        className={`polaroid ${flipped ? "flipped" : ""} ${showClosing ? "ready" : ""}`}
        onClick={() => {
          if (!flipped) {
            flip();
            return;
          }
          if (!showClosing) setShowClosing(true);
        }}
        aria-label={flipped ? "Foto del momento" : "Voltear la foto"}
      >
        <span className="polaroid-inner">
          <span className="polaroid-face back">
            <span className="polaroid-mark">♡</span>
            <span className="polaroid-back-text">Para ti</span>
          </span>
          <span className="polaroid-face front">
            <span className="polaroid-photo">
              <img src={photo} alt="Un momento juntos" />
              <span className="polaroid-shine" aria-hidden="true" />
            </span>
            <span className="polaroid-caption">un rato juntos</span>
          </span>
        </span>
      </button>

      {flipped && !showClosing && (
        <p className="moment-hint">Toca la foto otra vez</p>
      )}

      {showClosing && (
        <article className="moment-note">
          <p>{closing.text}</p>
        </article>
      )}

      <div className="row">
        <button className="btn btn-ghost" onClick={onBack}>
          Volver al calendario
        </button>
      </div>
    </section>
  );
}
