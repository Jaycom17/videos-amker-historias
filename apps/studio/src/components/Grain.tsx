import {AbsoluteFill} from 'remotion';

/**
 * Grano de película determinista. Se renderiza como SVG para no depender de
 * una textura externa y mantener el proyecto autocontenido.
 */
export const Grain = ({opacity = 0.09}: {opacity?: number}) => (
  <AbsoluteFill style={{pointerEvents: 'none', opacity, mixBlendMode: 'overlay'}}>
    <svg width="100%" height="100%" viewBox="0 0 1080 1920">
      <filter id="vf-grain">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.82"
          numOctaves="2"
          seed="7"
          stitchTiles="stitch"
        />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="1080" height="1920" filter="url(#vf-grain)" />
    </svg>
  </AbsoluteFill>
);
