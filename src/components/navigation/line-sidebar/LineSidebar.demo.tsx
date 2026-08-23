import { LineSidebar } from "./LineSidebar";

export default function LineSidebarDemo() {
  return (
    <div className="flex w-full justify-center py-4">
      <LineSidebar
        items={["Overview", "Components", "Animations", "Backgrounds", "Showcase", "Playground"]}
        accentColor="var(--primary)"
      />
    </div>
  );
}
