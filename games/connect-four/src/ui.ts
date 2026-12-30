export const CONNECT_FOUR_ICON_SVG =
  '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">' +
  '<rect x="3" y="3" width="34" height="34" rx="9" fill="#3b97d3"/>' +
  '<circle cx="13" cy="14" r="4.2" fill="#fff"/>' +
  '<circle cx="27" cy="14" r="4.2" fill="#df5f43"/>' +
  '<circle cx="13" cy="26" r="4.2" fill="#df5f43"/>' +
  '<circle cx="27" cy="26" r="4.2" fill="#f6c453"/>' +
  '</svg>';

export const CONNECT_FOUR_STYLES = `
.c4-disc {
  width: 72%;
  height: 72%;
  border-radius: 999px;
  display: block;
  box-shadow: inset 0 -3px 0 rgba(0, 0, 0, 0.22), 0 2px 4px rgba(0, 0, 0, 0.16);
  border: 2.5px solid rgba(255, 255, 255, 0.85);
}
.c4-disc.is-p0 { background: var(--p0, #df5f43); }
.c4-disc.is-p1 { background: var(--p1, #269486); }
.c4-disc.is-ghost {
  width: 44%;
  height: 44%;
  border-width: 1.5px;
  box-shadow: none;
}
.c4-disc.is-last {
  outline: 3px solid #f6c453;
  outline-offset: -5px;
}
`;

export const connectFourUiPlugin = {
  id: 'connect-four',

  renderIcon(size = 24): HTMLElement {
    const wrap = document.createElement('span');
    wrap.className = 'mb-game-emblem';
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.innerHTML = CONNECT_FOUR_ICON_SVG.replace(
      '<svg ',
      `<svg width="${size}" height="${size}" `
    );
    return wrap;
  },

  watermarkSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
    '<rect x="3" y="3" width="18" height="18" rx="4"/>' +
    '<circle cx="9" cy="9" r="2"/><circle cx="15" cy="9" r="2"/>' +
    '<circle cx="9" cy="15" r="2"/><circle cx="15" cy="15" r="2"/></svg>',

  renderBoardItem(
    item: { ownerSeat?: number; variant?: string },
    _isActive: boolean,
    isGhost: boolean
  ): HTMLElement {
    const disc = document.createElement('span');
    disc.className = `c4-disc is-p${item.ownerSeat === 1 ? 1 : 0}${isGhost ? ' is-ghost' : ''}${item.variant === 'last' && !isGhost ? ' is-last' : ''}`;
    return disc;
  },

  onBoardCellClick(
    _row: number,
    col: number,
    ctx: { isMyTurn: boolean; sendAction(action: unknown): void }
  ): void {
    if (!ctx.isMyTurn) return;
    ctx.sendAction({ type: 'drop', col });
  },

  getStatusHint(ctx: { isMyTurn: boolean; lang: 'ru' | 'en' }): string | null {
    if (!ctx.isMyTurn) return null;
    return ctx.lang === 'ru' ? 'Нажми на столбец' : 'Tap any column';
  }
};
