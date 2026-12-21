import { useId, useLayoutEffect, useRef } from "react";
import "./game-error-dialog.css";

export type GameError = {
  title: string;
  description: string;
};

export function GameErrorDialog({ title, description, onDismiss, action = "OK", success = false, locked = false }: GameError & {
  onDismiss?: () => void;
  action?: string;
  success?: boolean;
  locked?: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  useLayoutEffect(() => {
    dialog.current?.showModal();
  }, []);

  return (
    <dialog ref={dialog} className="game-error-dialog" role="alertdialog" aria-modal="true"
      aria-labelledby={id + "-title"} aria-describedby={id + "-message"}
      onCancel={event => { if (locked) event.preventDefault(); }}
      onKeyDown={event => event.stopPropagation()} onClose={onDismiss}>
      <div className="game-error-emblem" aria-hidden="true">
        <svg viewBox="0 0 80 80" fill="none">
          <defs>
            <radialGradient id={id + "-ball"} cx="32%" cy="20%" r="81%">
              <stop stopColor="#f4ff83" />
              <stop offset=".68" stopColor="#d0f315" />
              <stop offset="1" stopColor="#9ac911" />
            </radialGradient>
          </defs>
          <circle cx="40" cy="40" r="37" fill={`url(#${id}-ball)`} />
          <g stroke="#fffbe6" strokeWidth="3.5" transform="rotate(24 40 40)">
            <path d="M18 10Q39 40 18 70M62 10Q41 40 62 70" />
          </g>
          {success ? <path d="M24 41l11 11 22-24" stroke="#123c2b" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" /> : <>
          <path d="M35 20h14l-6 26h-9z" fill="#123c2b" />
          <circle cx="37" cy="55" r="5.5" fill="#123c2b" />
          </>}
        </svg>
      </div>
      <h2 id={id + "-title"}>{title}</h2>
      <p id={id + "-message"}>{description}</p>
      <button type="button" onClick={() => dialog.current?.close()}>{action}</button>
    </dialog>
  );
}
