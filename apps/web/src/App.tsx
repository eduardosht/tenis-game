import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useTrainingStore } from "./game/training-store";
import { enterMenuMusic, playButtonSound, unlockGameAudio } from "./game/game-audio";
import { GameOptionsDialog, restoreAudioPreferences } from "./game/GameOptionsDialog";
import { GameIntro } from "./GameIntro";
import "./App.css";
import { MenuScene } from "./MenuScene";

const TrainingScene = lazy(() => import("./game/TrainingScene").then((module) => ({ default: module.TrainingScene })));
const LobbyScreen = lazy(() => import("./multiplayer/LobbyScreen").then((module) => ({ default: module.LobbyScreen })));

export function App() {
  const [screen, setScreen] = useState<"home" | "training" | "multiplayer">(() =>
    new URLSearchParams(window.location.search).has("roomId") ? "multiplayer" : "home",
  );
  const resetTraining = useTrainingStore((state) => state.reset);
  const [isLeavingHome, setIsLeavingHome] = useState(false);
  const [isReturningHome, setIsReturningHome] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(() => screen === "home" && !shouldReduceGameMotion());
  const menuArt = useRef<HTMLImageElement>(null);

  useLayoutEffect(restoreAudioPreferences, []);
  useEffect(() => {
    function soundOnClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      const button = event.target.closest("button, [role='button'], [data-ui-sound], input[type='radio']");
      if (!button || button.matches(":disabled, [aria-disabled='true']")) return;
      playButtonSound(button.getAttribute("data-ui-sound") === "back");
    }
    document.addEventListener("click", soundOnClick, true);
    return () => document.removeEventListener("click", soundOnClick, true);
  }, []);
  useEffect(() => {
    if (screen === "home" && !showIntro) return enterMenuMusic();
  }, [screen, showIntro]);

  useEffect(() => {
    document.documentElement.dataset.reduceMotion = String(window.localStorage.getItem("tennis-duel-reduce-motion") === "true");
    if (showIntro) return;
    const frame = window.requestAnimationFrame(() => {
      document.querySelector<HTMLElement>(".home-page, .training-screen, .lobby-page")?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [screen, showIntro]);

  function openScreen(next: "training" | "multiplayer") {
    if (isLeavingHome) return;
    if (next === "training") unlockGameAudio();
    setIsLeavingHome(true);
    window.setTimeout(() => {
      setScreen(next);
      setIsLeavingHome(false);
    }, shouldReduceGameMotion() ? 0 : 190);
  }

  function returnHome(resetTrainingState = false) {
    if (isReturningHome) return;
    setIsReturningHome(true);
    const reducedMotion = shouldReduceGameMotion();
    window.setTimeout(() => {
      if (resetTrainingState) resetTraining();
      setScreen("home");
      setIsReturningHome(false);
    }, reducedMotion ? 0 : 190);
  }

  if (screen === "training") {
    return <Suspense fallback={<main className="screen-loading" role="status">Preparando o treino.</main>}>
      <TrainingScene isLeaving={isReturningHome} onExit={() => returnHome(true)} />
    </Suspense>;
  }
  if (screen === "multiplayer") {
    return <Suspense fallback={<main className="screen-loading" role="status">Conectando a sala.</main>}>
      <LobbyScreen isLeaving={isReturningHome} onExit={returnHome} />
    </Suspense>;
  }

  return <>
  {showIntro && <GameIntro menuArt={menuArt} onFinish={() => setShowIntro(false)} />}
  <main className={`home-page${isLeavingHome ? " is-leaving" : ""}`} tabIndex={-1} inert={showIntro}>
    <MenuScene menuArt={menuArt} paused={showIntro || optionsOpen || isLeavingHome} />
    <div className="home-topbar">
      <a className="brand-mark" href="#inicio" aria-label="Tennis Duel, inicio">
        <span className="brand-ball" /><span>TENNIS DUEL</span>
      </a>
      <div className="home-topbar-actions">
        <span className="build-status"><i /> Arena online</span>
        <button className="home-options-button" aria-label="Opções do jogo" onClick={() => setOptionsOpen(true)} type="button">
          <span aria-hidden="true">⚙</span>
        </button>
      </div>
    </div>

    <section className="home-hero" id="inicio">
      <div className="hero-copy">
        <p className="home-kicker">ARENA PRINCIPAL <span>&#8226;</span> SAIBRO</p>
        <h1>TENNIS<br /><em>DUEL</em></h1>
        <p className="hero-description">O pr&#243;ximo ponto &#233; seu. Aque&#231;a o bra&#231;o e chame algu&#233;m para o duelo.</p>
      </div>
    </section>

    <nav className="game-menu" aria-label="Menu principal">
      <button className="primary-cta" onClick={() => openScreen("multiplayer")} type="button">
        <span className="game-menu-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><circle cx="12" cy="10" r="5" fill="currentColor"/><circle cx="23" cy="12" r="4" fill="currentColor"/><path d="M2.5 27c.5-5.3 4.2-8 9.5-8s9 2.7 9.5 8H2.5ZM19 20c4.9-.8 8.4 1.5 9.5 6.5h-5.2c-.4-2.6-1.8-4.8-4.3-6.5Z" fill="currentColor"/></svg></span>
        <span><strong>JOGAR ONLINE</strong></span><span className="menu-arrow" aria-hidden="true">&#8594;</span>
      </button>
      <button className="secondary-cta" onClick={() => openScreen("training")} type="button">
        <span className="game-menu-icon" aria-hidden="true"><svg viewBox="0 0 32 32" fill="none"><circle cx="14" cy="17" r="11" stroke="currentColor" strokeWidth="2.5"/><circle cx="14" cy="17" r="6" stroke="currentColor" strokeWidth="2.5"/><circle cx="14" cy="17" r="1.5" fill="currentColor"/><path d="m16 15 11-11m-6 0h6v6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/></svg></span>
        <span><strong>TREINO</strong></span><span className="menu-arrow" aria-hidden="true">&#8594;</span>
      </button>
    </nav>

    <footer className="home-footer">
      <span>WASD mover · Shift correr · Segure e solte para rebater</span>
      <span>Tennis Duel <b>·</b> 2026</span>
    </footer>
    {optionsOpen && <GameOptionsDialog onClose={() => setOptionsOpen(false)} />}
  </main>
  </>;
}

function shouldReduceGameMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    window.localStorage.getItem("tennis-duel-reduce-motion") === "true";
}
