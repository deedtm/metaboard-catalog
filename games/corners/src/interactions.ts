/**
 * Level 2 Chaos interaction for Corners ("Рывок уголков").
 * Triggered by a combo jump chain (2+ jumps in a single move).
 * Safely interacts with official Minesweeper or Reversi boards without soft-locking.
 */

function gridSq(row: number, col: number): string {
  return `${String.fromCharCode(65 + col)}${row + 1}`;
}

const REV_DIRS: ReadonlyArray<readonly [number, number]> = [
  [-1, -1], [-1, 0], [-1, 1],
  [0, -1],           [0, 1],
  [1, -1],  [1, 0],  [1, 1]
];

function hasReversiLegalMove(board: Array<Array<number | null>>, seat: number): boolean {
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

export const cornersSurgeInteraction = {
  id: 'corners-surge',
  name: { ru: 'Рывок уголков', en: 'Corners Surge' },
  description: {
    ru: 'Цепочка из 2+ прыжков в уголках открывает безопасную клетку в сапёре или перекрашивает фишку в реверси',
    en: 'A 2+ jump chain in Corners reveals a safe cell in Minesweeper or flips a non-corner disc in Reversi'
  },
  sourceGames: ['corners'],
  targetGames: ['minesweeper', 'reversi'],

  applyEvent(
    event: { gameId: string; type: string; seat?: number; row?: number; col?: number; payload?: Record<string, unknown> },
    statesByGame: Record<string, unknown>,
    ctx: { actionSeq: number }
  ) {
    const jumps = Number(event.payload?.jumps ?? 0);
    if (event.gameId !== 'corners' || event.type !== 'move' || jumps < 2 || typeof event.seat !== 'number') {
      return { statesByGame, cues: [] };
    }
    const row0 = typeof event.row === 'number' ? event.row : 4;
    const col0 = typeof event.col === 'number' ? event.col : 4;

    const mines = statesByGame.minesweeper as
      | {
          rows: number;
          cols: number;
          minesPlaced: boolean;
          outcome: unknown;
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
          cues: [buildSurgeCue({
            ru: `В сапёре безопасно открыта клетка ${sq}`,
            en: `Safely revealed cell ${sq} in Minesweeper`
          })]
        };
      }
    }

    const rev = statesByGame.reversi as
      | {
          board: Array<Array<number | null>>;
          cellSeq: number[][];
          counts: [number, number];
          turn: number;
          outcome: unknown;
          lastTouchedSeq: number;
        }
      | undefined;

    if (rev && !rev.outcome && (event.seat === 0 || event.seat === 1)) {
      const seat = event.seat;
      const opp = seat === 0 ? 1 : 0;
      const n = rev.board.length;
      const candidates: Array<[number, number, number]> = [];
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
              counts: [c0, c1] as [number, number],
              lastTouchedSeq: ctx.actionSeq
            }
          },
          cues: [buildSurgeCue({
            ru: `В реверси фишка на ${sq} перекрасилась в цвет И${seat + 1}`,
            en: `Flipped Reversi disc at ${sq} to P${seat + 1}`
          })]
        };
      }
    }

    return { statesByGame, cues: [] };
  }
};

function buildSurgeCue(detail: { ru: string; en: string }) {
  return {
    gameId: 'corners',
    type: 'ixCornersSurge',
    timing: 'immediate' as const,
    banner: {
      text: { ru: 'РЫВОК УГОЛКОВ!', en: 'CORNERS SURGE!' },
      detailTitle: { ru: 'Хаос · Рывок уголков', en: 'Chaos · Corners Surge' },
      detail,
      detailDurationMs: 4200,
      color: '#269486',
      style: 'splash' as const,
      tiltDeg: 4,
      durationMs: 880
    },
    sound: {
      id: 'ix-corners-surge',
      tones: [
        { freq: 440, durationMs: 75, wave: 'triangle' as const, gain: 0.12, filterHz: 1900 },
        { freq: 659, delayMs: 65, durationMs: 90, wave: 'triangle' as const, gain: 0.12, filterHz: 2200 },
        { freq: 880, delayMs: 135, durationMs: 140, wave: 'sine' as const, gain: 0.13, filterHz: 2400 }
      ]
    },
    haptic: { pattern: [22, 24, 22], reason: 'impact' as const }
  };
}
