/** Ruta relativa a apps/studio/public. La genera `pnpm sync`. */
export const ACTIVE_STORYBOARD_PATH = 'storyboard/active.json';

export const audioBaseOf = (base: string | undefined, projectId: string) =>
  (base ?? `audio/${projectId}`).replace(/\\/g, '/').replace(/\/+$/, '');
