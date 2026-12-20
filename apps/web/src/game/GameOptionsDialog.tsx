import { useEffect, useState } from "react";
import { DEFAULT_MUSIC_VOLUME, setMusicVolume, setAmbienceVolume, setMuted, setCrowdVolume, getGameSoundVolume, setGameSoundVolume } from "./game-audio";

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

const AMBIENCE_KEY = "tennis-duel-ambience-volume";
const MUSIC_KEY = "tennis-duel-music-volume";
const CROWD_KEY = "tennis-duel-crowd-volume";
const MUTE_KEY = "tennis-duel-muted";

function readChannel(key: string, fallback: number) {
  const value = Number(localStorage.getItem(key) ?? fallback);
  return value >= 0 && value <= 100 ? value : fallback;
}

export function restoreAudioPreferences() {
  setGameSoundVolume(readStoredVolume() / 100);
  setCrowdVolume(readChannel(CROWD_KEY, 68) / 100);
  setAmbienceVolume(readChannel(AMBIENCE_KEY, 35) / 100);
  setMusicVolume(readChannel(MUSIC_KEY, DEFAULT_MUSIC_VOLUME * 100) / 100);
  setMuted(localStorage.getItem(MUTE_KEY) === "true");
}

function readReducedMotion() {
  return window.localStorage.getItem(MOTION_KEY) === "true";
}

export function GameOptionsDialog({ onClose }: { onClose: () => void }) {
  const [crowd, updateCrowd] = useState(() => readChannel(CROWD_KEY, 68));
  const [ambience, updateAmbience] = useState(() => readChannel(AMBIENCE_KEY, 35));
  const [music, updateMusic] = useState(() => readChannel(MUSIC_KEY, DEFAULT_MUSIC_VOLUME * 100));
  const [silent, updateSilent] = useState(() => localStorage.getItem(MUTE_KEY) === "true");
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
          <small>Botões, golpes, bola, passos, poderes e apito.</small>
        </label>
        <label className="game-option-volume">
          <span><strong>Torcida</strong><output>{crowd}%</output></span>
          <input aria-label="Volume da torcida" type="range" value={crowd} onChange={({ target }) => {
            updateCrowd(target.valueAsNumber);
            setCrowdVolume(target.valueAsNumber / 100);
            localStorage.setItem(CROWD_KEY, target.value);
          }} />
        </label>
        <label className="game-option-volume">
          <span><strong>Ambiente da arena</strong><output>{ambience}%</output></span>
          <input aria-label="Volume do ambiente" type="range" value={ambience} onChange={({ target }) => {
            updateAmbience(target.valueAsNumber);
            setAmbienceVolume(target.valueAsNumber / 100);
            localStorage.setItem(AMBIENCE_KEY, target.value);
          }} />
        </label>
        <label className="game-option-volume">
          <span><strong>Música do menu e lobby</strong><output>{music}%</output></span>
          <input aria-label="Volume da música" type="range" value={music} onChange={({ target }) => {
            updateMusic(target.valueAsNumber);
            setMusicVolume(target.valueAsNumber / 100);
            localStorage.setItem(MUSIC_KEY, target.value);
          }} />
        </label>
        <label className="game-option-toggle">
          <strong>Silenciar tudo</strong>
          <input type="checkbox" checked={silent} onChange={({ target }) => {
            updateSilent(target.checked);
            setMuted(target.checked);
            localStorage.setItem(MUTE_KEY, String(target.checked));
          }} />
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
