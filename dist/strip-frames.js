"use strict";

const stripThemes = [
  { id: "besties", label: "Bạn thân", caption: "Bạn thân của mình", background: "#ffd3d5", ink: "#9c2728", accent: "#fff4eb", fill: "#fff7f4", edge: "#ad3935", shapes: ["bear", "cloud", "heart", "soft"], top: .09, side: .08, gap: .11, footer: .23 },
  { id: "blue-check", label: "Ca-rô xanh", caption: "Những ngày xanh", background: "#a8d1ef", ink: "#1c3659", accent: "#f3fbff", fill: "#f6fbff", shapes: ["oval"], top: .075, side: .105, gap: .065, footer: .14 },
  { id: "blue-bear", label: "Gấu xanh", caption: "Gửi bạn một cái ôm", background: "#fbfaf8", ink: "#34528c", accent: "#a4caff", fill: "#dce6f0", shapes: ["bear"], top: .095, side: .13, gap: .105, footer: .30 },
  { id: "film-doodle", label: "Film doodle", caption: "Khoảnh khắc nhỏ", background: "#09090c", ink: "#f8f8f8", accent: "#9decd8", fill: "#cdd0d6", shapes: ["square"], top: .066, side: .075, gap: .064, footer: .19 },
  { id: "neon-birthday", label: "Sinh nhật neon", caption: "Happy birthday!", background: "#086ba3", ink: "#daf4ff", accent: "#3cd4ff", fill: "#ecf6fd", edge: "#071c2a", shapes: ["bear", "cloud", "clover", "heart"], top: .102, side: .08, gap: .093, footer: .27 },
  { id: "lucky-day", label: "Ngày may mắn", caption: "Lucky day!", background: "#c9dc84", ink: "#314918", accent: "#e384ab", fill: "#f9f9e9", shapes: ["bear", "heart", "clover", "oval"], top: .43, side: .112, gap: .059, footer: .18 },
];

const stripMasks = Object.fromEntries(Object.entries({
  square: "M0 0H100V100H0Z",
  soft: "M10 0H90Q100 0 100 14V86Q100 100 90 100H10Q0 100 0 86V14Q0 0 10 0Z",
  oval: "M50 0C79 0 100 22 100 50S79 100 50 100 0 78 0 50 21 0 50 0Z",
  bear: "M17 7C6 -2 0 8 0 20Q0 29 5 34C-9 75 15 100 50 100S109 75 95 34Q100 28 100 20C100 8 94 -2 83 7Q73 13 67 8Q50 -3 33 8Q27 13 17 7Z",
  cloud: "M37 12C40 1 47 -5 51 10C56 -5 63 2 67 13C88 18 100 35 100 55C100 82 80 100 50 100S0 82 0 55C0 33 16 18 37 12Z",
  heart: "M50 15C35 -9 10 -4 2 19C-8 50 18 79 50 100C82 79 108 50 98 19C90 -4 65 -9 50 15Z",
  clover: "M50 11C33 -10 0 0 0 25Q0 41 7 50Q0 58 0 75C0 102 34 108 50 89C66 108 100 102 100 75Q100 58 93 50Q100 41 100 25C100 0 67 -10 50 11Z",
}).map(([name, shape]) => [name, new Path2D(shape)]));

function stripGeometry(theme) {
  const width = 900;
  const height = 2700;
  const padding = width * theme.side;
  const top = width * theme.top;
  const gap = width * theme.gap;
  const footer = width * theme.footer;
  const cellHeight = (height - top - footer - 3 * gap) / 4;
  const cells = Array.from({ length: 4 }, (_, index) => ({
    x: padding,
    y: top + index * (cellHeight + gap),
    width: width - 2 * padding,
    height: cellHeight,
  }));
  return { width, height, padding, footer, cells };
}

function stripCellPath(theme, cell, index) {
  const mask = theme.shapes[index % theme.shapes.length];
  const path = new Path2D();
  path.addPath(stripMasks[mask], new DOMMatrix([cell.width / 100, 0, 0, cell.height / 100, cell.x, cell.y]));
  return path;
}

function strokeStripCell(context, theme, path) {
  if (!theme.edge) return;
  context.save();
  context.lineWidth = 7;
  context.strokeStyle = theme.edge;
  context.stroke(path);
  context.restore();
}

function stripPaper(context, theme, frame, color) {
  const { width, height } = frame;
  const { background, accent } = color;
  context.fillStyle = background;
  if (theme.id === "besties" || theme.id === "neon-birthday") {
    const gradient = context.createLinearGradient(0, 0, width, height);
    if (theme.id === "besties") {
      gradient.addColorStop(0, accent);
      gradient.addColorStop(.48, background);
      gradient.addColorStop(1, accent);
    } else {
      gradient.addColorStop(0, "#031524");
      gradient.addColorStop(.47, background);
      gradient.addColorStop(.52, background);
      gradient.addColorStop(1, "#031524");
    }
    context.fillStyle = gradient;
  }
  context.fillRect(0, 0, width, height);

  if (theme.id === "blue-check") {
    context.save();
    context.translate(width / 2, height / 2);
    context.rotate(Math.PI / 4);
    context.fillStyle = accent;
    context.globalAlpha = .58;
    const step = width * .17;
    for (let coordinate = -height; coordinate < height; coordinate += step) {
      context.fillRect(coordinate, -height, step / 2, height * 2);
      context.fillRect(-height, coordinate, height * 2, step / 2);
    }
    context.restore();
  }
}

function doodle(context, svgPath, x, y, size, ink, fill, radians = 0) {
  const path = new Path2D(svgPath);
  context.save();
  context.translate(x, y);
  context.rotate(radians);
  context.scale(size, size);
  if (fill) { context.fillStyle = fill; context.fill(path); }
  context.strokeStyle = ink;
  context.lineWidth = .11;
  context.lineJoin = "round";
  context.lineCap = "round";
  context.stroke(path);
  context.restore();
}

const doodlePaths = {
  bolt: "M.18 -1L-.58 .08L-.04 .03L-.29 .98L.68 -.28L.12 -.21Z",
  star: "M0 -1L.24 -.3L1 -.3L.41 .16L.61 .92L0 .47L-.61 .92L-.41 .16L-1 -.3L-.24 -.3Z",
  sparkle: "M-1 0Q-.17 -.14 0 -1Q.14 -.17 1 0Q.17 .14 0 1Q-.14 .17 -1 0Z",
  twist: "M-.91 .51C-.66 .85 -.48 -.51 -.07 -.47C.46 -.41 -.36 .57 .26 .53C.55 .49 .44 -.54 .92 -.49",
  bow: "M0 0C-.45 -.16 -1 -1 -.99 -.2C-1 .53 -.41 .32 0 .08C.41 .32 1 .53 .99 -.2C1 -1 .45 -.16 0 0ZM-.12 .15Q-.2 .59 -.66 .99L-.35 .91 -.29 1.15Q-.02 .61 0 .2M.12 .15Q.2 .59 .66 .99L.35 .91 .29 1.15Q.02 .61 0 .2",
  paw: "M-.56 .54Q-.71 .26 -.31 .03Q0 -.26 .31 .03Q.71 .26 .56 .54Q.42 .78 0 .59Q-.42 .78 -.56 .54ZM-.83 -.29a.16 .22 0 1 0 .32 0a.16 .22 0 1 0 -.32 0ZM-.32 -.54a.16 .22 0 1 0 .32 0a.16 .22 0 1 0 -.32 0ZM.15 -.53a.16 .22 0 1 0 .32 0a.16 .22 0 1 0 -.32 0ZM.57 -.23a.16 .22 0 1 0 .32 0a.16 .22 0 1 0 -.32 0Z",
  heart: "M0 -.38C-.82 -1.2 -1.45 -.29 0 .87C1.45 -.29 .82 -1.2 0 -.38Z",
};

function doodleStar(context, x, y, radius, color) {
  context.fillStyle = color;
  spark(context, x, y, radius);
}

function drawBearSticker(context, x, y, size, ink, accent) {
  context.fillStyle = ink;
  dot(context, x - size * .64, y - size * .58, size * .36);
  dot(context, x + size * .64, y - size * .58, size * .36);
  dot(context, x, y, size * .87);
  context.fillStyle = accent;
  dot(context, x, y + size * .24, size * .38);
  context.fillStyle = "#1a2d4e";
  dot(context, x - size * .32, y - size * .09, size * .087);
  dot(context, x + size * .32, y - size * .09, size * .087);
  dot(context, x, y + size * .14, size * .093);
}

function stripArt(context, theme, frame, color, caption) {
  const { width, height } = frame;
  const { ink, accent } = color;
  context.save();
  context.scale(width / 220, height / 660);

  switch (theme.id) {
    case "besties":
      for (const [x, y, size] of [[16, 16, 8], [206, 109, 9], [22, 290, 8], [198, 326, 8], [18, 465, 7], [207, 549, 7]]) doodleStar(context, x, y, size, ink);
      doodle(context, doodlePaths.bow, 64, 25, 26, ink, "#f49099", -.13);
      doodle(context, doodlePaths.bow, 111, 467, 20, ink, accent, .16);
      doodle(context, doodlePaths.paw, 182, 165, 14, ink, ink, .2);
      doodle(context, doodlePaths.paw, 184, 470, 10, ink, ink, .12);
      doodle(context, doodlePaths.twist, 207, 21, 9, ink, null, .72);
      doodle(context, doodlePaths.twist, 21, 405, 14, ink, null, -.44);
      for (const [startX, startY] of [[5, 123], [190, 557]]) {
        context.fillStyle = "#ffffff85";
        for (let row = 0; row < 5; row++) for (let col = 0; col < 4; col++) dot(context, startX + col * 6, startY + row * 6, 1.15);
      }
      doodle(context, doodlePaths.heart, 197, 637, 11, ink, null, .15);
      break;
    case "blue-check":
      for (const [x, y, size] of [[17, 14, 18], [197, 216, 20], [29, 371, 14], [204, 626, 17]]) {
        doodle(context, doodlePaths.sparkle, x, y, size, accent, ink);
        doodleStar(context, x - size * .46, y + size * .32, size * .27, accent);
      }
      for (const [x, y, size] of [[177, 130, 24], [39, 271, 14], [44, 575, 20]]) {
        doodle(context, doodlePaths.heart, x, y, size, accent, ink, -.32);
        doodle(context, doodlePaths.heart, x, y, size * .69, "#a2b9d0", null, -.32);
      }
      doodle(context, doodlePaths.twist, 7, 143, 26, ink, null, 1.1);
      doodle(context, doodlePaths.twist, 213, 455, 28, ink, null, .85);
      break;
    case "blue-bear":
      for (const [x, y, size] of [[27, 21, 13], [205, 24, 10], [15, 196, 10], [190, 295, 12], [23, 450, 11], [198, 570, 11]]) doodleStar(context, x, y, size, ink);
      for (const [x, y] of [[74, 16], [11, 77], [206, 282], [17, 318], [194, 597]]) doodle(context, doodlePaths.twist, x, y, 15, "#478fc6", null, .3);
      for (const [x, y] of [[21, 148], [37, 161], [54, 168], [71, 170]]) {
        context.fillStyle = "#407cb8";
        dot(context, x, y, 7);
        doodleStar(context, x, y, 3, "#e4f4ff");
      }
      drawBearSticker(context, 32, 425, 21, "#6d9acc", "#d5e9f6");
      doodleStar(context, 184, 384, 7, "#f2ba4a");
      doodle(context, doodlePaths.heart, 201, 530, 9, ink, ink, .15);
      doodle(context, doodlePaths.heart, 197, 636, 10, ink, null, .14);
      break;
    case "film-doodle":
      doodle(context, doodlePaths.twist, 43, 24, 35, ink, null, -.28);
      doodle(context, doodlePaths.twist, 206, 71, 22, ink, null, -1.08);
      doodle(context, doodlePaths.twist, 193, 319, 27, "#ffdb52", null, -.76);
      for (const [x, y, size, tone] of [[31, 165, 17, "#ff6466"], [26, 187, 10, "#ff6466"], [23, 478, 19, accent], [199, 632, 28, "#a5b4ff"]]) {
        doodle(context, doodlePaths.star, x, y, size, tone, "#f9fafa", -.12);
      }
      break;
    case "neon-birthday":
      for (const [x, y, size] of [[23, 22, 12], [23, 164, 12], [197, 178, 10], [23, 444, 8], [199, 471, 12], [35, 621, 11]]) {
        doodle(context, doodlePaths.star, x, y, size, accent, null, .18);
      }
      for (const [x, y, size] of [[187, 130, 20], [25, 496, 17], [186, 622, 18]]) doodle(context, doodlePaths.bolt, x, y, size, accent, "#0a233d", .24);
      context.strokeStyle = accent;
      context.lineWidth = 2.8;
      for (const [x, y] of [[29, 47], [39, 37]]) {
        context.beginPath(); context.arc(x, y, 8, 0, 2 * Math.PI); context.stroke();
      }
      break;
    case "lucky-day":
      context.fillStyle = "#a6cd76";
      context.beginPath();
      context.ellipse(109, 49, 61, 34, -.09, 0, 2 * Math.PI);
      context.fill();
      doodle(context, doodlePaths.heart, 62, 28, 13, accent, accent, -.24);
      for (const [x, y, size] of [[71, 77, 13], [165, 65, 16]]) flower(context, x, y, size, "#629448", "#b5d585");
      context.fillStyle = "#fff9f5";
      context.fillRect(0, 628, 220, 32);
      for (let x = 10; x < 220; x += 25) doodle(context, doodlePaths.heart, x, 645, 11, accent, accent, .02);
      break;
  }

  if (caption) {
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.fillStyle = ink;
    context.font = theme.id === "lucky-day" ? "700 20px system-ui, sans-serif" : "italic 700 19px Georgia, serif";
    if (theme.id === "film-doodle") {
      context.fillStyle = "#414fc4";
      context.beginPath(); context.roundRect(39, 620, 142, 27, 3); context.fill();
      context.fillStyle = "#ffffff";
    }
    context.fillText(caption, 110, theme.id === "lucky-day" ? 48 : 635, theme.id === "lucky-day" ? 108 : 134);
  }
  context.restore();
}
