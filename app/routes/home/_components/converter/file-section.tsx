import { Button } from '@/components/ui/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  FileUpload,
  FileUploadClear,
  FileUploadDropzone,
  FileUploadItem,
  FileUploadItemDelete,
  FileUploadItemMetadata,
  FileUploadItemPreview,
  FileUploadList,
  FileUploadTrigger,
} from '@/components/ui/file-upload'
import { Separator } from '@/components/ui/separator'
import {
  ArrowLineDownIcon,
  CheckCircleIcon,
  UploadIcon,
  WarningCircleIcon,
  XIcon,
} from '@phosphor-icons/react/ssr'
import { Controller, type Control } from 'react-hook-form'

import { downloadFile } from '@/lib/utils/file'

import type { ConvertSchema } from '@/lib/validators/convert'

type FileConvertState =
  | { status: 'idle' }
  | { status: 'converting'; progress: number }
  | { status: 'done'; blob: Blob; outputName: string }
  | { status: 'error'; message: string }

export function ConverterFileSection({
  ref: fileStateRef,
  control,
  isSubmitting,
}: {
  ref: React.RefObject<Map<File, FileConvertState>>
  control: Control<ConvertSchema>
  isSubmitting: boolean
}) {
  return (
    <Controller
      name="files"
      control={control}
      render={({ field }) => (
        <FileUpload
          accept="image/jpeg, image/png, image/webp, image/avif, image/heic, image/svg+xml"
          value={field.value}
          onValueChange={(files) => {
            field.onChange(files)

            const fileSet = new Set(files)
            const next = new Map<File, FileConvertState>()
            for (const [f, s] of fileStateRef.current) {
              if (fileSet.has(f)) next.set(f, s)
            }
            fileStateRef.current = next
          }}
          className="col-span-6 space-y-4 md:col-span-4"
          multiple
        >
          <FileUploadDropzone>
            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center justify-center rounded-full border p-2.5">
                <UploadIcon className="text-muted-foreground size-6" />
              </div>
              <p className="text-sm font-medium">Drag & drop files here</p>
              <p className="text-muted-foreground text-xs">Or click to browse</p>
              <p className="text-muted-foreground text-xs">JPEG, PNG, WebP, AVIF, and HEIC</p>
            </div>
            <FileUploadTrigger
              render={(props) => (
                <Button className="mt-2 w-fit" {...props}>
                  Browse files
                </Button>
              )}
            />
          </FileUploadDropzone>

          <Card>
            {field.value.length !== 0 && (
              <>
                <CardHeader>
                  <CardTitle>Queue</CardTitle>
                  <CardAction>
                    <FileUploadClear disabled={isSubmitting}>Clear</FileUploadClear>
                  </CardAction>
                </CardHeader>
                <Separator />
              </>
            )}
            <CardContent>
              <FileUploadList>
                {field.value.map((file) => {
                  const state = fileStateRef.current.get(file) ?? { status: 'idle' }
                  return (
                    <FileUploadItem key={file.name} value={file}>
                      <FileUploadItemPreview />
                      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <FileUploadItemMetadata />
                        {state.status === 'converting' && (
                          <div
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={state.progress}
                            className="bg-muted relative h-1.5 w-full overflow-hidden rounded-full"
                          >
                            <div
                              className="bg-primary h-full transition-transform duration-300 ease-linear"
                              style={{
                                transform: `translateX(-${100 - state.progress}%)`,
                              }}
                            />
                          </div>
                        )}
                        {state.status === 'error' && (
                          <span className="text-destructive flex items-center gap-1 text-xs">
                            <WarningCircleIcon size={12} />
                            {state.message}
                          </span>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {state.status === 'done' && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-green-600"
                            title="Download"
                            onClick={() => downloadFile(state.blob, state.outputName)}
                          >
                            <ArrowLineDownIcon size={14} />
                          </Button>
                        )}
                        {state.status === 'converting' && (
                          <span className="text-muted-foreground flex size-7 items-center justify-center text-xs">
                            {state.progress}%
                          </span>
                        )}
                        {state.status === 'error' && (
                          <WarningCircleIcon
                            size={16}
                            className="text-destructive mx-1"
                            weight="fill"
                          />
                        )}
                        {state.status === 'done' && (
                          <CheckCircleIcon
                            size={16}
                            className="mx-1 text-green-600"
                            weight="fill"
                          />
                        )}
                        <FileUploadItemDelete
                          disabled={isSubmitting}
                          render={(props) => (
                            <Button variant="ghost" size="icon" className="size-7" {...props}>
                              <XIcon />
                            </Button>
                          )}
                        />
                      </div>
                    </FileUploadItem>
                  )
                })}
              </FileUploadList>
              {field.value.length === 0 && (
                <>
                  <div className="border-muted text-muted-foreground mx-auto flex size-12 items-center justify-center rounded-full border">
                    <XIcon size={16} />
                  </div>
                  <p className="text-muted-foreground text-center text-sm">
                    No files in queue. Drop files above to begin.
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </FileUpload>
      )}
    />
  )
}
