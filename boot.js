/* boot.js - kumpulkan data dari index dan inisialisasi game di game.html */

// Ambil pemain dari index
function readPlayersFromQuery() {
  // expected: players JSON in localStorage
  const raw = localStorage.getItem("snl_players_v1");
  if (!raw) return [];
  try {
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function startGameInGameTab() {
  // tidak digunakan
}

// Initialize game.html will be done inside script_game.js
