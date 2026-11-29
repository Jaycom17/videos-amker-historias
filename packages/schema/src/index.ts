import {z} from 'zod';

export const NARRATOR_GENDERS = ['female', 'male'] as const;
export const VISUAL_TYPES = ['image', 'video', 'color'] as const;
export const MOTIONS = [
  'push',
  'pull',
  'pan-left',
  'pan-right',
  'pan-up',
  'pan-down',
  'still',
] as const;
export const TRANSITIONS = ['cut', 'fade', 'dip'] as const;
export const SFX = ['none', 'whoosh', 'boom', 'phone', 'paper'] as const;

export const NarratorGenderSchema = z.enum(NARRATOR_GENDERS);
export const VisualTypeSchema = z.enum(VISUAL_TYPES);
export const MotionSchema = z.enum(MOTIONS);
export const TransitionSchema = z.enum(TRANSITIONS);
export const SfxSchema = z.enum(SFX);

const shortText = (max: number) => z.string().trim().min(1).max(max);

export const VisualSchema = z
  .object({
    type: VisualTypeSchema.default('image'),
    /** Archivo dentro de projects/<id>/visuals/. El sync lo copia a public/assets/<id>/. */
    src: z.string().trim().min(1).optional(),
    /** Color de fondo cuando type = "color". */
    color: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/, 'Usá un hex de 6 dígitos.')
      .optional(),
    motion: MotionSchema.default('push'),
    /** object-position para el recorte. */
    position: z.string().max(40).optional(),
    /** Rótulo corto opcional, por ejemplo "3 DÍAS ANTES". */
    label: z.string().trim().max(40).optional(),
  })
  .strict()
  .superRefine((value, ctx) => {
    if (value.type === 'color') {
      if (!value.color) {
        ctx.addIssue({
          code: 'custom',
          message: 'Un visual de tipo color necesita "color".',
          path: ['color'],
        });
      }
      return;
    }
    if (!value.src) {
      ctx.addIssue({
        code: 'custom',
        message: 'Un visual de imagen/video necesita "src".',
        path: ['src'],
      });
    }
  });

export const SceneSchema = z
  .object({
    id: shortText(60),
    from: z.number().min(0).default(0),
    to: z.number().min(0).default(0),
    /** Índices 0-based sobre voice-data.words. El sync los convierte a segundos. */
    fromWord: z.number().int().min(0).optional(),
    toWord: z.number().int().min(0).optional(),
    visual: VisualSchema,
    transition: TransitionSchema.default('fade'),
    sfx: SfxSchema.default('none'),
    /** Palabras que se resaltan en este bloque, además de la palabra activa. */
    emphasis: z.array(z.string().trim().min(1)).max(8).optional(),
  })
  .strict();

export const AudioSettingsSchema = z
  .object({
    /** Carpeta de voz relativa a apps/studio/public. Por defecto audio/<id>. */
    base: z
      .string()
      .trim()
      .regex(/^audio(\/|$)/, 'audio.base tiene que empezar con "audio/".')
      .optional(),
    provider: z.enum(['edge', 'elevenlabs']).default('edge'),
    voice: z.string().trim().min(1).max(80).default('es-MX-DaliaNeural'),
    voiceId: z.string().trim().min(1).max(120).optional(),
    rate: z.string().trim().min(1).max(16).default('+8%'),
    pitch: z.string().trim().min(1).max(16).default('+0Hz'),
    music: z.boolean().default(true),
    musicVolume: z.number().min(0).max(1).default(0.075),
    sfx: z.boolean().default(true),
    tailSeconds: z.number().min(0).max(8).default(1.1),
  })
  .strict();

export const StyleSchema = z
  .object({
    look: z.string().trim().max(60).default('warm-editorial'),
    /** Color de acento para la palabra activa. */
    accent: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .default('#E8A45C'),
    /** Terracota para líneas, kicker y portada. */
    accentAlt: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .default('#C05B3F'),
    /** Texto principal de subtítulos. */
    text: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .default('#FFF7EA'),
    /** Borde/sombra de subtítulos. */
    outline: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .default('#2A1A12'),
    /** Papel crema para portada y cierre. */
    paper: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .default('#F4E8D6'),
    /** Café profundo para texto sobre papel. */
    ink: z
      .string()
      .regex(/^#[0-9a-fA-F]{6}$/)
      .default('#2E211B'),
    grain: z.number().min(0).max(0.4).default(0.08),
    vignette: z.number().min(0).max(1).default(0.5),
    /** Small caps label in the top-left during the first seconds. */
    kicker: z.string().trim().max(40).optional(),
  })
  .strict();

export const CoverSchema = z
  .object({
    image: z.string().trim().min(1).optional(),
    title: z.string().trim().max(40).optional(),
    subtitle: z.string().trim().max(60).optional(),
  })
  .strict();

export const StoryboardSchema = z
  .object({
    version: z.number().int().min(1).default(1),
    id: shortText(60),
    title: shortText(120),
    genre: z.string().trim().max(60).default('family-drama'),
    narrator: NarratorGenderSchema.default('female'),
    audio: AudioSettingsSchema.optional(),
    style: StyleSchema.optional(),
    scenes: z.array(SceneSchema).min(1),
    cta: z.string().trim().max(80).optional(),
    hashtags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
    disclosure: z.string().trim().max(160).optional(),
    cover: CoverSchema.optional(),
  })
  .strict();

export const WordTokenSchema = z
  .object({
    text: z.string(),
    startMs: z.number().min(0),
    endMs: z.number().min(0),
  })
  .strict();

export const CaptionPageSchema = z
  .object({
    startMs: z.number().min(0),
    endMs: z.number().min(0),
    tokens: z.array(WordTokenSchema),
  })
  .strict();

export const VoiceDataSchema = z
  .object({
    text: z.string(),
    voice: z.string(),
    provider: z.string().optional(),
    rate: z.string().optional(),
    pitch: z.string().optional(),
    durationMs: z.number().min(0),
    fps: z.number().min(1).optional(),
    durationSec: z.number().min(0).optional(),
    words: z.array(WordTokenSchema),
    pages: z.array(CaptionPageSchema),
    envelope: z.array(z.number()).optional(),
  })
  .passthrough();

export const ProjectPointerSchema = z
  .object({
    project: z.string().trim().min(1),
  })
  .strict();

export type NarratorGender = z.infer<typeof NarratorGenderSchema>;
export type VisualType = z.infer<typeof VisualTypeSchema>;
export type Motion = z.infer<typeof MotionSchema>;
export type Transition = z.infer<typeof TransitionSchema>;
export type Sfx = z.infer<typeof SfxSchema>;
export type Visual = z.infer<typeof VisualSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type AudioSettings = z.infer<typeof AudioSettingsSchema>;
export type Style = z.infer<typeof StyleSchema>;
export type Cover = z.infer<typeof CoverSchema>;
export type Storyboard = z.infer<typeof StoryboardSchema>;
export type WordToken = z.infer<typeof WordTokenSchema>;
export type CaptionPage = z.infer<typeof CaptionPageSchema>;
export type VoiceData = z.infer<typeof VoiceDataSchema>;
export type ProjectPointer = z.infer<typeof ProjectPointerSchema>;
