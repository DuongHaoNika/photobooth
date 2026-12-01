"use strict";

function setupCamera({ remaining, isImporting, importPhoto, chooseFile, notifyFull }) {
  const dialog = document.getElementById("camera-dialog");
  const open = document.getElementById("camera-open");
  const video = document.getElementById("camera-video");
  const placeholder = document.getElementById("camera-placeholder");
  const counter = document.getElementById("camera-remaining");
  const status = document.getElementById("camera-status");
  const shutter = document.getElementById("camera-capture");
  const switchButton = document.getElementById("camera-switch");
  const retry = document.getElementById("camera-retry");
  const fallback = document.getElementById("camera-upload");

  const media = navigator.mediaDevices;
  const supported = typeof media?.getUserMedia === "function";
  const frame = document.createElement("canvas");
  let stream = null;
  let cameras = [];
  let requestId = 0;
  let shotNumber = 0;
  let loading = false;
  let saving = false;
  let mirror = false;
  let error = "";

  function canCapture() {
    return Boolean(stream && !loading && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA && video.videoWidth && video.videoHeight);
  }

  function update() {
    const slots = remaining();
    open.disabled = !slots || isImporting();
    if (!dialog.open) return;

    const ready = canCapture();
    counter.textContent = slots ? `Còn ${slots} ô ảnh` : "Bố cục đã đủ ảnh";
    placeholder.hidden = ready;
    placeholder.textContent = error || "Đang mở camera…";
    shutter.hidden = Boolean(error);
    shutter.disabled = !ready || saving || isImporting() || !slots;
    switchButton.hidden = !ready || cameras.length < 2;
    switchButton.disabled = saving;
    retry.hidden = !error || !supported;
    fallback.hidden = !error || !slots;
  }

  function releaseStream() {
    stream?.getTracks().forEach((track) => track.stop());
    stream = null;
    video.srcObject = null;
    mirror = false;
    video.classList.remove("is-mirrored");
  }

  function endSession() {
    requestId++;
    releaseStream();
    loading = false;
    saving = false;
  }

  function closeCamera() {
    endSession();
    dialog.close();
  }

  function reportCameraError(issue) {
    switch (issue?.name) {
      case "NotAllowedError":
      case "SecurityError":
        return "Trình duyệt chưa cho phép sử dụng camera. Hãy cấp quyền trong cài đặt trang rồi thử lại.";
      case "NotFoundError":
      case "DevicesNotFoundError":
        return "Không tìm thấy camera trên thiết bị này.";
      case "NotReadableError":
      case "AbortError":
        return "Không mở được camera. Hãy đóng ứng dụng khác đang dùng camera rồi thử lại.";
      default:
        return "Không mở được camera. Hãy thử lại hoặc tải ảnh từ thiết bị.";
    }
  }

  async function startCamera(deviceId) {
    const id = ++requestId;
    releaseStream();
    loading = supported;
    error = supported ? "" : "Camera cần trình duyệt hỗ trợ và trang được mở bằng HTTPS hoặc localhost.";
    status.textContent = "";
    update();
    if (!supported) return;

    try {
      const source = deviceId ? { deviceId: { exact: deviceId } } : { facingMode: { ideal: "user" } };
      const nextStream = await media.getUserMedia({
        audio: false,
        video: { ...source, width: { ideal: 1920 }, height: { ideal: 1440 } },
      });
      if (id !== requestId || !dialog.open) {
        nextStream.getTracks().forEach((track) => track.stop());
        return;
      }

      stream = nextStream;
      const [track] = stream.getVideoTracks();
      mirror = track.getSettings().facingMode === "user";
      video.classList.toggle("is-mirrored", mirror);
      track.addEventListener("ended", () => {
        if (id !== requestId || !dialog.open) return;
        endSession();
        error = "Camera đã ngắt kết nối. Hãy thử mở lại.";
        status.textContent = "";
        update();
      }, { once: true });
      video.muted = true;
      video.srcObject = stream;
      await video.play();
      if (id !== requestId || !dialog.open) return;
      loading = false;
      update();

      const devices = typeof media.enumerateDevices === "function" ? await media.enumerateDevices().catch(() => []) : [];
      if (id !== requestId || !dialog.open) return;
      cameras = devices.filter((device) => device.kind === "videoinput" && device.deviceId);
      update();
    } catch (issue) {
      if (id !== requestId || !dialog.open) return;
      releaseStream();
      loading = false;
      error = reportCameraError(issue);
      update();
    }
  }

  async function takePhoto() {
    if (shutter.disabled || !canCapture()) return;
    const id = requestId;
    saving = true;
    status.textContent = "Đang thêm ảnh…";
    update();

    try {
      const scale = Math.min(1, 1920 / Math.max(video.videoWidth, video.videoHeight));
      frame.width = Math.round(video.videoWidth * scale);
      frame.height = Math.round(video.videoHeight * scale);
      const context = frame.getContext("2d");
      if (mirror) context.setTransform(-1, 0, 0, 1, frame.width, 0);
      context.drawImage(video, 0, 0, frame.width, frame.height);
      const blob = await new Promise((resolve) => frame.toBlob(resolve, "image/jpeg", .93));
      if (id !== requestId || !dialog.open) return;
      if (!blob) throw new Error("Cannot encode the photo");

      const file = new File([blob], `camera-${++shotNumber}.jpg`, { type: blob.type });
      const added = await importPhoto(file);
      if (id !== requestId || !dialog.open) return;
      if (!added) throw new Error("Cannot import the photo");

      if (!remaining()) {
        closeCamera();
        notifyFull();
      } else {
        status.textContent = "Đã thêm ảnh vào khung.";
      }
    } catch {
      if (id === requestId && dialog.open) status.textContent = "Chưa lưu được ảnh. Hãy thử chụp lại.";
    } finally {
      if (id === requestId) {
        saving = false;
        update();
      }
    }
  }

  open.addEventListener("click", () => {
    if (open.disabled || dialog.open) return;
    cameras = [];
    dialog.showModal();
    void startCamera();
  });
  shutter.addEventListener("click", () => void takePhoto());
  switchButton.addEventListener("click", () => {
    if (saving || !canCapture() || cameras.length < 2) return;
    const deviceId = stream.getVideoTracks()[0].getSettings().deviceId;
    const index = cameras.findIndex((camera) => camera.deviceId === deviceId);
    void startCamera(cameras[(index + 1) % cameras.length].deviceId);
  });
  retry.addEventListener("click", () => void startCamera());
  fallback.addEventListener("click", () => {
    closeCamera();
    chooseFile();
  });
  document.getElementById("camera-close").addEventListener("click", closeCamera);
  document.getElementById("camera-done").addEventListener("click", closeCamera);
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeCamera();
  });
  dialog.addEventListener("close", () => { if (!dialog.open) endSession(); });
  for (const name of ["playing", "loadeddata", "emptied"]) video.addEventListener(name, update);
  window.addEventListener("pagehide", () => { if (dialog.open) closeCamera(); });

  return update;
}
