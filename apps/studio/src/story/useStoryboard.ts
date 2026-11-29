import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {StoryboardSchema, type Storyboard} from '@vf/schema';
import {ACTIVE_STORYBOARD_PATH} from './paths';

/**
 * Carga el storyboard activo desde public/. `pnpm sync` escribe ese archivo
 * desde projects/<id>/storyboard.json antes de cada preview o render.
 */
export const useStoryboard = (): Storyboard | null => {
  const [data, setData] = useState<Storyboard | null>(null);
  const [handle] = useState(() => delayRender('Cargando storyboard activo'));

  useEffect(() => {
    let alive = true;

    fetch(staticFile(ACTIVE_STORYBOARD_PATH))
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `No se pudo cargar ${ACTIVE_STORYBOARD_PATH} (${response.status}). Ejecutá pnpm sync.`,
          );
        }
        return response.json() as Promise<unknown>;
      })
      .then((json) => {
        const parsed = StoryboardSchema.safeParse(json);
        if (!parsed.success) {
          throw new Error(
            `Storyboard inválido:\n${parsed.error.issues
              .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
              .join('\n')}`,
          );
        }
        if (!alive) {
          continueRender(handle);
          return;
        }
        setData(parsed.data);
        continueRender(handle);
      })
      .catch((error: unknown) => {
        cancelRender(error instanceof Error ? error : new Error(String(error)));
      });

    return () => {
      alive = false;
    };
  }, [handle]);

  return data;
};
