import { createContext } from 'react';
import type { Dispatch } from 'react';

export interface GameState {
  screen: 'title' | 'preview';
}

export type GameAction = { type: 'navigate'; screen: GameState['screen'] };

export const GameContext = createContext<{
  state: GameState;
  dispatch: Dispatch<GameAction>;
} | null>(null);
