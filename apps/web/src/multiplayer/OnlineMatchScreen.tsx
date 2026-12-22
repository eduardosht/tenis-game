import { GameErrorDialog } from "../game/GameErrorDialog";
import "./match-feedback.css";
import { applyBeanPose, BeanModel, createBeanRig } from "../game/BeanModel";
import { createBeanPoseSolver } from "../game/bean-pose";
import { reportBeanMotion } from "./online-motion-test";
import { privateStateFor } from "./private-state";
import { isE2EFastRender } from "../game/render-mode";
import { createQualityMonitor, visibleSeats } from "./match-rendering";
import { RenderStats } from "../game/RenderStats";
import { PowerHud, PowerIcon, RecoveryPulse } from "../game/PowerHud";
import { ControlsHelp } from "../game/ControlsHelp";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import { trainingDefaults } from "@tennis-duel/game-config";
import { CourtStands, createCourtSurfaceTexture } from "../game/Court";
import { CourtNet } from "../game/CourtNet";
import { applyGameplayCamera, BASELINE_CAMERA_OFFSET, GAMEPLAY_CAMERA } from "../game/gameplay-camera";
import { getMovementCommand } from "./movement-input";
import { createLocalMovementView, MovementPredictor } from "./movement-predictor";
import { OnlinePlayerInterpolator } from "./online-player-interpolation";
import { createOnlineStroke, ONLINE_BALL_RADIUS } from "./online-stroke";
import { BALL_DELAY_TICKS, BallInterpolator } from "./ball-interpolation";
import { MatchPing } from "./MatchPing";
import { createServeDribble } from "./serve-dribble";
import { hasOnlineLanding } from "./online-ball-landing";
import { getSwingAnimationProgress } from "./swing-animation";
import {
  createOnlineStride,
  getOnlineFacingYaw,
} from "./online-player-animation";
import { isProjectedPointVisible, projectToViewport } from "./online-charge-indicator";
import { calculateCharacterPose, type CharacterAnimationInput } from "../game/character-animation";
import {
  enterArenaAudio,
  getAbilitySoundCue,
  isPoweredContact,
  playCrowd,
  playCrowdSurprise,
  stopCrowd,
  playStep,
  getHitQualitySoundCue,
  getOnlineBallSoundCue,
  getScoreSoundCues,
  getShotSoundCues,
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
import { calculateGuardedPose } from "../game/racket-animation";

type MatchPlayer = Readonly<{
  id: "player1" | "player2";
  displayName: string;
  color: "blue" | "red";
  ready: boolean;
  x: number;
  z: number;
  jumpHeight: number;
  sprinting: boolean;
  swingType: "" | "regular" | "backhand" | "smash";
  swingStartTick: number;
  swingChargeRatio: number;
  pingMs: number;
  poisoned: boolean;
  ability1: string; ability2: string; ability3: string; ability4: string; ability5: string;
}>;

type Props = Readonly<{
  room: ColyseusRoom;
  localPlayerId: "player1" | "player2";
  phase: "in_progress" | "reconnecting" | "interrupted" | "completed";
  players: readonly MatchPlayer[];
  abilities: [string, string, string, string, string];
  ball: Readonly<{
    active: boolean;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    landingX: number;
    landingZ: number;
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

type HitFeedback = { quality: "Perfect" | "Good" | "Miss"; stroke?: string; chargeRatio?: number };

const court = trainingDefaults.court;
function servePower(ratio: number) {
  const percent = Math.round(ratio * 100);
  return `${percent < 30 ? "Fraco" : percent >= 85 ? "Forte" : "Médio"} · ${percent}%`;
}

function faultLabel(z: number) {
  const depth = Math.abs(z);
  if (depth < court.netClearance) return "Saque na rede";
  if (depth > court.serviceLineDistance - 0.25) return "Saque longo";
  return "Fora da área";
}

const showMatchStats = typeof location !== "undefined" && new URLSearchParams(location.search).has("stats");
const CHARACTER_COLORS = { blue: "#0866DF", red: "#FF644F" } as const;

export function OnlineMatchScreen({ room, localPlayerId, phase, players, abilities, ball, score, isLeaving = false, onLeave }: Props) {
  const ballRef = useRef<THREE.Mesh>(null);
  const [stamina, setStamina] = useState(trainingDefaults.player.staminaMax);
  const [abilityCooldowns, setAbilityCooldowns] = useState<Record<string, number>>({});
  const [flashDashTrail, setFlashDashTrail] = useState<{ fromX: number; fromZ: number; toX: number; toZ: number } | null>(null);
  const [abilityNotice, setAbilityNotice] = useState<{id: string; label: string; owner: string} | null>(null);
  const [chargeRatio, setChargeRatio] = useState(0);
  const [chargeKind, setChargeKind] = useState<"regular" | "backhand" | "smash" | null>(null);
  const [hitQuality, setHitQuality] = useState<HitFeedback | null>(null);
  const [serveCharge, setServeCharge] = useState<number>();
  const [compact, setCompact] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const waiting = phase === "in_progress" && score.phase === "playing" && !ball.active;
  const serving = waiting && score.servingPlayer === localPlayerId;
  const locked = useCallback(() => !room.state.ballActive && room.state.scorePhase === "playing" &&
    room.state.servingPlayer === localPlayerId, [room, localPlayerId]);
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
  const localModel = useRef<THREE.Group>(null);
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
    if (locked() || !isInputStateFresh() || room.state.phase !== "in_progress" || room.state.scorePhase === "match-over") return;
    const movement = getMovementCommand(pressedKeys.current);
    movementPredictor.current.predict(sequence.current, {
      x: movement.direction.x,
      z: movement.direction.z,
      sprint: movement.sprint,
      poisoned: room.state.players.get(room.sessionId)?.poisoned ?? false,
      slowed: !!room.state.timeSlowOwner && room.state.timeSlowOwner !== localPlayerId,
      timeSlow: !!room.state.timeSlowOwner,
    }, Math.min(Math.max(0, deltaSeconds), 1 / 30));
  }, [isInputStateFresh, localPlayerId, room, locked]);

  const canRotateAds = useCallback(() => !room.state.ballActive, [room]);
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
      setAbilityCooldowns(message.abilityCooldowns ?? {});
    });

    const sendMovementInput = () => {
      if (room.state.phase !== "in_progress" || room.state.scorePhase === "match-over") return;
      const movement = locked() ? { direction: { x: 0, z: 0 }, sprint: false } : getMovementCommand(pressedKeys.current);
      return sendInput({
        action: "move",
        direction: movement.direction,
        sprint: movement.sprint,
        aim: aim.current,
      });
    };

    const keyDown = (event: KeyboardEvent) => {
      if (document.querySelector("[data-controls-help-dialog], .game-error-dialog[open]")) return;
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
      if (isInputStateFresh() && ["1", "2", "3", "4", "5"].includes(key) && !event.repeat && room.state.phase === "in_progress") {
        unlockGameAudio();
        event.preventDefault();
        sendInput({ action: "ability", slot: Number(key) - 1 });
      }
      if (!locked() && event.code === "Space" && !event.repeat && isInputStateFresh() &&
        room.state.phase === "in_progress" && room.state.scorePhase === "playing") {
        unlockGameAudio();
        event.preventDefault();
        sendInput({ action: "jump" });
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
      if (room.state.scorePhase !== "playing" || document.querySelector(".game-error-dialog[open]")) return;
      if (!room.state.ballActive && !locked()) return;
      unlockGameAudio();
      if (event.button < 0 || event.button > 2) return;
      if (event.target instanceof Element && event.target.closest(".online-match-header, .controls-help-button, .controls-help-backdrop, [data-controls-help-dialog]")) return;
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
      if (!isInputStateFresh()) return;
      const seq = sendMovementInput();
      if (seq) setStamina(movementPredictor.current.getSnapshot().stamina);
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
      if (id === "flashDash" && owner === localPlayerId) playGameSound("good");
      setAbilityNotice({id, label: labels[id]!, owner});
      window.clearTimeout(noticeTimeout);
      noticeTimeout = window.setTimeout(() => setAbilityNotice(null), 1_000);
      if (id === "flashDash" && isDashAbilityMessage(message)) {
        playCrowdSurprise();
        setFlashDashTrail({ fromX: message.fromX, fromZ: message.fromZ, toX: message.toX, toZ: message.toZ });
        window.clearTimeout(dashTimeout);
        dashTimeout = window.setTimeout(() => setFlashDashTrail(null), 420);
      }
    });
    const removeHitQualityListener = room.onMessage("hitQuality", (message: unknown) => {
      if (!isHitQualityMessage(message)) return;
      const soundCue = getHitQualitySoundCue(message.quality);
      if (soundCue) playGameSound(soundCue, message.stroke);
      if (message.stroke === "serve") setServeCharge(message.chargeRatio);
      setHitQuality(message);
      if (message.quality === "Miss" && chargeStartedAt.current !== null && performance.now() - chargeStartedAt.current > trainingDefaults.shot.maxChargeSeconds * 1_000) {
        chargeStartedAt.current = null;
        chargePointerButton.current = null;
        setChargeRatio(0);
        setChargeKind(null);
      }
      if (hitQualityTimeout.current !== undefined) window.clearTimeout(hitQualityTimeout.current);
      hitQualityTimeout.current = window.setTimeout(() => setHitQuality(null), 1200);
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
  }, [room, sendInput, isInputStateFresh, localPlayerId, abilities, locked]);

  const inArena = !isLeaving && (phase === "in_progress" || phase === "completed");
  useEffect(() => inArena ? enterArenaAudio() : undefined, [inArena]);

  const direction = ball.active ? Math.sign(ball.vz * localViewSign) : 0;
  const poisonedPlayer = players.find(player => player.poisoned)?.id ?? "";
  const slowOwner = room.state.timeSlowOwner;
  const slowDirection = !slowOwner ? 0 : slowOwner === localPlayerId ? -1 : 1;
  const lastShot = useRef({ direction, curved: ball.curved, poisonedPlayer, slowDirection });
  useEffect(() => {
    const shot = { direction, curved: ball.curved, poisoned: ball.poisoned, poisonedPlayer, slowDirection };
    if (phase === "in_progress") {
      for (const cue of getShotSoundCues(lastShot.current, shot)) playGameSound(cue);
      if (isPoweredContact(lastShot.current, shot)) playCrowdSurprise();
    }
    lastShot.current = shot;
  }, [direction, ball.curved, ball.poisoned, poisonedPlayer, slowDirection, phase]);

  useEffect(() => {
    if (ball.event === lastSoundBallEvent.current) return;
    lastSoundBallEvent.current = ball.event;
    if (ball.event === "bounce") rallyBounces.current++;
    const soundCue = getOnlineBallSoundCue(ball.event);
    if (soundCue) playGameSound(soundCue);
  }, [ball.event]);

  useEffect(() => {
    const owner = inArena ? room.state.timeSlowOwner ?? "" : "";
    setGameAudioTimeScale(owner ? 0.2 : 1);
    if (owner && owner !== lastTimeSlowOwner.current) playGameSound("time-slow");
    lastTimeSlowOwner.current = owner;
    return () => setGameAudioTimeScale(1);
  }, [room.state.timeSlowOwner, inArena]);

  useEffect(() => {
    if (ball.event === "waiting" || phase !== "in_progress") setServeCharge(undefined);
    if (phase === "in_progress" && score.phase === "playing" && ball.event !== "serve_fault") return;
    if (phase !== "in_progress") pressedKeys.current.clear();
    setHitQuality(null);
    chargeStartedAt.current = null;
    chargePointerButton.current = null;
    setChargeRatio(0);
    setChargeKind(null);
  }, [phase, score.phase, ball.event]);

  const lastScorePhase = useRef(score.phase);
  useEffect(() => {
    if (phase === "reconnecting" || phase === "interrupted") {
      rallyBounces.current = 0;
      stopCrowd();
    }
    if (score.phase !== lastScorePhase.current && score.phase !== "playing") {
      for (const scoreCue of getScoreSoundCues(score.phase)) playGameSound(scoreCue);
      playCrowd(score.phase, rallyBounces.current);
      rallyBounces.current = 0;
    }
    lastScorePhase.current = score.phase;
  }, [phase, score.phase]);

  const self = playersById.get(localPlayerId);
  const opponent = playersById.get(localPlayerId === "player1" ? "player2" : "player1");
  const lastDirection = useRef(0);
  useLayoutEffect(() => {
    if (direction) lastDirection.current = direction;
  }, [direction]);
  const terminal = ["serve_fault", "net", "out", "double_bounce"].includes(ball.event);
  const wonExchange = score.phase !== "playing" &&
    (ball.event === "double_bounce" ? lastDirection.current < 0 : lastDirection.current > 0);
  const faultByOpponent = ball.event === "serve_fault" && lastDirection.current > 0;
  const serveForce = hitQuality?.stroke === "serve" ? hitQuality.chargeRatio : undefined;
  const contactLabel = hitQuality?.quality === "Perfect" ? "Perfeito" : hitQuality?.quality === "Good" ? "Bom" : "Erro";
  const winnerName = score.winner === localPlayerId ? self?.displayName ?? "Você" : opponent?.displayName ?? "O adversário";
  const ownScoreIndex = localPlayerId === "player1" ? 0 : 1;
  const opponentScoreIndex = 1 - ownScoreIndex;
  const chargeColor = useMemo(() => new THREE.Color("#2582ff")
    .lerp(new THREE.Color("#ff303e"), chargeRatio)
    .getStyle(), [chargeRatio]);
  const chargeStartColor = chargeKind === "smash" ? "#ff8a3d" : "#51c6ff";

  return (
    <main className={`${isLeaving ? "online-match-screen is-leaving" : "online-match-screen"}${abilityNotice?.id === "recovery" && abilityNotice.owner === localPlayerId ? " is-recovering" : ""}${room.state.timeSlowOwner ? " is-time-slow" : ""}`} tabIndex={-1}>
      <Canvas
        shadows={isE2EFastRender ? false : "percentage"}
        dpr={isE2EFastRender ? 0.5 : compact ? 0.85 : [1, 1.5]}
        camera={{ position: [0, GAMEPLAY_CAMERA.position[1], GAMEPLAY_CAMERA.position[2]], fov: GAMEPLAY_CAMERA.fov, near: 0.1, far: 100 }}
        gl={{ antialias: !isE2EFastRender, powerPreference: isE2EFastRender ? "low-power" : "high-performance" }}
      >
        <GameplayCameraRig viewSign={1} />
        <color attach="background" args={["#bfd5d7"]} />
        <fog attach="fog" args={["#bed9d2", 37, 108]} />
        <ambientLight intensity={0.78} />
        <directionalLight position={[-7, 14, 7]} intensity={2} castShadow={!isE2EFastRender} shadow-camera-left={-16} shadow-camera-right={16} shadow-camera-top={16} shadow-camera-bottom={-16} shadow-mapSize={[1024, 1024]} shadow-normalBias={0.025} />
        {!isE2EFastRender && <MatchQuality inFlight={ball.active} onChange={setCompact} />}
        <MatchCourt compact={compact} canRotateAds={canRotateAds} onAimChange={updateAim} />
        <MatchBallModel timeScale={slowOwner ? 0.2 : 1} onStale={setSyncing} mesh={ballRef} ball={ball} viewSign={localViewSign} />
        {flashDashTrail && <FlashDashTrail effect={flashDashTrail} viewSign={localViewSign} />}
        {self && (
          <MatchPlayerModel modelRef={localModel} preparing={serving} phase={phase} serveSide={score.serveSide} ballRef={ballRef} ball={ball} player={self} recovering={abilityNotice?.id === "recovery" && abilityNotice.owner === self.id} viewSign={localViewSign} local predictor={movementPredictor.current} advanceLocalPrediction={advanceLocalPrediction} serverTick={ball.serverTick} color={CHARACTER_COLORS[self.color]} />
        )}
        {opponent && (
          <MatchPlayerModel preparing={waiting && !serving} phase={phase} serveSide={score.serveSide} ballRef={ballRef} ball={ball} player={opponent} recovering={abilityNotice?.id === "recovery" && abilityNotice.owner === opponent.id} viewSign={localViewSign} local={false} serverTick={ball.serverTick} color={CHARACTER_COLORS[opponent.color]} />
        )}
        <ChargeIndicatorFollower model={localModel} target={chargeReadout} />
        {showMatchStats && <RenderStats room={room} />}
      </Canvas>

      <header className="online-match-header">
        <button className="quiet-button" data-ui-sound="back" onClick={onLeave} type="button">Sair da partida</button>
        <div className="online-match-title">
          <strong>{self?.displayName ?? "Você"} · {opponent?.displayName ?? "Aguardando adversário"}</strong>
          <div className="online-score" aria-label="Placar da partida">
            <div className="online-score-row" data-testid="online-score-self">
              <span className="online-score-serve" aria-label={score.servingPlayer === localPlayerId ? "Seu saque" : undefined} />
              <span className="online-score-name" title={self?.displayName ?? "Você"}>{(self?.displayName ?? "Você").slice(0, 3)}</span>
              <MatchPing ms={phase === "reconnecting" ? -1 : self?.pingMs} />
              <strong>{score.sets[ownScoreIndex]} {score.games[ownScoreIndex]}</strong>
              <strong className="score-points">{score.points[ownScoreIndex]}</strong>
            </div>
            <div className="online-score-row" data-testid="online-score-opponent">
              <span className="online-score-serve" aria-label={score.servingPlayer !== localPlayerId ? "Saque do adversário" : undefined} />
              <span className="online-score-name" title={opponent?.displayName ?? "Adversário"}>{(opponent?.displayName ?? "Adv").slice(0, 3)}</span>
              <MatchPing ms={phase === "reconnecting" ? -1 : opponent?.pingMs} />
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
      <PowerHud abilities={abilities} cooldowns={abilityCooldowns} stamina={stamina}/>
      <ControlsHelp mode="online" powerKeyCount={5} />
      {room.state.timeSlowOwner && <div className="time-slow-announcement" role="status">TIME SLOW · {room.state.timeSlowOwner === localPlayerId ? "VOCÊ ATIVOU" : `${opponent?.displayName ?? "ADVERSÁRIO"} ATIVOU`}</div>}
      {abilityNotice && abilityNotice.id !== "timeSlow" && <div className="online-ability-notice" role="status"><PowerIcon id={abilityNotice.id}/>{abilityNotice.label}</div>}
      <output className="sr-only" data-testid="online-player-positions" aria-label="Posições sincronizadas dos jogadores">
        {players.map((player) => `${player.id}:${player.x.toFixed(2)},${player.z.toFixed(2)}`).join("|")}
      </output>
      <output className="sr-only" data-testid="online-player-colors" aria-label="Cores sincronizadas dos jogadores">
        {players.map((player) => `${player.id}:${player.color}`).join("|")}
      </output>
      <output className="sr-only" data-testid="online-player-heights" aria-label="Altura sincronizada dos jogadores">
        {players.map((player) => `${player.id}:${player.jumpHeight.toFixed(2)}`).join("|")}
      </output>
      {phase === "reconnecting" && (
        <GameErrorDialog title="Partida pausada" locked action="Sair da partida" onDismiss={onLeave}
          description="Conexão interrompida. Aguardando reconexão por até 30 segundos." />
      )}
      {phase === "interrupted" && (
        <GameErrorDialog title="Partida interrompida" action="Voltar" onDismiss={onLeave}
          description="O adversário saiu da sala. O resultado não será contabilizado." />
      )}
      {score.winner && (
        <GameErrorDialog title="Partida encerrada" success={score.winner === localPlayerId} action="Voltar" onDismiss={onLeave}
          description={`${winnerName} venceu a partida.`} />
      )}
      {phase === "in_progress" && score.intervalRemainingMs > 0 && (
        <div className="serve-notice">
          <strong>Próximo saque</strong>
          <span>{Math.ceil(score.intervalRemainingMs / 1000)} s</span>
        </div>
      )}
      {waiting && (!hitQuality || terminal) && (
        <div className="serve-notice" role="status">
          <span className="serve-ball" aria-hidden="true" />
          <strong>{serving ? "Seu saque" : `Saque de ${opponent?.displayName ?? "adversário"}`}</strong>
          {serving && chargeRatio > 0 && <small>{servePower(chargeRatio)}</small>}
          <span>{ball.event === "serve_fault" ? "2º" : "1º"}</span>
        </div>
      )}
      {syncing && ball.active && phase === "in_progress" && <div className="sync-notice" role="status">Sincronizando bola…</div>}
      {hitQuality && !terminal && phase === "in_progress" && (
        <div className={`online-hit-quality is-${hitQuality.quality.toLowerCase()}`} role="status">
          <b aria-hidden="true">{hitQuality.quality === "Perfect" ? "★" : hitQuality.quality === "Good" ? "✓" : "×"}</b>
          {serveForce !== undefined ? `Contato ${contactLabel}` : contactLabel}
          {serveForce !== undefined && <small>{servePower(serveForce)}</small>}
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
      {terminal && phase === "in_progress" && (
        <div key={ball.event} className={`online-ball-event is-${ball.event} ${wonExchange ? "is-success" : ""}`} role="status">
          <b aria-hidden="true">{wonExchange ? "✓" : "×"}</b>
          {wonExchange ? "Ponto seu" : faultByOpponent ? "Falta do adversário" :
            ball.event === "serve_fault" ? faultLabel(ball.z) : ball.event === "net" ? "Na rede" : ball.event === "out" ? "Fora" : "Dois quiques"}
          {ball.event === "serve_fault" && !faultByOpponent && serveCharge !== undefined && (
            <small>{servePower(serveCharge)}</small>
          )}
        </div>
      )}
    </main>
  );
}

function GameplayCameraRig({ viewSign }: { viewSign: 1 | -1 }) {
  const { camera } = useThree();

  useLayoutEffect(() => {
    applyGameplayCamera(camera, viewSign, BASELINE_CAMERA_OFFSET);
  }, [camera, viewSign]);

  return null;
}

function MatchQuality({ inFlight, onChange }: { inFlight: boolean; onChange: (compact: boolean) => void }) {
  const monitor = useMemo(createQualityMonitor, []);
  const current = useRef(false);
  const warmup = useRef(0);
  useFrame((_, delta) => {
    // Skip initial shader compilation and never resize the canvas during a shot.
    warmup.current += delta;
    if (warmup.current < 1.5) return;
    const next = monitor(delta, document.hidden);
    if (inFlight || current.current === next) return;
    current.current = next;
    onChange(next);
  });
  return null;
}

const MatchCourt = memo(function MatchCourt({ onAimChange, canRotateAds, compact }: { compact: boolean; canRotateAds: () => boolean; onAimChange: (point: THREE.Vector3) => void }) {
  const halfWidth = court.singlesWidth / 2;
  const halfLength = court.length / 2;
  const service = court.serviceLineDistance;
  const aspect = useThree(state => state.size.width / Math.max(1, state.size.height));
  const seatVisible = useMemo(() => visibleSeats(aspect), [aspect]);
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
      <CourtStands compact={compact} seatVisible={seatVisible} canRotateAds={canRotateAds} halfWidth={halfWidth} halfLength={halfLength} showAudience={!isE2EFastRender} />
    </group>
  );
});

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

function MatchBallModel({ ball, viewSign, mesh, timeScale, onStale }: { timeScale: number; onStale: (stale: boolean) => void; ball: Props["ball"]; viewSign: number; mesh: RefObject<THREE.Mesh | null> }) {
  const shadow = useRef<THREE.Mesh>(null);
  const shadowMaterial = useRef<THREE.MeshBasicMaterial>(null);
  const contactUntil = useRef(0);
  useLayoutEffect(() => {
    contactUntil.current = ball.event === "double_bounce" ? performance.now() + 160 : 0;
  }, [ball.event]);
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
      active: ball.active, timeScale, event: ball.event, curved: ball.curved,
      serverTick: ball.serverTick,
      position: { x: ball.x, y: ball.y, z: ball.z },
      velocity: { x: ball.vx, y: ball.vy, z: ball.vz },
    }, performance.now());
  }, [ball, timeScale]);

  useEffect(() => {
    onStale(false);
    if (!ball.active) return;
    const timer = window.setInterval(() => onStale(interpolator.current.isStale(performance.now())), 60);
    return () => window.clearInterval(timer);
  }, [ball.active, onStale]);

  useEffect(() => () => {
    trailGeometry.dispose();
    trailMaterial.dispose();
  }, [trailGeometry, trailMaterial]);

  useFrame(() => {
    const object = mesh.current;
    if (!object) return;
    if (!ball.active) {
      // The inactive snapshot contains the real contact. Show it briefly
      // instead of removing the ball in the preceding interpolated frame.
      const contact = performance.now() < contactUntil.current;
      object.visible = contact;
      if (shadow.current) shadow.current.visible = contact;
      if (contact) {
        object.position.set(ball.x * viewSign, ONLINE_BALL_RADIUS, ball.z * viewSign);
        shadow.current?.position.set(ball.x * viewSign, 0.012, ball.z * viewSign);
      }
      trailSamples.current.length = 0;
      trailGeometry.setDrawRange(0, 0);
      lastTrailSampleAt.current = 0;
      return;
    }
    const position = interpolator.current.sample(performance.now(), BALL_DELAY_TICKS, trainingDefaults.physics.gravity.y);
    if (!position) return;
    object.position.set(position.x * viewSign, Math.max(ONLINE_BALL_RADIUS, position.y), position.z * viewSign);
    if (shadow.current) {
      shadow.current.position.set(position.x * viewSign, 0.012, position.z * viewSign);
      shadow.current.scale.setScalar(Math.max(0.35, 1 - Math.max(0, position.y) * 0.08));
      if (shadowMaterial.current) {
        shadowMaterial.current.opacity = Math.max(0.07, 0.22 - Math.max(0, position.y) * 0.022);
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
        Math.hypot(ball.vx, ball.vy, ball.vz),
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
        <sphereGeometry args={[ONLINE_BALL_RADIUS, 18, 14]} />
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
        name="online-landing"
        visible={hasOnlineLanding(ball)}
        position={[(ball.landingX || 0) * viewSign, 0.02, (ball.landingZ || 0) * viewSign]}
        rotation={[-Math.PI / 2, 0, 0]}
        renderOrder={3}
      >
        <ringGeometry args={[0.21, 0.34, 32]} />
        <meshBasicMaterial color="#55f2e6" transparent opacity={0.92} depthWrite={false} toneMapped={false} />
      </mesh>
    </>
  );
}

const OnlineBean = memo(BeanModel);

function MatchPlayerModel({
  modelRef,
  preparing,
  phase,
  serveSide,
  ballRef,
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
  modelRef?: RefObject<THREE.Group | null>;
  preparing: boolean;
  ballRef: RefObject<THREE.Mesh | null>;
  phase: Props["phase"];
  serveSide: string;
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
  const fallbackGroup = useRef<THREE.Group>(null);
  const group = modelRef ?? fallbackGroup;
  const rig = useMemo(createBeanRig, []);
  const practiceBall = useRef<THREE.Mesh>(null);
  const practiceShadow = useRef<THREE.Mesh>(null);
  const dribble = useMemo(createServeDribble, []);
  const stride = useMemo(() => createOnlineStride(local), [local, player.id, phase, viewSign]);
  const localView = useMemo(() => createLocalMovementView(), [stride, preparing]);
  const playerInterpolator = useMemo(() => new OnlinePlayerInterpolator(), [stride]);
  const stroke = useMemo(createOnlineStroke, [stride]);
  const elapsedSeconds = useRef(0);
  const serverTickSample = useRef({ tick: serverTick, receivedAt: performance.now() });
  const nameTagTexture = useMemo(() => createPlayerNameTagTexture(player.displayName, color), [player.displayName, color]);
  const targetX = player.x * viewSign;
  const targetZ = player.z * viewSign;
  const stepDistance = useRef(0);
  const initialPrediction = local ? predictor?.getSnapshot().position : undefined;
  const initialPosition = useRef<[number, number, number]>([
    initialPrediction?.x ?? targetX, 0, initialPrediction?.z ?? targetZ,
  ]);
  useLayoutEffect(() => {
    serverTickSample.current.tick = -1;
    stepDistance.current = 0;
  }, [stride]);

  useEffect(() => {
    if (serverTick >= serverTickSample.current.tick) {
      const receivedAtMs = performance.now();
      serverTickSample.current = { tick: serverTick, receivedAt: receivedAtMs };
      if (!local) {
        playerInterpolator.push(serverTick, { x: targetX, z: targetZ }, receivedAtMs);
      }
    }
  }, [local, serverTick, targetX, targetZ, playerInterpolator]);

  useEffect(() => () => nameTagTexture.dispose(), [nameTagTexture]);

  useFrame((_, delta) => {
    const object = group.current;
    if (!object) return;
    const before = local && !preparing ? predictor?.getSnapshot().position : undefined;
    if (local) advanceLocalPrediction?.(delta);
    const prediction = local && !preparing ? predictor?.getSnapshot().position : undefined;
    if (local || preparing) {
      const displayed = before && prediction ? localView(before, prediction, delta) : undefined;
      object.position.x = displayed?.x ?? targetX;
      object.position.z = displayed?.z ?? targetZ;
    } else {
      const interpolated = playerInterpolator.sample(performance.now());
      object.position.x = interpolated?.x ?? targetX;
      object.position.z = interpolated?.z ?? targetZ;
    }
    object.position.y = THREE.MathUtils.damp(object.position.y, player.jumpHeight, 18, delta);

    const { distance: traveled, movement, velocity, gaitPhase, reset } = stride(object.position, delta, player.sprinting);
    if (reset) {
      rig.solve = createBeanPoseSolver();
      stepDistance.current = 0;
    }
    if (local && traveled > 0.001 && traveled < 1) {
      stepDistance.current += traveled;
      if (stepDistance.current >= 1.35) {
        stepDistance.current %= 1.35;
        playStep();
      }
    }
    const swingDurationTicks = Math.ceil(trainingDefaults.racket.swingDurationSeconds * 60);
    const serverProgress = player.swingType
      ? getSwingAnimationProgress(
        player.swingStartTick,
        serverTickSample.current.tick,
        performance.now() - serverTickSample.current.receivedAt,
        swingDurationTicks,
      )
      : 1;
    elapsedSeconds.current += delta;
    const facing = local ? 1 : -1;
    const swing = stroke({
      type: player.swingType, charge: player.swingChargeRatio, delta, serveSide,
      start: player.swingStartTick, progress: serverProgress, duration: swingDurationTicks,
      ball, rendered: ballRef.current?.position, origin: object.position, facing, viewSign,
    });
    const kind = swing?.type === "backhand" ? "regular" : swing?.type;
    const progress = swing?.progress ?? serverProgress;
    const side = swing?.type === "backhand" ? "backhand" : "forehand";
    const input: CharacterAnimationInput = {
      elapsedSeconds: elapsedSeconds.current,
      movement, gaitPhase,
      ...(kind === "regular" ? { swingSide: side, contactHeight: swing?.target.y } : {}),
      sprinting: player.sprinting,
      actionPhase: object.position.y > 0.04 ? "jumping" : "grounded",
      jumpHeight: object.position.y,
      diveProgress: 0,
      chargeRatio: (swing?.charge ?? 0) * THREE.MathUtils.smoothstep(progress, 0, 0.25),
      ...(kind ? { swingProgress: progress, swingKind: kind } : {}),
    };
    const racketPose = calculateGuardedPose(trainingDefaults.racket.animation, {
      chargeRatio: input.chargeRatio,
      ...(swing ? { strokeSide: side, contactTarget: swing.target, trackBall: true } : {}),
      ...(kind ? { swingProgress: progress, kind } : {}),
    });
    const pose = rig.solve(calculateCharacterPose(trainingDefaults.player.animation, input),
      input, racketPose, velocity, { x: object.position.x, z: object.position.z, yaw: object.rotation.y });
    if (preparing && practiceBall.current && practiceShadow.current) {
      const toss = player.swingType ? THREE.MathUtils.smoothstep(serverProgress, 0, 0.5) : 0;
      const position = practiceBall.current.position;
      dribble(pose, position, elapsedSeconds.current, toss);
      practiceShadow.current.position.set(position.x, 0.014, position.z);
      practiceShadow.current.scale.setScalar(1 - 0.32 * position.y);
    }
    applyBeanPose(rig, pose);
    if (import.meta.env.DEV && window.__BEAN_MOTION_TEST__) reportBeanMotion(rig, local, gaitPhase);
  });

  return (
    <group ref={group} position={initialPosition.current} rotation={[0, getOnlineFacingYaw(local), 0]}>
      {preparing && <>
        <mesh ref={practiceBall} castShadow>
          <sphereGeometry args={[ONLINE_BALL_RADIUS, 18, 14]} />
          <meshStandardMaterial color="#e6fb46" emissive="#d8ff1b" emissiveIntensity={0.72} roughness={0.42} />
        </mesh>
        <mesh ref={practiceShadow} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.17, 20]} />
          <meshBasicMaterial color="#492615" transparent opacity={0.32} depthWrite={false} />
        </mesh>
      </>}
      {recovering && <RecoveryPulse />}
      <sprite name="online-player-name" position={[0, 2.2, 0]} scale={[2.3, 0.44, 1]}>
        <spriteMaterial map={nameTagTexture} transparent depthWrite={false} />
      </sprite>
      {player.poisoned && <group position={[0, 2.62, 0]}>
        <mesh><sphereGeometry args={[0.16, 12, 10]} /><meshBasicMaterial color="#e2f5c5" /></mesh>
        <mesh position={[-0.06, 0.02, -0.13]}><sphereGeometry args={[0.035, 8, 6]} /><meshBasicMaterial color="#33452d" /></mesh>
        <mesh position={[0.06, 0.02, -0.13]}><sphereGeometry args={[0.035, 8, 6]} /><meshBasicMaterial color="#33452d" /></mesh>
      </group>}
      <OnlineBean rig={rig} variant="online" ballRef={ballRef} color={color}
        bodyColor={player.poisoned ? "#83c875" : color} glow={local ? 0.08 : 0.035}
        smash={player.swingType === "smash"} />
      <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.46, 24]} />
        <meshBasicMaterial color={color} transparent opacity={0.24} depthWrite={false} />
      </mesh>
      {/* Keep the number of lights stable so a sprint cannot trigger shader recompilation. */}
      <pointLight position={[0, 1.4, 0]} color={color} intensity={player.sprinting ? 1.2 : 0} distance={2.4} />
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

function ChargeIndicatorFollower({
  model,
  target,
}: {
  model: RefObject<THREE.Group | null>;
  target: { current: HTMLDivElement | null };
}) {
  const { camera, size } = useThree();
  const projected = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const element = target.current;
    if (!element) return;
    const position = model.current?.position;
    if (!position) {
      element.style.visibility = "hidden";
      return;
    }
    projected.set(position.x, 1.38, position.z);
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
    const radius = element.offsetWidth / 2;
    const gap = Math.max(radius * 2, size.height * 0.1) + radius;
    const side = screenPosition.x + gap + radius > size.width ? -1 : 1;
    element.style.left = `${THREE.MathUtils.clamp(screenPosition.x + side * gap, radius, size.width - radius)}px`;
    element.style.top = `${THREE.MathUtils.clamp(screenPosition.y, radius, size.height - radius)}px`;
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
  cooldownMs: number[];
  abilityCooldowns: Record<string, number>;
} {
  if (typeof value !== "object" || value === null) return false;
  return "ackSeq" in value && typeof value.ackSeq === "number" &&
    "stamina" in value && typeof value.stamina === "number" &&
    "position" in value && isPosition(value.position) &&
    "serverTick" in value && typeof value.serverTick === "number" &&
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

function isHitQualityMessage(value: unknown): value is HitFeedback {
  if (!value || typeof value !== "object") return false;
  if ("chargeRatio" in value && !(typeof value.chargeRatio === "number" && value.chargeRatio >= 0 && value.chargeRatio <= 1)) return false;
  if ("stroke" in value && typeof value.stroke !== "string") return false;
  const quality = (value as { quality?: unknown }).quality;
  return quality === "Perfect" || quality === "Good" || quality === "Miss";
}
