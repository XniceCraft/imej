import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Field, FieldContent, FieldError, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Slider } from '@/components/ui/slider'
import { RepeatIcon } from '@phosphor-icons/react/ssr'
import { Controller, type Control } from 'react-hook-form'

import { outputFileTypes } from '@/lib/file-types'

import type { ConvertSchema } from '@/lib/validators/convert'

const resizeOptions = [
  { label: 'Keep Original', value: 'keep' },
  { label: 'Scale', value: 'scale' },
  { label: 'Change Image Size', value: 'size' },
]

export function ConverterMenuSection({
  control,
  onSubmit,
  isSubmitting,
}: {
  control: Control<ConvertSchema>
  onSubmit: React.SubmitEventHandler<HTMLFormElement>
  isSubmitting: boolean
}) {
  return (
    <div className="col-span-6 md:col-span-2">
      <Card>
        <CardHeader>
          <CardTitle>Output Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <form id="convert-form" onSubmit={onSubmit}>
            <FieldGroup>
              <Controller
                name="imageType"
                control={control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel>Convert To</FieldLabel>
                    <div className="grid grid-cols-3 gap-1.5">
                      {outputFileTypes.map((fileType) => (
                        <Button
                          key={fileType}
                          type="button"
                          variant={field.value === fileType ? 'default' : 'outline'}
                          disabled={field.disabled || isSubmitting}
                          onClick={() => field.onChange(fileType)}
                        >
                          {fileType}
                        </Button>
                      ))}
                    </div>

                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <Controller
                name="quality"
                control={control}
                render={({ field: { onChange, ...field }, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <div className="flex items-center justify-between">
                      <FieldLabel>Quality</FieldLabel>
                      <Badge variant="outline">{field.value}%</Badge>
                    </div>
                    <Slider
                      id={field.name}
                      {...field}
                      onValueChange={onChange}
                      min={40}
                      max={100}
                      step={1}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
              <Controller
                name="resize.type"
                control={control}
                render={({ field, fieldState }) => (
                  <FieldGroup>
                    <Field data-invalid={fieldState.invalid}>
                      <FieldContent>
                        <FieldLabel htmlFor={field.name}>Resize Option</FieldLabel>
                        {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                      </FieldContent>
                      <Select
                        name={field.name}
                        value={field.value}
                        onValueChange={field.onChange}
                        items={resizeOptions}
                      >
                        <SelectTrigger id={field.name} aria-invalid={fieldState.invalid}>
                          <SelectValue placeholder="Resize Option" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {resizeOptions.map((item) => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </Field>

                    <Controller
                      name="resize.scale"
                      control={control}
                      defaultValue={1}
                      render={({
                        field: { onChange, ...scaleField },
                        fieldState: scaleFieldState,
                      }) => (
                        <>
                          {field.value === 'scale' && (
                            <Field data-invalid={scaleFieldState.invalid}>
                              <div className="flex items-center justify-between">
                                <FieldLabel htmlFor={scaleField.name}>Scale</FieldLabel>
                                <Badge variant="outline">{scaleField.value}x</Badge>
                              </div>
                              <Slider
                                id={scaleField.name}
                                {...scaleField}
                                onValueChange={onChange}
                                min={0.25}
                                max={1}
                                step={0.25}
                              />
                              {scaleFieldState.invalid && (
                                <FieldError errors={[scaleFieldState.error]} />
                              )}
                            </Field>
                          )}
                        </>
                      )}
                    />

                    <Controller
                      name="resize.width"
                      control={control}
                      render={({ field: widthField, fieldState: widthFieldState }) => (
                        <>
                          {field.value === 'size' && (
                            <Field data-invalid={widthFieldState.invalid}>
                              <FieldLabel htmlFor={widthField.name}>Width</FieldLabel>
                              <Input
                                {...widthField}
                                id={widthField.name}
                                type="number"
                                min={0}
                                placeholder="Width (px)"
                                required
                              />
                              {widthFieldState.invalid && (
                                <FieldError errors={[widthFieldState.error]} />
                              )}
                            </Field>
                          )}
                        </>
                      )}
                    />

                    <Controller
                      name="resize.height"
                      control={control}
                      render={({ field: heightField, fieldState: heightFieldState }) => (
                        <>
                          {field.value === 'size' && (
                            <Field data-invalid={heightFieldState.invalid}>
                              <FieldLabel htmlFor={heightField.name}>Height</FieldLabel>
                              <Input
                                {...heightField}
                                id={heightField.name}
                                type="number"
                                min={0}
                                placeholder="Height (px)"
                                required
                              />
                              {heightFieldState.invalid && (
                                <FieldError errors={[heightFieldState.error]} />
                              )}
                            </Field>
                          )}
                        </>
                      )}
                    />
                  </FieldGroup>
                )}
              />
            </FieldGroup>
          </form>
        </CardContent>
        <Separator />
        <CardFooter>
          <Controller
            name="files"
            control={control}
            render={({ field }) => (
              <Button
                type="submit"
                form="convert-form"
                disabled={isSubmitting || field.value.length === 0}
                className="w-full"
              >
                <RepeatIcon size={16} weight="bold" />
                {isSubmitting ? 'Converting…' : 'Convert Images'}
              </Button>
            )}
          />
        </CardFooter>
      </Card>
    </div>
  )
}
