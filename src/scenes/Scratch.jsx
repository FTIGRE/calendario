import { useEffect, useRef, useState } from "react";
import { after, coupon, intro, tickets } from "../scratch";

const REVEAL_AT = 0.48;

function ScratchTicket({ ticket, locked, revealed, onReveal }) {
  const canvasRef = useRef(null);
  const drawing = useRef(false);
  const revealedRef = useRef(revealed);

  useEffect(() => {
    revealedRef.current = revealed;
  }, [revealed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || locked || revealed) return undefined;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      const ctx = canvas.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const paint = ctx.createLinearGradient(0, 0, rect.width, rect.height);
      paint.addColorStop(0, "#d4b48a");
      paint.addColorStop(0.45, "#e8c9a0");
      paint.addColorStop(1, "#c9a36e");
      ctx.fillStyle = paint;
      ctx.fillRect(0, 0, rect.width, rect.height);
      ctx.fillStyle = "rgba(58, 20, 32, 0.28)";
      ctx.font = "600 13px Outfit, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("RASCA AQUÍ", rect.width / 2, rect.height / 2 + 4);
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [locked, revealed, ticket.id]);

  const scratchedRatio = (canvas) => {
    const ctx = canvas.getContext("2d");
    const { width, height } = canvas;
    const data = ctx.getImageData(0, 0, width, height).data;
    let clear = 0;
    for (let i = 3; i < data.length; i += 16) {
      if (data[i] < 40) clear += 1;
    }
    return clear / (data.length / 16);
  };

  const scratchAt = (event) => {
    const canvas = canvasRef.current;
    if (!canvas || locked || revealedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    const point = event.touches ? event.touches[0] : event;
    const x = point.clientX - rect.left;
    const y = point.clientY - rect.top;
    const ctx = canvas.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();
    if (scratchedRatio(canvas) >= REVEAL_AT) {
      revealedRef.current = true;
      onReveal();
    }
  };

  const start = (event) => {
    if (locked || revealed) return;
    drawing.current = true;
    canvasRef.current?.setPointerCapture?.(event.pointerId);
    scratchAt(event);
  };

  const move = (event) => {
    if (!drawing.current) return;
    scratchAt(event);
  };

  const end = () => {
    drawing.current = false;
  };

  return (
    <article className={`scratch-ticket ${locked ? "locked" : ""} ${revealed ? "revealed" : ""} ${ticket.prize ? "prize" : ""}`}>
      <header>
        <span>Boleto {ticket.number}</span>
        <small>{locked ? "Espera" : revealed ? "Listo" : "Sin rascar"}</small>
      </header>
      <div className="scratch-face">
        <div className={`scratch-under ${revealed ? "" : "hidden"}`}>
          <p className="scratch-under-title">{ticket.revealTitle}</p>
          <p>{ticket.revealText}</p>
        </div>
        {!revealed && !locked && (
          <canvas
            ref={canvasRef}
            className="scratch-foil"
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={end}
            onPointerLeave={end}
            onPointerCancel={end}
          />
        )}
        {locked && (
          <>
            <div className="scratch-foil scratch-foil-wait" aria-hidden="true">
              RASCA AQUÍ
            </div>
            <div className="scratch-lock">Primero rasca el anterior</div>
          </>
        )}
      </div>
    </article>
  );
}

export default function Scratch({ onBack }) {
  const [started, setStarted] = useState(false);
  const [opened, setOpened] = useState(() => new Set());
  const [showCoupon, setShowCoupon] = useState(false);
  const [showAfter, setShowAfter] = useState(false);

  const reveal = (id) => {
    setOpened((prev) => {
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  if (!started) {
    return (
      <section className="panel">
        <p className="eyebrow">19 de diciembre</p>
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

  if (showAfter) {
    return (
      <section className="panel">
        <p className="eyebrow">después del cupón</p>
        <h1>{after.title}</h1>
        <article className="reading know-closing">
          <p>{after.text}</p>
        </article>
        <div className="row">
          <button className="btn btn-ghost" onClick={() => setShowAfter(false)}>
            Volver al cupón
          </button>
          <button className="btn btn-ghost" onClick={onBack}>
            Volver al calendario
          </button>
        </div>
      </section>
    );
  }

  if (showCoupon) {
    return (
      <section className="panel">
        <p className="eyebrow">premio</p>
        <h1>{coupon.title}</h1>
        <article className="coupon-card">
          <p className="coupon-kicker">canjeable</p>
          <p className="coupon-line">{coupon.line}</p>
          <p>{coupon.detail}</p>
          <p className="coupon-sign">{coupon.sign}</p>
        </article>
        <div className="row">
          <button className="btn btn-primary" onClick={() => setShowAfter(true)}>
            Seguir
          </button>
          <button className="btn btn-ghost" onClick={() => setShowCoupon(false)}>
            Volver a los boletos
          </button>
          <button className="btn btn-ghost" onClick={onBack}>
            Volver al calendario
          </button>
        </div>
      </section>
    );
  }

  const won = opened.has("tres");

  return (
    <section className="panel">
      <p className="eyebrow">19 de diciembre</p>
      <h1>{intro.title}</h1>
      <p className="lead">Rasca con el dedo o el mouse. El orden es 1, 2 y 3.</p>

      <div className="scratch-row">
        {tickets.map((ticket, index) => {
          const prev = tickets[index - 1];
          const locked = index > 0 && !opened.has(prev.id);
          return (
            <ScratchTicket
              key={ticket.id}
              ticket={ticket}
              locked={locked}
              revealed={opened.has(ticket.id)}
              onReveal={() => reveal(ticket.id)}
            />
          );
        })}
      </div>

      {!won && <p className="hint">Rasca el boleto que esté libre.</p>}
      {won && <p className="hint">Ya puedes cobrar tu cupón.</p>}

      <div className="row">
        {won && (
          <button className="btn btn-primary" onClick={() => setShowCoupon(true)}>
            Ver el cupón
          </button>
        )}
        <button className="btn btn-ghost" onClick={onBack}>
          Volver al calendario
        </button>
      </div>
    </section>
  );
}
