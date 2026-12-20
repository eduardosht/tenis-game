import { abilityRules, trainingDefaults } from "@tennis-duel/game-config";
import { useFrame } from "@react-three/fiber";
import { useState, useRef, type CSSProperties } from "react";
import type { Mesh, MeshBasicMaterial } from "three";
import "./powers.css";

const art = {
  timeSlow: ["Time Slow", "#c1adff"],
  curveShot: ["Curve Shot", "#46e2ff"],
  recovery: ["Recovery", "#c2f557"],
  flashDash: ["Flash Dash", "#61aaff"],
  poisonShot: ["Poison Shot", "#d494ff"],
} as const;

function powerId(id: string) {
  return Object.hasOwn(art, id) ? id as keyof typeof art : null;
}

export function PowerIcon({ id }: { id: string }) {
  const key = powerId(id);
  if (!key) return null;
  return <img className="power-icon" src={`/powers/${key}.svg`} alt={art[key][0]} draggable={false} />;
}

export type Power = keyof typeof art;

export function powerName(id: string) {
  const key = powerId(id);
  return key ? art[key][0] : id;
}

function PowerFace({ id, remaining }: { id: Power; remaining: number }) {
  const progress = 1 - Math.min(1, remaining / abilityRules[id].cooldownMs);
  return <span className="power-face" style={{ "--accent": art[id][1] } as CSSProperties}>
    <PowerIcon id={id}/>
    {remaining > 0 && <span className="power-clock" style={{ "--sweep": progress * 360 + "deg" } as CSSProperties}>
      {Math.ceil(remaining / 1000)}
    </span>}
  </span>;
}

export function PowerPicker({ equipped, cooldowns, disabled = false, onPick }: {
  equipped: readonly string[];
  cooldowns?: Record<string, number>;
  disabled?: boolean;
  onPick: (slot: number, power: Power) => void;
}) {
  const [slot, setSlot] = useState<number | null>(null);
  const triggers = useRef<Array<HTMLButtonElement | null>>([]);
  function close() {
    if (slot !== null) triggers.current[slot]?.focus({ preventScroll: true });
    setSlot(null);
  }
  return <div className="power-picker" role="group" aria-label="Poderes equipados"
    onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setSlot(null); }}
    onKeyDown={event => { if (event.key === "Escape" && slot !== null) { event.stopPropagation(); close(); } }}>
    {equipped.map((id, index) => {
      const key = powerId(id);
      if (!key) return null;
      const label = "Tecla " + (index + 1) + " · " + art[key][0];
      return <button key={index} type="button" disabled={disabled} title={label} aria-label={label}
        ref={el => { triggers.current[index] = el; }} aria-expanded={index === slot}
        onClick={() => setSlot(slot === index ? null : index)}>
        <PowerFace id={key} remaining={cooldowns?.[key] ?? 0}/>
        {equipped.length > 3 ? index + 1 : "Tecla " + (index + 1)}
      </button>;
    })}
    {slot !== null && !disabled && <div className="power-options">
      <strong>{equipped.length > 3 ? "Trocar tecla " : "Equipar na tecla "}{slot + 1}</strong>
      {(Object.keys(art) as Power[]).map(key => {
        const position = equipped.indexOf(key);
        const rule = abilityRules[key];
        return <button type="button" key={key} aria-pressed={position === slot}
          onClick={() => { close(); if (position !== slot) onPick(slot, key); }}>
          <PowerIcon id={key}/><span>{art[key][0]}
          <small>{rule.staminaCostPercent + "% Stamina"} · {rule.cooldownMs / 1000}s</small></span>
          {position >= 0 && <b>{position === slot ? "✓" : "⇄ " + (position + 1)}</b>}
        </button>;
      })}
    </div>}
  </div>;
}

type Props = {
  abilities: readonly string[];
  cooldowns: Record<string, number>;
  stamina: number;
  infinite?: boolean;
};

export function PowerHud({ abilities, cooldowns, stamina, infinite }: Props) {
  const maxStamina = trainingDefaults.player.staminaMax;
  const value = infinite ? maxStamina : Math.max(0, Math.min(maxStamina, Math.round(stamina)));
  const low = !infinite && value <= maxStamina * 0.25;
  return <section className="power-hud" aria-label="Poderes">
    <div className={low ? "power-stamina is-low" : "power-stamina"}>
      <span>Stamina</span><strong>{infinite ? "∞" : value + "%"}</strong>
    </div>
    <div className={low ? "power-meter is-low" : "power-meter"} role="progressbar" aria-label="Stamina" aria-valuemin={0} aria-valuemax={maxStamina} aria-valuenow={value} aria-valuetext={infinite ? "Infinita" : value + "%"}>
      <i style={{ width: `${value}%` }} />
    </div>
    <div className="power-row">{abilities.map((id, i) => {
      const key = powerId(id);
      if (!key) return null;
      const { staminaCostPercent: cost } = abilityRules[key];
      const remaining = cooldowns[key] ?? 0;
      const [name] = art[key];
      const unavailable = !infinite && stamina < maxStamina * cost / 100;
      const price = cost + "% Stamina";
      const label = [name, price, remaining ? Math.ceil(remaining / 1000) + " s" : unavailable ? "Stamina insuficiente" : "Recarga completa"].join(" · ");
      return <div key={key} className="power-slot" data-low={unavailable} title={label} aria-label={label}>
        <PowerFace id={key} remaining={remaining}/>
        <kbd>{i+1}</kbd>
        <small>{cost}% STA</small>
      </div>;
    })}</div>
  </section>;
}

export function RecoveryPulse() {
  const ring = useRef<Mesh>(null);
  const material = useRef<MeshBasicMaterial>(null);
  const elapsed = useRef(0);
  useFrame((_, delta) => {
    if (!ring.current || !material.current) return;
    elapsed.current += delta;
    const progress = Math.min(1, elapsed.current / 0.85);
    ring.current.position.y = 0.08 + progress * 1.95;
    ring.current.scale.setScalar(0.85 + Math.sin(progress * Math.PI) * 0.25);
    material.current.opacity = 1 - progress ** 2;
  });
  return <mesh ref={ring} rotation={[-Math.PI/2, 0, 0]}>
    <torusGeometry args={[0.7, 0.045, 6, 36]}/>
    <meshBasicMaterial ref={material} color="#beff41" transparent depthWrite={false} toneMapped={false}/>
  </mesh>;
}
