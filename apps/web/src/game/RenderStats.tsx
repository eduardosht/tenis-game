import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";

// Local diagnostics only. Sample the previous completed frame once per second.
export function RenderStats() {
  const output = useRef<HTMLOutputElement | null>(null);
  const sample = useRef({ seconds: 0, frames: 0 });
  useEffect(() => {
    const element = document.createElement("output");
    element.style.cssText = "position:fixed;top:2px;left:36%;color:white;background:#102620;padding:3px;font:12px monospace;pointer-events:none;z-index:99";
    document.body.append(element);
    output.current = element;
    return () => { element.remove(); output.current = null; };
  }, []);
  useFrame(({ gl }, delta) => {
    const current = sample.current;
    current.seconds += delta;
    current.frames++;
    if (current.seconds < 1 || !output.current) return;
    const { calls, triangles } = gl.info.render;
    output.current.textContent = [Math.round(current.frames / current.seconds) + " fps", calls + " calls", triangles + " triangles"].join(" / ");
    current.seconds = current.frames = 0;
  });
  return null;
}

export const showStats = import.meta.env.DEV && new URLSearchParams(location.search).has("stats");
