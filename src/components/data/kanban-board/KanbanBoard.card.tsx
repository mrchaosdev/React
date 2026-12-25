import { KanbanBoard } from "./KanbanBoard";

export default function KanbanBoardCard() {
  return (
    <div className="w-[480px] px-3">
      <KanbanBoard
        className="max-w-full"
        columns={[
          {
            id: "todo",
            title: "To do",
            cards: [
              { id: "1", title: "Sketch empty states", tag: "design" },
              { id: "2", title: "Wire up auth", tag: "backend" },
            ],
          },
          {
            id: "done",
            title: "Done",
            cards: [{ id: "3", title: "Ship dark mode", tag: "frontend" }],
          },
        ]}
      />
    </div>
  );
}
