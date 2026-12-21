import { useEffect, useRef } from "react";

/** Drive scenery through CSS so pointer events never re-render the form. */
export function useParallax(paused: boolean) {
  const scene = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = scene.current!;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    function center() {
      element.style.removeProperty("--view-x");
      element.style.removeProperty("--view-y");
    }
    function point(event: PointerEvent) {
      if (event.pointerType === "touch" || event.isPrimary === false) return;
      element.style.setProperty("--view-x", String(2 * event.clientX / window.innerWidth - 1));
      element.style.setProperty("--view-y", String(2 * event.clientY / window.innerHeight - 1));
    }
    function sync() {
      const still = document.documentElement.dataset.reduceMotion === "true" || reduced.matches;
      const active = !paused && !still && !document.hidden;
      element.toggleAttribute("data-paused", !active);
      if (active) window.addEventListener("pointermove", point);
      else {
        window.removeEventListener("pointermove", point);
        center();
      }
    }
    sync();
    reduced.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    document.documentElement.addEventListener("pointerleave", center);
    window.addEventListener("blur", center);
    return () => {
      reduced.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      document.documentElement.removeEventListener("pointerleave", center);
      window.removeEventListener("blur", center);
      window.removeEventListener("pointermove", point);
    };
  }, [paused]);

  return scene;
}
