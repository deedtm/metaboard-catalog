/**
 * Level 3 Chaos interactions for Memory Duel:
 * 1) memory-insight -> official games (Minesweeper / Battleship)
 * 2) memory-echo-shift -> community starter games (Connect Four / Corners)
 *
 * Both obey MetaBoard cross-game safety invariants: never mutate finished games,
 * never take a player's last life, never create an instant win or 0-move board.
 */

function gridSq(row: number, col: number): string {
  return `${String.fromCharCode(65 + col)}${row + 1}`;
}

const C4_AXES: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 0], [1, 1], [1, -1]
];

function c4HasFour(
  board: readonly (number | null)[],
  rows: number,
  cols: number,
  row: number,
  col: number,
  seat: number
): boolean {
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

function buildMemoryChaosCue(
  type: string,
  title: { ru: string; en: string },
  detailTitle: { ru: string; en: string },
  detail: { ru: string; en: string },
  color: string,
  isTrap: boolean
) {
  return {
    gameId: 'memory-duel',
    type,
    timing: 'immediate' as const,
    banner: {
      text: title,
      detailTitle,
      detail,
      detailDurationMs: 4200,
      color,
      style: 'splash' as const,
      tiltDeg: isTrap ? 5 : -4,
      durationMs: 880
    },
    sound: {
      id: isTrap ? 'ix-mem-trap-chaos' : 'ix-mem-insight',
      tones: isTrap
        ? [
            { freq: 240, endFreq: 140, durationMs: 140, wave: 'sawtooth' as const, gain: 0.1, filterHz: 850 },
            { freq: 180, endFreq: 110, delayMs: 100, durationMs: 150, wave: 'triangle' as const, gain: 0.1, filterHz: 680 }
          ]
        : [
            { freq: 523, durationMs: 75, wave: 'triangle' as const, gain: 0.12, filterHz: 2100 },
            { freq: 698, delayMs: 65, durationMs: 90, wave: 'triangle' as const, gain: 0.12, filterHz: 2300 },
            { freq: 988, delayMs: 135, durationMs: 140, wave: 'sine' as const, gain: 0.13, filterHz: 2500 }
          ]
    },
    haptic: { pattern: isTrap ? [30, 24, 30] : [20, 22], reason: 'impact' as const }
  };
}

export const memoryInsightInteraction = {
  id: 'memory-insight',
  name: { ru: 'Память разведчика', en: 'Scout Memory' },
  description: {
    ru: 'Серия совпадений (или каждая 2-я пара) в мемори открывает клетку в сапёре или пустую воду в морском бое; ловушка снимает лишнюю жизнь в сапёре',
    en: 'Matching streaks (or every 2nd pair) reveal a safe cell in Minesweeper or water in Battleship; a trap costs a spare Minesweeper life'
  },
  sourceGames: ['memory-duel'],
  targetGames: ['minesweeper', 'battleship'],

  applyEvent(
    event: { gameId: string; type: string; seat?: number; row?: number; col?: number; payload?: Record<string, unknown> },
    statesByGame: Record<string, unknown>,
    ctx: { actionSeq: number }
  ) {
    if (event.gameId !== 'memory-duel' || typeof event.seat !== 'number') return { statesByGame, cues: [] };
    const row0 = typeof event.row === 'number' ? event.row : 4;
    const col0 = typeof event.col === 'number' ? event.col : 4;

    const mines = statesByGame.minesweeper as
      | {
          mode: string;
          rows: number;
          cols: number;
          minesPlaced: boolean;
          outcome: unknown;
          lives: number[];
          safeRevealed: number[];
          board: Array<Array<{
            revealed: boolean;
            mine: boolean;
            adjacent: number;
            flaggedBySeats: number[];
            flagSeqs: Record<number, number>;
            revealedBy: number | null;
            lastTouchedSeq: number;
          }>>;
        }
      | undefined;

    if (event.type === 'trap') {
      if (mines && !mines.outcome && mines.mode === 'lives3' && (mines.lives[event.seat] ?? 0) > 1) {
        const lives = [...mines.lives];
        lives[event.seat] -= 1;
        return {
          statesByGame: { ...statesByGame, minesweeper: { ...mines, lives } },
          cues: [buildMemoryChaosCue(
            'ixMemoryTrapLife',
            { ru: 'МИНУС ЖИЗНЬ!', en: 'LIFE LOST!' },
            { ru: 'Хаос · Память разведчика', en: 'Chaos · Scout Memory' },
            {
              ru: `Ловушка в мемори сняла 1 жизнь у И${event.seat + 1} в сапёре`,
              en: `Memory trap removed 1 life from P${event.seat + 1} in Minesweeper`
            },
            '#d44646',
            true
          )]
        };
      }
      return { statesByGame, cues: [] };
    }

    if (event.type !== 'match') return { statesByGame, cues: [] };
    const streak = Number(event.payload?.streak ?? 1);
    const score = Number(event.payload?.score ?? 0);
    if (streak < 2 && !(score > 0 && score % 2 === 0)) {
      return { statesByGame, cues: [] };
    }

    if (mines && !mines.outcome && mines.minesPlaced) {
      const candidates: Array<[number, number, number]> = [];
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
        const board = mines.board.map((row) =>
          row.map((cell) => ({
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
            'ixMemoryInsight',
            { ru: 'ЯСНАЯ ПАМЯТЬ!', en: 'SHARP MEMORY!' },
            { ru: 'Хаос · Память разведчика', en: 'Chaos · Scout Memory' },
            {
              ru: `В сапёре безопасно открыта клетка ${sq}`,
              en: `Safely revealed cell ${sq} in Minesweeper`
            },
            '#6f52d4',
            false
          )]
        };
      }
    }

    const bs = statesByGame.battleship as
      | {
          mode: string;
          phase: string;
          rows: number;
          cols: number;
          outcome: unknown;
          boards: Array<Array<Array<{ shot: boolean; hasShip: boolean; radarWater?: boolean; lastTouchedSeq: number }>>>;
        }
      | undefined;

    if (bs && !bs.outcome && bs.phase === 'battle' && event.seat < 2) {
      const bIdx = bs.mode === 'arena' ? 0 : event.seat === 0 ? 1 : 0;
      const sea = bs.boards[bIdx];
      const candidates: Array<[number, number, number]> = [];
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
        const boards = bs.boards.map((b, i) =>
          i === bIdx ? b.map((row) => row.map((cell) => ({ ...cell }))) : b
        );
        boards[bIdx][rr][rc].radarWater = true;
        boards[bIdx][rr][rc].lastTouchedSeq = ctx.actionSeq;
        const sq = gridSq(rr, rc);
        return {
          statesByGame: { ...statesByGame, battleship: { ...bs, boards } },
          cues: [buildMemoryChaosCue(
            'ixMemoryInsight',
            { ru: 'ЯСНАЯ ПАМЯТЬ!', en: 'SHARP MEMORY!' },
            { ru: 'Хаос · Память разведчика', en: 'Chaos · Scout Memory' },
            {
              ru: `В морском бое отмечена пустая вода на ${sq}`,
              en: `Marked safe water at ${sq} in Battleship`
            },
            '#6f52d4',
            false
          )]
        };
      }
    }

    return { statesByGame, cues: [] };
  }
};

export const memoryEchoShiftInteraction = {
  id: 'memory-echo-shift',
  name: { ru: 'Эхо памяти', en: 'Memory Echo' },
  description: {
    ru: 'Серия совпадений (или каждая 2-я пара) в мемори сбрасывает бонус-фишку в «Четыре в ряд» или двигает фишку в «Уголках»; ловушка играет против вас',
    en: 'Matching streaks (or every 2nd pair) drop a bonus disc in Connect Four or advance a Corners piece; traps backfire'
  },
  sourceGames: ['memory-duel'],
  targetGames: ['connect-four', 'corners'],

  applyEvent(
    event: { gameId: string; type: string; seat?: number; row?: number; col?: number; payload?: Record<string, unknown> },
    statesByGame: Record<string, unknown>,
    ctx: { actionSeq: number }
  ) {
    if (event.gameId !== 'memory-duel' || typeof event.seat !== 'number' || event.seat >= 2) {
      return { statesByGame, cues: [] };
    }
    const isTrap = event.type === 'trap';
    if (!isTrap && event.type !== 'match') {
      return { statesByGame, cues: [] };
    }
    if (!isTrap) {
      const streak = Number(event.payload?.streak ?? 1);
      const score = Number(event.payload?.score ?? 0);
      if (streak < 2 && !(score > 0 && score % 2 === 0)) {
        return { statesByGame, cues: [] };
      }
    }

    const col0 = typeof event.col === 'number' ? event.col : 3;

    const c4 = statesByGame['connect-four'] as
      | {
          rows: number;
          cols: number;
          board: Array<number | null>;
          cellSeq?: number[];
          finished: boolean;
          lastMove: { row: number; col: number } | null;
          seq: number;
        }
      | undefined;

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
          const nextCellSeq = Array.isArray(c4.cellSeq)
            ? [...c4.cellSeq]
            : Array(c4.rows * c4.cols).fill(c4.seq || 1);
          nextCellSeq[dropRow * c4.cols + col] = ctx.actionSeq;
          const sq = gridSq(dropRow, col);
          return {
            statesByGame: {
              ...statesByGame,
              'connect-four': {
                ...c4,
                board: nextBoard,
                cellSeq: nextCellSeq,
                lastMove: { row: dropRow, col },
                seq: ctx.actionSeq
              }
            },
            cues: [buildMemoryChaosCue(
              'ixMemoryEchoC4',
              isTrap ? { ru: 'ШТРАФ В РЯД!', en: 'PENALTY DROP!' } : { ru: 'ЭХО ФИШКА!', en: 'ECHO DISC!' },
              { ru: 'Хаос · Эхо памяти', en: 'Chaos · Memory Echo' },
              isTrap
                ? {
                    ru: `Ловушка сбросила фишку И${discSeat + 1} в «Четыре в ряд» на ${sq}`,
                    en: `Memory trap dropped a P${discSeat + 1} disc in Connect Four at ${sq}`
                  }
                : {
                    ru: `В «Четыре в ряд» добавлена бонусная фишка И${discSeat + 1} на ${sq}`,
                    en: `Dropped a bonus P${discSeat + 1} disc in Connect Four at ${sq}`
                  },
              isTrap ? '#d44646' : '#6f52d4',
              isTrap
            )]
          };
        }
      }
    }

    const crn = statesByGame.corners as
      | {
          rows: number;
          cols: number;
          size: '3x3' | '2x3';
          board: Array<number | null>;
          cellSeq?: number[];
          finished: boolean;
          lastMove: { from: { row: number; col: number }; to: { row: number; col: number }; jumps: number } | null;
          seq: number;
        }
      | undefined;

    if (crn && !crn.finished) {
      const seat = event.seat;
      const goalR = seat === 0 ? 0 : crn.rows - 1;
      const goalC = seat === 0 ? 0 : crn.cols - 1;
      const h = crn.size === '2x3' ? 2 : 3;
      const homeTarget = h * 3;
      const inGoal = (r: number, c: number) =>
        seat === 0 ? r < h && c < 3 : r >= crn.rows - h && c >= crn.cols - 3;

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
            const nextCellSeq = Array.isArray(crn.cellSeq)
              ? [...crn.cellSeq]
              : Array(crn.rows * crn.cols).fill(crn.seq || 1);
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
                'ixMemoryEchoCorners',
                isTrap ? { ru: 'ОТКАТ УГОЛКОВ!', en: 'PUSHED BACK!' } : { ru: 'РЫВОК ПАМЯТИ!', en: 'MEMORY PUSH!' },
                { ru: 'Хаос · Эхо памяти', en: 'Chaos · Memory Echo' },
                isTrap
                  ? {
                      ru: `Ловушка откатила фишку И${seat + 1} в «Уголках» (${fromSq} на ${toSq})`,
                      en: `Memory trap pushed P${seat + 1}'s Corners piece from ${fromSq} to ${toSq}`
                    }
                  : {
                      ru: `В «Уголках» фишка И${seat + 1} сдвинулась вперёд (${fromSq} на ${toSq})`,
                      en: `Advanced P${seat + 1}'s Corners piece from ${fromSq} to ${toSq}`
                    },
                isTrap ? '#d44646' : '#6f52d4',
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
