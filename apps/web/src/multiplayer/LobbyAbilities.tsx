import { GameErrorDialog } from "../game/GameErrorDialog";
import { useEffect, useRef, useState } from "react";
import { abilityRules } from "@tennis-duel/game-config";
import { PowerIcon, powerName, type Power } from "../game/PowerHud";
import "./lobby-abilities.css";

const descriptions: Record<Power, string> = {
  timeSlow: "A bola e o adversário ficam 80% mais lentos. Você se move na velocidade normal até rebater ou completar 5 segundos.",
  curveShot: "Ative antes de sacar ou rebater. A bola faz uma curva em S e volta à trajetória original antes do quique. Mire para o lado em que a curva deve começar.",
  recovery: "Gaste 25% da Stamina e recupere 30% na hora. O ganho é de até 5 pontos percentuais. Use quando a barra estiver abaixo de 100%.",
  flashDash: "Ative quando o adversário mandar a bola para o seu lado. Você se teletransporta até ela e rebate em linha reta, sem precisar mirar. No saque, o poder espera o quique válido.",
  poisonShot: "Seu próximo golpe deixa a bola verde. Ao devolvê-la, o adversário fica mais lento até rebater de novo ou até o ponto acabar.",
};

type Props = {
  equipped: readonly Power[];
  canReorder: boolean;
  onSwap: (from: number, to: number) => void;
};

export function LobbyAbilities({ equipped, canReorder, onSwap }: Props) {
  const [slot, setSlot] = useState<number | null>(null);
  return (
    <section className="lobby-loadout" aria-label="Seleção de habilidades">
      <div>
        <strong>Habilidades</strong>
        <p>Selecione um poder para ver como funciona{canReorder && " ou trocar a tecla"}.</p>
      </div>
      <div className="lobby-powers" role="group" aria-label="Poderes equipados">
        {equipped.map((id, index) => (
          <button type="button" key={index} aria-haspopup="dialog" onClick={() => setSlot(index)}
            aria-label={`Tecla ${index + 1} · ${powerName(id)}`}>
            <span><PowerIcon id={id} /><kbd>{index + 1}</kbd></span>
            {powerName(id)}
          </button>
        ))}
      </div>
      {slot !== null && (
        <AbilityDialog slot={slot} equipped={equipped} canReorder={canReorder}
          onSwap={onSwap} onSelect={setSlot} onClose={() => setSlot(null)} />
      )}
    </section>
  );
}

function AbilityDialog({ slot, equipped, canReorder, onSwap, onSelect, onClose }: Props & {
  slot: number;
  onSelect: (slot: number) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [failed, setFailed] = useState(false);
  const draggedSlot = useRef<number | null>(null);
  const id = equipped[slot]!;
  const name = powerName(id);
  const rule = abilityRules[id];
  const reduceMotion = document.documentElement.dataset.reduceMotion === "true" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    dialog.current?.showModal();
  }, []);

  if (failed) {
    return <GameErrorDialog title="Vídeo indisponível"
      description={`Não foi possível carregar a demonstração de ${name}. Tente novamente.`} onDismiss={onClose} />;
  }

  return (
    <dialog ref={dialog} className="ability-dialog" aria-labelledby="ability-title"
      aria-describedby="ability-description" onClose={onClose}
      onClick={event => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}>
      <div className="ability-content">
        <header>
          <PowerIcon id={id} />
          <div>
            <h2 id="ability-title">{name}</h2>
            <span>{rule.staminaCostPercent}% de Stamina · Recarga de {rule.cooldownMs / 1000} s</span>
          </div>
          <button type="button" aria-label="Fechar demonstração" onClick={() => dialog.current?.close()}>×</button>
        </header>
        <p id="ability-description">{descriptions[id]}</p>
        <video key={id} src={`/powers/${id}.webm`} aria-label={`Demonstração de ${name}`}
          autoPlay={!reduceMotion} loop={!reduceMotion} muted playsInline controls
          onError={() => setFailed(true)} />
        <div className="ability-shortcuts" role="group" aria-label="Atalhos dos poderes">
          {equipped.map((other, index) => (
            <button key={other} type="button" className={index === slot ? "is-active" : ""}
              title={`${powerName(other)} · tecla ${index + 1}`}
              aria-label={`Tecla ${index + 1} · ${powerName(other)}${index === slot ? " · selecionado" : ""}`}
              aria-pressed={index === slot}
              draggable={canReorder}
              onClick={() => onSelect(index)}
              onDragStart={event => {
                if (!canReorder) return;
                draggedSlot.current = index;
                event.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={event => { if (canReorder) event.preventDefault(); }}
              onDrop={event => {
                event.preventDefault();
                const from = draggedSlot.current;
                draggedSlot.current = null;
                if (canReorder && from !== null && from !== index) {
                  onSwap(from, index);
                  onSelect(index);
                }
              }}
              onDragEnd={() => { draggedSlot.current = null; }}
              onKeyDown={event => {
                if (!canReorder || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
                event.preventDefault();
                const next = Math.max(0, Math.min(equipped.length - 1, index + (event.key === "ArrowRight" ? 1 : -1)));
                if (next !== index) {
                  onSwap(index, next);
                  onSelect(next);
                }
              }}>
              <PowerIcon id={other} /><kbd>{index + 1}</kbd>
            </button>
          ))}
        </div>
      </div>
    </dialog>
  );
}
