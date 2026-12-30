/**
 * Level 3 (Advanced) MetaBoard reference game: Memory Duel ("Мемори-дуэль").
 * Demonstrates: 2–6 players, STRICT server-side secret hiding (projectState never
 * leaks face-down symbols to players or spectators), modes (classic / traps),
 * bonus turn on match, last-mismatch peek, custom multi-player HUD, rich cues.
 */

export type MemoryMode = 'classic' | 'traps';

export interface MemoryCardSecret {
  row: number;
  col: number;
  symbol: string;
  matchedBy: number | null;
}

export interface MemoryCardPublic {
  row: number;
  col: number;
  state: 'hidden' | 'flipped' | 'matched' | 'peek';
  symbol: string | null;
  matchedBy: number | null;
}

export interface MemoryState {
  playerCount: number;
  mode: MemoryMode;
  areaSize: 4 | 6;
  offsetRow: number;
  offsetCol: number;
  rows: number;
  cols: number;
  turnSeat: number;
  scores: number[];
  cards: MemoryCardSecret[];
  flippedIndices: number[];
  lastMismatch: Array<{ idx: number; symbol: string }>;
  finished: boolean;
  winnerSeat: number | null;
  seq: number;
}

export interface MemoryPublicState {
  playerCount: number;
  mode: MemoryMode;
  rows: number;
  cols: number;
  turnSeat: number;
  scores: number[];
  cards: MemoryCardPublic[];
  pairsLeft: number;
  finished: boolean;
  winnerSeat: number | null;
}

const SYMBOLS = [
  '★', '◆', '●', '▲', '♥', '♣', '♠', '♦', '☀',
  '☾', '⚡', '✿', '♪', '◈', '⬢', '✚', '❖', '✦'
];
const TRAP_SYMBOL = '☠';

export const memoryDuelModule = {
  id: 'memory-duel',
  name: { ru: 'Мемори-дуэль', en: 'Memory Duel' },
  description: {
    ru: 'Открывай пары карточек на 2–6 игроков; в режиме с ловушками можно потерять очко!',
    en: 'Match hidden card pairs for 2–6 players; trap cards deduct a point!'
  },
  rules: [
    {
      ru: 'За ход открой 2 карточки. Совпала пара — получаешь +1 очко и дополнительный ход.',
      en: 'Flip 2 cards per turn. A matching pair grants +1 point and a bonus flip.'
    },
    {
      ru: 'Если карточки не совпали, они ненадолго остаются видны всем, и ход переходит дальше.',
      en: 'Mismatched cards briefly stay visible to everyone before turning back down.'
    }
  ],
  modeRules: {
    mode: {
      classic: [
        { ru: 'Классика: только парные символы, побеждает игрок с максимумом пар.', en: 'Classic: only matching pairs; highest score wins.' }
      ],
      traps: [
        { ru: 'С ловушками: на поле спрятана пара карт «☠» — открыв её, игрок теряет 1 очко.', en: 'Traps mode: a pair of "☠" trap cards is hidden — revealing one costs 1 point.' }
      ]
    }
  },
  icon: 'memory-duel',
  accentColor: '#6f52d4',
  minPlayers: 2,
  maxPlayers: 6,
  estimatedRounds: 16,
  surfaceRequirement: {
    kind: 'grid' as const,
    minRows: 6,
    maxRows: 10,
    minCols: 6,
    maxCols: 10,
    preferredRows: 8,
    preferredCols: 8,
    gridStyle: 'plain' as const
  },
  settingsSchema: [
    {
      key: 'mode',
      type: 'select' as const,
      label: { ru: 'Режим', en: 'Mode' },
      defaultValue: 'classic',
      options: [
        {
          value: 'classic',
          label: { ru: 'Классика', en: 'Classic' },
          description: { ru: 'Обычный поиск пар', en: 'Standard pair matching' }
        },
        {
          value: 'traps',
          label: { ru: 'С ловушками', en: 'With traps' },
          description: { ru: 'Спрятана пара «☠» (-1 очко)', en: 'Hidden "☠" pair (-1 point)' }
        }
      ]
    }
  ],

  createInitialState(ctx: {
    playerCount: number;
    settings: Record<string, unknown>;
    baseSurface: { kind: string; rows?: number; cols?: number };
    rng: { shuffle<T>(arr: readonly T[]): T[] };
    actionSeq: number;
  }): MemoryState {
    const rows = ctx.baseSurface.rows ?? 8;
    const cols = ctx.baseSurface.cols ?? 8;
    const areaSize: 4 | 6 = ctx.playerCount >= 4 && rows >= 6 && cols >= 6 ? 6 : 4;
    const offsetRow = Math.floor((rows - areaSize) / 2);
    const offsetCol = Math.floor((cols - areaSize) / 2);
    const mode: MemoryMode = ctx.settings.mode === 'traps' ? 'traps' : 'classic';
    const pairCount = (areaSize * areaSize) / 2;

    const pool: string[] = [];
    const trapPairs = mode === 'traps' ? 1 : 0;
    for (let i = 0; i < pairCount - trapPairs; i += 1) {
      const sym = SYMBOLS[i % SYMBOLS.length];
      pool.push(sym, sym);
    }
    for (let i = 0; i < trapPairs; i += 1) {
      pool.push(TRAP_SYMBOL, TRAP_SYMBOL);
    }
    const shuffled = ctx.rng.shuffle(pool);

    const cards: MemoryCardSecret[] = [];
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

  projectState(state: MemoryState, _viewerSeat: number | 'spectator'): MemoryPublicState {
    const flippedSet = new Set(state.flippedIndices);
    const peekMap = new Map(state.lastMismatch.map((m) => [m.idx, m.symbol]));
    let pairsLeft = 0;

    const cards: MemoryCardPublic[] = state.cards.map((card, idx) => {
      if (card.matchedBy !== null) {
        return {
          row: card.row,
          col: card.col,
          state: 'matched',
          symbol: card.symbol,
          matchedBy: card.matchedBy
        };
      }
      if (card.symbol !== TRAP_SYMBOL) pairsLeft += 0.5;
      if (flippedSet.has(idx)) {
        return {
          row: card.row,
          col: card.col,
          state: 'flipped',
          symbol: card.symbol,
          matchedBy: null
        };
      }
      const peekSym = peekMap.get(idx);
      if (peekSym !== undefined && state.flippedIndices.length === 0) {
        return {
          row: card.row,
          col: card.col,
          state: 'peek',
          symbol: peekSym,
          matchedBy: null
        };
      }
      return {
        row: card.row,
        col: card.col,
        state: 'hidden',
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

  getExpectedSeat(state: MemoryState): number {
    return state.turnSeat;
  },

  getSummaryBadge(pub: MemoryPublicState) {
    return {
      ru: `${pub.pairsLeft} пар`,
      en: `${pub.pairsLeft} left`
    };
  },

  getBoardItems(pub: MemoryPublicState) {
    return pub.cards.map((c) => ({
      row: c.row,
      col: c.col,
      gameId: 'memory-duel',
      accentColor: '#6f52d4',
      kind: 'card',
      ...(c.matchedBy !== null ? { ownerSeat: c.matchedBy } : {}),
      ...(c.symbol ? { label: c.symbol } : {}),
      lastTouchedSeq: c.state === 'flipped' || c.state === 'peek' ? 2 : 1,
      phantomSlot: 'topRight' as const,
      variant: c.state
    }));
  },

  applyAction(
    state: MemoryState,
    seat: number,
    action: unknown,
    ctx: { actionSeq: number }
  ) {
    if (state.finished) return { ok: false as const, error: 'GAME_FINISHED' };
    if (seat !== state.turnSeat) return { ok: false as const, error: 'NOT_YOUR_TURN' };
    if (!action || typeof action !== 'object') {
      return { ok: false as const, error: 'INVALID_ACTION' };
    }
    const act = action as { type?: string; row?: unknown; col?: unknown };
    if (act.type !== 'flip') return { ok: false as const, error: 'INVALID_ACTION' };

    const r = Number(act.row);
    const c = Number(act.col);
    const idx = state.cards.findIndex((card) => card.row === r && card.col === c);
    if (idx === -1) return { ok: false as const, error: 'INVALID_CARD' };
    if (state.cards[idx].matchedBy !== null) return { ok: false as const, error: 'ALREADY_MATCHED' };
    if (state.flippedIndices.includes(idx)) return { ok: false as const, error: 'ALREADY_FLIPPED' };

    const card = state.cards[idx];
    const nextCards = state.cards.map((x) => ({ ...x }));
    const nextScores = [...state.scores];
    const cues = [];

    if (card.symbol === TRAP_SYMBOL) {
      nextScores[seat] = Math.max(0, nextScores[seat] - 1);
      const nextState: MemoryState = {
        ...state,
        scores: nextScores,
        flippedIndices: [],
        lastMismatch: [{ idx, symbol: TRAP_SYMBOL }],
        turnSeat: (seat + 1) % state.playerCount,
        seq: ctx.actionSeq
      };
      return {
        ok: true as const,
        state: nextState,
        roundCompleted: true,
        events: [{ gameId: 'memory-duel', type: 'trap', seat, row: r, col: c }],
        cues: [
          {
            gameId: 'memory-duel',
            type: 'trap',
            banner: {
              text: { ru: 'ЛОВУШКА! -1', en: 'TRAP! -1' },
              color: '#d44646',
              style: 'splash' as const,
              shake: true,
              durationMs: 900
            },
            haptic: { pattern: [40, 30, 40], reason: 'impact' as const }
          }
        ]
      };
    }

    if (state.flippedIndices.length === 0) {
      return {
        ok: true as const,
        state: {
          ...state,
          flippedIndices: [idx],
          lastMismatch: [],
          seq: ctx.actionSeq
        },
        roundCompleted: false,
        events: [{ gameId: 'memory-duel', type: 'flip', seat, row: r, col: c }],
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

      let winnerSeat: number | null = null;
      if (!nonTrapLeft) {
        const maxScore = Math.max(...nextScores);
        const leaders = nextScores
          .map((s, i) => (s === maxScore ? i : -1))
          .filter((i) => i >= 0);
        winnerSeat = leaders.length === 1 ? leaders[0] : null;
      }

      cues.push({
        gameId: 'memory-duel',
        type: matched && !nonTrapLeft ? 'win' : 'match',
        banner: {
          text: !nonTrapLeft
            ? { ru: 'ВСЕ ПАРЫ!', en: 'ALL MATCHED!' }
            : { ru: `ПАРА ${card.symbol}!`, en: `MATCH ${card.symbol}!` },
          color: '#6f52d4',
          style: !nonTrapLeft ? ('splash' as const) : ('pill' as const),
          shake: !nonTrapLeft,
          durationMs: 850
        },
        sound: {
          id: 'memory-match',
          tones: [
            { freq: 523, durationMs: 80, wave: 'sine', gain: 0.12 },
            { freq: 784, durationMs: 120, delayMs: 65, wave: 'triangle', gain: 0.12 }
          ]
        }
      });

      return {
        ok: true as const,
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
        ...(!nonTrapLeft
          ? {
              outcome: {
                winnerSeat,
                reason: winnerSeat === null ? 'DRAW' : 'MOST_PAIRS',
                reasonText:
                  winnerSeat === null
                    ? { ru: 'Ничья по парам!', en: 'Draw on pairs!' }
                    : { ru: 'Больше всего найденных пар!', en: 'Most matched pairs!' }
              }
            }
          : {}),
        events: [{ gameId: 'memory-duel', type: 'match', seat, row: r, col: c }],
        cues
      };
    }

    return {
      ok: true as const,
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
      events: [{ gameId: 'memory-duel', type: 'mismatch', seat, row: r, col: c }],
      cues: []
    };
  }
};
