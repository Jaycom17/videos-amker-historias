import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

/**
 * Tipografías cálidas/editoriales empaquetadas en public/fonts.
 * Fraunces para títulos y portada; Figtree para subtítulos y textos.
 */
export const DISPLAY_FONT = 'Fraunces';
export const TEXT_FONT = 'Figtree';

void loadFont({
  family: DISPLAY_FONT,
  url: staticFile('fonts/Fraunces-Variable.ttf'),
  weight: '100 900',
  style: 'normal',
  display: 'block',
});

void loadFont({
  family: TEXT_FONT,
  url: staticFile('fonts/Figtree-Variable.ttf'),
  weight: '100 900',
  style: 'normal',
  display: 'block',
});
