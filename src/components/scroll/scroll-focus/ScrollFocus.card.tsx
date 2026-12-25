import { AutoScroll } from "@/components/site/gallery/AutoScroll";
import Demo from "./ScrollFocus.demo";

/** The demo itself, cut to the thumbnail's height and scrolled for you. */
export default function ScrollFocusCard() {
  return (
    <AutoScroll>
      <div className="w-full [&>*]:!h-[300px] [&>*]:!rounded-none [&>*]:!border-0">
        <Demo />
      </div>
    </AutoScroll>
  );
}
