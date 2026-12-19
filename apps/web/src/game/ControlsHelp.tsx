import { useEffect, useRef, useState, type ReactNode } from "react";
import "./controls-help.css";

export function ControlsHelp({
  mode = "training",
  trainingMode = "rally",
  powerKeyCount = mode === "training" ? 5 : 3,
}: { mode?: "training" | "online"; trainingMode?: "rally" | "serve" | "robot"; powerKeyCount?: 0 | 3 | 5 }) {
  const [open, setOpen] = useState(false);
  const helpButton = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const previousFocus = helpButton.current;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      previousFocus?.focus({ preventScroll: true });
    };
  }, [open]);

  function openHelp() {
    window.dispatchEvent(new Event("blur"));
    setOpen(true);
  }

  return (
    <>
      <button
        ref={helpButton}
        className="controls-help-button"
        type="button"
        aria-label="Ajuda: como jogar"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={openHelp}
      >
        ?
      </button>
      {open && (
        <div
          className="controls-help-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <section
            className="controls-help-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="controls-help-title"
            data-controls-help-dialog
            onKeyDown={(event) => {
              if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                setOpen(false);
              }
            }}
          >
            <header className="controls-help-heading">
              <h2 id="controls-help-title">CONTROLES</h2>
              <button
                ref={closeButton}
                className="controls-help-close"
                type="button"
                aria-label="Fechar controles"
                onClick={() => setOpen(false)}
              >
                ×
              </button>
            </header>
            <div className="controls-help-list">
              <ControlRow label="Mover">
                <span className="controls-help-key-set"><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd></span>
              </ControlRow>
              <ControlRow label="Correr"><kbd className="controls-help-wide-key">Shift</kbd></ControlRow>
              {mode === "training" && <ControlRow label="Saltar"><kbd className="controls-help-wide-key">Espaço</kbd></ControlRow>}
              {mode === "training" && <ControlRow label="Mergulhar"><kbd>F</kbd></ControlRow>}
              <ControlRow label="Mirar"><MouseGlyph mode="aim" /></ControlRow>
              {mode === "training" && trainingMode === "serve" ? (
                <ControlRow label="Segure e solte para sacar"><MouseGlyph mode="left" /></ControlRow>
              ) : (
                <>
                  <ControlRow label="Backhand"><MouseGlyph mode="left" /></ControlRow>
                  <ControlRow label="Forehand"><MouseGlyph mode="right" /></ControlRow>
                  <ControlRow label="Smash"><MouseGlyph mode="middle" /></ControlRow>
                </>
              )}
              {powerKeyCount > 0 && (
                <ControlRow label="Poderes">
                  <span className="controls-help-key-set">
                    {Array.from({ length: powerKeyCount }, (_, index) => <kbd key={index}>{index + 1}</kbd>)}
                  </span>
                </ControlRow>
              )}
            </div>
          </section>
        </div>
      )}
    </>
  );
}

function ControlRow({ label, children }: { label: string; children: ReactNode }) {
  return <div className="controls-help-row"><div className="controls-help-keys">{children}</div><strong>{label}</strong></div>;
}

function MouseGlyph({ mode }: { mode: "aim" | "left" | "right" | "middle" }) {
  return (
    <span className={`controls-help-mouse is-${mode}`} aria-label={mode === "aim" ? "Mouse" : `Botão ${mode}`}>
      <svg viewBox="0 0 34 42" aria-hidden="true">
        <path className="mouse-shell" d="M17 1.5C8.8 1.5 3 7.2 3 15.4v11.2c0 8.2 5.8 13.9 14 13.9s14-5.7 14-13.9V15.4C31 7.2 25.2 1.5 17 1.5Z" />
        <path className="mouse-divider" d="M17 2v13.3M3.5 18h27" />
        <path className="mouse-left" d="M15.5 3.4c-4.7.4-7.9 3.2-8.8 9.1h8.8V3.4Z" />
        <path className="mouse-right" d="M18.5 3.4c4.7.4 7.9 3.2 8.8 9.1h-8.8V3.4Z" />
        <rect className="mouse-middle" x="15.4" y="4" width="3.2" height="7.5" rx="1.5" />
        <path className="mouse-aim" d="M17 20v8m-4-4h8m-11 0a7 7 0 1 1 14 0" />
      </svg>
    </span>
  );
}
