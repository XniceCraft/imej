import { useCallback, useRef } from 'react'

import { ConverterFileSection } from './converter/file-section'
import { ConverterMenuSection } from './converter/menu'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'

import { detectFileType } from '@/lib/file-types'
import { convert } from '@/lib/services/converter'
import { createZipBlob } from '@/lib/services/zip'
import { downloadFile } from '@/lib/utils/file'
import { convertSchema, type ConvertSchema } from '@/lib/validators/convert'

import type { OutputFileType } from '@/types/file'

const OUTPUT_EXT: Record<OutputFileType, string> = {
  JPEG: 'jpg',
  PNG: 'png',
  WebP: 'webp',
  AVIF: 'avif',
  SVG: 'svg',
}

type FileConvertState =
  | { status: 'idle' }
  | { status: 'converting'; progress: number }
  | { status: 'done'; blob: Blob; outputName: string }
  | { status: 'error'; message: string }

export function Converter() {
  const fileStateRef = useRef<Map<File, FileConvertState>>(new Map())

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ConvertSchema>({
    resolver: zodResolver(convertSchema),
    defaultValues: {
      files: [],
      imageType: 'JPEG',
      quality: 100,
      resize: { type: 'keep' },
    },
  })

  const setFileState = useCallback((file: File, state: FileConvertState) => {
    const newState = new Map(fileStateRef.current).set(file, state)
    fileStateRef.current = newState
  }, [])

  const onSubmit = useCallback(
    async (data: ConvertSchema) => {
      const outputType = data.imageType as OutputFileType
      const ext = OUTPUT_EXT[outputType]

      const next = new Map<File, FileConvertState>()
      for (const file of data.files) {
        next.set(file, { status: 'converting', progress: 0 })
      }
      fileStateRef.current = next

      const results: Array<{ name: string; blob: Blob }> = []

      await Promise.all(
        data.files.map(async (file) => {
          const fileType = detectFileType(file)
          if (!fileType) {
            setFileState(file, { status: 'error', message: 'Unsupported file type' })
            return
          }

          try {
            const blob = await convert({
              file,
              fileType,
              outputType,
              quality: data.quality,
              onProgress: (pct) => {
                setFileState(file, { status: 'converting', progress: pct })
              },
            })

            const baseName = file.name.replace(/\.[^.]+$/, '')
            const outputName = `${baseName}.${ext}`
            setFileState(file, { status: 'done', blob, outputName })
            results.push({ name: outputName, blob })
          } catch (err) {
            const message = err instanceof Error ? err.message : 'Conversion failed'
            setFileState(file, { status: 'error', message })
          }
        })
      )

      const succeeded = results
      if (succeeded.length === 0) return

      if (succeeded.length === 1) {
        downloadFile(succeeded[0]!.blob, succeeded[0]!.name)
        return
      }

      const zip = await createZipBlob(succeeded)
      downloadFile(zip, 'converted-images.zip')
    },
    [setFileState]
  )

  return (
    <section className="mx-auto grid w-full max-w-5xl grid-cols-6 gap-5 px-6 py-12 sm:px-4">
      <ConverterFileSection ref={fileStateRef} control={control} isSubmitting={isSubmitting} />
      <ConverterMenuSection
        control={control}
        isSubmitting={isSubmitting}
        onSubmit={handleSubmit(onSubmit)}
      />
    </section>
  )
}
