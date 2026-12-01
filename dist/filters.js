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

const colorScratch = document.createElement("canvas");
const colorContext = colorScratch.getContext("2d", { willReadFrequently: true });

function applyPhotoFilter(context, filter, width, height) {
  const { saturation = 1, contrast = 1, gain = [1, 1, 1], tint = [0, 0, 0] } = filter;
  const frame = context.getImageData(0, 0, width, height);
  const { data } = frame;
  const channelGain = gain.map((value) => contrast * value);
  const channelBias = tint.map((value, channel) => 127.5 * (1 - contrast) * gain[channel] + value);
  for (let index = 0; index < data.length; index += 4) {
    if (!data[index + 3]) continue;
    const red = data[index];
    const green = data[index + 1];
    const blue = data[index + 2];
    const gray = (.2126 * red + .7152 * green + .0722 * blue) * (1 - saturation);
    data[index] = (gray + red * saturation) * channelGain[0] + channelBias[0];
    data[index + 1] = (gray + green * saturation) * channelGain[1] + channelBias[1];
    data[index + 2] = (gray + blue * saturation) * channelGain[2] + channelBias[2];
  }
  context.putImageData(frame, 0, 0);
}

function paintFilteredPhoto(context, index, image, source, destination, cell) {
  if (index === 0) {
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
  applyPhotoFilter(colorContext, photoFilters[index], width, height);
  context.drawImage(colorScratch, cell.x, cell.y, cell.width, cell.height);
}
