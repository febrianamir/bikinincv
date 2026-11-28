import type { ReactNode } from "react"
import type { Draft } from "immer"
import { EyeOffIcon } from "lucide-react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Badge } from "@/components/ui/badge"
import { FieldGroup } from "@/components/ui/field"
import {
  emptyCertificate,
  emptyEducation,
  emptyExperience,
  emptyLanguage,
  emptyLink,
  emptySkill,
} from "@/features/resume/defaults"
import type { ResumeData } from "@/features/resume/types"
import { useI18n } from "@/i18n"

import {
  CheckboxField,
  SwitchField,
  TextAreaField,
  TextField,
} from "./fields/basic"
import { PhotoField } from "./fields/PhotoField"
import { SortableList } from "./fields/SortableList"

export type Update = (recipe: (draft: Draft<ResumeData>) => void) => void

function move<T>(list: T[], from: number, to: number) {
  if (to < 0 || to >= list.length) return
  const [item] = list.splice(from, 1)
  list.splice(to, 0, item)
}

type VisibleKey =
  "summary" | "skill" | "experience" | "education" | "language" | "certificate"

export function ContentPanel({
  data,
  photo,
  update,
  setPhoto,
}: {
  data: ResumeData
  photo: string
  update: Update
  setPhoto: (photo: string) => void
}) {
  const { t, format } = useI18n()
  const c = t.content
  const untitled = (value: string, fallback: string) => value.trim() || fallback

  /** Visibility switch and editable title shared by every optional section. */
  const sectionHeader = (key: VisibleKey) => (
    <>
      <SwitchField
        label={c.visible}
        checked={data[key].style.is_visible}
        onChange={(v) => update((d) => void (d[key].style.is_visible = v))}
      />
      <TextField
        label={c.sectionTitle}
        value={data[key].title}
        onChange={(v) => update((d) => void (d[key].title = v))}
      />
    </>
  )

  const dateFields = (
    start: string,
    end: string,
    ongoing: boolean,
    labels: { start: string; end: string; ongoing: string },
    set: (field: "start" | "end" | "ongoing", value: string | boolean) => void
  ) => (
    <>
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label={labels.start}
          value={start}
          placeholder={c.datePlaceholder}
          onChange={(v) => set("start", v)}
        />
        {ongoing ? (
          <div aria-hidden />
        ) : (
          <TextField
            label={labels.end}
            value={end}
            placeholder={c.datePlaceholder}
            onChange={(v) => set("end", v)}
          />
        )}
      </div>
      <CheckboxField
        label={labels.ongoing}
        checked={ongoing}
        onChange={(v) => set("ongoing", v)}
      />
    </>
  )

  return (
    <Accordion
      type="multiple"
      defaultValue={["personal"]}
      className="flex flex-col gap-3"
    >
      <Section value="personal" title={c.personal}>
        <PhotoField
          photo={photo}
          cornerPercent={data.header.header_style.profile_image_corners}
          onChange={setPhoto}
        />
        <TextField
          label={c.fullName}
          value={data.header.name}
          autoComplete="name"
          onChange={(v) => update((d) => void (d.header.name = v))}
        />
        <TextField
          label={c.jobTitle}
          value={data.header.title}
          onChange={(v) => update((d) => void (d.header.title = v))}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label={c.email}
            type="email"
            autoComplete="email"
            value={data.header.email}
            onChange={(v) => update((d) => void (d.header.email = v))}
          />
          <TextField
            label={c.phone}
            type="tel"
            autoComplete="tel"
            value={data.header.phone_number}
            onChange={(v) => update((d) => void (d.header.phone_number = v))}
          />
          <TextField
            label={c.location}
            value={data.header.location}
            onChange={(v) => update((d) => void (d.header.location = v))}
          />
          <TextField
            label={c.gender}
            value={data.header.gender}
            onChange={(v) => update((d) => void (d.header.gender = v))}
          />
          <TextField
            label={c.birthDate}
            value={data.header.birth_date}
            onChange={(v) => update((d) => void (d.header.birth_date = v))}
          />
          <TextField
            label={c.religion}
            value={data.header.religion}
            onChange={(v) => update((d) => void (d.header.religion = v))}
          />
        </div>
        <SubHeading>{c.links}</SubHeading>
        <SortableList
          items={data.header.links}
          compact
          testId="links-list"
          itemLabel={(l, i) =>
            untitled(l.display || l.href, format(c.linkN, { n: i + 1 }))
          }
          onAdd={() => update((d) => void d.header.links.push(emptyLink()))}
          onRemove={(i) => update((d) => void d.header.links.splice(i, 1))}
          onMove={(from, to) => update((d) => move(d.header.links, from, to))}
          addLabel={c.addLink}
          renderItem={(link, i) => (
            <div className="grid gap-2 sm:grid-cols-2">
              <TextField
                label={c.linkUrl}
                type="url"
                value={link.href}
                placeholder="linkedin.com/in/…"
                onChange={(v) =>
                  update((d) => void (d.header.links[i].href = v))
                }
              />
              <TextField
                label={c.linkDisplay}
                value={link.display}
                onChange={(v) =>
                  update((d) => void (d.header.links[i].display = v))
                }
              />
            </div>
          )}
        />
      </Section>

      <Section
        value="summary"
        title={c.summary}
        hidden={!data.summary.style.is_visible}
      >
        {sectionHeader("summary")}
        <TextAreaField
          label={c.summaryText}
          value={data.summary.text}
          rows={5}
          placeholder={c.summaryPlaceholder}
          onChange={(v) => update((d) => void (d.summary.text = v))}
        />
      </Section>

      <Section
        value="experience"
        title={c.experience}
        hidden={!data.experience.style.is_visible}
      >
        {sectionHeader("experience")}
        <SortableList
          items={data.experience.experiences}
          testId="experience-list"
          itemLabel={(x, i) =>
            untitled(
              x.position || x.company,
              format(c.experienceN, { n: i + 1 })
            )
          }
          onAdd={() =>
            update((d) => void d.experience.experiences.push(emptyExperience()))
          }
          onRemove={(i) =>
            update((d) => void d.experience.experiences.splice(i, 1))
          }
          onMove={(from, to) =>
            update((d) => move(d.experience.experiences, from, to))
          }
          addLabel={c.addExperience}
          renderItem={(x, i) => (
            <FieldGroup className="gap-4">
              <TextField
                label={c.position}
                value={x.position}
                onChange={(v) =>
                  update((d) => void (d.experience.experiences[i].position = v))
                }
              />
              <TextField
                label={c.company}
                value={x.company}
                onChange={(v) =>
                  update((d) => void (d.experience.experiences[i].company = v))
                }
              />
              {dateFields(
                x.start_date,
                x.end_date,
                x.is_current,
                { start: c.startDate, end: c.endDate, ongoing: c.current },
                (field, value) =>
                  update((d) => {
                    const item = d.experience.experiences[i]
                    if (field === "start") item.start_date = value as string
                    else if (field === "end") item.end_date = value as string
                    else item.is_current = value as boolean
                  })
              )}
              <TextAreaField
                label={c.descriptionLabel}
                description={c.descriptionHint}
                value={x.description}
                rows={5}
                onChange={(v) =>
                  update(
                    (d) => void (d.experience.experiences[i].description = v)
                  )
                }
              />
            </FieldGroup>
          )}
        />
      </Section>

      <Section
        value="education"
        title={c.education}
        hidden={!data.education.style.is_visible}
      >
        {sectionHeader("education")}
        <SortableList
          items={data.education.educations}
          testId="education-list"
          itemLabel={(x, i) =>
            untitled(x.institution, format(c.educationN, { n: i + 1 }))
          }
          onAdd={() =>
            update((d) => void d.education.educations.push(emptyEducation()))
          }
          onRemove={(i) =>
            update((d) => void d.education.educations.splice(i, 1))
          }
          onMove={(from, to) =>
            update((d) => move(d.education.educations, from, to))
          }
          addLabel={c.addEducation}
          renderItem={(x, i) => (
            <FieldGroup className="gap-4">
              <TextField
                label={c.institution}
                value={x.institution}
                onChange={(v) =>
                  update(
                    (d) => void (d.education.educations[i].institution = v)
                  )
                }
              />
              <div className="grid grid-cols-2 gap-3">
                <TextField
                  label={c.degree}
                  value={x.degree}
                  onChange={(v) =>
                    update((d) => void (d.education.educations[i].degree = v))
                  }
                />
                <TextField
                  label={c.field}
                  value={x.field}
                  onChange={(v) =>
                    update((d) => void (d.education.educations[i].field = v))
                  }
                />
              </div>
              {dateFields(
                x.start_date,
                x.end_date,
                x.is_current,
                { start: c.startDate, end: c.endDate, ongoing: c.studying },
                (field, value) =>
                  update((d) => {
                    const item = d.education.educations[i]
                    if (field === "start") item.start_date = value as string
                    else if (field === "end") item.end_date = value as string
                    else item.is_current = value as boolean
                  })
              )}
              <TextAreaField
                label={c.descriptionLabel}
                description={c.descriptionHint}
                value={x.description}
                rows={3}
                onChange={(v) =>
                  update(
                    (d) => void (d.education.educations[i].description = v)
                  )
                }
              />
            </FieldGroup>
          )}
        />
      </Section>

      <Section
        value="skills"
        title={c.skills}
        hidden={!data.skill.style.is_visible}
      >
        {sectionHeader("skill")}
        <SortableList
          items={data.skill.skills}
          compact
          testId="skills-list"
          itemLabel={(x, i) => untitled(x.name, format(c.skillN, { n: i + 1 }))}
          onAdd={() => update((d) => void d.skill.skills.push(emptySkill()))}
          onRemove={(i) => update((d) => void d.skill.skills.splice(i, 1))}
          onMove={(from, to) => update((d) => move(d.skill.skills, from, to))}
          addLabel={c.addSkill}
          renderItem={(x, i) => (
            <div className="grid grid-cols-[3fr_2fr] gap-2">
              <TextField
                label={c.skillName}
                value={x.name}
                onChange={(v) =>
                  update((d) => void (d.skill.skills[i].name = v))
                }
              />
              <TextField
                label={c.skillLevel}
                value={x.proficiency_level}
                placeholder="Advanced"
                onChange={(v) =>
                  update((d) => void (d.skill.skills[i].proficiency_level = v))
                }
              />
            </div>
          )}
        />
      </Section>

      <Section
        value="languages"
        title={c.languages}
        hidden={!data.language.style.is_visible}
      >
        {sectionHeader("language")}
        <SortableList
          items={data.language.languages}
          compact
          testId="languages-list"
          itemLabel={(x, i) =>
            untitled(x.name, format(c.languageN, { n: i + 1 }))
          }
          onAdd={() =>
            update((d) => void d.language.languages.push(emptyLanguage()))
          }
          onRemove={(i) =>
            update((d) => void d.language.languages.splice(i, 1))
          }
          onMove={(from, to) =>
            update((d) => move(d.language.languages, from, to))
          }
          addLabel={c.addLanguage}
          renderItem={(x, i) => (
            <div className="grid grid-cols-[3fr_2fr] gap-2">
              <TextField
                label={c.languageName}
                value={x.name}
                onChange={(v) =>
                  update((d) => void (d.language.languages[i].name = v))
                }
              />
              <TextField
                label={c.proficiency}
                value={x.proficiency}
                placeholder="Native"
                onChange={(v) =>
                  update((d) => void (d.language.languages[i].proficiency = v))
                }
              />
            </div>
          )}
        />
      </Section>

      <Section
        value="certificates"
        title={c.certificates}
        hidden={!data.certificate.style.is_visible}
      >
        {sectionHeader("certificate")}
        <SortableList
          items={data.certificate.certificates}
          testId="certificates-list"
          itemLabel={(x, i) =>
            untitled(x.name, format(c.certificateN, { n: i + 1 }))
          }
          onAdd={() =>
            update(
              (d) => void d.certificate.certificates.push(emptyCertificate())
            )
          }
          onRemove={(i) =>
            update((d) => void d.certificate.certificates.splice(i, 1))
          }
          onMove={(from, to) =>
            update((d) => move(d.certificate.certificates, from, to))
          }
          addLabel={c.addCertificate}
          renderItem={(x, i) => (
            <FieldGroup className="gap-4">
              <TextField
                label={c.certificateName}
                value={x.name}
                onChange={(v) =>
                  update((d) => void (d.certificate.certificates[i].name = v))
                }
              />
              <TextField
                label={c.issuer}
                value={x.issuer}
                onChange={(v) =>
                  update((d) => void (d.certificate.certificates[i].issuer = v))
                }
              />
              {dateFields(
                x.start_date,
                x.end_date,
                x.no_expire,
                { start: c.issueDate, end: c.expiryDate, ongoing: c.noExpiry },
                (field, value) =>
                  update((d) => {
                    const item = d.certificate.certificates[i]
                    if (field === "start") item.start_date = value as string
                    else if (field === "end") item.end_date = value as string
                    else item.no_expire = value as boolean
                  })
              )}
              <TextField
                label={c.url}
                type="url"
                value={x.url}
                onChange={(v) =>
                  update((d) => void (d.certificate.certificates[i].url = v))
                }
              />
              <TextAreaField
                label={c.descriptionLabel}
                description={c.descriptionHint}
                value={x.description}
                rows={3}
                onChange={(v) =>
                  update(
                    (d) => void (d.certificate.certificates[i].description = v)
                  )
                }
              />
            </FieldGroup>
          )}
        />
      </Section>
    </Accordion>
  )
}

function Section({
  value,
  title,
  hidden = false,
  children,
}: {
  value: string
  title: string
  hidden?: boolean
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <AccordionItem
      value={value}
      className="rounded-lg border bg-background px-4 last:border-b"
    >
      <AccordionTrigger className="text-base font-semibold hover:no-underline">
        <span className="flex items-center gap-2">
          {title}
          {hidden ? (
            <Badge variant="secondary">
              <EyeOffIcon data-icon="inline-start" />
              {t.content.hidden}
            </Badge>
          ) : null}
        </span>
      </AccordionTrigger>
      <AccordionContent>
        <FieldGroup className="pt-1 pb-2">{children}</FieldGroup>
      </AccordionContent>
    </AccordionItem>
  )
}

function SubHeading({ children }: { children: ReactNode }) {
  return <h3 className="-mb-2 text-sm font-semibold">{children}</h3>
}
