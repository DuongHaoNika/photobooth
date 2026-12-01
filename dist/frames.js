"use strict";

const frameThemes = [
  { id: "minimal", label: "Tối giản", radius: 0 },
  { id: "heart", label: "Trái tim", radius: .08 },
  { id: "film", label: "Cuộn phim", radius: 0 },
  { id: "flower", label: "Vườn hoa", radius: .13 },
  { id: "check", label: "Ca-rô", radius: .03 },
  { id: "stars", label: "Trời sao", radius: .06 },
  { id: "postal", label: "Bưu thiếp", radius: .035 },
  { id: "party", label: "Lễ hội", radius: .1 },
  { id: "ribbon", label: "Nơ lụa", radius: .12 },
];

function spark(context, x, y, size) {
  context.beginPath();
  context.moveTo(x, y - size);
  context.quadraticCurveTo(x + size * .17, y - size * .17, x + size, y);
  context.quadraticCurveTo(x + size * .17, y + size * .17, x, y + size);
  context.quadraticCurveTo(x - size * .17, y + size * .17, x - size, y);
  context.quadraticCurveTo(x - size * .17, y - size * .17, x, y - size);
  context.fill();
}

function dot(context, x, y, radius) {
  context.beginPath();
  context.arc(x, y, radius, 0, 2 * Math.PI);
  context.fill();
}

function heart(context, x, y, size) {
  context.save();
  context.translate(x, y);
  context.scale(size, size);
  context.beginPath();
  context.moveTo(0, .85);
  context.bezierCurveTo(-1.65, -.24, -.9, -1.35, 0, -.52);
  context.bezierCurveTo(.9, -1.35, 1.65, -.24, 0, .85);
  context.fill();
  context.restore();
}

function flower(context, x, y, size, ink, accent) {
  context.fillStyle = ink;
  for (let petal = 0; petal < 5; petal++) {
    const angle = petal * 2 * Math.PI / 5 - Math.PI / 2;
    dot(context, x + Math.cos(angle) * size * .6, y + Math.sin(angle) * size * .6, size * .43);
  }
  context.fillStyle = accent;
  dot(context, x, y, size * .28);
}

function ribbon(context, x, y, size, ink, accent) {
  context.save();
  context.translate(x, y);
  context.scale(size, size);
  context.fillStyle = ink;
  context.beginPath();
  context.moveTo(0, -.05);
  context.bezierCurveTo(-1.55, -1.18, -1.37, .85, 0, .22);
  context.bezierCurveTo(1.37, .85, 1.55, -1.18, 0, -.05);
  context.fill();
  context.strokeStyle = accent;
  context.lineWidth = .15;
  context.beginPath();
  context.moveTo(-.08, .17);
  context.quadraticCurveTo(-.28, .74, -.77, 1);
  context.moveTo(.08, .17);
  context.quadraticCurveTo(.28, .74, .77, 1);
  context.stroke();
  context.fillStyle = accent;
  dot(context, 0, .07, .17);
  context.restore();
}

function drawFrameDetails(context, theme, frame, color) {
  if (theme.id === "minimal") return;
  const { width, height, padding, footer } = frame;
  const { ink, accent } = color;
  const edge = padding / 2;
  const bottom = height - footer * .5;
  const bottomSides = [width * .13, width * .87];
  const sideXs = [edge, width - edge];
  context.save();
  context.fillStyle = ink;

  switch (theme.id) {
    case "heart":
      for (const x of bottomSides) heart(context, x, bottom, padding * .6);
      for (const x of sideXs) spark(context, x, edge, padding * .26);
      context.fillStyle = accent;
      heart(context, width / 2, edge, padding * .25);
      break;
    case "film":
      for (let y = padding; y + edge < height - footer; y += padding * .72) {
        for (const x of sideXs) context.fillRect(x - padding * .19, y, padding * .38, padding * .26);
      }
      for (const x of bottomSides) spark(context, x, bottom, padding * .42);
      break;
    case "flower":
      for (const x of bottomSides) flower(context, x, bottom, padding * .65, ink, accent);
      for (const x of sideXs) {
        flower(context, x, edge, padding * .34, ink, accent);
        flower(context, x, (height - footer) * .63, padding * .29, ink, accent);
      }
      break;
    case "check": {
      const size = padding * .34;
      const columns = Math.floor((width - padding) / size);
      const start = (width - columns * size) / 2;
      for (const y of [edge - size, height - edge - size]) {
        for (let column = 0; column < columns; column++) {
          context.fillStyle = column % 2 ? accent : ink;
          context.fillRect(start + column * size, y, size, size);
          context.fillStyle = column % 2 ? ink : accent;
          context.fillRect(start + column * size, y + size, size, size);
        }
      }
      break;
    }
    case "stars":
      for (let count = 0; count < 8; count++) {
        const x = width * (.14 + count * .105);
        context.fillStyle = count % 2 ? ink : accent;
        spark(context, x, padding * (count % 2 ? .65 : .42), padding * (count % 3 ? .15 : .28));
      }
      for (const x of bottomSides) {
        context.fillStyle = ink;
        spark(context, x, bottom, padding * .67);
        context.fillStyle = accent;
        dot(context, x + padding * .5, bottom - padding * .46, padding * .12);
      }
      break;
    case "postal": {
      context.strokeStyle = accent;
      context.lineWidth = padding * .13;
      context.setLineDash([padding * .45, padding * .24]);
      context.strokeRect(edge * .65, edge * .65, width - edge * 1.3, height - edge * 1.3);
      context.setLineDash([]);
      context.strokeStyle = ink;
      context.beginPath();
      context.arc(bottomSides[0], bottom, padding * .58, 0, 2 * Math.PI);
      context.stroke();
      spark(context, bottomSides[0], bottom, padding * .31);
      for (let line = -1; line <= 1; line++) {
        context.fillRect(bottomSides[1] - padding * .45, bottom + padding * .32 * line, padding * .9, padding * .08);
      }
      break;
    }
    case "party":
      for (let index = 0; index < 19; index++) {
        const x = width * (.075 + index * .047);
        context.fillStyle = index % 3 ? accent : ink;
        if (index % 2) dot(context, x, padding * (.35 + index % 3 * .16), padding * .105);
        else spark(context, x, padding * (.35 + index % 3 * .16), padding * .18);
      }
      for (const x of bottomSides) {
        context.fillStyle = ink;
        spark(context, x, bottom, padding * .51);
        context.fillStyle = accent;
        dot(context, x - padding * .35, bottom + padding * .42, padding * .13);
      }
      break;
    case "ribbon":
      for (const x of bottomSides) ribbon(context, x, bottom - padding * .18, padding * .76, ink, accent);
      ribbon(context, width / 2, padding * .37, padding * .37, ink, accent);
      break;
  }
  context.restore();
}

function paintFrameSample(canvas, theme, color) {
  const context = canvas.getContext("2d");
  const { width, height } = canvas;
  const padding = 9;
  const footer = 17;
  const gap = 4;
  const cellWidth = (width - padding * 2 - gap) / 2;
  const cellHeight = (height - padding - footer - gap) / 2;
  context.fillStyle = color.background;
  context.fillRect(0, 0, width, height);
  for (let index = 0; index < 4; index++) {
    context.fillStyle = index % 3 === 0 ? `${color.ink}8c` : `${color.ink}54`;
    context.beginPath();
    context.roundRect(padding + index % 2 * (cellWidth + gap), padding + Math.floor(index / 2) * (cellHeight + gap), cellWidth, cellHeight, Math.min(cellWidth, cellHeight) * theme.radius);
    context.fill();
  }
  drawFrameDetails(context, theme, { width, height, padding, footer }, color);
  context.fillStyle = color.ink;
  context.fillRect(width * .36, height - footer * .55, width * .28, 2);
}
