import type { TopicContent } from '../data/schema';
import { getPlacement } from '../game/rules';
import type { Difficulty, MissionAnswer } from '../game/rules';
import { getRunSummary, revealHint, submitAnswer } from '../game/run';
import type { ActiveRun, GamePreferences } from '../persistence/runSave';

export type GameScreen =
  | { kind: 'title' }
  | { kind: 'difficulty-select' }
  | { kind: 'map' }
  | { kind: 'mission'; missionId: string }
  | { kind: 'level-up' };

export interface GameState {
  readonly screen: GameScreen;
  readonly activeRun: ActiveRun | null;
  readonly preferences: GamePreferences;
  readonly saveLoadFailed: boolean;
  readonly notSaving: boolean;
  readonly shouldPersist: boolean;
}

export type GameAction =
  | { type: 'start-run'; topicId: string; difficulty: Difficulty }
  | { type: 'reveal-hint'; missionId: string; hintId: string }
  | { type: 'save-draft-answer'; missionId: string; answer: MissionAnswer }
  | { type: 'complete-mission'; missionId: string; answer: MissionAnswer; completedAt: string }
  | { type: 'go-to-screen'; screen: GameScreen }
  | { type: 'reset-run' }
  | { type: 'set-preferences'; preferences: Partial<GamePreferences> }
  | { type: 'set-not-saving'; notSaving: boolean };

export function findRunTopic(topics: readonly TopicContent[], run: ActiveRun | null) {
  return topics.find(({ id, contentVersion }) => id === run?.topicId && contentVersion === run.contentVersion);
}

export function gameReducer(state: GameState, action: GameAction, topics: readonly TopicContent[]): GameState {
  switch (action.type) {
    case 'start-run': {
      const topic = topics.find(({ id }) => id === action.topicId);
      if (!topic || getPlacement(topic, action.difficulty).status === 'unavailable') return state;
      return {
        ...state,
        activeRun: { topicId: topic.id, contentVersion: topic.contentVersion, difficulty: action.difficulty, missionProgress: {} },
        screen: { kind: 'map' },
        saveLoadFailed: false,
        shouldPersist: true,
      };
    }
    case 'reset-run':
      return { ...state, activeRun: null, screen: { kind: 'title' }, saveLoadFailed: false, shouldPersist: true };
    case 'set-preferences':
      return { ...state, preferences: { ...state.preferences, ...action.preferences }, shouldPersist: state.shouldPersist || state.activeRun !== null };
    case 'set-not-saving':
      return state.notSaving === action.notSaving ? state : { ...state, notSaving: action.notSaving };
  }

  if (action.type === 'go-to-screen' && (action.screen.kind === 'title' || action.screen.kind === 'difficulty-select')) {
    return { ...state, screen: action.screen };
  }
  const run = state.activeRun;
  const topic = findRunTopic(topics, run);
  if (!run || !topic) return state;

  if (action.type === 'reveal-hint') {
    const result = revealHint(topic, run, action.missionId, action.hintId);
    return result.run === run ? state : { ...state, activeRun: { ...run, ...result.run }, shouldPersist: true };
  }

  const summary = getRunSummary(topic, run);
  switch (action.type) {
    case 'go-to-screen':
      if (action.screen.kind === 'mission' && summary.nextMission?.id !== action.screen.missionId
        && !summary.replayableMissions.has(action.screen.missionId)) return state;
      return { ...state, screen: action.screen };
    case 'save-draft-answer': {
      const { missionId, answer } = action;
      const mission = summary.nextMission?.id === missionId ? summary.nextMission : summary.replayableMissions.get(missionId);
      if (mission?.type !== answer.type) return state;
      const progress = Object.hasOwn(run.missionProgress, missionId) ? run.missionProgress[missionId] : undefined;
      return {
        ...state,
        activeRun: {
          ...run,
          missionProgress: {
            ...run.missionProgress, [missionId]: { revealedHintIds: [], ...progress, draftAnswer: answer },
          },
        },
        shouldPersist: true,
      };
    }
    case 'complete-mission': {
      const result = submitAnswer(topic, run, action.missionId, action.answer, action.completedAt);
      if (result.status !== 'completed') return state;
      const updatedRun = { ...run, ...result.run };
      const next = getRunSummary(topic, updatedRun);
      const rankCleared = next.currentRank?.id !== summary.currentRank?.id || next.status !== 'in-progress';
      return {
        ...state,
        activeRun: updatedRun,
        screen: { kind: rankCleared ? 'level-up' : 'map' },
        shouldPersist: true,
      };
    }
  }
}
