import { KanbanBoard } from "./KanbanBoard";

export default function KanbanBoardDemo() {
  return (
    <KanbanBoard
      className="max-w-full"
      columns={[
        {
          id: "todo",
          title: "To do",
          cards: [
            { id: "1", title: "Sketch the empty states", tag: "design" },
            { id: "2", title: "Wire up the auth callback", tag: "backend" },
            { id: "3", title: "Write the changelog", tag: "docs" },
          ],
        },
        {
          id: "doing",
          title: "In progress",
          cards: [
            { id: "4", title: "Rebuild the pricing table", tag: "frontend" },
            { id: "5", title: "Fix the flaky upload test", tag: "qa" },
          ],
        },
        {
          id: "done",
          title: "Done",
          cards: [{ id: "6", title: "Ship the dark mode toggle", tag: "frontend" }],
        },
      ]}
    />
  );
}
