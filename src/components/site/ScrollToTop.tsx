import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Route changes should start at the top — SPAs forget this constantly. */
export function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname]);

  return null;
}
