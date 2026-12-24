import { useEffect, useRef, useState } from "react";
import { closing, intro, maze } from "../maze";

const rows = maze.length;
const cols = maze[0].length;
const dirs = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 0, y: -1 },
];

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

function castRay(px, py, angle) {
  const dirX = Math.cos(angle);
  const dirY = Math.sin(angle);
  let mapX = Math.floor(px);
  let mapY = Math.floor(py);
  const deltaX = dirX === 0 ? 1e30 : Math.abs(1 / dirX);
  const deltaY = dirY === 0 ? 1e30 : Math.abs(1 / dirY);
  const stepX = dirX < 0 ? -1 : 1;
  const stepY = dirY < 0 ? -1 : 1;
  let sideX = dirX < 0 ? (px - mapX) * deltaX : (mapX + 1 - px) * deltaX;
  let sideY = dirY < 0 ? (py - mapY) * deltaY : (mapY + 1 - py) * deltaY;
  let side = 0;

  for (let i = 0; i < 32; i += 1) {
    if (sideX < sideY) {
      sideX += deltaX;
      mapX += stepX;
      side = 0;
    } else {
      sideY += deltaY;
      mapY += stepY;
      side = 1;
    }
    if (cellAt(mapX, mapY) === "#") {
      const dist = side === 0 ? sideX - deltaX : sideY - deltaY;
      return { dist: Math.max(dist, 0.0001), side };
    }
  }
  return { dist: 32, side: 0 };
}

function hasLineOfSight(px, py, tx, ty) {
  const steps = Math.ceil(Math.hypot(tx - px, ty - py) * 8);
  for (let i = 1; i < steps; i += 1) {
    const t = i / steps;
    const x = px + (tx - px) * t;
    const y = py + (ty - py) * t;
    if (cellAt(Math.floor(x), Math.floor(y)) === "#") return false;
  }
  return true;
}

function drawView(ctx, width, height, pose, collected, lit) {
  width = Math.floor(width);
  height = Math.floor(height);
  const horizon = height * 0.48;
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, lit ? "#3a2438" : "#1a1018");
  sky.addColorStop(1, lit ? "#2a1824" : "#120c12");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizon);

  const floor = ctx.createLinearGradient(0, horizon, 0, height);
  floor.addColorStop(0, lit ? "#3a241c" : "#241610");
  floor.addColorStop(1, "#120c0a");
  ctx.fillStyle = floor;
  ctx.fillRect(0, horizon, width, height - horizon);

  const fov = Math.PI / 3;
  const zBuffer = new Array(width);

  for (let x = 0; x < width; x += 1) {
    const camera = (2 * x) / width - 1;
    const angle = pose.angle + camera * (fov / 2);
    const hit = castRay(pose.x, pose.y, angle);
    const dist = hit.dist * Math.cos(angle - pose.angle);
    zBuffer[x] = dist;
    const wallH = Math.min(height * 1.4, height / dist);
    const top = horizon - wallH / 2;
    const fog = Math.max(0.18, 1 - dist / 7.5);
    const sideShade = hit.side === 1 ? 0.72 : 1;
    const warm = Math.floor((92 + fog * 110) * sideShade);
    ctx.fillStyle = `rgb(${warm + 36}, ${Math.floor(warm * 0.58)}, ${Math.floor(warm * 0.38)})`;
    ctx.fillRect(x, top, 1, wallH);
    if (x % 18 === 0) {
      ctx.fillStyle = `rgba(40, 18, 12, ${0.18 * fog})`;
      ctx.fillRect(x, top, 1, wallH);
    }
  }

  const sprites = [
    ...marks.lights
      .filter((light) => !collected.has(light.id))
      .map((light) => ({ x: light.x + 0.5, y: light.y + 0.5, kind: "light" })),
    { x: marks.goal.x + 0.5, y: marks.goal.y + 0.5, kind: "goal" },
  ];

  sprites
    .map((sprite) => {
      const dx = sprite.x - pose.x;
      const dy = sprite.y - pose.y;
      return {
        ...sprite,
        dist: Math.hypot(dx, dy),
        angle: Math.atan2(dy, dx),
        visible: hasLineOfSight(pose.x, pose.y, sprite.x, sprite.y),
      };
    })
    .sort((a, b) => b.dist - a.dist)
    .forEach((sprite) => {
      let relative = sprite.angle - pose.angle;
      while (relative > Math.PI) relative -= Math.PI * 2;
      while (relative < -Math.PI) relative += Math.PI * 2;
      if (!sprite.visible || Math.abs(relative) > fov * 0.72 || sprite.dist < 0.15) return;

      const screenX = width / 2 + (relative / (fov / 2)) * (width / 2);
      const size = Math.min(height * 0.55, (height * 0.42) / sprite.dist);
      const left = Math.floor(screenX - size / 2);
      const top = Math.floor(horizon - size * 0.15);

      for (let sx = 0; sx < size; sx += 1) {
        const col = left + sx;
        if (col < 0 || col >= width || sprite.dist > zBuffer[col]) continue;
        const t = sx / size;
        const glow = sprite.kind === "goal" ? "212, 122, 146" : "255, 236, 196";
        const alpha = Math.max(0, 1 - Math.abs(t - 0.5) * 2.1);
        ctx.fillStyle = `rgba(${glow}, ${0.15 + alpha * 0.75})`;
        ctx.fillRect(col, top + size * 0.25, 1, size * 0.55);
      }

      ctx.beginPath();
      ctx.fillStyle = sprite.kind === "goal" ? "#d47a92" : "#fff4dc";
      ctx.shadowColor = sprite.kind === "goal" ? "#d47a92" : "#ffe7b0";
      ctx.shadowBlur = 16;
      ctx.arc(screenX, horizon + size * 0.05, Math.max(3, size * 0.12), 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
    });

  if (lit) {
    const glow = ctx.createRadialGradient(width / 2, height * 0.52, 8, width / 2, height * 0.52, width * 0.48);
    glow.addColorStop(0, "rgba(255, 228, 196, 0.92)");
    glow.addColorStop(0.35, "rgba(212, 122, 146, 0.38)");
    glow.addColorStop(1, "rgba(40, 16, 24, 0.15)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.beginPath();
    ctx.fillStyle = "#fff4dc";
    ctx.shadowColor = "#ffd7a8";
    ctx.shadowBlur = 28;
    ctx.arc(width / 2, height * 0.5, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

export default function Maze({ onBack }) {
  const canvasRef = useRef(null);
  const pose = useRef({
    x: marks.start.x + 0.5,
    y: marks.start.y + 0.5,
    angle: 0,
  });
  const cell = useRef({ ...marks.start });
  const facing = useRef(0);
  const collected = useRef(new Set());
  const busy = useRef(false);
  const arrived = useRef(false);

  const [started, setStarted] = useState(false);
  const [found, setFound] = useState(0);
  const [done, setDone] = useState(false);
  const [showClosing, setShowClosing] = useState(false);
  const [hint, setHint] = useState("");
  const [viewTick, setViewTick] = useState(0);

  useEffect(() => {
    if (!started) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");

    const paint = () => {
      const width = Math.floor(canvas.clientWidth);
      const height = Math.floor(canvas.clientHeight);
      if (!width || !height) return;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.floor(width * ratio);
      canvas.height = Math.floor(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawView(ctx, width, height, pose.current, collected.current, done);
    };

    paint();
    window.addEventListener("resize", paint);
    return () => window.removeEventListener("resize", paint);
  }, [started, done, found, viewTick]);

  const settle = () => {
    const here = cell.current;
    marks.lights.forEach((light) => {
      if (light.x === here.x && light.y === here.y && !collected.current.has(light.id)) {
        collected.current.add(light.id);
        setFound(collected.current.size);
      }
    });

    if (here.x === marks.goal.x && here.y === marks.goal.y) {
      if (collected.current.size < marks.lights.length) {
        setHint("Todavía quedan luces en el camino");
        return;
      }
      if (!arrived.current) {
        arrived.current = true;
        setDone(true);
        setHint("");
      }
    } else {
      setHint("");
    }
  };

  const animateTo = (nextPose, nextCell, nextFacing) => {
    if (busy.current || done) return;
    busy.current = true;
    const from = { ...pose.current };
    const start = performance.now();
    const duration = 180;

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const ease = 1 - (1 - t) * (1 - t);
      let angle = from.angle + (nextPose.angle - from.angle) * ease;
      pose.current = {
        x: from.x + (nextPose.x - from.x) * ease,
        y: from.y + (nextPose.y - from.y) * ease,
        angle,
      };
      setViewTick((value) => value + 1);
      if (t < 1) {
        window.requestAnimationFrame(step);
        return;
      }
      pose.current = nextPose;
      if (nextCell) cell.current = nextCell;
      if (nextFacing !== undefined) facing.current = nextFacing;
      busy.current = false;
      setViewTick((value) => value + 1);
      settle();
    };

    window.requestAnimationFrame(step);
  };

  const turn = (delta) => {
    const nextFacing = (facing.current + delta + 4) % 4;
    let nextAngle = nextFacing * (Math.PI / 2);
    const current = pose.current.angle;
    let diff = nextAngle - current;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    animateTo(
      { ...pose.current, angle: current + diff },
      null,
      nextFacing,
    );
  };

  const walk = (step) => {
    const dir = dirs[facing.current];
    const next = {
      x: cell.current.x + dir.x * step,
      y: cell.current.y + dir.y * step,
    };
    if (cellAt(next.x, next.y) === "#") {
      setHint("Por ahí hay una pared");
      return;
    }
    animateTo(
      {
        x: next.x + 0.5,
        y: next.y + 0.5,
        angle: facing.current * (Math.PI / 2),
      },
      next,
      facing.current,
    );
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
        {done ? "Llegaste al centro" : hint || `Luces ${found} de ${marks.lights.length}`}
      </p>

      <canvas ref={canvasRef} className={`maze-view ${done ? "lit" : ""}`} />

      {!done && (
        <div className="maze-controls">
          <button type="button" onClick={() => turn(-1)} aria-label="Girar a la izquierda">
            ←
          </button>
          <button type="button" onClick={() => walk(1)} aria-label="Caminar hacia adelante">
            ↑
          </button>
          <button type="button" onClick={() => turn(1)} aria-label="Girar a la derecha">
            →
          </button>
          <button type="button" className="maze-backstep" onClick={() => walk(-1)} aria-label="Caminar hacia atrás">
            ↓
          </button>
        </div>
      )}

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
