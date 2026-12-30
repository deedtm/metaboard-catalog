import type { MemoryPublicState } from './game.js';

export const MEMORY_ICON_SVG =
  '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">' +
  '<rect x="3" y="3" width="34" height="34" rx="9" fill="#6f52d4"/>' +
  '<rect x="8" y="10" width="11" height="20" rx="3" fill="#fff" opacity="0.92"/>' +
  '<rect x="21" y="10" width="11" height="20" rx="3" fill="#f6c453"/>' +
  '<text x="13.5" y="24" text-anchor="middle" font-size="11" font-weight="900" fill="#6f52d4">?</text>' +
  '<text x="26.5" y="24" text-anchor="middle" font-size="11" font-weight="900" fill="#1f2436">★</text>' +
  '</svg>';

export const MEMORY_STYLES = `
.mem-card {
  width: 82%;
  height: 82%;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: clamp(1rem, 3.2vw, 1.45rem);
  font-weight: 900;
  border: 2px solid rgba(255,255,255,0.6);
  transition: transform 160ms ease, background-color 160ms ease;
}
.mem-card.is-hidden {
  background: linear-gradient(145deg, #6f52d4, #4b34a1);
  color: rgba(255,255,255,0.72);
  box-shadow: 0 3px 0 rgba(36, 20, 89, 0.45);
}
.mem-card.is-flipped {
  background: #fffdf8;
  color: #1f2436;
  border-color: #6f52d4;
  transform: scale(1.06);
}
.mem-card.is-peek {
  background: #fde8e8;
  color: #a82e2e;
  border-color: #d44646;
  opacity: 0.92;
}
.mem-card.is-matched {
  background: rgba(111, 82, 212, 0.2);
  color: var(--ink, #1f2436);
  border-color: transparent;
  transform: scale(0.92);
}
.mem-card.is-ghost {
  width: 44%;
  height: 44%;
  font-size: 0.7rem;
  box-shadow: none;
}
.mem-hud {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}
.mem-score-pill {
  font-size: 0.78rem;
  font-weight: 900;
  padding: 3px 9px;
  border-radius: 999px;
  background: var(--surface-alt, rgba(0,0,0,0.06));
  border: 1.5px solid var(--line, rgba(0,0,0,0.12));
  color: var(--ink, #1f2436);
}
.mem-score-pill.is-turn {
  border-color: #6f52d4;
  background: rgba(111, 82, 212, 0.16);
}
`;

export const memoryDuelUiPlugin = {
  id: 'memory-duel',

  renderIcon(size = 24): HTMLElement {
    const wrap = document.createElement('span');
    wrap.className = 'mb-game-emblem';
    wrap.style.width = `${size}px`;
    wrap.style.height = `${size}px`;
    wrap.innerHTML = MEMORY_ICON_SVG.replace(
      '<svg ',
      `<svg width="${size}" height="${size}" `
    );
    return wrap;
  },

  watermarkSvg:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
    '<rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/></svg>',

  renderHud(ctx: {
    slot: { publicState: unknown };
    players?: readonly { nickname: string }[];
    lang: 'ru' | 'en';
  }): HTMLElement {
    const pub = ctx.slot.publicState as MemoryPublicState;
    const hud = document.createElement('div');
    hud.className = 'mem-hud';
    for (let seat = 0; seat < pub.playerCount; seat += 1) {
      const pill = document.createElement('span');
      pill.className = `mem-score-pill ${seat === pub.turnSeat ? 'is-turn' : ''}`;
      const name = ctx.players?.[seat]?.nickname ?? `P${seat + 1}`;
      pill.textContent = `${name}: ${pub.scores[seat] ?? 0}`;
      hud.appendChild(pill);
    }
    return hud;
  },

  renderBoardItem(
    item: { label?: string; variant?: string; ownerSeat?: number },
    _isActive: boolean,
    isGhost: boolean
  ): HTMLElement {
    const el = document.createElement('span');
    const st = item.variant || 'hidden';
    el.className = `mem-card is-${st}${isGhost ? ' is-ghost' : ''}`;
    if (st === 'hidden') {
      el.textContent = isGhost ? '' : '?';
    } else {
      el.textContent = item.label || '';
    }
    if (st === 'matched' && item.ownerSeat !== undefined) {
      el.style.borderColor = `var(--p${item.ownerSeat}, #6f52d4)`;
    }
    return el;
  },

  onBoardCellClick(
    row: number,
    col: number,
    ctx: { slot: { publicState: unknown }; isMyTurn: boolean; sendAction(action: unknown): void }
  ): void {
    if (!ctx.isMyTurn) return;
    const pub = ctx.slot.publicState as MemoryPublicState;
    const card = pub.cards.find((c) => c.row === row && c.col === col);
    if (!card || card.state === 'matched' || card.state === 'flipped') return;
    ctx.sendAction({ type: 'flip', row, col });
  },

  getStatusHint(ctx: { isMyTurn: boolean; lang: 'ru' | 'en' }): string | null {
    if (!ctx.isMyTurn) return null;
    return ctx.lang === 'ru' ? 'Открой 2 карточки' : 'Flip 2 cards';
  }
};
