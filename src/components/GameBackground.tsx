import type { CSSProperties } from 'react';
import { useBackgroundMotion } from '../hooks/useBackgroundMotion';
import './GameBackground.css';

export interface GameBackgroundProps {
  variant?: 'full' | 'calm';
  theme?: 'day' | 'afternoon' | 'sunset' | 'night';
  animated?: boolean;
}

const cloudPaths = {
  far: 'M80 60h28V44h44v16h36v20H80z M590 116h32V96h52v20h34v20H590z M970 28h24V12h40v16h30v20h-94z',
  near: 'M300 30h36V6h64v24h48v28H300z M920 144h32v-20h56v20h44v24H920z',
  calmFar: 'M80 60h28V44h44v16h36v20H80z',
  calmNear: 'M920 144h32v-20h56v20h44v24H920z',
};

const hillPaths = {
  far: 'M0 200V142h100v-24h130V80h100v38h120v44h110v-26h100V96h120v40h140v-24h120v30h160v58z',
  near: 'M0 200v-48h120v-30h140v32h180v-20h100V94h160v40h130v30h120v-32h130v20h120v48z',
};

interface StripProps {
  layer: string;
  path: string;
  hills?: boolean;
  motionStyle: CSSProperties;
}

function SceneryStrip({ layer, path, hills = false, motionStyle }: StripProps) {
  return (
    <div className={`background-strip background-${layer}`} data-layer={layer}>
      <div className="background-track" data-animated="true" style={motionStyle}>
        {[0, 1].map((tile) => (
          <svg key={tile} viewBox={`0 0 1200 ${hills ? 200 : 260}`} preserveAspectRatio="none" focusable="false">
            <path d={path} />
          </svg>
        ))}
      </div>
    </div>
  );
}

function BirdSprite({ motionStyle }: { motionStyle: CSSProperties }) {
  return (
    <span className="background-bird">
      <svg className="background-wing-strip" data-animated="true" style={motionStyle} viewBox="0 0 48 8" focusable="false">
        {/* Four original 12×8 pixel frames; only the strip's transform changes. */}
        <path d="M1 1h2v2h2v2h2V3h2V1h2v4H9v2H3V5H1z" />
        <path d="M13 3h3v1h2v1h1V4h2V3h2v2h-2v1h-2v1h-2V6h-2V5h-2z" />
        <path d="M25 5h2V3h2V1h2v2h2v2h2v2h-2V5h-2V3h-2v2h-2v2h-2z" />
        <path d="M37 3h3v1h2v1h1V4h2V3h2v2h-2v1h-2v1h-2V6h-2V5h-2z" />
      </svg>
    </span>
  );
}

export function GameBackground({ variant = 'full', theme = 'day', animated = true }: GameBackgroundProps) {
  const { isStatic, isPaused } = useBackgroundMotion(animated);
  const motionStyle: CSSProperties = {
    animationName: isStatic ? 'none' : undefined,
    animationPlayState: isPaused ? 'paused' : 'running',
  };
  const calm = variant === 'calm';

  return (
    <div
      className="game-background"
      aria-hidden="true"
      data-variant={variant}
      data-theme={theme}
      data-motion={isStatic ? 'static' : isPaused ? 'paused' : 'running'}
    >
      <div className="background-sky" data-layer="sky" />
      <svg className="background-sun" data-layer="sun" viewBox="0 0 24 24" focusable="false">
        {theme === 'night'
          ? <path d="M5 1h14v4h-8v12h8v4H5z" />
          : <><path d="M2 2h20v20H2z" /><path className="background-sun-core" d="M7 7h10v10H7z" /></>}
      </svg>
      <SceneryStrip layer="far-clouds" path={calm ? cloudPaths.calmFar : cloudPaths.far} motionStyle={motionStyle} />
      <SceneryStrip layer="far-hills" path={hillPaths.far} hills motionStyle={motionStyle} />
      <SceneryStrip layer="near-clouds" path={calm ? cloudPaths.calmNear : cloudPaths.near} motionStyle={motionStyle} />
      <SceneryStrip layer="near-hills" path={hillPaths.near} hills motionStyle={motionStyle} />
      {!calm && (
        <div className="background-flocks" data-layer="birds">
          {[0, 1].map((flock) => (
            <div key={flock} className={`background-flock background-flock-${flock}`} data-animated="true" style={motionStyle}>
              {[0, 1, 2].map((bird) => <BirdSprite key={bird} motionStyle={motionStyle} />)}
            </div>
          ))}
        </div>
      )}
      <svg className="background-ground" data-layer="ground" viewBox="0 0 1200 48" preserveAspectRatio="none" focusable="false">
        <path className="background-earth" d="M0 0h1200v48H0z" />
        <path className="background-bricks" d="M0 6h1200M0 8v40m100-40v40m100-40v40m100-40v40m100-40v40m100-40v40m100-40v40m100-40v40m100-40v40m100-40v40m100-40v40m100-40v40" />
        <path className="background-grass" d="M0 0h1200v6H0z" />
      </svg>
    </div>
  );
}
