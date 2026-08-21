import { Skeleton } from "./Skeleton";

export default function SkeletonDemo() {
  return (
    <div className="w-full max-w-sm rounded-[var(--radius-md)] border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="flex items-center gap-3">
        <Skeleton rounded="full" className="size-10" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-1/3" variant="pulse" />
        </div>
      </div>
      <Skeleton rounded="md" className="mt-5 h-28 w-full" />
      <div className="mt-4 space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}
