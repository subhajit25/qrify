const qrInput = document.getElementById("qr-input");
const generateBtn = document.getElementById("generate-btn");
const downloadBtn = document.getElementById("download-btn");
const clearBtn = document.getElementById("clear-btn");
const qrContainer = document.getElementById("qr-container");
const qrDark = document.getElementById("qr-dark");
const qrLight = document.getElementById("qr-light");
const qrSize = document.getElementById("qr-size");
const historySection = document.getElementById("history-section");
const historyList = document.getElementById("history-list");

const STORAGE_KEY = "qrify_history";
let currentText = "";

function generateQR(text, saveToHistory = true) {
  const value = text.trim();
  if (!value) {
    qrInput.focus();
    return;
  }

  currentText = value;
  qrContainer.innerHTML = "";

  const size = parseInt(qrSize.value, 10);

  new QRCode(qrContainer, {
    text: value,
    width: size,
    height: size,
    colorDark: qrDark.value,
    colorLight: qrLight.value,
    correctLevel: QRCode.CorrectLevel.H,
  });

  downloadBtn.disabled = false;
  clearBtn.disabled = false;

  if (saveToHistory) {
    saveHistory(value);
  }
}

function downloadQR() {
  const canvas = qrContainer.querySelector("canvas");
  const img = qrContainer.querySelector("img");
  let dataUrl = "";

  if (canvas) {
    dataUrl = canvas.toDataURL("image/png");
  } else if (img && img.src) {
    dataUrl = img.src;
  }

  if (!dataUrl) return;

  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `qrify-${Date.now()}.png`;
  link.click();
}

function clearQR() {
  currentText = "";
  qrInput.value = "";
  qrContainer.innerHTML = '<span class="placeholder">Your QR code will appear here</span>';
  downloadBtn.disabled = true;
  clearBtn.disabled = true;
}

function saveHistory(text) {
  let history = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  history = [text, ...history.filter((item) => item !== text)].slice(0, 5);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  renderHistory();
}

function renderHistory() {
  const history = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  if (history.length === 0) {
    historySection.hidden = true;
    return;
  }

  historySection.hidden = false;
  historyList.innerHTML = "";

  history.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    li.title = item;
    li.addEventListener("click", () => {
      qrInput.value = item;
      generateQR(item, false);
    });
    historyList.appendChild(li);
  });
}

// Event Listeners
generateBtn.addEventListener("click", () => generateQR(qrInput.value));

qrInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") generateQR(qrInput.value);
});

[qrDark, qrLight, qrSize].forEach((control) => {
  control.addEventListener("change", () => {
    if (currentText) generateQR(currentText, false);
  });
});

downloadBtn.addEventListener("click", downloadQR);
clearBtn.addEventListener("click", clearQR);

// Load saved history on startup
renderHistory();