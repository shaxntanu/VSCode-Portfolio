/* From Uiverse.io by AatreyuShau - https://uiverse.io/AatreyuShau/breezy-turkey-82
MIT License, Copyright (c) AatreyuShau (Rusty) */
import styles from '@/styles/ProjectCard.module.css';

type TextureFilterProps = {
  id: string;
  lightingColor: string;
  azimuth: number;
};

const TextureFilter = ({ id, lightingColor, azimuth }: TextureFilterProps) => (
  <filter id={id}>
    <feTurbulence type="fractalNoise" baseFrequency="0.0004" numOctaves={8} seed={4} result="o1" />
    <feTurbulence type="fractalNoise" baseFrequency="0.0008" numOctaves={8} seed={4} result="o2" />
    <feTurbulence type="fractalNoise" baseFrequency="0.0001" numOctaves={8} seed={4} result="o3" />
    <feTurbulence type="fractalNoise" baseFrequency="0.0018" numOctaves={8} seed={4} result="o4" />

    <feMerge result="finalIsland">
      <feMergeNode in="o1" />
      <feMergeNode in="o3" />
      <feMergeNode in="o1" />
      <feMergeNode in="o3" />
    </feMerge>
    <feGaussianBlur in="finalIsland" stdDeviation={5} result="noiseo" />

    <feTurbulence type="fractalNoise" baseFrequency="0.0008" numOctaves={8} seed={4} result="o1" />
    <feTurbulence type="fractalNoise" baseFrequency="0.0016" numOctaves={8} seed={4} result="o2" />
    <feMerge result="noiseo">
      <feMergeNode in="o2" />
      <feMergeNode in="o4" />
      <feMergeNode in="noiseo" />
    </feMerge>
    <feGaussianBlur in="noiseo" stdDeviation={5} result="noiseo" />

    <feTurbulence type="fractalNoise" baseFrequency="0.0016" numOctaves={8} seed={4} result="o1" />
    <feTurbulence type="fractalNoise" baseFrequency="0.002" numOctaves={8} seed={4} result="o2" />
    <feMerge result="noiseo">
      <feMergeNode in="o1" />
      <feMergeNode in="o1" />
      <feMergeNode in="noiseo" />
    </feMerge>
    <feGaussianBlur in="noiseo" stdDeviation={5} result="noiseo" />

    <feDiffuseLighting
      in="noiseo"
      surfaceScale={12}
      diffuseConstant={1}
      lightingColor={lightingColor}
      result="lit"
    >
      <feDistantLight azimuth={azimuth} elevation={45} />
    </feDiffuseLighting>
    <feBlend in="lit" in2="SourceGraphic" mode="normal" />
  </filter>
);

export const ProjectCardTextureFilters = () => (
  <svg className={styles.textureFilterDefs} aria-hidden="true" focusable="false" width="0" height="0">
    <defs>
      <TextureFilter id="project-card-octave-1" lightingColor="#d7bb98" azimuth={90} />
      <TextureFilter id="project-card-octave-2" lightingColor="#d1bf96" azimuth={-90} />
    </defs>
  </svg>
);

export const ProjectCardTextureSurface = () => (
  <div className={styles.cardTexture} aria-hidden="true">
    <div className={styles.textureIsland} />
    <div className={styles.textureIslandSecondary} />
  </div>
);
