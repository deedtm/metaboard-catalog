import type { MemoryPublicState } from './game.js';

export const MEMORY_ICON_SVG =
  '<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">' +
  '<defs><linearGradient id="mbmembg" x1="0" y1="0" x2="1" y2="1">' +
  '<stop offset="0%" stop-color="#876ce8"/><stop offset="100%" stop-color="#4e34a8"/></linearGradient></defs>' +
  '<rect x="3" y="3" width="34" height="34" rx="10" fill="url(#mbmembg)"/>' +
  '<g transform="rotate(-11 14 21)">' +
  '<rect x="7.5" y="10" width="13.5" height="20" rx="3.2" fill="#3a247f" stroke="#c8baff" stroke-width="1.4"/>' +
  '<path d="M14.25 14L17.6 20L14.25 26L10.9 20Z" fill="#9c85f2" fill-opacity="0.72"/>' +
  '</g>' +
  '<g transform="rotate(9 25 20)">' +
  '<rect x="18" y="9.5" width="14" height="20.5" rx="3.2" fill="#fffaf0" stroke="#f6c453" stroke-width="1.5"/>' +
  '<path d="M25 13.6L26.7 17.6L30.8 18.1L27.7 20.9L28.6 25L25 22.8L21.4 25L22.3 20.9L19.2 18.1L23.3 17.6Z" fill="#e8a825"/>' +
  '</g>' +
  '</svg>';

const SEAT_COLORS = [
  { bg: '#df5f43', border: '#8f2e18' },
  { bg: '#269486', border: '#14554d' },
  { bg: '#3b82c4', border: '#1f4f7d' },
  { bg: '#e8a825', border: '#946606' },
  { bg: '#c9528b', border: '#7f2852' },
  { bg: '#6f52d4', border: '#3f2a8c' }
];

const GLYPH_SVGS: Record<string, { color: string; path: string }> = {
  star: {
    color: '#e59a16',
    path: '<path d="M12 2.8l2.7 5.7 6.3.9-4.6 4.4 1.1 6.2L12 17l-5.5 3 1.1-6.2L3 9.4l6.3-.9z"/>'
  },
  diamond: {
    color: '#3b82c4',
    path: '<path d="M12 2.5L20 12l-8 9.5L4 12z"/>'
  },
  heart: {
    color: '#df4f5c',
    path: '<path d="M12 20.3S4 15.2 4 9.2A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8 3.2c0 6-8 11.1-8 11.1z"/>'
  },
  moon: {
    color: '#5a50c4',
    path: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a7.5 7.5 0 1 0 10 10z"/>'
  },
  sun: {
    color: '#ea8c1a',
    path: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  },
  crown: {
    color: '#d99316',
    path: '<path d="M3 18h18l-1.5-9.5-4.5 4-3-6.5-3 6.5-4.5-4z"/>'
  },
  bolt: {
    color: '#e59d10',
    path: '<path d="M13.5 2L5 13h6l-1 9 8.5-11h-6z"/>'
  },
  leaf: {
    color: '#25966a',
    path: '<path d="M19.5 4.5C11 4.5 5 9.8 5 18.5c0 0 1-.5 2-1.5 5 0 12.5-3.5 12.5-12.5z"/><path d="M6 18L14 10" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'
  },
  anchor: {
    color: '#2f6f9f',
    path: '<circle cx="12" cy="5.5" r="2.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8v12M8.5 11h7M5.5 14a6.5 6.5 0 0 0 13 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  },
  compass: {
    color: '#1f8a7d',
    path: '<circle cx="12" cy="12" r="8.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.8 8.2l-2.4 5.2-5.2 2.4 2.4-5.2z"/>'
  },
  gem: {
    color: '#8f4cd9',
    path: '<path d="M6.5 4h11L21 9.5 12 20.5 3 9.5z"/><path d="M3 9.5h18" fill="none" stroke="#fff" stroke-opacity="0.55" stroke-width="1.5"/>'
  },
  flame: {
    color: '#e05734',
    path: '<path d="M12 2.5s6 5.2 6 10.6a6 6 0 0 1-12 0C6 10 8.5 7 9.5 6c0 2 1.2 3 1.2 3S12 6.8 12 2.5z"/>'
  },
  key: {
    color: '#b87d1a',
    path: '<circle cx="8" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 12h8.5M17.5 12v3.5M20 12v2.5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'
  },
  shield: {
    color: '#3466a8',
    path: '<path d="M12 3l7.5 3v5.5c0 4.6-3.1 8.4-7.5 9.8-4.4-1.4-7.5-5.2-7.5-9.8V6z"/>'
  },
  bell: {
    color: '#d48224',
    path: '<path d="M12 3.5a5.5 5.5 0 0 0-5.5 5.5v4.5L4.5 16h15l-2-2.5V9A5.5 5.5 0 0 0 12 3.5z"/><circle cx="12" cy="18.6" r="1.9"/>'
  },
  hourglass: {
    color: '#6b4cb8',
    path: '<path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5c0 4.5 4.5 5.5 4.5 8.5s-4.5 4-4.5 8.5M16.5 3.5c0 4.5-4.5 5.5-4.5 8.5s4.5 4 4.5 8.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  },
  feather: {
    color: '#2d937e',
    path: '<path d="M19.5 4.5c-5 0-11 4.5-12.5 11.5l1.5 1.5c7-1.5 11.5-7.5 11-13z"/><path d="M4.5 19.5l9-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  },
  spiral: {
    color: '#c24d86',
    path: '<path d="M12 12m-1.5 0a1.5 1.5 0 1 0 3 0a3.5 3.5 0 1 0-7 0a5.5 5.5 0 1 0 11 0a7.5 7.5 0 1 0-15 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'
  },
  trap: {
    color: '#b92c2c',
    path: '<path d="M12 3a6.5 6.5 0 0 0-6.5 6.5c0 2.3 1.2 4.3 3 5.4V18h7v-3.1c1.8-1.1 3-3.1 3-5.4A6.5 6.5 0 0 0 12 3z"/><circle cx="9.6" cy="9.8" r="1.4" fill="#fff"/><circle cx="14.4" cy="9.8" r="1.4" fill="#fff"/><path d="M10.5 15v3M13.5 15v3" stroke="#fff" stroke-width="1.3"/>'
  }
};

function renderGlyphSvg(symbol: string, sizePx: string): string {
  const glyph = GLYPH_SVGS[symbol] ?? GLYPH_SVGS.star;
  return (
    `<svg viewBox="0 0 24 24" width="${sizePx}" height="${sizePx}" ` +
    `fill="${glyph.color}" color="${glyph.color}" aria-hidden="true">${glyph.path}</svg>`
  );
}

export const MEMORY_STYLES = `
@keyframes mb-mem-flip {
  0% { transform: scaleX(0.15) scale(0.92); opacity: 0.7; }
  60% { transform: scaleX(1.06) scale(1.04); opacity: 1; }
  100% { transform: scaleX(1) scale(1.02); opacity: 1; }
}
.mb-mem-card {
  width: 88%;
  height: 88%;
  border-radius: 11px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  z-index: 3;
  border: 2px solid rgba(255, 255, 255, 0.78);
  transition: transform 160ms ease, background-color 160ms ease, box-shadow 160ms ease;
}
.mb-mem-unused {
  opacity: 0.32;
}
.mb-mem-card.is-hidden {
  background: linear-gradient(145deg, #7d62de 0%, #4b34a1 100%);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.25), 0 3px 0 rgba(36, 20, 89, 0.5);
}
.mb-mem-card.is-hidden::after {
  content: '';
  position: absolute;
  inset: 22%;
  border-radius: 4px;
  border: 1.5px solid rgba(255, 255, 255, 0.34);
  transform: rotate(45deg) scale(0.75);
}
.mb-mem-card.is-flipped {
  background: #fffdf8;
  border-color: #6f52d4;
  box-shadow: 0 4px 10px rgba(75, 52, 161, 0.28);
  animation: mb-mem-flip 230ms cubic-bezier(0.22, 1, 0.36, 1) both;
}
.mb-mem-card.is-peek {
  background: #fff1f1;
  border-color: #d44646;
  box-shadow: 0 0 0 2px rgba(212, 70, 70, 0.25);
  animation: mb-mem-flip 200ms ease-out both;
}
.mb-mem-card.is-matched {
  background: color-mix(in srgb, var(--mb-mem-seat, #6f52d4) 18%, var(--surface, #fff));
  border-color: var(--mb-mem-seat, #6f52d4);
  transform: scale(0.92);
  opacity: 0.88;
}
.mb-mem-card.is-ghost {
  width: 44%;
  height: 44%;
  box-shadow: none;
  border-width: 1.5px;
  animation: none;
}
.mb-mem-card.is-ghost::after {
  display: none;
}
.mb-mem-card svg {
  width: 66%;
  height: 66%;
  display: block;
}
.mb-mem-hud {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 6px;
}
.mb-mem-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 0.78rem;
  font-weight: 800;
  padding: 3px 10px;
  border-radius: 999px;
  background: var(--surface-alt, rgba(0, 0, 0, 0.05));
  border: 1.5px solid var(--line, rgba(0, 0, 0, 0.12));
  color: var(--ink, #1f2436);
}
.mb-mem-pill.is-turn {
  border-color: var(--mb-mem-seat, #6f52d4);
  background: color-mix(in srgb, var(--mb-mem-seat, #6f52d4) 16%, var(--surface, #fff));
  box-shadow: inset 0 0 0 0.8px var(--mb-mem-seat, #6f52d4);
}
.mb-mem-dot {
  width: 9px;
  height: 9px;
  border-radius: 999px;
  display: inline-block;
  border: 1.5px solid rgba(255, 255, 255, 0.85);
}
@media (prefers-reduced-motion: reduce) {
  .mb-mem-card.is-flipped, .mb-mem-card.is-peek { animation: none; }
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
      `<svg width="${size}" height="${size}" aria-hidden="true" `
    );
    return wrap;
  },

  // Inner SVG primitives only (embedded inside backdrop.ts <g>)
  watermarkSvg:
    '<rect x="3" y="4" width="8.5" height="14" rx="2" transform="rotate(-8 7 11)" fill="none" stroke="currentColor" stroke-width="1.8"/>' +
    '<rect x="11.5" y="5" width="9" height="14.5" rx="2" transform="rotate(8 16 12)" stroke="none"/>' +
    '<path d="M16 9l1.3 2.5L20 12l-2.1 1.6.5 2.7-2.4-1.4-2.4 1.4.5-2.7L12 12l2.7-.5z" fill="#ffffff" fill-opacity="0.7" transform="rotate(8 16 12)"/>',

  getTurnDotStyle(seat: number): { bg: string; border?: string } {
    return SEAT_COLORS[seat % SEAT_COLORS.length];
  },

  renderHud(ctx: {
    slot: { publicState: unknown };
    players?: readonly { nickname: string }[];
    lang: 'ru' | 'en';
  }): HTMLElement {
    const pub = ctx.slot.publicState as MemoryPublicState;
    const hud = document.createElement('div');
    hud.className = 'mb-mem-hud';
    hud.dataset.showsTurn = 'true';
    for (let seat = 0; seat < pub.playerCount; seat += 1) {
      const pill = document.createElement('span');
      const seatColor = SEAT_COLORS[seat % SEAT_COLORS.length].bg;
      pill.style.setProperty('--mb-mem-seat', seatColor);
      pill.className = `mb-mem-pill ${!pub.finished && seat === pub.turnSeat ? 'is-turn' : ''}`;
      const dot = document.createElement('span');
      dot.className = 'mb-mem-dot';
      dot.style.background = seatColor;
      const name = ctx.players?.[seat]?.nickname || (ctx.lang === 'ru' ? `И${seat + 1}` : `P${seat + 1}`);
      const txt = document.createElement('span');
      txt.textContent = `${name} ${pub.scores[seat] ?? 0}`;
      pill.append(dot, txt);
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
    el.className = `mb-mem-card is-${st}${isGhost ? ' is-ghost' : ''}`;
    if (st === 'matched' && item.ownerSeat !== undefined) {
      el.style.setProperty('--mb-mem-seat', SEAT_COLORS[item.ownerSeat % SEAT_COLORS.length].bg);
    }
    if (st !== 'hidden' && item.label && !isGhost) {
      el.innerHTML = renderGlyphSvg(item.label, '24');
    }
    return el;
  },

  decorateActiveCell(
    cellEl: HTMLElement,
    row: number,
    col: number,
    ctx: { slot: { publicState: unknown }; isMyTurn: boolean }
  ): void {
    const pub = ctx.slot.publicState as MemoryPublicState;
    const hasCard = pub.cards.some((c) => c.row === row && c.col === col);
    if (!hasCard && cellEl.children.length === 0) {
      cellEl.classList.add('mb-mem-unused');
    }
  },

  onBoardCellClick(
    row: number,
    col: number,
    ctx: { slot: { publicState: unknown }; isMyTurn: boolean; sendAction(action: unknown): void }
  ): void {
    if (!ctx.isMyTurn) return;
    const pub = ctx.slot.publicState as MemoryPublicState;
    if (pub.finished) return;
    const card = pub.cards.find((c) => c.row === row && c.col === col);
    if (!card || card.state === 'matched' || card.state === 'flipped') return;
    ctx.sendAction({ type: 'flip', row, col });
  },

  getStatusHint(ctx: { isMyTurn: boolean; lang: 'ru' | 'en' }): string | null {
    if (!ctx.isMyTurn) return null;
    return ctx.lang === 'ru' ? 'Открой 2 карточки' : 'Flip 2 cards';
  }
};
