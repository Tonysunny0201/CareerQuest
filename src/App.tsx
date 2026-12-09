import { BackgroundSettings } from './components/BackgroundSettings';
import { GameBackground } from './components/GameBackground';
import { getPlacement } from './game/rules';
import type { Difficulty } from './game/rules';
import { useGame } from './hooks/useGame';
import { saveAnimatedBackground } from './persistence/backgroundSettings';
import { PlaceholderScreen } from './screens/PlaceholderScreen';
import { Title } from './screens/Title';
import type { GameScreen } from './state/gameReducer';

const difficulties: readonly Difficulty[] = ['beginner', 'intermediate', 'advanced'];

export function App() {
  const { state, dispatch, catalog, summary } = useGame();
  const { animatedBackground: animated, soundEnabled } = state.preferences;
  const go = (screen: GameScreen) => dispatch({ type: 'go-to-screen', screen });
  const backToTitle = () => go({ kind: 'title' });
  const backToMap = () => go({ kind: 'map' });

  switch (state.screen.kind) {
    case 'difficulty-select':
      return (
        <PlaceholderScreen heading="Select difficulty" onBack={backToTitle}>
          {catalog.ok ? catalog.topics.map((topic) => (
            <fieldset key={topic.id}>
              <legend>{topic.title}</legend>
              {difficulties.map((difficulty) => {
                const placement = getPlacement(topic, difficulty);
                return (
                  <button key={difficulty} type="button" disabled={placement.status === 'unavailable'} onClick={() => {
                    if (state.activeRun && !window.confirm('Replace your current run with a new run?')) return;
                    dispatch({ type: 'start-run', topicId: topic.id, difficulty });
                  }}>
                    {difficulty[0].toUpperCase() + difficulty.slice(1)}
                    {placement.status === 'available' ? ` · ${placement.level.title}` : ' · Coming later'}
                  </button>
                );
              })}
            </fieldset>
          )) : <p role="alert">Topic content could not be loaded.</p>}
        </PlaceholderScreen>
      );
    case 'map': {
      const mission = summary?.nextMission;
      return (
        <PlaceholderScreen heading="Level map" onBack={backToTitle}>
          {summary?.currentRank && <p>{summary.currentRank.title} · {summary.totalXp} XP</p>}
          {mission ? (
            <button type="button" onClick={() => go({ kind: 'mission', missionId: mission.id })}>Open next mission</button>
          ) : <button type="button" onClick={() => go({ kind: 'level-up' })}>View run result</button>}
        </PlaceholderScreen>
      );
    }
    case 'mission': {
      const { missionId } = state.screen;
      const mission = summary?.nextMission?.id === missionId
        ? summary.nextMission : summary?.replayableMissions.get(missionId);
      return <PlaceholderScreen heading="Mission" onBack={backToMap}>{mission && <p>{mission.title}</p>}</PlaceholderScreen>;
    }
    case 'level-up':
      return <PlaceholderScreen heading="Level up" onBack={backToMap} />;
    case 'title':
      return (
        <div className="title-shell">
          <GameBackground variant="full" theme="day" animated={animated} />
          <Title
            animated={animated}
            onStart={() => go({ kind: 'difficulty-select' })}
            onContinue={state.activeRun ? backToMap : undefined}
            soundEnabled={soundEnabled}
            onSoundToggle={() => dispatch({ type: 'set-preferences', preferences: { soundEnabled: !soundEnabled } })}
            settings={<BackgroundSettings animated={animated} onAnimatedChange={(enabled) => {
              saveAnimatedBackground(enabled);
              dispatch({ type: 'set-preferences', preferences: { animatedBackground: enabled } });
            }} />}
          />
        </div>
      );
  }
}
