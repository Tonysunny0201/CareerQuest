import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { loadAnimatedBackground, saveAnimatedBackground } from './backgroundSettings';

beforeEach(() => localStorage.clear());
afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

it('defaults on and remembers the saved animation choice', () => {
  expect(loadAnimatedBackground()).toBe(true);
  saveAnimatedBackground(false);
  expect(loadAnimatedBackground()).toBe(false);
  saveAnimatedBackground(true);
  expect(loadAnimatedBackground()).toBe(true);
});

it.each(['broken JSON', '{"version":2,"animatedBackground":false}', '{"version":1,"animatedBackground":"false"}', 'null'])(
  'falls back safely for an invalid setting: %s', (saved) => {
    localStorage.setItem('careerquest:display-settings', saved);
    expect(loadAnimatedBackground()).toBe(true);
  });

it('continues if storage is denied', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('Storage denied'); });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Storage denied'); });
  expect(loadAnimatedBackground()).toBe(true);
  expect(() => saveAnimatedBackground(false)).not.toThrow();
});
