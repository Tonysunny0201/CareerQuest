import { useId } from 'react';
import type { PropsWithChildren } from 'react';

// A dialog-style content panel, not a modal: normal document navigation applies.
export function DialogBox({ title, children }: PropsWithChildren<{ title: string }>) {
  const titleId = useId();
  return (
    <section className="dialog-box" aria-labelledby={titleId}>
      <h2 id={titleId}>{title}</h2>
      {children}
    </section>
  );
}
