import { useId, useRef } from 'react';
import type { KeyboardEvent } from 'react';
import './BackgroundSettings.css';

interface BackgroundSettingsProps {
  animated: boolean;
  onAnimatedChange: (enabled: boolean) => void;
}

export function BackgroundSettings({ animated, onAnimatedChange }: BackgroundSettingsProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const headingId = useId();
  const descriptionId = useId();
  function close() {
    dialog.current?.close();
    trigger.current?.focus();
  }

  function keepFocusInDialog(event: KeyboardEvent<HTMLDialogElement>) {
    if (event.key !== 'Tab') return;
    const controls = event.currentTarget.querySelectorAll<HTMLElement>('button, input');
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  }

  return (
    <>
      <button ref={trigger} className="hud-icon-button" type="button" aria-label="Display settings" aria-haspopup="dialog" title="Display settings" onClick={() => dialog.current?.showModal()}>
        <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false">
          <path fillRule="evenodd" d="M6 0h4v3h3v3h3v4h-3v3h-3v3H6v-3H3v-3H0V6h3V3h3z M6 6v4h4V6z" />
        </svg>
      </button>
      <dialog ref={dialog} className="background-settings-dialog" aria-labelledby={headingId} aria-describedby={descriptionId} onKeyDown={keepFocusInDialog} onCancel={(event) => { event.preventDefault(); close(); }}>
        <div className="background-settings-heading">
          <h2 id={headingId}>Display settings</h2>
          <button type="button" className="hud-icon-button" onClick={close} aria-label="Close display settings">×</button>
        </div>
        <label className="background-setting-toggle">
          <input type="checkbox" checked={animated} onChange={(event) => onAnimatedChange(event.target.checked)} />
          <span>Animated background</span>
        </label>
        <p id={descriptionId}>Your system’s reduced-motion preference always takes priority.</p>
      </dialog>
    </>
  );
}
