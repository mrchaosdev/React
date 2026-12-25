import { useCallback } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { getSection } from "@/registry/sections";
import { FrameStage } from "@/components/site/sections/FrameStage";
import NotFoundPage from "./NotFoundPage";

/** One section on a bare page. This is what the preview iframes load. */
export default function SectionFramePage() {
  const { id = "" } = useParams();
  const [params] = useSearchParams();
  const section = getSection(id);

  const load = useCallback(
    () => (section ? section.loadDemo() : Promise.resolve(() => null)),
    [section],
  );

  if (!section) return <NotFoundPage />;
  return (
    <FrameStage
      load={load}
      centered={params.has("thumb")}
      filler={section.group === "navbar"}
    />
  );
}
