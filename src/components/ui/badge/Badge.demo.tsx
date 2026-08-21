import { Badge } from "./Badge";

export default function BadgeDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2">
      <Badge>Default</Badge>
      <Badge variant="primary">Primary</Badge>
      <Badge variant="success" dot pulse>
        Live
      </Badge>
      <Badge variant="warning" dot>
        Experimental
      </Badge>
      <Badge variant="outline">v0.1</Badge>
    </div>
  );
}
