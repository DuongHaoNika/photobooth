"use strict";

const photoFilters = [
  { label: "Gốc" },
  { label: "Đen trắng", saturation: 0, contrast: 1.15 },
  { label: "Màu film", saturation: .78, contrast: .92, gain: [1.07, 1.03, .92], tint: [8, 4, 0] },
  { label: "Nắng mật", saturation: 1.09, contrast: 1.05, gain: [1.11, 1.04, .88], tint: [5, 2, -4] },
  { label: "Xanh lạnh", saturation: .84, contrast: 1.05, gain: [.91, 1.01, 1.13], tint: [-2, 3, 9] },
  { label: "Hoài cổ", saturation: .12, contrast: .9, gain: [1.12, .99, .75], tint: [15, 7, -2] },
  { label: "Màu kẹo", saturation: 1.36, contrast: .98, gain: [1.1, .99, 1.1], tint: [6, 0, 7] },
  { label: "Sương mờ", saturation: .65, contrast: .74, gain: [1.04, 1.05, 1.08], tint: [14, 16, 19] },
  { label: "Điện ảnh", saturation: .82, contrast: 1.24, gain: [.93, .98, 1], tint: [-7, 3, 8] },
  { label: "Rực rỡ", saturation: 1.53, contrast: 1.16, gain: [1.04, 1.04, 1.02] },
  { label: "Hồng đào", saturation: .84, contrast: .87, gain: [1.09, 1.01, .97], tint: [15, 6, 5] },
  { label: "Bóng đêm", saturation: .43, contrast: 1.33, gain: [.86, .85, .98], tint: [-10, -8, 3] },
];

const advancedPhotoFilters = [
  { label: "Soft Film", curve: [12, 70, 135, 198, 244], saturation: .89, shadows: [-3, 2, 8], midtones: [3, 1, -4], highlights: [7, 3, -8], grain: 5.5, vignette: .10 },
  { label: "Golden Hour", curve: [2, 63, 140, 206, 252], saturation: 1.16, shadows: [3, 0, -10], midtones: [9, 2, -9], highlights: [16, 6, -14], vignette: .09 },
  { label: "City Pop", curve: [0, 51, 137, 214, 255], saturation: 1.35, shadows: [-7, 3, 14], midtones: [5, -2, 5], highlights: [4, 0, 2], protectWarm: .55 },
  { label: "Urban Teal", curve: [8, 53, 124, 191, 248], saturation: .91, shadows: [-19, 13, 19], midtones: [2, 1, -4], highlights: [14, 5, -11], protectWarm: .46, vignette: .21 },
  { label: "Clean Editorial", curve: [6, 76, 150, 213, 255], saturation: .96, shadows: [-1, 2, 4], midtones: [2, 0, 0], highlights: [-1, 0, 2], protectWarm: .7 },
  { label: "Milk Tea", curve: [23, 78, 144, 202, 247], saturation: .64, shadows: [9, 2, -7], midtones: [6, 2, -6], highlights: [8, 3, -7], grain: 3.2 },
  { label: "Dream Glow", curve: [16, 77, 148, 213, 252], saturation: .86, shadows: [6, -6, 14], midtones: [5, -2, 4], highlights: [9, 2, 5], vignette: -.10 },
  { label: "Silver Noir", curve: [0, 39, 120, 212, 254], saturation: 0, grain: 8.5, vignette: .22 },
].map((profile) => ({ ...profile, grade: compileColorGrade(profile) }));

const colorScratch = document.createElement("canvas");
const colorContext = colorScratch.getContext("2d", { willReadFrequently: true });

function compileColorGrade({ curve, shadows = [0, 0, 0], midtones = [0, 0, 0], highlights = [0, 0, 0] }) {
  const table = Array.from({ length: 4 }, () => new Float32Array(256));
  for (let value = 0; value < 256; value++) {
    const light = value / 255;
    const segment = Math.min(3, Math.floor(light * 4));
    const from = curve[segment];
    const to = curve[segment + 1];
    const part = light * 4 - segment;
    table[0][value] = from + (to - from) * part;

    const shadowWeight = (1 - light) ** 2.2;
    const highlightWeight = light ** 2.2;
    const middleWeight = 4 * light * (1 - light);
    for (let channel = 0; channel < 3; channel++) {
      table[channel + 1][value] = shadows[channel] * shadowWeight + midtones[channel] * middleWeight + highlights[channel] * highlightWeight;
    }
  }
  return table;
}

function mixByte(original, filtered, amount) {
  return original + (Math.max(0, Math.min(255, filtered)) - original) * amount;
}

function applyBasicFilter(data, filter, amount) {
  const { saturation = 1, contrast = 1, gain = [1, 1, 1], tint = [0, 0, 0] } = filter;
  const channelGain = gain.map((value) => contrast * value);
  const channelBias = tint.map((value, channel) => 127.5 * (1 - contrast) * gain[channel] + value);
  for (let index = 0; index < data.length; index += 4) {
    if (!data[index + 3]) continue;
    const red = data[index];
    const green = data[index + 1];
    const blue = data[index + 2];
    const gray = (.2126 * red + .7152 * green + .0722 * blue) * (1 - saturation);
    data[index] = mixByte(red, (gray + red * saturation) * channelGain[0] + channelBias[0], amount);
    data[index + 1] = mixByte(green, (gray + green * saturation) * channelGain[1] + channelBias[1], amount);
    data[index + 2] = mixByte(blue, (gray + blue * saturation) * channelGain[2] + channelBias[2], amount);
  }
}

function grainAt(x, y) {
  // A fixed seed prevents visible flicker when the same crop is redrawn.
  let hash = Math.imul(x + 1, 374761393) ^ Math.imul(y + 1, 668265263);
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return ((hash >>> 16) & 255) / 127.5 - 1;
}

function applyAdvancedFilter(data, profile, width, height, amount) {
  const { grade: [tone, redShift, greenShift, blueShift], saturation, grain = 0, vignette = 0, protectWarm = 0 } = profile;
  const xDistance = Float32Array.from({ length: width }, (_, x) => (2 * (x + .5) / width - 1) ** 2);
  const yDistance = Float32Array.from({ length: height }, (_, y) => (2 * (y + .5) / height - 1) ** 2);
  const textureScale = 450 / Math.min(width, height);
  for (let y = 0, offset = 0; y < height; y++) {
    const grainY = Math.floor(y * textureScale);
    for (let x = 0; x < width; x++, offset += 4) {
      if (!data[offset + 3]) continue;
      const red = data[offset];
      const green = data[offset + 1];
      const blue = data[offset + 2];
      const light = .2126 * red + .7152 * green + .0722 * blue;
      const bucket = Math.round(light);
      const warmth = Math.min(1, Math.max(0, (red - green - 4) / 26)) * Math.min(1, Math.max(0, (green - blue - 2) / 20));
      const chroma = saturation + (1 - saturation) * protectWarm * warmth;
      const tintAmount = 1 - protectWarm * warmth;

      const radius = Math.max(0, (xDistance[x] + yDistance[y] - .24) / 1.76);
      const edge = 1 - vignette * radius * radius;
      const grit = grain ? grainAt(Math.floor(x * textureScale), grainY) * grain * (1 - Math.abs(light - 127.5) / 180) : 0;
      const base = tone[bucket];
      data[offset] = mixByte(red, (base + (red - light) * chroma + redShift[bucket] * tintAmount) * edge + grit, amount);
      data[offset + 1] = mixByte(green, (base + (green - light) * chroma + greenShift[bucket] * tintAmount) * edge + grit, amount);
      data[offset + 2] = mixByte(blue, (base + (blue - light) * chroma + blueShift[bucket] * tintAmount) * edge + grit, amount);
    }
  }
}

function paintFilteredPhoto(context, index, image, source, destination, cell, strength = 100) {
  if (index === 0 || strength === 0) {
    context.drawImage(image, ...source, ...destination);
    return;
  }

  const transform = context.getTransform();
  const width = Math.max(1, Math.ceil(cell.width * transform.a));
  const height = Math.max(1, Math.ceil(cell.height * transform.d));
  if (colorScratch.width !== width) colorScratch.width = width;
  if (colorScratch.height !== height) colorScratch.height = height;
  colorContext.resetTransform();
  colorContext.clearRect(0, 0, width, height);
  const scaleX = width / cell.width;
  const scaleY = height / cell.height;
  colorContext.setTransform(scaleX, 0, 0, scaleY, -cell.x * scaleX, -cell.y * scaleY);
  colorContext.imageSmoothingQuality = "high";
  colorContext.drawImage(image, ...source, ...destination);
  const pixels = colorContext.getImageData(0, 0, width, height);
  const advanced = advancedPhotoFilters[index - photoFilters.length];
  if (advanced) applyAdvancedFilter(pixels.data, advanced, width, height, strength / 100);
  else applyBasicFilter(pixels.data, photoFilters[index], strength / 100);
  colorContext.putImageData(pixels, 0, 0);
  context.drawImage(colorScratch, cell.x, cell.y, cell.width, cell.height);
}
