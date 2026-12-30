// metaboard-catalog/games/corners/src/game.ts
var ACCENT = "#269486";
var P0_COLOR = "#df5f43";
var P1_COLOR = "#269486";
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
function countCornersInTarget(board, rows, cols, size) {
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
    ru: "\u041F\u0435\u0440\u0435\u0432\u0435\u0434\u0438 \u0432\u0441\u0435 \u0441\u0432\u043E\u0438 \u0444\u0438\u0448\u043A\u0438 \u0432 \u043F\u0440\u043E\u0442\u0438\u0432\u043E\u043F\u043E\u043B\u043E\u0436\u043D\u044B\u0439 \u0443\u0433\u043E\u043B; \u043A\u043E\u043C\u0431\u043E-\u043F\u0440\u044B\u0436\u043A\u0438 \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u044E\u0442 \u0445\u0430\u043E\u0441-\u0431\u043E\u043D\u0443\u0441!",
    en: "Race your pieces into the opposite corner; jump chains trigger a Chaos surge!"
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
        { ru: "\u0420\u0430\u0437\u0440\u0435\u0448\u0435\u043D\u044B \u043F\u0440\u044B\u0436\u043A\u0438 \u0447\u0435\u0440\u0435\u0437 \u0444\u0438\u0448\u043A\u0438 \u043F\u043E \u0434\u0438\u0430\u0433\u043E\u043D\u0430\u043B\u0438.", en: "Diagonal jump chains are enabled." }
      ],
      false: [
        { ru: "\u041F\u0440\u044B\u0436\u043A\u0438 \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u043E \u0432\u0435\u0440\u0442\u0438\u043A\u0430\u043B\u0438 \u0438 \u0433\u043E\u0440\u0438\u0437\u043E\u043D\u0442\u0430\u043B\u0438.", en: "Orthogonal jumps only." }
      ]
    }
  },
  icon: "corners",
  accentColor: ACCENT,
  minPlayers: 2,
  maxPlayers: 2,
  estimatedRounds: 16,
  flipForSeat1: true,
  surfaceRequirement: {
    kind: "grid",
    minRows: 6,
    maxRows: 10,
    minCols: 6,
    maxCols: 10,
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
          label: { ru: "\u041A\u043B\u0430\u0441\u0441\u0438\u043A\u0430 3\xD73", en: "Classic 3\xD73" },
          description: {
            ru: "\u041F\u043E 9 \u0444\u0438\u0448\u0435\u043A \u0432 \u043A\u0430\u0436\u0434\u043E\u043C \u0443\u0433\u043B\u0443",
            en: "9 pieces in each corner"
          }
        },
        {
          value: "2x3",
          label: { ru: "\u0411\u044B\u0441\u0442\u0440\u044B\u0439 2\xD73", en: "Fast 2\xD73" },
          description: {
            ru: "\u041F\u043E 6 \u0444\u0438\u0448\u0435\u043A \u0434\u043B\u044F \u043A\u043E\u0440\u043E\u0442\u043A\u043E\u0439 \u043F\u0430\u0440\u0442\u0438\u0438",
            en: "6 pieces for a quicker match"
          }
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
  switchCue: {
    sound: {
      id: "crn-switch",
      tones: [
        { freq: 349, endFreq: 466, durationMs: 85, wave: "triangle", gain: 0.08, filterHz: 1500 },
        { freq: 523, delayMs: 70, durationMs: 95, wave: "sine", gain: 0.06, filterHz: 1750 }
      ]
    },
    haptic: { pattern: [18], reason: "switch" }
  },
  createInitialState(ctx) {
    const rows = ctx.baseSurface.rows ?? 8;
    const cols = ctx.baseSurface.cols ?? 8;
    const size = ctx.settings.size === "2x3" ? "2x3" : "3x3";
    const diagonalJumps = Boolean(ctx.settings.diagonalJumps);
    const board = Array(rows * cols).fill(null);
    const cellSeq = Array(rows * cols).fill(0);
    const { p0Start, p1Start } = getCornerZones(rows, cols, size);
    for (const c of p0Start) {
      board[c.row * cols + c.col] = 0;
      cellSeq[c.row * cols + c.col] = ctx.actionSeq;
    }
    for (const c of p1Start) {
      board[c.row * cols + c.col] = 1;
      cellSeq[c.row * cols + c.col] = ctx.actionSeq;
    }
    return {
      rows,
      cols,
      size,
      diagonalJumps,
      turnSeat: 0,
      turnsInRound: 0,
      board,
      cellSeq,
      lastMove: null,
      winnerSeat: null,
      finished: false,
      seq: ctx.actionSeq
    };
  },
  projectState(state) {
    const homeCounts = countCornersInTarget(state.board, state.rows, state.cols, state.size);
    const homeTarget = state.size === "2x3" ? 6 : 9;
    return {
      rows: state.rows,
      cols: state.cols,
      size: state.size,
      diagonalJumps: state.diagonalJumps,
      turnSeat: state.turnSeat,
      turnsInRound: state.turnsInRound,
      board: [...state.board],
      cellSeq: [...state.cellSeq],
      lastMove: state.lastMove ? {
        from: { ...state.lastMove.from },
        to: { ...state.lastMove.to },
        jumps: state.lastMove.jumps
      } : null,
      winnerSeat: state.winnerSeat,
      finished: state.finished,
      homeCounts,
      homeTarget,
      seq: state.seq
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
        const idx = r * pub.cols + c;
        const owner = pub.board[idx];
        if (owner === null) continue;
        const isLast = pub.lastMove?.to.row === r && pub.lastMove?.to.col === c;
        items.push({
          row: r,
          col: c,
          gameId: "corners",
          accentColor: owner === 0 ? P0_COLOR : P1_COLOR,
          kind: "pawn",
          ownerSeat: owner,
          lastTouchedSeq: pub.cellSeq[idx] || pub.seq || 1,
          phantomSlot: "bottomRight",
          tooltip: {
            ru: owner === 0 ? "\u0423\u0433\u043E\u043B\u043A\u0438: \u04181" : "\u0423\u0433\u043E\u043B\u043A\u0438: \u04182",
            en: owner === 0 ? "Corners: P1" : "Corners: P2"
          },
          ...isLast ? { variant: "last" } : {}
        });
      }
    }
    return items;
  },
  getTurnEntryCues(state, activeSeat, context) {
    if (state.finished || activeSeat !== state.turnSeat) return [];
    const homeTarget = state.size === "2x3" ? 6 : 9;
    const counts = countCornersInTarget(state.board, state.rows, state.cols, state.size);
    const opp = (state.turnSeat + 1) % 2;
    const isMatchPoint = counts[opp] === homeTarget - 1;
    if (!isMatchPoint) return [];
    const prevCounts = context?.prevState ? countCornersInTarget(
      context.prevState.board,
      context.prevState.rows,
      context.prevState.cols,
      context.prevState.size
    ) : [0, 0];
    if (!(context?.fromSwitch ?? true) && prevCounts[opp] === homeTarget - 1) return [];
    return [
      {
        gameId: "corners",
        type: "matchPoint",
        banner: {
          text: { ru: "\u0424\u0418\u041D\u0418\u0428\u041D\u0410\u042F \u041F\u0420\u042F\u041C\u0410\u042F!", en: "MATCH POINT!" },
          color: opp === 0 ? P0_COLOR : P1_COLOR,
          style: "splash",
          tiltDeg: 4,
          durationMs: 840
        },
        sound: {
          id: "crn-match-point",
          tones: [
            { freq: 440, durationMs: 85, wave: "triangle", gain: 0.1, filterHz: 1600 },
            { freq: 587, delayMs: 80, durationMs: 110, wave: "triangle", gain: 0.1, filterHz: 1900 }
          ]
        },
        haptic: { pattern: [22, 20], reason: "threat" }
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
    const nextCellSeq = [...state.cellSeq];
    nextBoard[fr * state.cols + fc] = null;
    nextCellSeq[fr * state.cols + fc] = 0;
    nextBoard[tr * state.cols + tc] = seat;
    nextCellSeq[tr * state.cols + tc] = ctx.actionSeq;
    const [p0Home, p1Home] = countCornersInTarget(nextBoard, state.rows, state.cols, state.size);
    const homeTarget = state.size === "2x3" ? 6 : 9;
    const won = seat === 0 ? p0Home >= homeTarget : p1Home >= homeTarget;
    const roundCompleted = won || state.turnsInRound === 1;
    const nextTurnsInRound = roundCompleted ? 0 : 1;
    const nextState = {
      ...state,
      board: nextBoard,
      cellSeq: nextCellSeq,
      turnSeat: won ? state.turnSeat : (seat + 1) % 2,
      turnsInRound: nextTurnsInRound,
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
          color: seat === 0 ? P0_COLOR : P1_COLOR,
          style: "splash",
          tiltDeg: -4,
          shake: true,
          durationMs: 950
        },
        sound: {
          id: "crn-win",
          tones: [
            { freq: 523, durationMs: 85, wave: "triangle", gain: 0.13, filterHz: 2200 },
            { freq: 659, delayMs: 80, durationMs: 95, wave: "triangle", gain: 0.13, filterHz: 2300 },
            { freq: 880, delayMs: 165, durationMs: 200, wave: "sine", gain: 0.14, filterHz: 2500 }
          ]
        },
        haptic: { pattern: [28, 30, 50], reason: "impact" }
      });
    } else if (jumps >= 2) {
      cues.push({
        gameId: "corners",
        type: "comboJump",
        banner: {
          text: { ru: `\u041A\u041E\u041C\u0411\u041E \xD7${jumps}!`, en: `CHAIN \xD7${jumps}!` },
          color: seat === 0 ? P0_COLOR : P1_COLOR,
          style: "splash",
          tiltDeg: -3,
          durationMs: 880
        },
        sound: {
          id: "crn-combo",
          tones: [
            { freq: 440, endFreq: 587, durationMs: 85, wave: "triangle", gain: 0.11, filterHz: 1800 },
            { freq: 587, endFreq: 784, delayMs: 70, durationMs: 100, wave: "triangle", gain: 0.11, filterHz: 2100 },
            { freq: 880, delayMs: 145, durationMs: 120, wave: "sine", gain: 0.11, filterHz: 2400 }
          ]
        },
        haptic: { pattern: [20, 22, 26], reason: "impact" }
      });
    } else if (jumps === 1) {
      cues.push({
        gameId: "corners",
        type: "jump",
        sound: {
          id: "crn-jump",
          tones: [
            { freq: 340, endFreq: 520, durationMs: 85, wave: "triangle", gain: 0.1, filterHz: 1500 },
            { freq: 260, delayMs: 75, durationMs: 45, wave: "sine", gain: 0.08, filterHz: 850 }
          ]
        },
        haptic: { pattern: [14], reason: "impact" }
      });
    } else {
      cues.push({
        gameId: "corners",
        type: "step",
        sound: {
          id: "crn-step",
          tones: [
            { freq: 280, endFreq: 210, durationMs: 65, wave: "triangle", gain: 0.09, filterHz: 900 }
          ]
        }
      });
    }
    return {
      ok: true,
      state: nextState,
      roundCompleted,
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
var CORNERS_ICON_SVG = '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="mbcrnbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2da899"/><stop offset="100%" stop-color="#1b6b61"/></linearGradient></defs><rect x="3" y="3" width="34" height="34" rx="10" fill="url(#mbcrnbg)"/><path d="M8 32L8 16L24 32Z" fill="#df5f43" fill-opacity="0.34"/><path d="M32 8L32 24L16 8Z" fill="#f6c453" fill-opacity="0.38"/><rect x="10.2" y="23.2" width="6.6" height="6.6" rx="2.2" transform="rotate(45 13.5 26.5)" fill="#df5f43" stroke="#fff" stroke-width="1.3"/><rect x="23.2" y="10.2" width="6.6" height="6.6" rx="2.2" transform="rotate(45 26.5 13.5)" fill="#f6c453" stroke="#fff" stroke-width="1.3"/><path d="M16.5 23.5Q17 14 23 16" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-dasharray="2.8 2.8"/><polygon points="24.2,17.2 21.5,14.8 25,13.6" fill="#fff"/></svg>';
var CORNERS_STYLES = `
@keyframes mb-crn-hop {
  0% { transform: rotate(45deg) scale(0.72) translate(-12%, -12%); opacity: 0.7; }
  65% { transform: rotate(45deg) scale(0.95) translate(0, 0); opacity: 1; }
  100% { transform: rotate(45deg) scale(0.84); opacity: 1; }
}
.mb-crn-goal-p0 {
  box-shadow: inset 0 0 0 2px rgba(223, 95, 67, 0.56);
  background-image: linear-gradient(135deg, rgba(223, 95, 67, 0.28) 0%, rgba(223, 95, 67, 0.16) 100%);
}
.mb-crn-goal-p1 {
  box-shadow: inset 0 0 0 2px rgba(38, 148, 134, 0.56);
  background-image: linear-gradient(135deg, rgba(38, 148, 134, 0.3) 0%, rgba(38, 148, 134, 0.18) 100%);
}
[data-theme='dark'] .mb-crn-goal-p0 {
  box-shadow: inset 0 0 0 2px rgba(239, 123, 96, 0.72);
  background-image: linear-gradient(135deg, rgba(239, 123, 96, 0.34) 0%, rgba(239, 123, 96, 0.22) 100%);
}
[data-theme='dark'] .mb-crn-goal-p1 {
  box-shadow: inset 0 0 0 2px rgba(62, 194, 177, 0.72);
  background-image: linear-gradient(135deg, rgba(62, 194, 177, 0.34) 0%, rgba(62, 194, 177, 0.22) 100%);
}
.mb-crn-origin::after {
  content: '';
  position: absolute;
  inset: 28%;
  border-radius: 5px;
  transform: rotate(45deg);
  border: 2px dashed rgba(38, 148, 134, 0.65);
  pointer-events: none;
  z-index: 2;
}
.mb-crn-piece {
  width: 66%;
  height: 66%;
  border-radius: 26%;
  display: block;
  position: relative;
  z-index: 3;
  border: 2.2px solid rgba(255, 255, 255, 0.92);
  box-shadow:
    inset 0 -3px 0 rgba(0, 0, 0, 0.22),
    inset 0 2px 3px rgba(255, 255, 255, 0.35),
    0 3px 6px rgba(0, 0, 0, 0.22);
  transform: rotate(45deg) scale(0.84);
  transition: transform 140ms ease, box-shadow 140ms ease;
}
.mb-crn-piece::after {
  content: '';
  position: absolute;
  inset: 24%;
  border-radius: 28%;
  background: rgba(255, 255, 255, 0.28);
}
.mb-crn-piece.is-p0 {
  background: linear-gradient(135deg, #f1876e 0%, #df5f43 56%, #b53c22 100%);
}
.mb-crn-piece.is-p1 {
  background: linear-gradient(135deg, #52c6b7 0%, #269486 56%, #18645b 100%);
}
.mb-crn-piece.is-selected {
  transform: rotate(45deg) scale(0.98);
  outline: 3px solid #f6c453;
  outline-offset: 2px;
  z-index: 6;
}
.mb-crn-piece.is-last {
  outline: 2.5px solid #f6c453;
  outline-offset: -5px;
}
.mb-crn-piece.is-hop {
  animation: mb-crn-hop 240ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.mb-crn-piece.is-ghost {
  width: 40%;
  height: 40%;
  border-width: 1.5px;
  box-shadow: none;
  animation: none;
}
.mb-crn-piece.is-ghost::after {
  display: none;
}
.mb-crn-target-dot {
  position: absolute;
  width: 34%;
  height: 34%;
  border-radius: 999px;
  background: #df5f43;
  border: 2.2px solid #ffffff;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
  pointer-events: none;
  z-index: 7;
}
.mb-crn-target-dot.is-p1 {
  background: #269486;
}
.mb-crn-target-dot.is-jump {
  background: #f6c453;
  border-color: #1f2436;
}
.mb-crn-hud {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
  font-weight: 800;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--surface-alt, rgba(0, 0, 0, 0.05));
  border: 1.5px solid var(--line, rgba(0, 0, 0, 0.12));
  color: var(--ink, #1f2436);
}
.mb-crn-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 7px;
  border-radius: 999px;
}
.mb-crn-pill.is-turn.is-p0 {
  background: color-mix(in srgb, #df5f43 18%, var(--surface, #fff));
  box-shadow: inset 0 0 0 1.8px rgba(223, 95, 67, 0.72);
}
.mb-crn-pill.is-turn.is-p1 {
  background: color-mix(in srgb, #269486 18%, var(--surface, #fff));
  box-shadow: inset 0 0 0 1.8px rgba(38, 148, 134, 0.72);
}
.mb-crn-hud-dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  transform: rotate(45deg);
  display: inline-block;
  border: 1.5px solid rgba(255, 255, 255, 0.9);
}
@media (prefers-reduced-motion: reduce) {
  .mb-crn-piece.is-hop { animation: none; }
}
`;
var selectedCell = null;
var lastTrackedSeq = -1;
var hoppedKey = null;
function syncHopAnim(pub) {
  if (pub.seq === lastTrackedSeq) return;
  hoppedKey = lastTrackedSeq >= 0 && pub.lastMove ? `${pub.lastMove.to.row},${pub.lastMove.to.col}` : null;
  lastTrackedSeq = pub.seq;
  if (hoppedKey) {
    const snap = lastTrackedSeq;
    queueMicrotask(() => {
      if (lastTrackedSeq === snap) hoppedKey = null;
    });
  }
}
var cornersUiPlugin = {
  id: "corners",
  renderIcon(size = 24) {
    const wrap = document.createElement("span");
    wrap.className = "mb-game-emblem";
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.innerHTML = CORNERS_ICON_SVG.replace(
      "<svg ",
      `<svg width="${size}" height="${size}" aria-hidden="true" `
    );
    return wrap;
  },
  // Inner SVG primitives only (embedded inside backdrop.ts <g>)
  watermarkSvg: '<path d="M4 20L4 10L14 20Z" stroke="none"/><path d="M20 4L20 14L10 4Z" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M9 15Q12 10 15 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2"/>',
  resetUiState() {
    selectedCell = null;
    lastTrackedSeq = -1;
    hoppedKey = null;
  },
  getTurnDotStyle(seat) {
    return seat === 0 ? { bg: "#df5f43", border: "#8f2e18" } : { bg: "#269486", border: "#14554d" };
  },
  renderHud(ctx) {
    const pub = ctx.slot.publicState;
    const hud = document.createElement("div");
    hud.className = "mb-crn-hud";
    hud.dataset.showsTurn = "true";
    for (let seat = 0; seat < 2; seat += 1) {
      const pill = document.createElement("span");
      pill.className = `mb-crn-pill is-p${seat} ${!pub.finished && pub.turnSeat === seat ? "is-turn" : ""}`;
      const dot = document.createElement("span");
      dot.className = "mb-crn-hud-dot";
      dot.style.background = seat === 0 ? "#df5f43" : "#269486";
      const txt = document.createElement("span");
      const name = ctx.players?.[seat]?.nickname || (ctx.lang === "ru" ? `\u0418${seat + 1}` : `P${seat + 1}`);
      txt.textContent = `${name} ${pub.homeCounts[seat]}/${pub.homeTarget}`;
      pill.append(dot, txt);
      hud.appendChild(pill);
    }
    return hud;
  },
  renderBoardItem(item, isActive, isGhost, ctx) {
    const el = document.createElement("span");
    const classes = ["mb-crn-piece", item.ownerSeat === 1 ? "is-p1" : "is-p0"];
    if (isGhost) {
      classes.push("is-ghost");
    } else if (isActive && ctx) {
      const pub = ctx.slot.publicState;
      syncHopAnim(pub);
      if (selectedCell?.row === item.row && selectedCell?.col === item.col) {
        classes.push("is-selected");
      } else if (item.variant === "last") {
        classes.push("is-last");
      }
      if (hoppedKey === `${item.row},${item.col}`) {
        classes.push("is-hop");
      }
    }
    el.className = classes.join(" ");
    return el;
  },
  decorateActiveCell(cellEl, row, col, ctx) {
    const pub = ctx.slot.publicState;
    syncHopAnim(pub);
    const { p0Start, p1Start } = getCornerZones(pub.rows, pub.cols, pub.size);
    if (p1Start.some((c) => c.row === row && c.col === col)) {
      cellEl.classList.add("mb-crn-goal-p0");
    } else if (p0Start.some((c) => c.row === row && c.col === col)) {
      cellEl.classList.add("mb-crn-goal-p1");
    }
    if (pub.lastMove && pub.lastMove.from.row === row && pub.lastMove.from.col === col) {
      cellEl.classList.add("mb-crn-origin");
    }
    if (!ctx.isMyTurn || !selectedCell || pub.finished) return;
    const targets = getCornersLegalTargets(
      pub.board,
      pub.rows,
      pub.cols,
      selectedCell,
      pub.diagonalJumps
    );
    const jumps = targets.get(`${row},${col}`);
    if (jumps !== void 0) {
      const dot = document.createElement("span");
      dot.className = `mb-crn-target-dot is-p${pub.turnSeat} ${jumps >= 1 ? "is-jump" : ""}`;
      cellEl.appendChild(dot);
    }
  },
  onBoardCellClick(row, col, ctx) {
    if (!ctx.isMyTurn) return;
    const pub = ctx.slot.publicState;
    if (pub.finished) return;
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

// metaboard-catalog/games/corners/src/interactions.ts
function gridSq(row, col) {
  return `${String.fromCharCode(65 + col)}${row + 1}`;
}
var REV_DIRS = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1]
];
function hasReversiLegalMove(board, seat) {
  const opp = seat === 0 ? 1 : 0;
  for (let r = 0; r < board.length; r += 1) {
    for (let c = 0; c < board[r].length; c += 1) {
      if (board[r][c] !== null) continue;
      for (const [dr, dc] of REV_DIRS) {
        let nr = r + dr;
        let nc = c + dc;
        let seenOpp = false;
        while (nr >= 0 && nc >= 0 && nr < board.length && nc < board[r].length) {
          const val = board[nr][nc];
          if (val === opp) {
            seenOpp = true;
            nr += dr;
            nc += dc;
          } else if (val === seat && seenOpp) {
            return true;
          } else {
            break;
          }
        }
      }
    }
  }
  return false;
}
var cornersSurgeInteraction = {
  id: "corners-surge",
  name: { ru: "\u0420\u044B\u0432\u043E\u043A \u0443\u0433\u043E\u043B\u043A\u043E\u0432", en: "Corners Surge" },
  description: {
    ru: "\u0426\u0435\u043F\u043E\u0447\u043A\u0430 \u0438\u0437 2+ \u043F\u0440\u044B\u0436\u043A\u043E\u0432 \u0432 \u0443\u0433\u043E\u043B\u043A\u0430\u0445 \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u0435\u0442 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u0443\u044E \u043A\u043B\u0435\u0442\u043A\u0443 \u0432 \u0441\u0430\u043F\u0451\u0440\u0435 \u0438\u043B\u0438 \u043F\u0435\u0440\u0435\u043A\u0440\u0430\u0448\u0438\u0432\u0430\u0435\u0442 \u0444\u0438\u0448\u043A\u0443 \u0432 \u0440\u0435\u0432\u0435\u0440\u0441\u0438",
    en: "A 2+ jump chain in Corners reveals a safe cell in Minesweeper or flips a non-corner disc in Reversi"
  },
  sourceGames: ["corners"],
  targetGames: ["minesweeper", "reversi"],
  applyEvent(event, statesByGame, ctx) {
    const jumps = Number(event.payload?.jumps ?? 0);
    if (event.gameId !== "corners" || event.type !== "move" || jumps < 2 || typeof event.seat !== "number") {
      return { statesByGame, cues: [] };
    }
    const row0 = typeof event.row === "number" ? event.row : 4;
    const col0 = typeof event.col === "number" ? event.col : 4;
    const mines = statesByGame.minesweeper;
    if (mines && !mines.outcome && mines.minesPlaced) {
      const candidates = [];
      for (let r = 0; r < mines.rows; r += 1) {
        for (let c = 0; c < mines.cols; c += 1) {
          const cell = mines.board[r][c];
          if (!cell.revealed && !cell.mine && cell.adjacent > 0) {
            candidates.push([Math.abs(r - row0) + Math.abs(c - col0), r, c]);
          }
        }
      }
      if (candidates.length >= 2) {
        candidates.sort((a, b) => a[0] - b[0]);
        const [, rr, rc] = candidates[0];
        const board = mines.board.map(
          (row) => row.map((cell) => ({
            ...cell,
            flaggedBySeats: [...cell.flaggedBySeats],
            flagSeqs: { ...cell.flagSeqs }
          }))
        );
        board[rr][rc].revealed = true;
        board[rr][rc].flaggedBySeats = [];
        board[rr][rc].flagSeqs = {};
        board[rr][rc].revealedBy = event.seat;
        board[rr][rc].lastTouchedSeq = ctx.actionSeq;
        const safeRevealed = [...mines.safeRevealed];
        safeRevealed[event.seat] = (safeRevealed[event.seat] ?? 0) + 1;
        const sq = gridSq(rr, rc);
        return {
          statesByGame: { ...statesByGame, minesweeper: { ...mines, board, safeRevealed } },
          cues: [buildSurgeCue({
            ru: `\u0412 \u0441\u0430\u043F\u0451\u0440\u0435 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E \u043E\u0442\u043A\u0440\u044B\u0442\u0430 \u043A\u043B\u0435\u0442\u043A\u0430 ${sq}`,
            en: `Safely revealed cell ${sq} in Minesweeper`
          })]
        };
      }
    }
    const rev = statesByGame.reversi;
    if (rev && !rev.outcome && (event.seat === 0 || event.seat === 1)) {
      const seat = event.seat;
      const opp = seat === 0 ? 1 : 0;
      const n = rev.board.length;
      const candidates = [];
      for (let r = 0; r < n; r += 1) {
        for (let c = 0; c < n; c += 1) {
          const isCorner = (r === 0 || r === n - 1) && (c === 0 || c === n - 1);
          if (isCorner || rev.board[r][c] !== opp) continue;
          const touchesFriendly = REV_DIRS.some(([dr, dc]) => {
            const nr = r + dr;
            const nc = c + dc;
            return nr >= 0 && nc >= 0 && nr < n && nc < n && rev.board[nr][nc] === seat;
          });
          if (!touchesFriendly) continue;
          candidates.push([Math.abs(r - row0) + Math.abs(c - col0), r, c]);
        }
      }
      candidates.sort((a, b) => a[0] - b[0]);
      for (const [, rr, rc] of candidates) {
        const board = rev.board.map((row) => [...row]);
        board[rr][rc] = seat;
        if (!hasReversiLegalMove(board, rev.turn)) continue;
        const cellSeq = rev.cellSeq.map((row) => [...row]);
        cellSeq[rr][rc] = ctx.actionSeq;
        let c0 = 0;
        let c1 = 0;
        for (const row of board) {
          for (const v of row) {
            if (v === 0) c0 += 1;
            else if (v === 1) c1 += 1;
          }
        }
        const sq = gridSq(rr, rc);
        return {
          statesByGame: {
            ...statesByGame,
            reversi: {
              ...rev,
              board,
              cellSeq,
              counts: [c0, c1],
              lastTouchedSeq: ctx.actionSeq
            }
          },
          cues: [buildSurgeCue({
            ru: `\u0412 \u0440\u0435\u0432\u0435\u0440\u0441\u0438 \u0444\u0438\u0448\u043A\u0430 \u043D\u0430 ${sq} \u043F\u0435\u0440\u0435\u043A\u0440\u0430\u0441\u0438\u043B\u0430\u0441\u044C \u0432 \u0446\u0432\u0435\u0442 \u0418${seat + 1}`,
            en: `Flipped Reversi disc at ${sq} to P${seat + 1}`
          })]
        };
      }
    }
    return { statesByGame, cues: [] };
  }
};
function buildSurgeCue(detail) {
  return {
    gameId: "corners",
    type: "ixCornersSurge",
    timing: "immediate",
    banner: {
      text: { ru: "\u0420\u042B\u0412\u041E\u041A \u0423\u0413\u041E\u041B\u041A\u041E\u0412!", en: "CORNERS SURGE!" },
      detailTitle: { ru: "\u0425\u0430\u043E\u0441 \xB7 \u0420\u044B\u0432\u043E\u043A \u0443\u0433\u043E\u043B\u043A\u043E\u0432", en: "Chaos \xB7 Corners Surge" },
      detail,
      detailDurationMs: 4200,
      color: "#269486",
      style: "splash",
      tiltDeg: 4,
      durationMs: 880
    },
    sound: {
      id: "ix-corners-surge",
      tones: [
        { freq: 440, durationMs: 75, wave: "triangle", gain: 0.12, filterHz: 1900 },
        { freq: 659, delayMs: 65, durationMs: 90, wave: "triangle", gain: 0.12, filterHz: 2200 },
        { freq: 880, delayMs: 135, durationMs: 140, wave: "sine", gain: 0.13, filterHz: 2400 }
      ]
    },
    haptic: { pattern: [22, 24, 22], reason: "impact" }
  };
}

// metaboard-catalog/games/corners/src/index.ts
var index_default = {
  module: cornersModule,
  ui: cornersUiPlugin,
  styles: CORNERS_STYLES,
  interactions: [cornersSurgeInteraction]
};
export {
  cornersModule,
  cornersSurgeInteraction,
  cornersUiPlugin,
  index_default as default
};
