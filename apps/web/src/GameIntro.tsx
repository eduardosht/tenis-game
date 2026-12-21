import { useEffect, useRef, useState, type RefObject } from "react";
import "./GameIntro.css";

// One bounce gives the player time to enable sound even on a cache hit.
const LOADER_CYCLE_MS = 1300;

async function downloadCut(src: string, signal: AbortSignal, report: (percent?: number) => void) {
  const response = await fetch(src, { signal });
  if (!response.ok) throw new Error("Abertura indisponível");
  const size = Number(response.headers.get("content-length"));
  if (!response.body) return response.blob();
  const measurable = size > 0 && !response.headers.has("content-encoding");
  const reader = response.body.getReader();
  const chunks: BlobPart[] = [];
  let received = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    received += value.byteLength;
    report(measurable ? Math.min(99, Math.floor(received * 100 / size)) : undefined);
  }
  return new Blob(chunks, { type: "video/webm" });
}

export function GameIntro({ onFinish, menuArt }: {
  onFinish: () => void;
  menuArt: RefObject<HTMLImageElement | null>;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const filmUrl = useRef<string | undefined>(undefined);
  const [portrait] = useState(() => window.matchMedia("(orientation: portrait)").matches);
  const [playing, setPlaying] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [muted, setMuted] = useState(true);
  const [progress, setProgress] = useState<number>();

  // The last frame is still on screen throughout the transition to the menu.
  useEffect(() => () => {
    if (filmUrl.current) URL.revokeObjectURL(filmUrl.current);
  }, []);

  useEffect(() => {
    if (leaving) return;
    const video = videoRef.current!;
    const controller = new AbortController();
    let introTimer: number;
    const firstBounce = new Promise<void>(resolve => {
      introTimer = window.setTimeout(resolve, LOADER_CYCLE_MS);
    });
    let timeout: number;
    function loading(percent?: number) {
      // A slow transfer can continue, including on hosts without Content-Length.
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => setLeaving(true), 25_000);
      setProgress(percent);
    }

    async function loadFilm() {
      // Download the whole cut before playback so a slow connection cannot interrupt a shot.
      try {
        loading();
        const background = menuArt.current?.decode().catch(() => undefined);
        const film = await downloadCut(portrait ? "/intro-portrait.webm" : "/intro.webm",
          controller.signal, loading);
        if (controller.signal.aborted) return;
        setProgress(100);
        filmUrl.current = URL.createObjectURL(film);
        video.src = filmUrl.current;
        // The animation, download and menu preparation run concurrently.
        await Promise.all([
          firstBounce,
          Promise.race([background, new Promise(resolve => window.setTimeout(resolve, 1200))]),
        ]);
        if (controller.signal.aborted) return;
        try {
          await video.play();
        } catch (error) {
          // The gesture to enable sound may have expired during a long download.
          if (controller.signal.aborted || video.muted || !(error instanceof DOMException)
            || error.name !== "NotAllowedError") throw error;
          video.muted = true;
          setMuted(true);
          await video.play();
        }
        window.clearTimeout(timeout);
      } catch {
        if (!controller.signal.aborted) setLeaving(true);
      }
    }

    void loadFilm();
    return () => {
      window.clearTimeout(introTimer);
      window.clearTimeout(timeout);
      controller.abort();
      video.pause();
    };
  }, [leaving, portrait, menuArt]);

  useEffect(() => {
    if (leaving) {
      const fade = window.setTimeout(onFinish, 500);
      return () => window.clearTimeout(fade);
    }
    function skip(event: KeyboardEvent) {
      if (event.key === "Escape") setLeaving(true);
    }
    window.addEventListener("keydown", skip);
    const timeout = playing ? window.setTimeout(() => setLeaving(true), 15_000) : undefined;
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
        style={{ opacity: playing ? 1 : 0 }}
        playsInline
        muted={muted}
        aria-label="A torcida aplaude o saque. Dois Beans trocam sete golpes com poderes no saibro. Um smash lança a bola em direção à câmera."
        onPlaying={() => setPlaying(true)}
        onEnded={() => setLeaving(true)}
        onError={() => setLeaving(true)}
      />
      {!playing && (
        <div className="intro-loader">
          <span className="brand-ball" aria-hidden="true" />
          <strong aria-hidden="true">TENNIS <em>DUEL</em></strong>
          <progress aria-label="Download da abertura" value={progress} max={100} />
          <div className="intro-caption">
            <span role="status">{progress === 100 ? "Preparando vídeo…" : "Carregando abertura…"}</span>
            {progress !== undefined && <span aria-hidden="true">{progress}%</span>}
          </div>
        </div>
      )}
      <div className="intro-controls">
        <button type="button" aria-label={muted ? "Ativar som da abertura" : "Silenciar abertura"}
          onClick={() => setMuted(!muted)}>
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path d="M3 9h4l5-4v14l-5-4H3z" fill="currentColor" />
            <path d={muted ? "M16 10l5 5m0-5-5 5" : "M16 9q3 3 0 6M19 6q6 6 0 12"} />
          </svg>
          {muted ? "Ativar som" : "Silenciar"}
        </button>
        <button type="button" aria-label="Pular abertura" onClick={() => setLeaving(true)}>
          Pular
          <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m5 6 6 6-6 6m8-12 6 6-6 6" /></svg>
        </button>
      </div>
    </section>
  );
}
