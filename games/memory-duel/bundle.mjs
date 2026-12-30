// metaboard-catalog/games/memory-duel/src/game.ts
var MEMORY_SYMBOLS = [
  "star",
  "diamond",
  "heart",
  "moon",
  "sun",
  "crown",
  "bolt",
  "leaf",
  "anchor",
  "compass",
  "gem",
  "flame",
  "key",
  "shield",
  "bell",
  "hourglass",
  "feather",
  "spiral"
];
var MEMORY_TRAP_SYMBOL = "trap";
var ACCENT = "#6f52d4";
function countPairsLeft(cards) {
  let unmatched = 0;
  for (const c of cards) {
    if (c.matchedBy === null && c.symbol !== MEMORY_TRAP_SYMBOL) unmatched += 1;
  }
  return Math.round(unmatched / 2);
}
var memoryDuelModule = {
  id: "memory-duel",
  name: { ru: "\u041C\u0435\u043C\u043E\u0440\u0438-\u0434\u0443\u044D\u043B\u044C", en: "Memory Duel" },
  description: {
    ru: "\u041E\u0442\u043A\u0440\u044B\u0432\u0430\u0439 \u043F\u0430\u0440\u044B \u043A\u0430\u0440\u0442 \u043D\u0430 2\u20136 \u0438\u0433\u0440\u043E\u043A\u043E\u0432; \u0441\u0435\u0440\u0438\u0438 \u0438 \u043B\u043E\u0432\u0443\u0448\u043A\u0438 \u0437\u0430\u043F\u0443\u0441\u043A\u0430\u044E\u0442 \u0445\u0430\u043E\u0441-\u044D\u0444\u0444\u0435\u043A\u0442\u044B!",
    en: "Match card pairs for 2\u20136 players; streaks and traps trigger Chaos effects!"
  },
  rules: [
    {
      ru: "\u0417\u0430 \u0445\u043E\u0434 \u043E\u0442\u043A\u0440\u043E\u0439 2 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438. \u0421\u043E\u0432\u043F\u0430\u043B\u0430 \u043F\u0430\u0440\u0430 \u2014 \u043F\u043E\u043B\u0443\u0447\u0430\u0435\u0448\u044C +1 \u043E\u0447\u043A\u043E \u0438 \u0434\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u044B\u0439 \u0445\u043E\u0434.",
      en: "Flip 2 cards per turn. A matching pair grants +1 point and a bonus flip."
    },
    {
      ru: "\u0415\u0441\u043B\u0438 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438 \u043D\u0435 \u0441\u043E\u0432\u043F\u0430\u043B\u0438, \u043E\u043D\u0438 \u043D\u0435\u043D\u0430\u0434\u043E\u043B\u0433\u043E \u043E\u0441\u0442\u0430\u044E\u0442\u0441\u044F \u0432\u0438\u0434\u043D\u044B \u0432\u0441\u0435\u043C, \u0438 \u0445\u043E\u0434 \u043F\u0435\u0440\u0435\u0445\u043E\u0434\u0438\u0442 \u0434\u0430\u043B\u044C\u0448\u0435.",
      en: "Mismatched cards briefly stay visible to everyone before turning back down."
    }
  ],
  modeRules: {
    mode: {
      classic: [
        { ru: "\u041A\u043B\u0430\u0441\u0441\u0438\u043A\u0430: \u0442\u043E\u043B\u044C\u043A\u043E \u043F\u0430\u0440\u043D\u044B\u0435 \u0441\u0438\u043C\u0432\u043E\u043B\u044B, \u043F\u043E\u0431\u0435\u0436\u0434\u0430\u0435\u0442 \u0438\u0433\u0440\u043E\u043A \u0441 \u043C\u0430\u043A\u0441\u0438\u043C\u0443\u043C\u043E\u043C \u043F\u0430\u0440.", en: "Classic: only matching pairs; highest score wins." }
      ],
      traps: [
        { ru: "\u0421 \u043B\u043E\u0432\u0443\u0448\u043A\u0430\u043C\u0438: \u043D\u0430 \u043F\u043E\u043B\u0435 \u0441\u043F\u0440\u044F\u0442\u0430\u043D\u0430 \u043F\u0430\u0440\u0430 \u043A\u0430\u0440\u0442-\u0447\u0435\u0440\u0435\u043F\u043E\u0432 \u2014 \u043E\u0442\u043A\u0440\u044B\u0432 \u0435\u0451, \u0438\u0433\u0440\u043E\u043A \u0442\u0435\u0440\u044F\u0435\u0442 1 \u043E\u0447\u043A\u043E.", en: "Traps mode: a pair of skull trap cards is hidden \u2014 revealing one costs 1 point." }
      ]
    }
  },
  icon: "memory-duel",
  accentColor: ACCENT,
  minPlayers: 2,
  maxPlayers: 6,
  estimatedRounds: 12,
  surfaceRequirement: {
    kind: "grid",
    minRows: 6,
    maxRows: 10,
    minCols: 6,
    maxCols: 10,
    preferredRows: 8,
    preferredCols: 8,
    gridStyle: "plain"
  },
  settingsSchema: [
    {
      key: "mode",
      type: "select",
      label: { ru: "\u0420\u0435\u0436\u0438\u043C", en: "Mode" },
      defaultValue: "classic",
      options: [
        {
          value: "classic",
          label: { ru: "\u041A\u043B\u0430\u0441\u0441\u0438\u043A\u0430", en: "Classic" },
          description: { ru: "\u041E\u0431\u044B\u0447\u043D\u044B\u0439 \u043F\u043E\u0438\u0441\u043A \u043F\u0430\u0440", en: "Standard pair matching" }
        },
        {
          value: "traps",
          label: { ru: "\u0421 \u043B\u043E\u0432\u0443\u0448\u043A\u0430\u043C\u0438", en: "With traps" },
          description: { ru: "\u0421\u043F\u0440\u044F\u0442\u0430\u043D\u0430 \u043F\u0430\u0440\u0430 \u043B\u043E\u0432\u0443\u0448\u0435\u043A (-1 \u043E\u0447\u043A\u043E)", en: "Hidden trap pair (-1 point)" }
        }
      ]
    }
  ],
  switchCue: {
    sound: {
      id: "mem-switch",
      tones: [
        { freq: 466, endFreq: 587, durationMs: 80, wave: "triangle", gain: 0.08, filterHz: 1800 },
        { freq: 698, delayMs: 65, durationMs: 95, wave: "sine", gain: 0.06, filterHz: 2100 }
      ]
    },
    haptic: { pattern: [18], reason: "switch" }
  },
  createInitialState(ctx) {
    const rows = ctx.baseSurface.rows ?? 8;
    const cols = ctx.baseSurface.cols ?? 8;
    const areaSize = ctx.playerCount >= 4 && rows >= 6 && cols >= 6 ? 6 : 4;
    const offsetRow = Math.floor((rows - areaSize) / 2);
    const offsetCol = Math.floor((cols - areaSize) / 2);
    const mode = ctx.settings.mode === "traps" ? "traps" : "classic";
    const pairCount = areaSize * areaSize / 2;
    const pool = [];
    const trapPairs = mode === "traps" ? 1 : 0;
    for (let i = 0; i < pairCount - trapPairs; i += 1) {
      const sym = MEMORY_SYMBOLS[i % MEMORY_SYMBOLS.length];
      pool.push(sym, sym);
    }
    for (let i = 0; i < trapPairs; i += 1) {
      pool.push(MEMORY_TRAP_SYMBOL, MEMORY_TRAP_SYMBOL);
    }
    const shuffled = ctx.rng.shuffle(pool);
    const cards = [];
    const cellSeq = [];
    let k = 0;
    for (let r = 0; r < areaSize; r += 1) {
      for (let c = 0; c < areaSize; c += 1) {
        cards.push({
          row: offsetRow + r,
          col: offsetCol + c,
          symbol: shuffled[k++],
          matchedBy: null
        });
        cellSeq.push(ctx.actionSeq);
      }
    }
    return {
      playerCount: ctx.playerCount,
      mode,
      areaSize,
      offsetRow,
      offsetCol,
      rows,
      cols,
      turnSeat: 0,
      turnsInRound: 0,
      streak: 0,
      scores: Array(ctx.playerCount).fill(0),
      cards,
      cellSeq,
      flippedIndices: [],
      lastMismatch: [],
      finished: false,
      winnerSeat: null,
      seq: ctx.actionSeq
    };
  },
  projectState(state, _viewerSeat) {
    const flippedSet = new Set(state.flippedIndices);
    const peekMap = new Map(state.lastMismatch.map((m) => [m.idx, m.symbol]));
    const cards = state.cards.map((card, idx) => {
      if (card.matchedBy !== null) {
        return {
          row: card.row,
          col: card.col,
          state: "matched",
          symbol: card.symbol,
          matchedBy: card.matchedBy
        };
      }
      if (flippedSet.has(idx)) {
        return {
          row: card.row,
          col: card.col,
          state: "flipped",
          symbol: card.symbol,
          matchedBy: null
        };
      }
      const peekSym = peekMap.get(idx);
      if (peekSym !== void 0 && state.flippedIndices.length === 0) {
        return {
          row: card.row,
          col: card.col,
          state: "peek",
          symbol: peekSym,
          matchedBy: null
        };
      }
      return {
        row: card.row,
        col: card.col,
        state: "hidden",
        symbol: null,
        matchedBy: null
      };
    });
    return {
      playerCount: state.playerCount,
      mode: state.mode,
      rows: state.rows,
      cols: state.cols,
      turnSeat: state.turnSeat,
      turnsInRound: state.turnsInRound,
      streak: state.streak,
      scores: [...state.scores],
      cards,
      pairsLeft: countPairsLeft(state.cards),
      finished: state.finished,
      winnerSeat: state.winnerSeat,
      seq: state.seq
    };
  },
  getExpectedSeat(state) {
    return state.turnSeat;
  },
  getSummaryBadge(pub) {
    return {
      ru: `${pub.pairsLeft} \u043F\u0430\u0440`,
      en: `${pub.pairsLeft} left`
    };
  },
  getBoardItems(pub) {
    return pub.cards.map((c, idx) => ({
      row: c.row,
      col: c.col,
      gameId: "memory-duel",
      accentColor: ACCENT,
      kind: "card",
      ...c.matchedBy !== null ? { ownerSeat: c.matchedBy } : {},
      ...c.symbol ? { label: c.symbol } : {},
      lastTouchedSeq: c.state === "flipped" || c.state === "peek" ? (pub.seq || 1) + 1 : 1,
      phantomSlot: "topRight",
      variant: c.state
    }));
  },
  getTurnEntryCues(state, activeSeat, context) {
    if (state.finished || activeSeat !== state.turnSeat) return [];
    const pairsLeft = countPairsLeft(state.cards);
    if (pairsLeft !== 1) return [];
    const prevLeft = context?.prevState ? countPairsLeft(context.prevState.cards) : 0;
    if (!(context?.fromSwitch ?? true) && prevLeft === 1) return [];
    return [
      {
        gameId: "memory-duel",
        type: "finalPair",
        banner: {
          text: { ru: "\u041F\u041E\u0421\u041B\u0415\u0414\u041D\u042F\u042F \u041F\u0410\u0420\u0410!", en: "FINAL PAIR!" },
          color: ACCENT,
          style: "splash",
          tiltDeg: -4,
          durationMs: 840
        },
        sound: {
          id: "mem-final-pair",
          tones: [
            { freq: 523, durationMs: 85, wave: "triangle", gain: 0.1, filterHz: 1900 },
            { freq: 698, delayMs: 75, durationMs: 115, wave: "sine", gain: 0.1, filterHz: 2200 }
          ]
        },
        haptic: { pattern: [20, 20], reason: "threat" }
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
    if (act.type !== "flip") return { ok: false, error: "INVALID_ACTION" };
    const r = Number(act.row);
    const c = Number(act.col);
    const idx = state.cards.findIndex((card2) => card2.row === r && card2.col === c);
    if (idx === -1) return { ok: false, error: "INVALID_CARD" };
    if (state.cards[idx].matchedBy !== null) return { ok: false, error: "ALREADY_MATCHED" };
    if (state.flippedIndices.includes(idx)) return { ok: false, error: "ALREADY_FLIPPED" };
    const card = state.cards[idx];
    const nextCards = state.cards.map((x) => ({ ...x }));
    const nextCellSeq = [...state.cellSeq];
    nextCellSeq[idx] = ctx.actionSeq;
    const nextScores = [...state.scores];
    if (card.symbol === MEMORY_TRAP_SYMBOL) {
      nextScores[seat] = Math.max(0, nextScores[seat] - 1);
      const roundDone2 = state.turnsInRound + 1 >= state.playerCount;
      const nextState = {
        ...state,
        scores: nextScores,
        cellSeq: nextCellSeq,
        flippedIndices: [],
        lastMismatch: [{ idx, symbol: MEMORY_TRAP_SYMBOL }],
        turnSeat: (seat + 1) % state.playerCount,
        turnsInRound: roundDone2 ? 0 : state.turnsInRound + 1,
        streak: 0,
        seq: ctx.actionSeq
      };
      return {
        ok: true,
        state: nextState,
        roundCompleted: roundDone2,
        events: [{
          gameId: "memory-duel",
          type: "trap",
          seat,
          row: r,
          col: c,
          payload: { score: nextScores[seat] }
        }],
        cues: [
          {
            gameId: "memory-duel",
            type: "trap",
            banner: {
              text: { ru: "\u041B\u041E\u0412\u0423\u0428\u041A\u0410! -1", en: "TRAP! -1" },
              color: "#d44646",
              style: "splash",
              tiltDeg: 5,
              shake: true,
              durationMs: 920
            },
            sound: {
              id: "mem-trap",
              tones: [
                { freq: 210, endFreq: 110, durationMs: 180, wave: "sawtooth", gain: 0.1, filterHz: 680 },
                { freq: 155, endFreq: 85, delayMs: 120, durationMs: 200, wave: "triangle", gain: 0.11, filterHz: 520 }
              ]
            },
            haptic: { pattern: [40, 30, 45], reason: "impact" }
          }
        ]
      };
    }
    if (state.flippedIndices.length === 0) {
      return {
        ok: true,
        state: {
          ...state,
          cellSeq: nextCellSeq,
          flippedIndices: [idx],
          lastMismatch: [],
          seq: ctx.actionSeq
        },
        roundCompleted: false,
        events: [{ gameId: "memory-duel", type: "flip", seat, row: r, col: c }],
        cues: [
          {
            gameId: "memory-duel",
            type: "flip",
            sound: {
              id: "mem-flip",
              tones: [
                { freq: 520, endFreq: 680, durationMs: 55, wave: "sine", gain: 0.08, filterHz: 2e3 }
              ]
            }
          }
        ]
      };
    }
    const firstIdx = state.flippedIndices[0];
    const firstCard = nextCards[firstIdx];
    const matched = firstCard.symbol === card.symbol;
    if (matched) {
      firstCard.matchedBy = seat;
      nextCards[idx].matchedBy = seat;
      nextCellSeq[firstIdx] = ctx.actionSeq;
      nextScores[seat] += 1;
      const nextStreak = state.streak + 1;
      const nonTrapLeft = nextCards.some(
        (x) => x.matchedBy === null && x.symbol !== MEMORY_TRAP_SYMBOL
      );
      let winnerSeat = null;
      if (!nonTrapLeft) {
        const maxScore = Math.max(...nextScores);
        const leaders = nextScores.map((s, i) => s === maxScore ? i : -1).filter((i) => i >= 0);
        winnerSeat = leaders.length === 1 ? leaders[0] : null;
      }
      const pitchBoost = Math.min(nextStreak - 1, 4) * 55;
      const cues = [
        {
          gameId: "memory-duel",
          type: !nonTrapLeft ? "win" : "match",
          banner: {
            text: !nonTrapLeft ? { ru: "\u0412\u0421\u0415 \u041F\u0410\u0420\u042B!", en: "ALL MATCHED!" } : nextStreak >= 2 ? { ru: `\u0421\u0415\u0420\u0418\u042F \xD7${nextStreak}!`, en: `STREAK \xD7${nextStreak}!` } : { ru: "\u041F\u0410\u0420\u0410!", en: "MATCH!" },
            color: ACCENT,
            style: !nonTrapLeft || nextStreak >= 2 ? "splash" : "pill",
            tiltDeg: !nonTrapLeft ? -4 : 3,
            shake: !nonTrapLeft,
            durationMs: !nonTrapLeft ? 950 : 820
          },
          sound: {
            id: !nonTrapLeft ? "mem-win" : "mem-match",
            tones: !nonTrapLeft ? [
              { freq: 523, durationMs: 85, wave: "triangle", gain: 0.13, filterHz: 2200 },
              { freq: 659, delayMs: 80, durationMs: 95, wave: "triangle", gain: 0.13, filterHz: 2400 },
              { freq: 784, delayMs: 165, durationMs: 185, wave: "sine", gain: 0.14, filterHz: 2600 }
            ] : [
              { freq: 523 + pitchBoost, durationMs: 75, wave: "sine", gain: 0.12, filterHz: 2100 },
              { freq: 784 + pitchBoost, delayMs: 65, durationMs: 120, wave: "triangle", gain: 0.12, filterHz: 2400 }
            ]
          },
          haptic: { pattern: !nonTrapLeft ? [28, 30, 48] : [18, 16], reason: "impact" }
        }
      ];
      return {
        ok: true,
        state: {
          ...state,
          cards: nextCards,
          cellSeq: nextCellSeq,
          scores: nextScores,
          flippedIndices: [],
          lastMismatch: [],
          turnSeat: seat,
          turnsInRound: !nonTrapLeft ? 0 : state.turnsInRound,
          streak: nextStreak,
          finished: !nonTrapLeft,
          winnerSeat,
          seq: ctx.actionSeq
        },
        roundCompleted: !nonTrapLeft,
        ...!nonTrapLeft ? {
          outcome: {
            winnerSeat,
            reason: winnerSeat === null ? "DRAW" : "MOST_PAIRS",
            reasonText: winnerSeat === null ? { ru: "\u041D\u0438\u0447\u044C\u044F \u043F\u043E \u043F\u0430\u0440\u0430\u043C!", en: "Draw on pairs!" } : { ru: "\u0411\u043E\u043B\u044C\u0448\u0435 \u0432\u0441\u0435\u0433\u043E \u043D\u0430\u0439\u0434\u0435\u043D\u043D\u044B\u0445 \u043F\u0430\u0440!", en: "Most matched pairs!" }
          }
        } : {},
        events: [{
          gameId: "memory-duel",
          type: "match",
          seat,
          row: r,
          col: c,
          payload: { streak: nextStreak, score: nextScores[seat], symbol: card.symbol }
        }],
        cues
      };
    }
    const roundDone = state.turnsInRound + 1 >= state.playerCount;
    return {
      ok: true,
      state: {
        ...state,
        cellSeq: nextCellSeq,
        flippedIndices: [],
        lastMismatch: [
          { idx: firstIdx, symbol: firstCard.symbol },
          { idx, symbol: card.symbol }
        ],
        turnSeat: (seat + 1) % state.playerCount,
        turnsInRound: roundDone ? 0 : state.turnsInRound + 1,
        streak: 0,
        seq: ctx.actionSeq
      },
      roundCompleted: roundDone,
      events: [{ gameId: "memory-duel", type: "mismatch", seat, row: r, col: c }],
      cues: [
        {
          gameId: "memory-duel",
          type: "mismatch",
          sound: {
            id: "mem-miss",
            tones: [
              { freq: 300, endFreq: 220, durationMs: 85, wave: "triangle", gain: 0.08, filterHz: 950 },
              { freq: 220, endFreq: 175, delayMs: 70, durationMs: 100, wave: "sine", gain: 0.07, filterHz: 750 }
            ]
          }
        }
      ]
    };
  }
};

// metaboard-catalog/games/memory-duel/src/ui.ts
var MEMORY_ICON_SVG = '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="mbmembg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#876ce8"/><stop offset="100%" stop-color="#4e34a8"/></linearGradient></defs><rect x="3" y="3" width="34" height="34" rx="10" fill="url(#mbmembg)"/><g transform="rotate(-11 14 21)"><rect x="7.5" y="10" width="13.5" height="20" rx="3.2" fill="#3a247f" stroke="#c8baff" stroke-width="1.4"/><path d="M14.25 14L17.6 20L14.25 26L10.9 20Z" fill="#9c85f2" fill-opacity="0.72"/></g><g transform="rotate(9 25 20)"><rect x="18" y="9.5" width="14" height="20.5" rx="3.2" fill="#fffaf0" stroke="#f6c453" stroke-width="1.5"/><path d="M25 13.6L26.7 17.6L30.8 18.1L27.7 20.9L28.6 25L25 22.8L21.4 25L22.3 20.9L19.2 18.1L23.3 17.6Z" fill="#e8a825"/></g></svg>';
var SEAT_COLORS = [
  { bg: "#df5f43", border: "#8f2e18" },
  { bg: "#269486", border: "#14554d" },
  { bg: "#3b82c4", border: "#1f4f7d" },
  { bg: "#e8a825", border: "#946606" },
  { bg: "#c9528b", border: "#7f2852" },
  { bg: "#6f52d4", border: "#3f2a8c" }
];
var GLYPH_SVGS = {
  star: {
    color: "#e59a16",
    path: '<path d="M12 2.8l2.7 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.5 3 1.1-6.2L3 9.4l6.3-.9z"/>'
  },
  diamond: {
    color: "#3b82c4",
    path: '<path d="M12 2.5L20 12l-8 9.5L4 12z"/>'
  },
  heart: {
    color: "#df4f5c",
    path: '<path d="M12 20.3S4 15.2 4 9.2A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8 3.2c0 6-8 11.1-8 11.1z"/>'
  },
  moon: {
    color: "#5a50c4",
    path: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z"/>'
  },
  sun: {
    color: "#ea8c1a",
    path: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  },
  crown: {
    color: "#d99316",
    path: '<path d="M3 18h18l-1.5-9.5-4.5 4-3-6.5-3 6.5-4.5-4z"/>'
  },
  bolt: {
    color: "#e59d10",
    path: '<path d="M13.5 2L5 13h6l-1 9 8.5-11h-6z"/>'
  },
  leaf: {
    color: "#25966a",
    path: '<path d="M19.5 4.5C11 4.5 5 9.8 5 18.5c0 0 1-.5 2-1.5 5 0 12.5-3.5 12.5-12.5z"/><path d="M6 18L14 10" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'
  },
  anchor: {
    color: "#2f6f9f",
    path: '<circle cx="12" cy="5.5" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v12M8.5 11h7M5.5 14a6.5 6.5 0 0 0 13 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  },
  compass: {
    color: "#1f8a7d",
    path: '<circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.8 8.2l-2.4 5.2-5.2 2.4 2.4-5.2z"/>'
  },
  gem: {
    color: "#8f4cd9",
    path: '<path d="M6.5 4h11L21 9.5 12 20.5 3 9.5z"/><path d="M3 9.5h18" fill="none" stroke="#fff" stroke-opacity="0.55" stroke-width="1.5"/>'
  },
  flame: {
    color: "#e05734",
    path: '<path d="M12 2.5s6 5.2 6 10.6a6 6 0 0 1-12 0C6 10 8.5 7 9.5 6c0 2 1.2 3 1.2 3S12 6.8 12 2.5z"/>'
  },
  key: {
    color: "#b87d1a",
    path: '<circle cx="8" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 12h8.5M17.5 12v3.5M20 12v2.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
  },
  shield: {
    color: "#3466a8",
    path: '<path d="M12 3l7.5 3v5.5c0 4.6-3.1 8.4-7.5 9.8-4.4-1.4-7.5-5.2-7.5-9.8V6z"/>'
  },
  bell: {
    color: "#d48224",
    path: '<path d="M12 3.5a5.5 5.5 0 0 0-5.5 5.5v4.5L4.5 16h15l-2-2.5V9A5.5 5.5 0 0 0 12 3.5z"/><circle cx="12" cy="18.6" r="1.9"/>'
  },
  hourglass: {
    color: "#6b4cb8",
    path: '<path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 4.5 4.5 5.5 4.5 8.5s-4.5 4-4.5 8.5M16.5 3.5c0 4.5-4.5 5.5-4.5 8.5s4.5 4 4.5 8.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  },
  feather: {
    color: "#2d937e",
    path: '<path d="M19.5 4.5c-5 0-11 4.5-12.5 11.5l1.5 1.5c7-1.5 11.5-7.5 11-13z"/><path d="M4.5 19.5l9-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  },
  spiral: {
    color: "#c24d86",
    path: '<path d="M12 12m-1.5 0a1.5 1.5 0 1 0 3 0a3.5 3.5 0 1 0-7 0a5.5 5.5 0 1 0 11 0a7.5 7.5 0 1 0-15 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  },
  trap: {
    color: "#b92c2c",
    path: '<path d="M12 3a6.5 6.5 0 0 0-6.5 6.5c0 2.3 1.2 4.3 3 5.4V18h7v-3.1c1.8-1.1 3-3.1 3-5.4A6.5 6.5 0 0 0 12 3z"/><circle cx="9.6" cy="9.8" r="1.4" fill="#fff"/><circle cx="14.4" cy="9.8" r="1.4" fill="#fff"/><path d="M10.5 15v3M13.5 15v3" stroke="#fff" stroke-width="1.3"/>'
  }
};
function renderGlyphSvg(symbol, sizePx) {
  const glyph = GLYPH_SVGS[symbol] ?? GLYPH_SVGS.star;
  return `<svg viewBox="0 0 24 24" width="${sizePx}" height="${sizePx}" fill="${glyph.color}" color="${glyph.color}" aria-hidden="true">${glyph.path}</svg>`;
}
var MEMORY_STYLES = `
@keyframes mb-mem-flip {
  0% { transform: scaleX(0.15) scale(0.92); opacity: 0.7; }
  60% { transform: scaleX(1.06) scale(1.04); opacity: 1; }
  100% { transform: scaleX(1) scale(1.02); opacity: 1; }
}
.mb-mem-card {
  width: 88%;
  height: 88%;
  border-radius: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 3;
  border: 2px solid rgba(255, 255, 255, 0.78);
  transition: transform 160ms ease, background-color 160ms ease, box-shadow 160ms ease;
}
.mb-mem-unused {
  opacity: 0.32;
}
.mb-mem-card.is-hidden {
  background: linear-gradient(145deg, #7d62de 0%, #4b34a1 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 3px 0 rgba(36, 20, 89, 0.5);
}
.mb-mem-card.is-hidden::after {
  content: '';
  position: absolute;
  inset: 22%;
  border-radius: 4px;
  border: 1.5px solid rgba(255, 255, 255, 0.34);
  transform: rotate(45deg) scale(0.75);
}
.mb-mem-card.is-flipped {
  background: #fffdf8;
  border-color: #6f52d4;
  box-shadow: 0 4px 10px rgba(75, 52, 161, 0.28);
  animation: mb-mem-flip 230ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.mb-mem-card.is-peek {
  background: #fff1f1;
  border-color: #d44646;
  box-shadow: 0 0 0 2px rgba(212, 70, 70, 0.25);
  animation: mb-mem-flip 200ms ease-out both;
}
.mb-mem-card.is-matched {
  background: color-mix(in srgb, var(--mb-mem-seat, #6f52d4) 18%, var(--surface, #fff));
  border-color: var(--mb-mem-seat, #6f52d4);
  transform: scale(0.92);
  opacity: 0.88;
}
.mb-mem-card.is-ghost {
  width: 44%;
  height: 44%;
  box-shadow: none;
  border-width: 1.5px;
  animation: none;
}
.mb-mem-card.is-ghost::after {
  display: none;
}
.mb-mem-card svg {
  width: 66%;
  height: 66%;
  display: block;
}
.mb-mem-hud {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}
.mb-mem-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.78rem;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--surface-alt, rgba(0, 0, 0, 0.05));
  border: 1.5px solid var(--line, rgba(0, 0, 0, 0.12));
  color: var(--ink, #1f2436);
}
.mb-mem-pill.is-turn {
  border-color: var(--mb-mem-seat, #6f52d4);
  background: color-mix(in srgb, var(--mb-mem-seat, #6f52d4) 16%, var(--surface, #fff));
  box-shadow: inset 0 0 0 0.8px var(--mb-mem-seat, #6f52d4);
}
.mb-mem-dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  display: inline-block;
  border: 1.5px solid rgba(255, 255, 255, 0.85);
}
@media (prefers-reduced-motion: reduce) {
  .mb-mem-card.is-flipped, .mb-mem-card.is-peek { animation: none; }
}
`;
var memoryDuelUiPlugin = {
  id: "memory-duel",
  renderIcon(size = 24) {
    const wrap = document.createElement("span");
    wrap.className = "mb-game-emblem";
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.innerHTML = MEMORY_ICON_SVG.replace(
      "<svg ",
      `<svg width="${size}" height="${size}" aria-hidden="true" `
    );
    return wrap;
  },
  // Inner SVG primitives only (embedded inside backdrop.ts <g>)
  watermarkSvg: '<rect x="3" y="4" width="8.5" height="14" rx="2" transform="rotate(-8 7 11)" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="11.5" y="5" width="9" height="14.5" rx="2" transform="rotate(8 16 12)" stroke="none"/><path d="M16 9l1.3 2.5L20 12l-2.1 1.6.5 2.7-2.4-1.4-2.4 1.4.5-2.7L12 12l2.7-.5z" fill="#ffffff" fill-opacity="0.7" transform="rotate(8 16 12)"/>',
  getTurnDotStyle(seat) {
    return SEAT_COLORS[seat % SEAT_COLORS.length];
  },
  renderHud(ctx) {
    const pub = ctx.slot.publicState;
    const hud = document.createElement("div");
    hud.className = "mb-mem-hud";
    hud.dataset.showsTurn = "true";
    for (let seat = 0; seat < pub.playerCount; seat += 1) {
      const pill = document.createElement("span");
      const seatColor = SEAT_COLORS[seat % SEAT_COLORS.length].bg;
      pill.style.setProperty("--mb-mem-seat", seatColor);
      pill.className = `mb-mem-pill ${!pub.finished && seat === pub.turnSeat ? "is-turn" : ""}`;
      const dot = document.createElement("span");
      dot.className = "mb-mem-dot";
      dot.style.background = seatColor;
      const name = ctx.players?.[seat]?.nickname || (ctx.lang === "ru" ? `\u0418${seat + 1}` : `P${seat + 1}`);
      const txt = document.createElement("span");
      txt.textContent = `${name} ${pub.scores[seat] ?? 0}`;
      pill.append(dot, txt);
      hud.appendChild(pill);
    }
    return hud;
  },
  renderBoardItem(item, _isActive, isGhost) {
    const el = document.createElement("span");
    const st = item.variant || "hidden";
    el.className = `mb-mem-card is-${st}${isGhost ? " is-ghost" : ""}`;
    if (st === "matched" && item.ownerSeat !== void 0) {
      el.style.setProperty("--mb-mem-seat", SEAT_COLORS[item.ownerSeat % SEAT_COLORS.length].bg);
    }
    if (st !== "hidden" && item.label && !isGhost) {
      el.innerHTML = renderGlyphSvg(item.label, "24");
    }
    return el;
  },
  decorateActiveCell(cellEl, row, col, ctx) {
    const pub = ctx.slot.publicState;
    const hasCard = pub.cards.some((c) => c.row === row && c.col === col);
    if (!hasCard && cellEl.children.length === 0) {
      cellEl.classList.add("mb-mem-unused");
    }
  },
  onBoardCellClick(row, col, ctx) {
    if (!ctx.isMyTurn) return;
    const pub = ctx.slot.publicState;
    if (pub.finished) return;
    const card = pub.cards.find((c) => c.row === row && c.col === col);
    if (!card || card.state === "matched" || card.state === "flipped") return;
    ctx.sendAction({ type: "flip", row, col });
  },
  getStatusHint(ctx) {
    if (!ctx.isMyTurn) return null;
    return ctx.lang === "ru" ? "\u041E\u0442\u043A\u0440\u043E\u0439 2 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438" : "Flip 2 cards";
  }
};

// metaboard-catalog/games/memory-duel/src/interactions.ts
function gridSq(row, col) {
  return `${String.fromCharCode(65 + col)}${row + 1}`;
}
var C4_AXES = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1]
];
function c4HasFour(board, rows, cols, row, col, seat) {
  for (const [dr, dc] of C4_AXES) {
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
function buildMemoryChaosCue(type, title, detailTitle, detail, color, isTrap) {
  return {
    gameId: "memory-duel",
    type,
    timing: "immediate",
    banner: {
      text: title,
      detailTitle,
      detail,
      detailDurationMs: 4200,
      color,
      style: "splash",
      tiltDeg: isTrap ? 5 : -4,
      durationMs: 880
    },
    sound: {
      id: isTrap ? "ix-mem-trap-chaos" : "ix-mem-insight",
      tones: isTrap ? [
        { freq: 240, endFreq: 140, durationMs: 140, wave: "sawtooth", gain: 0.1, filterHz: 850 },
        { freq: 180, endFreq: 110, delayMs: 100, durationMs: 150, wave: "triangle", gain: 0.1, filterHz: 680 }
      ] : [
        { freq: 523, durationMs: 75, wave: "triangle", gain: 0.12, filterHz: 2100 },
        { freq: 698, delayMs: 65, durationMs: 90, wave: "triangle", gain: 0.12, filterHz: 2300 },
        { freq: 988, delayMs: 135, durationMs: 140, wave: "sine", gain: 0.13, filterHz: 2500 }
      ]
    },
    haptic: { pattern: isTrap ? [30, 24, 30] : [20, 22], reason: "impact" }
  };
}
var memoryInsightInteraction = {
  id: "memory-insight",
  name: { ru: "\u041F\u0430\u043C\u044F\u0442\u044C \u0440\u0430\u0437\u0432\u0435\u0434\u0447\u0438\u043A\u0430", en: "Scout Memory" },
  description: {
    ru: "\u0421\u0435\u0440\u0438\u044F \u0441\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u0439 (\u0438\u043B\u0438 \u043A\u0430\u0436\u0434\u0430\u044F 2-\u044F \u043F\u0430\u0440\u0430) \u0432 \u043C\u0435\u043C\u043E\u0440\u0438 \u043E\u0442\u043A\u0440\u044B\u0432\u0430\u0435\u0442 \u043A\u043B\u0435\u0442\u043A\u0443 \u0432 \u0441\u0430\u043F\u0451\u0440\u0435 \u0438\u043B\u0438 \u043F\u0443\u0441\u0442\u0443\u044E \u0432\u043E\u0434\u0443 \u0432 \u043C\u043E\u0440\u0441\u043A\u043E\u043C \u0431\u043E\u0435; \u043B\u043E\u0432\u0443\u0448\u043A\u0430 \u0441\u043D\u0438\u043C\u0430\u0435\u0442 \u043B\u0438\u0448\u043D\u044E\u044E \u0436\u0438\u0437\u043D\u044C \u0432 \u0441\u0430\u043F\u0451\u0440\u0435",
    en: "Matching streaks (or every 2nd pair) reveal a safe cell in Minesweeper or water in Battleship; a trap costs a spare Minesweeper life"
  },
  sourceGames: ["memory-duel"],
  targetGames: ["minesweeper", "battleship"],
  applyEvent(event, statesByGame, ctx) {
    if (event.gameId !== "memory-duel" || typeof event.seat !== "number") return { statesByGame, cues: [] };
    const row0 = typeof event.row === "number" ? event.row : 4;
    const col0 = typeof event.col === "number" ? event.col : 4;
    const mines = statesByGame.minesweeper;
    if (event.type === "trap") {
      if (mines && !mines.outcome && mines.mode === "lives3" && (mines.lives[event.seat] ?? 0) > 1) {
        const lives = [...mines.lives];
        lives[event.seat] -= 1;
        return {
          statesByGame: { ...statesByGame, minesweeper: { ...mines, lives } },
          cues: [buildMemoryChaosCue(
            "ixMemoryTrapLife",
            { ru: "\u041C\u0418\u041D\u0423\u0421 \u0416\u0418\u0417\u041D\u042C!", en: "LIFE LOST!" },
            { ru: "\u0425\u0430\u043E\u0441 \xB7 \u041F\u0430\u043C\u044F\u0442\u044C \u0440\u0430\u0437\u0432\u0435\u0434\u0447\u0438\u043A\u0430", en: "Chaos \xB7 Scout Memory" },
            {
              ru: `\u041B\u043E\u0432\u0443\u0448\u043A\u0430 \u0432 \u043C\u0435\u043C\u043E\u0440\u0438 \u0441\u043D\u044F\u043B\u0430 1 \u0436\u0438\u0437\u043D\u044C \u0443 \u0418${event.seat + 1} \u0432 \u0441\u0430\u043F\u0451\u0440\u0435`,
              en: `Memory trap removed 1 life from P${event.seat + 1} in Minesweeper`
            },
            "#d44646",
            true
          )]
        };
      }
      return { statesByGame, cues: [] };
    }
    if (event.type !== "match") return { statesByGame, cues: [] };
    const streak = Number(event.payload?.streak ?? 1);
    const score = Number(event.payload?.score ?? 0);
    if (streak < 2 && !(score > 0 && score % 2 === 0)) {
      return { statesByGame, cues: [] };
    }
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
          cues: [buildMemoryChaosCue(
            "ixMemoryInsight",
            { ru: "\u042F\u0421\u041D\u0410\u042F \u041F\u0410\u041C\u042F\u0422\u042C!", en: "SHARP MEMORY!" },
            { ru: "\u0425\u0430\u043E\u0441 \xB7 \u041F\u0430\u043C\u044F\u0442\u044C \u0440\u0430\u0437\u0432\u0435\u0434\u0447\u0438\u043A\u0430", en: "Chaos \xB7 Scout Memory" },
            {
              ru: `\u0412 \u0441\u0430\u043F\u0451\u0440\u0435 \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E \u043E\u0442\u043A\u0440\u044B\u0442\u0430 \u043A\u043B\u0435\u0442\u043A\u0430 ${sq}`,
              en: `Safely revealed cell ${sq} in Minesweeper`
            },
            "#6f52d4",
            false
          )]
        };
      }
    }
    const bs = statesByGame.battleship;
    if (bs && !bs.outcome && bs.phase === "battle" && event.seat < 2) {
      const bIdx = bs.mode === "arena" ? 0 : event.seat === 0 ? 1 : 0;
      const sea = bs.boards[bIdx];
      const candidates = [];
      for (let r = 0; r < bs.rows; r += 1) {
        for (let c = 0; c < bs.cols; c += 1) {
          const cell = sea[r][c];
          if (!cell.shot && !cell.hasShip && !cell.radarWater) {
            candidates.push([Math.abs(r - row0) + Math.abs(c - col0), r, c]);
          }
        }
      }
      if (candidates.length > 0) {
        candidates.sort((a, b) => a[0] - b[0]);
        const [, rr, rc] = candidates[0];
        const boards = bs.boards.map(
          (b, i) => i === bIdx ? b.map((row) => row.map((cell) => ({ ...cell }))) : b
        );
        boards[bIdx][rr][rc].radarWater = true;
        boards[bIdx][rr][rc].lastTouchedSeq = ctx.actionSeq;
        const sq = gridSq(rr, rc);
        return {
          statesByGame: { ...statesByGame, battleship: { ...bs, boards } },
          cues: [buildMemoryChaosCue(
            "ixMemoryInsight",
            { ru: "\u042F\u0421\u041D\u0410\u042F \u041F\u0410\u041C\u042F\u0422\u042C!", en: "SHARP MEMORY!" },
            { ru: "\u0425\u0430\u043E\u0441 \xB7 \u041F\u0430\u043C\u044F\u0442\u044C \u0440\u0430\u0437\u0432\u0435\u0434\u0447\u0438\u043A\u0430", en: "Chaos \xB7 Scout Memory" },
            {
              ru: `\u0412 \u043C\u043E\u0440\u0441\u043A\u043E\u043C \u0431\u043E\u0435 \u043E\u0442\u043C\u0435\u0447\u0435\u043D\u0430 \u043F\u0443\u0441\u0442\u0430\u044F \u0432\u043E\u0434\u0430 \u043D\u0430 ${sq}`,
              en: `Marked safe water at ${sq} in Battleship`
            },
            "#6f52d4",
            false
          )]
        };
      }
    }
    return { statesByGame, cues: [] };
  }
};
var memoryEchoShiftInteraction = {
  id: "memory-echo-shift",
  name: { ru: "\u042D\u0445\u043E \u043F\u0430\u043C\u044F\u0442\u0438", en: "Memory Echo" },
  description: {
    ru: "\u0421\u0435\u0440\u0438\u044F \u0441\u043E\u0432\u043F\u0430\u0434\u0435\u043D\u0438\u0439 (\u0438\u043B\u0438 \u043A\u0430\u0436\u0434\u0430\u044F 2-\u044F \u043F\u0430\u0440\u0430) \u0432 \u043C\u0435\u043C\u043E\u0440\u0438 \u0441\u0431\u0440\u0430\u0441\u044B\u0432\u0430\u0435\u0442 \u0431\u043E\u043D\u0443\u0441-\u0444\u0438\u0448\u043A\u0443 \u0432 \xAB\u0427\u0435\u0442\u044B\u0440\u0435 \u0432 \u0440\u044F\u0434\xBB \u0438\u043B\u0438 \u0434\u0432\u0438\u0433\u0430\u0435\u0442 \u0444\u0438\u0448\u043A\u0443 \u0432 \xAB\u0423\u0433\u043E\u043B\u043A\u0430\u0445\xBB; \u043B\u043E\u0432\u0443\u0448\u043A\u0430 \u0438\u0433\u0440\u0430\u0435\u0442 \u043F\u0440\u043E\u0442\u0438\u0432 \u0432\u0430\u0441",
    en: "Matching streaks (or every 2nd pair) drop a bonus disc in Connect Four or advance a Corners piece; traps backfire"
  },
  sourceGames: ["memory-duel"],
  targetGames: ["connect-four", "corners"],
  applyEvent(event, statesByGame, ctx) {
    if (event.gameId !== "memory-duel" || typeof event.seat !== "number" || event.seat >= 2) {
      return { statesByGame, cues: [] };
    }
    const isTrap = event.type === "trap";
    if (!isTrap && event.type !== "match") {
      return { statesByGame, cues: [] };
    }
    if (!isTrap) {
      const streak = Number(event.payload?.streak ?? 1);
      const score = Number(event.payload?.score ?? 0);
      if (streak < 2 && !(score > 0 && score % 2 === 0)) {
        return { statesByGame, cues: [] };
      }
    }
    const col0 = typeof event.col === "number" ? event.col : 3;
    const c4 = statesByGame["connect-four"];
    if (c4 && !c4.finished) {
      const discSeat = isTrap ? 1 - event.seat : event.seat;
      const colOrder = Array.from({ length: c4.cols }, (_, c) => c).sort(
        (a, b) => Math.abs(a - col0) - Math.abs(b - col0)
      );
      const emptyCount = c4.board.filter((v) => v === null).length;
      if (emptyCount >= 2) {
        for (const col of colOrder) {
          let dropRow = -1;
          for (let r = c4.rows - 1; r >= 0; r -= 1) {
            if (c4.board[r * c4.cols + col] === null) {
              dropRow = r;
              break;
            }
          }
          if (dropRow === -1) continue;
          const nextBoard = [...c4.board];
          nextBoard[dropRow * c4.cols + col] = discSeat;
          if (c4HasFour(nextBoard, c4.rows, c4.cols, dropRow, col, discSeat)) continue;
          const nextCellSeq = Array.isArray(c4.cellSeq) ? [...c4.cellSeq] : Array(c4.rows * c4.cols).fill(c4.seq || 1);
          nextCellSeq[dropRow * c4.cols + col] = ctx.actionSeq;
          const sq = gridSq(dropRow, col);
          return {
            statesByGame: {
              ...statesByGame,
              "connect-four": {
                ...c4,
                board: nextBoard,
                cellSeq: nextCellSeq,
                lastMove: { row: dropRow, col },
                seq: ctx.actionSeq
              }
            },
            cues: [buildMemoryChaosCue(
              "ixMemoryEchoC4",
              isTrap ? { ru: "\u0428\u0422\u0420\u0410\u0424 \u0412 \u0420\u042F\u0414!", en: "PENALTY DROP!" } : { ru: "\u042D\u0425\u041E \u0424\u0418\u0428\u041A\u0410!", en: "ECHO DISC!" },
              { ru: "\u0425\u0430\u043E\u0441 \xB7 \u042D\u0445\u043E \u043F\u0430\u043C\u044F\u0442\u0438", en: "Chaos \xB7 Memory Echo" },
              isTrap ? {
                ru: `\u041B\u043E\u0432\u0443\u0448\u043A\u0430 \u0441\u0431\u0440\u043E\u0441\u0438\u043B\u0430 \u0444\u0438\u0448\u043A\u0443 \u0418${discSeat + 1} \u0432 \xAB\u0427\u0435\u0442\u044B\u0440\u0435 \u0432 \u0440\u044F\u0434\xBB \u043D\u0430 ${sq}`,
                en: `Memory trap dropped a P${discSeat + 1} disc in Connect Four at ${sq}`
              } : {
                ru: `\u0412 \xAB\u0427\u0435\u0442\u044B\u0440\u0435 \u0432 \u0440\u044F\u0434\xBB \u0434\u043E\u0431\u0430\u0432\u043B\u0435\u043D\u0430 \u0431\u043E\u043D\u0443\u0441\u043D\u0430\u044F \u0444\u0438\u0448\u043A\u0430 \u0418${discSeat + 1} \u043D\u0430 ${sq}`,
                en: `Dropped a bonus P${discSeat + 1} disc in Connect Four at ${sq}`
              },
              isTrap ? "#d44646" : "#6f52d4",
              isTrap
            )]
          };
        }
      }
    }
    const crn = statesByGame.corners;
    if (crn && !crn.finished) {
      const seat = event.seat;
      const goalR = seat === 0 ? 0 : crn.rows - 1;
      const goalC = seat === 0 ? 0 : crn.cols - 1;
      const h = crn.size === "2x3" ? 2 : 3;
      const homeTarget = h * 3;
      const inGoal = (r, c) => seat === 0 ? r < h && c < 3 : r >= crn.rows - h && c >= crn.cols - 3;
      let curGoalCount = 0;
      for (let r = 0; r < crn.rows; r += 1) {
        for (let c = 0; c < crn.cols; c += 1) {
          if (crn.board[r * crn.cols + c] === seat && inGoal(r, c)) curGoalCount += 1;
        }
      }
      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      for (let r = 0; r < crn.rows; r += 1) {
        for (let c = 0; c < crn.cols; c += 1) {
          if (crn.board[r * crn.cols + c] !== seat) continue;
          if (!isTrap && inGoal(r, c)) continue;
          const curDist = Math.abs(r - goalR) + Math.abs(c - goalC);
          for (const [dr, dc] of dirs) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nc < 0 || nr >= crn.rows || nc >= crn.cols) continue;
            if (crn.board[nr * crn.cols + nc] !== null) continue;
            const nextDist = Math.abs(nr - goalR) + Math.abs(nc - goalC);
            if (!isTrap && nextDist >= curDist) continue;
            if (isTrap && nextDist <= curDist) continue;
            const entersGoal = !inGoal(r, c) && inGoal(nr, nc);
            if (entersGoal && curGoalCount + 1 >= homeTarget) continue;
            const nextBoard = [...crn.board];
            nextBoard[r * crn.cols + c] = null;
            nextBoard[nr * crn.cols + nc] = seat;
            const nextCellSeq = Array.isArray(crn.cellSeq) ? [...crn.cellSeq] : Array(crn.rows * crn.cols).fill(crn.seq || 1);
            nextCellSeq[r * crn.cols + c] = 0;
            nextCellSeq[nr * crn.cols + nc] = ctx.actionSeq;
            const fromSq = gridSq(r, c);
            const toSq = gridSq(nr, nc);
            return {
              statesByGame: {
                ...statesByGame,
                corners: {
                  ...crn,
                  board: nextBoard,
                  cellSeq: nextCellSeq,
                  lastMove: { from: { row: r, col: c }, to: { row: nr, col: nc }, jumps: 0 },
                  seq: ctx.actionSeq
                }
              },
              cues: [buildMemoryChaosCue(
                "ixMemoryEchoCorners",
                isTrap ? { ru: "\u041E\u0422\u041A\u0410\u0422 \u0423\u0413\u041E\u041B\u041A\u041E\u0412!", en: "PUSHED BACK!" } : { ru: "\u0420\u042B\u0412\u041E\u041A \u041F\u0410\u041C\u042F\u0422\u0418!", en: "MEMORY PUSH!" },
                { ru: "\u0425\u0430\u043E\u0441 \xB7 \u042D\u0445\u043E \u043F\u0430\u043C\u044F\u0442\u0438", en: "Chaos \xB7 Memory Echo" },
                isTrap ? {
                  ru: `\u041B\u043E\u0432\u0443\u0448\u043A\u0430 \u043E\u0442\u043A\u0430\u0442\u0438\u043B\u0430 \u0444\u0438\u0448\u043A\u0443 \u0418${seat + 1} \u0432 \xAB\u0423\u0433\u043E\u043B\u043A\u0430\u0445\xBB (${fromSq} \u043D\u0430 ${toSq})`,
                  en: `Memory trap pushed P${seat + 1}'s Corners piece from ${fromSq} to ${toSq}`
                } : {
                  ru: `\u0412 \xAB\u0423\u0433\u043E\u043B\u043A\u0430\u0445\xBB \u0444\u0438\u0448\u043A\u0430 \u0418${seat + 1} \u0441\u0434\u0432\u0438\u043D\u0443\u043B\u0430\u0441\u044C \u0432\u043F\u0435\u0440\u0451\u0434 (${fromSq} \u043D\u0430 ${toSq})`,
                  en: `Advanced P${seat + 1}'s Corners piece from ${fromSq} to ${toSq}`
                },
                isTrap ? "#d44646" : "#6f52d4",
                isTrap
              )]
            };
          }
        }
      }
    }
    return { statesByGame, cues: [] };
  }
};

// metaboard-catalog/games/memory-duel/src/index.ts
var index_default = {
  module: memoryDuelModule,
  ui: memoryDuelUiPlugin,
  styles: MEMORY_STYLES,
  interactions: [memoryInsightInteraction, memoryEchoShiftInteraction]
};
export {
  index_default as default,
  memoryDuelModule,
  memoryDuelUiPlugin,
  memoryEchoShiftInteraction,
  memoryInsightInteraction
};
