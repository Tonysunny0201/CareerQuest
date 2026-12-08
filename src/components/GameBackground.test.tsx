/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { act, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GameBackground } from './GameBackground';
import type { GameBackgroundProps } from './GameBackground';
import { App } from '../App';
import { GameProvider } from '../state/GameProvider';

it('reserves disjoint viewport lanes for the title HUD, sun, birds and clouds', () => {
  const titleCss = readFileSync('src/screens/Title.css', 'utf8');
  const lane = (name: string) => Number(titleCss.match(new RegExp(`--title-${name}: (\\d+)dvh;`))?.[1]);
  const hud = lane('hud-end');
  const sun = lane('sun-top');
  const birds = [lane('birds-top'), lane('birds-end')];
  const clouds = [lane('clouds-top'), lane('clouds-end')];
  const sunMaxHeight = Number(titleCss.match(/--title-sun-size: min\(\d+px, (\d+)dvh\);/)?.[1]);

  expect([hud, sun, ...birds, ...clouds]).toEqual([12, 16, 24, 34, 40, 62]);
  expect(hud).toBeLessThan(sun);
  expect(sun + sunMaxHeight).toBeLessThan(birds[0]);
  expect(birds[1]).toBeLessThan(clouds[0]);
});

let reduced: boolean;
let mediaEvents: EventTarget;

beforeEach(() => {
  reduced = false;
  mediaEvents = new EventTarget();
  vi.stubGlobal('matchMedia', vi.fn(() => ({
    matches: reduced,
    addEventListener: mediaEvents.addEventListener.bind(mediaEvents),
    removeEventListener: mediaEvents.removeEventListener.bind(mediaEvents),
  })));
  vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('visible');
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const variants = ['full', 'calm'] as const;
const themes = ['day', 'afternoon', 'sunset', 'night'] as const;
const cases: GameBackgroundProps[] = variants.flatMap((variant) => themes.map((theme) => ({ variant, theme })));

describe('GameBackground', () => {
  it('also stops the title coins and player for reduced motion and hidden tabs', () => {
    localStorage.clear();
    const visibility = vi.spyOn(document, 'visibilityState', 'get');
    const { container } = render(<GameProvider><App /></GameProvider>);
    const decorations = container.querySelectorAll('[data-title-animated]');
    expect(decorations).toHaveLength(4);
    expect(container.querySelector('.pixel-player')).toHaveAttribute('aria-hidden', 'true');
    const boots = container.querySelector('.pixel-player .player-boots');
    expect(boots).toBeInTheDocument();
    expect(boots?.closest('[data-title-animated]')).toBeNull();
    act(() => { reduced = true; mediaEvents.dispatchEvent(new Event('change')); });
    decorations.forEach((node) => expect(node).toHaveStyle({ animationName: 'none' }));
    act(() => { reduced = false; mediaEvents.dispatchEvent(new Event('change')); });
    act(() => { visibility.mockReturnValue('hidden'); document.dispatchEvent(new Event('visibilitychange')); });
    decorations.forEach((node) => expect(node).toHaveStyle({ animationPlayState: 'paused' }));
    act(() => { visibility.mockReturnValue('visible'); document.dispatchEvent(new Event('visibilitychange')); });
    decorations.forEach((node) => expect(node).toHaveStyle({ animationPlayState: 'running' }));
  });

  it.each(cases)('renders $variant / $theme as decorative scenery in the correct layer order', (props) => {
    const { container } = render(<GameBackground {...props} />);
    const scene = container.firstElementChild;
    expect(scene).toHaveAttribute('aria-hidden', 'true');
    expect(scene).toHaveAttribute('data-variant', props.variant);
    expect(scene).toHaveAttribute('data-theme', props.theme);
    expect(scene).toHaveAttribute('data-motion', 'running');
    expect([...container.querySelectorAll('[data-layer]')].map((layer) => layer.getAttribute('data-layer')))
      .toEqual(['sky', 'sun', 'far-clouds', 'far-hills', 'near-clouds', 'near-hills',
        ...(props.variant === 'full' ? ['birds'] : []), 'ground']);
    expect(container.querySelectorAll('.background-bird')).toHaveLength(props.variant === 'full' ? 6 : 0);
    expect(container.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0);
  });

  it('uses fewer cloud shapes in calm mode', () => {
    const { container, rerender } = render(<GameBackground variant="full" />);
    const cloudCount = () => [...container.querySelectorAll('[data-layer$="clouds"] path')]
      .reduce((total, path) => total + (path.getAttribute('d')?.match(/M/g)?.length ?? 0), 0);
    const fullCount = cloudCount();
    rerender(<GameBackground variant="calm" />);
    expect(cloudCount()).toBeLessThan(fullCount);
  });

  it('disables every animation for reduced motion, including subsequent OS changes', () => {
    reduced = true;
    const { container } = render(<GameBackground />);
    const scene = container.firstElementChild;
    expect(scene).toHaveAttribute('data-motion', 'static');
    const animated = container.querySelectorAll('[data-animated]');
    expect(animated.length).toBeGreaterThan(0);
    animated.forEach((node) => expect(node).toHaveStyle({ animationName: 'none' }));

    act(() => { reduced = false; mediaEvents.dispatchEvent(new Event('change')); });
    expect(scene).toHaveAttribute('data-motion', 'running');
    animated.forEach((node) => expect((node as HTMLElement).style.animationName).toBe(''));
    act(() => { reduced = true; mediaEvents.dispatchEvent(new Event('change')); });
    animated.forEach((node) => expect(node).toHaveStyle({ animationName: 'none' }));
  });

  it('keeps a static scene when the setting is off', () => {
    const { container, rerender } = render(<GameBackground animated={false} />);
    expect(container.firstElementChild).toHaveAttribute('data-motion', 'static');
    container.querySelectorAll('[data-animated]').forEach((node) => expect(node).toHaveStyle({ animationName: 'none' }));
    rerender(<GameBackground animated />);
    expect(container.firstElementChild).toHaveAttribute('data-motion', 'running');
  });

  it('pauses all layers and wing strips when hidden and resumes when visible', () => {
    const visibility = vi.spyOn(document, 'visibilityState', 'get');
    const { container } = render(<GameBackground />);
    act(() => { visibility.mockReturnValue('hidden'); document.dispatchEvent(new Event('visibilitychange')); });
    expect(container.firstElementChild).toHaveAttribute('data-motion', 'paused');
    container.querySelectorAll('[data-animated]').forEach((node) => expect(node).toHaveStyle({ animationPlayState: 'paused' }));
    act(() => { visibility.mockReturnValue('visible'); document.dispatchEvent(new Event('visibilitychange')); });
    expect(container.firstElementChild).toHaveAttribute('data-motion', 'running');
    container.querySelectorAll('[data-animated]').forEach((node) => expect(node).toHaveStyle({ animationPlayState: 'running' }));
  });

  it('defaults to static scenery if matchMedia is unavailable', () => {
    vi.stubGlobal('matchMedia', undefined);
    const { container } = render(<GameBackground />);
    expect(container.firstElementChild).toHaveAttribute('data-motion', 'static');
  });

  it('unsubscribes from visibility and reduced-motion changes on unmount', () => {
    const removeMedia = vi.spyOn(mediaEvents, 'removeEventListener');
    const removeVisibility = vi.spyOn(document, 'removeEventListener');
    const { unmount } = render(<GameBackground />);
    unmount();
    expect(removeMedia).toHaveBeenCalledWith('change', expect.any(Function));
    expect(removeVisibility).toHaveBeenCalledWith('visibilitychange', expect.any(Function));
  });
});
