/**
 * Level 1 (Beginner) MetaBoard reference game: Connect Four ("Четыре в ряд").
 * Shows the minimal complete GameModule contract: grid surface, immutable state,
 * gravity column drop, 4-in-a-row win detection, and bilingual rules.
 */

export interface ConnectFourState {
  rows: number;
  cols: number;
  turnSeat: number;
  board: Array<number | null>;
  lastMove: { row: number; col: number } | null;
  winnerSeat: number | null;
  finished: boolean;
  seq: number;
}

export interface ConnectFourPublicState {
  rows: number;
  cols: number;
  turnSeat: number;
  board: Array<number | null>;
  lastMove: { row: number; col: number } | null;
  winnerSeat: number | null;
  finished: boolean;
}

const AXES: ReadonlyArray<readonly [number, number]> = [
  [0, 1],
  [1, 0],
  [1, 1],
  [1, -1]
];

function hasFourInRow(
  board: readonly (number | null)[],
  rows: number,
  cols: number,
  row: number,
  col: number,
  seat: number
): boolean {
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
  accentColor: '#e07a5f',
  minPlayers: 2,
  maxPlayers: 2,
  estimatedRounds: 14,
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
      board: Array(rows * cols).fill(null),
      lastMove: null,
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
      board: [...state.board],
      lastMove: state.lastMove ? { ...state.lastMove } : null,
      winnerSeat: state.winnerSeat,
      finished: state.finished
    };
  },

  getExpectedSeat(state: ConnectFourState): number {
    return state.turnSeat;
  },

  getBoardItems(pub: ConnectFourPublicState) {
    const items = [];
    for (let r = 0; r < pub.rows; r += 1) {
      for (let c = 0; c < pub.cols; c += 1) {
        const owner = pub.board[r * pub.cols + c];
        if (owner === null) continue;
        const isLast = pub.lastMove?.row === r && pub.lastMove?.col === c;
        items.push({
          row: r,
          col: c,
          gameId: 'connect-four',
          accentColor: owner === 0 ? '#df5f43' : '#269486',
          kind: 'disc',
          ownerSeat: owner,
          lastTouchedSeq: isLast ? 2 : 1,
          phantomSlot: 'topLeft' as const,
          ...(isLast ? { variant: 'last' } : {})
        });
      }
    }
    return items;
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

    let dropRow = -1;
    for (let r = state.rows - 1; r >= 0; r -= 1) {
      if (state.board[r * state.cols + col] === null) {
        dropRow = r;
        break;
      }
    }
    if (dropRow === -1) {
      return { ok: false as const, error: 'COLUMN_FULL' };
    }

    const nextBoard = [...state.board];
    nextBoard[dropRow * state.cols + col] = seat;

    const won = hasFourInRow(nextBoard, state.rows, state.cols, dropRow, col, seat);
    const full = !won && nextBoard.every((cell) => cell !== null);
    const nextState: ConnectFourState = {
      ...state,
      board: nextBoard,
      turnSeat: won || full ? state.turnSeat : (seat + 1) % 2,
      lastMove: { row: dropRow, col },
      winnerSeat: won ? seat : null,
      finished: won || full,
      seq: ctx.actionSeq
    };

    return {
      ok: true as const,
      state: nextState,
      roundCompleted: true,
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
      cues: won
        ? [
            {
              gameId: 'connect-four',
              type: 'win',
              banner: {
                text: { ru: '4 В РЯД!', en: '4 IN A ROW!' },
                color: seat === 0 ? '#df5f43' : '#269486',
                style: 'splash' as const,
                shake: true,
                durationMs: 900
              },
              haptic: { pattern: [25, 30, 50], reason: 'impact' as const }
            }
          ]
        : []
    };
  }
};
