import { TagInput } from "./TagInput";

export default function TagInputDemo() {
  return <TagInput label="What goes on the pizza?" defaultValue={["Olives", "Basil"]} suggestions={["Mushrooms", "Chilli", "Capers", "Olives"]} />;
}
