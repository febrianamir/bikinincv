import { useId, type ReactNode } from "react"
import { HexColorInput, HexColorPicker } from "react-colorful"

import { Checkbox } from "@/components/ui/checkbox"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

// Small controlled form fields used across the editor. Each one wires a label
// to its control with a generated id, so every input is labelled for screen
// readers and clickable by its label.

interface TextFieldProps {
  label: string
  value: string
  onChange: (value: string) => void
  type?: "text" | "email" | "tel" | "url"
  placeholder?: string
  description?: string
  autoComplete?: string
  inputMode?: "text" | "email" | "tel" | "url"
}

export function TextField({
  label,
  value,
  onChange,
  description,
  ...rest
}: TextFieldProps) {
  const id = useId()
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Input
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        {...rest}
      />
      {description ? <FieldDescription>{description}</FieldDescription> : null}
    </Field>
  )
}

export function TextAreaField({
  label,
  value,
  onChange,
  description,
  placeholder,
  rows = 4,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  description?: string
  placeholder?: string
  rows?: number
}) {
  const id = useId()
  const descId = useId()
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <Textarea
        id={id}
        value={value}
        rows={rows}
        placeholder={placeholder}
        aria-describedby={description ? descId : undefined}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-24"
      />
      {description ? (
        <FieldDescription id={descId}>{description}</FieldDescription>
      ) : null}
    </Field>
  )
}

export function SwitchField({
  label,
  description,
  checked,
  onChange,
}: {
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const id = useId()
  return (
    <Field orientation="horizontal">
      <FieldContent>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {description ? (
          <FieldDescription>{description}</FieldDescription>
        ) : null}
      </FieldContent>
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
    </Field>
  )
}

export function SliderField({
  label,
  value,
  onChange,
  min,
  max,
  step,
  unit = "%",
}: {
  label: string
  value: number
  onChange: (value: number) => void
  min: number
  max: number
  step: number
  unit?: string
}) {
  const id = useId()
  return (
    <Field>
      <div className="flex items-center justify-between">
        <FieldLabel id={id}>{label}</FieldLabel>
        <span
          className="text-sm text-muted-foreground tabular-nums"
          aria-hidden
        >
          {value}
          {unit}
        </span>
      </div>
      <Slider
        aria-labelledby={id}
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([v]) => onChange(v)}
      />
    </Field>
  )
}

export function ChoiceField<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string
  value: T
  onChange: (value: T) => void
  options: { value: T; label: string; icon?: ReactNode }[]
}) {
  const id = useId()
  return (
    <Field>
      <FieldTitle id={id}>{label}</FieldTitle>
      <ToggleGroup
        type="single"
        variant="outline"
        value={value}
        onValueChange={(v) => v && onChange(v as T)}
        aria-labelledby={id}
        className="w-full"
      >
        {options.map((o) => (
          <ToggleGroupItem
            key={o.value}
            value={o.value}
            aria-label={o.label}
            className="flex-1"
          >
            {o.icon}
            {o.icon ? <span className="sr-only">{o.label}</span> : o.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </Field>
  )
}

export function ColorField({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (value: string) => void
}) {
  const id = useId()
  return (
    <Field orientation="horizontal">
      <FieldLabel htmlFor={id} className="flex-1">
        {label}
      </FieldLabel>
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={`${label}: ${value}`}
            className="size-8 shrink-0 rounded-md ring-1 ring-border outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            style={{ backgroundColor: value }}
          />
        </PopoverTrigger>
        <PopoverContent className="w-auto" align="end">
          <HexColorPicker color={value} onChange={onChange} />
        </PopoverContent>
      </Popover>
      <HexColorInput
        id={id}
        color={value}
        onChange={(v) => /^#[0-9a-f]{6}$/i.test(v) && onChange(v.toLowerCase())}
        prefixed
        className="h-8 w-24 rounded-md border border-input bg-transparent px-2 font-mono text-sm uppercase outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
    </Field>
  )
}

export function CheckboxField({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  const id = useId()
  return (
    <Field orientation="horizontal">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(v) => onChange(v === true)}
      />
      <FieldLabel htmlFor={id} className="font-normal">
        {label}
      </FieldLabel>
    </Field>
  )
}
