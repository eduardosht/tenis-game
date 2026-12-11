import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { trainingDefaults } from "@tennis-duel/game-config";
import { getMovementCommand } from "./movement-input";
import { MovementPredictor } from "./movement-predictor";
import { BallInterpolator } from "./ball-interpolation";
import { predictOnlineBallLanding } from "./online-ball-landing";
import { getSwingAnimationProgress } from "./swing-animation";
import { getOnlineAnimationMovement, getOnlineFacingYaw } from "./online-player-animation";
import { isProjectedPointVisible, projectToViewport } from "./online-charge-indicator";
import { calculateCharacterPose } from "../game/character-animation";
import {
  getHitQualitySoundCue,
  getOnlineBallSoundCue,
  playGameSound,
  unlockGameAudio,
} from "../game/game-audio";
import {
  appendBallTrailSample,
  createBallTrailGeometry,
  createBallTrailMaterial,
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
} from "../game/racket-model";
import { calculateRacketPose } from "../game/racket-animation";
import {
  createBeanBodyGeometry,
  createBeanEyeGeometry,
  createBeanFaceGeometry,
  createBeanFaceRimGeometry,
  createMascotFingerGeometry,
  createMascotPalmGeometry,
} from "../game/mascot-model";

type MatchPlayer = Readonly<{
  id: "player1" | "player2";
  displayName: string;
  ready: boolean;
  x: number;
  z: number;
  sprinting: boolean;
  swingType: "" | "regular" | "smash";
  swingStartTick: number;
  swingChargeRatio: number;
}>;

type Props = Readonly<{
  room: ColyseusRoom;
  localPlayerId: "player1" | "player2";
  phase: "in_progress" | "interrupted" | "completed";
  players: readonly MatchPlayer[];
  ball: Readonly<{
    active: boolean;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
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
  onLeave: () => void;
}>;

const court = trainingDefaults.court;

export function OnlineMatchScreen({ room, localPlayerId, phase, players, ball, score, onLeave }: Props) {
  const [stamina, setStamina] = useState(trainingDefaults.player.staminaMax);
  const [ackSeq, setAckSeq] = useState(0);
  const [chargeRatio, setChargeRatio] = useState(0);
  const [hitQuality, setHitQuality] = useState<"Perfect" | "Good" | "Miss" | null>(null);
  const sequence = useRef(0);
  const pressedKeys = useRef(new Set<string>());
  const chargeStartedAt = useRef<number | null>(null);
  const chargePointerButton = useRef<number | null>(null);
  const hitQualityTimeout = useRef<number | undefined>(undefined);
  const lastSoundBallEvent = useRef(ball.event);
  const chargeReadout = useRef<HTMLDivElement>(null);
  const movementPredictor = useRef(new MovementPredictor());
  const aim = useRef({ x: 0, z: -court.length * 0.35 });
  const localViewSign = localPlayerId === "player1" ? 1 : -1;
  const playersById = useMemo(
    () => new Map(players.map((player) => [player.id, player])),
    [players],
  );

  const sendInput = useCallback((input: Record<string, unknown>): number => {
    sequence.current += 1;
    room.send("input", { ...input, seq: sequence.current, tick: room.state.serverTick });
    return sequence.current;
  }, [room]);

  const updateAim = useCallback((point: THREE.Vector3) => {
    const localX = point.x * localViewSign;
    const localZ = point.z * localViewSign;
    if (localZ < -court.netClearance) aim.current = { x: localX, z: localZ };
  }, [localViewSign]);

  useEffect(() => {
    const keyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (["w", "a", "s", "d", "arrowup", "arrowdown", "arrowleft", "arrowright", "shift"].includes(key)) {
        unlockGameAudio();
        event.preventDefault();
        pressedKeys.current.add(key);
      }
    };
    const keyUp = (event: KeyboardEvent) => pressedKeys.current.delete(event.key.toLowerCase());
    const cancelCharge = () => {
      if (chargeStartedAt.current === null) return;
      chargeStartedAt.current = null;
      chargePointerButton.current = null;
      setChargeRatio(0);
      if (room.state.phase === "in_progress") sendInput({ action: "chargeCancel" });
    };
    const handleBlur = () => {
      pressedKeys.current.clear();
      cancelCharge();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") handleBlur();
    };
    const pointerDown = (event: PointerEvent) => {
      if (room.state.phase !== "in_progress") return;
      if (room.state.scorePhase !== "playing") return;
      unlockGameAudio();
      if (event.button !== 0 && event.button !== 2) return;
      if (event.target instanceof Element && event.target.closest(".online-match-header, .online-match-hint")) return;
      if (chargeStartedAt.current !== null) return;
      event.preventDefault();
      const shotType = event.button === 2 ? "smash" : "regular";
      chargeStartedAt.current = performance.now();
      chargePointerButton.current = event.button;
      sendInput({ action: "chargeStart", shotType });
    };
    const pointerUp = (event: PointerEvent) => {
      if (event.button !== 0 && event.button !== 2) return;
      if (chargeStartedAt.current === null) return;
      if (chargePointerButton.current !== event.button) return;
      event.preventDefault();
      chargeStartedAt.current = null;
      chargePointerButton.current = null;
      setChargeRatio(0);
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
      if (room.state.phase !== "in_progress" || room.state.scorePhase === "match-over") return;
      const seq = sendInput({
        action: "move",
        direction: movement.direction,
        sprint: movement.sprint,
        aim: aim.current,
      });
      const prediction = movementPredictor.current.predict(seq, {
        x: movement.direction.x,
        z: movement.direction.z,
        sprint: movement.sprint,
      }, 1 / 30);
      setStamina(prediction.stamina);
    }, 1_000 / 30);
    const chargeMeter = window.setInterval(() => {
      if (chargeStartedAt.current === null) return;
      setChargeRatio(Math.min(
        1,
        (performance.now() - chargeStartedAt.current) / (trainingDefaults.shot.maxChargeSeconds * 1_000),
      ));
    }, 1_000 / 30);
    const removePrivateStateListener = room.onMessage("privateState", (message) => {
      if (!isPrivateState(message)) return;
      setAckSeq(message.ackSeq);
      const prediction = movementPredictor.current.reconcile({
        x: message.position.x * localViewSign,
        z: message.position.z * localViewSign,
      }, message.stamina, message.ackSeq, message.serverTick);
      setStamina(prediction.stamina);
    });
    const removeHitQualityListener = room.onMessage("hitQuality", (message: unknown) => {
      if (!isHitQualityMessage(message)) return;
      const soundCue = getHitQualitySoundCue(message.quality);
      if (soundCue) playGameSound(soundCue);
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
      removeHitQualityListener();
      if (hitQualityTimeout.current !== undefined) window.clearTimeout(hitQualityTimeout.current);
      pressedKeys.current.clear();
      chargeStartedAt.current = null;
      chargePointerButton.current = null;
    };
  }, [room, sendInput, localViewSign]);

  useEffect(() => {
    if (ball.event === lastSoundBallEvent.current) return;
    lastSoundBallEvent.current = ball.event;
    const soundCue = getOnlineBallSoundCue(ball.event);
    if (soundCue) playGameSound(soundCue);
  }, [ball.event]);

  useEffect(() => {
    if (phase === "in_progress") return;
    pressedKeys.current.clear();
    chargeStartedAt.current = null;
    chargePointerButton.current = null;
    setChargeRatio(0);
  }, [phase]);

  const self = playersById.get(localPlayerId);
  const opponent = playersById.get(localPlayerId === "player1" ? "player2" : "player1");
  const ownScoreIndex = localPlayerId === "player1" ? 0 : 1;
  const opponentScoreIndex = 1 - ownScoreIndex;
  const chargeColor = new THREE.Color("#2582ff")
    .lerp(new THREE.Color("#ff303e"), chargeRatio)
    .getStyle();

  return (
    <main className="online-match-screen">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 19, 25], fov: 43, near: 0.1, far: 100 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#bfd5d7"]} />
        <fog attach="fog" args={["#bfd5d7", 32, 72]} />
        <ambientLight intensity={0.78} />
        <directionalLight position={[-7, 14, 7]} intensity={2} castShadow />
        <MatchCourt onAimChange={updateAim} />
        <MatchBallModel ball={ball} viewSign={localViewSign} />
        <ChargeIndicatorFollower
          player={self}
          predictor={movementPredictor.current}
          viewSign={localViewSign}
          target={chargeReadout}
        />
        {self && (
          <MatchPlayerModel player={self} viewSign={localViewSign} local predictor={movementPredictor.current} serverTick={ball.serverTick} color="#1677ff" />
        )}
        {opponent && (
          <MatchPlayerModel player={opponent} viewSign={localViewSign} local={false} serverTick={ball.serverTick} color="#f04444" />
        )}
      </Canvas>

      <header className="online-match-header">
        <button className="quiet-button" onClick={onLeave} type="button">Sair da partida</button>
        <div className="online-match-title">
          <strong>{self?.displayName ?? "Você"} × {opponent?.displayName ?? "Aguardando adversário"}</strong>
          <div className="online-score">
            <span>Sets {score.sets[ownScoreIndex]}-{score.sets[opponentScoreIndex]} · Games {score.games[ownScoreIndex]}-{score.games[opponentScoreIndex]}</span>
            <strong>{score.points[ownScoreIndex]} - {score.points[opponentScoreIndex]}</strong>
          </div>
          {score.phase === "playing"
            ? <span>Saque {score.serveSide === "deuce" ? "Deuce" : "Ad"}: {score.servingPlayer === localPlayerId ? "você" : opponent?.displayName}</span>
            : <span>{score.winner
              ? `Vencedor: ${score.winner === localPlayerId ? self?.displayName : opponent?.displayName}`
              : score.phase === "playing"
                ? `Saque: ${score.serveSide === "deuce" ? "Deuce" : "Ad"} · ${score.servingPlayer === localPlayerId ? "você" : opponent?.displayName}`
                : `Próximo ponto em ${Math.ceil(score.intervalRemainingMs / 1_000)} s`}</span>}
        </div>
        <div className="online-stamina" aria-label={`Stamina ${Math.round(stamina)} por cento`}>
          <span>Stamina</span><strong>{Math.round(stamina)}%</strong>
          <div><i style={{ width: `${Math.max(0, Math.min(100, stamina))}%` }} /></div>
        </div>
      </header>
      <div className="online-match-hint" role="status">
        <span>WASD mover</span><span>Shift correr</span><span>Mouse mirar</span>
        <span>Segurar clique rebater</span><span>Direito smash</span><span>Confirmação {ackSeq}</span>
      </div>
      {phase === "interrupted" && (
        <div className="online-match-winner" role="status">
          Partida interrompida: o adversário saiu da sala. O resultado não será contabilizado.
        </div>
      )}
      {hitQuality && (
        <div className={`online-hit-quality is-${hitQuality.toLowerCase()}`} role="status">
          {hitQuality === "Perfect" ? "PERFEITO" : hitQuality === "Good" ? "BOM" : "ERRO"}
        </div>
      )}
      {chargeRatio > 0 && (
        <div
          ref={chargeReadout}
          className="online-charge-readout"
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
              background: `conic-gradient(from -90deg, #2582ff 0deg, ${chargeColor} ${chargeRatio * 360}deg, #ffffff3d ${chargeRatio * 360}deg 360deg)`,
              filter: `drop-shadow(0 0 ${5 + chargeRatio * 12}px ${chargeColor})`,
            }}
          />
        </div>
      )}
      {ball.event !== "waiting" && ball.event !== "flying" && (
        <div className="online-ball-event" role="status">
          {ball.event === "serve_fault"
            ? "Falta no saque"
            : ball.event === "net"
              ? "Na rede"
              : ball.event === "out"
                ? "Fora"
                : ball.event === "double_bounce"
                  ? "Dois quiques"
                  : "Quicou"}
        </div>
      )}
      {score.winner && <div className="online-match-winner" role="status">Partida encerrada · {score.winner === localPlayerId ? self?.displayName : opponent?.displayName} venceu</div>}
    </main>
  );
}

function MatchCourt({ onAimChange }: { onAimChange: (point: THREE.Vector3) => void }) {
  const halfWidth = court.singlesWidth / 2;
  const halfLength = court.length / 2;
  const service = court.serviceLineDistance;
  const line = (x: number, z: number, width: number, depth: number, key: string) => (
    <mesh key={key} position={[x, 0.012, z]}>
      <boxGeometry args={[width, 0.018, depth]} />
      <meshBasicMaterial color="#fff1dc" />
    </mesh>
  );

  return (
    <group>
      <mesh position={[0, -0.07, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[court.singlesWidth + 13, court.length + 14]} />
        <meshStandardMaterial color="#647c4c" roughness={1} />
      </mesh>
      <mesh position={[0, -0.025, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[court.singlesWidth, court.length]} />
        <meshStandardMaterial color="#b96f51" roughness={0.96} />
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
      <mesh position={[0, court.netHeight / 2, 0]} castShadow>
        <boxGeometry args={[court.singlesWidth + 0.6, court.netHeight, 0.06]} />
        <meshStandardMaterial color="#263c32" roughness={0.9} />
      </mesh>
      <mesh position={[0, court.netHeight, 0]}>
        <boxGeometry args={[court.singlesWidth + 0.7, 0.055, 0.08]} />
        <meshStandardMaterial color="#f3ebdd" />
      </mesh>
    </group>
  );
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
    updateBallTrailGeometry(
      trailGeometry,
      trailSamples.current,
      camera.position,
      trainingDefaults.ball.trailWidthMeters,
      trainingDefaults.ball.trailLifetimeSeconds,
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
        <meshStandardMaterial color="#e6fb46" emissive="#d8ff1b" emissiveIntensity={0.72} roughness={0.42} />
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
  player,
  viewSign,
  local,
  predictor,
  serverTick,
  color,
}: {
  player: MatchPlayer;
  viewSign: number;
  local: boolean;
  predictor?: MovementPredictor;
  serverTick: number;
  color: string;
}) {
  const group = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const leftArm = useRef<THREE.Group>(null);
  const leftLeg = useRef<THREE.Group>(null);
  const rightLeg = useRef<THREE.Group>(null);
  const racket = useRef<THREE.Group>(null);
  const elapsedSeconds = useRef(0);
  const serverTickSample = useRef({ tick: serverTick, receivedAt: performance.now() });
  const mascotBodyGeometry = useMemo(createBeanBodyGeometry, []);
  const mascotFaceGeometry = useMemo(createBeanFaceGeometry, []);
  const mascotFaceRimGeometry = useMemo(createBeanFaceRimGeometry, []);
  const mascotEyeGeometry = useMemo(createBeanEyeGeometry, []);
  const mascotPalmGeometry = useMemo(createMascotPalmGeometry, []);
  const mascotFingerGeometry = useMemo(createMascotFingerGeometry, []);
  const faceRimColor = useMemo(() => new THREE.Color(color).multiplyScalar(0.68), [color]);
  const targetX = player.x * viewSign;
  const targetZ = player.z * viewSign;
  const initialPrediction = local ? predictor?.getSnapshot().position : undefined;
  const initialX = (initialPrediction?.x ?? player.x) * viewSign;
  const initialZ = (initialPrediction?.z ?? player.z) * viewSign;

  useEffect(() => {
    if (serverTick >= serverTickSample.current.tick) {
      serverTickSample.current = { tick: serverTick, receivedAt: performance.now() };
    }
  }, [serverTick]);

  useEffect(() => () => {
    mascotBodyGeometry.dispose();
    mascotFaceGeometry.dispose();
    mascotFaceRimGeometry.dispose();
    mascotEyeGeometry.dispose();
    mascotPalmGeometry.dispose();
    mascotFingerGeometry.dispose();
  }, [
    mascotBodyGeometry,
    mascotFaceGeometry,
    mascotFaceRimGeometry,
    mascotEyeGeometry,
    mascotPalmGeometry,
    mascotFingerGeometry,
  ]);

  useFrame((_, delta) => {
    const object = group.current;
    if (!object) return;
    const previousX = object.position.x;
    const previousZ = object.position.z;
    const smooth = 1 - Math.exp(-14 * delta);
    const prediction = local ? predictor?.getSnapshot().position : undefined;
    const nextX = (prediction?.x ?? player.x) * viewSign;
    const nextZ = (prediction?.z ?? player.z) * viewSign;
    object.position.x = THREE.MathUtils.lerp(object.position.x, local ? nextX : targetX, smooth);
    object.position.z = THREE.MathUtils.lerp(object.position.z, local ? nextZ : targetZ, smooth);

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
    const pose = calculateCharacterPose(trainingDefaults.player.animation, {
      elapsedSeconds: elapsedSeconds.current,
      movement,
      sprinting: player.sprinting,
      actionPhase: "grounded",
      jumpHeight: 0,
      diveProgress: 0,
      chargeRatio: player.swingChargeRatio,
      ...(player.swingType ? { swingProgress: progress, swingKind: player.swingType } : {}),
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
    const racketPose = calculateRacketPose(trainingDefaults.racket.animation, {
      chargeRatio: player.swingChargeRatio,
      ...(player.swingType ? { swingProgress: progress, kind: player.swingType } : {}),
    });
    racketObject.position.set(racketPose.position.x, racketPose.position.y, racketPose.position.z);
    racketObject.rotation.set(racketPose.rotation.x, racketPose.rotation.y, racketPose.rotation.z);
  });

  return (
    <group ref={group} position={[initialX, 0, initialZ]} rotation={[0, getOnlineFacingYaw(local), 0]}>
      <group ref={torso} position={[0, 0.88, 0]}>
        <mesh name="online-mascot-bean-body" geometry={mascotBodyGeometry} castShadow receiveShadow>
          <meshStandardMaterial color={color} roughness={0.72} emissive={color} emissiveIntensity={local ? 0.08 : 0.035} />
        </mesh>
        <mesh name="online-mascot-face-rim" geometry={mascotFaceRimGeometry} position={[-0.045, 0.39, -0.455]} castShadow>
          <meshStandardMaterial color={faceRimColor} roughness={0.78} />
        </mesh>
        <mesh name="online-mascot-face-panel" geometry={mascotFaceGeometry} position={[-0.045, 0.39, -0.495]} castShadow>
          <meshStandardMaterial color="#fffaf0" roughness={0.58} />
        </mesh>
        <mesh name="online-mascot-eye" geometry={mascotEyeGeometry} position={[-0.15, 0.4, -0.543]} castShadow>
          <meshStandardMaterial color="#18211f" roughness={0.36} />
        </mesh>
        <mesh name="online-mascot-eye" geometry={mascotEyeGeometry} position={[-0.015, 0.4, -0.543]} castShadow>
          <meshStandardMaterial color="#18211f" roughness={0.36} />
        </mesh>
      </group>
      <group ref={leftArm} position={[-0.49, 0.83, 0.02]} rotation={[0, 0, -0.45]}>
        <mesh position={[0, -0.16, 0]} castShadow>
          <capsuleGeometry args={[0.105, 0.23, 4, 8]} />
          <meshStandardMaterial color={color} roughness={0.72} />
        </mesh>
      </group>
      <group position={[0.49, 0.83, 0.02]} rotation={[0, 0, -0.16]}>
        <mesh position={[0, -0.16, 0]} castShadow>
          <capsuleGeometry args={[0.105, 0.23, 4, 8]} />
          <meshStandardMaterial color={color} roughness={0.72} />
        </mesh>
      </group>
      {[-0.22, 0.22].map((x, index) => (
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
          <mesh position={[0, -0.215, -0.055]} scale={[1, 0.44, 1.45]} castShadow>
            <sphereGeometry args={[0.11, 12, 10]} />
            <meshStandardMaterial color="#28362f" roughness={0.68} />
          </mesh>
        </group>
      ))}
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
        position={[gripOffset.x, gripOffset.y + 0.04, gripOffset.z - 0.045]}
        castShadow
      >
        <meshStandardMaterial color={playerColor} roughness={0.72} />
      </mesh>
      {[-0.045, -0.012, 0.021, 0.054].map((x, index) => (
        <mesh
          name="online-mascot-grip-finger"
          key={`online-grip-finger-${index}`}
          geometry={fingerGeometry}
          position={[gripOffset.x + x, gripOffset.y + 0.065 - index * 0.031, gripOffset.z - 0.09]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <meshStandardMaterial color={playerColor} roughness={0.72} />
        </mesh>
      ))}
      <mesh
        name="online-mascot-grip-thumb"
        geometry={fingerGeometry}
        position={[gripOffset.x + 0.09, gripOffset.y + 0.02, gripOffset.z - 0.035]}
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
        <mesh geometry={accent} position={[0, 0, 0.056]} castShadow>
          <meshStandardMaterial color={playerColor} roughness={0.38} metalness={0.2} />
        </mesh>
        <lineSegments geometry={strings} frustumCulled={false}>
          <lineBasicMaterial color="#e7e4d8" transparent opacity={0.92} />
        </lineSegments>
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
  ackSeq: number;
  stamina: number;
  position: { x: number; z: number };
  serverTick: number;
} {
  if (typeof value !== "object" || value === null) return false;
  return "ackSeq" in value && typeof value.ackSeq === "number" &&
    "stamina" in value && typeof value.stamina === "number" &&
    "position" in value && isPosition(value.position) &&
    "serverTick" in value && typeof value.serverTick === "number";
}

function isPosition(value: unknown): value is { x: number; z: number } {
  if (typeof value !== "object" || value === null) return false;
  return "x" in value && typeof value.x === "number" && Number.isFinite(value.x) &&
    "z" in value && typeof value.z === "number" && Number.isFinite(value.z);
}

function isHitQualityMessage(value: unknown): value is { quality: "Perfect" | "Good" | "Miss" } {
  if (!value || typeof value !== "object") return false;
  const quality = (value as { quality?: unknown }).quality;
  return quality === "Perfect" || quality === "Good" || quality === "Miss";
}
