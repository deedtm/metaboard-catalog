// metaboard-catalog/games/connect-four/src/game.ts
var AXES = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1]
];
var ACCENT = "#3b82c4";
var P0_COLOR = "#df5f43";
var P1_COLOR = "#e8a825";
function findFourLine(board, rows, cols, row, col, seat) {
  for (const [dr, dc] of AXES) {
    const line = [[row, col]];
    for (const dir of [-1, 1]) {
      for (let step = 1; step < 4; step += 1) {
        const nr = row + dr * dir * step;
        const nc = col + dc * dir * step;
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) break;
        if (board[nr * cols + nc] !== seat) break;
        line.push([nr, nc]);
      }
    }
    if (line.length >= 4) return line;
  }
  return [];
}
function getDropRow(board, rows, cols, col) {
  for (let r = rows - 1; r >= 0; r -= 1) {
    if (board[r * cols + col] === null) return r;
  }
  return -1;
}
function hasImmediateWinThreat(board, rows, cols, seat) {
  for (let c = 0; c < cols; c += 1) {
    const r = getDropRow(board, rows, cols, c);
    if (r === -1) continue;
    const probe = [...board];
    probe[r * cols + c] = seat;
    if (findFourLine(probe, rows, cols, r, c, seat).length >= 4) return true;
  }
  return false;
}
function countDiscs(board) {
  let c0 = 0;
  let c1 = 0;
  for (const cell of board) {
    if (cell === 0) c0 += 1;
    else if (cell === 1) c1 += 1;
  }
  return [c0, c1];
}
var connectFourModule = {
  id: "connect-four",
  name: { ru: "\u0427\u0435\u0442\u044B\u0440\u0435 \u0432 \u0440\u044F\u0434", en: "Connect Four" },
  description: {
    ru: "\u0411\u0440\u043E\u0441\u0430\u0439 \u0444\u0438\u0448\u043A\u0438 \u0432 \u0441\u0442\u043E\u043B\u0431\u0446\u044B \u0438 \u0441\u043E\u0431\u0435\u0440\u0438 4 \u043F\u043E\u0434\u0440\u044F\u0434 \u043F\u043E \u043F\u0440\u044F\u043C\u043E\u0439 \u0438\u043B\u0438 \u0434\u0438\u0430\u0433\u043E\u043D\u0430\u043B\u0438.",
    en: "Drop discs into columns and connect 4 in a row, column, or diagonal."
  },
  rules: [
    {
      ru: "\u041A\u043B\u0438\u043A \u043F\u043E \u043B\u044E\u0431\u043E\u0439 \u043A\u043B\u0435\u0442\u043A\u0435 \u0441\u0442\u043E\u043B\u0431\u0446\u0430 \u0441\u0431\u0440\u0430\u0441\u044B\u0432\u0430\u0435\u0442 \u0444\u0438\u0448\u043A\u0443 \u043D\u0430 \u0441\u0430\u043C\u0443\u044E \u043D\u0438\u0436\u043D\u044E\u044E \u0441\u0432\u043E\u0431\u043E\u0434\u043D\u0443\u044E \u043F\u043E\u0437\u0438\u0446\u0438\u044E.",
      en: "Click any cell in a column to drop a disc to the lowest empty slot."
    },
    {
      ru: "\u041F\u043E\u0431\u0435\u0436\u0434\u0430\u0435\u0442 \u0438\u0433\u0440\u043E\u043A, \u043F\u0435\u0440\u0432\u044B\u043C \u0441\u043E\u0431\u0440\u0430\u0432\u0448\u0438\u0439 4 \u0441\u0432\u043E\u0438\u0445 \u0444\u0438\u0448\u043A\u0438 \u043F\u043E\u0434\u0440\u044F\u0434 \u043F\u043E \u0433\u043E\u0440\u0438\u0437\u043E\u043D\u0442\u0430\u043B\u0438, \u0432\u0435\u0440\u0442\u0438\u043A\u0430\u043B\u0438 \u0438\u043B\u0438 \u0434\u0438\u0430\u0433\u043E\u043D\u0430\u043B\u0438.",
      en: "First player to connect 4 discs horizontally, vertically, or diagonally wins."
    }
  ],
  icon: "connect-four",
  accentColor: ACCENT,
  minPlayers: 2,
  maxPlayers: 2,
  estimatedRounds: 10,
  surfaceRequirement: {
    kind: "grid",
    minRows: 6,
    maxRows: 10,
    minCols: 7,
    maxCols: 10,
    preferredRows: 8,
    preferredCols: 8,
    gridStyle: "plain"
  },
  settingsSchema: [],
  switchCue: {
    sound: {
      id: "c4-switch",
      tones: [
        { freq: 392, endFreq: 523, durationMs: 85, wave: "triangle", gain: 0.08, filterHz: 1500 },
        { freq: 587, delayMs: 70, durationMs: 95, wave: "sine", gain: 0.06, filterHz: 1800 }
      ]
    },
    haptic: { pattern: [16], reason: "switch" }
  },
  createInitialState(ctx) {
    const rows = ctx.baseSurface.rows ?? 8;
    const cols = ctx.baseSurface.cols ?? 8;
    return {
      rows,
      cols,
      turnSeat: 0,
      turnsInRound: 0,
      board: Array(rows * cols).fill(null),
      cellSeq: Array(rows * cols).fill(0),
      lastMove: null,
      winningCells: [],
      winnerSeat: null,
      finished: false,
      seq: ctx.actionSeq
    };
  },
  projectState(state) {
    return {
      rows: state.rows,
      cols: state.cols,
      turnSeat: state.turnSeat,
      turnsInRound: state.turnsInRound,
      board: [...state.board],
      cellSeq: [...state.cellSeq],
      counts: countDiscs(state.board),
      lastMove: state.lastMove ? { ...state.lastMove } : null,
      winningCells: state.winningCells.map(([r, c]) => [r, c]),
      winnerSeat: state.winnerSeat,
      finished: state.finished,
      seq: state.seq
    };
  },
  getExpectedSeat(state) {
    return state.turnSeat;
  },
  getSummaryBadge(pub) {
    return {
      ru: `${pub.counts[0]}:${pub.counts[1]}`,
      en: `${pub.counts[0]}:${pub.counts[1]}`
    };
  },
  getBoardItems(pub) {
    const winSet = new Set(pub.winningCells.map(([r, c]) => `${r},${c}`));
    const items = [];
    for (let r = 0; r < pub.rows; r += 1) {
      for (let c = 0; c < pub.cols; c += 1) {
        const idx = r * pub.cols + c;
        const owner = pub.board[idx];
        if (owner === null) continue;
        const isWin = winSet.has(`${r},${c}`);
        const isLast = pub.lastMove?.row === r && pub.lastMove?.col === c;
        items.push({
          row: r,
          col: c,
          gameId: "connect-four",
          accentColor: owner === 0 ? P0_COLOR : P1_COLOR,
          kind: "disc",
          ownerSeat: owner,
          lastTouchedSeq: pub.cellSeq[idx] || pub.seq || 1,
          phantomSlot: "topLeft",
          tooltip: {
            ru: owner === 0 ? "\u0427\u0435\u0442\u044B\u0440\u0435 \u0432 \u0440\u044F\u0434: \u04181" : "\u0427\u0435\u0442\u044B\u0440\u0435 \u0432 \u0440\u044F\u0434: \u04182",
            en: owner === 0 ? "Connect Four: P1" : "Connect Four: P2"
          },
          ...isWin ? { variant: "win" } : isLast ? { variant: "last" } : {}
        });
      }
    }
    return items;
  },
  getTurnEntryCues(state, activeSeat, context) {
    if (state.finished || activeSeat !== state.turnSeat) return [];
    const opp = (state.turnSeat + 1) % 2;
    const threatened = hasImmediateWinThreat(state.board, state.rows, state.cols, opp);
    if (!threatened) return [];
    const prevThreat = context?.prevState ? hasImmediateWinThreat(
      context.prevState.board,
      context.prevState.rows,
      context.prevState.cols,
      (context.prevState.turnSeat + 1) % 2
    ) : false;
    if (!(context?.fromSwitch ?? true) && prevThreat) return [];
    return [
      {
        gameId: "connect-four",
        type: "threat",
        banner: {
          text: { ru: "\u0423\u0413\u0420\u041E\u0417\u0410 4 \u0412 \u0420\u042F\u0414!", en: "4-IN-A-ROW THREAT!" },
          color: opp === 0 ? P0_COLOR : P1_COLOR,
          style: "splash",
          tiltDeg: -5,
          durationMs: 820
        },
        sound: {
          id: "c4-threat",
          tones: [
            { freq: 520, endFreq: 440, durationMs: 95, wave: "triangle", gain: 0.1, filterHz: 1400 },
            { freq: 620, delayMs: 85, durationMs: 110, wave: "sawtooth", gain: 0.06, filterHz: 1200 }
          ]
        },
        haptic: { pattern: [24, 24], reason: "threat" }
      }
    ];
  },
  applyAction(state, seat, action, ctx) {
    if (state.finished) return { ok: false, error: "GAME_FINISHED" };
    if (seat !== state.turnSeat) return { ok: false, error: "NOT_YOUR_TURN" };
    if (!action || typeof action !== "object") {
      return { ok: false, error: "INVALID_ACTION" };
    }
    const act = action;
    if (act.type !== "drop") return { ok: false, error: "INVALID_ACTION" };
    const col = Number(act.col);
    if (!Number.isInteger(col) || col < 0 || col >= state.cols) {
      return { ok: false, error: "OUT_OF_BOUNDS" };
    }
    const dropRow = getDropRow(state.board, state.rows, state.cols, col);
    if (dropRow === -1) {
      return { ok: false, error: "COLUMN_FULL" };
    }
    const nextBoard = [...state.board];
    const nextCellSeq = [...state.cellSeq];
    nextBoard[dropRow * state.cols + col] = seat;
    nextCellSeq[dropRow * state.cols + col] = ctx.actionSeq;
    const winningCells = findFourLine(nextBoard, state.rows, state.cols, dropRow, col, seat);
    const won = winningCells.length >= 4;
    const full = !won && nextBoard.every((cell) => cell !== null);
    const roundCompleted = won || full || state.turnsInRound === 1;
    const nextTurnsInRound = roundCompleted ? 0 : 1;
    const nextState = {
      ...state,
      board: nextBoard,
      cellSeq: nextCellSeq,
      turnSeat: won || full ? state.turnSeat : (seat + 1) % 2,
      turnsInRound: nextTurnsInRound,
      lastMove: { row: dropRow, col },
      winningCells,
      winnerSeat: won ? seat : null,
      finished: won || full,
      seq: ctx.actionSeq
    };
    const dropPitch = Math.round(180 + (state.rows - 1 - dropRow) * 26);
    const cues = won ? [
      {
        gameId: "connect-four",
        type: "win",
        banner: {
          text: { ru: "4 \u0412 \u0420\u042F\u0414!", en: "4 IN A ROW!" },
          color: seat === 0 ? P0_COLOR : P1_COLOR,
          style: "splash",
          tiltDeg: -4,
          shake: true,
          durationMs: 950
        },
        sound: {
          id: "c4-win",
          tones: [
            { freq: 523, durationMs: 90, wave: "triangle", gain: 0.13, filterHz: 2200 },
            { freq: 659, delayMs: 80, durationMs: 100, wave: "triangle", gain: 0.13, filterHz: 2300 },
            { freq: 784, delayMs: 160, durationMs: 190, wave: "sine", gain: 0.14, filterHz: 2600 }
          ]
        },
        haptic: { pattern: [28, 30, 50], reason: "impact" }
      }
    ] : full ? [
      {
        gameId: "connect-four",
        type: "draw",
        sound: {
          id: "c4-draw",
          tones: [
            { freq: 360, endFreq: 280, durationMs: 160, wave: "triangle", gain: 0.09, filterHz: 1100 }
          ]
        },
        haptic: { pattern: [20], reason: "impact" }
      }
    ] : [
      {
        gameId: "connect-four",
        type: "drop",
        sound: {
          id: "c4-drop",
          tones: [
            { freq: dropPitch + 120, endFreq: dropPitch, durationMs: 80, wave: "sine", gain: 0.12, filterHz: 950 },
            { freq: dropPitch - 40, delayMs: 65, durationMs: 55, wave: "triangle", gain: 0.07, filterHz: 700 }
          ]
        },
        haptic: { pattern: [12], reason: "impact" }
      }
    ];
    return {
      ok: true,
      state: nextState,
      roundCompleted,
      ...won ? {
        outcome: {
          winnerSeat: seat,
          reason: "FOUR_IN_A_ROW",
          reasonText: { ru: "\u0427\u0435\u0442\u044B\u0440\u0435 \u0432 \u0440\u044F\u0434!", en: "Four in a row!" }
        }
      } : full ? {
        outcome: {
          winnerSeat: null,
          reason: "DRAW",
          reasonText: { ru: "\u041D\u0438\u0447\u044C\u044F \u2014 \u043F\u043E\u043B\u0435 \u0437\u0430\u043F\u043E\u043B\u043D\u0435\u043D\u043E", en: "Draw \u2014 board is full" }
        }
      } : {},
      events: [{ gameId: "connect-four", type: "drop", seat, row: dropRow, col }],
      cues
    };
  }
};

// metaboard-catalog/games/connect-four/src/ui.ts
var CONNECT_FOUR_ICON_SVG = '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="mbc4bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#4e9ad8"/><stop offset="100%" stop-color="#29649c"/></linearGradient></defs><rect x="3" y="3" width="34" height="34" rx="10" fill="url(#mbc4bg)"/><rect x="6" y="7" width="28" height="26" rx="6" fill="#1e4b77" fill-opacity="0.45"/><circle cx="12.5" cy="13.5" r="4.1" fill="#df5f43" stroke="#fff" stroke-opacity="0.65" stroke-width="1"/><circle cx="11.2" cy="12.1" r="1.2" fill="#fff" fill-opacity="0.45"/><circle cx="20" cy="13.5" r="3.9" fill="#0d233a" fill-opacity="0.5"/><circle cx="27.5" cy="13.5" r="4.1" fill="#e8a825" stroke="#fff" stroke-opacity="0.65" stroke-width="1"/><circle cx="26.2" cy="12.1" r="1.2" fill="#fff" fill-opacity="0.5"/><circle cx="12.5" cy="20" r="3.9" fill="#0d233a" fill-opacity="0.5"/><circle cx="20" cy="20" r="4.1" fill="#df5f43" stroke="#fff" stroke-opacity="0.65" stroke-width="1"/><circle cx="18.7" cy="18.6" r="1.2" fill="#fff" fill-opacity="0.45"/><circle cx="27.5" cy="20" r="3.9" fill="#0d233a" fill-opacity="0.5"/><circle cx="12.5" cy="26.5" r="4.1" fill="#e8a825" stroke="#fff" stroke-opacity="0.65" stroke-width="1"/><circle cx="20" cy="26.5" r="4.1" fill="#e8a825" stroke="#fff" stroke-opacity="0.65" stroke-width="1"/><circle cx="27.5" cy="26.5" r="4.1" fill="#df5f43" stroke="#fff" stroke-opacity="0.9" stroke-width="1.2"/><circle cx="26.2" cy="25.1" r="1.2" fill="#fff" fill-opacity="0.55"/></svg>';
var CONNECT_FOUR_STYLES = `
@keyframes mb-c4-drop {
  0% { transform: translateY(-220%) scale(0.92); opacity: 0.55; }
  72% { transform: translateY(8%) scale(1.04); opacity: 1; }
  88% { transform: translateY(-4%) scale(0.98); }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
@keyframes mb-c4-win-pulse {
  0%, 100% { box-shadow: inset 0 -4px 0 rgba(0, 0, 0, 0.2), 0 0 0 3px #f6c453, 0 0 14px rgba(246, 196, 83, 0.72); }
  50% { box-shadow: inset 0 -4px 0 rgba(0, 0, 0, 0.2), 0 0 0 4px #ffe08a, 0 0 22px rgba(246, 196, 83, 0.95); }
}
.mb-c4-slot {
  position: relative;
}
.mb-c4-slot::after {
  content: '';
  position: absolute;
  inset: 14%;
  border-radius: 999px;
  border: 1.5px solid rgba(59, 130, 196, 0.3);
  background: rgba(30, 75, 119, 0.08);
  pointer-events: none;
  z-index: 0;
}
[data-theme='dark'] .mb-c4-slot::after {
  border-color: rgba(148, 198, 245, 0.36);
  background: rgba(10, 22, 40, 0.32);
}
.mb-c4-slot.mb-c4-landing::after {
  border: 2.5px dashed #df5f43;
  background: rgba(223, 95, 67, 0.14);
  z-index: 6;
}
.mb-c4-slot.mb-c4-landing.is-p1::after {
  border-color: #e8a825;
  background: rgba(232, 168, 37, 0.16);
}
.mb-c4-disc {
  width: 78%;
  height: 78%;
  border-radius: 999px;
  display: block;
  position: relative;
  z-index: 3;
  box-shadow:
    inset 0 -4px 0 rgba(0, 0, 0, 0.24),
    inset 0 3px 5px rgba(255, 255, 255, 0.34),
    0 2px 5px rgba(0, 0, 0, 0.22);
  border: 2px solid rgba(255, 255, 255, 0.85);
}
.mb-c4-disc::before {
  content: '';
  position: absolute;
  inset: 18%;
  border-radius: 999px;
  border: 1.5px solid rgba(255, 255, 255, 0.32);
}
.mb-c4-disc.is-p0 {
  background: radial-gradient(circle at 34% 30%, #f28a72 0%, #df5f43 58%, #b63d24 100%);
}
.mb-c4-disc.is-p1 {
  background: radial-gradient(circle at 34% 30%, #ffd56b 0%, #e8a825 58%, #b57b0d 100%);
  border-color: rgba(255, 250, 232, 0.92);
}
.mb-c4-disc.is-drop {
  animation: mb-c4-drop 290ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.mb-c4-disc.is-last {
  outline: 2.5px solid #ffffff;
  outline-offset: -6px;
}
.mb-c4-disc.is-win {
  animation: mb-c4-win-pulse 1.1s ease-in-out infinite;
  z-index: 5;
}
.mb-c4-disc.is-ghost {
  width: 44%;
  height: 44%;
  border-width: 1.5px;
  box-shadow: none;
  animation: none;
}
.mb-c4-disc.is-ghost::before {
  display: none;
}
.mb-c4-hud {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--surface-alt, rgba(0, 0, 0, 0.05));
  border: 1.5px solid var(--line, rgba(0, 0, 0, 0.12));
  font-size: 0.82rem;
  font-weight: 800;
  color: var(--ink, #1f2436);
}
.mb-c4-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 7px;
  border-radius: 999px;
}
.mb-c4-pill.is-turn.is-p0 {
  background: color-mix(in srgb, #df5f43 16%, var(--surface, #fff));
  box-shadow: inset 0 0 0 1.8px rgba(223, 95, 67, 0.72);
}
.mb-c4-pill.is-turn.is-p1 {
  background: color-mix(in srgb, #e8a825 18%, var(--surface, #fff));
  box-shadow: inset 0 0 0 1.8px rgba(232, 168, 37, 0.78);
}
.mb-c4-dot {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  display: inline-block;
  border: 1.5px solid rgba(255, 255, 255, 0.88);
  box-shadow: inset 0 -2px 0 rgba(0, 0, 0, 0.2);
}
.mb-c4-dot.is-p0 { background: #df5f43; }
.mb-c4-dot.is-p1 { background: #e8a825; }
@media (prefers-reduced-motion: reduce) {
  .mb-c4-disc.is-drop, .mb-c4-disc.is-win { animation: none; }
}
`;
var lastTrackedSeq = -1;
var animatedKey = null;
function syncDropAnim(pub) {
  if (pub.seq === lastTrackedSeq) return;
  animatedKey = lastTrackedSeq >= 0 && pub.lastMove ? `${pub.lastMove.row},${pub.lastMove.col}` : null;
  lastTrackedSeq = pub.seq;
  if (animatedKey) {
    const snap = lastTrackedSeq;
    queueMicrotask(() => {
      if (lastTrackedSeq === snap) animatedKey = null;
    });
  }
}
var connectFourUiPlugin = {
  id: "connect-four",
  renderIcon(size = 24) {
    const wrap = document.createElement("span");
    wrap.className = "mb-game-emblem";
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.innerHTML = CONNECT_FOUR_ICON_SVG.replace(
      "<svg ",
      `<svg width="${size}" height="${size}" aria-hidden="true" `
    );
    return wrap;
  },
  // Inner SVG primitives only (embedded inside backdrop.ts <g>)
  // Diagonal 4-in-a-row line — unmistakably distinct from Reversi
  watermarkSvg: '<line x1="4" y1="20" x2="20" y2="4" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2"/><circle cx="5.5" cy="18.5" r="2.2" stroke="none"/><circle cx="9.8" cy="14.2" r="2.2" stroke="none"/><circle cx="14.2" cy="9.8" r="2.2" stroke="none"/><circle cx="18.5" cy="5.5" r="2.2" fill="none" stroke="currentColor" stroke-width="1.7"/>',
  resetUiState() {
    lastTrackedSeq = -1;
    animatedKey = null;
  },
  getTurnDotStyle(seat) {
    return seat === 0 ? { bg: "#df5f43", border: "#8f2e18" } : { bg: "#e8a825", border: "#8f6106" };
  },
  renderHud(ctx) {
    const pub = ctx.slot.publicState;
    const hud = document.createElement("div");
    hud.className = "mb-c4-hud";
    hud.dataset.showsTurn = "true";
    for (let seat = 0; seat < 2; seat += 1) {
      const pill = document.createElement("span");
      pill.className = `mb-c4-pill is-p${seat} ${!pub.finished && pub.turnSeat === seat ? "is-turn" : ""}`;
      const dot = document.createElement("span");
      dot.className = `mb-c4-dot is-p${seat}`;
      const txt = document.createElement("span");
      const name = ctx.players?.[seat]?.nickname || (ctx.lang === "ru" ? `\u0418${seat + 1}` : `P${seat + 1}`);
      txt.textContent = `${name} ${pub.counts[seat]}`;
      pill.append(dot, txt);
      hud.appendChild(pill);
    }
    return hud;
  },
  renderBoardItem(item, isActive, isGhost, ctx) {
    const disc = document.createElement("span");
    const classes = ["mb-c4-disc", item.ownerSeat === 1 ? "is-p1" : "is-p0"];
    if (isGhost) {
      classes.push("is-ghost");
    } else if (isActive && ctx) {
      const pub = ctx.slot.publicState;
      syncDropAnim(pub);
      if (item.variant === "win") classes.push("is-win");
      else if (item.variant === "last") classes.push("is-last");
      if (animatedKey === `${item.row},${item.col}`) classes.push("is-drop");
    }
    disc.className = classes.join(" ");
    return disc;
  },
  decorateActiveCell(cellEl, row, col, ctx) {
    const pub = ctx.slot.publicState;
    syncDropAnim(pub);
    cellEl.classList.add("mb-c4-slot");
    if (ctx.isMyTurn && !pub.finished && pub.board[row * pub.cols + col] === null) {
      const belowFilled = row === pub.rows - 1 || pub.board[(row + 1) * pub.cols + col] !== null;
      if (belowFilled) {
        cellEl.classList.add("mb-c4-landing", pub.turnSeat === 1 ? "is-p1" : "is-p0");
      }
    }
  },
  onBoardCellClick(_row, col, ctx) {
    if (!ctx.isMyTurn) return;
    const pub = ctx.slot.publicState;
    if (pub.finished) return;
    if (pub.board[col] !== null) return;
    ctx.sendAction({ type: "drop", col });
  },
  getStatusHint(ctx) {
    if (!ctx.isMyTurn) return null;
    return ctx.lang === "ru" ? "\u041D\u0430\u0436\u043C\u0438 \u043D\u0430 \u043B\u044E\u0431\u043E\u0439 \u0441\u0442\u043E\u043B\u0431\u0435\u0446" : "Tap any column";
  }
};

// metaboard-catalog/games/connect-four/src/index.ts
var index_default = {
  module: connectFourModule,
  ui: connectFourUiPlugin,
  styles: CONNECT_FOUR_STYLES,
  interactions: []
};
export {
  connectFourModule,
  connectFourUiPlugin,
  index_default as default
};
