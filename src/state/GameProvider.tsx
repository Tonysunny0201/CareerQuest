import { useReducer } from 'react';
import type { PropsWithChildren } from 'react';
import { GameContext } from './gameContext';
import type { GameAction, GameState } from './gameContext';

function screenReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case 'navigate':
      return { ...state, screen: action.screen };
  }
}

export function GameProvider({ children }: PropsWithChildren) {
  const [state, dispatch] = useReducer(screenReducer, { screen: 'title' });

  return <GameContext value={{ state, dispatch }}>{children}</GameContext>;
}
