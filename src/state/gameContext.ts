import { createContext } from 'react';
import type { Dispatch } from 'react';
import type { TopicLoadResult } from '../data/loadTopics';
import type { getRunSummary } from '../game/run';
import type { GameAction, GameState } from './gameReducer';

export const GameContext = createContext<{
  state: GameState;
  dispatch: Dispatch<GameAction>;
  catalog: TopicLoadResult;
  summary: ReturnType<typeof getRunSummary> | null;
} | null>(null);
