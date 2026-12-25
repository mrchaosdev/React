import { useRef, useState } from "react";
import { LayoutGroup, Reorder, type PanInfo } from "motion/react";
import { cn } from "@/lib/cn";

export type KanbanCard = {
  id: string;
  title: string;
  tag?: string;
};

export type KanbanColumnData = {
  id: string;
  title: string;
  cards: KanbanCard[];
};

export type KanbanBoardProps = {
  className?: string;
  columns: KanbanColumnData[];
  onChange?: (columns: KanbanColumnData[]) => void;
};

function moveCard(
  columns: KanbanColumnData[],
  cardId: string,
  fromColumnId: string,
  toColumnId: string,
): KanbanColumnData[] {
  const card = columns
    .find((column) => column.id === fromColumnId)
    ?.cards.find((c) => c.id === cardId);
  if (!card) return columns;

  return columns.map((column) => {
    if (column.id === fromColumnId) {
      return { ...column, cards: column.cards.filter((c) => c.id !== cardId) };
    }
    if (column.id === toColumnId) {
      return { ...column, cards: [...column.cards, card] };
    }
    return column;
  });
}

/**
 * A Trello-style board. Dragging within a column reorders it via Motion's
 * own `Reorder`; dragging across columns is hand-rolled — on drop, the
 * pointer's page position is hit-tested against each column's live
 * `getBoundingClientRect()`, and the card moves between two plain React
 * arrays. `layoutId={card.id}` is what makes that hand-off look seamless:
 * the card unmounts from one `Reorder.Group` and mounts in another in the
 * same commit, and the shared layoutId is what lets Motion's layout
 * projection bridge the two instead of it just popping into place.
 */
export function KanbanBoard({ className, columns: initialColumns, onChange }: KanbanBoardProps) {
  const [columns, setColumns] = useState(initialColumns);
  const [dragOverColumnId, setDragOverColumnId] = useState<string | null>(null);
  const columnRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const columnAt = (pageX: number, pageY: number) => {
    const x = pageX - window.scrollX;
    const y = pageY - window.scrollY;
    for (const column of columns) {
      const el = columnRefs.current[column.id];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom) {
        return column.id;
      }
    }
    return null;
  };

  const handleDragEnd = (cardId: string, fromColumnId: string, info: PanInfo) => {
    const targetId = columnAt(info.point.x, info.point.y);
    setDragOverColumnId(null);
    if (targetId && targetId !== fromColumnId) {
      setColumns((prev) => {
        const next = moveCard(prev, cardId, fromColumnId, targetId);
        onChange?.(next);
        return next;
      });
    }
  };

  return (
    <LayoutGroup>
      <div className={cn("flex w-full gap-4 overflow-x-auto pb-2", className)}>
        {columns.map((column) => (
          <div
            key={column.id}
            ref={(el) => {
              columnRefs.current[column.id] = el;
            }}
            className={cn(
              "flex min-w-60 flex-1 flex-col rounded-[var(--radius-lg)] border bg-[var(--surface)] p-3 transition-colors",
              dragOverColumnId === column.id
                ? "border-[var(--primary)]"
                : "border-[var(--border)]",
            )}
          >
            <div className="mb-2 flex items-center justify-between px-1">
              <span className="text-xs font-semibold text-[var(--foreground)]">
                {column.title}
              </span>
              <span className="font-mono text-[10px] text-[var(--muted)]">
                {column.cards.length}
              </span>
            </div>

            <Reorder.Group
              axis="y"
              values={column.cards}
              onReorder={(cards) =>
                setColumns((prev) => {
                  const next = prev.map((c) => (c.id === column.id ? { ...c, cards } : c));
                  onChange?.(next);
                  return next;
                })
              }
              className="flex min-h-12 flex-col gap-2"
            >
              {column.cards.map((card) => (
                <Reorder.Item
                  key={card.id}
                  value={card}
                  layoutId={card.id}
                  onDrag={(_, info) => setDragOverColumnId(columnAt(info.point.x, info.point.y))}
                  onDragEnd={(_, info) => handleDragEnd(card.id, column.id, info)}
                  whileDrag={{ scale: 1.03, zIndex: 10, boxShadow: "var(--shadow-lg)" }}
                  className="cursor-grab rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface-2)] p-2.5 active:cursor-grabbing"
                >
                  <p className="text-xs text-[var(--foreground)]">{card.title}</p>
                  {card.tag ? (
                    <span className="mt-1.5 inline-block rounded-full bg-[var(--surface-3)] px-1.5 py-0.5 font-mono text-[9px] tracking-wide text-[var(--muted)] uppercase">
                      {card.tag}
                    </span>
                  ) : null}
                </Reorder.Item>
              ))}
            </Reorder.Group>
          </div>
        ))}
      </div>
    </LayoutGroup>
  );
}
