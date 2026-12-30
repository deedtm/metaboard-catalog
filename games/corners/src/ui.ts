import { getCornersLegalTargets, type CornersPublicState } from './game.js';

export const CORNERS_ICON_SVG =
  '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">' +
  '<rect x="3" y="3" width="34" height="34" rx="9" fill="#269486"/>' +
  '<polygon points="10,30 10,16 24,30" fill="#fff" opacity="0.92"/>' +
  '<polygon points="30,10 30,24 16,10" fill="#f6c453"/>' +
  '</svg>';

export const CORNERS_STYLES = `
.crn-piece {
  width: 68%;
  height: 68%;
  border-radius: 10px;
  display: block;
  border: 2.5px solid rgba(255, 255, 255, 0.9);
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.22);
  transform: rotate(45deg) scale(0.84);
  transition: transform 140ms ease;
}
.crn-piece.is-p0 { background: var(--p0, #df5f43); }
.crn-piece.is-p1 { background: var(--p1, #269486); }
.crn-piece.is-selected { transform: rotate(45deg) scale(0.96); outline: 3px solid #f6c453; }
.crn-piece.is-ghost { width: 42%; height: 42%; border-width: 1.5px; box-shadow: none; }
.crn-target-dot {
  position: absolute;
  width: 30%;
  height: 30%;
  border-radius: 999px;
  background: rgba(38, 148, 134, 0.72);
  border: 2px solid #fff;
  pointer-events: none;
  z-index: 4;
}
.crn-hud {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  font-size: 0.84rem;
  font-weight: 900;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--surface-alt, rgba(0,0,0,0.06));
  border: 1.5px solid var(--line, rgba(0,0,0,0.12));
}
.crn-hud-dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  transform: rotate(45deg);
  display: inline-block;
}
`;

let selectedCell: { row: number; col: number } | null = null;

export const cornersUiPlugin = {
  id: 'corners',

  renderIcon(size = 24): HTMLElement {
    const wrap = document.createElement('span');
    wrap.className = 'mb-game-emblem';
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.innerHTML = CORNERS_ICON_SVG.replace(
      '<svg ',
      `<svg width="${size}" height="${size}" `
    );
    return wrap;
  },

  watermarkSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
    '<polygon points="4,20 4,9 15,20"/><polygon points="20,4 20,15 9,4"/></svg>',

  resetUiState(): void {
    selectedCell = null;
  },

  renderHud(ctx: { slot: { publicState: unknown }; lang: 'ru' | 'en' }): HTMLElement {
    const pub = ctx.slot.publicState as CornersPublicState;
    const hud = document.createElement('div');
    hud.className = 'crn-hud';
    const mk = (seat: number, count: number) => {
      const span = document.createElement('span');
      span.style.display = 'inline-flex';
      span.style.alignItems = 'center';
      span.style.gap = '6px';
      const dot = document.createElement('span');
      dot.className = 'crn-hud-dot';
      dot.style.background = seat === 0 ? 'var(--p0, #df5f43)' : 'var(--p1, #269486)';
      const txt = document.createElement('span');
      txt.textContent = `${count}/${pub.homeTarget}`;
      span.append(dot, txt);
      return span;
    };
    const sep = document.createElement('span');
    sep.textContent = '·';
    hud.append(mk(0, pub.homeCounts[0]), sep, mk(1, pub.homeCounts[1]));
    return hud;
  },

  renderBoardItem(
    item: { row: number; col: number; ownerSeat?: number },
    isActive: boolean,
    isGhost: boolean
  ): HTMLElement {
    const el = document.createElement('span');
    const isSel =
      isActive && !isGhost && selectedCell?.row === item.row && selectedCell?.col === item.col;
    el.className = `crn-piece is-p${item.ownerSeat === 1 ? 1 : 0}${isGhost ? ' is-ghost' : ''}${isSel ? ' is-selected' : ''}`;
    return el;
  },

  decorateActiveCell(
    cellEl: HTMLElement,
    row: number,
    col: number,
    ctx: { slot: { publicState: unknown }; isMyTurn: boolean }
  ): void {
    if (!ctx.isMyTurn || !selectedCell) return;
    const pub = ctx.slot.publicState as CornersPublicState;
    const targets = getCornersLegalTargets(
      pub.board,
      pub.rows,
      pub.cols,
      selectedCell,
      pub.diagonalJumps
    );
    if (targets.has(`${row},${col}`)) {
      const dot = document.createElement('span');
      dot.className = 'crn-target-dot';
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
