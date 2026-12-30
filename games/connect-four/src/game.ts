/**
 * Level 1 (Beginner) MetaBoard reference game: Connect Four ("Четыре в ряд").
 * Shows the clean GameModule contract at official quality: adaptive grid surface,
 * immutable state, full 1+1 round pacing, gravity drop, 4-in-a-row detection,
 * turn-entry threat cues, sound/haptic feedback, and bilingual rules.
 */

export interface ConnectFourState {
  rows: number;
  cols: number;
  turnSeat: number;
  turnsInRound: 0 | 1;
  board: Array<number | null>;
  cellSeq: number[];
  lastMove: { row: number; col: number } | null;
  winningCells: Array<[number, number]>;
  winnerSeat: number | null;
  finished: boolean;
  seq: number;
}

export interface ConnectFourPublicState {
  rows: number;
  cols: number;
  turnSeat: number;
  turnsInRound: 0 | 1;
  board: Array<number | null>;
  cellSeq: number[];
  counts: [number, number];
  lastMove: { row: number; col: number } | null;
  winningCells: Array<[number, number]>;
  winnerSeat: number | null;
  finished: boolean;
  seq: number;
}

const AXES: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1]
];

const ACCENT = '#3b82c4';
const P0_COLOR = '#df5f43';
const P1_COLOR = '#e8a825';

function findFourLine(
  board: readonly (number | null)[],
  rows: number,
  cols: number,
  row: number,
  col: number,
  seat: number
): Array<[number, number]> {
  for (const [dr, dc] of AXES) {
    const line: Array<[number, number]> = [[row, col]];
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

function getDropRow(
  board: readonly (number | null)[],
  rows: number,
  cols: number,
  col: number
): number {
  for (let r = rows - 1; r >= 0; r -= 1) {
    if (board[r * cols + col] === null) return r;
  }
  return -1;
}

function hasImmediateWinThreat(
  board: readonly (number | null)[],
  rows: number,
  cols: number,
  seat: number
): boolean {
  for (let c = 0; c < cols; c += 1) {
    const r = getDropRow(board, rows, cols, c);
    if (r === -1) continue;
    const probe = [...board];
    probe[r * cols + c] = seat;
    if (findFourLine(probe, rows, cols, r, c, seat).length >= 4) return true;
  }
  return false;
}

function countDiscs(board: readonly (number | null)[]): [number, number] {
  let c0 = 0;
  let c1 = 0;
  for (const cell of board) {
    if (cell === 0) c0 += 1;
    else if (cell === 1) c1 += 1;
  }
  return [c0, c1];
}

export const connectFourModule = {
  id: 'connect-four',
  name: { ru: 'Четыре в ряд', en: 'Connect Four' },
  description: {
    ru: 'Бросай фишки в столбцы и собери 4 подряд по прямой или диагонали.',
    en: 'Drop discs into columns and connect 4 in a row, column, or diagonal.'
  },
  rules: [
    {
      ru: 'Клик по любой клетке столбца сбрасывает фишку на самую нижнюю свободную позицию.',
      en: 'Click any cell in a column to drop a disc to the lowest empty slot.'
    },
    {
      ru: 'Побеждает игрок, первым собравший 4 своих фишки подряд по горизонтали, вертикали или диагонали.',
      en: 'First player to connect 4 discs horizontally, vertically, or diagonally wins.'
    }
  ],
  icon: 'connect-four',
  accentColor: ACCENT,
  minPlayers: 2,
  maxPlayers: 2,
  estimatedRounds: 10,
  surfaceRequirement: {
    kind: 'grid' as const,
    minRows: 6,
    maxRows: 10,
    minCols: 7,
    maxCols: 10,
    preferredRows: 8,
    preferredCols: 8,
    gridStyle: 'plain' as const
  },
  settingsSchema: [],
  switchCue: {
    sound: {
      id: 'c4-switch',
      tones: [
        { freq: 392, endFreq: 523, durationMs: 85, wave: 'triangle', gain: 0.08, filterHz: 1500 },
        { freq: 587, delayMs: 70, durationMs: 95, wave: 'sine', gain: 0.06, filterHz: 1800 }
      ]
    },
    haptic: { pattern: [16], reason: 'switch' as const }
  },

  createInitialState(ctx: {
    baseSurface: { kind: string; rows?: number; cols?: number };
    actionSeq: number;
  }): ConnectFourState {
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

  projectState(state: ConnectFourState): ConnectFourPublicState {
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

  getExpectedSeat(state: ConnectFourState): number {
    return state.turnSeat;
  },

  getSummaryBadge(pub: ConnectFourPublicState) {
    return {
      ru: `${pub.counts[0]}:${pub.counts[1]}`,
      en: `${pub.counts[0]}:${pub.counts[1]}`
    };
  },

  getBoardItems(pub: ConnectFourPublicState) {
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
          gameId: 'connect-four',
          accentColor: owner === 0 ? P0_COLOR : P1_COLOR,
          kind: 'disc',
          ownerSeat: owner,
          lastTouchedSeq: pub.cellSeq[idx] || pub.seq || 1,
          phantomSlot: 'topLeft' as const,
          tooltip: {
            ru: owner === 0 ? 'Четыре в ряд: И1' : 'Четыре в ряд: И2',
            en: owner === 0 ? 'Connect Four: P1' : 'Connect Four: P2'
          },
          ...(isWin ? { variant: 'win' } : isLast ? { variant: 'last' } : {})
        });
      }
    }
    return items;
  },

  getTurnEntryCues(
    state: ConnectFourState,
    activeSeat: number,
    context?: { fromSwitch: boolean; prevState?: ConnectFourState }
  ) {
    if (state.finished || activeSeat !== state.turnSeat) return [];
    const opp = (state.turnSeat + 1) % 2;
    const threatened = hasImmediateWinThreat(state.board, state.rows, state.cols, opp);
    if (!threatened) return [];
    const prevThreat = context?.prevState
      ? hasImmediateWinThreat(
          context.prevState.board,
          context.prevState.rows,
          context.prevState.cols,
          (context.prevState.turnSeat + 1) % 2
        )
      : false;
    if (!(context?.fromSwitch ?? true) && prevThreat) return [];
    return [
      {
        gameId: 'connect-four',
        type: 'threat',
        banner: {
          text: { ru: 'УГРОЗА 4 В РЯД!', en: '4-IN-A-ROW THREAT!' },
          color: opp === 0 ? P0_COLOR : P1_COLOR,
          style: 'splash' as const,
          tiltDeg: -5,
          durationMs: 820
        },
        sound: {
          id: 'c4-threat',
          tones: [
            { freq: 520, endFreq: 440, durationMs: 95, wave: 'triangle', gain: 0.1, filterHz: 1400 },
            { freq: 620, delayMs: 85, durationMs: 110, wave: 'sawtooth', gain: 0.06, filterHz: 1200 }
          ]
        },
        haptic: { pattern: [24, 24], reason: 'threat' as const }
      }
    ];
  },

  applyAction(
    state: ConnectFourState,
    seat: number,
    action: unknown,
    ctx: { actionSeq: number }
  ) {
    if (state.finished) return { ok: false as const, error: 'GAME_FINISHED' };
    if (seat !== state.turnSeat) return { ok: false as const, error: 'NOT_YOUR_TURN' };
    if (!action || typeof action !== 'object') {
      return { ok: false as const, error: 'INVALID_ACTION' };
    }
    const act = action as { type?: string; col?: unknown };
    if (act.type !== 'drop') return { ok: false as const, error: 'INVALID_ACTION' };

    const col = Number(act.col);
    if (!Number.isInteger(col) || col < 0 || col >= state.cols) {
      return { ok: false as const, error: 'OUT_OF_BOUNDS' };
    }

    const dropRow = getDropRow(state.board, state.rows, state.cols, col);
    if (dropRow === -1) {
      return { ok: false as const, error: 'COLUMN_FULL' };
    }

    const nextBoard = [...state.board];
    const nextCellSeq = [...state.cellSeq];
    nextBoard[dropRow * state.cols + col] = seat;
    nextCellSeq[dropRow * state.cols + col] = ctx.actionSeq;

    const winningCells = findFourLine(nextBoard, state.rows, state.cols, dropRow, col, seat);
    const won = winningCells.length >= 4;
    const full = !won && nextBoard.every((cell) => cell !== null);
    const roundCompleted = won || full || state.turnsInRound === 1;
    const nextTurnsInRound: 0 | 1 = roundCompleted ? 0 : 1;

    const nextState: ConnectFourState = {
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
    const cues = won
      ? [
          {
            gameId: 'connect-four',
            type: 'win',
            banner: {
              text: { ru: '4 В РЯД!', en: '4 IN A ROW!' },
              color: seat === 0 ? P0_COLOR : P1_COLOR,
              style: 'splash' as const,
              tiltDeg: -4,
              shake: true,
              durationMs: 950
            },
            sound: {
              id: 'c4-win',
              tones: [
                { freq: 523, durationMs: 90, wave: 'triangle', gain: 0.13, filterHz: 2200 },
                { freq: 659, delayMs: 80, durationMs: 100, wave: 'triangle', gain: 0.13, filterHz: 2300 },
                { freq: 784, delayMs: 160, durationMs: 190, wave: 'sine', gain: 0.14, filterHz: 2600 }
              ]
            },
            haptic: { pattern: [28, 30, 50], reason: 'impact' as const }
          }
        ]
      : full
        ? [
            {
              gameId: 'connect-four',
              type: 'draw',
              sound: {
                id: 'c4-draw',
                tones: [
                  { freq: 360, endFreq: 280, durationMs: 160, wave: 'triangle', gain: 0.09, filterHz: 1100 }
                ]
              },
              haptic: { pattern: [20], reason: 'impact' as const }
            }
          ]
        : [
            {
              gameId: 'connect-four',
              type: 'drop',
              sound: {
                id: 'c4-drop',
                tones: [
                  { freq: dropPitch + 120, endFreq: dropPitch, durationMs: 80, wave: 'sine', gain: 0.12, filterHz: 950 },
                  { freq: dropPitch - 40, delayMs: 65, durationMs: 55, wave: 'triangle', gain: 0.07, filterHz: 700 }
                ]
              },
              haptic: { pattern: [12], reason: 'impact' as const }
            }
          ];

    return {
      ok: true as const,
      state: nextState,
      roundCompleted,
      ...(won
        ? {
            outcome: {
              winnerSeat: seat,
              reason: 'FOUR_IN_A_ROW',
              reasonText: { ru: 'Четыре в ряд!', en: 'Four in a row!' }
            }
          }
        : full
          ? {
              outcome: {
                winnerSeat: null,
                reason: 'DRAW',
                reasonText: { ru: 'Ничья — поле заполнено', en: 'Draw — board is full' }
              }
            }
          : {}),
      events: [{ gameId: 'connect-four', type: 'drop', seat, row: dropRow, col }],
      cues
    };
  }
};
