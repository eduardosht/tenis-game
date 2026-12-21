import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";

// Local diagnostics only. Sample the previous completed frame once per second.
export function RenderStats({ room }: { room?: ColyseusRoom }) {
  const output = useRef<HTMLOutputElement | null>(null);
  const lastPatch = useRef(0);
  const sample = useRef({ seconds: 0, frames: 0, worstFrame: 0, worstGap: 0 });
  useEffect(() => {
    if (!room) return;
    lastPatch.current = performance.now();
    const onPatch = () => {
      const now = performance.now();
      sample.current.worstGap = Math.max(sample.current.worstGap, now - lastPatch.current);
      lastPatch.current = now;
    };
    room.onStateChange(onPatch);
    return () => room.onStateChange.remove(onPatch);
  }, [room]);
  useEffect(() => {
    const element = document.createElement("output");
    element.style.cssText = "position:fixed;bottom:6px;left:6px;color:white;background:#102620;padding:3px;font:12px monospace;pointer-events:none;z-index:99";
    document.body.append(element);
    output.current = element;
    return () => { element.remove(); output.current = null; };
  }, []);
  useFrame(({ gl }, delta) => {
    const current = sample.current;
    current.worstFrame = Math.max(current.worstFrame, delta * 1000);
    current.seconds += delta;
    current.frames++;
    if (current.seconds < 1 || !output.current) return;
    const { calls, triangles } = gl.info.render;
    output.current.textContent = [Math.round(current.frames / current.seconds) + " fps", calls + " calls", triangles + " triangles"].join(" / ");
    if (room) output.current.textContent +=
      ` / quadro máx. ${Math.round(current.worstFrame)} ms / intervalo entre estados máx. ${Math.round(Math.max(current.worstGap, performance.now() - lastPatch.current))} ms`;
    current.seconds = current.frames = current.worstFrame = current.worstGap = 0;
  });
  return null;
}

export const showStats = import.meta.env.DEV && new URLSearchParams(location.search).has("stats");
