import { useEffect, useRef } from 'react';
import type { PropsWithChildren } from 'react';

export function PlaceholderScreen({ heading, onBack, children }: PropsWithChildren<{
  heading: string;
  onBack: () => void;
}>) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { title.current?.focus(); }, [heading]);

  return (
    <main>
      <h1 ref={title} tabIndex={-1}>{heading}</h1>
      {children}
      <button type="button" onClick={onBack}>Back</button>
    </main>
  );
}
