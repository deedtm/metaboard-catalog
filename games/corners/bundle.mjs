// metaboard-catalog/games/corners/src/game.ts
function getCornerZones(rows, cols, size) {
  const h = size === "2x3" ? 2 : 3;
  const w = 3;
  const p0Start = [];
  const p1Start = [];
  for (let dr = 0; dr < h; dr += 1) {
    for (let dc = 0; dc < w; dc += 1) {
      p0Start.push({ row: rows - 1 - dr, col: cols - 1 - dc });
      p1Start.push({ row: dr, col: dc });
    }
  }
  return { p0Start, p1Start };
}
function getCornersLegalTargets(board, rows, cols, from, diagonalJumps) {
  const targets = /* @__PURE__ */ new Map();
  const dirs = diagonalJumps ? [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]] : [[-1, 0], [1, 0], [0, -1], [0, 1]];
  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nr = from.row + dr;
    const nc = from.col + dc;
    if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
    if (board[nr * cols + nc] === null) {
      targets.set(`${nr},${nc}`, 0);
    }
  }
  const queue = [
    { row: from.row, col: from.col, jumps: 0 }
  ];
  const visited = /* @__PURE__ */ new Set([`${from.row},${from.col}`]);
  while (queue.length > 0) {
    const cur = queue.shift();
    for (const [dr, dc] of dirs) {
      const mr = cur.row + dr;
      const mc = cur.col + dc;
      const jr = cur.row + dr * 2;
      const jc = cur.col + dc * 2;
      if (jr < 0 || jc < 0 || jr >= rows || jc >= cols) continue;
      if (board[mr * cols + mc] === null) continue;
      if (board[jr * cols + jc] !== null) continue;
      const key = `${jr},${jc}`;
      if (visited.has(key)) continue;
      visited.add(key);
      const nextJumps = cur.jumps + 1;
      targets.set(key, nextJumps);
      queue.push({ row: jr, col: jc, jumps: nextJumps });
    }
  }
  return targets;
}
function countInTarget(board, rows, cols, size) {
  const { p0Start, p1Start } = getCornerZones(rows, cols, size);
  let p0Home = 0;
  let p1Home = 0;
  for (const c of p1Start) {
    if (board[c.row * cols + c.col] === 0) p0Home += 1;
  }
  for (const c of p0Start) {
    if (board[c.row * cols + c.col] === 1) p1Home += 1;
  }
  return [p0Home, p1Home];
}
var cornersModule = {
  id: "corners",
  name: { ru: "\u0423\u0433\u043E\u043B\u043A\u0438", en: "Corners" },
  description: {
    ru: "\u041F\u0435\u0440\u0435\u0432\u0435\u0434\u0438 \u0432\u0441\u0435 \u0441\u0432\u043E\u0438 \u0444\u0438\u0448\u043A\u0438 \u0432 \u043F\u0440\u043E\u0442\u0438\u0432\u043E\u043F\u043E\u043B\u043E\u0436\u043D\u044B\u0439 \u0443\u0433\u043E\u043B \u0440\u0430\u043D\u044C\u0448\u0435 \u0441\u043E\u043F\u0435\u0440\u043D\u0438\u043A\u0430.",
    en: "Race all your pieces into the opposite corner before your opponent."
  },
  rules: [
    {
      ru: "\u0417\u0430 \u0445\u043E\u0434 \u043C\u043E\u0436\u043D\u043E \u0441\u0434\u0432\u0438\u043D\u0443\u0442\u044C \u0444\u0438\u0448\u043A\u0443 \u043D\u0430 \u0441\u043E\u0441\u0435\u0434\u043D\u044E\u044E \u043F\u0443\u0441\u0442\u0443\u044E \u043A\u043B\u0435\u0442\u043A\u0443 \u043F\u043E \u0432\u0435\u0440\u0442\u0438\u043A\u0430\u043B\u0438 \u0438\u043B\u0438 \u0433\u043E\u0440\u0438\u0437\u043E\u043D\u0442\u0430\u043B\u0438.",
      en: "Move one piece orthogonally to an adjacent empty cell."
    },
    {
      ru: "\u041B\u0438\u0431\u043E \u043F\u0435\u0440\u0435\u043F\u0440\u044B\u0433\u043D\u0443\u0442\u044C \u0447\u0435\u0440\u0435\u0437 \u043B\u044E\u0431\u0443\u044E \u0444\u0438\u0448\u043A\u0443 (\u0441\u0432\u043E\u044E \u0438\u043B\u0438 \u0447\u0443\u0436\u0443\u044E) \u0446\u0435\u043F\u043E\u0447\u043A\u043E\u0439 \u043F\u0440\u044B\u0436\u043A\u043E\u0432 \u0437\u0430 \u043E\u0434\u0438\u043D \u0445\u043E\u0434.",
      en: "Or chain jumps over any piece (yours or opponent\u2019s) in a single turn."
    }
  ],
  modeRules: {
    size: {
      "3x3": [
        { ru: "\u041F\u043E 9 \u0444\u0438\u0448\u0435\u043A \u0432 \u0443\u0433\u043B\u0443 (\u043A\u0432\u0430\u0434\u0440\u0430\u0442 3\xD73).", en: "9 pieces per player (3\xD73 corner)." }
      ],
      "2x3": [
        { ru: "\u0411\u044B\u0441\u0442\u0440\u0430\u044F \u043F\u0430\u0440\u0442\u0438\u044F: \u043F\u043E 6 \u0444\u0438\u0448\u0435\u043A \u0432 \u0443\u0433\u043B\u0443 (2\xD73).", en: "Fast game: 6 pieces per player (2\xD73 corner)." }
      ]
    },
    diagonalJumps: {
      true: [
        { ru: "\u0420\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u044B \u0434\u0438\u0430\u0433\u043E\u043D\u0430\u043B\u044C\u043D\u044B\u0435 \u043F\u0440\u044B\u0436\u043A\u0438 \u0447\u0435\u0440\u0435\u0437 \u0444\u0438\u0448\u043A\u0438.", en: "Diagonal jump chains are enabled." }
      ],
      false: [
        { ru: "\u041F\u0440\u044B\u0436\u043A\u0438 \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u043E \u0432\u0435\u0440\u0442\u0438\u043A\u0430\u043B\u0438 \u0438 \u0433\u043E\u0440\u0438\u0437\u043E\u043D\u0442\u0430\u043B\u0438.", en: "Jumps are strictly orthogonal." }
      ]
    }
  },
  icon: "corners",
  accentColor: "#269486",
  minPlayers: 2,
  maxPlayers: 2,
  estimatedRounds: 22,
  flipForSeat1: true,
  surfaceRequirement: {
    kind: "grid",
    minRows: 8,
    maxRows: 8,
    minCols: 8,
    maxCols: 8,
    preferredRows: 8,
    preferredCols: 8,
    gridStyle: "checkered"
  },
  settingsSchema: [
    {
      key: "size",
      type: "select",
      label: { ru: "\u0420\u0430\u0437\u043C\u0435\u0440 \u0443\u0433\u043B\u0430", en: "Corner size" },
      defaultValue: "3x3",
      options: [
        {
          value: "3x3",
          label: { ru: "\u041A\u043B\u0430\u0441\u0441\u0438\u043A\u0430 (9 \u0444\u0438\u0448\u0435\u043A)", en: "Classic (9 pieces)" },
          description: { ru: "\u041F\u043E\u043B\u043D\u044B\u0439 \u043A\u0432\u0430\u0434\u0440\u0430\u0442 3\xD73", en: "Full 3\xD73 corner" }
        },
        {
          value: "2x3",
          label: { ru: "\u0411\u043B\u0438\u0446 (6 \u0444\u0438\u0448\u0435\u043A)", en: "Blitz (6 pieces)" },
          description: { ru: "\u0411\u044B\u0441\u0442\u0440\u0430\u044F \u0433\u043E\u043D\u043A\u0430 2\xD73", en: "Fast 2\xD73 race" }
        }
      ]
    },
    {
      key: "diagonalJumps",
      type: "toggle",
      label: { ru: "\u041F\u0440\u044B\u0436\u043A\u0438 \u043F\u043E \u0434\u0438\u0430\u0433\u043E\u043D\u0430\u043B\u0438", en: "Diagonal jumps" },
      description: {
        ru: "\u041F\u043E\u0437\u0432\u043E\u043B\u044F\u0435\u0442 \u0441\u0442\u0440\u043E\u0438\u0442\u044C \u0434\u043B\u0438\u043D\u043D\u044B\u0435 \u0446\u0435\u043F\u043E\u0447\u043A\u0438 \u043F\u0440\u044B\u0436\u043A\u043E\u0432 \u043F\u043E \u0434\u0438\u0430\u0433\u043E\u043D\u0430\u043B\u0438.",
        en: "Allows jump chains along diagonals."
      },
      defaultValue: false
    }
  ],
  createInitialState(ctx) {
    const rows = ctx.baseSurface.rows ?? 8;
    const cols = ctx.baseSurface.cols ?? 8;
    const size = ctx.settings.size === "2x3" ? "2x3" : "3x3";
    const diagonalJumps = Boolean(ctx.settings.diagonalJumps);
    const board = Array(rows * cols).fill(null);
    const { p0Start, p1Start } = getCornerZones(rows, cols, size);
    for (const c of p0Start) board[c.row * cols + c.col] = 0;
    for (const c of p1Start) board[c.row * cols + c.col] = 1;
    return {
      rows,
      cols,
      size,
      diagonalJumps,
      turnSeat: 0,
      board,
      lastMove: null,
      winnerSeat: null,
      finished: false,
      seq: ctx.actionSeq
    };
  },
  projectState(state) {
    const homeCounts = countInTarget(state.board, state.rows, state.cols, state.size);
    const homeTarget = state.size === "2x3" ? 6 : 9;
    return {
      rows: state.rows,
      cols: state.cols,
      size: state.size,
      diagonalJumps: state.diagonalJumps,
      turnSeat: state.turnSeat,
      board: [...state.board],
      lastMove: state.lastMove ? {
        from: { ...state.lastMove.from },
        to: { ...state.lastMove.to },
        jumps: state.lastMove.jumps
      } : null,
      winnerSeat: state.winnerSeat,
      finished: state.finished,
      homeCounts,
      homeTarget
    };
  },
  getExpectedSeat(state) {
    return state.turnSeat;
  },
  getSummaryBadge(pub) {
    return {
      ru: `${pub.homeCounts[0]}:${pub.homeCounts[1]} / ${pub.homeTarget}`,
      en: `${pub.homeCounts[0]}:${pub.homeCounts[1]} / ${pub.homeTarget}`
    };
  },
  getBoardItems(pub) {
    const items = [];
    for (let r = 0; r < pub.rows; r += 1) {
      for (let c = 0; c < pub.cols; c += 1) {
        const owner = pub.board[r * pub.cols + c];
        if (owner === null) continue;
        const isLast = pub.lastMove?.to.row === r && pub.lastMove?.to.col === c;
        items.push({
          row: r,
          col: c,
          gameId: "corners",
          accentColor: owner === 0 ? "#df5f43" : "#269486",
          kind: "pawn",
          ownerSeat: owner,
          lastTouchedSeq: isLast ? 2 : 1,
          phantomSlot: "bottomRight",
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
    if (act.type !== "move") return { ok: false, error: "INVALID_ACTION" };
    const fr = Number(act.fromRow);
    const fc = Number(act.fromCol);
    const tr = Number(act.toRow);
    const tc = Number(act.toCol);
    if (![fr, fc, tr, tc].every(Number.isInteger) || fr < 0 || fc < 0 || fr >= state.rows || fc >= state.cols || tr < 0 || tc < 0 || tr >= state.rows || tc >= state.cols) {
      return { ok: false, error: "OUT_OF_BOUNDS" };
    }
    if (state.board[fr * state.cols + fc] !== seat) {
      return { ok: false, error: "NOT_YOUR_PIECE" };
    }
    const targets = getCornersLegalTargets(
      state.board,
      state.rows,
      state.cols,
      { row: fr, col: fc },
      state.diagonalJumps
    );
    const jumps = targets.get(`${tr},${tc}`);
    if (jumps === void 0) {
      return { ok: false, error: "ILLEGAL_MOVE" };
    }
    const nextBoard = [...state.board];
    nextBoard[fr * state.cols + fc] = null;
    nextBoard[tr * state.cols + tc] = seat;
    const [p0Home, p1Home] = countInTarget(nextBoard, state.rows, state.cols, state.size);
    const homeTarget = state.size === "2x3" ? 6 : 9;
    const won = seat === 0 ? p0Home >= homeTarget : p1Home >= homeTarget;
    const nextState = {
      ...state,
      board: nextBoard,
      turnSeat: won ? state.turnSeat : (seat + 1) % 2,
      lastMove: { from: { row: fr, col: fc }, to: { row: tr, col: tc }, jumps },
      winnerSeat: won ? seat : null,
      finished: won,
      seq: ctx.actionSeq
    };
    const cues = [];
    if (won) {
      cues.push({
        gameId: "corners",
        type: "win",
        banner: {
          text: { ru: "\u0424\u0418\u041D\u0418\u0428!", en: "FINISH!" },
          color: seat === 0 ? "#df5f43" : "#269486",
          style: "splash",
          shake: true,
          durationMs: 950
        },
        haptic: { pattern: [25, 35, 50], reason: "impact" }
      });
    } else if (jumps >= 2) {
      cues.push({
        gameId: "corners",
        type: "comboJump",
        banner: {
          text: { ru: `\u041A\u041E\u041C\u0411\u041E \xD7${jumps}!`, en: `CHAIN \xD7${jumps}!` },
          color: seat === 0 ? "#df5f43" : "#269486",
          style: "pill",
          durationMs: 1100
        },
        sound: {
          id: "corners-combo",
          tones: [
            { freq: 440, endFreq: 660, durationMs: 90, wave: "triangle", gain: 0.12 },
            { freq: 660, endFreq: 880, durationMs: 110, delayMs: 70, wave: "triangle", gain: 0.12 }
          ]
        },
        haptic: { pattern: [20, 20, 25], reason: "impact" }
      });
    }
    return {
      ok: true,
      state: nextState,
      roundCompleted: true,
      ...won ? {
        outcome: {
          winnerSeat: seat,
          reason: "CORNER_FILLED",
          reasonText: { ru: "\u0412\u0441\u0435 \u0444\u0438\u0448\u043A\u0438 \u0432 \u0443\u0433\u043B\u0443 \u0441\u043E\u043F\u0435\u0440\u043D\u0438\u043A\u0430!", en: "All pieces reached the goal corner!" }
        }
      } : {},
      events: [{ gameId: "corners", type: "move", seat, row: tr, col: tc, payload: { jumps } }],
      cues
    };
  }
};

// metaboard-catalog/games/corners/src/ui.ts
var CORNERS_ICON_SVG = '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="34" height="34" rx="9" fill="#269486"/><polygon points="10,30 10,16 24,30" fill="#fff" opacity="0.92"/><polygon points="30,10 30,24 16,10" fill="#f6c453"/></svg>';
var CORNERS_STYLES = `
.crn-piece {
  width: 68%;
  height: 68%;
  border-radius: 10px;
  display: block;
  border: 2.5px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.22);
  transform: rotate(45deg) scale(0.84);
  transition: transform 140ms ease;
}
.crn-piece.is-p0 { background: var(--p0, #df5f43); }
.crn-piece.is-p1 { background: var(--p1, #269486); }
.crn-piece.is-selected { transform: rotate(45deg) scale(0.96); outline: 3px solid #f6c453; }
.crn-piece.is-ghost { width: 42%; height: 42%; border-width: 1.5px; box-shadow: none; }
.crn-target-dot {
  position: absolute;
  width: 30%;
  height: 30%;
  border-radius: 999px;
  background: rgba(38, 148, 134, 0.72);
  border: 2px solid #fff;
  pointer-events: none;
  z-index: 4;
}
.crn-hud {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 0.84rem;
  font-weight: 900;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--surface-alt, rgba(0,0,0,0.06));
  border: 1.5px solid var(--line, rgba(0,0,0,0.12));
}
.crn-hud-dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  transform: rotate(45deg);
  display: inline-block;
}
`;
var selectedCell = null;
var cornersUiPlugin = {
  id: "corners",
  renderIcon(size = 24) {
    const wrap = document.createElement("span");
    wrap.className = "mb-game-emblem";
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.innerHTML = CORNERS_ICON_SVG.replace(
      "<svg ",
      `<svg width="${size}" height="${size}" `
    );
    return wrap;
  },
  watermarkSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="4,20 4,9 15,20"/><polygon points="20,4 20,15 9,4"/></svg>',
  resetUiState() {
    selectedCell = null;
  },
  renderHud(ctx) {
    const pub = ctx.slot.publicState;
    const hud = document.createElement("div");
    hud.className = "crn-hud";
    const mk = (seat, count) => {
      const span = document.createElement("span");
      span.style.display = "inline-flex";
      span.style.alignItems = "center";
      span.style.gap = "6px";
      const dot = document.createElement("span");
      dot.className = "crn-hud-dot";
      dot.style.background = seat === 0 ? "var(--p0, #df5f43)" : "var(--p1, #269486)";
      const txt = document.createElement("span");
      txt.textContent = `${count}/${pub.homeTarget}`;
      span.append(dot, txt);
      return span;
    };
    const sep = document.createElement("span");
    sep.textContent = "\xB7";
    hud.append(mk(0, pub.homeCounts[0]), sep, mk(1, pub.homeCounts[1]));
    return hud;
  },
  renderBoardItem(item, isActive, isGhost) {
    const el = document.createElement("span");
    const isSel = isActive && !isGhost && selectedCell?.row === item.row && selectedCell?.col === item.col;
    el.className = `crn-piece is-p${item.ownerSeat === 1 ? 1 : 0}${isGhost ? " is-ghost" : ""}${isSel ? " is-selected" : ""}`;
    return el;
  },
  decorateActiveCell(cellEl, row, col, ctx) {
    if (!ctx.isMyTurn || !selectedCell) return;
    const pub = ctx.slot.publicState;
    const targets = getCornersLegalTargets(
      pub.board,
      pub.rows,
      pub.cols,
      selectedCell,
      pub.diagonalJumps
    );
    if (targets.has(`${row},${col}`)) {
      const dot = document.createElement("span");
      dot.className = "crn-target-dot";
      cellEl.appendChild(dot);
    }
  },
  onBoardCellClick(row, col, ctx) {
    if (!ctx.isMyTurn) return;
    const pub = ctx.slot.publicState;
    const cellOwner = pub.board[row * pub.cols + col];
    if (cellOwner === pub.turnSeat) {
      selectedCell = selectedCell?.row === row && selectedCell?.col === col ? null : { row, col };
      ctx.rerender();
      return;
    }
    if (selectedCell) {
      const from = selectedCell;
      const targets = getCornersLegalTargets(
        pub.board,
        pub.rows,
        pub.cols,
        from,
        pub.diagonalJumps
      );
      if (targets.has(`${row},${col}`)) {
        selectedCell = null;
        ctx.sendAction({
          type: "move",
          fromRow: from.row,
          fromCol: from.col,
          toRow: row,
          toCol: col
        });
      }
    }
  },
  getStatusHint(ctx) {
    if (!ctx.isMyTurn) return null;
    if (!selectedCell) {
      return ctx.lang === "ru" ? "\u0412\u044B\u0431\u0435\u0440\u0438 \u0444\u0438\u0448\u043A\u0443" : "Select a piece";
    }
    return ctx.lang === "ru" ? "\u0412\u044B\u0431\u0435\u0440\u0438 \u0446\u0435\u043B\u044C \u0438\u043B\u0438 \u043F\u0440\u044B\u0433\u043D\u0438 \u0446\u0435\u043F\u043E\u0447\u043A\u043E\u0439" : "Choose destination or jump chain";
  }
};

// metaboard-catalog/games/corners/src/index.ts
var index_default = {
  module: cornersModule,
  ui: cornersUiPlugin,
  styles: CORNERS_STYLES,
  interactions: []
};
export {
  cornersModule,
  cornersUiPlugin,
  index_default as default
};
