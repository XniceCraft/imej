import type { ResvgRenderOptions } from '@resvg/resvg-wasm'

type SVGDecodeInput = Blob | ArrayBuffer | ArrayBufferView | string
type ResvgModule = typeof import('@resvg/resvg-wasm')

let resvgPromise: Promise<ResvgModule> | undefined

export interface SVGDecodeOptions {
  signal?: AbortSignal
  renderOptions?: ResvgRenderOptions
}

export class SVGDecodeError extends Error {
  override name = 'SVGDecodeError'

  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options)
  }
}

function loadResvg(): Promise<ResvgModule> {
  resvgPromise ??= Promise.all([
    import('@resvg/resvg-wasm'),
    import('@resvg/resvg-wasm/index_bg.wasm?url'),
  ])
    .then(async ([mod, { default: wasmUrl }]) => {
      await mod.initWasm(wasmUrl)
      return mod
    })
    .catch((cause) => {
      resvgPromise = undefined
      throw new SVGDecodeError('Failed to initialize @resvg/resvg-wasm', { cause })
    })

  return resvgPromise
}

async function toSvgInput(input: SVGDecodeInput): Promise<Uint8Array | string> {
  if (typeof input === 'string') return input
  if (input instanceof Blob) return new Uint8Array(await input.arrayBuffer())
  if (input instanceof ArrayBuffer) return new Uint8Array(input)

  return new Uint8Array(input.buffer, input.byteOffset, input.byteLength)
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    throw signal.reason instanceof Error
      ? signal.reason
      : new DOMException('Decoding aborted', 'AbortError')
  }
}

export async function decode(
  input: SVGDecodeInput,
  options: SVGDecodeOptions = {}
): Promise<ImageData> {
  const { signal, renderOptions } = options
  throwIfAborted(signal)

  const [svgInput, { Resvg }] = await Promise.all([toSvgInput(input), loadResvg()])
  throwIfAborted(signal)

  let resvg: InstanceType<ResvgModule['Resvg']>
  try {
    resvg = new Resvg(svgInput, renderOptions)
  } catch (cause) {
    throw new SVGDecodeError('Failed to parse SVG input', { cause })
  }

  try {
    throwIfAborted(signal)
    const rendered = resvg.render()

    try {
      const { width, height, pixels } = rendered
      if (width <= 0 || height <= 0) {
        throw new SVGDecodeError('Rendered SVG has invalid dimensions')
      }

      return new ImageData(new Uint8ClampedArray(pixels), width, height)
    } finally {
      rendered.free()
    }
  } catch (cause) {
    if (cause instanceof SVGDecodeError || cause instanceof DOMException) throw cause
    throw new SVGDecodeError('Failed to rasterize SVG', { cause })
  } finally {
    resvg.free()
  }
}
