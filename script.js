/* Ular Tangga 18+ (Offline Multiplayer) */

// === Config board ===
const BOARD_SIZE = 60; // 60 kotak
const GRID_COLS = 10; // 10 kolom -> 6 baris

// Truth/Dare boxes (pilih nomor tertentu)
// Catatan: versi ini sengaja dibuat non-eksplisit (party).
// Silakan ganti daftar di bawah untuk level konten yang Anda mau.
const ADULT_CARDS = [
  // {cell, type, prompt}
  {
    cell: 4,
    type: "truth",
    prompt:
      "Sebutkan 1 batasan/aturan “zona nyaman” kamu saat bermain (tanpa detail eksplisit).",
  },
  {
    cell: 9,
    type: "dare",
    prompt:
      "Tantang: lakukan “tebak-tebakan rahasia” 30 detik dengan pasanganmu: 1 fakta tentang kamu yang belum diketahui.",
  },
  {
    cell: 14,
    type: "truth",
    prompt:
      "Truth: jawaban jujur—apa pengalaman paling menyenangkan versi “romantis/deg-degan” kamu?",
  },
  {
    cell: 19,
    type: "dare",
    prompt:
      "Dare: pose 10 detik ala “model” (tanpa konten eksplisit), lalu lanjutkan dengan 1 pujian ke pemain lain.",
  },
  {
    cell: 23,
    type: "truth",
    prompt:
      "Truth: sebutkan 1 fantasi/keinginan yang masih aman dan realistis (jangan eksplisit).",
  },
  {
    cell: 27,
    type: "dare",
    prompt:
      "Dare: kirim “speech 20 detik” menggoda secara sopan: buat seseorang merasa spesial.",
  },
  {
    cell: 32,
    type: "truth",
    prompt: "Truth: apa gaya komunikasi romantis yang paling kamu suka?",
  },
  {
    cell: 36,
    type: "dare",
    prompt:
      "Dare: 3 kata tantangan—ucapkan “aku siap untuk ____” (pilih kata yang sopan).",
  },
  {
    cell: 41,
    type: "truth",
    prompt:
      "Truth: sebutkan 1 hal yang kamu ingin coba dalam hubungan (tanpa detail eksplisit).",
  },
  {
    cell: 46,
    type: "dare",
    prompt:
      "Dare: lakukan “tarik-ulas 5 detik” versi aman: tatap, senyum, lalu saling tukar role sebagai pembuat suasana.",
  },
  {
    cell: 51,
    type: "truth",
    prompt:
      "Truth: apa yang membuat kamu merasa paling diinginkan/diapresiasi?",
  },
  {
    cell: 56,
    type: "dare",
    prompt: "Dare: buat 10 kata pujian yang kreatif (tanpa konten eksplisit).",
  },
];

// Ular dan tangga: mapping start -> end
// Anda bisa ubah sesuai selera.
const LADDERS = {
  3: 15,
  8: 26,
  11: 17,
  20: 38,
  24: 40,
  30: 48,
  35: 52,
  45: 57,
};
const SNAKES = {
  16: 6,
  18: 9,
  21: 10,
  25: 14,
  28: 22,
  37: 29,
  42: 34,
  49: 43,
  54: 46,
  58: 53,
};

// === State ===
let players = []; // {id, name, color, cell}
let currentPlayerIndex = 0;
let diceResult = null;
let gameStarted = false;

// cell -> card
let truthDareByCell = new Map();

function makeTruthDareMap() {
  truthDareByCell = new Map();
  for (const c of ADULT_CARDS) {
    truthDareByCell.set(c.cell, c);
  }
}

// Colors for tokens
const TOKEN_COLORS = [
  "#5bdbff",
  "#35e3a1",
  "#ff4d6d",
  "#ffd166",
  "#b98cff",
  "#7bdff2",
];

// === Helpers ===
function el(id) {
  return document.getElementById(id);
}

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function formatCellType(cell) {
  if (LADDERS[cell]) return "Tangga";
  if (SNAKES[cell]) return "Ular";
  if (truthDareByCell.has(cell)) return "Truth/Dare";
  return "";
}

function getBoardCellTarget(cell) {
  // return {target, kind}
  if (LADDERS[cell]) return { target: LADDERS[cell], kind: "ladder" };
  if (SNAKES[cell]) return { target: SNAKES[cell], kind: "snake" };
  return { target: cell, kind: "" };
}

function logLine(text) {
  const log = el("log");
  const div = document.createElement("div");
  div.className = "logLine";
  div.textContent = text;
  log.prepend(div);
}

function setStatus(text) {
  el("status").textContent = text;
}

function enableReveal(enabled) {
  const btn = el("btnReveal");
  btn.disabled = !enabled;
}

function renderPlayersUI() {
  const area = el("playersArea");
  area.innerHTML = "";
  const count = parseInt(el("playerCount").value, 10);

  for (let i = 0; i < count; i++) {
    const row = document.createElement("div");
    row.className = "playerRow";

    const chip = document.createElement("div");
    chip.className = "playerChip";
    chip.textContent = `P${i + 1}`;

    const input = document.createElement("input");
    input.type = "text";
    input.value = `Pemain ${i + 1}`;
    input.maxLength = 18;

    row.appendChild(chip);
    row.appendChild(input);

    area.appendChild(row);
  }
}

function buildPlayersFromUI() {
  const count = parseInt(el("playerCount").value, 10);
  const startCell = parseInt(el("startingCell").value, 10);
  const rows = Array.from(el("playersArea").querySelectorAll(".playerRow"));

  players = rows.map((row, i) => {
    const name = row.querySelector("input").value.trim() || `Pemain ${i + 1}`;
    return {
      id: i,
      name,
      color: TOKEN_COLORS[i % TOKEN_COLORS.length],
      cell: startCell,
    };
  });

  currentPlayerIndex = 0;
}

function cellNumberAtGrid(r, c) {
  // Board is 10 cols and 6 rows.
  // We number like common snake/ladder boards: bottom row is 1..10, next is 11..20 reversed.
  const rowFromBottom = GRID_COLS ? 0 : 0;
  // We'll map using row index r from 0..rows-1 (top to bottom)
  // Determine actual board rows:
  const totalRows = Math.ceil(BOARD_SIZE / GRID_COLS);
  const rowFromBottom = totalRows - 1 - r;

  const start = rowFromBottom * GRID_COLS + 1;
  const end = Math.min((rowFromBottom + 1) * GRID_COLS, BOARD_SIZE);

  // serpentine per row: odd rows from bottom left->right (rowFromBottom even => left->right)
  const rowIndexFromBottom = rowFromBottom;
  if (rowIndexFromBottom % 2 === 0) {
    // left->right
    const num = start + c;
    return num <= BOARD_SIZE ? num : null;
  } else {
    // right->left
    const num = end - c;
    return num >= start && num <= BOARD_SIZE ? num : null;
  }
}

function renderBoard() {
  const board = el("board");
  board.innerHTML = "";

  const totalRows = Math.ceil(BOARD_SIZE / GRID_COLS);

  for (let r = 0; r < totalRows; r++) {
    for (let c = 0; c < GRID_COLS; c++) {
      const cellNum = cellNumberAtGrid(r, c);
      const cell = document.createElement("div");
      cell.className = "cell";

      if (cellNum === null) {
        cell.style.opacity = "0.2";
        cell.style.pointerEvents = "none";
        cell.textContent = "";
        board.appendChild(cell);
        continue;
      }

      cell.dataset.cell = String(cellNum);

      const top = document.createElement("div");
      top.style.display = "flex";
      top.style.flexDirection = "column";
      top.style.gap = "6px";
      top.style.width = "100%";

      const numEl = document.createElement("div");
      numEl.className = "num";
      numEl.textContent = cellNum;

      const typeEl = document.createElement("div");
      const type = formatCellType(cellNum);
      typeEl.className = "type";
      typeEl.textContent = type || " ";

      top.appendChild(numEl);
      top.appendChild(typeEl);

      cell.appendChild(top);

      const typeClass = LADDERS[cellNum]
        ? "ladder"
        : SNAKES[cellNum]
          ? "snake"
          : truthDareByCell.has(cellNum)
            ? "truthdare"
            : "";
      if (typeClass) cell.classList.add(typeClass);

      board.appendChild(cell);
    }
  }

  // render initial tokens
  renderTokens();
}

function renderTokens() {
  // remove old tokens
  document.querySelectorAll(".token").forEach((t) => t.remove());

  for (const p of players) {
    if (p.cell <= 0 || p.cell > BOARD_SIZE) continue; // allow start at 0
    const cell = el("board").querySelector(`.cell[data-cell="${p.cell}"]`);
    if (!cell) continue;

    const token = document.createElement("div");
    token.className = "token";
    token.style.borderColor = p.color;
    token.style.boxShadow = `0 0 0 2px rgba(0,0,0,.12), 0 0 18px ${p.color}55`;
    token.style.color = p.color;
    token.textContent = `P${p.id + 1}`;
    cell.appendChild(token);
  }
}

function updateTurnUI() {
  el("turnPlayer").textContent = players[currentPlayerIndex]?.name || "-";
}

function resetGameUI() {
  gameStarted = false;
  enableReveal(false);
  diceResult = null;
  el("badgeRoll").textContent = "Hasil dadu: -";
  el("badgePos").textContent = "Posisi: -";
  el("cardType").textContent = "-";
  el("cardText").textContent = "Belum ada kartu.";
  el("cardFrom").textContent = "Dipicu oleh kotak: -";
  el("log").innerHTML = "";
  el("btnNext").disabled = true;
  el("gamePanel").hidden = true;
  el("setupPanel").hidden = false;
  setStatus("Siap bermain");
}

function startGame() {
  makeTruthDareMap();
  buildPlayersFromUI();

  // Clamp start cell
  const start = parseInt(el("startingCell").value, 10);
  for (const p of players) p.cell = start;

  renderBoard();
  renderTokens();

  gameStarted = true;
  el("setupPanel").hidden = true;
  el("gamePanel").hidden = false;
  updateTurnUI();
  enableReveal(false);
  el("btnNext").disabled = true;

  setStatus("Game dimulai");
  logLine(`Game dimulai. Giliran: ${players[currentPlayerIndex].name}`);
}

function nextPlayer() {
  currentPlayerIndex = (currentPlayerIndex + 1) % players.length;
  updateTurnUI();
  el("btnNext").disabled = true;
  enableReveal(false);
  el("cardType").textContent = "-";
  el("cardText").textContent = "Belum ada kartu.";
  el("cardFrom").textContent = "Dipicu oleh kotak: -";
  setStatus(`Giliran: ${players[currentPlayerIndex].name}`);
}

function doRoll() {
  if (!gameStarted) return;

  const p = players[currentPlayerIndex];
  const roll = 1 + Math.floor(Math.random() * 6);
  diceResult = roll;

  el("badgeRoll").textContent = `Hasil dadu: ${roll}`;

  let from = p.cell;
  let tentative = p.cell + roll;
  if (tentative > BOARD_SIZE) tentative = BOARD_SIZE; // sederhana: over tidak lewat

  p.cell = tentative;
  el("badgePos").textContent = `Posisi: ${p.cell}`;

  // apply snake/ladder
  let kind = "";
  let final = p.cell;

  const move = getBoardCellTarget(p.cell);
  if (move.target !== p.cell) {
    kind = move.kind;
    final = move.target;
    p.cell = final;
  }

  renderTokens();

  let msg = `${p.name} melempar ${roll}: ${from} → ${tentative}`;
  if (kind === "ladder") msg += `, naik tangga ke ${final}`;
  if (kind === "snake") msg += `, jatuh ular ke ${final}`;

  logLine(msg);

  // Truth/Dare
  const card = truthDareByCell.get(p.cell);
  if (card) {
    enableReveal(true);
    el("btnNext").disabled = true;
    el("cardType").textContent = card.type === "truth" ? "TRUTH" : "DARE";
    el("cardText").textContent = card.prompt;
    el("cardFrom").textContent = `Dipicu oleh kotak: ${p.cell}`;
    setStatus("Kotak Truth/Dare! Tekan Reveal/Konfirmasi");
  } else {
    el("btnNext").disabled = false;
    setStatus("Tidak ada kartu. Tekan Lanjut");
  }

  // Win condition
  if (p.cell >= BOARD_SIZE) {
    logLine(`🏁 ${p.name} menang!`);
    setStatus(`MENANG! ${p.name}`);
    el("btnRoll").disabled = true;
    el("btnNext").disabled = true;
    enableReveal(false);
  }
}

function revealCard() {
  if (!gameStarted) return;
  const p = players[currentPlayerIndex];
  const card = truthDareByCell.get(p.cell);
  if (!card) return;

  const type = card.type === "truth" ? "Truth" : "Dare";
  logLine(`🎴 ${type} untuk ${p.name} (kotak ${p.cell}): ${card.prompt}`);

  // After reveal, allow next
  el("btnNext").disabled = false;
  enableReveal(false);
  setStatus("Kartu sudah dikonfirmasi. Tekan Lanjut");
}

// === Wiring ===
window.addEventListener("DOMContentLoaded", () => {
  renderPlayersUI();
  resetGameUI();

  el("playerCount").addEventListener("change", () => {
    renderPlayersUI();
  });

  el("btnStart").addEventListener("click", () => startGame());
  el("btnReset").addEventListener("click", () => {
    // reset UI only
    resetGameUI();
  });

  el("btnRoll").addEventListener("click", () => {
    el("btnRoll").disabled = true;
    // Small timeout to feel responsive
    setTimeout(() => {
      doRoll();
      el("btnRoll").disabled = false;
    }, 120);
  });

  el("btnReveal").addEventListener("click", () => {
    revealCard();
  });

  el("btnNext").addEventListener("click", () => {
    nextPlayer();
  });
});
