import { useEffect, useRef, useState } from "react";
import { closing, intro, maze } from "../maze";

const rows = maze.length;
const cols = maze[0].length;

function cellAt(x, y) {
  if (x < 0 || y < 0 || x >= cols || y >= rows) return "#";
  return maze[y][x];
}

function findMarks() {
  let start = { x: 1, y: 1 };
  let goal = { x: cols - 2, y: rows - 2 };
  const lights = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const cell = maze[y][x];
      if (cell === "S") start = { x, y };
      if (cell === "G") goal = { x, y };
      if (cell === "1" || cell === "2" || cell === "3") lights.push({ id: cell, x, y });
    }
  }
  return { start, goal, lights };
}

const marks = findMarks();

function centerOf(cell) {
  return { x: cell.x + 0.5, y: cell.y + 0.5 };
}

function hitsWall(x, y, radius) {
  const minX = Math.floor(x - radius);
  const maxX = Math.floor(x + radius);
  const minY = Math.floor(y - radius);
  const maxY = Math.floor(y + radius);
  for (let cy = minY; cy <= maxY; cy += 1) {
    for (let cx = minX; cx <= maxX; cx += 1) {
      if (cellAt(cx, cy) !== "#") continue;
      const nearestX = Math.max(cx, Math.min(x, cx + 1));
      const nearestY = Math.max(cy, Math.min(y, cy + 1));
      const dx = x - nearestX;
      const dy = y - nearestY;
      if (dx * dx + dy * dy < radius * radius) return true;
    }
  }
  return false;
}

export default function Maze({ onBack }) {
  const canvasRef = useRef(null);
  const player = useRef(centerOf(marks.start));
  const dragging = useRef(false);
  const collected = useRef(new Set());
  const arrived = useRef(false);

  const [started, setStarted] = useState(false);
  const [found, setFound] = useState(0);
  const [done, setDone] = useState(false);
  const [showClosing, setShowClosing] = useState(false);
  const [hint, setHint] = useState("");

  useEffect(() => {
    if (!started) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    let frame = 0;

    const resize = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    };

    const draw = () => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) {
        frame = window.requestAnimationFrame(draw);
        return;
      }
      if (canvas.width !== Math.floor(width * (window.devicePixelRatio || 1))) resize();
      const cell = width / cols;
      ctx.clearRect(0, 0, width, height);

      for (let y = 0; y < rows; y += 1) {
        for (let x = 0; x < cols; x += 1) {
          const wall = cellAt(x, y) === "#";
          ctx.fillStyle = wall ? "#3a241c" : done ? "#2a1830" : "#1a1016";
          ctx.fillRect(x * cell, y * cell, cell + 0.5, cell + 0.5);
          if (wall) {
            ctx.fillStyle = "rgba(232, 201, 160, 0.08)";
            ctx.fillRect(x * cell, y * cell, cell, 2);
          }
        }
      }

      const goal = centerOf(marks.goal);
      ctx.beginPath();
      ctx.fillStyle = done ? "rgba(232, 201, 160, 0.95)" : "rgba(212, 122, 146, 0.55)";
      ctx.arc(goal.x * cell, goal.y * cell, cell * 0.28, 0, Math.PI * 2);
      ctx.fill();

      marks.lights.forEach((light) => {
        if (collected.current.has(light.id)) return;
        const point = centerOf(light);
        ctx.beginPath();
        ctx.fillStyle = "#e8c9a0";
        ctx.shadowColor = "#e8c9a0";
        ctx.shadowBlur = 12;
        ctx.arc(point.x * cell, point.y * cell, cell * 0.16, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      });

      const me = player.current;
      ctx.beginPath();
      ctx.fillStyle = "#fff6ea";
      ctx.shadowColor = "#f0c9a0";
      ctx.shadowBlur = 18;
      ctx.arc(me.x * cell, me.y * cell, cell * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      frame = window.requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, [started, done]);

  const pointFromEvent = (event) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * cols,
      y: ((event.clientY - rect.top) / rect.height) * rows,
    };
  };

  const tryMove = (target) => {
    const radius = 0.28;
    const current = player.current;
    const steps = 8;
    let x = current.x;
    let y = current.y;
    for (let i = 1; i <= steps; i += 1) {
      const nextX = current.x + ((target.x - current.x) * i) / steps;
      const nextY = current.y + ((target.y - current.y) * i) / steps;
      if (!hitsWall(nextX, y, radius)) x = nextX;
      if (!hitsWall(x, nextY, radius)) y = nextY;
    }
    player.current = { x, y };

    marks.lights.forEach((light) => {
      if (collected.current.has(light.id)) return;
      const point = centerOf(light);
      const dx = x - point.x;
      const dy = y - point.y;
      if (dx * dx + dy * dy < 0.28) {
        collected.current.add(light.id);
        setFound(collected.current.size);
      }
    });

    const goal = centerOf(marks.goal);
    const gdx = x - goal.x;
    const gdy = y - goal.y;
    if (gdx * gdx + gdy * gdy < 0.22) {
      if (collected.current.size < marks.lights.length) {
        setHint("Todavía quedan luces en el camino");
        return;
      }
      if (!arrived.current) {
        arrived.current = true;
        setDone(true);
        setHint("");
      }
    }
  };

  const startDrag = (event) => {
    if (done) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragging.current = true;
    tryMove(pointFromEvent(event));
  };

  const moveDrag = (event) => {
    if (!dragging.current || done) return;
    tryMove(pointFromEvent(event));
  };

  const endDrag = () => {
    dragging.current = false;
  };

  if (!started) {
    return (
      <section className="panel">
        <p className="eyebrow">23 de diciembre</p>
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
    <section className="panel maze-panel">
      <p className="eyebrow">23 de diciembre</p>
      <h1>{intro.title}</h1>
      <p className="lead">
        {done
          ? "Llegaste al centro"
          : hint || `Luces ${found} de ${marks.lights.length}`}
      </p>

      <canvas
        ref={canvasRef}
        className={`maze-canvas ${done ? "lit" : ""}`}
        onPointerDown={startDrag}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />

      {done && !showClosing && (
        <button className="btn btn-primary" onClick={() => setShowClosing(true)}>
          Seguir
        </button>
      )}

      {showClosing && (
        <article className="maze-note">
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
