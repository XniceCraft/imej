import { z } from 'zod/mini'

export const convertSchema = z.object({
  files: z.array(
    z
      .file()
      .check(
        z.mime([
          'image/jpeg',
          'image/png',
          'image/webp',
          'image/avif',
          'image/heic',
          'image/svg+xml',
        ])
      )
  ),
  imageType: z.enum(['JPEG', 'PNG', 'WebP', 'AVIF'] as const),
  quality: z.int().check(z.minimum(40), z.maximum(100)),
  resize: z.discriminatedUnion('type', [
    z.object({ type: z.literal('keep') }),
    z.object({
      type: z.literal('scale'),
      scale: z.number().check(z.minimum(0.25), z.maximum(1)),
    }),
    z.object({
      type: z.literal('size'),
      width: z.int().check(z.minimum(1)),
      height: z.optional(z.int().check(z.minimum(1))),
    }),
  ]),
})

export type ConvertSchema = z.infer<typeof convertSchema>
