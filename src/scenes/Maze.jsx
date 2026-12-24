import { useEffect, useRef, useState } from "react";
import { closing, intro, lightNotes, maze } from "../maze";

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
      let wallX = side === 0 ? py + dist * dirY : px + dist * dirX;
      wallX -= Math.floor(wallX);
      return { dist: Math.max(dist, 0.0001), side, wallX, mapX, mapY };
    }
  }
  return { dist: 32, side: 0, wallX: 0, mapX: 0, mapY: 0 };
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

function shade(r, g, b, fog, sideShade = 1) {
  return `rgb(${Math.floor(r * fog * sideShade)}, ${Math.floor(g * fog * sideShade)}, ${Math.floor(b * fog * sideShade)})`;
}

function drawSnowflake(ctx, x, y, size, alpha) {
  ctx.strokeStyle = `rgba(255, 248, 240, ${alpha})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.moveTo(x - size * 0.7, y - size * 0.7);
  ctx.lineTo(x + size * 0.7, y + size * 0.7);
  ctx.moveTo(x + size * 0.7, y - size * 0.7);
  ctx.lineTo(x - size * 0.7, y + size * 0.7);
  ctx.stroke();
}

function drawFloorAndCeiling(ctx, width, height, horizon, pose, lit, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, horizon);
  sky.addColorStop(0, lit ? "#3a2438" : "#1a1424");
  sky.addColorStop(1, lit ? "#241820" : "#100c14");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, horizon);

  const moonX = ((width * 0.78 - pose.angle * 36) % (width + 40) + width + 40) % (width + 40) - 20;
  const moonY = horizon * 0.28;
  ctx.beginPath();
  ctx.fillStyle = "rgba(255, 244, 214, 0.92)";
  ctx.arc(moonX, moonY, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.fillStyle = lit ? "#3a2438" : "#1a1424";
  ctx.arc(moonX + 4, moonY - 2, 9, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 34; i += 1) {
    const sx = (i * 97 + Math.floor(pose.angle * 40)) % width;
    const sy = (i * 53) % Math.max(12, Math.floor(horizon - 10));
    const twinkle = 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(time / 420 + i));
    ctx.fillStyle = i % 4 === 0 ? `rgba(255, 236, 200, ${twinkle})` : `rgba(232, 201, 160, ${twinkle * 0.45})`;
    ctx.fillRect(sx, sy, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1);
  }

  for (let i = 0; i < 26; i += 1) {
    const fall = (time * (0.018 + (i % 4) * 0.006) + i * 37) % Math.max(16, horizon - 4);
    const sx = (i * 73 + Math.sin(time / 700 + i) * 10 + pose.angle * 18) % width;
    drawSnowflake(ctx, (sx + width) % width, fall, i % 5 === 0 ? 4 : 2.5, 0.55 + (i % 3) * 0.12);
  }

  const fov = Math.PI / 3;
  const dirX = Math.cos(pose.angle);
  const dirY = Math.sin(pose.angle);
  const planeX = Math.cos(pose.angle + Math.PI / 2) * Math.tan(fov / 2);
  const planeY = Math.sin(pose.angle + Math.PI / 2) * Math.tan(fov / 2);

  for (let y = Math.floor(horizon) + 1; y < height - 1; y += 1) {
    const row = y - horizon;
    const dist = height / (2 * row);
    const stepX = (dist * 2 * planeX) / width;
    const stepY = (dist * 2 * planeY) / width;
    let floorX = pose.x + dist * (dirX - planeX);
    let floorY = pose.y + dist * (dirY - planeY);
    const fog = Math.max(0.28, 1 - dist / 8);

    for (let x = 0; x < width; x += 1) {
      const cellX = Math.floor(floorX);
      const cellY = Math.floor(floorY);
      const fx = floorX - cellX;
      const fy = floorY - cellY;
      const tileX = Math.floor(floorX * 3);
      const tileY = Math.floor(floorY * 3);
      const checker = (tileX + tileY) % 2 === 0;
      const onPath = cellAt(cellX, cellY) !== "#";
      const openX = cellAt(cellX - 1, cellY) !== "#" || cellAt(cellX + 1, cellY) !== "#";
      const openY = cellAt(cellX, cellY - 1) !== "#" || cellAt(cellX, cellY + 1) !== "#";
      const carpet =
        onPath &&
        ((openX && Math.abs(fy - 0.5) < 0.2) || (openY && Math.abs(fx - 0.5) < 0.2));
      const carpetEdge =
        onPath &&
        !carpet &&
        ((openX && Math.abs(fy - 0.5) < 0.25) || (openY && Math.abs(fx - 0.5) < 0.25));
      const snow = !carpet && (tileX * 5 + tileY * 3) % 17 === 0;
      const holly = onPath && !carpet && (tileX * 5 + tileY * 7) % 29 === 0;

      if (carpetEdge) {
        ctx.fillStyle = shade(214, 176, 96, fog);
      } else if (carpet) {
        ctx.fillStyle = shade(132, 30, 42, fog);
      } else if (holly) {
        ctx.fillStyle = shade(46, 112, 72, fog);
      } else if (snow) {
        ctx.fillStyle = shade(214, 220, 226, fog);
      } else {
        ctx.fillStyle = checker ? shade(98, 64, 50, fog) : shade(74, 46, 38, fog);
      }
      ctx.fillRect(x, y, 1, 1);
      floorX += stepX;
      floorY += stepY;
    }
  }
}

function columnForU(group, u) {
  let best = group[0];
  for (let i = 1; i < group.length; i += 1) {
    if (Math.abs(group[i].hit.wallX - u) < Math.abs(best.hit.wallX - u)) best = group[i];
  }
  return best;
}

function drawFaceChristmas(ctx, group, time) {
  if (group.length < 6) return;
  const sample = group[Math.floor(group.length / 2)];
  const face = sample.hit.mapX * 7 + sample.hit.mapY * 11 + sample.hit.side * 3;
  const fog = sample.fog;
  const sideShade = sample.sideShade;
  const wallH = sample.wallH;

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  group.forEach((col, index) => {
    const sag = Math.sin(col.hit.wallX * Math.PI);
    const y = col.top + col.wallH * (0.2 + sag * 0.045);
    if (index === 0) ctx.moveTo(col.x + 0.5, y);
    else ctx.lineTo(col.x + 0.5, y);
  });
  ctx.strokeStyle = shade(32, 96, 58, fog, sideShade);
  ctx.lineWidth = Math.max(4, wallH * 0.055);
  ctx.stroke();
  ctx.strokeStyle = shade(62, 132, 78, Math.min(1, fog + 0.08), sideShade);
  ctx.lineWidth = Math.max(2, wallH * 0.022);
  ctx.stroke();

  for (let i = 0; i < 5; i += 1) {
    const col = columnForU(group, 0.12 + i * 0.19);
    const sag = Math.sin(col.hit.wallX * Math.PI);
    const y = col.top + col.wallH * (0.2 + sag * 0.045);
    ctx.fillStyle = shade(196, 48, 62, fog, sideShade);
    ctx.beginPath();
    ctx.arc(col.x, y + wallH * 0.02, Math.max(1.6, wallH * 0.016), 0, Math.PI * 2);
    ctx.fill();
  }

  const bow = columnForU(group, 0.5);
  const bowSag = Math.sin(bow.hit.wallX * Math.PI);
  const bowY = bow.top + bow.wallH * (0.2 + bowSag * 0.045);
  ctx.fillStyle = shade(176, 36, 52, fog, sideShade);
  ctx.beginPath();
  ctx.ellipse(bow.x - wallH * 0.03, bowY, Math.max(3, wallH * 0.035), Math.max(2, wallH * 0.02), -0.4, 0, Math.PI * 2);
  ctx.ellipse(bow.x + wallH * 0.03, bowY, Math.max(3, wallH * 0.035), Math.max(2, wallH * 0.02), 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(232, 196, 112, fog, sideShade);
  ctx.beginPath();
  ctx.arc(bow.x, bowY, Math.max(1.5, wallH * 0.014), 0, Math.PI * 2);
  ctx.fill();

  const lights = [
    [255, 92, 104],
    [255, 214, 120],
    [120, 206, 148],
    [255, 244, 220],
  ];
  for (let i = 0; i < 6; i += 1) {
    const col = columnForU(group, 0.08 + i * 0.16);
    const sag = Math.sin(col.hit.wallX * Math.PI);
    const y = col.top + col.wallH * (0.2 + sag * 0.045) + wallH * 0.045;
    const [lr, lg, lb] = lights[i % 4];
    const twinkle = 0.6 + 0.4 * (0.5 + 0.5 * Math.sin(time / 240 + i + face));
    ctx.fillStyle = shade(lr * twinkle, lg * twinkle, lb * twinkle, fog, sideShade);
    ctx.beginPath();
    ctx.arc(col.x, y, Math.max(1.8, wallH * 0.016), 0, Math.PI * 2);
    ctx.fill();
  }

  const hangU = face % 2 === 0 ? 0.28 : 0.72;
  const ornamentCol = columnForU(group, hangU);
  const ornamentSag = Math.sin(ornamentCol.hit.wallX * Math.PI);
  const stringTop = ornamentCol.top + ornamentCol.wallH * (0.2 + ornamentSag * 0.045);
  const ballR = Math.max(3.5, wallH * 0.038);
  const ballY = stringTop + wallH * 0.12;
  ctx.strokeStyle = shade(214, 176, 96, fog, sideShade);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(ornamentCol.x, stringTop);
  ctx.lineTo(ornamentCol.x, ballY - ballR);
  ctx.stroke();
  const ornament = face % 3 === 0 ? [196, 48, 62] : face % 3 === 1 ? [214, 176, 96] : [46, 122, 78];
  ctx.fillStyle = shade(ornament[0], ornament[1], ornament[2], fog, sideShade);
  ctx.beginPath();
  ctx.arc(ornamentCol.x, ballY, ballR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shade(255, 244, 220, Math.min(1, fog + 0.15), sideShade);
  ctx.beginPath();
  ctx.arc(ornamentCol.x - ballR * 0.28, ballY - ballR * 0.28, ballR * 0.28, 0, Math.PI * 2);
  ctx.fill();

  const besideGoal = Math.abs(sample.hit.mapX - marks.goal.x) + Math.abs(sample.hit.mapY - marks.goal.y) === 1;
  if (face % 3 === 0 && wallH > 64 && !besideGoal) {
    const wreath = columnForU(group, 0.5);
    const radius = Math.max(8, wallH * 0.13);
    const wreathY = wreath.top + wreath.wallH * 0.52;
    ctx.strokeStyle = shade(34, 108, 64, fog, sideShade);
    ctx.lineWidth = Math.max(4, radius * 0.42);
    ctx.beginPath();
    ctx.arc(wreath.x, wreathY, radius, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 6; i += 1) {
      const angle = (i / 6) * Math.PI * 2;
      ctx.fillStyle = shade(196, 48, 62, fog, sideShade);
      ctx.beginPath();
      ctx.arc(wreath.x + Math.cos(angle) * radius, wreathY + Math.sin(angle) * radius, Math.max(1.5, radius * 0.16), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = shade(176, 36, 52, fog, sideShade);
    ctx.beginPath();
    ctx.ellipse(wreath.x - radius * 0.28, wreathY + radius * 0.92, radius * 0.28, radius * 0.16, -0.5, 0, Math.PI * 2);
    ctx.ellipse(wreath.x + radius * 0.28, wreathY + radius * 0.92, radius * 0.28, radius * 0.16, 0.5, 0, Math.PI * 2);
    ctx.fill();
  }

  if (face % 4 === 1) {
    const cane = columnForU(group, 0.16);
    const caneTop = cane.top + cane.wallH * 0.36;
    const caneH = cane.wallH * 0.38;
    const caneW = Math.max(3, cane.wallH * 0.028);
    ctx.save();
    ctx.beginPath();
    ctx.rect(cane.x - caneW, caneTop, caneW * 2, caneH);
    ctx.clip();
    for (let y = caneTop; y < caneTop + caneH; y += caneW) {
      ctx.fillStyle = Math.floor((y - caneTop) / caneW) % 2 === 0
        ? shade(214, 48, 62, fog, sideShade)
        : shade(244, 236, 228, fog, sideShade);
      ctx.fillRect(cane.x - caneW, y, caneW * 2, caneW);
    }
    ctx.restore();
    ctx.strokeStyle = shade(214, 48, 62, fog, sideShade);
    ctx.lineWidth = caneW;
    ctx.beginPath();
    ctx.arc(cane.x + caneW * 0.2, caneTop, caneW * 1.3, Math.PI, Math.PI * 1.85);
    ctx.stroke();
  }
}

function drawView(ctx, width, height, pose, collected, lit, time = 0) {
  width = Math.floor(width);
  height = Math.floor(height);
  const horizon = height * 0.48;
  drawFloorAndCeiling(ctx, width, height, horizon, pose, lit, time);

  const fov = Math.PI / 3;
  const zBuffer = new Array(width);
  const columns = new Array(width);

  for (let x = 0; x < width; x += 1) {
    const camera = (2 * x) / width - 1;
    const angle = pose.angle + camera * (fov / 2);
    const hit = castRay(pose.x, pose.y, angle);
    const dist = hit.dist * Math.cos(angle - pose.angle);
    zBuffer[x] = dist;
    const wallH = Math.min(height * 1.4, height / dist);
    const top = horizon - wallH / 2;
    const fog = Math.max(0.2, 1 - dist / 7.2);
    const sideShade = hit.side === 1 ? 0.74 : 1;
    columns[x] = { x, hit, dist, top, wallH, fog, sideShade };
    const brick = Math.floor(hit.wallX * 6);
    const row = Math.floor(((0.5 - (horizon - top) / wallH) * 8 + 8) % 2);
    const mortar = hit.wallX * 6 - brick < 0.08 || Math.abs(((horizon - top) / wallH) * 8 % 1 - 0.5) > 0.46;
    const warm = Math.floor((78 + fog * 118) * sideShade * (mortar ? 0.72 : 1) * (brick % 2 === row ? 1 : 0.92));
    ctx.fillStyle = `rgb(${warm + 42}, ${Math.floor(warm * 0.56)}, ${Math.floor(warm * 0.4)})`;
    ctx.fillRect(x, top, 1, wallH);

    const trim = Math.max(2, wallH * 0.04);
    ctx.fillStyle = `rgba(232, 201, 160, ${0.28 + fog * 0.35})`;
    ctx.fillRect(x, top, 1, trim);
    ctx.fillRect(x, top + wallH - trim, 1, trim);
    const snowTop = Math.max(0, top);
    ctx.fillStyle = shade(232, 238, 242, Math.max(0.5, fog), sideShade);
    ctx.fillRect(x, snowTop, 1, Math.max(2, wallH * 0.03));
  }

  let faceStart = 0;
  for (let x = 1; x <= width; x += 1) {
    const prev = columns[x - 1];
    const next = columns[x];
    const sameFace =
      next &&
      next.hit.mapX === prev.hit.mapX &&
      next.hit.mapY === prev.hit.mapY &&
      next.hit.side === prev.hit.side;
    if (!sameFace) {
      drawFaceChristmas(ctx, columns.slice(faceStart, x), time);
      faceStart = x;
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

      const lanternW = Math.max(10, size * 0.28);
      const lanternH = Math.max(16, size * 0.42);
      const lanternTop = horizon - lanternH * 0.2;
      const mid = Math.floor(screenX);
      if (mid >= 0 && mid < width && sprite.dist <= zBuffer[mid]) {
        if (sprite.kind === "goal") {
          const treeH = Math.max(36, size * 0.92);
          const treeTop = horizon + size * 0.18 - treeH;
          ctx.fillStyle = "#6a4328";
          ctx.fillRect(screenX - size * 0.04, treeTop + treeH * 0.84, size * 0.08, treeH * 0.16);
          ctx.fillStyle = "#1f6a42";
          ctx.beginPath();
          ctx.moveTo(screenX, treeTop);
          ctx.lineTo(screenX - size * 0.26, treeTop + treeH * 0.4);
          ctx.lineTo(screenX + size * 0.26, treeTop + treeH * 0.4);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(screenX, treeTop + treeH * 0.2);
          ctx.lineTo(screenX - size * 0.34, treeTop + treeH * 0.66);
          ctx.lineTo(screenX + size * 0.34, treeTop + treeH * 0.66);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(screenX, treeTop + treeH * 0.4);
          ctx.lineTo(screenX - size * 0.42, treeTop + treeH * 0.88);
          ctx.lineTo(screenX + size * 0.42, treeTop + treeH * 0.88);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = "#f0c14a";
          ctx.beginPath();
          ctx.arc(screenX, treeTop - 2, Math.max(3, size * 0.05), 0, Math.PI * 2);
          ctx.fill();
          const bulbs = [
            [-0.1, 0.36, "#e24b5a"],
            [0.12, 0.5, "#f0c14a"],
            [-0.14, 0.64, "#7dcea0"],
            [0.1, 0.76, "#e24b5a"],
          ];
          bulbs.forEach(([ox, oy, color], index) => {
            const pulse = 0.7 + 0.3 * Math.sin(time / 220 + index);
            ctx.fillStyle = color;
            ctx.globalAlpha = pulse;
            ctx.beginPath();
            ctx.arc(screenX + size * ox, treeTop + treeH * oy, Math.max(2, size * 0.03), 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;
          });
        } else {
          ctx.fillStyle = "#8a3a32";
          ctx.fillRect(screenX - lanternW / 2, lanternTop, lanternW, lanternH);
          ctx.fillStyle = "#ffe7b0";
          ctx.fillRect(screenX - lanternW * 0.28, lanternTop + lanternH * 0.22, lanternW * 0.56, lanternH * 0.46);
          ctx.fillStyle = "#e8c9a0";
          ctx.fillRect(screenX - 1, lanternTop - lanternH * 0.18, 2, lanternH * 0.18);
          ctx.fillStyle = "#c43b4c";
          ctx.fillRect(screenX - lanternW * 0.42, lanternTop - 2, lanternW * 0.84, Math.max(3, lanternH * 0.12));
          ctx.fillStyle = "#e8c9a0";
          ctx.fillRect(screenX - 2, lanternTop - 1, 4, Math.max(3, lanternH * 0.1));
        }
      }

      if (sprite.kind !== "goal") {
        ctx.beginPath();
        ctx.fillStyle = "#fff4dc";
        ctx.shadowColor = "#ffe7b0";
        ctx.shadowBlur = 18;
        ctx.arc(screenX, lanternTop + lanternH * 0.44, Math.max(3, size * 0.07), 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }
    });

  const vignette = ctx.createRadialGradient(width / 2, height / 2, width * 0.2, width / 2, height / 2, width * 0.72);
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, "rgba(8, 4, 8, 0.38)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, width, height);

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
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!started) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    let frame = 0;

    const paint = (time) => {
      const width = Math.floor(canvas.clientWidth);
      const height = Math.floor(canvas.clientHeight);
      if (width && height) {
        const ratio = window.devicePixelRatio || 1;
        const nextW = Math.floor(width * ratio);
        const nextH = Math.floor(height * ratio);
        if (canvas.width !== nextW || canvas.height !== nextH) {
          canvas.width = nextW;
          canvas.height = nextH;
        }
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
        drawView(ctx, width, height, pose.current, collected.current, done, time);
      }
      frame = window.requestAnimationFrame(paint);
    };

    frame = window.requestAnimationFrame(paint);
    return () => window.cancelAnimationFrame(frame);
  }, [started, done]);

  const settle = () => {
    const here = cell.current;
    marks.lights.forEach((light) => {
      if (light.x === here.x && light.y === here.y && !collected.current.has(light.id)) {
        collected.current.add(light.id);
        setFound(collected.current.size);
        setNote(lightNotes[light.id] || "");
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
      if (t < 1) {
        window.requestAnimationFrame(step);
        return;
      }
      pose.current = nextPose;
      if (nextCell) cell.current = nextCell;
      if (nextFacing !== undefined) facing.current = nextFacing;
      busy.current = false;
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
        <article
          key={note || "empty"}
          className={`maze-note maze-light-note ${note ? "is-fresh" : "is-empty"}`}
        >
          <p>{note || "\u00a0"}</p>
        </article>
      )}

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
