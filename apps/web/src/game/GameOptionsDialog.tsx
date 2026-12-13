import { useEffect, useState } from "react";
import { getGameSoundVolume, setGameSoundVolume } from "./game-audio";

const VOLUME_KEY = "tennis-duel-sfx-volume";
const MOTION_KEY = "tennis-duel-reduce-motion";

function readStoredVolume() {
  const saved = window.localStorage.getItem(VOLUME_KEY);
  if (saved === null) return Math.round(getGameSoundVolume() * 100);
  const stored = Number(saved);
  return Number.isFinite(stored) && stored >= 0 && stored <= 100
    ? stored
    : Math.round(getGameSoundVolume() * 100);
}

function readReducedMotion() {
  return window.localStorage.getItem(MOTION_KEY) === "true";
}

export function GameOptionsDialog({ onClose }: { onClose: () => void }) {
  const [volume, setVolume] = useState(readStoredVolume);
  const [reducedMotion, setReducedMotion] = useState(readReducedMotion);

  useEffect(() => {
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [onClose]);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(reducedMotion);
    setGameSoundVolume(volume / 100);
  }, [reducedMotion, volume]);

  function updateVolume(nextVolume: number) {
    const clamped = Math.min(100, Math.max(0, nextVolume));
    setVolume(clamped);
    window.localStorage.setItem(VOLUME_KEY, String(clamped));
    setGameSoundVolume(clamped / 100);
  }

  function updateReducedMotion(enabled: boolean) {
    setReducedMotion(enabled);
    window.localStorage.setItem(MOTION_KEY, String(enabled));
    document.documentElement.dataset.reduceMotion = String(enabled);
  }

  return (
    <div className="game-options-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="game-options-dialog" role="dialog" aria-modal="true" aria-labelledby="game-options-title">
        <header className="game-options-heading">
          <div><p className="home-kicker">PREFERÊNCIAS</p><h2 id="game-options-title">Opções do jogo</h2></div>
          <button className="game-options-close" aria-label="Fechar opções" onClick={onClose} type="button">×</button>
        </header>
        <label className="game-option-volume">
          <span><strong>Efeitos sonoros</strong><output>{volume}%</output></span>
          <input aria-label="Volume dos efeitos sonoros" type="range" min="0" max="100" step="1" value={volume} onChange={(event) => updateVolume(Number(event.target.value))} />
          <small>Volume dos sons de rebatida, erro e quique.</small>
        </label>
        <label className="game-option-toggle">
          <span><strong>Reduzir animações</strong><small>Usa transições discretas entre as telas.</small></span>
          <input type="checkbox" checked={reducedMotion} onChange={(event) => updateReducedMotion(event.target.checked)} />
        </label>
        <div className="game-options-controls">
          <strong>Controles</strong>
          <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> mover</span>
          <span><kbd>Shift</kbd> correr <kbd>Espaço</kbd> saltar <kbd>F</kbd> mergulhar</span>
          <span>Segure e solte o clique para escolher a força do golpe.</span>
        </div>
        <button className="primary-cta game-options-done" onClick={onClose} type="button">Concluído</button>
      </section>
    </div>
  );
}
