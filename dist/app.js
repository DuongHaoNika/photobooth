"use strict";

const layouts = [
  { id: "2x2", label: "2 × 2", name: "Lưới 4 ảnh", columns: 2, rows: 2, width: 1500, height: 1680 },
  { id: "3x3", label: "3 × 3", name: "Lưới 9 ảnh", columns: 3, rows: 3, width: 1800, height: 1980 },
  { id: "1x3", label: "1 × 3", name: "Dải dọc 3 ảnh", columns: 1, rows: 3, width: 800, height: 2400 },
  { id: "1x4", label: "1 × 4", name: "Dải dọc 4 ảnh", columns: 1, rows: 4, width: 750, height: 3000 },
];

const colors = [
  { label: "Đỏ anh đào", background: "#bf263c", ink: "#fff7ea", accent: "#ffb79d" },
  { label: "Kem", background: "#fff0d5", ink: "#612743", accent: "#c36764" },
  { label: "Hồng phấn", background: "#f6c3d7", ink: "#7e274f", accent: "#fff4e3" },
  { label: "Xanh bạc hà", background: "#c9ded0", ink: "#284b3a", accent: "#e8887e" },
  { label: "Tím oải hương", background: "#ddd1ef", ink: "#5a345f", accent: "#a17dcd" },
  { label: "Đen", background: "#272228", ink: "#fff2e4", accent: "#ff94a9" },
  { label: "Xanh đêm", background: "#203a58", ink: "#fff2d5", accent: "#a6d5e9" },
  { label: "Vàng bơ", background: "#f8db8d", ink: "#674326", accent: "#b75a53" },
];

const paths = {
  camera: '<path d="M4 7h3l2-3h6l2 3h3a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z"/><circle cx="12" cy="13" r="3.25"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 4 2c-1 .7-1.5 1.2-1.5 2m0 3h.01"/>',
  layout: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m3 17 5-5 4 4 3-3 6 6"/>',
  upload: '<path d="M12 15V3m-4 4 4-4 4 4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18h1.3a1.8 1.8 0 0 0 1-3.3 1.5 1.5 0 0 1 .9-2.7H17a4 4 0 0 0 4-4c0-4.4-4-8-9-8Z"/><path d="M7.8 11h.01M10 7.6h.01m4-.2h.01m3.5 2.3h.01"/>',
  eye: '<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/>',
  file: '<path d="M7 3h7l4 4v14H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/><path d="M14 3v5h4m-9 4h5m-5 4h5"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3m-4 5v2"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
};

const get = (id) => document.getElementById(id);
const canvas = get("preview-canvas");
const stage = get("stage");
const printStack = get("print-stack");
const cropSlots = get("crop-slots");
const zoomInput = get("photo-zoom");
const dropZone = get("drop-zone");
const fileInput = get("file-input");
const thumbnailList = get("thumbnails");
const download = get("download");
const caption = get("caption");
const filterStrength = get("filter-strength");
const state = { layout: 0, color: 0, theme: 0, stripTheme: -1, stripColor: -1, customCaption: false, filter: 0, strength: 100, photos: [], selected: null, demo: null, busy: false, exporting: false };
const maxFileBytes = 20 * 1024 * 1024;
const supportedFile = /\.(?:jpe?g|png|webp|avif|gif)$/i;
const supportedType = /^image\/(?:jpeg|png|webp|avif|gif)$/i;
const updateCamera = setupCamera({
  remaining: () => Math.max(0, getCapacity() - state.photos.length),
  isImporting: () => state.busy,
  importPhoto: (file) => addFiles([file]),
  chooseFile: () => fileInput.click(),
  notifyFull: () => {
    setStatus("upload-feedback", "Đã chụp ảnh và lấp đầy bố cục.");
    thumbnailList.querySelector("li:last-child button")?.focus();
  },
});

function icon(name) {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;
}

document.querySelectorAll("[data-icon]").forEach((element) => { element.innerHTML = icon(element.dataset.icon); });

function makeOptions(id, options, className, field, configure, offset = 0) {
  const group = get(id);
  options.forEach((option, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = option.label;
    configure(button, option);
    button.addEventListener("click", () => selectOption(field, index + offset));
    button.setAttribute("aria-pressed", index + offset === state[field]);
    group.append(button);
  });
}

function activeStrip() {
  return stripThemes[state.stripTheme];
}

function syncChoiceButtons() {
  const strip = activeStrip();
  for (const [id, selected] of [
    ["layouts", state.layout], ["themes", strip ? -1 : state.theme], ["strip-themes", state.stripTheme],
    ["swatches", strip ? state.stripColor : state.color], ["filters", state.filter],
    ["advanced-filters", state.filter - photoFilters.length],
  ]) {
    get(id).querySelectorAll("button").forEach((button, index) => button.setAttribute("aria-pressed", index === selected));
  }
  const original = get("strip-original-color");
  original.hidden = !strip;
  original.setAttribute("aria-pressed", state.stripColor === -1);
  filterStrength.disabled = state.filter === 0;
  get("reset-filter").disabled = state.filter === 0;
}

function selectOption(field, index) {
  const previousStrip = state.stripTheme;
  if (field === "color" && activeStrip()) {
    state.stripColor = index;
  } else {
    state[field] = index;
    if (field === "color") updateFrameSamples();
  }
  if (field === "filter" && index === 0) setFilterStrength(100);

  if (field === "stripTheme") {
    state.layout = layouts.findIndex((layout) => layout.id === "1x4");
    if (previousStrip !== index) state.stripColor = -1;
  } else if (field === "theme" || (field === "layout" && layouts[index].id !== "1x4")) {
    state.stripTheme = -1;
  }

  if (previousStrip !== state.stripTheme && !state.customCaption) {
    caption.value = activeStrip()?.caption ?? caption.defaultValue;
  }
  if (field === "layout" || field === "stripTheme" || previousStrip !== state.stripTheme) {
    state.selected = null;
    setStatus("upload-feedback", "");
    updateUploads();
  } else if (field === "theme") {
    updateCropEditor();
  }
  syncChoiceButtons();
  clearExportStatus();
  requestPreview();
}

makeOptions("layouts", layouts, "layout", "layout", (button, layout) => {
  const grid = document.createElement("span");
  grid.className = "layout-icon";
  grid.setAttribute("aria-hidden", "true");
  grid.style.setProperty("--columns", layout.columns);
  grid.style.setProperty("--rows", layout.rows);
  if (layout.columns === 1) grid.dataset.strip = "";
  for (let index = 0; index < layout.columns * layout.rows; index++) grid.append(document.createElement("i"));
  button.prepend(grid);
  button.setAttribute("aria-label", `${layout.label}, ${layout.name}`);
});

makeOptions("swatches", colors, "swatch", "color", (button, color) => {
  button.innerHTML = icon("check");
  button.title = color.label;
  button.setAttribute("aria-label", color.label);
  button.style.setProperty("--swatch", color.background);
  button.style.setProperty("--mark", color.ink);
});
function addSample(button, width, height) {
  const sample = document.createElement("canvas");
  sample.width = width;
  sample.height = height;
  sample.setAttribute("aria-hidden", "true");
  button.prepend(sample);
}

makeOptions("themes", frameThemes, "theme-card", "theme", (button) => addSample(button, 86, 78));
makeOptions("strip-themes", stripThemes, "theme-card strip-card", "stripTheme", (button) => addSample(button, 112, 336));
makeOptions("filters", photoFilters, "filter-card", "filter", (button) => addSample(button, 100, 72));
makeOptions("advanced-filters", advancedPhotoFilters, "filter-card", "filter", (button) => addSample(button, 120, 78), photoFilters.length);
get("strip-original-color").addEventListener("click", () => { if (activeStrip()) selectOption("color", -1); });
get("reset-filter").addEventListener("click", () => selectOption("filter", 0));
filterStrength.addEventListener("input", () => {
  setFilterStrength(Number(filterStrength.value));
  clearExportStatus();
  requestPreview();
});

function setFilterStrength(value) {
  state.strength = value;
  filterStrength.value = value;
  get("filter-strength-value").textContent = `${value}%`;
}

function updateFrameSamples() {
  get("themes").querySelectorAll("canvas").forEach((sample, index) => paintFrameSample(sample, frameThemes[index], colors[state.color]));
}

function updateStripSamples() {
  get("strip-themes").querySelectorAll("canvas").forEach((sample, index) => {
    const theme = stripThemes[index];
    const geometry = stripGeometry(theme);
    const context = sample.getContext("2d");
    context.setTransform(sample.width / geometry.width, 0, 0, sample.height / geometry.height, 0, 0);
    stripPaper(context, theme, geometry, theme);
    geometry.cells.forEach((cell, position) => {
      const path = stripCellPath(theme, cell, position);
      context.fillStyle = theme.fill;
      context.fill(path);
      if (state.demo) {
        const source = sampleSource(state.demo, position);
        context.save();
        context.clip(path);
        context.drawImage(state.demo, ...source, ...photoPlacement(source, cell).destination);
        context.restore();
      }
      strokeStripCell(context, theme, path);
    });
    stripArt(context, theme, geometry, theme, theme.caption);
  });
}

let filterSampleSource = null;
function updateFilterSamples() {
  const image = state.photos[0]?.image ?? state.demo;
  if (!image || image === filterSampleSource) return;
  filterSampleSource = image;
  const source = state.photos.length ? [0, 0, image.naturalWidth, image.naturalHeight] : sampleSource(image, 0);
  const samples = [...get("filters").querySelectorAll("canvas"), ...get("advanced-filters").querySelectorAll("canvas")];
  samples.forEach((sample, index) => {
    const { width, height } = sample;
    const cell = { x: 0, y: 0, width, height };
    const context = sample.getContext("2d");
    context.clearRect(0, 0, width, height);
    paintFilteredPhoto(context, index, image, source, photoPlacement(source, cell).destination, cell);
  });
}

function getCapacity() {
  const { columns, rows } = layouts[state.layout];
  return columns * rows;
}

function setStatus(id, message) {
  const element = get(id);
  element.textContent = message;
  element.hidden = !message;
}

function clearExportStatus() {
  setStatus("download-feedback", "");
}

function updateUploads() {
  const capacity = getCapacity();
  const photos = state.photos.slice(0, capacity);
  const hiddenCount = state.photos.length - photos.length;
  const full = photos.length >= capacity;
  get("photo-count").textContent = `${photos.length} / ${capacity} ảnh`;
  dropZone.disabled = state.busy || full;
  dropZone.querySelector("strong").textContent = state.busy ? "Đang mở ảnh…" : "Tải ảnh lên";
  setStatus("source-note", full ? "Đổi bố cục hoặc xóa một ảnh để thêm ảnh." : "");
  updateCamera();
  get("upload-note").textContent = hiddenCount ? `${hiddenCount} ảnh đang ẩn. Chọn bố cục nhiều ô hơn để dùng lại.` : "JPG, PNG, WebP, AVIF, GIF · tối đa 20 MB/ảnh";
  get("uploaded-panel").hidden = !photos.length;

  const focusWasThumbnail = thumbnailList.contains(document.activeElement);
  const focusedIndex = Number(document.activeElement?.dataset.photoIndex);
  const thumbnails = photos.map(({ url, name }, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    const image = document.createElement("img");
    const number = document.createElement("span");
    button.type = "button";
    button.className = "thumbnail";
    button.dataset.photoIndex = index;
    button.setAttribute("aria-pressed", state.selected === index);
    button.setAttribute("aria-label", `Ảnh ${index + 1}: ${name}`);
    button.title = name;
    button.addEventListener("click", () => {
      state.selected = state.selected === index ? null : index;
      updatePhotoActions();
    });
    image.src = url;
    image.alt = "";
    number.textContent = index + 1;
    button.append(image, number);
    item.append(button);
    return item;
  });
  thumbnailList.replaceChildren(...thumbnails);
  if (focusWasThumbnail) thumbnails[Math.min(focusedIndex, thumbnails.length - 1)]?.firstElementChild.focus();
  updateFilterSamples();
  rebuildCropSlots(photos.length);
  updatePhotoActions();
  updateDownload();
}

function updatePhotoActions() {
  const visibleCount = Math.min(state.photos.length, getCapacity());
  get("photo-actions").hidden = state.selected === null;
  get("move-back").disabled = state.selected === null || state.selected < 1 || state.busy;
  get("move-next").disabled = state.selected === null || state.selected >= visibleCount - 1 || state.busy;
  get("remove-photo").disabled = state.busy;
  thumbnailList.querySelectorAll("button").forEach((button) => {
    button.setAttribute("aria-pressed", Number(button.dataset.photoIndex) === state.selected);
  });
  updateCropEditor();
  if (activeStrip()) requestPreview();
}

function movePhoto(step) {
  if (state.selected === null || state.busy) return;
  const next = state.selected + step;
  if (next < 0 || next >= Math.min(state.photos.length, getCapacity())) return;
  [state.photos[state.selected], state.photos[next]] = [state.photos[next], state.photos[state.selected]];
  state.selected = next;
  setStatus("upload-feedback", `Đã chuyển ảnh đến vị trí ${next + 1}.`);
  updateUploads();
  thumbnailList.querySelector(`[data-photo-index="${next}"]`)?.focus();
  requestPreview();
}

get("move-back").addEventListener("click", () => movePhoto(-1));
get("move-next").addEventListener("click", () => movePhoto(1));
get("remove-photo").addEventListener("click", () => {
  if (state.selected === null || state.busy) return;
  const removedIndex = state.selected;
  const [photo] = state.photos.splice(removedIndex, 1);
  URL.revokeObjectURL(photo.url);
  const lastVisible = Math.min(state.photos.length, getCapacity()) - 1;
  state.selected = lastVisible >= 0 ? Math.min(lastVisible, removedIndex) : null;
  setStatus("upload-feedback", "Đã xóa ảnh khỏi khung.");
  setStatus("download-feedback", "");
  updateUploads();
  const active = state.selected === null ? dropZone : thumbnailList.querySelector(`[data-photo-index="${state.selected}"]`);
  active?.focus();
  requestPreview();
});

function loadImage(url) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => image.naturalWidth && image.naturalHeight ? resolve(image) : reject(new Error("Empty image"));
    image.onerror = reject;
    image.src = url;
  });
}

async function addFiles(fileList) {
  if (state.busy || !fileList.length || state.photos.length >= getCapacity()) return 0;
  state.busy = true;
  setStatus("upload-feedback", "");
  setStatus("download-feedback", "");
  updateUploads();

  const outcomes = { unsupported: 0, tooLarge: 0, broken: 0, overflow: 0 };
  let imported = 0;
  try {
    for (const file of fileList) {
      if (state.photos.length >= getCapacity()) {
        outcomes.overflow++;
        continue;
      }
      if (!supportedType.test(file.type) && (file.type && !/^application\/octet-stream$/i.test(file.type) || !supportedFile.test(file.name))) {
        outcomes.unsupported++;
        continue;
      }
      if (file.size > maxFileBytes) {
        outcomes.tooLarge++;
        continue;
      }
      const url = URL.createObjectURL(file);
      try {
        const image = await loadImage(url);
        if (state.photos.length >= getCapacity()) {
          URL.revokeObjectURL(url);
          outcomes.overflow++;
          continue;
        }
        state.photos.push({ image, url, name: file.name, crop: defaultCrop() });
        imported++;
      } catch {
        URL.revokeObjectURL(url);
        outcomes.broken++;
      }
    }
  } finally {
    state.busy = false;
    updateUploads();
    requestPreview();
  }

  const messages = [];
  if (imported) messages.push(`Đã thêm ${imported} ảnh.`);
  if (outcomes.unsupported) messages.push(`${outcomes.unsupported} tệp sai định dạng.`);
  if (outcomes.tooLarge) messages.push(`${outcomes.tooLarge} tệp vượt 20 MB.`);
  if (outcomes.broken) messages.push(`Không mở được ${outcomes.broken} tệp ảnh.`);
  if (outcomes.overflow) messages.push(`${outcomes.overflow} tệp chưa được thêm vì hết ô trống.`);
  setStatus("upload-feedback", messages.join(" "));
  return imported;
}

dropZone.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  const files = [...fileInput.files];
  fileInput.value = "";
  void addFiles(files);
});
for (const name of ["dragenter", "dragover"]) {
  dropZone.addEventListener(name, (event) => {
    event.preventDefault();
    if (dropZone.disabled) return;
    dropZone.classList.add("dragging");
    event.dataTransfer.dropEffect = "copy";
  });
}
dropZone.addEventListener("dragleave", (event) => {
  if (!dropZone.contains(event.relatedTarget)) dropZone.classList.remove("dragging");
});
dropZone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropZone.classList.remove("dragging");
  void addFiles([...event.dataTransfer.files]);
});
document.addEventListener("dragover", (event) => {
  if (Array.from(event.dataTransfer.types).includes("Files")) event.preventDefault();
});
document.addEventListener("drop", (event) => {
  if (event.dataTransfer.files.length) event.preventDefault();
});

function frameGeometry(layout) {
  const stripTheme = activeStrip();
  if (stripTheme && layout.id === "1x4") return stripGeometry(stripTheme);
  const { width, height, columns, rows } = layout;
  const strip = columns === 1;
  const padding = Math.round(width * (strip ? .066 : .045));
  const gap = Math.round(width * (strip ? .043 : .025));
  const footer = Math.round(width * (strip ? .31 : .125));
  const cellWidth = (width - 2 * padding - (columns - 1) * gap) / columns;
  const cellHeight = (height - padding - footer - (rows - 1) * gap) / rows;
  const cells = Array.from({ length: columns * rows }, (_, index) => ({
    x: padding + index % columns * (cellWidth + gap),
    y: padding + Math.floor(index / columns) * (cellHeight + gap),
    width: cellWidth,
    height: cellHeight,
  }));
  return { width, height, padding, footer, cells };
}

function defaultCrop() {
  return { mode: "cover", zoom: 1, x: 0, y: 0 };
}

function photoSource(image) {
  return [0, 0, image.naturalWidth, image.naturalHeight];
}

function sampleSource(image, index) {
  const halfWidth = image.naturalWidth / 2;
  const halfHeight = image.naturalHeight / 2;
  return [index % 2 * halfWidth + 2, Math.floor(index % 4 / 2) * halfHeight + 2, halfWidth - 4, halfHeight - 4];
}

function photoPlacement(source, cell, crop = defaultCrop()) {
  const [, , sourceWidth, sourceHeight] = source;
  const scaleX = cell.width / sourceWidth;
  const scaleY = cell.height / sourceHeight;
  const scale = (crop.mode === "cover" ? Math.max(scaleX, scaleY) : Math.min(scaleX, scaleY)) * crop.zoom;
  const width = sourceWidth * scale;
  const height = sourceHeight * scale;
  const travelX = Math.abs(width - cell.width) / 2;
  const travelY = Math.abs(height - cell.height) / 2;
  const x = cell.x + (cell.width - width) / 2 + crop.x * travelX;
  const y = cell.y + (cell.height - height) / 2 + crop.y * travelY;
  return { destination: [x, y, width, height], travelX, travelY };
}

let dragging = null;

function rebuildCropSlots(count) {
  const { width, height, cells } = frameGeometry(layouts[state.layout]);
  const buttons = cells.slice(0, count).map((cell, index) => {
    const button = document.createElement("button");
    button.className = "crop-slot";
    button.type = "button";
    button.style.left = `${100 * cell.x / width}%`;
    button.style.top = `${100 * cell.y / height}%`;
    button.style.width = `${100 * cell.width / width}%`;
    button.style.height = `${100 * cell.height / height}%`;
    button.dataset.cropIndex = index;
    button.setAttribute("aria-label", `Căn ảnh ${index + 1}: ${state.photos[index].name}`);
    button.setAttribute("aria-describedby", "crop-hint");
    button.addEventListener("click", () => selectCrop(index));
    button.addEventListener("keydown", (event) => nudgeCrop(event, index, cell));
    button.addEventListener("pointerdown", (event) => {
      if (!event.isPrimary || event.button !== 0 || state.busy) return;
      selectCrop(index);
      dragging = { pointerId: event.pointerId, x: event.clientX, y: event.clientY };
      button.setPointerCapture(event.pointerId);
      button.classList.add("is-dragging");
    });
    button.addEventListener("pointermove", (event) => {
      if (dragging?.pointerId !== event.pointerId) return;
      const photo = state.photos[index];
      const bounds = button.getBoundingClientRect();
      const { travelX, travelY } = photoPlacement(photoSource(photo.image), cell, photo.crop);
      const deltaX = (event.clientX - dragging.x) * cell.width / bounds.width;
      const deltaY = (event.clientY - dragging.y) * cell.height / bounds.height;
      dragging.x = event.clientX;
      dragging.y = event.clientY;
      changePan(photo, travelX > .01 ? deltaX / travelX : 0, travelY > .01 ? deltaY / travelY : 0);
    });
    button.addEventListener("lostpointercapture", () => {
      dragging = null;
      button.classList.remove("is-dragging");
    });
    return button;
  });
  const activeIndex = document.activeElement?.dataset.cropIndex;
  dragging = null;
  cropSlots.replaceChildren(...buttons);
  if (activeIndex !== undefined) buttons[Math.min(Number(activeIndex), count - 1)]?.focus();
  printStack.classList.toggle("is-editable", count > 0);
  get("crop-editor").hidden = count === 0;
}

function selectCrop(index) {
  state.selected = index;
  updatePhotoActions();
}

function changePan(photo, deltaX, deltaY) {
  if (!deltaX && !deltaY) return;
  const { crop } = photo;
  crop.x = Math.min(1, Math.max(-1, crop.x + deltaX));
  crop.y = Math.min(1, Math.max(-1, crop.y + deltaY));
  clearExportStatus();
  requestPreview();
}

function nudgeCrop(event, index, cell) {
  if (state.busy) return;
  const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (!Array.isArray(direction)) return;
  event.preventDefault();
  selectCrop(index);
  const photo = state.photos[index];
  const { travelX, travelY } = photoPlacement(photoSource(photo.image), cell, photo.crop);
  const speed = event.shiftKey ? .3 : .12;
  changePan(photo, travelX > .01 ? direction[0] * speed : 0, travelY > .01 ? direction[1] * speed : 0);
}

function updateCropEditor() {
  const photo = state.photos[state.selected];
  const theme = frameThemes[state.theme];
  const { cells } = frameGeometry(layouts[state.layout]);
  cropSlots.querySelectorAll("button").forEach((button, index) => {
    const cell = cells[index];
    const radius = activeStrip() ? 0 : Math.min(cell.width, cell.height) * theme.radius;
    button.style.borderRadius = `${100 * radius / cell.width}% / ${100 * radius / cell.height}%`;
    button.setAttribute("aria-pressed", state.selected === index);
    button.disabled = state.busy;
  });
  get("crop-tools").hidden = !photo;
  get("crop-title").textContent = photo ? `Căn ảnh ${state.selected + 1}` : "Căn ảnh";
  get("crop-hint").textContent = photo ? "Kéo ảnh trong ô hoặc dùng các phím mũi tên." : "Chọn một ảnh trong phần xem trước để căn.";
  if (!photo) return;
  get("fit-cover").setAttribute("aria-pressed", photo.crop.mode === "cover");
  get("fit-contain").setAttribute("aria-pressed", photo.crop.mode === "contain");
  zoomInput.value = Math.round(photo.crop.zoom * 100);
  get("zoom-value").textContent = `${zoomInput.value}%`;
  for (const control of get("crop-tools").querySelectorAll("button, input")) control.disabled = state.busy;
}

function editSelectedCrop(change) {
  const photo = state.photos[state.selected];
  if (!photo || state.busy) return;
  Object.assign(photo.crop, change);
  clearExportStatus();
  updateCropEditor();
  requestPreview();
}

for (const mode of ["cover", "contain"]) {
  get(`fit-${mode}`).addEventListener("click", (event) => {
    if (event.currentTarget.getAttribute("aria-pressed") !== "true") editSelectedCrop({ ...defaultCrop(), mode });
  });
}
get("reset-crop").addEventListener("click", () => editSelectedCrop(defaultCrop()));
zoomInput.addEventListener("input", () => editSelectedCrop({ zoom: Number(zoomInput.value) / 100 }));

function render(target, showGuides) {
  const frame = frameGeometry(layouts[state.layout]);
  const { width, height, footer, cells } = frame;
  const strip = activeStrip();
  const color = strip ? (colors[state.stripColor] ?? strip) : colors[state.color];
  const { background, ink } = color;
  const theme = frameThemes[state.theme];
  const context = target.getContext("2d");
  const sample = state.photos.length === 0 ? state.demo : null;
  const scale = target.width / width;
  context.setTransform(scale, 0, 0, target.height / height, 0, 0);
  if (strip) {
    stripPaper(context, strip, frame, color);
  } else {
    context.fillStyle = background;
    context.fillRect(0, 0, width, height);
  }
  context.imageSmoothingQuality = "high";

  let selectedPath;
  cells.forEach((cell, index) => {
    const { x, y, width: cellWidth, height: cellHeight } = cell;
    const uploaded = state.photos[index];
    const slot = strip ? stripCellPath(strip, cell, index) : new Path2D();
    if (!strip) slot.roundRect(x, y, cellWidth, cellHeight, Math.min(cellWidth, cellHeight) * theme.radius);
    context.save();
    context.clip(slot);
    context.fillStyle = strip?.fill ?? (showGuides && !uploaded && !sample ? `${ink}25` : background);
    context.fill(slot);
    if (uploaded || sample) {
      const photo = uploaded?.image ?? sample;
      const source = uploaded ? photoSource(photo) : sampleSource(photo, index);
      const { destination } = photoPlacement(source, cell, uploaded?.crop);
      paintFilteredPhoto(context, state.filter, photo, source, destination, cell, state.strength);
    } else if (showGuides) {
      context.fillStyle = strip ? "#3b3850" : ink;
      context.globalAlpha = .85;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.font = `600 ${Math.min(cellWidth, cellHeight) * .15}px system-ui`;
      context.fillText(String(index + 1).padStart(2, "0"), x + cellWidth / 2, y + cellHeight / 2);
      context.globalAlpha = 1;
    }
    context.restore();
    if (strip) {
      strokeStripCell(context, strip, slot);
      if (showGuides && uploaded && index === state.selected) selectedPath = slot;
    }
  });

  const text = caption.value.trim();
  if (strip) {
    stripArt(context, strip, frame, color, text);
    if (selectedPath) {
      context.strokeStyle = "#ffffff";
      context.lineWidth = 24;
      context.stroke(selectedPath);
      context.strokeStyle = "#a8172e";
      context.lineWidth = 12;
      context.stroke(selectedPath);
    }
    return;
  }

  drawFrameDetails(context, theme, frame, color);
  const footerCenter = height - footer * .51;
  context.fillStyle = ink;
  if (text) {
    context.textAlign = "center";
    context.textBaseline = "middle";
    const font = theme.id === "heart" ? "system-ui, sans-serif" : "Georgia, serif";
    const style = theme.id === "heart" ? "700" : "italic 700";
    context.font = `${style} ${footer * .34}px ${font}`;
    context.fillText(text, width / 2, footerCenter, width * (state.theme === 0 ? .83 : .61));
  }
}

let previewFrame = 0;
function requestPreview() {
  if (previewFrame) return;
  previewFrame = requestAnimationFrame(() => {
    previewFrame = 0;
    const layout = layouts[state.layout];
    const { id, label, columns } = layout;
    const { width, height } = frameGeometry(layout);
    const strip = activeStrip();
    const maxWidth = Math.min(stage.clientWidth * .72, columns === 1 ? 205 : 340);
    const fit = Math.min(maxWidth, (stage.clientHeight - 73) * width / height);
    const density = Math.min(devicePixelRatio || 1, 2);
    printStack.classList.toggle("is-strip-template", Boolean(strip));
    printStack.style.setProperty("--print-width", `${fit}px`);
    const canvasWidth = Math.max(1, Math.round(fit * density));
    const canvasHeight = Math.max(1, Math.round(canvasWidth * height / width));
    if (canvas.width !== canvasWidth) canvas.width = canvasWidth;
    if (canvas.height !== canvasHeight) canvas.height = canvasHeight;
    render(canvas, true);
    get("output-details").textContent = `PNG · ${width} × ${height} px`;
    get("preview-mode").textContent = state.photos.length ? `${Math.min(state.photos.length, getCapacity())} / ${getCapacity()} ảnh` : state.demo ? "Ảnh mẫu" : "Khung trống";
    canvas.setAttribute("aria-label", `Xem trước ảnh photobooth ${strip ? `${strip.label}, ` : ""}${label}, ${get("preview-mode").textContent}`);
    canvas.dataset.layout = id;
    updateDownload();
  });
}

function updateDownload() {
  download.disabled = state.busy || state.exporting || (!state.photos.length && !state.demo);
  get("download-label").textContent = state.exporting ? "Đang tạo PNG…" : "Tải ảnh PNG";
}

download.addEventListener("click", async () => {
  if (download.disabled) return;
  state.exporting = true;
  setStatus("download-feedback", "");
  updateDownload();
  try {
    const layout = layouts[state.layout];
    const { width, height } = frameGeometry(layout);
    const design = activeStrip();
    const output = document.createElement("canvas");
    output.width = width;
    output.height = height;
    render(output, false);
    const blob = await new Promise((resolve) => output.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("PNG encoding failed");
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `photobooth-${layout.id}${design ? `-${design.id}` : ""}.png`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    setStatus("download-feedback", "Đã tạo tệp PNG.");
  } catch {
    setStatus("download-feedback", "Chưa tạo được ảnh PNG. Hãy thử tải lại.");
  } finally {
    state.exporting = false;
    updateDownload();
  }
});

caption.addEventListener("input", () => {
  state.customCaption = true;
  setStatus("download-feedback", "");
  requestPreview();
});
get("help-open").addEventListener("click", () => get("help-dialog").showModal());
new ResizeObserver(requestPreview).observe(stage);
updateFrameSamples();
updateStripSamples();
updateUploads();
requestPreview();

async function demoSource() {
  if (location.protocol !== "file:") return "assets/anh-mau.jpg";
  // A file:// image can taint a canvas. Load the same demo as bundled data for offline use.
  await new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "assets/anh-mau-offline.js";
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
  });
  return offlineDemoImage;
}

demoSource().then(loadImage).then((image) => {
  state.demo = image;
  updateStripSamples();
  updateFilterSamples();
  requestPreview();
}).catch(() => requestPreview());
