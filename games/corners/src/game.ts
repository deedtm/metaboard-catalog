/**
 * Level 2 (Intermediate) MetaBoard reference game: Corners ("Уголки").
 * Demonstrates: settingsSchema + modeRules, flipForSeat1 perspective rotation,
 * full 1+1 round pacing, multi-hop BFS jump chains, turn-entry match-point cues,
 * audio/haptics, custom HUD, and Chaos Mode interaction (corners-surge).
 */

export type CornersSize = '3x3' | '2x3';

export interface CornersCoord {
  row: number;
  col: number;
}

export interface CornersState {
  rows: number;
  cols: number;
  size: CornersSize;
  diagonalJumps: boolean;
  turnSeat: number;
  turnsInRound: 0 | 1;
  board: Array<number | null>;
  cellSeq: number[];
  lastMove: { from: CornersCoord; to: CornersCoord; jumps: number } | null;
  winnerSeat: number | null;
  finished: boolean;
  seq: number;
}

export interface CornersPublicState extends Omit<CornersState, 'seq'> {
  homeCounts: [number, number];
  homeTarget: number;
  seq: number;
}

const ACCENT = '#269486';
const P0_COLOR = '#df5f43';
const P1_COLOR = '#269486';

export function getCornerZones(rows: number, cols: number, size: CornersSize): {
  p0Start: CornersCoord[];
  p1Start: CornersCoord[];
} {
  const h = size === '2x3' ? 2 : 3;
  const w = 3;
  const p0Start: CornersCoord[] = [];
  const p1Start: CornersCoord[] = [];
  for (let dr = 0; dr < h; dr += 1) {
    for (let dc = 0; dc < w; dc += 1) {
      p0Start.push({ row: rows - 1 - dr, col: cols - 1 - dc });
      p1Start.push({ row: dr, col: dc });
    }
  }
  return { p0Start, p1Start };
}

export function getCornersLegalTargets(
  board: readonly (number | null)[],
  rows: number,
  cols: number,
  from: CornersCoord,
  diagonalJumps: boolean
): Map<string, number> {
  const targets = new Map<string, number>();
  const dirs = diagonalJumps
    ? [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]]
    : [[-1, 0], [1, 0], [0, -1], [0, 1]];

  for (const [dr, dc] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
    const nr = from.row + dr;
    const nc = from.col + dc;
    if (nr < 0 || nc < 0 || nr >= rows || nc >= cols) continue;
    if (board[nr * cols + nc] === null) {
      targets.set(`${nr},${nc}`, 0);
    }
  }

  const queue: Array<{ row: number; col: number; jumps: number }> = [
    { row: from.row, col: from.col, jumps: 0 }
  ];
  const visited = new Set<string>([`${from.row},${from.col}`]);
  while (queue.length > 0) {
    const cur = queue.shift()!;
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

export function countCornersInTarget(
  board: readonly (number | null)[],
  rows: number,
  cols: number,
  size: CornersSize
): [number, number] {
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

export const cornersModule = {
  id: 'corners',
  name: { ru: 'Уголки', en: 'Corners' },
  description: {
    ru: 'Переведи все свои фишки в противоположный угол; комбо-прыжки открывают хаос-бонус!',
    en: 'Race your pieces into the opposite corner; jump chains trigger a Chaos surge!'
  },
  rules: [
    {
      ru: 'За ход можно сдвинуть фишку на соседнюю пустую клетку по вертикали или горизонтали.',
      en: 'Move one piece orthogonally to an adjacent empty cell.'
    },
    {
      ru: 'Либо перепрыгнуть через любую фишку (свою или чужую) цепочкой прыжков за один ход.',
      en: 'Or chain jumps over any piece (yours or opponent’s) in a single turn.'
    }
  ],
  modeRules: {
    size: {
      '3x3': [
        { ru: 'По 9 фишек в углу (квадрат 3×3).', en: '9 pieces per player (3×3 corner).' }
      ],
      '2x3': [
        { ru: 'Быстрая партия: по 6 фишек в углу (2×3).', en: 'Fast game: 6 pieces per player (2×3 corner).' }
      ]
    },
    diagonalJumps: {
      true: [
        { ru: 'Разрешены прыжки через фишки по диагонали.', en: 'Diagonal jump chains are enabled.' }
      ],
      false: [
        { ru: 'Прыжки только по вертикали и горизонтали.', en: 'Orthogonal jumps only.' }
      ]
    }
  },
  icon: 'corners',
  accentColor: ACCENT,
  minPlayers: 2,
  maxPlayers: 2,
  estimatedRounds: 16,
  flipForSeat1: true,
  surfaceRequirement: {
    kind: 'grid' as const,
    minRows: 6,
    maxRows: 10,
    minCols: 6,
    maxCols: 10,
    preferredRows: 8,
    preferredCols: 8,
    gridStyle: 'checkered' as const
  },
  settingsSchema: [
    {
      key: 'size',
      type: 'select' as const,
      label: { ru: 'Размер угла', en: 'Corner size' },
      defaultValue: '3x3',
      options: [
        {
          value: '3x3',
          label: { ru: 'Классика 3×3', en: 'Classic 3×3' },
          description: {
            ru: 'По 9 фишек в каждом углу',
            en: '9 pieces in each corner'
          }
        },
        {
          value: '2x3',
          label: { ru: 'Быстрый 2×3', en: 'Fast 2×3' },
          description: {
            ru: 'По 6 фишек для короткой партии',
            en: '6 pieces for a quicker match'
          }
        }
      ]
    },
    {
      key: 'diagonalJumps',
      type: 'toggle' as const,
      label: { ru: 'Прыжки по диагонали', en: 'Diagonal jumps' },
      description: {
        ru: 'Позволяет строить длинные цепочки прыжков по диагонали.',
        en: 'Allows jump chains along diagonals.'
      },
      defaultValue: false
    }
  ],
  switchCue: {
    sound: {
      id: 'crn-switch',
      tones: [
        { freq: 349, endFreq: 466, durationMs: 85, wave: 'triangle', gain: 0.08, filterHz: 1500 },
        { freq: 523, delayMs: 70, durationMs: 95, wave: 'sine', gain: 0.06, filterHz: 1750 }
      ]
    },
    haptic: { pattern: [18], reason: 'switch' as const }
  },

  createInitialState(ctx: {
    settings: Record<string, unknown>;
    baseSurface: { kind: string; rows?: number; cols?: number };
    actionSeq: number;
  }): CornersState {
    const rows = ctx.baseSurface.rows ?? 8;
    const cols = ctx.baseSurface.cols ?? 8;
    const size: CornersSize = ctx.settings.size === '2x3' ? '2x3' : '3x3';
    const diagonalJumps = Boolean(ctx.settings.diagonalJumps);
    const board = Array<number | null>(rows * cols).fill(null);
    const cellSeq = Array<number>(rows * cols).fill(0);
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

  projectState(state: CornersState): CornersPublicState {
    const homeCounts = countCornersInTarget(state.board, state.rows, state.cols, state.size);
    const homeTarget = state.size === '2x3' ? 6 : 9;
    return {
      rows: state.rows,
      cols: state.cols,
      size: state.size,
      diagonalJumps: state.diagonalJumps,
      turnSeat: state.turnSeat,
      turnsInRound: state.turnsInRound,
      board: [...state.board],
      cellSeq: [...state.cellSeq],
      lastMove: state.lastMove
        ? {
            from: { ...state.lastMove.from },
            to: { ...state.lastMove.to },
            jumps: state.lastMove.jumps
          }
        : null,
      winnerSeat: state.winnerSeat,
      finished: state.finished,
      homeCounts,
      homeTarget,
      seq: state.seq
    };
  },

  getExpectedSeat(state: CornersState): number {
    return state.turnSeat;
  },

  getSummaryBadge(pub: CornersPublicState) {
    return {
      ru: `${pub.homeCounts[0]}:${pub.homeCounts[1]} / ${pub.homeTarget}`,
      en: `${pub.homeCounts[0]}:${pub.homeCounts[1]} / ${pub.homeTarget}`
    };
  },

  getBoardItems(pub: CornersPublicState) {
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
          gameId: 'corners',
          accentColor: owner === 0 ? P0_COLOR : P1_COLOR,
          kind: 'pawn',
          ownerSeat: owner,
          lastTouchedSeq: pub.cellSeq[idx] || pub.seq || 1,
          phantomSlot: 'bottomRight' as const,
          tooltip: {
            ru: owner === 0 ? 'Уголки: И1' : 'Уголки: И2',
            en: owner === 0 ? 'Corners: P1' : 'Corners: P2'
          },
          ...(isLast ? { variant: 'last' } : {})
        });
      }
    }
    return items;
  },

  getTurnEntryCues(
    state: CornersState,
    activeSeat: number,
    context?: { fromSwitch: boolean; prevState?: CornersState }
  ) {
    if (state.finished || activeSeat !== state.turnSeat) return [];
    const homeTarget = state.size === '2x3' ? 6 : 9;
    const counts = countCornersInTarget(state.board, state.rows, state.cols, state.size);
    const opp = (state.turnSeat + 1) % 2;
    const isMatchPoint = counts[opp] === homeTarget - 1;
    if (!isMatchPoint) return [];
    const prevCounts = context?.prevState
      ? countCornersInTarget(
          context.prevState.board,
          context.prevState.rows,
          context.prevState.cols,
          context.prevState.size
        )
      : [0, 0];
    if (!(context?.fromSwitch ?? true) && prevCounts[opp] === homeTarget - 1) return [];
    return [
      {
        gameId: 'corners',
        type: 'matchPoint',
        banner: {
          text: { ru: 'ФИНИШНАЯ ПРЯМАЯ!', en: 'MATCH POINT!' },
          color: opp === 0 ? P0_COLOR : P1_COLOR,
          style: 'splash' as const,
          tiltDeg: 4,
          durationMs: 840
        },
        sound: {
          id: 'crn-match-point',
          tones: [
            { freq: 440, durationMs: 85, wave: 'triangle', gain: 0.1, filterHz: 1600 },
            { freq: 587, delayMs: 80, durationMs: 110, wave: 'triangle', gain: 0.1, filterHz: 1900 }
          ]
        },
        haptic: { pattern: [22, 20], reason: 'threat' as const }
      }
    ];
  },

  applyAction(
    state: CornersState,
    seat: number,
    action: unknown,
    ctx: { actionSeq: number }
  ) {
    if (state.finished) return { ok: false as const, error: 'GAME_FINISHED' };
    if (seat !== state.turnSeat) return { ok: false as const, error: 'NOT_YOUR_TURN' };
    if (!action || typeof action !== 'object') {
      return { ok: false as const, error: 'INVALID_ACTION' };
    }
    const act = action as {
      type?: string;
      fromRow?: unknown;
      fromCol?: unknown;
      toRow?: unknown;
      toCol?: unknown;
    };
    if (act.type !== 'move') return { ok: false as const, error: 'INVALID_ACTION' };

    const fr = Number(act.fromRow);
    const fc = Number(act.fromCol);
    const tr = Number(act.toRow);
    const tc = Number(act.toCol);
    if (
      ![fr, fc, tr, tc].every(Number.isInteger) ||
      fr < 0 || fc < 0 || fr >= state.rows || fc >= state.cols ||
      tr < 0 || tc < 0 || tr >= state.rows || tc >= state.cols
    ) {
      return { ok: false as const, error: 'OUT_OF_BOUNDS' };
    }
    if (state.board[fr * state.cols + fc] !== seat) {
      return { ok: false as const, error: 'NOT_YOUR_PIECE' };
    }

    const targets = getCornersLegalTargets(
      state.board,
      state.rows,
      state.cols,
      { row: fr, col: fc },
      state.diagonalJumps
    );
    const jumps = targets.get(`${tr},${tc}`);
    if (jumps === undefined) {
      return { ok: false as const, error: 'ILLEGAL_MOVE' };
    }

    const nextBoard = [...state.board];
    const nextCellSeq = [...state.cellSeq];
    nextBoard[fr * state.cols + fc] = null;
    nextCellSeq[fr * state.cols + fc] = 0;
    nextBoard[tr * state.cols + tc] = seat;
    nextCellSeq[tr * state.cols + tc] = ctx.actionSeq;

    const [p0Home, p1Home] = countCornersInTarget(nextBoard, state.rows, state.cols, state.size);
    const homeTarget = state.size === '2x3' ? 6 : 9;
    const won = seat === 0 ? p0Home >= homeTarget : p1Home >= homeTarget;
    const roundCompleted = won || state.turnsInRound === 1;
    const nextTurnsInRound: 0 | 1 = roundCompleted ? 0 : 1;

    const nextState: CornersState = {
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
        gameId: 'corners',
        type: 'win',
        banner: {
          text: { ru: 'ФИНИШ!', en: 'FINISH!' },
          color: seat === 0 ? P0_COLOR : P1_COLOR,
          style: 'splash' as const,
          tiltDeg: -4,
          shake: true,
          durationMs: 950
        },
        sound: {
          id: 'crn-win',
          tones: [
            { freq: 523, durationMs: 85, wave: 'triangle', gain: 0.13, filterHz: 2200 },
            { freq: 659, delayMs: 80, durationMs: 95, wave: 'triangle', gain: 0.13, filterHz: 2300 },
            { freq: 880, delayMs: 165, durationMs: 200, wave: 'sine', gain: 0.14, filterHz: 2500 }
          ]
        },
        haptic: { pattern: [28, 30, 50], reason: 'impact' as const }
      });
    } else if (jumps >= 2) {
      cues.push({
        gameId: 'corners',
        type: 'comboJump',
        banner: {
          text: { ru: `КОМБО ×${jumps}!`, en: `CHAIN ×${jumps}!` },
          color: seat === 0 ? P0_COLOR : P1_COLOR,
          style: 'splash' as const,
          tiltDeg: -3,
          durationMs: 880
        },
        sound: {
          id: 'crn-combo',
          tones: [
            { freq: 440, endFreq: 587, durationMs: 85, wave: 'triangle', gain: 0.11, filterHz: 1800 },
            { freq: 587, endFreq: 784, delayMs: 70, durationMs: 100, wave: 'triangle', gain: 0.11, filterHz: 2100 },
            { freq: 880, delayMs: 145, durationMs: 120, wave: 'sine', gain: 0.11, filterHz: 2400 }
          ]
        },
        haptic: { pattern: [20, 22, 26], reason: 'impact' as const }
      });
    } else if (jumps === 1) {
      cues.push({
        gameId: 'corners',
        type: 'jump',
        sound: {
          id: 'crn-jump',
          tones: [
            { freq: 340, endFreq: 520, durationMs: 85, wave: 'triangle', gain: 0.1, filterHz: 1500 },
            { freq: 260, delayMs: 75, durationMs: 45, wave: 'sine', gain: 0.08, filterHz: 850 }
          ]
        },
        haptic: { pattern: [14], reason: 'impact' as const }
      });
    } else {
      cues.push({
        gameId: 'corners',
        type: 'step',
        sound: {
          id: 'crn-step',
          tones: [
            { freq: 280, endFreq: 210, durationMs: 65, wave: 'triangle', gain: 0.09, filterHz: 900 }
          ]
        }
      });
    }

    return {
      ok: true as const,
      state: nextState,
      roundCompleted,
      ...(won
        ? {
            outcome: {
              winnerSeat: seat,
              reason: 'CORNER_FILLED',
              reasonText: { ru: 'Все фишки в углу соперника!', en: 'All pieces reached the goal corner!' }
            }
          }
        : {}),
      events: [{ gameId: 'corners', type: 'move', seat, row: tr, col: tc, payload: { jumps } }],
      cues
    };
  }
};
