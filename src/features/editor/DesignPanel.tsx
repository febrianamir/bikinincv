import { useState, type ReactNode } from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
  FieldTitle,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  applyLayoutPreset,
  detectLayoutPreset,
  isCustomized,
} from "@/features/resume/logic"
import {
  getTemplate,
  type LayoutPresetId,
  templateThumbnailUrl,
} from "@/features/resume/templates"
import { TemplatePickerDialog } from "@/features/resume/TemplatePickerDialog"
import type {
  FontFamily,
  Locale,
  Resume,
  UnderlineType,
} from "@/features/resume/types"
import { useI18n } from "@/i18n"
import { cn } from "@/lib/utils"

import type { Update } from "./ContentPanel"
import {
  ChoiceField,
  ColorField,
  SliderField,
  SwitchField,
} from "./fields/basic"
import { SectionBoard } from "./fields/SectionBoard"

const FONTS: FontFamily[] = ["Roboto", "Inter", "Arial", "Times New Roman"]

export function DesignPanel({
  resume,
  update,
  changeTemplate,
}: {
  resume: Resume
  update: Update
  changeTemplate: (templateId: number) => void
}) {
  const { t, format } = useI18n()
  const d = t.design
  const data = resume.data
  const style = data.resume_style
  const template = getTemplate(resume.templateId)
  const customized = isCustomized(data, template.styles)
  const layout = detectLayoutPreset(style.layout_config)
  const [pickerOpen, setPickerOpen] = useState(false)
  const fontId = "font-select"

  return (
    <div className="flex flex-col gap-3">
      <Group title={d.template}>
        <div className="flex gap-4">
          <img
            src={templateThumbnailUrl(template)}
            alt=""
            className="aspect-[210/297] w-20 shrink-0 rounded-sm bg-white object-cover object-top ring-1 ring-border"
          />
          <div className="flex min-w-0 flex-col items-start gap-2">
            <div className="flex flex-wrap items-center gap-2 font-medium">
              {format(d.templateN, { n: template.id })}
              {customized ? (
                <Badge variant="secondary">{d.customTemplate}</Badge>
              ) : null}
            </div>
            {customized ? (
              <p className="text-sm text-muted-foreground">
                {format(d.customHint, { n: template.id })}
              </p>
            ) : null}
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setPickerOpen(true)}>
                {d.changeTemplate}
              </Button>
              {customized ? (
                <Button
                  variant="ghost"
                  onClick={() => changeTemplate(template.id)}
                >
                  {d.resetTemplate}
                </Button>
              ) : null}
            </div>
          </div>
        </div>
        <TemplatePickerDialog
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          currentTemplateId={template.id}
          confirmLabel={t.templatePicker.confirmChange}
          onConfirm={(id) => {
            changeTemplate(id)
            setPickerOpen(false)
          }}
        />
      </Group>

      <Group title={d.layout}>
        <ChoiceField<LayoutPresetId>
          label={d.layout}
          value={layout ?? ("" as LayoutPresetId)}
          onChange={(preset) =>
            update((draft) => {
              draft.resume_style.layout_config = applyLayoutPreset(
                draft.resume_style.layout_config,
                preset
              )
            })
          }
          options={[
            {
              value: "oneColumn",
              label: d.layoutOne,
              icon: <LayoutGlyph cols={[1]} />,
            },
            {
              value: "twoColumnLeftSmall",
              label: d.layoutLeft,
              icon: <LayoutGlyph cols={[1, 2]} />,
            },
            {
              value: "twoColumnRightSmall",
              label: d.layoutRight,
              icon: <LayoutGlyph cols={[2, 1]} />,
            },
          ]}
        />
        <FieldSeparator />
        <Field>
          <FieldTitle>{d.sectionOrder}</FieldTitle>
          <FieldDescription>{d.sectionOrderHint}</FieldDescription>
          <SectionBoard
            columns={style.layout_config.columns}
            onChange={(columns) =>
              update(
                (draft) =>
                  void (draft.resume_style.layout_config.columns = columns)
              )
            }
          />
        </Field>
      </Group>

      <Group title={d.header}>
        <ChoiceField
          label={d.headerLayout}
          value={data.header.header_style.layout_mode}
          onChange={(v) =>
            update((draft) => void (draft.header.header_style.layout_mode = v))
          }
          options={[
            { value: "2column-left", label: d.headerSplit },
            { value: "1column", label: d.headerCentered },
          ]}
        />
        <SliderField
          label={d.imageCorners}
          value={data.header.header_style.profile_image_corners}
          min={0}
          max={100}
          step={2}
          onChange={(v) =>
            update(
              (draft) =>
                void (draft.header.header_style.profile_image_corners = v)
            )
          }
        />
      </Group>

      <Group title={d.typography}>
        <Field>
          <FieldLabel htmlFor={fontId}>{d.font}</FieldLabel>
          <Select
            value={style.font_family}
            onValueChange={(v) =>
              update(
                (draft) =>
                  void (draft.resume_style.font_family = v as FontFamily)
              )
            }
          >
            <SelectTrigger id={fontId} className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {FONTS.map((font) => (
                  <SelectItem key={font} value={font}>
                    {font}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
        <ColorField
          label={d.titleColor}
          value={style.title_color}
          onChange={(v) =>
            update((draft) => void (draft.resume_style.title_color = v))
          }
        />
        <ColorField
          label={d.backgroundColor}
          value={style.background_color}
          onChange={(v) =>
            update((draft) => void (draft.resume_style.background_color = v))
          }
        />
        <ChoiceField<UnderlineType>
          label={d.underline}
          value={style.heading_underline_type}
          onChange={(v) =>
            update(
              (draft) => void (draft.resume_style.heading_underline_type = v)
            )
          }
          options={[
            {
              value: "solid",
              label: d.solid,
              icon: <UnderlineGlyph type="solid" />,
            },
            {
              value: "dashed",
              label: d.dashed,
              icon: <UnderlineGlyph type="dashed" />,
            },
            {
              value: "dotted",
              label: d.dotted,
              icon: <UnderlineGlyph type="dotted" />,
            },
          ]}
        />
      </Group>

      <Group title={d.spacing}>
        <SliderField
          label={d.sectionSpacing}
          value={style.section_spacing_percentage}
          min={25}
          max={200}
          step={5}
          onChange={(v) =>
            update(
              (draft) =>
                void (draft.resume_style.section_spacing_percentage = v)
            )
          }
        />
        <SliderField
          label={d.pageMargin}
          value={style.page_margin_percentage}
          min={50}
          max={150}
          step={5}
          onChange={(v) =>
            update(
              (draft) => void (draft.resume_style.page_margin_percentage = v)
            )
          }
        />
      </Group>

      <Group title={d.display}>
        <ChoiceField
          label={d.skillsDisplay}
          value={data.skill.style.display_type}
          onChange={(v) =>
            update((draft) => void (draft.skill.style.display_type = v))
          }
          options={[
            { value: "list", label: d.list },
            { value: "grid", label: d.grid },
          ]}
        />
        <ChoiceField
          label={d.languagesDisplay}
          value={data.language.style.display_type}
          onChange={(v) =>
            update((draft) => void (draft.language.style.display_type = v))
          }
          options={[
            { value: "list", label: d.list },
            { value: "grid", label: d.grid },
          ]}
        />
        <SwitchField
          label={d.contactIcons}
          checked={style.with_contact_icons}
          onChange={(v) =>
            update((draft) => void (draft.resume_style.with_contact_icons = v))
          }
        />
        <SwitchField
          label={d.watermark}
          description={d.watermarkHint}
          checked={style.with_watermark}
          onChange={(v) =>
            update((draft) => void (draft.resume_style.with_watermark = v))
          }
        />
        <FieldSeparator />
        <ChoiceField<Locale>
          label={d.contentLanguage}
          value={style.content_language}
          onChange={(v) =>
            update((draft) => void (draft.resume_style.content_language = v))
          }
          options={[
            { value: "id", label: d.indonesian },
            { value: "en", label: d.english },
          ]}
        />
        <p className="-mt-3 text-sm text-muted-foreground">
          {d.contentLanguageHint}
        </p>
      </Group>
    </div>
  )
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-4 rounded-lg border bg-background p-4">
      <h2 className="text-base font-semibold">{title}</h2>
      <FieldGroup>{children}</FieldGroup>
    </section>
  )
}

/** Miniature page showing column proportions; 1 = narrow, 2 = wide. */
function LayoutGlyph({ cols }: { cols: number[] }) {
  return (
    <span
      className="flex h-7 w-6 gap-[3px] rounded-[3px] border-[1.5px] border-current p-[3px]"
      aria-hidden
    >
      {cols.map((c, i) => (
        <span
          key={i}
          className={cn(
            "rounded-[1px] bg-current opacity-60",
            c === 1 && cols.length > 1 ? "flex-[2]" : "flex-[3]"
          )}
        />
      ))}
    </span>
  )
}

function UnderlineGlyph({ type }: { type: UnderlineType }) {
  return (
    <span
      className="block w-8 border-b-2 border-current"
      style={{ borderBottomStyle: type }}
      aria-hidden
    />
  )
}
