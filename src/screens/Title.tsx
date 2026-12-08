import type { CSSProperties, ReactNode } from 'react';
import { PixelButton } from '../components/PixelButton';
import { PixelPlayer } from '../components/PixelPlayer';
import { useBackgroundMotion } from '../hooks/useBackgroundMotion';
import './Title.css';

interface TitleProps {
  started: boolean;
  onStart: () => void;
  soundEnabled: boolean;
  onSoundToggle: () => void;
  settings: ReactNode;
  animated: boolean;
}

export function Title({ started, onStart, soundEnabled, onSoundToggle, settings, animated }: TitleProps) {
  const { isStatic, isPaused } = useBackgroundMotion(animated);
  const motionStyle: CSSProperties = {
    animationName: isStatic ? 'none' : undefined,
    animationPlayState: isPaused ? 'paused' : 'running',
  };
  return (
    <main className="title-screen">
      <header className="title-hud">
        <span className="title-player-badge pixel-label">PLAYER 01</span>
        <div className="title-hud-controls">
          <button className="hud-icon-button sound-toggle" type="button" aria-label="Sound" aria-pressed={soundEnabled} onClick={onSoundToggle} title={soundEnabled ? 'Mute sound' : 'Enable sound'}>
            <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M1 6h3l4-4v12l-4-4H1z" />
              {soundEnabled ? <path d="M10 4h2v2h2v4h-2v2h-2v-2h2V6h-2z" /> : <path d="m10 6 1-1 2 2 2-2 1 1-2 2 2 2-1 1-2-2-2 2-1-1 2-2z" />}
            </svg>
            <span className="pixel-label sound-label">SOUND {soundEnabled ? 'ON' : 'OFF'}</span>
          </button>
          {settings}
        </div>
      </header>
      <section className="title-hero" aria-labelledby="game-title">
        <p className="pixel-label title-eyebrow">8-BIT CAREER ADVENTURE</p>
        <h1 id="game-title">Career<span>Quest</span></h1>
        <p className="title-description">Small missions. Real skills. Your next level.</p>
        <div className="title-coins" aria-hidden="true">
          {[0, 1, 2].map((coin) => <span key={coin} data-title-animated="true" style={motionStyle} />)}
        </div>
        <PixelButton onClick={onStart}>Press Start</PixelButton>
        <p className="title-status" role="status">{started ? 'Mission selection is coming next.' : 'Click or press Enter'}</p>
      </section>
      <PixelPlayer motionStyle={motionStyle} />
    </main>
  );
}
