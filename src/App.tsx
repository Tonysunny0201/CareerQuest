import { useState } from 'react';
import { BackgroundSettings } from './components/BackgroundSettings';
import { GameBackground } from './components/GameBackground';
import { useGame } from './hooks/useGame';
import { loadAnimatedBackground, saveAnimatedBackground } from './persistence/backgroundSettings';
import { Title } from './screens/Title';

export function App() {
  const { state, dispatch } = useGame();
  const [animated, setAnimated] = useState(loadAnimatedBackground);
  const [soundEnabled, setSoundEnabled] = useState(false);
  function changeAnimation(enabled: boolean) {
    setAnimated(enabled);
    saveAnimatedBackground(enabled);
  }

  return (
    <div className="title-shell">
      <GameBackground variant="full" theme="day" animated={animated} />
      <Title
        animated={animated}
        started={state.screen === 'preview'}
        onStart={() => dispatch({ type: 'navigate', screen: 'preview' })}
        soundEnabled={soundEnabled}
        onSoundToggle={() => setSoundEnabled((enabled) => !enabled)}
        settings={<BackgroundSettings animated={animated} onAnimatedChange={changeAnimation} />}
      />
    </div>
  );
}
