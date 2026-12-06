import { useGame } from './hooks/useGame';
import { Title } from './screens/Title';

export function App() {
  const { state, dispatch } = useGame();
  return (
    <Title
      previewOpen={state.screen === 'preview'}
      onPreview={() => dispatch({ type: 'navigate', screen: state.screen === 'title' ? 'preview' : 'title' })}
    />
  );
}
