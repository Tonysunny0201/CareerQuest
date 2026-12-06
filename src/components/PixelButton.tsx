import type { ComponentPropsWithoutRef } from 'react';

export function PixelButton({ className = '', type = 'button', ...props }: ComponentPropsWithoutRef<'button'>) {
  return <button className={`pixel-button ${className}`} type={type} {...props} />;
}
