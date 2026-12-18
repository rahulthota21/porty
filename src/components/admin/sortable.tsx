import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  rectSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import type { CSSProperties, HTMLAttributes, ReactNode } from "react";

import { cn } from "@/lib/utils";

export type HandleProps = HTMLAttributes<HTMLButtonElement> & {
  ref: (el: HTMLElement | null) => void;
};

export function DragHandle({ handle, disabled }: { handle: HandleProps; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-label="Drag to reorder"
      disabled={disabled}
      className="flex size-9 shrink-0 cursor-grab touch-none items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30"
      {...handle}
    >
      <GripVertical className="size-4" />
    </button>
  );
}

function Item({
  id,
  disabled,
  className,
  style,
  children,
}: {
  id: string;
  disabled: boolean;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  children: (handle: HandleProps) => ReactNode;
}) {
  const s = useSortable({ id, disabled });
  return (
    <div
      ref={s.setNodeRef}
      style={{ ...style, transform: CSS.Translate.toString(s.transform), transition: s.transition }}
      className={cn(className, s.isDragging && "relative z-10 opacity-80")}
    >
      {children({ ref: s.setActivatorNodeRef, ...s.attributes, ...s.listeners })}
    </div>
  );
}

/** A list or grid whose items can be dragged by their handle (mouse, touch or keyboard). */
export function SortableList<T extends { id: string }>({
  items,
  onMove,
  disabled = false,
  grid = false,
  className,
  itemClassName,
  itemStyle,
  children,
}: {
  items: T[];
  onMove: (from: number, to: number) => void;
  disabled?: boolean;
  grid?: boolean;
  className?: string;
  itemClassName?: (item: T) => string;
  itemStyle?: (item: T) => CSSProperties;
  children: (item: T, handle: HandleProps) => ReactNode;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const onDragEnd = (e: DragEndEvent) => {
    if (!e.over || e.active.id === e.over.id) return;
    const from = items.findIndex((i) => i.id === e.active.id);
    const to = items.findIndex((i) => i.id === e.over?.id);
    if (from >= 0 && to >= 0) onMove(from, to);
  };
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext
        items={items.map((i) => i.id)}
        strategy={grid ? rectSortingStrategy : verticalListSortingStrategy}
      >
        <div className={className}>
          {items.map((item) => (
            <Item
              key={item.id}
              id={item.id}
              disabled={disabled}
              className={itemClassName?.(item)}
              style={itemStyle?.(item)}
            >
              {(handle) => children(item, handle)}
            </Item>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
