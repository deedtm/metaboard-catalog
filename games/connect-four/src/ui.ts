import type { ConnectFourPublicState } from './game.js';

export const CONNECT_FOUR_ICON_SVG =
  '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">' +
  '<defs><linearGradient id="mbc4bg" x1="0" y1="0" x2="0" y2="1">' +
  '<stop offset="0%" stop-color="#4e9ad8"/><stop offset="100%" stop-color="#29649c"/></linearGradient></defs>' +
  '<rect x="3" y="3" width="34" height="34" rx="10" fill="url(#mbc4bg)"/>' +
  '<rect x="6" y="7" width="28" height="26" rx="6" fill="#1e4b77" fill-opacity="0.45"/>' +
  '<circle cx="12.5" cy="13.5" r="4.1" fill="#df5f43" stroke="#fff" stroke-opacity="0.65" stroke-width="1"/>' +
  '<circle cx="11.2" cy="12.1" r="1.2" fill="#fff" fill-opacity="0.45"/>' +
  '<circle cx="20" cy="13.5" r="3.9" fill="#0d233a" fill-opacity="0.5"/>' +
  '<circle cx="27.5" cy="13.5" r="4.1" fill="#e8a825" stroke="#fff" stroke-opacity="0.65" stroke-width="1"/>' +
  '<circle cx="26.2" cy="12.1" r="1.2" fill="#fff" fill-opacity="0.5"/>' +
  '<circle cx="12.5" cy="20" r="3.9" fill="#0d233a" fill-opacity="0.5"/>' +
  '<circle cx="20" cy="20" r="4.1" fill="#df5f43" stroke="#fff" stroke-opacity="0.65" stroke-width="1"/>' +
  '<circle cx="18.7" cy="18.6" r="1.2" fill="#fff" fill-opacity="0.45"/>' +
  '<circle cx="27.5" cy="20" r="3.9" fill="#0d233a" fill-opacity="0.5"/>' +
  '<circle cx="12.5" cy="26.5" r="4.1" fill="#e8a825" stroke="#fff" stroke-opacity="0.65" stroke-width="1"/>' +
  '<circle cx="20" cy="26.5" r="4.1" fill="#e8a825" stroke="#fff" stroke-opacity="0.65" stroke-width="1"/>' +
  '<circle cx="27.5" cy="26.5" r="4.1" fill="#df5f43" stroke="#fff" stroke-opacity="0.9" stroke-width="1.2"/>' +
  '<circle cx="26.2" cy="25.1" r="1.2" fill="#fff" fill-opacity="0.55"/>' +
  '</svg>';

export const CONNECT_FOUR_STYLES = `
@keyframes mb-c4-drop {
  0% { transform: translateY(-220%) scale(0.92); opacity: 0.55; }
  72% { transform: translateY(8%) scale(1.04); opacity: 1; }
  88% { transform: translateY(-4%) scale(0.98); }
  100% { transform: translateY(0) scale(1); opacity: 1; }
}
@keyframes mb-c4-win-pulse {
  0%, 100% { box-shadow: inset 0 -4px 0 rgba(0, 0, 0, 0.2), 0 0 0 3px #f6c453, 0 0 14px rgba(246, 196, 83, 0.72); }
  50% { box-shadow: inset 0 -4px 0 rgba(0, 0, 0, 0.2), 0 0 0 4px #ffe08a, 0 0 22px rgba(246, 196, 83, 0.95); }
}
.mb-c4-slot {
  position: relative;
}
.mb-c4-slot::after {
  content: '';
  position: absolute;
  inset: 14%;
  border-radius: 999px;
  border: 1.5px solid rgba(59, 130, 196, 0.3);
  background: rgba(30, 75, 119, 0.08);
  pointer-events: none;
  z-index: 0;
}
[data-theme='dark'] .mb-c4-slot::after {
  border-color: rgba(148, 198, 245, 0.36);
  background: rgba(10, 22, 40, 0.32);
}
.mb-c4-slot.mb-c4-landing::after {
  border: 2.5px dashed #df5f43;
  background: rgba(223, 95, 67, 0.14);
  z-index: 6;
}
.mb-c4-slot.mb-c4-landing.is-p1::after {
  border-color: #e8a825;
  background: rgba(232, 168, 37, 0.16);
}
.mb-c4-disc {
  width: 78%;
  height: 78%;
  border-radius: 999px;
  display: block;
  position: relative;
  z-index: 3;
  box-shadow:
    inset 0 -4px 0 rgba(0, 0, 0, 0.24),
    inset 0 3px 5px rgba(255, 255, 255, 0.34),
    0 2px 5px rgba(0, 0, 0, 0.22);
  border: 2px solid rgba(255, 255, 255, 0.85);
}
.mb-c4-disc::before {
  content: '';
  position: absolute;
  inset: 18%;
  border-radius: 999px;
  border: 1.5px solid rgba(255, 255, 255, 0.32);
}
.mb-c4-disc.is-p0 {
  background: radial-gradient(circle at 34% 30%, #f28a72 0%, #df5f43 58%, #b63d24 100%);
}
.mb-c4-disc.is-p1 {
  background: radial-gradient(circle at 34% 30%, #ffd56b 0%, #e8a825 58%, #b57b0d 100%);
  border-color: rgba(255, 250, 232, 0.92);
}
.mb-c4-disc.is-drop {
  animation: mb-c4-drop 290ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.mb-c4-disc.is-last {
  outline: 2.5px solid #ffffff;
  outline-offset: -6px;
}
.mb-c4-disc.is-win {
  animation: mb-c4-win-pulse 1.1s ease-in-out infinite;
  z-index: 5;
}
.mb-c4-disc.is-ghost {
  width: 44%;
  height: 44%;
  border-width: 1.5px;
  box-shadow: none;
  animation: none;
}
.mb-c4-disc.is-ghost::before {
  display: none;
}
.mb-c4-hud {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 5px 12px;
  border-radius: 999px;
  background: var(--surface-alt, rgba(0, 0, 0, 0.05));
  border: 1.5px solid var(--line, rgba(0, 0, 0, 0.12));
  font-size: 0.82rem;
  font-weight: 800;
  color: var(--ink, #1f2436);
}
.mb-c4-pill {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 7px;
  border-radius: 999px;
}
.mb-c4-pill.is-turn.is-p0 {
  background: color-mix(in srgb, #df5f43 16%, var(--surface, #fff));
  box-shadow: inset 0 0 0 1.8px rgba(223, 95, 67, 0.72);
}
.mb-c4-pill.is-turn.is-p1 {
  background: color-mix(in srgb, #e8a825 18%, var(--surface, #fff));
  box-shadow: inset 0 0 0 1.8px rgba(232, 168, 37, 0.78);
}
.mb-c4-dot {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  display: inline-block;
  border: 1.5px solid rgba(255, 255, 255, 0.88);
  box-shadow: inset 0 -2px 0 rgba(0, 0, 0, 0.2);
}
.mb-c4-dot.is-p0 { background: #df5f43; }
.mb-c4-dot.is-p1 { background: #e8a825; }
@media (prefers-reduced-motion: reduce) {
  .mb-c4-disc.is-drop, .mb-c4-disc.is-win { animation: none; }
}
`;

let lastTrackedSeq = -1;
let animatedKey: string | null = null;

function syncDropAnim(pub: ConnectFourPublicState): void {
  if (pub.seq === lastTrackedSeq) return;
  animatedKey = lastTrackedSeq >= 0 && pub.lastMove ? `${pub.lastMove.row},${pub.lastMove.col}` : null;
  lastTrackedSeq = pub.seq;
  if (animatedKey) {
    const snap = lastTrackedSeq;
    queueMicrotask(() => {
      if (lastTrackedSeq === snap) animatedKey = null;
    });
  }
}

export const connectFourUiPlugin = {
  id: 'connect-four',

  renderIcon(size = 24): HTMLElement {
    const wrap = document.createElement('span');
    wrap.className = 'mb-game-emblem';
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.innerHTML = CONNECT_FOUR_ICON_SVG.replace(
      '<svg ',
      `<svg width="${size}" height="${size}" aria-hidden="true" `
    );
    return wrap;
  },

  // Inner SVG primitives only (embedded inside backdrop.ts <g>)
  // Diagonal 4-in-a-row line — unmistakably distinct from Reversi
  watermarkSvg:
    '<line x1="4" y1="20" x2="20" y2="4" stroke="currentColor" stroke-width="1.5" stroke-dasharray="2 2"/>' +
    '<circle cx="5.5" cy="18.5" r="2.2" stroke="none"/>' +
    '<circle cx="9.8" cy="14.2" r="2.2" stroke="none"/>' +
    '<circle cx="14.2" cy="9.8" r="2.2" stroke="none"/>' +
    '<circle cx="18.5" cy="5.5" r="2.2" fill="none" stroke="currentColor" stroke-width="1.7"/>',

  resetUiState(): void {
    lastTrackedSeq = -1;
    animatedKey = null;
  },

  getTurnDotStyle(seat: number): { bg: string; border?: string } {
    return seat === 0
      ? { bg: '#df5f43', border: '#8f2e18' }
      : { bg: '#e8a825', border: '#8f6106' };
  },

  renderHud(ctx: {
    slot: { publicState: unknown };
    players?: readonly { nickname: string }[];
    lang: 'ru' | 'en';
  }): HTMLElement {
    const pub = ctx.slot.publicState as ConnectFourPublicState;
    const hud = document.createElement('div');
    hud.className = 'mb-c4-hud';
    hud.dataset.showsTurn = 'true';
    for (let seat = 0; seat < 2; seat += 1) {
      const pill = document.createElement('span');
      pill.className = `mb-c4-pill is-p${seat} ${!pub.finished && pub.turnSeat === seat ? 'is-turn' : ''}`;
      const dot = document.createElement('span');
      dot.className = `mb-c4-dot is-p${seat}`;
      const txt = document.createElement('span');
      const name = ctx.players?.[seat]?.nickname || (ctx.lang === 'ru' ? `И${seat + 1}` : `P${seat + 1}`);
      txt.textContent = `${name} ${pub.counts[seat]}`;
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
    const disc = document.createElement('span');
    const classes = ['mb-c4-disc', item.ownerSeat === 1 ? 'is-p1' : 'is-p0'];
    if (isGhost) {
      classes.push('is-ghost');
    } else if (isActive && ctx) {
      const pub = ctx.slot.publicState as ConnectFourPublicState;
      syncDropAnim(pub);
      if (item.variant === 'win') classes.push('is-win');
      else if (item.variant === 'last') classes.push('is-last');
      if (animatedKey === `${item.row},${item.col}`) classes.push('is-drop');
    }
    disc.className = classes.join(' ');
    return disc;
  },

  decorateActiveCell(
    cellEl: HTMLElement,
    row: number,
    col: number,
    ctx: { slot: { publicState: unknown }; isMyTurn: boolean }
  ): void {
    const pub = ctx.slot.publicState as ConnectFourPublicState;
    syncDropAnim(pub);
    cellEl.classList.add('mb-c4-slot');
    if (ctx.isMyTurn && !pub.finished && pub.board[row * pub.cols + col] === null) {
      const belowFilled = row === pub.rows - 1 || pub.board[(row + 1) * pub.cols + col] !== null;
      if (belowFilled) {
        cellEl.classList.add('mb-c4-landing', pub.turnSeat === 1 ? 'is-p1' : 'is-p0');
      }
    }
  },

  onBoardCellClick(
    _row: number,
    col: number,
    ctx: { slot: { publicState: unknown }; isMyTurn: boolean; sendAction(action: unknown): void }
  ): void {
    if (!ctx.isMyTurn) return;
    const pub = ctx.slot.publicState as ConnectFourPublicState;
    if (pub.finished) return;
    if (pub.board[col] !== null) return;
    ctx.sendAction({ type: 'drop', col });
  },

  getStatusHint(ctx: { isMyTurn: boolean; lang: 'ru' | 'en' }): string | null {
    if (!ctx.isMyTurn) return null;
    return ctx.lang === 'ru' ? 'Нажми на любой столбец' : 'Tap any column';
  }
};
