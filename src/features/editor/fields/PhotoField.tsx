import { useId, useRef, useState } from "react"
import { ImageUpIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldTitle,
} from "@/components/ui/field"
import { Spinner } from "@/components/ui/spinner"
import { useI18n } from "@/i18n"

const MAX_INPUT_BYTES = 3 * 1024 * 1024
// 400px covers the 110px photo at well over 300 dpi in print.
const OUTPUT_SIZE = 400

/**
 * Center-crops an image to a square, scales it down and encodes it as JPEG.
 * The result (~30–60 KB) is small enough to keep in localStorage, and JPEG is
 * a format react-pdf can embed.
 */
export async function processPhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const side = Math.min(bitmap.width, bitmap.height)
  const size = Math.min(OUTPUT_SIZE, side)
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")
  if (!ctx) throw new Error("Canvas unavailable")
  // JPEG has no transparency; paint white behind transparent PNGs.
  ctx.fillStyle = "#ffffff"
  ctx.fillRect(0, 0, size, size)
  ctx.drawImage(
    bitmap,
    (bitmap.width - side) / 2,
    (bitmap.height - side) / 2,
    side,
    side,
    0,
    0,
    size,
    size
  )
  bitmap.close()
  return canvas.toDataURL("image/jpeg", 0.85)
}

export function PhotoField({
  photo,
  cornerPercent,
  onChange,
}: {
  photo: string
  cornerPercent: number
  onChange: (dataUrl: string) => void
}) {
  const { t } = useI18n()
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const titleId = useId()
  const descId = useId()

  async function handleFile(file: File) {
    setError(null)
    if (!file.type.startsWith("image/")) return setError(t.content.photoInvalid)
    if (file.size > MAX_INPUT_BYTES) return setError(t.content.photoTooLarge)
    setBusy(true)
    try {
      onChange(await processPhoto(file))
    } catch (err) {
      console.error(err)
      setError(t.content.photoFailed)
    } finally {
      setBusy(false)
    }
  }

  return (
    <Field data-invalid={error ? true : undefined}>
      <FieldTitle id={titleId}>{t.content.photo}</FieldTitle>
      <div className="flex items-center gap-4">
        <div
          className="flex size-20 shrink-0 items-center justify-center overflow-hidden bg-muted ring-1 ring-border"
          style={{ borderRadius: `${cornerPercent * 0.5}%` }}
        >
          {photo ? (
            <img
              src={photo}
              alt={t.content.photo}
              className="size-full object-cover"
            />
          ) : (
            <ImageUpIcon className="size-6 text-muted-foreground" aria-hidden />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            aria-describedby={descId}
          >
            {busy ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <ImageUpIcon data-icon="inline-start" />
            )}
            {photo ? t.content.changePhoto : t.content.uploadPhoto}
          </Button>
          {photo ? (
            <Button type="button" variant="ghost" onClick={() => onChange("")}>
              <Trash2Icon data-icon="inline-start" />
              {t.content.removePhoto}
            </Button>
          ) : null}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          tabIndex={-1}
          aria-labelledby={titleId}
          data-testid="photo-input"
          onChange={(e) => {
            const file = e.target.files?.[0]
            e.target.value = ""
            if (file) void handleFile(file)
          }}
        />
      </div>
      <FieldDescription id={descId}>{t.content.photoHint}</FieldDescription>
      {error ? <FieldError>{error}</FieldError> : null}
    </Field>
  )
}
