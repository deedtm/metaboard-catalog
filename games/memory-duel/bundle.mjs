// metaboard-catalog/games/memory-duel/src/game.ts
var SYMBOLS = [
  "\u2605",
  "\u25C6",
  "\u25CF",
  "\u25B2",
  "\u2665",
  "\u2663",
  "\u2660",
  "\u2666",
  "\u2600",
  "\u263E",
  "\u26A1",
  "\u273F",
  "\u266A",
  "\u25C8",
  "\u2B22",
  "\u271A",
  "\u2756",
  "\u2726"
];
var TRAP_SYMBOL = "\u2620";
var memoryDuelModule = {
  id: "memory-duel",
  name: { ru: "\u041C\u0435\u043C\u043E\u0440\u0438-\u0434\u0443\u044D\u043B\u044C", en: "Memory Duel" },
  description: {
    ru: "\u041E\u0442\u043A\u0440\u044B\u0432\u0430\u0439 \u043F\u0430\u0440\u044B \u043A\u0430\u0440\u0442\u043E\u0447\u0435\u043A \u043D\u0430 2\u20136 \u0438\u0433\u0440\u043E\u043A\u043E\u0432; \u0432 \u0440\u0435\u0436\u0438\u043C\u0435 \u0441 \u043B\u043E\u0432\u0443\u0448\u043A\u0430\u043C\u0438 \u043C\u043E\u0436\u043D\u043E \u043F\u043E\u0442\u0435\u0440\u044F\u0442\u044C \u043E\u0447\u043A\u043E!",
    en: "Match hidden card pairs for 2\u20136 players; trap cards deduct a point!"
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
        { ru: "\u0421 \u043B\u043E\u0432\u0443\u0448\u043A\u0430\u043C\u0438: \u043D\u0430 \u043F\u043E\u043B\u0435 \u0441\u043F\u0440\u044F\u0442\u0430\u043D\u0430 \u043F\u0430\u0440\u0430 \u043A\u0430\u0440\u0442 \xAB\u2620\xBB \u2014 \u043E\u0442\u043A\u0440\u044B\u0432 \u0435\u0451, \u0438\u0433\u0440\u043E\u043A \u0442\u0435\u0440\u044F\u0435\u0442 1 \u043E\u0447\u043A\u043E.", en: 'Traps mode: a pair of "\u2620" trap cards is hidden \u2014 revealing one costs 1 point.' }
      ]
    }
  },
  icon: "memory-duel",
  accentColor: "#6f52d4",
  minPlayers: 2,
  maxPlayers: 6,
  estimatedRounds: 16,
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
          description: { ru: "\u0421\u043F\u0440\u044F\u0442\u0430\u043D\u0430 \u043F\u0430\u0440\u0430 \xAB\u2620\xBB (-1 \u043E\u0447\u043A\u043E)", en: 'Hidden "\u2620" pair (-1 point)' }
        }
      ]
    }
  ],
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
      const sym = SYMBOLS[i % SYMBOLS.length];
      pool.push(sym, sym);
    }
    for (let i = 0; i < trapPairs; i += 1) {
      pool.push(TRAP_SYMBOL, TRAP_SYMBOL);
    }
    const shuffled = ctx.rng.shuffle(pool);
    const cards = [];
    let k = 0;
    for (let r = 0; r < areaSize; r += 1) {
      for (let c = 0; c < areaSize; c += 1) {
        cards.push({
          row: offsetRow + r,
          col: offsetCol + c,
          symbol: shuffled[k++],
          matchedBy: null
        });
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
      scores: Array(ctx.playerCount).fill(0),
      cards,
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
    let pairsLeft = 0;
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
      if (card.symbol !== TRAP_SYMBOL) pairsLeft += 0.5;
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
      scores: [...state.scores],
      cards,
      pairsLeft: Math.round(pairsLeft),
      finished: state.finished,
      winnerSeat: state.winnerSeat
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
    return pub.cards.map((c) => ({
      row: c.row,
      col: c.col,
      gameId: "memory-duel",
      accentColor: "#6f52d4",
      kind: "card",
      ...c.matchedBy !== null ? { ownerSeat: c.matchedBy } : {},
      ...c.symbol ? { label: c.symbol } : {},
      lastTouchedSeq: c.state === "flipped" || c.state === "peek" ? 2 : 1,
      phantomSlot: "topRight",
      variant: c.state
    }));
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
    const nextScores = [...state.scores];
    const cues = [];
    if (card.symbol === TRAP_SYMBOL) {
      nextScores[seat] = Math.max(0, nextScores[seat] - 1);
      const nextState = {
        ...state,
        scores: nextScores,
        flippedIndices: [],
        lastMismatch: [{ idx, symbol: TRAP_SYMBOL }],
        turnSeat: (seat + 1) % state.playerCount,
        seq: ctx.actionSeq
      };
      return {
        ok: true,
        state: nextState,
        roundCompleted: true,
        events: [{ gameId: "memory-duel", type: "trap", seat, row: r, col: c }],
        cues: [
          {
            gameId: "memory-duel",
            type: "trap",
            banner: {
              text: { ru: "\u041B\u041E\u0412\u0423\u0428\u041A\u0410! -1", en: "TRAP! -1" },
              color: "#d44646",
              style: "splash",
              shake: true,
              durationMs: 900
            },
            haptic: { pattern: [40, 30, 40], reason: "impact" }
          }
        ]
      };
    }
    if (state.flippedIndices.length === 0) {
      return {
        ok: true,
        state: {
          ...state,
          flippedIndices: [idx],
          lastMismatch: [],
          seq: ctx.actionSeq
        },
        roundCompleted: false,
        events: [{ gameId: "memory-duel", type: "flip", seat, row: r, col: c }],
        cues: []
      };
    }
    const firstIdx = state.flippedIndices[0];
    const firstCard = nextCards[firstIdx];
    const matched = firstCard.symbol === card.symbol;
    if (matched) {
      firstCard.matchedBy = seat;
      nextCards[idx].matchedBy = seat;
      nextScores[seat] += 1;
      const nonTrapLeft = nextCards.some(
        (x) => x.matchedBy === null && x.symbol !== TRAP_SYMBOL
      );
      let winnerSeat = null;
      if (!nonTrapLeft) {
        const maxScore = Math.max(...nextScores);
        const leaders = nextScores.map((s, i) => s === maxScore ? i : -1).filter((i) => i >= 0);
        winnerSeat = leaders.length === 1 ? leaders[0] : null;
      }
      cues.push({
        gameId: "memory-duel",
        type: matched && !nonTrapLeft ? "win" : "match",
        banner: {
          text: !nonTrapLeft ? { ru: "\u0412\u0421\u0415 \u041F\u0410\u0420\u042B!", en: "ALL MATCHED!" } : { ru: `\u041F\u0410\u0420\u0410 ${card.symbol}!`, en: `MATCH ${card.symbol}!` },
          color: "#6f52d4",
          style: !nonTrapLeft ? "splash" : "pill",
          shake: !nonTrapLeft,
          durationMs: 850
        },
        sound: {
          id: "memory-match",
          tones: [
            { freq: 523, durationMs: 80, wave: "sine", gain: 0.12 },
            { freq: 784, durationMs: 120, delayMs: 65, wave: "triangle", gain: 0.12 }
          ]
        }
      });
      return {
        ok: true,
        state: {
          ...state,
          cards: nextCards,
          scores: nextScores,
          flippedIndices: [],
          lastMismatch: [],
          turnSeat: seat,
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
        events: [{ gameId: "memory-duel", type: "match", seat, row: r, col: c }],
        cues
      };
    }
    return {
      ok: true,
      state: {
        ...state,
        flippedIndices: [],
        lastMismatch: [
          { idx: firstIdx, symbol: firstCard.symbol },
          { idx, symbol: card.symbol }
        ],
        turnSeat: (seat + 1) % state.playerCount,
        seq: ctx.actionSeq
      },
      roundCompleted: true,
      events: [{ gameId: "memory-duel", type: "mismatch", seat, row: r, col: c }],
      cues: []
    };
  }
};

// metaboard-catalog/games/memory-duel/src/ui.ts
var MEMORY_ICON_SVG = '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="3" width="34" height="34" rx="9" fill="#6f52d4"/><rect x="8" y="10" width="11" height="20" rx="3" fill="#fff" opacity="0.92"/><rect x="21" y="10" width="11" height="20" rx="3" fill="#f6c453"/><text x="13.5" y="24" text-anchor="middle" font-size="11" font-weight="900" fill="#6f52d4">?</text><text x="26.5" y="24" text-anchor="middle" font-size="11" font-weight="900" fill="#1f2436">\u2605</text></svg>';
var MEMORY_STYLES = `
.mem-card {
  width: 82%;
  height: 82%;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: clamp(1rem, 3.2vw, 1.45rem);
  font-weight: 900;
  border: 2px solid rgba(255,255,255,0.6);
  transition: transform 160ms ease, background-color 160ms ease;
}
.mem-card.is-hidden {
  background: linear-gradient(145deg, #6f52d4, #4b34a1);
  color: rgba(255,255,255,0.72);
  box-shadow: 0 3px 0 rgba(36, 20, 89, 0.45);
}
.mem-card.is-flipped {
  background: #fffdf8;
  color: #1f2436;
  border-color: #6f52d4;
  transform: scale(1.06);
}
.mem-card.is-peek {
  background: #fde8e8;
  color: #a82e2e;
  border-color: #d44646;
  opacity: 0.92;
}
.mem-card.is-matched {
  background: rgba(111, 82, 212, 0.2);
  color: var(--ink, #1f2436);
  border-color: transparent;
  transform: scale(0.92);
}
.mem-card.is-ghost {
  width: 44%;
  height: 44%;
  font-size: 0.7rem;
  box-shadow: none;
}
.mem-hud {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}
.mem-score-pill {
  font-size: 0.78rem;
  font-weight: 900;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--surface-alt, rgba(0,0,0,0.06));
  border: 1.5px solid var(--line, rgba(0,0,0,0.12));
  color: var(--ink, #1f2436);
}
.mem-score-pill.is-turn {
  border-color: #6f52d4;
  background: rgba(111, 82, 212, 0.16);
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
      `<svg width="${size}" height="${size}" `
    );
    return wrap;
  },
  watermarkSvg: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/></svg>',
  renderHud(ctx) {
    const pub = ctx.slot.publicState;
    const hud = document.createElement("div");
    hud.className = "mem-hud";
    for (let seat = 0; seat < pub.playerCount; seat += 1) {
      const pill = document.createElement("span");
      pill.className = `mem-score-pill ${seat === pub.turnSeat ? "is-turn" : ""}`;
      const name = ctx.players?.[seat]?.nickname ?? `P${seat + 1}`;
      pill.textContent = `${name}: ${pub.scores[seat] ?? 0}`;
      hud.appendChild(pill);
    }
    return hud;
  },
  renderBoardItem(item, _isActive, isGhost) {
    const el = document.createElement("span");
    const st = item.variant || "hidden";
    el.className = `mem-card is-${st}${isGhost ? " is-ghost" : ""}`;
    if (st === "hidden") {
      el.textContent = isGhost ? "" : "?";
    } else {
      el.textContent = item.label || "";
    }
    if (st === "matched" && item.ownerSeat !== void 0) {
      el.style.borderColor = `var(--p${item.ownerSeat}, #6f52d4)`;
    }
    return el;
  },
  onBoardCellClick(row, col, ctx) {
    if (!ctx.isMyTurn) return;
    const pub = ctx.slot.publicState;
    const card = pub.cards.find((c) => c.row === row && c.col === col);
    if (!card || card.state === "matched" || card.state === "flipped") return;
    ctx.sendAction({ type: "flip", row, col });
  },
  getStatusHint(ctx) {
    if (!ctx.isMyTurn) return null;
    return ctx.lang === "ru" ? "\u041E\u0442\u043A\u0440\u043E\u0439 2 \u043A\u0430\u0440\u0442\u043E\u0447\u043A\u0438" : "Flip 2 cards";
  }
};

// metaboard-catalog/games/memory-duel/src/index.ts
var index_default = {
  module: memoryDuelModule,
  ui: memoryDuelUiPlugin,
  styles: MEMORY_STYLES,
  interactions: []
};
export {
  index_default as default,
  memoryDuelModule,
  memoryDuelUiPlugin
};
