/* script_game.js - game layar papan (dipisah dari index) */

const BOARD_SIZE = 60;
const GRID_COLS = 10;

const ADULT_CARDS = [
  {
    cell: 4,
    type: "truth",
    prompt:
      "Apa fantasi rahasia tentang kita yang paling sering muncul di pikiranmu, tapi kamu belum sempat atau belum berani mengungkapkannya kepadaku?.",
  },
  {
    cell: 9,
    type: "dare",
    prompt:
      "ikuti gerakan lawan melalui layar. Apa pun yang lawan lakukan di depan kameranya ",
  },
  {
    cell: 14,
    type: "truth",
    prompt:
      "Di bagian tubuh mana kamu paling suka aku sentuh atau kecup, yang seketika bisa membuatmu merasa sangat rileks sekaligus bergairah?",
  },
  {
    cell: 19,
    type: "dare",
    prompt:
      "Ganti pakaianmu sekarang juga dengan pakaian yang paling seksi atau yang paling aku sukai dari koleksimu",
  },
  {
    cell: 23,
    type: "truth",
    prompt:
      "Ingat-ingat sesi intim kita yang paling berkesan selama ini. Menurutmu, momen yang mana itu, dan apa yang membuatnya begitu spesial dibanding yang lain?",
  },
  {
    cell: 27,
    type: "dare",
    prompt: "pose selama 15 detik sesuai perintah lawan",
  },
  {
    cell: 32,
    type: "truth",
    prompt:
      "Apa hal atau gerakan spontan yang pernah aku lakukan di atas kasur yang diam-diam membuatmu sangat terangsang?",
  },
  {
    cell: 36,
    type: "dare",
    prompt:
      "bebas pilih buka atas atau bawah dan pertahankan selama permainan belum selesai",
  },
  {
    cell: 41,
    type: "truth",
    prompt:
      "jika malam ini kita punya waktu tanpa batas, bagian mana dari tubuhku yang ingin kamu eksplorasi lebih lama dan lebih dalam dari biasanya?",
  },
  {
    cell: 46,
    type: "dare",
    prompt: "lakukan push up untuk perempuan 2x untuk pria 5x",
  },
  {
    cell: 51,
    type: "truth",
    prompt:
      "Apa satu hal baru (seperti roleplay, kostum, atau variasi posisi) yang sangat ingin kamu coba bersamaku dalam waktu dekat?",
  },
  {
    cell: 56,
    type: "dare",
    prompt: "upload foto pasangan di story semua medsos",
  },
];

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

const TOKEN_COLORS = [
  "#5bdbff",
  "#35e3a1",
  "#ff4d6d",
  "#ffd166",
  "#b98cff",
  "#7bdff2",
];

let truthDareByCell = new Map();
let players = [];
let currentPlayerIndex = 0;
let gameStarted = false;

const el = (id) => document.getElementById(id);

function makeTruthDareMap() {
  truthDareByCell = new Map();
  for (const c of ADULT_CARDS) truthDareByCell.set(c.cell, c);
}

function formatCellType(cell) {
  if (LADDERS[cell]) return "Tangga";
  if (SNAKES[cell]) return "Ular";
  if (truthDareByCell.has(cell)) return "Truth/Dare";
  return "";
}

function getBoardCellTarget(cell) {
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
  const s = el("status");
  if (s) s.textContent = text;
}

function cellNumberAtGrid(r, c) {
  const totalRows = Math.ceil(BOARD_SIZE / GRID_COLS);
  const rowFromBottom = totalRows - 1 - r;
  const start = rowFromBottom * GRID_COLS + 1;
  const end = Math.min((rowFromBottom + 1) * GRID_COLS, BOARD_SIZE);
  if (rowFromBottom % 2 === 0) {
    const num = start + c;
    return num <= BOARD_SIZE ? num : null;
  }
  const num = end - c;
  return num >= start && num <= BOARD_SIZE ? num : null;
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
      typeEl.className = "type";
      typeEl.textContent = formatCellType(cellNum) || " ";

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

  renderTokens();
}

function renderTokens() {
  document.querySelectorAll(".token").forEach((t) => t.remove());

  for (const p of players) {
    if (p.cell <= 0 || p.cell > BOARD_SIZE) continue;
    const cell = el("board").querySelector(`.cell[data-cell="${p.cell}"]`);
    if (!cell) continue;

    const token = document.createElement("div");
    token.className = "token";
    token.style.borderColor = p.color;
    token.style.boxShadow = `0 0 18px ${p.color}55`;
    token.style.color = p.color;
    token.textContent = `P${p.id + 1}`;
    cell.appendChild(token);
  }
}

function updateTurnUI() {
  el("turnPlayer").textContent = players[currentPlayerIndex]?.name || "-";
}

function enableReveal(enabled) {
  el("btnReveal").disabled = !enabled;
}

function resetGameUIToInitial() {
  enableReveal(false);
  el("badgeRoll").textContent = "Hasil dadu: -";
  el("badgePos").textContent = "Posisi: -";
  el("cardType").textContent = "-";
  el("cardText").textContent = "Belum ada kartu.";
  el("cardFrom").textContent = "Dipicu oleh kotak: -";
  el("log").innerHTML = "";
  el("btnNext").disabled = true;
  el("btnRoll").disabled = false;
  gameStarted = true;
}

function doRoll() {
  if (!gameStarted) return;

  const p = players[currentPlayerIndex];
  const roll = 1 + Math.floor(Math.random() * 6);

  el("badgeRoll").textContent = `Hasil dadu: ${roll}`;

  const from = p.cell;
  let tentative = p.cell + roll;
  if (tentative > BOARD_SIZE) tentative = BOARD_SIZE;
  p.cell = tentative;
  el("badgePos").textContent = `Posisi: ${p.cell}`;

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

  const card = truthDareByCell.get(p.cell);
  if (card) {
    enableReveal(true);
    el("btnNext").disabled = true;
    el("cardType").textContent = card.type === "truth" ? "TRUTH" : "DARE";
    el("cardText").textContent = card.prompt;
    el("cardFrom").textContent = `Dipicu oleh kotak: ${p.cell}`;
    setStatus("Kotak Truth/Dare! Tekan Reveal/Konfirmasi");
  } else {
    enableReveal(false);
    el("btnNext").disabled = false;
    setStatus("Tidak ada kartu. Tekan Lanjut");
  }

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

  enableReveal(false);
  el("btnNext").disabled = false;
  setStatus("Kartu dikonfirmasi. Tekan Lanjut");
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

function readStateFromLocalStorage() {
  const raw = localStorage.getItem("snl_state_v1");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function initFromIndex() {
  makeTruthDareMap();

  const state = readStateFromLocalStorage();
  const fallback = {
    players: [{ name: "Pemain 1" }, { name: "Pemain 2" }],
    startCell: 1,
  };

  const useState =
    state &&
    Array.isArray(state.players) &&
    state.players.length >= 2 &&
    typeof state.startCell === "number"
      ? state
      : fallback;

  if (!useState || useState === fallback) {
    setStatus("localStorage kosong/invalid → pakai default (2 pemain)");
    logLine("⚠️ localStorage kosong/invalid, pakai default");
  } else {
    setStatus("State OK, memuat game…");
  }

  players = useState.players.map((p, i) => ({
    id: i,
    name: p && p.name ? p.name : `Pemain ${i + 1}`,
    color: TOKEN_COLORS[i % TOKEN_COLORS.length],
    cell: useState.startCell,
  }));

  currentPlayerIndex = 0;
  renderBoard();
  updateTurnUI();
  resetGameUIToInitial();
  setStatus(`Game dimulai. Giliran: ${players[currentPlayerIndex].name}`);
  logLine(`Game dimulai. Giliran: ${players[currentPlayerIndex].name}`);
}

window.addEventListener("DOMContentLoaded", () => {
  // Debug kecil supaya jelas apakah JS benar-benar jalan
  try {
    const st = el("status");
    if (st) st.textContent = "JS loaded…";
  } catch {}

  initFromIndex();

  const btnRoll = el("btnRoll");
  const btnReveal = el("btnReveal");
  const btnNext = el("btnNext");
  const btnBack = el("btnBack");

  if (btnRoll) {
    btnRoll.addEventListener("click", () => {
      // Pastikan UI selalu bergerak
      btnRoll.disabled = true;
      setTimeout(() => {
        doRoll();
        btnRoll.disabled = false;
      }, 120);
    });
  }

  if (btnReveal) btnReveal.addEventListener("click", revealCard);
  if (btnNext) btnNext.addEventListener("click", nextPlayer);

  if (btnBack) {
    btnBack.addEventListener("click", () => {
      window.location.href = "index.html";
    });
  }
});
