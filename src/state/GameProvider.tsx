import { useEffect, useReducer } from 'react';
import type { PropsWithChildren } from 'react';
import { loadTopics } from '../data/loadTopics';
import { getRunSummary } from '../game/run';
import { loadAnimatedBackground } from '../persistence/backgroundSettings';
import { loadRunSave, writeRunSave } from '../persistence/runSave';
import { GameContext } from './gameContext';
import { findRunTopic, gameReducer } from './gameReducer';
import type { GameAction, GameState } from './gameReducer';

const catalog = loadTopics();
const topics = catalog.ok ? catalog.topics : [];

function initializeGame(): GameState {
  const result = loadRunSave(topics);
  const save = result.status === 'loaded' ? result.save : null;
  return {
    screen: { kind: 'title' },
    activeRun: save && {
      topicId: save.topicId, contentVersion: save.contentVersion, difficulty: save.difficulty,
      missionProgress: save.missionProgress,
    },
    preferences: save?.preferences ?? { soundEnabled: false, animatedBackground: loadAnimatedBackground() },
    saveLoadFailed: result.status === 'missing' || result.status === 'invalid',
    notSaving: result.status === 'unavailable',
    shouldPersist: false,
  };
}

export function GameProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(
    (current: GameState, action: GameAction) => gameReducer(current, action, topics),
    undefined,
    initializeGame,
  );
  const { activeRun, preferences, shouldPersist } = state;
  useEffect(() => {
    // Preserve unreadable saves until the player explicitly starts or resets a run.
    if (shouldPersist) dispatch({ type: 'set-not-saving', notSaving: !writeRunSave(activeRun, preferences) });
  }, [activeRun, preferences, shouldPersist]);

  const topic = findRunTopic(topics, activeRun);
  const summary = topic && activeRun ? getRunSummary(topic, activeRun) : null;

  return <GameContext value={{ state, dispatch, catalog, summary }}>{children}</GameContext>;
}
