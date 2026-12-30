/**
 * Level 3 (Advanced) MetaBoard reference game: Memory Duel ("Мемори-дуэль").
 * Demonstrates: 2–6 players, strict server-side secret hiding (projectState never
 * leaks face-down symbols to players or spectators), modes (classic / traps),
 * full-round pacing across 2–6 players, vector SVG symbols (zero OS emojis),
 * bonus turn on match, streaks, audio/haptics, turn-entry cues, and two Chaos
 * Mode interactions (official + community targets).
 */

export type MemoryMode = 'classic' | 'traps';

export const MEMORY_SYMBOLS = [
  'star', 'diamond', 'heart', 'moon', 'sun', 'crown',
  'bolt', 'leaf', 'anchor', 'compass', 'gem', 'flame',
  'key', 'shield', 'bell', 'hourglass', 'feather', 'spiral'
] as const;

export const MEMORY_TRAP_SYMBOL = 'trap';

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
  turnsInRound: number;
  streak: number;
  scores: number[];
  cards: MemoryCardSecret[];
  cellSeq: number[];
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
  turnsInRound: number;
  streak: number;
  scores: number[];
  cards: MemoryCardPublic[];
  pairsLeft: number;
  finished: boolean;
  winnerSeat: number | null;
  seq: number;
}

const ACCENT = '#6f52d4';

function countPairsLeft(cards: readonly MemoryCardSecret[]): number {
  let unmatched = 0;
  for (const c of cards) {
    if (c.matchedBy === null && c.symbol !== MEMORY_TRAP_SYMBOL) unmatched += 1;
  }
  return Math.round(unmatched / 2);
}

export const memoryDuelModule = {
  id: 'memory-duel',
  name: { ru: 'Мемори-дуэль', en: 'Memory Duel' },
  description: {
    ru: 'Открывай пары карт на 2–6 игроков; серии и ловушки запускают хаос-эффекты!',
    en: 'Match card pairs for 2–6 players; streaks and traps trigger Chaos effects!'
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
        { ru: 'С ловушками: на поле спрятана пара карт-черепов — открыв её, игрок теряет 1 очко.', en: 'Traps mode: a pair of skull trap cards is hidden — revealing one costs 1 point.' }
      ]
    }
  },
  icon: 'memory-duel',
  accentColor: ACCENT,
  minPlayers: 2,
  maxPlayers: 6,
  estimatedRounds: 12,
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
          description: { ru: 'Спрятана пара ловушек (-1 очко)', en: 'Hidden trap pair (-1 point)' }
        }
      ]
    }
  ],
  switchCue: {
    sound: {
      id: 'mem-switch',
      tones: [
        { freq: 466, endFreq: 587, durationMs: 80, wave: 'triangle', gain: 0.08, filterHz: 1800 },
        { freq: 698, delayMs: 65, durationMs: 95, wave: 'sine', gain: 0.06, filterHz: 2100 }
      ]
    },
    haptic: { pattern: [18], reason: 'switch' as const }
  },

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
      const sym = MEMORY_SYMBOLS[i % MEMORY_SYMBOLS.length];
      pool.push(sym, sym);
    }
    for (let i = 0; i < trapPairs; i += 1) {
      pool.push(MEMORY_TRAP_SYMBOL, MEMORY_TRAP_SYMBOL);
    }
    const shuffled = ctx.rng.shuffle(pool);

    const cards: MemoryCardSecret[] = [];
    const cellSeq: number[] = [];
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

  projectState(state: MemoryState, _viewerSeat: number | 'spectator'): MemoryPublicState {
    const flippedSet = new Set(state.flippedIndices);
    const peekMap = new Map(state.lastMismatch.map((m) => [m.idx, m.symbol]));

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
    return pub.cards.map((c, idx) => ({
      row: c.row,
      col: c.col,
      gameId: 'memory-duel',
      accentColor: ACCENT,
      kind: 'card',
      ...(c.matchedBy !== null ? { ownerSeat: c.matchedBy } : {}),
      ...(c.symbol ? { label: c.symbol } : {}),
      lastTouchedSeq:
        c.state === 'flipped' || c.state === 'peek' ? (pub.seq || 1) + 1 : 1,
      phantomSlot: 'topRight' as const,
      variant: c.state
    }));
  },

  getTurnEntryCues(
    state: MemoryState,
    activeSeat: number,
    context?: { fromSwitch: boolean; prevState?: MemoryState }
  ) {
    if (state.finished || activeSeat !== state.turnSeat) return [];
    const pairsLeft = countPairsLeft(state.cards);
    if (pairsLeft !== 1) return [];
    const prevLeft = context?.prevState ? countPairsLeft(context.prevState.cards) : 0;
    if (!(context?.fromSwitch ?? true) && prevLeft === 1) return [];
    return [
      {
        gameId: 'memory-duel',
        type: 'finalPair',
        banner: {
          text: { ru: 'ПОСЛЕДНЯЯ ПАРА!', en: 'FINAL PAIR!' },
          color: ACCENT,
          style: 'splash' as const,
          tiltDeg: -4,
          durationMs: 840
        },
        sound: {
          id: 'mem-final-pair',
          tones: [
            { freq: 523, durationMs: 85, wave: 'triangle', gain: 0.1, filterHz: 1900 },
            { freq: 698, delayMs: 75, durationMs: 115, wave: 'sine', gain: 0.1, filterHz: 2200 }
          ]
        },
        haptic: { pattern: [20, 20], reason: 'threat' as const }
      }
    ];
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
    const nextCellSeq = [...state.cellSeq];
    nextCellSeq[idx] = ctx.actionSeq;
    const nextScores = [...state.scores];

    if (card.symbol === MEMORY_TRAP_SYMBOL) {
      nextScores[seat] = Math.max(0, nextScores[seat] - 1);
      const roundDone = state.turnsInRound + 1 >= state.playerCount;
      const nextState: MemoryState = {
        ...state,
        scores: nextScores,
        cellSeq: nextCellSeq,
        flippedIndices: [],
        lastMismatch: [{ idx, symbol: MEMORY_TRAP_SYMBOL }],
        turnSeat: (seat + 1) % state.playerCount,
        turnsInRound: roundDone ? 0 : state.turnsInRound + 1,
        streak: 0,
        seq: ctx.actionSeq
      };
      return {
        ok: true as const,
        state: nextState,
        roundCompleted: roundDone,
        events: [{
          gameId: 'memory-duel',
          type: 'trap',
          seat,
          row: r,
          col: c,
          payload: { score: nextScores[seat] }
        }],
        cues: [
          {
            gameId: 'memory-duel',
            type: 'trap',
            banner: {
              text: { ru: 'ЛОВУШКА! -1', en: 'TRAP! -1' },
              color: '#d44646',
              style: 'splash' as const,
              tiltDeg: 5,
              shake: true,
              durationMs: 920
            },
            sound: {
              id: 'mem-trap',
              tones: [
                { freq: 210, endFreq: 110, durationMs: 180, wave: 'sawtooth', gain: 0.1, filterHz: 680 },
                { freq: 155, endFreq: 85, delayMs: 120, durationMs: 200, wave: 'triangle', gain: 0.11, filterHz: 520 }
              ]
            },
            haptic: { pattern: [40, 30, 45], reason: 'impact' as const }
          }
        ]
      };
    }

    if (state.flippedIndices.length === 0) {
      return {
        ok: true as const,
        state: {
          ...state,
          cellSeq: nextCellSeq,
          flippedIndices: [idx],
          lastMismatch: [],
          seq: ctx.actionSeq
        },
        roundCompleted: false,
        events: [{ gameId: 'memory-duel', type: 'flip', seat, row: r, col: c }],
        cues: [
          {
            gameId: 'memory-duel',
            type: 'flip',
            sound: {
              id: 'mem-flip',
              tones: [
                { freq: 520, endFreq: 680, durationMs: 55, wave: 'sine', gain: 0.08, filterHz: 2000 }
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

      let winnerSeat: number | null = null;
      if (!nonTrapLeft) {
        const maxScore = Math.max(...nextScores);
        const leaders = nextScores
          .map((s, i) => (s === maxScore ? i : -1))
          .filter((i) => i >= 0);
        winnerSeat = leaders.length === 1 ? leaders[0] : null;
      }

      const pitchBoost = Math.min(nextStreak - 1, 4) * 55;
      const cues = [
        {
          gameId: 'memory-duel',
          type: !nonTrapLeft ? 'win' : 'match',
          banner: {
            text: !nonTrapLeft
              ? { ru: 'ВСЕ ПАРЫ!', en: 'ALL MATCHED!' }
              : nextStreak >= 2
                ? { ru: `СЕРИЯ ×${nextStreak}!`, en: `STREAK ×${nextStreak}!` }
                : { ru: 'ПАРА!', en: 'MATCH!' },
            color: ACCENT,
            style: !nonTrapLeft || nextStreak >= 2 ? ('splash' as const) : ('pill' as const),
            tiltDeg: !nonTrapLeft ? -4 : 3,
            shake: !nonTrapLeft,
            durationMs: !nonTrapLeft ? 950 : 820
          },
          sound: {
            id: !nonTrapLeft ? 'mem-win' : 'mem-match',
            tones: !nonTrapLeft
              ? [
                  { freq: 523, durationMs: 85, wave: 'triangle', gain: 0.13, filterHz: 2200 },
                  { freq: 659, delayMs: 80, durationMs: 95, wave: 'triangle', gain: 0.13, filterHz: 2400 },
                  { freq: 784, delayMs: 165, durationMs: 185, wave: 'sine', gain: 0.14, filterHz: 2600 }
                ]
              : [
                  { freq: 523 + pitchBoost, durationMs: 75, wave: 'sine', gain: 0.12, filterHz: 2100 },
                  { freq: 784 + pitchBoost, delayMs: 65, durationMs: 120, wave: 'triangle', gain: 0.12, filterHz: 2400 }
                ]
          },
          haptic: { pattern: !nonTrapLeft ? [28, 30, 48] : [18, 16], reason: 'impact' as const }
        }
      ];

      return {
        ok: true as const,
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
        events: [{
          gameId: 'memory-duel',
          type: 'match',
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
      ok: true as const,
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
      events: [{ gameId: 'memory-duel', type: 'mismatch', seat, row: r, col: c }],
      cues: [
        {
          gameId: 'memory-duel',
          type: 'mismatch',
          sound: {
            id: 'mem-miss',
            tones: [
              { freq: 300, endFreq: 220, durationMs: 85, wave: 'triangle', gain: 0.08, filterHz: 950 },
              { freq: 220, endFreq: 175, delayMs: 70, durationMs: 100, wave: 'sine', gain: 0.07, filterHz: 750 }
            ]
          }
        }
      ]
    };
  }
};
