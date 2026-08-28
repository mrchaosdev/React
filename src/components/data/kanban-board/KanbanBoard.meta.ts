import type { ComponentMeta } from "@/types/component";

export const kanbanBoardMeta: ComponentMeta = {
  id: "kanban-board",
  name: "Kanban Board",
  description:
    "Trello-style board — drag to reorder within a column, or drag across columns and it hands the card off between them.",
  category: "data",
  tags: ["kanban", "drag", "drag-and-drop", "board", "trello", "reorder", "columns"],
  engine: "motion",
  difficulty: "hard",
  status: "stable",
  performance: "medium",
  mobile: "reduced",
  reducedMotion: true,
  dependencies: ["motion"],
  featured: true,
  usage: `  return (
    <KanbanBoard
      columns={[
        { id: "todo", title: "To do", cards: [{ id: "1", title: "Sketch the empty states" }] },
        { id: "doing", title: "In progress", cards: [] },
        { id: "done", title: "Done", cards: [] },
      ]}
    />
  );`,
  props: [
    { name: "columns", type: "KanbanColumnData[]", description: "Initial board state — { id, title, cards }[]." },
    { name: "onChange", type: "(columns: KanbanColumnData[]) => void", description: "Fires after any reorder or cross-column move." },
  ],
  notes: [
    "Within-column reordering is Motion's own Reorder.Group/Item — no custom sort math.",
    "Cross-column drag is hand-rolled: on drop, the pointer's page position is hit-tested against each column's live getBoundingClientRect(), and the card moves between two plain arrays in state.",
    "Every card carries layoutId={card.id}, so when it unmounts from one column's Reorder.Group and mounts in another in the same commit, Motion's layout projection animates the hand-off instead of it just popping into place.",
    "Board state is internal (seeded from the columns prop) — pass onChange to persist it, there is no controlled mode.",
  ],
  a11y: [
    "Pointer-driven drag only for now — no keyboard reordering path yet.",
  ],
};
