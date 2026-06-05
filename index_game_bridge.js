/* index_game_bridge.js - simpan state pemain ke localStorage lalu pindah ke game.html */

(function () {
  function readPlayersFromUI() {
    const playerCountEl = document.getElementById("playerCount");
    const startingCellEl = document.getElementById("startingCell");
    const playersAreaEl = document.getElementById("playersArea");

    const count = parseInt(playerCountEl?.value || "0", 10);
    const startCell = parseInt(startingCellEl?.value || "1", 10);

    const rows = Array.from(
      playersAreaEl?.querySelectorAll(".playerRow") || [],
    );

    const players = rows.slice(0, count).map((row, i) => {
      const nameInput = row.querySelector("input");
      const name = (nameInput?.value || "").trim() || `Pemain ${i + 1}`;
      return { name };
    });

    return { players, startCell };
  }

  function wire() {
    const btnStart = document.getElementById("btnStart");
    if (btnStart) {
      btnStart.addEventListener("click", () => {
        const state = readPlayersFromUI();
        localStorage.setItem("snl_state_v1", JSON.stringify(state));
        window.location.href = "game.html";
      });
    }

    const btnReset = document.getElementById("btnReset");
    if (btnReset) {
      btnReset.addEventListener("click", () => {
        // reset sederhana: balik ke index
        localStorage.removeItem("snl_state_v1");
        window.location.href = "index.html";
      });
    }
  }

  window.addEventListener("DOMContentLoaded", wire);
})();
