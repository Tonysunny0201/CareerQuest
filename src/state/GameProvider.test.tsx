import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useGame } from '../hooks/useGame';
import { runSaveKey } from '../persistence/runSave';
import { GameProvider } from './GameProvider';
import type { GameAction } from './gameReducer';

const topicId = 'web-development';
const missionId = 'intern-email-label';
const start: GameAction = { type: 'start-run', topicId, difficulty: 'beginner' };
const draft: GameAction = {
  type: 'save-draft-answer', missionId, answer: { type: 'multiple-choice', optionId: 'match-id' },
};
const complete: GameAction = {
  type: 'complete-mission', missionId, answer: { type: 'multiple-choice', optionId: 'match-id' },
  completedAt: '2026-12-09T00:00:00.000Z',
};

const mountGame = () => renderHook(useGame, { wrapper: GameProvider });

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

it('starts only available placements, checks mission navigation and derives progress on completion', () => {
  const { result } = mountGame();
  expect(result.current.state).toMatchObject({ activeRun: null, saveLoadFailed: true, notSaving: false });
  act(() => result.current.dispatch({ type: 'go-to-screen', screen: { kind: 'map' } }));
  expect(result.current.state.screen.kind).toBe('title');
  act(() => result.current.dispatch({ ...start, difficulty: 'advanced' }));
  expect(result.current.state.activeRun).toBeNull();
  act(() => result.current.dispatch(start));
  expect(result.current.state.screen.kind).toBe('map');
  act(() => result.current.dispatch({ type: 'go-to-screen', screen: { kind: 'mission', missionId: 'intern-button-type' } }));
  expect(result.current.state.screen.kind).toBe('map');
  act(() => result.current.dispatch({ type: 'go-to-screen', screen: { kind: 'mission', missionId } }));
  expect(result.current.state.screen).toEqual({ kind: 'mission', missionId });
  act(() => result.current.dispatch({ ...complete, answer: { type: 'multiple-choice', optionId: 'placeholder' } }));
  expect(result.current.summary?.totalXp).toBe(0);
  act(() => result.current.dispatch(complete));
  expect(result.current.summary).toMatchObject({
    totalXp: 80, currentRank: { id: 'intern' }, nextMission: { id: 'intern-button-type' },
  });
  expect(result.current.state.screen.kind).toBe('map');
});

it('reloads hints, draft answers and preferences without storing derived fields', () => {
  const first = mountGame();
  act(() => {
    first.result.current.dispatch(start);
    first.result.current.dispatch(draft);
    first.result.current.dispatch({ type: 'reveal-hint', missionId, hintId: 'find-control' });
    first.result.current.dispatch({ type: 'set-preferences', preferences: { soundEnabled: true, animatedBackground: false } });
  });
  expect(JSON.parse(localStorage.getItem(runSaveKey)!)).not.toHaveProperty('totalXp');
  first.unmount();
  const { result } = mountGame();
  expect(result.current.state).toMatchObject({
    screen: { kind: 'title' },
    saveLoadFailed: false,
    preferences: { soundEnabled: true, animatedBackground: false },
    activeRun: { missionProgress: { [missionId]: { revealedHintIds: ['find-control'], draftAnswer: draft.answer } } },
  });
});

it('persists first completion once and leaves its original award and timestamp after replay', () => {
  const first = mountGame();
  act(() => { first.result.current.dispatch(start); first.result.current.dispatch(complete); });
  const saved = localStorage.getItem(runSaveKey);
  first.unmount();
  const { result } = mountGame();
  expect(result.current.summary?.totalXp).toBe(80);
  const writer = vi.spyOn(Storage.prototype, 'setItem');
  act(() => result.current.dispatch({ ...complete, completedAt: 'later' }));
  expect(writer).not.toHaveBeenCalled();
  expect(localStorage.getItem(runSaveKey)).toBe(saved);
  expect(result.current.state.activeRun?.missionProgress[missionId]?.completion)
    .toEqual({ awardedXp: 80, completedAt: complete.completedAt });
});

it('enters level-up after the final Intern mission and clears the save on reset', () => {
  const { result } = mountGame();
  act(() => {
    result.current.dispatch(start);
    result.current.dispatch(complete);
    result.current.dispatch({ ...complete, missionId: 'intern-button-type', answer: { type: 'fix-the-code', replacementId: 'button' } });
    result.current.dispatch({ ...complete, missionId: 'intern-keyboard-qa', answer: { type: 'ordering', stepIds: ['baseline', 'verify', 'report'] } });
  });
  expect(result.current.state.screen.kind).toBe('level-up');
  expect(result.current.summary?.status).toBe('content-pending');
  act(() => result.current.dispatch({ type: 'reset-run' }));
  expect(result.current.state).toMatchObject({ activeRun: null, screen: { kind: 'title' } });
  expect(localStorage.getItem(runSaveKey)).toBeNull();
});

const validSave = {
  saveVersion: 1, topicId, contentVersion: 1, difficulty: 'beginner',
  missionProgress: {}, preferences: { soundEnabled: false, animatedBackground: true },
};

it.each([
  '{',
  JSON.stringify({ ...validSave, saveVersion: 2 }),
  JSON.stringify({ ...validSave, contentVersion: 2 }),
  JSON.stringify({ ...validSave, missionProgress: { [missionId]: { revealedHintIds: null } } }),
])('falls back without overwriting an unreadable or incompatible save (%s)', (saved) => {
  localStorage.setItem(runSaveKey, saved);
  const { result } = mountGame();
  expect(result.current.state).toMatchObject({ activeRun: null, saveLoadFailed: true, notSaving: false });
  expect(localStorage.getItem(runSaveKey)).toBe(saved);
  act(() => result.current.dispatch(start));
  expect(result.current.state.saveLoadFailed).toBe(false);
  expect(JSON.parse(localStorage.getItem(runSaveKey)!)).toMatchObject(validSave);
});

it('continues in memory when storage reads and writes are blocked', () => {
  const deny = () => { throw new Error('Storage blocked'); };
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(deny);
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(deny);
  const { result } = mountGame();
  expect(result.current.state).toMatchObject({ activeRun: null, notSaving: true });
  act(() => { result.current.dispatch(start); result.current.dispatch(complete); });
  expect(result.current.summary?.totalXp).toBe(80);
  expect(result.current.state.notSaving).toBe(true);
});

it('reports a failed write and retries on a later progress change', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => { throw new Error('Quota exceeded'); });
  const { result } = mountGame();
  act(() => result.current.dispatch(start));
  expect(result.current.state.notSaving).toBe(true);
  act(() => result.current.dispatch(draft));
  expect(result.current.state.notSaving).toBe(false);
  expect(localStorage.getItem(runSaveKey)).toContain('draftAnswer');
});
