import { PixelButton } from '../components/PixelButton';
import { DialogBox } from '../components/DialogBox';
import './Title.css';

interface TitleProps {
  previewOpen: boolean;
  onPreview: () => void;
  settings?: ReactNode;
}

export function Title({ previewOpen, onPreview, settings }: TitleProps) {
  return (
    <main className="title-screen">
      <header className="title-hud pixel-label">
        <span>PLAYER 01</span><span>SOUND OFF</span>
      </header>
      <section className="title-hero" aria-labelledby="game-title">
        <p className="pixel-label title-eyebrow">A NEW CAREER AWAITS</p>
        <h1 id="game-title">Career<span>Quest</span></h1>
        <p className="title-description">Small missions. Real skills. Your next level.</p>
        <div className="title-blocks" aria-hidden="true"><i /><i /><i /></div>
        <PixelButton aria-expanded={previewOpen} aria-controls="quest-preview" onClick={onPreview}>
          {previewOpen ? 'Close preview' : 'Preview adventure'}
        </PixelButton>
        <p className="title-status">Foundation preview · Missions coming next</p>
      </section>
      <div id="quest-preview" hidden={!previewOpen}>
        <DialogBox title="Your adventure starts here">
          <p>Choose a path, solve workplace tickets and get step-by-step help from the SOP Mentor.</p>
          <p>This is the title-screen scaffold. Playable missions and saved progress are coming in the next milestones.</p>
        </DialogBox>
      </div>
      <footer className="title-footer">
        <span className="pixel-label">LEARN · BUILD · LEVEL UP</span>
        <p>Made for curious minds. Keyboard and touch welcome.</p>
      </footer>
      {settings}
    </main>
  );
}
import type { ReactNode } from 'react';
