import type { ReactNode } from "react"
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core"
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable"
import { CSS } from "@dnd-kit/utilities"
import {
  ArrowDownIcon,
  ArrowUpIcon,
  GripVerticalIcon,
  PlusIcon,
  Trash2Icon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { useI18n } from "@/i18n"
import { cn } from "@/lib/utils"

interface Props<T> {
  items: T[]
  /** Short label for the item header, e.g. the position or skill name. */
  itemLabel: (item: T, index: number) => string
  renderItem: (item: T, index: number) => ReactNode
  onMove: (from: number, to: number) => void
  onRemove: (index: number) => void
  onAdd: () => void
  addLabel: string
  /** Compact rows (skills, languages, links) put fields beside the handle. */
  compact?: boolean
  testId?: string
}

export function SortableList<T>({
  items,
  itemLabel,
  renderItem,
  onMove,
  onRemove,
  onAdd,
  addLabel,
  compact = false,
  testId,
}: Props<T>) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )
  // Items have no ids of their own; positions are stable enough for a list
  // the user reorders one move at a time.
  const ids = items.map((_, i) => String(i))

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    onMove(Number(active.id), Number(over.id))
  }

  return (
    <div className="flex flex-col gap-3" data-testid={testId}>
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={ids} strategy={verticalListSortingStrategy}>
          <ol className="flex flex-col gap-3">
            {items.map((item, i) => (
              <SortableRow
                key={i}
                id={String(i)}
                index={i}
                count={items.length}
                label={itemLabel(item, i)}
                compact={compact}
                onMove={onMove}
                onRemove={onRemove}
              >
                {renderItem(item, i)}
              </SortableRow>
            ))}
          </ol>
        </SortableContext>
      </DndContext>
      <Button
        type="button"
        variant="outline"
        onClick={onAdd}
        className="self-start"
      >
        <PlusIcon data-icon="inline-start" />
        {addLabel}
      </Button>
    </div>
  )
}

function SortableRow({
  id,
  index,
  count,
  label,
  compact,
  onMove,
  onRemove,
  children,
}: {
  id: string
  index: number
  count: number
  label: string
  compact: boolean
  onMove: (from: number, to: number) => void
  onRemove: (index: number) => void
  children: ReactNode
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

  const handle = (
    <button
      type="button"
      ref={setActivatorNodeRef}
      {...attributes}
      {...listeners}
      aria-label={`${t.common.dragToReorder}: ${label}`}
      className="flex size-8 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 active:cursor-grabbing"
    >
      <GripVerticalIcon className="size-4" />
    </button>
  )

  const actions = (
    <div className="flex shrink-0 items-center">
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
        aria-label={`${t.common.moveUp}: ${label}`}
      >
        <ArrowUpIcon />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={index === count - 1}
        onClick={() => onMove(index, index + 1)}
        aria-label={`${t.common.moveDown}: ${label}`}
      >
        <ArrowDownIcon />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={() => onRemove(index)}
        aria-label={`${t.common.remove}: ${label}`}
      >
        <Trash2Icon />
      </Button>
    </div>
  )

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        "rounded-lg border bg-background",
        isDragging && "relative z-10 shadow-lg ring-2 ring-ring/40",
        compact ? "flex items-start gap-1 p-2" : "flex flex-col"
      )}
    >
      {compact ? (
        <>
          <div className="pt-[1.375rem]">{handle}</div>
          <div className="min-w-0 flex-1">{children}</div>
          <div className="pt-[1.375rem]">{actions}</div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-1 border-b px-2 py-1.5">
            {handle}
            <span className="min-w-0 flex-1 truncate text-sm font-medium">
              {label}
            </span>
            {actions}
          </div>
          <div className="p-3">{children}</div>
        </>
      )}
    </li>
  )
}
