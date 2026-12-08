import { useState } from 'react';
import { BackgroundSettings } from './components/BackgroundSettings';
import { GameBackground } from './components/GameBackground';
import { useGame } from './hooks/useGame';
import { loadAnimatedBackground, saveAnimatedBackground } from './persistence/backgroundSettings';
import { Title } from './screens/Title';

export function App() {
  const { state, dispatch } = useGame();
  const [animated, setAnimated] = useState(loadAnimatedBackground);
  function changeAnimation(enabled: boolean) {
    setAnimated(enabled);
    saveAnimatedBackground(enabled);
  }

  return (
    <>
      <GameBackground variant="full" theme="day" animated={animated} />
      <Title
        previewOpen={state.screen === 'preview'}
        onPreview={() => dispatch({ type: 'navigate', screen: state.screen === 'title' ? 'preview' : 'title' })}
        settings={<BackgroundSettings animated={animated} onAnimatedChange={changeAnimation} />}
      />
    </>
  );
}
