import type { CSSProperties } from 'react';
import './PixelPlayer.css';

export function PixelPlayer({ motionStyle }: { motionStyle: CSSProperties }) {
  return (
    <svg className="pixel-player" viewBox="0 0 24 32" aria-hidden="true" focusable="false">
      <g className="pixel-player-body" data-title-animated="true" style={motionStyle}>
        <path className="player-outline" d="M7 2h10v2h2v8h-2v4h2v10H5V14h2z" />
        <path className="player-backpack" d="M3 15h5v10H3z" />
        <path className="player-hair" d="M7 2h10v2h2v5h-4V7h-4v2H7z" />
        <path className="player-skin" d="M8 9h8v5h-3v2h-3v-2H8z M6 20h2v5H6z M17 20h2v5h-2z" />
        <path className="player-glasses" d="M7 9h5v1h1V9h5v4h-5v-2h-1v2H7z" />
        <path className="player-lenses" d="M8 10h3v2H8z M14 10h3v2h-3z" />
        <path className="player-jacket" d="M8 16h3v2h3v-2h3v8H8z" />
        <path className="player-trim" d="M11 18h2v6h-2z" />
      </g>
      {/* Feet stay planted while the head and jacket breathe by one screen pixel. */}
      <path className="player-trousers" d="M8 24h9v6h-4v-4h-1v4H8z" />
      <path className="player-boots player-outline" d="M6 30h6v2H6z M13 30h6v2h-6z" />
    </svg>
  );
}
