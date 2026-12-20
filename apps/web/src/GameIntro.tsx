import { useEffect, useRef, useState } from "react";
import "./GameIntro.css";

export function GameIntro({ onFinish }: { onFinish: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [portrait] = useState(() => window.matchMedia("(orientation: portrait)").matches);
  const [playing, setPlaying] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    if (leaving) return;
    const video = videoRef.current!;
    const controller = new AbortController();
    let url: string | undefined;

    async function loadFilm() {
      // Download the whole cut before playback so a slow connection cannot interrupt a shot.
      try {
        const response = await fetch(portrait ? "/intro-portrait.webm" : "/intro.webm", { signal: controller.signal });
        if (!response.ok) throw new Error("Abertura indisponível");
        const film = await response.blob();
        if (controller.signal.aborted) return;
        url = URL.createObjectURL(film);
        video.src = url;
        await video.play();
      } catch {
        if (!controller.signal.aborted) setLeaving(true);
      }
    }

    void loadFilm();
    return () => {
      controller.abort();
      video.pause();
      if (url) URL.revokeObjectURL(url);
    };
  }, [leaving, portrait]);

  useEffect(() => {
    if (leaving) {
      const fade = window.setTimeout(onFinish, 500);
      return () => window.clearTimeout(fade);
    }
    function skip(event: KeyboardEvent) {
      if (event.key === "Escape") setLeaving(true);
    }
    window.addEventListener("keydown", skip);
    // Also release the menu if a request or the media decoder stalls.
    const timeout = window.setTimeout(() => setLeaving(true), playing ? 12_000 : 15_000);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener("keydown", skip);
    };
  }, [leaving, playing, onFinish]);

  return (
    <section className={`game-intro${leaving ? " is-leaving" : ""}`} aria-label="Abertura de Tennis Duel">
      <video
        ref={videoRef}
        className={portrait ? "intro-portrait" : "intro-landscape"}
        playsInline
        muted={muted}
        aria-label="Dois Beans trocam sete golpes com poderes no saibro. Um smash lança a bola em direção à câmera."
        onPlaying={() => setPlaying(true)}
        onEnded={() => setLeaving(true)}
        onError={() => setLeaving(true)}
      />
      {!playing && (
        <div className="intro-loader" role="status">
          <span className="brand-ball" aria-hidden="true" />
          <strong aria-hidden="true">TENNIS <em>DUEL</em></strong>
          Carregando abertura…
        </div>
      )}
      <div className="intro-controls">
        {playing && (
          <button type="button" aria-label={muted ? "Ativar som da abertura" : "Silenciar abertura"}
            onClick={() => setMuted(!muted)}>
            <svg aria-hidden="true" viewBox="0 0 24 24">
              <path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor" />
              <path d={muted ? "M16 10l5 5m0-5-5 5" : "M16 9q3 3 0 6M19 6q6 6 0 12"} />
            </svg>
          </button>
        )}
        <button type="button" aria-label="Pular abertura" onClick={() => setLeaving(true)}>
          Pular
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 6 6 6-6 6m8-12 6 6-6 6" /></svg>
        </button>
      </div>
    </section>
  );
}
