import { ImageCompare } from "./ImageCompare";

export default function ImageCompareDemo() {
  return (
    <div className="w-full max-w-md">
      <ImageCompare
        beforeLabel="Original"
        afterLabel="Enhanced"
        before={
          <div className="size-full bg-[linear-gradient(135deg,#3f3f46,#18181b)] grayscale" />
        }
        after={
          <div className="size-full bg-[linear-gradient(135deg,var(--primary),var(--secondary))]" />
        }
      />
    </div>
  );
}
