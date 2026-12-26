import { Suspense, lazy, useEffect, useMemo } from "react";
import { useParams } from "react-router-dom";
import { getTemplate } from "@/registry/templates";
import { RouteFallback } from "@/components/site/RouteFallback";
import { rememberOpened } from "@/lib/stored-list";
import NotFoundPage from "./NotFoundPage";

/** Templates render standalone — no site header, no site footer. */
export default function TemplateDetailPage() {
  const { id = "" } = useParams();
  const template = getTemplate(id);

  useEffect(() => {
    if (template) rememberOpened(`templates/${template.id}`);
  }, [template]);

  const Template = useMemo(
    () => (template ? lazy(template.load) : null),
    [template],
  );

  if (!template || !Template) return <NotFoundPage />;

  return (
    <Suspense fallback={<RouteFallback label={`loading ${template.name}`} />}>
      <Template />
    </Suspense>
  );
}
