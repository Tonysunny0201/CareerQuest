import type { CSSProperties, ReactNode } from 'react';
import { PixelButton } from '../components/PixelButton';
import { PixelPlayer } from '../components/PixelPlayer';
import { useBackgroundMotion } from '../hooks/useBackgroundMotion';
import './Title.css';

interface TitleProps {
  onStart: () => void;
  onContinue?: () => void;
  soundEnabled: boolean;
  onSoundToggle: () => void;
  settings: ReactNode;
  animated: boolean;
}

export function Title({ onStart, onContinue, soundEnabled, onSoundToggle, settings, animated }: TitleProps) {
  const { isStatic, isPaused } = useBackgroundMotion(animated);
  const motionStyle: CSSProperties = {
    animationName: isStatic ? 'none' : undefined,
    animationPlayState: isPaused ? 'paused' : 'running',
  };
  return (
    <main className="title-screen">
      <header className="title-hud">
        <span className="title-hud-badge pixel-label"><span>1P</span> 000000</span>
        <div className="title-hud-controls">
          <span className="title-hud-badge title-rank-badge pixel-label"><span>TOP RANK</span> SENIOR DEV</span>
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
        <div className="title-banner">
          <p className="pixel-label title-eyebrow">8-BIT ENGINEERING SIM</p>
          <h1 id="game-title">CareerQuest</h1>
          <p className="title-ranks">Intern → Junior → Mid → Senior Developer</p>
        </div>
        <div className="title-start-panel">
          <p className="title-description">Small missions. Real skills. Your next level.</p>
          <div className="title-start-actions">
            <PixelButton onClick={onStart}>Press Start</PixelButton>
            {onContinue && <PixelButton onClick={onContinue}>Continue</PixelButton>}
          </div>
          <p className="title-status pixel-label" role="status">Click or press Enter</p>
        </div>
      </section>
      <PixelPlayer motionStyle={motionStyle} />
      <div className="title-ground-blocks pixel-label" aria-hidden="true">
        <span>{'</>'}</span>
        <span>?</span>
        <span>XP</span>
      </div>
    </main>
  );
}
