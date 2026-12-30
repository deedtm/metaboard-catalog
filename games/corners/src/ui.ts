import { getCornerZones, getCornersLegalTargets, type CornersPublicState } from './game.js';

export const CORNERS_ICON_SVG =
  '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">' +
  '<defs><linearGradient id="mbcrnbg" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0%" stop-color="#2da899"/><stop offset="100%" stop-color="#1b6b61"/></linearGradient></defs>' +
  '<rect x="3" y="3" width="34" height="34" rx="10" fill="url(#mbcrnbg)"/>' +
  '<path d="M8 32L8 16L24 32Z" fill="#df5f43" fill-opacity="0.34"/>' +
  '<path d="M32 8L32 24L16 8Z" fill="#f6c453" fill-opacity="0.38"/>' +
  '<rect x="10.2" y="23.2" width="6.6" height="6.6" rx="2.2" transform="rotate(45 13.5 26.5)" fill="#df5f43" stroke="#fff" stroke-width="1.3"/>' +
  '<rect x="23.2" y="10.2" width="6.6" height="6.6" rx="2.2" transform="rotate(45 26.5 13.5)" fill="#f6c453" stroke="#fff" stroke-width="1.3"/>' +
  '<path d="M16.5 23.5Q17 14 23 16" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-dasharray="2.8 2.8"/>' +
  '<polygon points="24.2,17.2 21.5,14.8 25,13.6" fill="#fff"/>' +
  '</svg>';

export const CORNERS_STYLES = `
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

let selectedCell: { row: number; col: number } | null = null;
let lastTrackedSeq = -1;
let hoppedKey: string | null = null;

function syncHopAnim(pub: CornersPublicState): void {
  if (pub.seq === lastTrackedSeq) return;
  hoppedKey =
    lastTrackedSeq >= 0 && pub.lastMove ? `${pub.lastMove.to.row},${pub.lastMove.to.col}` : null;
  lastTrackedSeq = pub.seq;
  if (hoppedKey) {
    const snap = lastTrackedSeq;
    queueMicrotask(() => {
      if (lastTrackedSeq === snap) hoppedKey = null;
    });
  }
}

export const cornersUiPlugin = {
  id: 'corners',

  renderIcon(size = 24): HTMLElement {
    const wrap = document.createElement('span');
    wrap.className = 'mb-game-emblem';
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.innerHTML = CORNERS_ICON_SVG.replace(
      '<svg ',
      `<svg width="${size}" height="${size}" aria-hidden="true" `
    );
    return wrap;
  },

  // Inner SVG primitives only (embedded inside backdrop.ts <g>)
  watermarkSvg:
    '<path d="M4 20L4 10L14 20Z" stroke="none"/>' +
    '<path d="M20 4L20 14L10 4Z" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
    '<path d="M9 15Q12 10 15 9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="2 2"/>',

  resetUiState(): void {
    selectedCell = null;
    lastTrackedSeq = -1;
    hoppedKey = null;
  },

  getTurnDotStyle(seat: number): { bg: string; border?: string } {
    return seat === 0
      ? { bg: '#df5f43', border: '#8f2e18' }
      : { bg: '#269486', border: '#14554d' };
  },

  renderHud(ctx: {
    slot: { publicState: unknown };
    players?: readonly { nickname: string }[];
    lang: 'ru' | 'en';
  }): HTMLElement {
    const pub = ctx.slot.publicState as CornersPublicState;
    const hud = document.createElement('div');
    hud.className = 'mb-crn-hud';
    hud.dataset.showsTurn = 'true';
    for (let seat = 0; seat < 2; seat += 1) {
      const pill = document.createElement('span');
      pill.className = `mb-crn-pill is-p${seat} ${!pub.finished && pub.turnSeat === seat ? 'is-turn' : ''}`;
      const dot = document.createElement('span');
      dot.className = 'mb-crn-hud-dot';
      dot.style.background = seat === 0 ? '#df5f43' : '#269486';
      const txt = document.createElement('span');
      const name = ctx.players?.[seat]?.nickname || (ctx.lang === 'ru' ? `И${seat + 1}` : `P${seat + 1}`);
      txt.textContent = `${name} ${pub.homeCounts[seat]}/${pub.homeTarget}`;
      pill.append(dot, txt);
      hud.appendChild(pill);
    }
    return hud;
  },

  renderBoardItem(
    item: { row: number; col: number; ownerSeat?: number; variant?: string },
    isActive: boolean,
    isGhost: boolean,
    ctx?: { slot: { publicState: unknown } }
  ): HTMLElement {
    const el = document.createElement('span');
    const classes = ['mb-crn-piece', item.ownerSeat === 1 ? 'is-p1' : 'is-p0'];
    if (isGhost) {
      classes.push('is-ghost');
    } else if (isActive && ctx) {
      const pub = ctx.slot.publicState as CornersPublicState;
      syncHopAnim(pub);
      if (selectedCell?.row === item.row && selectedCell?.col === item.col) {
        classes.push('is-selected');
      } else if (item.variant === 'last') {
        classes.push('is-last');
      }
      if (hoppedKey === `${item.row},${item.col}`) {
        classes.push('is-hop');
      }
    }
    el.className = classes.join(' ');
    return el;
  },

  decorateActiveCell(
    cellEl: HTMLElement,
    row: number,
    col: number,
    ctx: { slot: { publicState: unknown }; isMyTurn: boolean }
  ): void {
    const pub = ctx.slot.publicState as CornersPublicState;
    syncHopAnim(pub);
    const { p0Start, p1Start } = getCornerZones(pub.rows, pub.cols, pub.size);
    if (p1Start.some((c) => c.row === row && c.col === col)) {
      cellEl.classList.add('mb-crn-goal-p0');
    } else if (p0Start.some((c) => c.row === row && c.col === col)) {
      cellEl.classList.add('mb-crn-goal-p1');
    }
    if (pub.lastMove && pub.lastMove.from.row === row && pub.lastMove.from.col === col) {
      cellEl.classList.add('mb-crn-origin');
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
    if (jumps !== undefined) {
      const dot = document.createElement('span');
      dot.className = `mb-crn-target-dot is-p${pub.turnSeat} ${jumps >= 1 ? 'is-jump' : ''}`;
      cellEl.appendChild(dot);
    }
  },

  onBoardCellClick(
    row: number,
    col: number,
    ctx: {
      slot: { publicState: unknown };
      isMyTurn: boolean;
      sendAction(action: unknown): void;
      rerender(): void;
    }
  ): void {
    if (!ctx.isMyTurn) return;
    const pub = ctx.slot.publicState as CornersPublicState;
    if (pub.finished) return;
    const cellOwner = pub.board[row * pub.cols + col];
    if (cellOwner === pub.turnSeat) {
      selectedCell =
        selectedCell?.row === row && selectedCell?.col === col ? null : { row, col };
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
          type: 'move',
          fromRow: from.row,
          fromCol: from.col,
          toRow: row,
          toCol: col
        });
      }
    }
  },

  getStatusHint(ctx: { isMyTurn: boolean; lang: 'ru' | 'en' }): string | null {
    if (!ctx.isMyTurn) return null;
    if (!selectedCell) {
      return ctx.lang === 'ru' ? 'Выбери фишку' : 'Select a piece';
    }
    return ctx.lang === 'ru' ? 'Выбери цель или прыгни цепочкой' : 'Choose destination or jump chain';
  }
};
