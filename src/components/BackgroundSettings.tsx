interface BackgroundSettingsProps {
  animated: boolean;
  onAnimatedChange: (enabled: boolean) => void;
}

export function BackgroundSettings({ animated, onAnimatedChange }: BackgroundSettingsProps) {
  return (
    <details className="background-settings">
      <summary>Display settings</summary>
      <label className="background-setting-toggle">
        <input type="checkbox" checked={animated} onChange={(event) => onAnimatedChange(event.target.checked)} />
        <span>Animated background</span>
      </label>
      <p>Your system’s reduced-motion preference always takes priority.</p>
    </details>
  );
}
