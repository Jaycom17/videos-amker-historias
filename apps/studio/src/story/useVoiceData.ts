import {useEffect, useState} from 'react';
import {cancelRender, continueRender, delayRender, staticFile} from 'remotion';
import {VoiceDataSchema, type VoiceData} from '@vf/schema';

export type {CaptionPage, WordToken, VoiceData} from '@vf/schema';

export const useVoiceData = (audioBase = 'audio'): VoiceData | null => {
  const base = audioBase.replace(/\\/g, '/').replace(/\/+$/, '');
  const [data, setData] = useState<VoiceData | null>(null);
  const [handle] = useState(() => delayRender('Cargando voz y subtítulos'));

  useEffect(() => {
    let alive = true;
    fetch(staticFile(`${base}/voice-data.json`))
      .then((response) => {
        if (!response.ok) {
          throw new Error(
            `No se pudo cargar ${base}/voice-data.json (${response.status})`,
          );
        }
        return response.json() as Promise<unknown>;
      })
      .then((json) => {
        const parsed = VoiceDataSchema.safeParse(json);
        if (!parsed.success) {
          throw new Error(
            `voice-data.json inválido:\n${parsed.error.issues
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
  }, [handle, base]);

  return data;
};
