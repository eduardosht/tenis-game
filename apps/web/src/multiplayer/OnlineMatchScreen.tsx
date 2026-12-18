import { privateStateFor } from "./private-state";
import { isE2EFastRender } from "../game/render-mode";
import { RenderStats, showStats } from "../game/RenderStats";
import { PowerHud, PowerIcon, RecoveryPulse } from "../game/PowerHud";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { trainingDefaults } from "@tennis-duel/game-config";
import { CourtStands, createCourtSurfaceTexture } from "../game/Court";
import { CourtNet } from "../game/CourtNet";
import { applyGameplayCamera, GAMEPLAY_CAMERA } from "../game/gameplay-camera";
import { getMovementCommand } from "./movement-input";
import { MovementPredictor } from "./movement-predictor";
import { OnlinePlayerInterpolator } from "./online-player-interpolation";
import { BallInterpolator } from "./ball-interpolation";
import { predictOnlineBallLanding } from "./online-ball-landing";
import { getSwingAnimationProgress } from "./swing-animation";
import { getOnlineAnimationMovement, getOnlineFacingYaw } from "./online-player-animation";
import { isProjectedPointVisible, projectToViewport } from "./online-charge-indicator";
import { calculateCharacterPose } from "../game/character-animation";
import {
  enterArenaAudio,
  getAbilitySoundCue,
  playCrowd,
  stopCrowd,
  playStep,
  getHitQualitySoundCue,
  getOnlineBallSoundCue,
  getScoreSoundCue,
  playGameSound,
  unlockGameAudio,
  setGameAudioTimeScale,
} from "../game/game-audio";
import {
  appendBallTrailSample,
  tintTrail,
  createBallTrailGeometry,
  createBallTrailMaterial,
  getBallTrailStrength,
  MAX_BALL_TRAIL_POINTS,
  updateBallTrailGeometry,
  type BallTrailSample,
} from "../game/ball-trail";
import {
  createRacketAccentGeometry,
  createRacketButtCapGeometry,
  createRacketFrameGeometry,
  createRacketGripWrapGeometry,
  createRacketHandleGeometry,
  createRacketStringGeometry,
  createRacketThroatGeometry,
  getRacketGripOffset,
  placeRacketElbow,
} from "../game/racket-model";
import { calculateGuardedPose } from "../game/racket-animation";
import {
  createBeanBodyGeometry,
  createBeanEyeGeometry,
  createBeanFaceGeometry,
  createBeanFaceRimGeometry,
  createBeanHeadbandGeometry,
  createBeanShoeGeometry,
  createBeanShoeSoleGeometry,
  createTerryclothTexture,
  createMascotFingerGeometry,
  createMascotPalmGeometry,
} from "../game/mascot-model";
import { TennisShoe } from "../game/TennisShoe";

type MatchPlayer = Readonly<{
  id: "player1" | "player2";
  displayName: string;
  ready: boolean;
  x: number;
  z: number;
  sprinting: boolean;
  swingType: "" | "regular" | "backhand" | "smash";
  swingStartTick: number;
  swingChargeRatio: number;
  poisoned: boolean;
  ability1: string; ability2: string; ability3: string;
}>;

type Props = Readonly<{
  room: ColyseusRoom;
  localPlayerId: "player1" | "player2";
  phase: "in_progress" | "reconnecting" | "interrupted" | "completed";
  players: readonly MatchPlayer[];
  abilities: [string, string, string];
  ball: Readonly<{
    active: boolean;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    curved: boolean;
    poisoned: boolean;
    event: string;
    serverTick: number;
  }>;
  score: Readonly<{
    points: readonly [string, string];
    games: readonly [number, number];
    sets: readonly [number, number];
    phase: string;
    intervalRemainingMs: number;
    winner: string;
    servingPlayer: string;
    serveSide: string;
  }>;
  isLeaving?: boolean;
  onLeave: () => void;
}>;

const court = trainingDefaults.court;

export function OnlineMatchScreen({ room, localPlayerId, phase, players, abilities, ball, score, isLeaving = false, onLeave }: Props) {
  const [stamina, setStamina] = useState(trainingDefaults.player.staminaMax);
  const [energy, setEnergy] = useState(0);
  const [abilityCooldowns, setAbilityCooldowns] = useState<Record<string, number>>({});
  const [flashDashTrail, setFlashDashTrail] = useState<{ fromX: number; fromZ: number; toX: number; toZ: number } | null>(null);
  const [abilityNotice, setAbilityNotice] = useState<{id: string; label: string; owner: string} | null>(null);
  const [chargeRatio, setChargeRatio] = useState(0);
  const [chargeKind, setChargeKind] = useState<"regular" | "backhand" | "smash" | null>(null);
  const [hitQuality, setHitQuality] = useState<"Perfect" | "Good" | "Miss" | null>(null);
  const sequence = useRef(0);
  const sequenceReady = useRef(false);
  const serverInputClock = useRef({ tick: 0, receivedAt: 0 });
  const pressedKeys = useRef(new Set<string>());
  const chargeStartedAt = useRef<number | null>(null);
  const chargePointerButton = useRef<number | null>(null);
  const hitQualityTimeout = useRef<number | undefined>(undefined);
  const rallyBounces = useRef(0);
  const lastSoundBallEvent = useRef(ball.event);
  const lastTimeSlowOwner = useRef("");
  const chargeReadout = useRef<HTMLDivElement>(null);
  const movementPredictor = useRef(new MovementPredictor());
  const aim = useRef({ x: 0, z: -court.length * 0.35 });
  const localViewSign = (localPlayerId === "player1") !== Boolean(room.state.endsSwapped) ? 1 : -1;
  const playersById = useMemo(
    () => new Map(players.map((player) => [player.id, player])),
    [players],
  );
  const isInputStateFresh = useCallback(
    () => sequenceReady.current && performance.now() - serverInputClock.current.receivedAt <= 1_000,
    [],
  );

  useEffect(() => {
    document.querySelector<HTMLElement>(".online-match-screen")?.focus({ preventScroll: true });
  }, []);

  const sendInput = useCallback((input: Record<string, unknown>): number => {
    if (!isInputStateFresh()) return 0;
    sequence.current += 1;
    room.send("input", { ...input, seq: sequence.current, tick: serverInputClock.current.tick });
    return sequence.current;
  }, [isInputStateFresh, room]);

  const advanceLocalPrediction = useCallback((deltaSeconds: number) => {
    if (!isInputStateFresh() || room.state.phase !== "in_progress" || room.state.scorePhase === "match-over") return;
    const movement = getMovementCommand(pressedKeys.current);
    movementPredictor.current.predict(sequence.current, {
      x: movement.direction.x,
      z: movement.direction.z,
      sprint: movement.sprint,
      poisoned: room.state.players.get(room.sessionId)?.poisoned ?? false,
      slowed: !!room.state.timeSlowOwner && room.state.timeSlowOwner !== localPlayerId,
      timeSlow: !!room.state.timeSlowOwner,
    }, Math.min(Math.max(0, deltaSeconds), 1 / 30));
  }, [isInputStateFresh, localPlayerId, room]);

  const updateAim = useCallback((point: THREE.Vector3) => {
    const localX = point.x;
    const localZ = point.z;
    if (localZ < -court.netClearance) aim.current = { x: localX, z: localZ };
  }, []);

  useEffect(() => {
    sequenceReady.current = false;
    serverInputClock.current = { tick: 0, receivedAt: 0 };
    const removePrivateStateListener = privateStateFor(room).subscribe((message) => {
      if (!isPrivateState(message)) return;
      sequence.current = Math.max(sequence.current, message.ackSeq);
      serverInputClock.current = { tick: message.serverTick, receivedAt: performance.now() };
      sequenceReady.current = true;
      const side = (localPlayerId === "player1") !== Boolean(message.endsSwapped) ? 1 : -1;
      const prediction = movementPredictor.current.reconcile({
        x: message.position.x * side,
        z: message.position.z * side,
      }, message.stamina, message.ackSeq, message.serverTick);
      setStamina(prediction.stamina);
      setEnergy(message.energy);
      setAbilityCooldowns(message.abilityCooldowns ?? {});
    });

    const sendMovementInput = () => {
      if (room.state.phase !== "in_progress" || room.state.scorePhase === "match-over") return;
      const movement = getMovementCommand(pressedKeys.current);
      sendInput({
        action: "move",
        direction: movement.direction,
        sprint: movement.sprint,
        aim: aim.current,
      });
    };

    const keyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift"].includes(key)) {
        const previous = getMovementCommand(pressedKeys.current);
        unlockGameAudio();
        event.preventDefault();
        pressedKeys.current.add(key);
        const next = getMovementCommand(pressedKeys.current);
        if (previous.direction.x !== next.direction.x || previous.direction.z !== next.direction.z || previous.sprint !== next.sprint) {
          sendMovementInput();
        }
      }
      if (isInputStateFresh() && room.state.powersEnabled && ["1", "2", "3"].includes(key) && !event.repeat && room.state.phase === "in_progress") {
        unlockGameAudio();
        event.preventDefault();
        sendInput({ action: "ability", slot: Number(key) - 1 });
      }
    };
    const keyUp = (event: KeyboardEvent) => {
      const previous = getMovementCommand(pressedKeys.current);
      pressedKeys.current.delete(event.key.toLowerCase());
      const next = getMovementCommand(pressedKeys.current);
      if (previous.direction.x !== next.direction.x || previous.direction.z !== next.direction.z || previous.sprint !== next.sprint) {
        sendMovementInput();
      }
    };
    const cancelCharge = () => {
      if (chargeStartedAt.current === null) return;
      chargeStartedAt.current = null;
      chargePointerButton.current = null;
      setChargeRatio(0);
      setChargeKind(null);
      if (room.state.phase === "in_progress") sendInput({ action: "chargeCancel" });
    };
    const handleBlur = () => {
      if (pressedKeys.current.size && room.state.phase === "in_progress" && room.state.scorePhase !== "match-over") {
        sendInput({ action: "move", direction: { x: 0, z: 0 }, sprint: false, aim: aim.current });
      }
      pressedKeys.current.clear();
      cancelCharge();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") handleBlur();
    };
    const pointerDown = (event: PointerEvent) => {
      if (!isInputStateFresh()) return;
      if (room.state.phase !== "in_progress") return;
      if (room.state.scorePhase !== "playing") return;
      unlockGameAudio();
      if (event.button < 0 || event.button > 2) return;
      if (event.target instanceof Element && event.target.closest(".online-match-header, .online-match-hint")) return;
      if (chargeStartedAt.current !== null) return;
      event.preventDefault();
      const shotType = event.button === 1 ? "smash" : event.button === 0 ? "backhand" : "regular";
      chargeStartedAt.current = performance.now();
      chargePointerButton.current = event.button;
      setChargeKind(shotType);
      sendInput({ action: "chargeStart", shotType });
    };
    const pointerUp = (event: PointerEvent) => {
      if (event.button < 0 || event.button > 2) return;
      if (chargeStartedAt.current === null) return;
      if (chargePointerButton.current !== event.button) return;
      event.preventDefault();
      chargeStartedAt.current = null;
      chargePointerButton.current = null;
      setChargeRatio(0);
      setChargeKind(null);
      sendInput({ action: "chargeRelease" });
    };
    const pointerCancel = () => cancelCharge();
    const contextMenu = (event: MouseEvent) => event.preventDefault();

    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    window.addEventListener("blur", handleBlur);
    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("pointerdown", pointerDown);
    window.addEventListener("pointerup", pointerUp);
    window.addEventListener("pointercancel", pointerCancel);
    window.addEventListener("contextmenu", contextMenu);

    const sendMovement = window.setInterval(() => {
      const movement = getMovementCommand(pressedKeys.current);
      if (!isInputStateFresh() || room.state.phase !== "in_progress" || room.state.scorePhase === "match-over") return;
      const seq = sendInput({
        action: "move",
        direction: movement.direction,
        sprint: movement.sprint,
        aim: aim.current,
      });
      if (seq > 0) setStamina(movementPredictor.current.getSnapshot().stamina);
    }, 1_000 / 30);
    const chargeMeter = window.setInterval(() => {
      if (chargeStartedAt.current === null) return;
      setChargeRatio(Math.min(
        1,
        (performance.now() - chargeStartedAt.current) / (trainingDefaults.shot.maxChargeSeconds * 1_000),
      ));
    }, 1_000 / 30);
    let dashTimeout = 0;
    let noticeTimeout = 0;
    const removeAbilityListener = room.onMessage("abilityActivated", (message) => {
      const id = getAbilityId(message);
      if (!id) return;
      const abilitySoundCue = getAbilitySoundCue(id);
      if (id !== "timeSlow" && abilitySoundCue) playGameSound(abilitySoundCue);
      const labels: Record<string, string> = { curveShot: "CURVE SHOT", timeSlow: "TIME SLOW", recovery: "RECOVERY", flashDash: "FLASH DASH", poisonShot: "POISON SHOT" };
      const owner = (message as { playerId?: string }).playerId ?? "";
      setAbilityNotice({id, label: labels[id]!, owner});
      window.clearTimeout(noticeTimeout);
      noticeTimeout = window.setTimeout(() => setAbilityNotice(null), 1_000);
      if (id === "flashDash" && isDashAbilityMessage(message)) {
        setFlashDashTrail({ fromX: message.fromX, fromZ: message.fromZ, toX: message.toX, toZ: message.toZ });
        window.clearTimeout(dashTimeout);
        dashTimeout = window.setTimeout(() => setFlashDashTrail(null), 420);
      }
    });
    const removeHitQualityListener = room.onMessage("hitQuality", (message: unknown) => {
      if (!isHitQualityMessage(message)) return;
      const soundCue = getHitQualitySoundCue(message.quality);
      if (soundCue) playGameSound(soundCue, message.stroke);
      setHitQuality(message.quality);
      if (hitQualityTimeout.current !== undefined) window.clearTimeout(hitQualityTimeout.current);
      hitQualityTimeout.current = window.setTimeout(() => setHitQuality(null), 900);
    });

    return () => {
      window.clearInterval(sendMovement);
      window.clearInterval(chargeMeter);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("pointerdown", pointerDown);
      window.removeEventListener("pointerup", pointerUp);
      window.removeEventListener("pointercancel", pointerCancel);
      window.removeEventListener("contextmenu", contextMenu);
      removePrivateStateListener();
      sequenceReady.current = false;
      removeAbilityListener();
      window.clearTimeout(dashTimeout);
      window.clearTimeout(noticeTimeout);
      removeHitQualityListener();
      if (hitQualityTimeout.current !== undefined) window.clearTimeout(hitQualityTimeout.current);
      pressedKeys.current.clear();
      chargeStartedAt.current = null;
      chargePointerButton.current = null;
    };
  }, [room, sendInput, isInputStateFresh, localPlayerId, abilities]);

  useEffect(() => {
    if (ball.event === lastSoundBallEvent.current) return;
    lastSoundBallEvent.current = ball.event;
    if (ball.event === "bounce") rallyBounces.current++;
    const soundCue = getOnlineBallSoundCue(ball.event);
    if (soundCue) playGameSound(soundCue);
  }, [ball.event]);

  useEffect(() => {
    const owner = room.state.timeSlowOwner ?? "";
    setGameAudioTimeScale(owner ? 0.2 : 1);
    if (owner && owner !== lastTimeSlowOwner.current) playGameSound("time-slow");
    lastTimeSlowOwner.current = owner;
    return () => setGameAudioTimeScale(1);
  }, [room.state.timeSlowOwner]);

  useEffect(() => {
    if (phase === "in_progress") return;
    pressedKeys.current.clear();
    chargeStartedAt.current = null;
    chargePointerButton.current = null;
    setChargeRatio(0);
    setChargeKind(null);
  }, [phase]);

  useEffect(() => phase === "in_progress" && !isLeaving ? enterArenaAudio() : undefined, [phase, isLeaving]);
  const lastScorePhase = useRef(score.phase);
  useEffect(() => {
    if (phase === "reconnecting" || phase === "interrupted") {
      rallyBounces.current = 0;
      stopCrowd();
    }
    if (score.phase !== lastScorePhase.current && score.phase !== "playing") {
      const scoreCue = getScoreSoundCue(score.phase);
      if (scoreCue) playGameSound(scoreCue);
      playCrowd(score.phase, rallyBounces.current);
      rallyBounces.current = 0;
    }
    lastScorePhase.current = score.phase;
  }, [phase, score.phase]);
  useEffect(() => stopCrowd, []);

  const self = playersById.get(localPlayerId);
  const opponent = playersById.get(localPlayerId === "player1" ? "player2" : "player1");
  const isLowStamina = stamina <= trainingDefaults.player.staminaMax * 0.25;
  const ownScoreIndex = localPlayerId === "player1" ? 0 : 1;
  const opponentScoreIndex = 1 - ownScoreIndex;
  const chargeColor = useMemo(() => new THREE.Color("#2582ff")
    .lerp(new THREE.Color("#ff303e"), chargeRatio)
    .getStyle(), [chargeRatio]);
  const chargeStartColor = chargeKind === "smash" ? "#ff8a3d" : "#2582ff";

  return (
    <main className={`${isLeaving ? "online-match-screen is-leaving" : "online-match-screen"}${abilityNotice?.id === "recovery" && abilityNotice.owner === localPlayerId ? " is-recovering" : ""}${room.state.timeSlowOwner ? " is-time-slow" : ""}`} tabIndex={-1}>
      <Canvas
        shadows={isE2EFastRender ? false : "percentage"}
        dpr={isE2EFastRender ? 0.5 : [1, 1.5]}
        camera={{ position: [0, GAMEPLAY_CAMERA.position[1], GAMEPLAY_CAMERA.position[2]], fov: GAMEPLAY_CAMERA.fov, near: 0.1, far: 100 }}
        gl={{ antialias: !isE2EFastRender, powerPreference: isE2EFastRender ? "low-power" : "high-performance" }}
      >
        <GameplayCameraRig viewSign={1} />
        <color attach="background" args={["#bfd5d7"]} />
        <fog attach="fog" args={["#bed9d2", 37, 108]} />
        <ambientLight intensity={0.78} />
        <directionalLight position={[-7, 14, 7]} intensity={2} castShadow={!isE2EFastRender} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-mapSize={[1024, 1024]} shadow-normalBias={0.025} />
        <MatchCourt canRotateAds={() => !ball.active} onAimChange={updateAim} />
        <MatchBallModel ball={ball} viewSign={localViewSign} />
        {flashDashTrail && <FlashDashTrail effect={flashDashTrail} viewSign={localViewSign} />}
        <ChargeIndicatorFollower
          player={self}
          predictor={movementPredictor.current}
          viewSign={1}
          target={chargeReadout}
        />
        {self && (
          <MatchPlayerModel ball={ball} player={self} recovering={abilityNotice?.id === "recovery" && abilityNotice.owner === self.id} viewSign={localViewSign} local predictor={movementPredictor.current} advanceLocalPrediction={advanceLocalPrediction} serverTick={ball.serverTick} color="#1677ff" />
        )}
        {opponent && (
          <MatchPlayerModel ball={ball} player={opponent} recovering={abilityNotice?.id === "recovery" && abilityNotice.owner === opponent.id} viewSign={localViewSign} local={false} serverTick={ball.serverTick} color="#f04444" />
        )}
        {showStats && <RenderStats />}
      </Canvas>

      <header className="online-match-header">
        <button className="quiet-button" onClick={onLeave} type="button">Sair da partida</button>
        <div className="online-match-title">
          <strong>{self?.displayName ?? "Você"} · {opponent?.displayName ?? "Aguardando adversário"}</strong>
          <div className="online-score" aria-label="Placar da partida">
            <div className="online-score-row" data-testid="online-score-self">
              <span className="online-score-serve" aria-label={score.servingPlayer === localPlayerId ? "Seu saque" : undefined} />
              <span className="online-score-name" title={self?.displayName ?? "Você"}>{(self?.displayName ?? "Você").slice(0, 3)}</span>
              <strong>{score.sets[ownScoreIndex]} {score.games[ownScoreIndex]}</strong>
              <strong className="score-points">{score.points[ownScoreIndex]}</strong>
            </div>
            <div className="online-score-row" data-testid="online-score-opponent">
              <span className="online-score-serve" aria-label={score.servingPlayer !== localPlayerId ? "Saque do adversário" : undefined} />
              <span className="online-score-name" title={opponent?.displayName ?? "Adversário"}>{(opponent?.displayName ?? "Adv").slice(0, 3)}</span>
              <strong>{score.sets[opponentScoreIndex]} {score.games[opponentScoreIndex]}</strong>
              <strong className="score-points">{score.points[opponentScoreIndex]}</strong>
            </div>
          </div>
          {score.phase === "playing"
            ? <span>Saque {score.serveSide === "deuce" ? "Deuce" : "Ad"}: {score.servingPlayer === localPlayerId ? "você" : opponent?.displayName}</span>
            : <span>{score.winner
              ? `Vencedor: ${score.winner === localPlayerId ? self?.displayName : opponent?.displayName}`
              : `Próximo ponto em ${Math.ceil(score.intervalRemainingMs / 1_000)} s`}</span>}
        </div>
      </header>
      <div className={isLowStamina ? "online-stamina is-low" : "online-stamina"} aria-label={`Stamina ${Math.round(stamina)} por cento${isLowStamina ? ", baixa" : ""}`}>
          <span>Stamina</span><strong>{Math.round(stamina)}%</strong>
          <div role="progressbar" aria-label="Stamina" aria-valuemin={0} aria-valuemax={trainingDefaults.player.staminaMax} aria-valuenow={stamina} aria-valuetext={`${Math.round(stamina)}%${isLowStamina ? ", baixa" : ""}`}>
            <i style={{ width: `${Math.max(0, Math.min(100, stamina))}%` }} />
          </div>
        </div>
      <div className="online-match-hint" role="status">
        <span>WASD mover</span><span>Shift correr</span><span>Mouse mirar</span>
        <span>Esquerdo · backhand</span><span>Direito · forehand</span><span>Meio · smash</span>{room.state.powersEnabled && <span>Teclas 1-3: poderes</span>}
      </div>
      {room.state.powersEnabled && <PowerHud abilities={abilities} cooldowns={abilityCooldowns} energy={energy} stamina={stamina}/>}
      {room.state.timeSlowOwner && <div className="time-slow-announcement" role="status">TIME SLOW · {room.state.timeSlowOwner === localPlayerId ? "VOCÊ ATIVOU" : `${opponent?.displayName ?? "ADVERSÁRIO"} ATIVOU`}</div>}
      {abilityNotice && abilityNotice.id !== "timeSlow" && <div className="online-ability-notice" role="status"><PowerIcon id={abilityNotice.id}/>{abilityNotice.label}</div>}
      <output className="sr-only" data-testid="online-player-positions" aria-label="Posições sincronizadas dos jogadores">
        {players.map((player) => `${player.id}:${player.x.toFixed(2)},${player.z.toFixed(2)}`).join("|")}
      </output>
      {phase === "reconnecting" && (
        <div className="online-match-winner" role="status">
          Partida pausada. Aguardando reconexão por até 30 segundos.
        </div>
      )}
      {phase === "interrupted" && (
        <div className="online-match-winner" role="status">
          Partida interrompida: o adversário saiu da sala. O resultado não será contabilizado.
        </div>
      )}
      {hitQuality && !["serve_fault", "net", "out", "double_bounce"].includes(ball.event) && (
        <div className={`online-hit-quality is-${hitQuality.toLowerCase()}`} role="status">
          {hitQuality === "Perfect" ? "PERFEITO" : hitQuality === "Good" ? "BOM" : "ERRO"}
        </div>
      )}
      {chargeRatio > 0 && (
        <div
          ref={chargeReadout}
          data-power-serve={!ball.active && score.servingPlayer === localPlayerId && chargeRatio >= 0.85}
          className={chargeKind === "smash" ? "online-charge-readout is-smash" : "online-charge-readout"}
          role="progressbar"
          aria-label="Força do golpe"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(chargeRatio * 100)}
          aria-valuetext={`${Math.round(chargeRatio * 100)}%`}
        >
          <span
            className="online-charge-ring"
            aria-hidden="true"
            style={{
              background: `conic-gradient(from -90deg, ${chargeStartColor} 0deg, ${chargeColor} ${chargeRatio * 360}deg, #ffffff3d ${chargeRatio * 360}deg 360deg)`,
              filter: `drop-shadow(0 0 ${5 + chargeRatio * 12}px ${chargeColor})`,
            }}
          />
        </div>
      )}
      {["serve_fault", "net", "out", "double_bounce"].includes(ball.event) && (
        <div key={ball.event} className={`online-ball-event is-${ball.event}`} role="status">
          {ball.event === "serve_fault"
            ? "FALTA"
            : ball.event === "net"
              ? "NA REDE"
              : ball.event === "out"
                ? "FORA"
                : ball.event === "double_bounce"
                  ? "DOIS QUIQUES"
                  : "QUIQUE"}
        </div>
      )}
      {score.winner && <div className="online-match-winner" role="status">Partida encerrada · {score.winner === localPlayerId ? self?.displayName : opponent?.displayName} venceu</div>}
    </main>
  );
}

function GameplayCameraRig({ viewSign }: { viewSign: 1 | -1 }) {
  const { camera } = useThree();

  useLayoutEffect(() => {
    applyGameplayCamera(camera, viewSign);
  }, [camera, viewSign]);

  return null;
}

function MatchCourt({ onAimChange, canRotateAds }: { canRotateAds: () => boolean; onAimChange: (point: THREE.Vector3) => void }) {
  const halfWidth = court.singlesWidth / 2;
  const halfLength = court.length / 2;
  const service = court.serviceLineDistance;
  const textureSize = isE2EFastRender ? 256 : 1024;
  const clayTexture = useMemo(() => createCourtSurfaceTexture("clay", textureSize), [textureSize]);
  const runoffTexture = useMemo(() => createCourtSurfaceTexture("runoff", textureSize), [textureSize]);
  useEffect(() => () => {
    clayTexture.dispose();
    runoffTexture.dispose();
  }, [clayTexture, runoffTexture]);



  const line = (x: number, z: number, width: number, depth: number, key: string) => (
    <mesh key={key} position={[x, 0.012, z]}>
      <boxGeometry args={[width, 0.018, depth]} />
      <meshBasicMaterial color="#fff1dc" />
    </mesh>
  );

  return (
    <group>
      <mesh position={[0, -0.07, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[
          court.singlesWidth + court.sideRunoff * 2 + 9,
          court.length + court.baselineRunoff * 2 + 9,
        ]} />
        <meshStandardMaterial color="#ffffff" map={runoffTexture} roughness={1} />
      </mesh>
      <mesh position={[0, -0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[court.singlesWidth, court.length]} />
        <meshStandardMaterial color="#ffffff" map={clayTexture} roughness={0.98} />
      </mesh>
      <mesh
        position={[0, -0.012, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        onPointerMove={(event) => onAimChange(event.point)}
      >
        <planeGeometry args={[court.singlesWidth, court.length]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {line(0, -halfLength, court.singlesWidth, 0.05, "baseline-far")}
      {line(0, halfLength, court.singlesWidth, 0.05, "baseline-near")}
      {line(-halfWidth, 0, 0.05, court.length, "sideline-left")}
      {line(halfWidth, 0, 0.05, court.length, "sideline-right")}
      {line(0, -service, court.singlesWidth, 0.04, "service-far")}
      {line(0, service, court.singlesWidth, 0.04, "service-near")}
      {line(0, 0, 0.04, service * 2, "center")}
      <CourtNet width={court.singlesWidth + 0.6} height={court.netHeight} />
      <CourtStands canRotateAds={canRotateAds} halfWidth={halfWidth} halfLength={halfLength} showAudience={!isE2EFastRender} />
    </group>
  );
}

function FlashDashTrail({ effect, viewSign }: { effect: { fromX: number; fromZ: number; toX: number; toZ: number }; viewSign: number }) {
  const start = new THREE.Vector3(effect.fromX * viewSign, 0.7, effect.fromZ * viewSign);
  const end = new THREE.Vector3(effect.toX * viewSign, 0.7, effect.toZ * viewSign);
  const direction = end.clone().sub(start);
  const length = Math.max(0.15, direction.length());
  const rotation = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  const material = useRef<THREE.MeshBasicMaterial>(null);
  const flare = useRef<THREE.Mesh>(null);
  const elapsed = useRef(0);
  useFrame((_, delta) => {
    elapsed.current += delta;
    const fade = Math.max(0, 1 - elapsed.current / 0.42);
    if (material.current) material.current.opacity = 0.82 * fade;
    flare.current?.scale.setScalar(fade * 0.21);
  });
  return <>
    <mesh ref={flare} position={end}><sphereGeometry args={[1, 12, 8]}/><meshBasicMaterial color="#bafaff" transparent opacity={0.8} depthWrite={false}/></mesh>
    <mesh position={start.add(end).multiplyScalar(0.5)} quaternion={rotation} renderOrder={5}>
    <cylinderGeometry args={[0.045, 0.11, length, 8, 1, true]} />
    <meshBasicMaterial ref={material} color="#54dcff" transparent opacity={0.72} depthWrite={false} />
    </mesh>
  </>;
}

function MatchBallModel({ ball, viewSign }: { ball: Props["ball"]; viewSign: number }) {
  const mesh = useRef<THREE.Mesh>(null);
  const shadow = useRef<THREE.Mesh>(null);
  const shadowMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const landingMarker = useRef<THREE.Mesh>(null);
  const interpolator = useRef(new BallInterpolator());
  const trailSamples = useRef<BallTrailSample[]>([]);
  const lastTrailSampleAt = useRef(0);
  const trailGeometry = useMemo(() => createBallTrailGeometry(), []);
  const trailMaterial = useMemo(() => createBallTrailMaterial(), []);
  const { camera } = useThree();
  const initialPosition = useMemo(
    () => [ball.x * viewSign, ball.y, ball.z * viewSign] as [number, number, number],
    [],
  );
  useLayoutEffect(() => {
    interpolator.current.push({
      active: ball.active,
      serverTick: ball.serverTick,
      position: { x: ball.x, y: ball.y, z: ball.z },
      velocity: { x: ball.vx, y: ball.vy, z: ball.vz },
    }, performance.now());
  }, [ball]);

  useEffect(() => () => {
    trailGeometry.dispose();
    trailMaterial.dispose();
  }, [trailGeometry, trailMaterial]);

  useFrame(() => {
    const object = mesh.current;
    if (!object) return;
    const position = interpolator.current.sample(
      performance.now(),
      2,
      trainingDefaults.physics.gravity.y,
    );
    const latest = interpolator.current.getLatest();
    if (!position || !latest?.active) {
      trailSamples.current.length = 0;
      trailGeometry.setDrawRange(0, 0);
      lastTrailSampleAt.current = 0;
      if (landingMarker.current) landingMarker.current.visible = false;
      return;
    }
    object.position.set(position.x * viewSign, position.y, position.z * viewSign);
    if (shadow.current) {
      shadow.current.position.set(position.x * viewSign, 0.012, position.z * viewSign);
      shadow.current.scale.setScalar(Math.max(0.35, 1 - Math.max(0, position.y) * 0.08));
      if (shadowMaterial.current) {
        shadowMaterial.current.opacity = Math.max(0.07, 0.22 - Math.max(0, position.y) * 0.022);
      }
    }

    const landing = predictOnlineBallLanding(position, latest.velocity);
    if (landingMarker.current) {
      landingMarker.current.visible = Boolean(landing);
      if (landing) {
        landingMarker.current.position.set(landing.x * viewSign, 0.02, landing.z * viewSign);
      }
    }

    const nowSeconds = performance.now() / 1_000;
    if (nowSeconds - lastTrailSampleAt.current >= trainingDefaults.ball.trailSampleIntervalSeconds) {
      appendBallTrailSample(trailSamples.current, {
        position: {
          x: position.x * viewSign,
          y: position.y,
          z: position.z * viewSign,
        },
        timeSeconds: nowSeconds,
      }, trainingDefaults.ball.trailLifetimeSeconds, MAX_BALL_TRAIL_POINTS);
      lastTrailSampleAt.current = nowSeconds;
    }
    tintTrail(trailMaterial, ball.curved, ball.poisoned);
    updateBallTrailGeometry(
      trailGeometry,
      trailSamples.current,
      camera.position,
      trainingDefaults.ball.trailWidthMeters,
      trainingDefaults.ball.trailLifetimeSeconds,
      getBallTrailStrength(
        Math.hypot(latest.velocity.x, latest.velocity.y, latest.velocity.z),
        trainingDefaults.ball.initialSpeed,
      ),
    );
  });

  return (
    <>
      <mesh
        geometry={trailGeometry}
        material={trailMaterial}
        visible={ball.active}
        renderOrder={1}
        frustumCulled={false}
      />
      <mesh ref={mesh} visible={ball.active} position={initialPosition} castShadow>
        <sphereGeometry args={[0.14, 18, 14]} />
        <meshStandardMaterial color={ball.poisoned ? "#72f27b" : "#e6fb46"} emissive={ball.poisoned ? "#36d84d" : "#d8ff1b"} emissiveIntensity={0.72} roughness={0.42} />
      </mesh>
      <mesh
        ref={shadow}
        visible={ball.active}
        position={[initialPosition[0], 0.012, initialPosition[2]]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <circleGeometry args={[0.28, 24]} />
        <meshBasicMaterial ref={shadowMaterial} color="#101b1a" transparent opacity={0.22} depthWrite={false} />
      </mesh>
      <mesh
        ref={landingMarker}
        visible={false}
        position={[0, 0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={3}
      >
        <ringGeometry args={[0.21, 0.34, 32]} />
        <meshBasicMaterial color="#55f2e6" transparent opacity={0.92} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}

function MatchPlayerModel({
  recovering,
  ball,
  player,
  viewSign,
  local,
  predictor,
  advanceLocalPrediction,
  serverTick,
  color,
}: {
  ball: Props["ball"];
  player: MatchPlayer;
  viewSign: number;
  recovering: boolean;
  local: boolean;
  predictor?: MovementPredictor;
  advanceLocalPrediction?: (deltaSeconds: number) => void;
  serverTick: number;
  color: string;
}) {
  const group = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const racket = useRef<THREE.Group>(null);
  const playerInterpolator = useRef(new OnlinePlayerInterpolator());
  const upper = useRef<THREE.Mesh>(null);
  const lower = useRef<THREE.Mesh>(null);
  const stroke = useRef({ tick: -1, target: new THREE.Vector3() });
  const arm = useMemo(() => ({
    shoulder: new THREE.Vector3(), hand: new THREE.Vector3(), elbow: new THREE.Vector3(),
    axis: new THREE.Vector3(0, 1, 0), direction: new THREE.Vector3(),
    grip: getRacketGripOffset(trainingDefaults.racket.modelScale),
  }), []);
  const elapsedSeconds = useRef(0);
  const serverTickSample = useRef({ tick: serverTick, receivedAt: performance.now() });
  const mascotBodyGeometry = useMemo(createBeanBodyGeometry, []);
  const mascotFaceGeometry = useMemo(createBeanFaceGeometry, []);
  const mascotFaceRimGeometry = useMemo(createBeanFaceRimGeometry, []);
  const mascotEyeGeometry = useMemo(createBeanEyeGeometry, []);
  const mascotHeadbandGeometry = useMemo(createBeanHeadbandGeometry, []);
  const mascotHeadbandTexture = useMemo(createTerryclothTexture, []);
  const mascotShoeGeometry = useMemo(createBeanShoeGeometry, []);
  const mascotShoeSoleGeometry = useMemo(createBeanShoeSoleGeometry, []);
  const mascotPalmGeometry = useMemo(createMascotPalmGeometry, []);
  const mascotFingerGeometry = useMemo(createMascotFingerGeometry, []);
  const nameTagTexture = useMemo(() => createPlayerNameTagTexture(player.displayName, color), [player.displayName, color]);
  const faceRimColor = useMemo(() => new THREE.Color(color).multiplyScalar(0.68), [color]);
  const targetX = player.x * viewSign;
  const targetZ = player.z * viewSign;
  const stepDistance = useRef(0);
  const initialPrediction = local ? predictor?.getSnapshot().position : undefined;
  const initialX = initialPrediction?.x ?? player.x * viewSign;
  const initialZ = initialPrediction?.z ?? player.z * viewSign;

  useEffect(() => {
    if (serverTick >= serverTickSample.current.tick) {
      const receivedAtMs = performance.now();
      serverTickSample.current = { tick: serverTick, receivedAt: receivedAtMs };
      if (!local) {
        playerInterpolator.current.push(serverTick, { x: targetX, z: targetZ }, receivedAtMs);
      }
    }
  }, [local, serverTick, targetX, targetZ]);

  useEffect(() => () => {
    nameTagTexture.dispose();
    mascotBodyGeometry.dispose();
    mascotFaceGeometry.dispose();
    mascotFaceRimGeometry.dispose();
    mascotEyeGeometry.dispose();
    mascotHeadbandGeometry.dispose();
    mascotHeadbandTexture.dispose();
    mascotShoeGeometry.dispose();
    mascotShoeSoleGeometry.dispose();
    mascotPalmGeometry.dispose();
    mascotFingerGeometry.dispose();
  }, [
    nameTagTexture,
    mascotBodyGeometry,
    mascotFaceGeometry,
    mascotFaceRimGeometry,
    mascotEyeGeometry,
    mascotHeadbandGeometry,
    mascotHeadbandTexture,
    mascotShoeGeometry,
    mascotShoeSoleGeometry,
    mascotPalmGeometry,
    mascotFingerGeometry,
  ]);

  useFrame((_, delta) => {
    const object = group.current;
    if (!object) return;
    if (local) advanceLocalPrediction?.(delta);
    const previousX = object.position.x;
    const previousZ = object.position.z;
    const prediction = local ? predictor?.getSnapshot().position : undefined;
    const nextX = prediction?.x ?? player.x * viewSign;
    const nextZ = prediction?.z ?? player.z * viewSign;
    if (local) {
      object.position.x = nextX;
      object.position.z = nextZ;
    } else {
      const interpolated = playerInterpolator.current.sample(performance.now());
      object.position.x = interpolated?.x ?? targetX;
      object.position.z = interpolated?.z ?? targetZ;
    }

    const traveled = Math.hypot(object.position.x - previousX, object.position.z - previousZ);
    if (local && traveled > 0.001 && traveled < 1) {
      stepDistance.current += traveled;
      if (stepDistance.current >= 1.35) {
        stepDistance.current %= 1.35;
        playStep();
      }
    }
    const swingDurationTicks = Math.ceil(trainingDefaults.racket.swingDurationSeconds * 60);
    const progress = player.swingType
      ? getSwingAnimationProgress(
        player.swingStartTick,
        serverTickSample.current.tick,
        performance.now() - serverTickSample.current.receivedAt,
        swingDurationTicks,
      )
      : 1;
    elapsedSeconds.current += delta;
    const movement = getOnlineAnimationMovement(
      object.position.x - previousX,
      object.position.z - previousZ,
      delta,
      trainingDefaults.player.sprintSpeed,
    );
    const facing = local ? 1 : -1;
    const kind = player.swingType === "backhand" ? "regular" : player.swingType;
    if (kind === "regular" && stroke.current.tick !== player.swingStartTick) {
      stroke.current.tick = player.swingStartTick;
      const reach = trainingDefaults.racket.contactReach;
      stroke.current.target.set(
        THREE.MathUtils.clamp((ball.x - player.x) * viewSign * facing, reach.minX, reach.maxX),
        THREE.MathUtils.clamp(ball.y, reach.minY, reach.maxY),
        THREE.MathUtils.clamp((ball.z - player.z) * viewSign * facing, reach.minZ, reach.maxZ),
      );
    }
    const target = stroke.current.target;
    const side = player.swingType === "backhand" ? "backhand" : "forehand";
    const pose = calculateCharacterPose(trainingDefaults.player.animation, {
      elapsedSeconds: elapsedSeconds.current,
      movement: { x: facing * movement.x, z: facing * movement.z },
      ...(kind === "regular" ? { swingSide: side, contactHeight: target.y } : {}),
      sprinting: player.sprinting,
      actionPhase: "grounded",
      jumpHeight: 0,
      diveProgress: 0,
      chargeRatio: player.swingChargeRatio * THREE.MathUtils.smoothstep(progress, 0, 0.25),
      ...(kind ? { swingProgress: progress, swingKind: kind } : {}),
    });
    if (torso.current) {
      torso.current.position.set(pose.bodyPosition.x, 0.88 + pose.bodyPosition.y, pose.bodyPosition.z);
      torso.current.rotation.set(pose.bodyRotation.x, pose.bodyRotation.y, pose.bodyRotation.z);
    }
    if (leftArm.current) {
      leftArm.current.rotation.set(
        pose.leftArmRotationX,
        0,
        -0.45 + pose.leftArmRotationZ,
      );
    }
    if (leftLeg.current) {
      leftLeg.current.rotation.set(pose.leftLegRotationX, 0, -0.12 + pose.leftLegRotationZ);
    }
    if (rightLeg.current) {
      rightLeg.current.rotation.set(pose.rightLegRotationX, 0, 0.12 + pose.rightLegRotationZ);
    }

    const racketObject = racket.current;
    if (!racketObject) return;
    const racketPose = calculateGuardedPose(trainingDefaults.racket.animation, {
      chargeRatio: player.swingChargeRatio * THREE.MathUtils.smoothstep(progress, 0, 0.25),
      ...(kind === "regular" ? { strokeSide: side, contactTarget: target } : {}),
      ...(kind ? { swingProgress: progress, kind } : {}),
    });
    racketObject.position.copy(racketPose.position);
    racketObject.rotation.set(racketPose.rotation.x, racketPose.rotation.y, racketPose.rotation.z);
    if (torso.current && upper.current && lower.current) {
      const { shoulder, elbow, hand, grip, axis, direction } = arm;
      shoulder.set(0.49, -0.05, -0.04).applyQuaternion(torso.current.quaternion).add(torso.current.position);
      hand.copy(grip).applyQuaternion(racketObject.quaternion).add(racketObject.position);
      placeRacketElbow(elbow, shoulder, hand);
      const align = (mesh: THREE.Mesh, a: THREE.Vector3, b: THREE.Vector3) => {
        mesh.position.lerpVectors(a, b, 0.5);
        mesh.scale.y = direction.subVectors(b, a).length() / 0.36;
        mesh.quaternion.setFromUnitVectors(axis, direction.normalize());
      };
      align(upper.current, shoulder, elbow);
      align(lower.current, elbow, hand);
    }
  });

  return (
    <group ref={group} position={[initialX, 0, initialZ]} rotation={[0, getOnlineFacingYaw(local), 0]}>
      {recovering && <RecoveryPulse />}
      <sprite name="online-player-name" position={[0, 2.2, 0]} scale={[2.3, 0.44, 1]}>
        <spriteMaterial map={nameTagTexture} transparent depthWrite={false} />
      </sprite>
      {player.poisoned && <group position={[0, 2.62, 0]}>
        <mesh><sphereGeometry args={[0.16, 12, 10]} /><meshBasicMaterial color="#e2f5c5" /></mesh>
        <mesh position={[-0.06, 0.02, -0.13]}><sphereGeometry args={[0.035, 8, 6]} /><meshBasicMaterial color="#33452d" /></mesh>
        <mesh position={[0.06, 0.02, -0.13]}><sphereGeometry args={[0.035, 8, 6]} /><meshBasicMaterial color="#33452d" /></mesh>
      </group>}
      <group ref={torso} position={[0, 0.88, 0]}>
        <mesh name="online-mascot-bean-body" geometry={mascotBodyGeometry} castShadow receiveShadow>
          <meshStandardMaterial color={player.poisoned ? "#83c875" : color} roughness={0.72} emissive={color} emissiveIntensity={local ? 0.08 : 0.035} />
        </mesh>
        <mesh name="online-mascot-headband" geometry={mascotHeadbandGeometry} position={[0, 0.68, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#fffaf0" map={mascotHeadbandTexture} roughness={0.96} side={THREE.DoubleSide} />
        </mesh>
        <mesh name="online-mascot-face-rim" geometry={mascotFaceRimGeometry} position={[-0.045, 0.39, -0.455]} castShadow>
          <meshStandardMaterial color={faceRimColor} roughness={0.78} />
        </mesh>
        <mesh name="online-mascot-face-panel" geometry={mascotFaceGeometry} position={[-0.045, 0.39, -0.495]} castShadow>
          <meshStandardMaterial color="#fffaf0" roughness={0.58} />
        </mesh>
        <mesh name="online-mascot-eye" geometry={mascotEyeGeometry} position={[-0.145, 0.4, -0.543]} castShadow>
          <meshStandardMaterial color="#10171c" roughness={0.2} />
        </mesh>
        <mesh name="online-mascot-eye" geometry={mascotEyeGeometry} position={[0.055, 0.4, -0.543]} castShadow>
          <meshStandardMaterial color="#10171c" roughness={0.2} />
        </mesh>
      </group>
      <group ref={leftArm} position={[-0.49, 0.83, 0.02]} rotation={[0, 0, -0.45]}>
        <mesh position={[0, -0.16, 0]} castShadow>
          <capsuleGeometry args={[0.105, 0.23, 4, 8]} />
          <meshStandardMaterial color={color} roughness={0.72} />
        </mesh>
      </group>
      <mesh ref={upper} castShadow>
        <capsuleGeometry args={[0.1, 0.18, 5, 10]} />
        <meshStandardMaterial color={color} roughness={0.72} />
      </mesh>
      <mesh ref={lower} castShadow>
        <capsuleGeometry args={[0.085, 0.2, 5, 10]} />
        <meshStandardMaterial color={color} roughness={0.72} />
      </mesh>
      {[-0.22, 0.22].map((x, index) => {
        return (
        <group
          key={`online-mascot-leg-${index}`}
          ref={index === 0 ? leftLeg : rightLeg}
          position={[x, 0.25, 0.06]}
          rotation={[0, 0, index === 0 ? -0.12 : 0.12]}
        >
          <mesh position={[0, -0.075, 0]} castShadow>
            <capsuleGeometry args={[0.115, 0.18, 4, 8]} />
            <meshStandardMaterial color="#f4eee0" roughness={0.85} />
          </mesh>
          <TennisShoe
            geometry={mascotShoeGeometry}
            soleGeometry={mascotShoeSoleGeometry}
            side={index === 0 ? "left" : "right"}
            shoeName="online-mascot-tennis-shoe"
            position={[0, -0.15, -0.055]}
          />
        </group>
      ); })}
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.46, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.24} depthWrite={false} />
      </mesh>
      {player.sprinting && (
        <pointLight position={[0, 1.4, 0]} color={color} intensity={1.2} distance={2.4} />
      )}
      <group
        ref={racket}
        position={[
          trainingDefaults.racket.animation.rest.position.x,
          trainingDefaults.racket.animation.rest.position.y,
          trainingDefaults.racket.animation.rest.position.z,
        ]}
        rotation={[
          trainingDefaults.racket.animation.rest.rotation.x,
          trainingDefaults.racket.animation.rest.rotation.y,
          trainingDefaults.racket.animation.rest.rotation.z,
        ]}
      >
        <OnlineRacketModel
          playerColor={color}
          swingType={player.swingType}
          palmGeometry={mascotPalmGeometry}
          fingerGeometry={mascotFingerGeometry}
        />
      </group>
    </group>
  );
}

function createPlayerNameTagTexture(displayName: string, color: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 96;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D context is unavailable");
  context.fillStyle = "rgba(12, 36, 32, 0.86)";
  context.beginPath();
  context.roundRect(3, 3, 506, 90, 44);
  context.fill();
  context.strokeStyle = color;
  context.lineWidth = 7;
  context.stroke();
  context.fillStyle = "#fffdf4";
  context.font = "700 46px 'Segoe UI', sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  const fittedName = displayName.length > 18 ? `${displayName.slice(0, 17)}…` : displayName;
  context.fillText(fittedName, 256, 49, 450);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function OnlineRacketModel({
  playerColor,
  swingType,
  palmGeometry,
  fingerGeometry,
}: {
  playerColor: string;
  swingType: MatchPlayer["swingType"];
  palmGeometry: THREE.BufferGeometry;
  fingerGeometry: THREE.BufferGeometry;
}) {
  const frame = useMemo(createRacketFrameGeometry, []);
  const accent = useMemo(createRacketAccentGeometry, []);
  const strings = useMemo(createRacketStringGeometry, []);
  const leftThroat = useMemo(() => createRacketThroatGeometry(-1), []);
  const rightThroat = useMemo(() => createRacketThroatGeometry(1), []);
  const handle = useMemo(createRacketHandleGeometry, []);
  const gripWrap = useMemo(createRacketGripWrapGeometry, []);
  const buttCap = useMemo(createRacketButtCapGeometry, []);
  const scale = trainingDefaults.racket.modelScale;
  const gripOffset = useMemo(() => getRacketGripOffset(scale), [scale]);

  useEffect(() => () => {
    frame.dispose();
    accent.dispose();
    strings.dispose();
    leftThroat.dispose();
    rightThroat.dispose();
    handle.dispose();
    gripWrap.dispose();
    buttCap.dispose();
  }, [frame, accent, strings, leftThroat, rightThroat, handle, gripWrap, buttCap]);

  return (
    <>
      <mesh
        name="online-mascot-grip-palm"
        geometry={palmGeometry}
        position={[gripOffset.x, gripOffset.y + 0.04, gripOffset.z + 0.05]}
        castShadow
      >
        <meshStandardMaterial color={playerColor} roughness={0.72} />
      </mesh>
      {[-0.045, -0.012, 0.021, 0.054].map((x, index) => (
        <mesh
          name="online-mascot-grip-finger"
          key={`online-grip-finger-${index}`}
          geometry={fingerGeometry}
                position={[gripOffset.x + x, gripOffset.y + 0.065 - index * 0.031, gripOffset.z + 0.052]}
                rotation={[0, 0, 0]}
          castShadow
        >
          <meshStandardMaterial color={playerColor} roughness={0.72} />
        </mesh>
      ))}
      <mesh
        name="online-mascot-grip-thumb"
        geometry={fingerGeometry}
        position={[gripOffset.x + 0.09, gripOffset.y + 0.02, gripOffset.z + 0.06]}
        rotation={[0, 0, -0.86]}
        castShadow
      >
        <meshStandardMaterial color={playerColor} roughness={0.72} />
      </mesh>
      <group scale={scale}>
        <mesh geometry={frame} castShadow receiveShadow>
          <meshStandardMaterial
            color={swingType === "smash" ? "#ff304d" : "#263b32"}
            emissive={swingType === "smash" ? "#ff203e" : "#000000"}
            emissiveIntensity={swingType === "smash" ? 0.28 : 0}
            roughness={0.34}
            metalness={0.28}
          />
        </mesh>
        <mesh geometry={accent} position={[0, 0, 0.066]} castShadow>
        <meshStandardMaterial color="#cafa12" roughness={0.38} metalness={0.12} />
        </mesh>
        <mesh geometry={strings} position={[0, 0, 0.076]} frustumCulled={false}>
          <meshBasicMaterial color="#fff4d7" side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
        <mesh geometry={leftThroat} castShadow>
          <meshStandardMaterial color="#263b32" roughness={0.32} metalness={0.25} />
        </mesh>
        <mesh geometry={rightThroat} castShadow>
          <meshStandardMaterial color="#263b32" roughness={0.32} metalness={0.25} />
        </mesh>
        <mesh geometry={handle} position={[0, -0.8, 0.02]} castShadow>
          <meshStandardMaterial color="#333b35" roughness={0.62} />
        </mesh>
        <mesh geometry={gripWrap} position={[0, 0, 0.02]} castShadow>
          <meshStandardMaterial color="#ddd5bd" roughness={0.94} />
        </mesh>
        <mesh geometry={buttCap} position={[0, -1.08, 0.02]} castShadow>
          <meshStandardMaterial color="#293a32" roughness={0.52} />
        </mesh>
      </group>
    </>
  );
}

function ChargeIndicatorFollower({
  player,
  predictor,
  viewSign,
  target,
}: {
  player: MatchPlayer | undefined;
  predictor: MovementPredictor;
  viewSign: number;
  target: { current: HTMLDivElement | null };
}) {
  const { camera, size } = useThree();
  const projected = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const element = target.current;
    if (!element) return;
    if (!player) {
      element.style.visibility = "hidden";
      return;
    }
    const position = predictor.getSnapshot().position;
    projected.set(position.x * viewSign + 0.86, 1.38, position.z * viewSign);
    projected.project(camera);
    if (!isProjectedPointVisible(projected.x, projected.y, projected.z)) {
      element.style.visibility = "hidden";
      return;
    }
    const screenPosition = projectToViewport(projected.x, projected.y, size.width, size.height);
    if (!screenPosition) {
      element.style.visibility = "hidden";
      return;
    }
    element.style.left = `${screenPosition.x}px`;
    element.style.top = `${screenPosition.y}px`;
    element.style.visibility = "visible";
  });

  return null;
}

function isPrivateState(value: unknown): value is {
  endsSwapped?: boolean;
  ackSeq: number;
  stamina: number;
  position: { x: number; z: number };
  serverTick: number;
  energy: number;
  cooldownMs: number[];
  abilityCooldowns: Record<string, number>;
} {
  if (typeof value !== "object" || value === null) return false;
  return "ackSeq" in value && typeof value.ackSeq === "number" &&
    "stamina" in value && typeof value.stamina === "number" &&
    "position" in value && isPosition(value.position) &&
    "serverTick" in value && typeof value.serverTick === "number" &&
    "energy" in value && typeof value.energy === "number" &&
    "abilityCooldowns" in value && typeof value.abilityCooldowns === "object" && value.abilityCooldowns !== null &&
    Object.values(value.abilityCooldowns).every((cooldown) => typeof cooldown === "number" && Number.isFinite(cooldown) && cooldown >= 0) &&
    "cooldownMs" in value && Array.isArray(value.cooldownMs) &&
    value.cooldownMs.every((cooldown) => typeof cooldown === "number" && Number.isFinite(cooldown) && cooldown >= 0);
}

function isDashAbilityMessage(value: unknown): value is { ability: "flashDash"; fromX: number; fromZ: number; toX: number; toZ: number } {
  if (typeof value !== "object" || value === null || !("ability" in value) || value.ability !== "flashDash") return false;
  const record = value as Record<string, unknown>;
  return ["fromX", "fromZ", "toX", "toZ"].every((key) => typeof record[key] === "number" && Number.isFinite(record[key]));
}

function getAbilityId(value: unknown): string | null {
  if (typeof value !== "object" || value === null || !("ability" in value)) return null;
  const id = value.ability;
  return id === "curveShot" || id === "timeSlow" || id === "recovery" || id === "flashDash" || id === "poisonShot" ? id : null;
}

function isPosition(value: unknown): value is { x: number; z: number } {
  if (typeof value !== "object" || value === null) return false;
  return "x" in value && typeof value.x === "number" && Number.isFinite(value.x) &&
    "z" in value && typeof value.z === "number" && Number.isFinite(value.z);
}

function isHitQualityMessage(value: unknown): value is { quality: "Perfect" | "Good" | "Miss"; stroke?: string } {
  if (!value || typeof value !== "object") return false;
  if ("stroke" in value && typeof value.stroke !== "string") return false;
  const quality = (value as { quality?: unknown }).quality;
  return quality === "Perfect" || quality === "Good" || quality === "Miss";
}
