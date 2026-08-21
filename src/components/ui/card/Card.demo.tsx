import { Card, CardDescription, CardTitle } from "./Card";

export default function CardDemo() {
  return (
    <div className="grid w-full max-w-2xl gap-4 sm:grid-cols-3">
      <Card>
        <CardTitle>Basic</CardTitle>
        <CardDescription className="mt-2">Surface plus border.</CardDescription>
      </Card>
      <Card interactive>
        <CardTitle>Interactive</CardTitle>
        <CardDescription className="mt-2">Lifts on hover.</CardDescription>
      </Card>
      <Card glass>
        <CardTitle>Glass</CardTitle>
        <CardDescription className="mt-2">Blurred surface.</CardDescription>
      </Card>
    </div>
  );
}
