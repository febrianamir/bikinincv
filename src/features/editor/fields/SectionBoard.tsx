import {
  closestCorners,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
} from "@dnd-kit/core"
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  ArrowDownIcon,
  ArrowLeftRightIcon,
  ArrowUpIcon,
  GripVerticalIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import type { Column, SectionId } from "@/features/resume/types"
import { useI18n } from "@/i18n"
import { cn } from "@/lib/utils"

const containerId = (index: number) => `col-${index}`

/**
 * Board of CV sections arranged in the layout's columns. Sections can be
 * dragged within and between columns, or moved with the buttons on each row.
 */
export function SectionBoard({
  columns,
  onChange,
}: {
  columns: Column[]
  onChange: (columns: Column[]) => void
}) {
  const { t, format } = useI18n()
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  const findColumn = (id: string): number => {
    if (id.startsWith("col-")) return Number(id.slice(4))
    return columns.findIndex((c) => c.items.some((item) => item.id === id))
  }

  const moveBetween = (
    id: SectionId,
    from: number,
    to: number,
    toIndex: number
  ) => {
    const next = structuredClone(columns)
    const [moved] = next[from].items.splice(
      next[from].items.findIndex((i) => i.id === id),
      1
    )
    next[to].items.splice(toIndex, 0, moved)
    onChange(next)
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over) return
    const from = findColumn(String(active.id))
    const to = findColumn(String(over.id))
    if (from < 0 || to < 0 || from === to) return
    const overIndex = columns[to].items.findIndex((i) => i.id === over.id)
    moveBetween(
      active.id as SectionId,
      from,
      to,
      overIndex < 0 ? columns[to].items.length : overIndex
    )
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    if (!over) return
    const col = findColumn(String(active.id))
    if (col < 0 || col !== findColumn(String(over.id))) return
    const items = columns[col].items
    const from = items.findIndex((i) => i.id === active.id)
    const to = items.findIndex((i) => i.id === over.id)
    if (from < 0 || to < 0 || from === to) return
    const next = structuredClone(columns)
    next[col].items = arrayMove(items, from, to)
    onChange(next)
  }

  function moveWithin(col: number, from: number, to: number) {
    const next = structuredClone(columns)
    next[col].items = arrayMove(next[col].items, from, to)
    onChange(next)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      {/* Columns sit side by side only when the panel is wide enough to show
          full section names; narrow panels stack them. */}
      <div className="@container" data-testid="section-board">
        <div
          className={cn(
            "grid gap-3",
            columns.length > 1 && "@min-[24rem]:grid-cols-2"
          )}
        >
          {columns.map((column, colIdx) => (
            <ColumnDrop
              key={column.id}
              id={containerId(colIdx)}
              label={format(t.design.columnN, { n: colIdx + 1 })}
              showLabel={columns.length > 1}
              emptyLabel={t.design.emptyColumn}
              isEmpty={column.items.length === 0}
            >
              <SortableContext
                items={column.items.map((i) => i.id)}
                strategy={verticalListSortingStrategy}
              >
                {column.items.map((item, idx) => {
                  const name = t.sectionNames[item.id]
                  const other = colIdx === 0 ? 1 : 0
                  return (
                    <SectionChip key={item.id} id={item.id} name={name}>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        disabled={idx === 0}
                        onClick={() => moveWithin(colIdx, idx, idx - 1)}
                        aria-label={`${t.common.moveUp}: ${name}`}
                      >
                        <ArrowUpIcon />
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-xs"
                        disabled={idx === column.items.length - 1}
                        onClick={() => moveWithin(colIdx, idx, idx + 1)}
                        aria-label={`${t.common.moveDown}: ${name}`}
                      >
                        <ArrowDownIcon />
                      </Button>
                      {columns.length > 1 ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          onClick={() =>
                            moveBetween(
                              item.id,
                              colIdx,
                              other,
                              columns[other].items.length
                            )
                          }
                          aria-label={`${format(t.design.moveToColumn, { n: other + 1 })}: ${name}`}
                        >
                          <ArrowLeftRightIcon />
                        </Button>
                      ) : null}
                    </SectionChip>
                  )
                })}
              </SortableContext>
            </ColumnDrop>
          ))}
        </div>
      </div>
    </DndContext>
  )
}

function ColumnDrop({
  id,
  label,
  showLabel,
  emptyLabel,
  isEmpty,
  children,
}: {
  id: string
  label: string
  showLabel: boolean
  emptyLabel: string
  isEmpty: boolean
  children: React.ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id })
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      {showLabel ? (
        <span className="text-xs font-medium text-muted-foreground">
          {label}
        </span>
      ) : null}
      <ul
        ref={setNodeRef}
        aria-label={label}
        className={cn(
          "flex min-h-24 flex-col gap-1.5 rounded-lg bg-desk p-1.5 transition-colors",
          isOver && "bg-primary/15"
        )}
      >
        {children}
        {isEmpty ? (
          <li className="flex flex-1 items-center justify-center p-2 text-center text-xs text-muted-foreground">
            {emptyLabel}
          </li>
        ) : null}
      </ul>
    </div>
  )
}

function SectionChip({
  id,
  name,
  children,
}: {
  id: string
  name: string
  children: React.ReactNode
}) {
  const { t } = useI18n()
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id })
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      data-section={id}
      className={cn(
        "flex items-center gap-0.5 rounded-md bg-background py-1 pr-1 pl-0.5 shadow-xs ring-1 ring-border",
        isDragging && "relative z-10 shadow-md ring-2 ring-ring/50"
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`${t.common.dragToReorder}: ${name}`}
        className="flex size-6 shrink-0 cursor-grab touch-none items-center justify-center rounded text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <GripVerticalIcon className="size-3.5" />
      </button>
      <span className="min-w-0 flex-1 truncate text-sm">{name}</span>
      <span className="flex shrink-0">{children}</span>
    </li>
  )
}
