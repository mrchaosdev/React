import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { SiteLayout } from "@/components/site/SiteLayout";
import { DocsLayout } from "@/components/site/DocsLayout";
import { RouteFallback } from "@/components/site/RouteFallback";
import { playgrounds } from "@/registry/playground";

const HomePage = lazy(() => import("@/pages/HomePage"));
const ComponentsPage = lazy(() => import("@/pages/ComponentsPage"));
const ComponentDetailPage = lazy(() => import("@/pages/ComponentDetailPage"));
const SectionsPage = lazy(() => import("@/pages/SectionsPage"));
const SectionDetailPage = lazy(() => import("@/pages/SectionDetailPage"));
const SectionFramePage = lazy(() => import("@/pages/SectionFramePage"));
const TemplatesPage = lazy(() => import("@/pages/TemplatesPage"));
const TemplateDetailPage = lazy(() => import("@/pages/TemplateDetailPage"));
const PlaygroundPage = lazy(() => import("@/pages/PlaygroundPage"));
const SavedPage = lazy(() => import("@/pages/SavedPage"));
const LabPage = lazy(() => import("@/pages/LabPage"));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage"));

const firstPlaygroundId = playgrounds[0]?.id ?? "";

/**
 * Every page is code-split; only the shell is in the initial bundle.
 *
 * /components, /sections and /playground nest under DocsLayout, so the
 * sidebar mounts once and keeps its scroll and filter state while you move
 * between entries.
 */
export function AppRoutes() {
  return (
    <Routes>
      {/* templates render standalone, without the site chrome */}
      <Route
        path="/templates/:id"
        element={
          <Suspense fallback={<RouteFallback />}>
            <TemplateDetailPage />
          </Suspense>
        }
      />

      {/* loaded by the section preview iframes, so no chrome and no spinner */}
      <Route
        path="/frame/sections/:id"
        element={
          <Suspense fallback={null}>
            <SectionFramePage />
          </Suspense>
        }
      />

      <Route element={<SiteLayout />}>
        <Route index element={<HomePage />} />

        <Route element={<DocsLayout kind="components" />}>
          <Route path="components" element={<ComponentsPage />} />
          <Route path="components/:id" element={<ComponentDetailPage />} />
        </Route>

        <Route element={<DocsLayout kind="sections" />}>
          <Route path="sections" element={<SectionsPage />} />
          <Route path="sections/:id" element={<SectionDetailPage />} />
        </Route>

        <Route element={<DocsLayout kind="playground" />}>
          <Route
            path="playground"
            element={<Navigate to={`/playground/${firstPlaygroundId}`} replace />}
          />
          <Route path="playground/:id" element={<PlaygroundPage />} />
        </Route>

        <Route path="templates" element={<TemplatesPage />} />
        <Route path="saved" element={<SavedPage />} />
        <Route path="lab" element={<LabPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
