// metaboard-catalog/games/connect-four/src/game.ts
var AXES = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1]
];
function hasFourInRow(board, rows, cols, row, col, seat) {
  for (const [dr, dc] of AXES) {
    let count = 1;
    for (const dir of [-1, 1]) {
      for (let step = 1; step < 4; step += 1) {
        const nr = row + dr * dir * step;
        const nc = col + dc * dir * step;
        if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) break;
        if (board[nr * cols + nc] !== seat) break;
        count += 1;
      }
    }
    if (count >= 4) return true;
  }
  return false;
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
  accentColor: "#e07a5f",
  minPlayers: 2,
  maxPlayers: 2,
  estimatedRounds: 14,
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
  createInitialState(ctx) {
    const rows = ctx.baseSurface.rows ?? 8;
    const cols = ctx.baseSurface.cols ?? 8;
    return {
      rows,
      cols,
      turnSeat: 0,
      board: Array(rows * cols).fill(null),
      lastMove: null,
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
      board: [...state.board],
      lastMove: state.lastMove ? { ...state.lastMove } : null,
      winnerSeat: state.winnerSeat,
      finished: state.finished
    };
  },
  getExpectedSeat(state) {
    return state.turnSeat;
  },
  getBoardItems(pub) {
    const items = [];
    for (let r = 0; r < pub.rows; r += 1) {
      for (let c = 0; c < pub.cols; c += 1) {
        const owner = pub.board[r * pub.cols + c];
        if (owner === null) continue;
        const isLast = pub.lastMove?.row === r && pub.lastMove?.col === c;
        items.push({
          row: r,
          col: c,
          gameId: "connect-four",
          accentColor: owner === 0 ? "#df5f43" : "#269486",
          kind: "disc",
          ownerSeat: owner,
          lastTouchedSeq: isLast ? 2 : 1,
          phantomSlot: "topLeft",
          ...isLast ? { variant: "last" } : {}
        });
      }
    }
    return items;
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
    let dropRow = -1;
    for (let r = state.rows - 1; r >= 0; r -= 1) {
      if (state.board[r * state.cols + col] === null) {
        dropRow = r;
        break;
      }
    }
    if (dropRow === -1) {
      return { ok: false, error: "COLUMN_FULL" };
    }
    const nextBoard = [...state.board];
    nextBoard[dropRow * state.cols + col] = seat;
    const won = hasFourInRow(nextBoard, state.rows, state.cols, dropRow, col, seat);
    const full = !won && nextBoard.every((cell) => cell !== null);
    const nextState = {
      ...state,
      board: nextBoard,
      turnSeat: won || full ? state.turnSeat : (seat + 1) % 2,
      lastMove: { row: dropRow, col },
      winnerSeat: won ? seat : null,
      finished: won || full,
      seq: ctx.actionSeq
    };
    return {
      ok: true,
      state: nextState,
      roundCompleted: true,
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
      cues: won ? [
        {
          gameId: "connect-four",
          type: "win",
          banner: {
            text: { ru: "4 \u0412 \u0420\u042F\u0414!", en: "4 IN A ROW!" },
            color: seat === 0 ? "#df5f43" : "#269486",
            style: "splash",
            shake: true,
            durationMs: 900
          },
          haptic: { pattern: [25, 30, 50], reason: "impact" }
        }
      ] : []
    };
  }
};

// metaboard-catalog/games/connect-four/src/ui.ts
var CONNECT_FOUR_ICON_SVG = '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="34" height="34" rx="9" fill="#3b97d3"/><circle cx="13" cy="14" r="4.2" fill="#fff"/><circle cx="27" cy="14" r="4.2" fill="#df5f43"/><circle cx="13" cy="26" r="4.2" fill="#df5f43"/><circle cx="27" cy="26" r="4.2" fill="#f6c453"/></svg>';
var CONNECT_FOUR_STYLES = `
.c4-disc {
  width: 72%;
  height: 72%;
  border-radius: 999px;
  display: block;
  box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.22), 0 2px 4px rgba(0, 0, 0, 0.16);
  border: 2.5px solid rgba(255, 255, 255, 0.85);
}
.c4-disc.is-p0 { background: var(--p0, #df5f43); }
.c4-disc.is-p1 { background: var(--p1, #269486); }
.c4-disc.is-ghost {
  width: 44%;
  height: 44%;
  border-width: 1.5px;
  box-shadow: none;
}
.c4-disc.is-last {
  outline: 3px solid #f6c453;
  outline-offset: -5px;
}
`;
var connectFourUiPlugin = {
  id: "connect-four",
  renderIcon(size = 24) {
    const wrap = document.createElement("span");
    wrap.className = "mb-game-emblem";
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.innerHTML = CONNECT_FOUR_ICON_SVG.replace(
      "<svg ",
      `<svg width="${size}" height="${size}" `
    );
    return wrap;
  },
  watermarkSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="9" cy="9" r="2"/><circle cx="15" cy="9" r="2"/><circle cx="9" cy="15" r="2"/><circle cx="15" cy="15" r="2"/></svg>',
  renderBoardItem(item, _isActive, isGhost) {
    const disc = document.createElement("span");
    disc.className = `c4-disc is-p${item.ownerSeat === 1 ? 1 : 0}${isGhost ? " is-ghost" : ""}${item.variant === "last" && !isGhost ? " is-last" : ""}`;
    return disc;
  },
  onBoardCellClick(_row, col, ctx) {
    if (!ctx.isMyTurn) return;
    ctx.sendAction({ type: "drop", col });
  },
  getStatusHint(ctx) {
    if (!ctx.isMyTurn) return null;
    return ctx.lang === "ru" ? "\u041D\u0430\u0436\u043C\u0438 \u043D\u0430 \u0441\u0442\u043E\u043B\u0431\u0435\u0446" : "Tap any column";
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
