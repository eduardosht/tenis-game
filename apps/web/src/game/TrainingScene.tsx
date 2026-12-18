import { enterArenaAudio, getAbilitySoundCue, playStep, playGameSound, setGameAudioTimeScale, unlockGameAudio } from "./game-audio";
import { RenderStats, showStats } from "./RenderStats";
import { abilityRules } from "@tennis-duel/game-config";
import { PowerHud, PowerIcon, PowerPicker, RecoveryPulse } from "./PowerHud";
import { assistedReach } from "@tennis-duel/game-config";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import * as THREE from "three";
import {
  createCurveFlight, curveVelocityX, flashReturn, type CurveFlight,
  calculateBallisticVelocity,
  findNetImpactVelocity,
  calculateShotStaminaCost,
  calculateSmashPowerMultiplier,
  calculateShotSpeed,
  clampAimToOpponentHalf,
  classifyHitTiming,
  findAssistedFarSideShot,
  findAssistedOpponentShot,
  findAssistedServiceShot,
  predictBallLanding,
  stepPlayerActions,
  type PlayerActionState,
  type HitQuality,
} from "@tennis-duel/game-core";
import { trainingDefaults } from "@tennis-duel/game-config";
import { GAMEPLAY_CAMERA } from "./gameplay-camera";
import { createTrainingPhysicsWorld } from "@tennis-duel/game-physics/training-world";
import { Court } from "./Court";
import { isE2EFastRender } from "./render-mode";
import { TennisShoe } from "./TennisShoe";
import { getTrainingAccuracy, TRAINING_ABILITY_IDS, useTrainingStore, type AbilityId } from "./training-store";
import { attachTrainingTestApi } from "./training-test-api";
import { calculateGuardedPose, serveTiming } from "./racket-animation";
import { getRobotRallyTarget, moveRobotTowardTarget } from "./robot-movement";
import { sweptBallTouchesRacket, type ContactTransform } from "./swept-racket-contact";
import { getRemainingCountdownSeconds } from "./training-countdown";
import {
  tintTrail,
  createBallTrailGeometry,
  createBallTrailMaterial,
  getBallTrailStrength,
  updateBallTrailGeometry,
  type BallTrailSample,
} from "./ball-trail";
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
} from "./mascot-model";
import {
  createRacketAccentGeometry,
  createRacketButtCapGeometry,
  createRacketFrameGeometry,
  createRacketGripWrapGeometry,
  createRacketHandleGeometry,
  placeRacketElbow,
  RACKET_GRIP_ANCHOR,
  createRacketStringGeometry,
  createRacketThroatGeometry,
} from "./racket-model";
import {
  advancePlayerHeading,
  calculateCharacterPose,
  calculatePlayerRootRotation,
  getMovementHeadingTarget,
} from "./character-animation";

const LEFT_ARM_READY_ROTATION_Z = -0.45;
const LEFT_LEG_READY_ROTATION_Z = -0.12;
const RIGHT_LEG_READY_ROTATION_Z = 0.12;
const {
  release: SERVE_RELEASE_SECONDS,
  contact: SERVE_CONTACT_SECONDS,
  duration: SERVE_ACTION_DURATION_SECONDS,
} = serveTiming;

type Swing = {
  kind: "regular" | "smash" | "dive";
  strokeSide: "forehand" | "backhand";
  chargeRatio: number;
  elapsed: number;
  contactTargetWorld: { x: number; y: number; z: number } | null;
};

type Runtime = {
  physics: Awaited<ReturnType<typeof createTrainingPhysicsWorld>>;
  accumulator: number;
  elapsed: number;
  uiAccumulator: number;
  countdown: number;
  countdownStartedAtMilliseconds: number;
  nextLaunchAt: number;
  ballAge: number;
  ballTrailSamples: BallTrailSample[];
  ballActive: boolean;
  ballAttempted: boolean;
  player: { x: number; z: number };
  robotPosition: { x: number; z: number };
  robotTarget: { x: number; z: number } | null;
  robotHasValidBounce: boolean;
  lastRobotReturnTarget: { x: number; z: number } | null;
  preparationBlend: number;
  gaitPhase: number;
  headingYaw: number;
  playerAction: PlayerActionState;
  jumpRequested: boolean;
  diveRequested: boolean;
  stamina: number;
  aim: { x: number; z: number };
  keys: Set<string>;
  chargeStartedAt: number | null;
  chargeButton: number;
  chargeKind: "regular" | "smash" | null;
  mode: "rally" | "serve" | "robot";
  lastHitBy: "player" | "robot" | "launcher";
  robotReturns: number;
  serveSide: "deuce" | "ad";
  serveAction: { elapsed: number; chargeRatio: number; contacted: boolean } | null;
  lastServeTarget: { x: number; z: number } | null;
  swing: Swing | null;
  rallyHits: number;
  predictedLanding: { x: number; z: number; timeSeconds: number } | null;
  racketQuaternion: THREE.Quaternion;
  armedAbilities: Set<"curveShot" | "poisonShot">;
  curve: CurveFlight | null;
  dashPending: boolean;
  poisonedBall: boolean;
  poisonedRobot: boolean;
  timeSlowEndsAt: number;
  abilityReadyAt: Record<AbilityId, number>;
  groundBounces: number;
  wasGrounded: boolean;
  flashDashEffect: { from: { x: number; z: number }; to: { x: number; z: number }; expiresAt: number } | null;
};

type TrainingSceneProps = {
  onExit: () => void;
  isLeaving?: boolean;
};

const config = trainingDefaults;
const armUp = new THREE.Vector3(0, 1, 0);
const armShoulder = new THREE.Vector3(0.49, 0.83, -0.04);
const armHand = new THREE.Vector3();
const armDirection = new THREE.Vector3();
const gripAnchor = new THREE.Vector3(
  RACKET_GRIP_ANCHOR.x,
  RACKET_GRIP_ANCHOR.y,
  RACKET_GRIP_ANCHOR.z,
).multiplyScalar(config.racket.modelScale);
const segmentMidpoint = new THREE.Vector3();
const rightElbowPosition = new THREE.Vector3();

const halfCourt = {
  halfWidth: config.court.singlesWidth / 2,
  halfLength: config.court.length / 2,
  sideRunoff: config.court.sideRunoff,
  baselineRunoff: config.court.baselineRunoff,
  netClearance: config.court.netClearance,
};

export function TrainingScene({ onExit, isLeaving = false }: TrainingSceneProps) {
  const feedbackRef = useRef<HTMLDivElement>(null);
  const chargeMeterRef = useRef<HTMLDivElement>(null);
  const [dashHint, setDashHint] = useState("");
  const [abilityNotice, setAbilityNotice] = useState<AbilityId | null>(null);
  const mode = useTrainingStore((state) => state.mode);
  const launcherSpeed = useTrainingStore((state) => state.launcherSpeed);
  const panelOpen = useTrainingStore((state) => state.panelOpen);
  const ready = useTrainingStore((state) => state.ready);
  const error = useTrainingStore((state) => state.error);
  const countdown = useTrainingStore((state) => state.countdown);
  const stamina = useTrainingStore((state) => state.stamina);
  const specialEnergy = useTrainingStore((state) => state.specialEnergy);
  const abilityCooldowns = useTrainingStore((state) => state.abilityCooldowns);
  const equippedAbilities = useTrainingStore((state) => state.equippedAbilities);
  const robotPoisoned = useTrainingStore((state) => state.robotPoisoned);
  const infiniteEnergy = useTrainingStore((state) => state.infiniteEnergy);
  useEffect(() => ready && !isLeaving ? enterArenaAudio() : undefined, [ready, isLeaving]);
  const timeSlowActive = useTrainingStore((state) => state.timeSlowActive);
  useEffect(() => {
    if (!timeSlowActive) return;
    setGameAudioTimeScale(0.2);
    playGameSound("time-slow");
    return () => setGameAudioTimeScale(1);
  }, [timeSlowActive]);
  const setInfiniteEnergy = useTrainingStore((state) => state.setInfiniteEnergy);
  const infiniteStamina = useTrainingStore((state) => state.infiniteStamina);
  const ballsLaunched = useTrainingStore((state) => state.ballsLaunched);
  const hits = useTrainingStore((state) => state.hits);
  const misses = useTrainingStore((state) => state.errors);
  const accuracy = useTrainingStore((state) => getTrainingAccuracy(state.hits, state.errors));
  const isLowStamina = !infiniteStamina && stamina <= trainingDefaults.player.staminaMax * 0.25;
  const feedback = useTrainingStore((state) => state.lastFeedback);
  const setLauncherSpeed = useTrainingStore((state) => state.setLauncherSpeed);
  const setMode = useTrainingStore((state) => state.setMode);
  const setInfiniteStamina = useTrainingStore((state) => state.setInfiniteStamina);
  const setPanelOpen = useTrainingStore((state) => state.setPanelOpen);
  const setEquippedAbilities = useTrainingStore((state) => state.setEquippedAbilities);

  useEffect(() => {
    let timeout = 0;
    let hintTimeout = 0;
    const onDashHint = (event: Event) => {
      setDashHint((event as CustomEvent<string>).detail);
      window.clearTimeout(hintTimeout);
      hintTimeout = window.setTimeout(() => setDashHint(""), 1300);
    };
    window.addEventListener("dash-hint", onDashHint);
    const onAbilityActivated = (event: Event) => {
      const ability = (event as CustomEvent<AbilityId>).detail;
      if (!TRAINING_ABILITY_IDS.includes(ability)) return;
      const soundCue = getAbilitySoundCue(ability);
      if (ability !== "timeSlow" && soundCue) playGameSound(soundCue);
      setDashHint("");
      setAbilityNotice(ability);
      window.clearTimeout(timeout);
      timeout = window.setTimeout(() => setAbilityNotice(null), 1_000);
    };
    window.addEventListener("training-ability-activated", onAbilityActivated);
    return () => {
      window.clearTimeout(hintTimeout);
      window.removeEventListener("dash-hint", onDashHint);
      window.removeEventListener("training-ability-activated", onAbilityActivated);
      window.clearTimeout(timeout);
    };
  }, []);

  return (
    <main className={["training-screen", isLeaving && "is-leaving", timeSlowActive && "is-time-slow", abilityNotice === "recovery" && "is-recovering"].filter(Boolean).join(" ")} tabIndex={-1}
      onClickCapture={(event) => {
        if (event.target instanceof Element && event.target.closest(".power-picker")) return;
        // A label forwards a second click to its input after moving focus.
        if (event.detail > 0 || (event.target instanceof HTMLInputElement && !event.target.matches(":focus-visible"))) {
          event.currentTarget.focus({ preventScroll: true });
        }
      }}
      onContextMenu={(event) => event.preventDefault()}>
      <Canvas
        shadows={isE2EFastRender ? false : "percentage"}
        dpr={isE2EFastRender ? 0.5 : [1, 1.5]}
        camera={{ position: GAMEPLAY_CAMERA.position, fov: GAMEPLAY_CAMERA.fov, near: 0.1, far: 100 }}
        gl={{ antialias: !isE2EFastRender, powerPreference: isE2EFastRender ? "low-power" : "high-performance" }}
      >
        <color attach="background" args={["#9fd4e5"]} />
        <fog attach="fog" args={["#bed9d2", 37, 108]} />
        <hemisphereLight args={["#eefaff", "#567044", 0.85]} />
        <ambientLight intensity={0.58} />
        <directionalLight
          color="#fff1d4"
          position={[-8, 16, 6]}
          intensity={2.35}
          castShadow={!isE2EFastRender}
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-16} shadow-camera-right={16}
          shadow-camera-top={16} shadow-camera-bottom={-16}
          shadow-normalBias={0.025} shadow-bias={-0.0004}
        />
        <TrainingWorld recovering={abilityNotice === "recovery"} feedbackRef={feedbackRef} launcherSpeed={launcherSpeed} mode={mode} chargeMeterRef={chargeMeterRef} />
        {showStats && <RenderStats />}
      </Canvas>

      <header className="training-topbar">
        <button className="quiet-button" onClick={onExit} type="button">
          ← Menu
        </button>
        <div className="training-title">
          <span className={`status-dot${error ? " is-error" : ""}`} />
          <div>
            <strong>TENNIS DUEL</strong>
            <span>{error ? "Falha na simulação" : ready ? "Simulação ativa" : "Preparando quadra…"}</span>
          </div>
        </div>
        <button
          className="quiet-button panel-toggle"
          aria-label={panelOpen ? "Recolher painel" : "Abrir painel"}
          onClick={() => setPanelOpen(!panelOpen)}
          type="button"
        >
          <span aria-hidden="true">⚙</span>
        </button>
      </header>

      <section className="training-score" aria-label="Estatísticas do treino">
        <div><small>BOLAS</small><strong>{ballsLaunched}</strong></div>
        <div><small>REBATES</small><strong>{hits}</strong></div>
        <div><small>ERROS</small><strong>{misses}</strong></div>
        <div><small>ACERTO</small><strong>{accuracy}%</strong></div>
      </section>

      <div
        ref={chargeMeterRef}
        className="charge-meter"
        hidden
        role="progressbar"
        aria-label="Força do golpe"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        aria-valuetext="Força 0%"
      >
        <div className="charge-meter__ring" aria-hidden="true" />
      </div>

      {countdown > 0 && ready && (
        <div className="countdown-overlay" aria-live="polite">{Math.ceil(countdown)}</div>
      )}

      {feedback && (
        <div ref={feedbackRef} onAnimationEnd={(event) => { event.currentTarget.hidden = true; }} key={hits + misses} className={`hit-feedback hit-feedback-${feedback.toLowerCase()}`} aria-live="polite">
          {feedback === "Perfect" ? "PERFEITO" : feedback === "Good" ? "BOM" : "ERRO"}
        </div>
      )}
      {dashHint && <div className="training-ability-notice" role="status"><PowerIcon id="flashDash"/>{dashHint}</div>}
      {!dashHint && abilityNotice && <div className="training-ability-notice" role="status"><PowerIcon id={abilityNotice}/>{abilityName(abilityNotice)}</div>}

      <aside className={`training-panel ${panelOpen ? "is-open" : "is-closed"}`}>
        <div className="panel-heading">
          <div>
            <span className="panel-kicker">AJUSTES DE TREINO</span>
            <h2>Pratique no seu ritmo</h2>
          </div>
          <button
            className="icon-button"
            aria-label="Recolher painel"
            onClick={() => setPanelOpen(false)}
            type="button"
          >×</button>
        </div>
        <fieldset className="training-modes">
          <legend>Modo de treino</legend>
          {(["rally", "serve", "robot"] as const).map((value) => (
            <label key={value}>
              <input type="radio" name="training-mode" value={value}
                checked={mode === value} onChange={() => setMode(value)} />
              <span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  {value === "robot" ? (
                    <path d="M12 3v4M10 3h4M5 7h14l2 3v8l-2 2H5l-2-2v-8zM8 12v2m8-2v2m-6 3h4" />
                  ) : value === "serve" ? (
                    <path d="M12 20V9m-4 4 4-4 4 4M4 21h16M14.5 4a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z" />
                  ) : (
                    <path d="M3 21l6-6m-2 0 2 2m10-5c-3 3-7 4-9 2s-1-6 2-9 7-4 9-2 1 6-2 9ZM12 7l5 5m-7-1 5-5" />
                  )}
                </svg>
                {value === "rally" ? "Rebatida" : value === "serve" ? "Saque" : "Partida contra robô"}
              </span>
            </label>
          ))}
        </fieldset>
        {mode === "serve" && (
          <button
            className="serve-action-button"
            data-serve-action
            onPointerDown={(event) => {
              event.preventDefault();
              window.dispatchEvent(new Event("tennis-serve-pointerdown"));
            }}
            type="button"
          >
            Segure para sacar
          </button>
        )}
        {mode !== "serve" && (
          <label className="range-control">
            <span>Velocidade do lançador <strong>{launcherSpeed.toFixed(1)} m/s</strong></span>
            <input
              type="range"
              min={config.ball.launcher.minSpeed}
              max={config.ball.launcher.maxSpeed}
              step="0.5"
              value={launcherSpeed}
              onChange={(event) => setLauncherSpeed(Number(event.currentTarget.value))}
            />
          </label>
        )}
        <label className="toggle-control">
          <span><strong>Stamina infinita</strong></span>
          <input
            type="checkbox"
            checked={infiniteStamina}
            onChange={(event) => setInfiniteStamina(event.currentTarget.checked)}
          />
        </label>
        <label className="toggle-control">
          <span><strong>Energia infinita</strong></span>
          <input type="checkbox" checked={infiniteEnergy} onChange={(event) => setInfiniteEnergy(event.currentTarget.checked)} />
        </label>
        <section className="training-ability-loadout" aria-label="Seleção dos poderes do treino">
          <strong>Poderes do treino</strong>
          <small>Selecione um poder para trocar de tecla.</small>
          <PowerPicker equipped={equippedAbilities} cooldowns={abilityCooldowns} onPick={(slot, power) => {
            const next = [...equippedAbilities];
            const previous = next.indexOf(power);
            if (previous >= 0) next[previous] = next[slot]!;
            next[slot] = power;
            setEquippedAbilities(next);
            document.querySelector<HTMLElement>(".training-screen")?.focus({ preventScroll: true });
          }} />
          <small>{infiniteEnergy ? "Energia ilimitada. As recargas continuam ativas." : "Rebatidas e saques válidos geram 5%."}</small>
        </section>
        {error && <p className="training-error">{error}</p>}
      </aside>

      <div className={isLowStamina ? "stamina-hud is-low" : "stamina-hud"} aria-label={`Stamina ${infiniteStamina ? "infinita" : `${Math.round(stamina)}%${isLowStamina ? ", baixa" : ""}`}`}>
        <span aria-hidden="true">&#9889;</span>
        <div className="stamina-track" role="progressbar" aria-label="Stamina" aria-valuemin={0} aria-valuemax={trainingDefaults.player.staminaMax} aria-valuenow={infiniteStamina ? trainingDefaults.player.staminaMax : stamina} aria-valuetext={infiniteStamina ? "Infinita" : `${Math.round(stamina)}%${isLowStamina ? ", baixa" : ""}`}>
          <span style={{ width: `${infiniteStamina ? 100 : stamina}%` }} />
        </div>
        {!infiniteStamina && <strong>{Math.round(stamina)}%</strong>}
      </div>

      <PowerHud abilities={equippedAbilities} cooldowns={abilityCooldowns} energy={specialEnergy} stamina={infiniteStamina ? 100 : stamina} infinite={infiniteEnergy} />
      {robotPoisoned && <small className="training-poison-status">Robô envenenado</small>}

      <div className="training-controls">
        <span><kbd>WASD</kbd> mover <kbd>Shift</kbd> correr</span>
        <span><kbd>Espaço</kbd> saltar <kbd>F</kbd> mergulhar</span>
        <span><kbd>1–5</kbd> ativar poderes</span>
        {mode === "serve" ? (
          <span><kbd>Esquerdo</kbd> segure e solte para sacar</span>
        ) : (
          <>
            <span><kbd>Esquerdo</kbd> backhand <kbd>Direito</kbd> forehand</span>
            <span><kbd>Meio</kbd> smash · Segure para carregar</span>
          </>
        )}
      </div>
    </main>
  );
}

function TrainingWorld({
  recovering,
  launcherSpeed,
  mode,
  feedbackRef,
  chargeMeterRef,
}: {
  recovering: boolean;
  launcherSpeed: number;
  mode: "rally" | "serve" | "robot";
  feedbackRef: RefObject<HTMLDivElement | null>;
  chargeMeterRef: RefObject<HTMLDivElement | null>;
}) {
  const runtimeRef = useRef<Runtime | null>(null);
  const feedbackPoint = useMemo(() => new THREE.Vector3(), []);
  const playerRef = useRef<THREE.Group | null>(null);
  const robotRef = useRef<THREE.Group | null>(null);
  const torsoRef = useRef<THREE.Group | null>(null);
  const leftArmRef = useRef<THREE.Group | null>(null);
  const leftElbowRef = useRef<THREE.Group | null>(null);
  const ballRef = useRef<THREE.Mesh | null>(null);
  const ballShadowRef = useRef<THREE.Mesh | null>(null);
  const landingMarkerRef = useRef<THREE.Group | null>(null);
  const racketRef = useRef<THREE.Group | null>(null);
  const rightUpperArmRef = useRef<THREE.Mesh | null>(null);
  const rightForearmRef = useRef<THREE.Mesh | null>(null);
  const rightElbowRef = useRef<THREE.Mesh | null>(null);
  const rightHandRef = useRef<THREE.Group | null>(null);
  const rightWristbandRef = useRef<THREE.Mesh | null>(null);
  const leftLegRef = useRef<THREE.Group | null>(null);
  const rightLegRef = useRef<THREE.Group | null>(null);
  const leftKneeRef = useRef<THREE.Group | null>(null);
  const rightKneeRef = useRef<THREE.Group | null>(null);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const cameraTarget = useMemo(() => new THREE.Vector3(...GAMEPLAY_CAMERA.target), []);
  const ballTrailGeometry = useMemo(() => createBallTrailGeometry(), []);
  const ballTrailMaterial = useMemo(() => createBallTrailMaterial(), []);

  useEffect(() => () => {
    ballTrailGeometry.dispose();
    ballTrailMaterial.dispose();
  }, [ballTrailGeometry, ballTrailMaterial]);

  useEffect(() => {
    let cancelled = false;
    const store = useTrainingStore.getState();
    const detachTestApi = attachTrainingTestApi(() => {
      const current = runtimeRef.current;
      const state = useTrainingStore.getState();
      const racketPose = current ? getRacketPose(current) : null;
      return {
        status: state.error ? "error" : state.ready ? "ready" : "initializing",
        mode: current?.mode ?? state.mode,
        robotReturns: current?.robotReturns ?? 0,
        robotVisible: robotRef.current?.visible ?? false,
        robotPosition: current ? { ...current.robotPosition } : null,
        robotReturnTarget: current?.lastRobotReturnTarget ?? null,
        serveProgress: current?.serveAction ? Math.min(1, current.serveAction.elapsed / SERVE_ACTION_DURATION_SECONDS) : null,
        serveContacted: current?.serveAction?.contacted ?? false,
        serveTarget: current?.lastServeTarget ?? null,
        error: state.error,
        countdown: current?.countdown ?? null,
        player: current ? { ...current.player } : null,
        renderedPlayer: playerRef.current
          ? { x: playerRef.current.position.x, z: playerRef.current.position.z }
          : null,
        racketPose: racketPose
          ? {
              x: racketPose.worldPosition.x,
              y: racketPose.worldPosition.y,
              z: racketPose.worldPosition.z,
              rotationZ: racketPose.rotation.z,
            }
          : null,
        racketVisual: getRacketVisualSnapshot(racketRef.current),
        racketGripDistance: getRacketGripDistance(racketRef.current, rightHandRef.current),
        camera: {
          position: { x: camera.position.x, y: camera.position.y, z: camera.position.z },
          target: { x: cameraTarget.x, y: cameraTarget.y, z: cameraTarget.z },
          courtCornersVisible: areCourtCornersVisible(camera),
        },
        landing: current?.predictedLanding ?? null,
        landingMarkerVisible: landingMarkerRef.current?.visible ?? false,
        charging: current ? current.chargeStartedAt !== null : false,
        chargeKind: current?.chargeKind ?? null,
        chargeRatio: current ? getChargeRatio(current) : 0,
        ballTrailPointCount: current?.ballTrailSamples.length ?? 0,
        swing: current?.swing
          ? {
              kind: current.swing.kind,
              strokeSide: current.swing.strokeSide,
              elapsed: current.swing.elapsed,
              chargeRatio: current.swing.chargeRatio,
              contactTargetWorld: current.swing.contactTargetWorld,
            }
          : null,
        keys: current ? [...current.keys] : [],
        ballsLaunched: state.ballsLaunched,
        hits: state.hits,
        errors: state.errors,
        ball: current?.ballActive ? { ...current.physics.ballBody.translation() } : null,
        ballVelocity: current?.ballActive ? { ...current.physics.ballBody.linvel() } : null,
        aim: current ? { ...current.aim } : { x: 0, z: 0 },
        playerMotion: current
          ? {
              phase: getPlayerActionPhase(current),
              height: getPlayerHeight(current),
              stamina: current.stamina,
              diveDirection: current.playerAction.diveDirection,
              diveProgress: getPlayerDiveProgress(current),
            }
          : null,
        playerRootRotationX: playerRef.current?.rotation.x ?? null,
        playerRootRotationY: playerRef.current?.rotation.y ?? null,
        characterVisual: getCharacterVisualSnapshot(playerRef.current, camera),
        mascotParts: getMascotPartsSnapshot(playerRef.current),
        characterMotion: {
          leftLegRotationX: leftLegRef.current?.rotation.x ?? null,
          rightLegRotationX: rightLegRef.current?.rotation.x ?? null,
          leftLegRotationZ: leftLegRef.current?.rotation.z ?? null,
          rightLegRotationZ: rightLegRef.current?.rotation.z ?? null,
          leftKneeRotationX: leftKneeRef.current?.rotation.x ?? null,
          rightKneeRotationX: rightKneeRef.current?.rotation.x ?? null,
          leftArmRotationX: leftArmRef.current?.rotation.x ?? null,
          leftArmRotationZ: leftArmRef.current?.rotation.z ?? null,
          leftElbowRotationX: leftElbowRef.current?.rotation.x ?? null,
          rightElbowPosition: rightElbowRef.current
            ? {
                x: rightElbowRef.current.position.x,
                y: rightElbowRef.current.position.y,
                z: rightElbowRef.current.position.z,
              }
            : null,
          torsoRotationX: torsoRef.current?.rotation.x ?? null,
          torsoRotationY: torsoRef.current?.rotation.y ?? null,
          torsoRotationZ: torsoRef.current?.rotation.z ?? null,
          torsoPositionX: torsoRef.current?.position.x ?? null,
          racketLocalPosition: racketRef.current
            ? {
                x: racketRef.current.position.x,
                y: racketRef.current.position.y,
                z: racketRef.current.position.z,
              }
            : null,
        },
        animationSettingsAvailable: Boolean(config.player.animation),
      };
    });
    store.setReady(false);
    store.setError(null);

    void createTrainingPhysicsWorld({
      gravity: config.physics.gravity,
      fixedStepSeconds: config.physics.fixedStepSeconds,
      court: {
        halfWidth: halfCourt.halfWidth,
        halfLength: halfCourt.halfLength,
        sideRunoff: halfCourt.sideRunoff,
        baselineRunoff: halfCourt.baselineRunoff,
        netHeight: config.court.netHeight,
      },
      player: {
        start: config.player.start,
        collider: config.player.collider,
      },
      ball: {
        radius: config.ball.radius,
        restitution: config.ball.restitution,
      },
      racket: { sensorHalfExtents: config.racket.sensorHalfExtents },
    }).then((physics) => {
      if (cancelled) {
        physics.dispose();
        return;
      }

      runtimeRef.current = {
        physics,
        accumulator: 0,
        elapsed: 0,
        uiAccumulator: 0,
        countdown: config.countdownSeconds,
        countdownStartedAtMilliseconds: performance.now(),
        nextLaunchAt: config.countdownSeconds,
        ballAge: 0,
        ballTrailSamples: [],
        ballActive: false,
        ballAttempted: false,
        player: { ...config.player.start },
        robotPosition: { x: 0, z: -halfCourt.halfLength + 0.75 },
        robotTarget: null,
        robotHasValidBounce: false,
        lastRobotReturnTarget: null,
        preparationBlend: 0,
        gaitPhase: 0,
        headingYaw: config.player.animation.readyStanceYawRadians,
        playerAction: {
          phase: "grounded",
          elapsedSeconds: 0,
          diveDirection: { x: 0, z: -1 },
        },
        jumpRequested: false,
        diveRequested: false,
        stamina: config.player.staminaMax,
        aim: { x: 0, z: -5 },
        keys: new Set<string>(),
        chargeStartedAt: null,
        chargeButton: 0,
        chargeKind: null,
        // Physics starts at the rally origin. Apply the selected mode on the first step.
        mode: "rally",
        lastHitBy: "launcher",
        robotReturns: 0,
        serveSide: "deuce",
        serveAction: null,
        lastServeTarget: null,
        swing: null,
        rallyHits: 0,
        predictedLanding: null,
        racketQuaternion: new THREE.Quaternion(),
        armedAbilities: new Set(),
        curve: null,
        dashPending: false,
        poisonedBall: false,
        poisonedRobot: false,
        timeSlowEndsAt: 0,
        abilityReadyAt: { curveShot: 0, timeSlow: 0, recovery: 0, flashDash: 0, poisonShot: 0 },
        groundBounces: 0,
        wasGrounded: false,
        flashDashEffect: null,
      };
      store.setReady(true);
    }).catch((reason: unknown) => {
      if (cancelled) return;
      console.error("[TrainingScene] Falha ao inicializar a física do treino", reason);
      const message = reason instanceof Error ? reason.message : "Falha ao iniciar a física.";
      store.setError(message);
    });

    return () => {
      cancelled = true;
      detachTestApi();
      runtimeRef.current?.physics.dispose();
      runtimeRef.current = null;
      useTrainingStore.getState().setReady(false);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.repeat) unlockGameAudio();
      const runtime = runtimeRef.current;
      if (!runtime) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest(
            "textarea, input:not([type='range']):not([type='checkbox']):not([type='radio']), [contenteditable='true']",
          ))
      ) {
        return;
      }
      const isInteractiveControl =
        target instanceof HTMLElement &&
        Boolean(
          target.closest("input, button, select, a"),
        );
      if (/^(?:Digit|Numpad)[1-5]$/.test(event.code) && !event.repeat && runtime.countdown <= 0) {
        event.preventDefault();
        unlockGameAudio();
        activateTrainingAbility(runtime, Number(event.code.slice(-1)) - 1);
      }
      if (isInteractiveControl && ["KeyW", "KeyA", "KeyS", "KeyD", "KeyF"].includes(event.code)) {
        document.querySelector<HTMLElement>(".training-screen")?.focus({ preventScroll: true });
      }
      if (!isInteractiveControl || event.code === "KeyF") {
        if (["Space", "KeyF", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) {
          event.preventDefault();
        }
        if (!event.repeat && runtime.countdown <= 0) {
          if (event.code === "Space") runtime.jumpRequested = true;
          if (event.code === "KeyF") runtime.diveRequested = true;
        }
      }
      runtime.keys.add(event.code);
    };
    const onKeyUp = (event: KeyboardEvent) => runtimeRef.current?.keys.delete(event.code);
    const onWindowBlur = () => {
      const runtime = runtimeRef.current;
      if (!runtime) return;
      runtime.keys.clear();
      runtime.chargeStartedAt = null;
      runtime.chargeKind = null;
      runtime.jumpRequested = false;
      runtime.diveRequested = false;
    };
    const onWindowPointerDown = (event: PointerEvent) => {
      const runtime = runtimeRef.current;
      const target = event.target;
      if (target instanceof HTMLCanvasElement) {
        target.closest<HTMLElement>(".training-screen")?.focus({ preventScroll: true });
      }
      if (runtime && runtime.mode !== "serve" && target instanceof HTMLCanvasElement &&
          !runtime.swing && runtime.countdown <= 0 && runtime.chargeStartedAt === null && event.button <= 2) {
        event.preventDefault();
        runtime.chargeButton = event.button;
        runtime.chargeStartedAt = performance.now();
        runtime.chargeKind = event.button === 1 ? "smash" : "regular";
        return;
      }
      if (
        !runtime ||
        event.button !== 0 ||
        runtime.mode !== "serve" ||
        runtime.countdown > 0 ||
        runtime.ballActive ||
        runtime.swing ||
        runtime.chargeStartedAt !== null ||
        !(target instanceof HTMLElement && target.closest("canvas, [data-serve-action]"))
      ) return;
      runtime.chargeStartedAt = performance.now();
      runtime.chargeKind = "regular";
    };
    const onServeControlDown = () => {
      const runtime = runtimeRef.current;
      if (!runtime || runtime.mode !== "serve" || runtime.countdown > 0 || runtime.ballActive || runtime.swing || runtime.chargeStartedAt !== null) return;
      runtime.chargeStartedAt = performance.now();
      runtime.chargeKind = "regular";
    };
    const onPointerUp = (event: PointerEvent) => {
      const runtime = runtimeRef.current;
      if (!runtime || runtime.swing || runtime.chargeStartedAt === null || !runtime.chargeKind) return;
      const expectedButton = runtime.mode === "serve" ? 0 : runtime.chargeButton;
      if (event.button !== expectedButton) return;
      const chargedSeconds = Math.max(0, (performance.now() - runtime.chargeStartedAt) / 1000);
      const kind = runtime.chargeKind;
      const chargeRatio = Math.min(1, chargedSeconds / config.shot.maxChargeSeconds);
      runtime.chargeStartedAt = null;
      runtime.chargeKind = null;
      if (runtime.mode === "serve" && !runtime.ballActive && kind === "regular") {
        if (getPlayerActionPhase(runtime) === "grounded") beginServe(runtime, chargeRatio);
        return;
      }
      runtime.swing = {
        kind,
        strokeSide: runtime.chargeButton === 0 ? "backhand" : "forehand",
        chargeRatio,
        elapsed: 0,
        contactTargetWorld: calculateRacketContactTarget(runtime),
      };
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointerdown", onWindowPointerDown, true);
    window.addEventListener("tennis-serve-pointerdown", onServeControlDown);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointerdown", onWindowPointerDown, true);
      window.removeEventListener("tennis-serve-pointerdown", onServeControlDown);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, []);

  useFrame((_, frameDelta) => {
    const runtime = runtimeRef.current;
    if (!runtime) return;

    runtime.countdown = getRemainingCountdownSeconds(
      config.countdownSeconds,
      runtime.countdownStartedAtMilliseconds,
      performance.now(),
    );

    const step = config.physics.fixedStepSeconds;
    const maximumFrameDelta = step * config.physics.maxCatchUpSteps;
    runtime.accumulator = Math.min(
      runtime.accumulator + Math.min(frameDelta, maximumFrameDelta),
      maximumFrameDelta,
    );

    try {
      while (runtime.accumulator >= step) {
        if (runtime.mode !== mode) {
          runtime.mode = mode;
          runtime.jumpRequested = false;
          runtime.diveRequested = false;
          runtime.dashPending = false;
          runtime.ballActive = false;
          runtime.ballAttempted = false;
          runtime.swing = null;
          runtime.serveAction = null;
          runtime.robotPosition = { x: 0, z: -halfCourt.halfLength + 0.75 };
          runtime.robotTarget = null;
          runtime.robotHasValidBounce = false;
          runtime.lastRobotReturnTarget = null;
          runtime.chargeStartedAt = null;
          runtime.chargeKind = null;
          runtime.armedAbilities.clear();
          runtime.curve = null;
          runtime.poisonedBall = false;
          runtime.poisonedRobot = false;
          runtime.timeSlowEndsAt = 0;
          useTrainingStore.getState().setRobotPoisoned(false);
          runtime.physics.ballBody.setTranslation({ x: 0, y: -10, z: 0 }, true);
          runtime.nextLaunchAt = runtime.elapsed + (mode === "serve" ? 1e9 : 0.8);
          if (mode === "serve") {
            runtime.player.x = runtime.serveSide === "deuce" ? 1.5 : -1.5;
            runtime.player.z = clampToRange(runtime.player.z, halfCourt.halfLength - 3, halfCourt.halfLength - 0.35);
            const playerBodyPosition = runtime.physics.playerBody.translation();
            runtime.physics.playerBody.setTranslation({ x: runtime.player.x, y: playerBodyPosition.y, z: runtime.player.z }, true);
          }
        }
        stepSimulation(runtime, step, launcherSpeed);
        runtime.accumulator -= step;
      }

      tintTrail(ballTrailMaterial, runtime.curve !== null, runtime.poisonedBall);
      updateVisuals(
        runtime,
        playerRef.current,
        torsoRef.current,
        leftArmRef.current,
        leftElbowRef.current,
        leftLegRef.current,
        rightLegRef.current,
        leftKneeRef.current,
        rightKneeRef.current,
        ballRef.current,
        ballTrailGeometry,
        camera.position,
        ballShadowRef.current,
        landingMarkerRef.current,
        racketRef.current,
        rightUpperArmRef.current,
        rightForearmRef.current,
        rightElbowRef.current,
        rightHandRef.current,
        rightWristbandRef.current,
      );
      if (robotRef.current) {
        robotRef.current.visible = mode === "robot";
        robotRef.current.position.x = runtime.robotPosition.x;
        robotRef.current.position.z = runtime.robotPosition.z;
      }
      camera.lookAt(cameraTarget);
      const label = feedbackRef.current;
      const player = playerRef.current;
      if (label && !label.hidden && player) {
        feedbackPoint.set(0, 2.05, 0);
        player.localToWorld(feedbackPoint).project(camera);
        label.style.left = ((1 + feedbackPoint.x) * size.width / 2) + "px";
        label.style.top = ((1 - feedbackPoint.y) * size.height / 2) + "px";
      }
      updateChargeMeter(chargeMeterRef.current, runtime, camera, size.width, size.height);

      runtime.uiAccumulator += frameDelta;
      if (runtime.uiAccumulator >= 0.1) {
        runtime.uiAccumulator = 0;
        const store = useTrainingStore.getState();
        store.setTimeSlowActive(runtime.timeSlowEndsAt > runtime.elapsed);
        store.setStamina(runtime.stamina);
        store.setCountdown(runtime.countdown);
        store.setRobotPoisoned(runtime.poisonedRobot);
        store.setAbilityCooldowns(Object.fromEntries(TRAINING_ABILITY_IDS.map((id) => [
          id,
          Math.max(0, (runtime.abilityReadyAt[id] - runtime.elapsed) * 1_000),
        ])) as Record<AbilityId, number>);
      }
    } catch (reason: unknown) {
      runtimeRef.current = null;
      console.error("[TrainingScene] Falha ao atualizar a simulação do treino", reason);
      try {
        runtime.physics.dispose();
      } catch {
        // Keep the original simulation failure visible to the player.
      }
      const store = useTrainingStore.getState();
      store.setReady(false);
      store.setError(reason instanceof Error ? reason.message : "Falha ao executar a simulação.");
    }
  });

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    unlockGameAudio();
    const runtime = runtimeRef.current;
    if (
      !runtime ||
      runtime.countdown > 0 ||
      runtime.swing ||
      runtime.chargeStartedAt !== null ||
      (runtime.mode === "serve" && runtime.ballActive)
    ) return;
    if (event.button > 2 || (runtime.mode === "serve" && event.button !== 0)) return;
    event.nativeEvent.preventDefault();
    runtime.chargeButton = event.button;
    runtime.chargeStartedAt = performance.now();
    runtime.chargeKind = event.button === 1 ? "smash" : "regular";
  };

  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    if (runtime.mode === "serve") {
      const box = getServeTargetBox(runtime);
      runtime.aim = {
        x: clampToRange(event.point.x, box.minX, box.maxX),
        z: clampToRange(event.point.z, box.minZ, box.maxZ),
      };
      return;
    }
    runtime.aim = clampAimToOpponentHalf(
      { x: event.point.x, z: event.point.z },
      halfCourt,
      config.shot.aimAssistOffsetMeters,
    );
  };

  return (
    <>
      <Court canRotateAds={() => !runtimeRef.current?.ballActive} showLauncher={mode === "rally"} showAudience={!isE2EFastRender} onPointerDown={onPointerDown} onPointerMove={onPointerMove} />
      <TrainingDashTrail runtimeRef={runtimeRef} />
      <group ref={playerRef}>
          {recovering && <RecoveryPulse />}
        <Mascot
          torsoRef={torsoRef}
          leftArmRef={leftArmRef}
          leftElbowRef={leftElbowRef}
          rightUpperArmRef={rightUpperArmRef}
          rightForearmRef={rightForearmRef}
          rightElbowRef={rightElbowRef}
          rightHandRef={rightHandRef}
          rightWristbandRef={rightWristbandRef}
          leftLegRef={leftLegRef}
          rightLegRef={rightLegRef}
          leftKneeRef={leftKneeRef}
          rightKneeRef={rightKneeRef}
        />
        <group ref={racketRef}>
          <Racket />
        </group>
      </group>
      <group ref={robotRef} position={[0, 0, -halfCourt.halfLength + 0.75]} visible={mode === "robot"}>
        {mode === "robot" && <PracticePartner runtimeRef={runtimeRef} />}
      </group>
      <mesh ref={ballRef} visible={false} castShadow>
        <sphereGeometry args={[config.ball.visualRadius * 1.32, 16, 12]} />
        <mesh>
          <sphereGeometry args={[config.ball.visualRadius * 1.58, 16, 12]} />
          <meshBasicMaterial color="#34421b" side={THREE.BackSide} />
        </mesh>
        <meshStandardMaterial
          color="#eaff27"
          emissive="#c9ee11"
          emissiveIntensity={0.65}
          roughness={0.54}
        />
      </mesh>
      <mesh
        geometry={ballTrailGeometry}
        material={ballTrailMaterial}
        frustumCulled={false}
        renderOrder={2}
      />
      <mesh ref={ballShadowRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <circleGeometry args={[0.16, 20]} />
        <meshBasicMaterial color="#352b25" transparent opacity={0.24} depthWrite={false} />
      </mesh>
      <group ref={landingMarkerRef} visible={false}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
          <circleGeometry args={[0.28, 28]} />
          <meshBasicMaterial color="#302921" transparent opacity={0.38} depthWrite={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.017, 0]}>
          <ringGeometry args={[0.29, 0.34, 28]} />
          <meshBasicMaterial color="#f0ead1" transparent opacity={0.88} depthWrite={false} />
        </mesh>
      </group>
    </>
  );
}

function stepSimulation(runtime: Runtime, deltaSeconds: number, launcherSpeed: number) {
  runtime.elapsed += deltaSeconds;
  const previousRacketPose: ContactTransform = {
    position: { ...runtime.physics.racketBody.translation() },
    rotation: { ...runtime.physics.racketBody.rotation() },
  };
  if (runtime.countdown > 0) {
    runtime.jumpRequested = false;
    runtime.diveRequested = false;
  } else {
    const keys = runtime.keys;
    const playerBodyPosition = runtime.physics.playerBody.translation();
    const playerBodyVelocity = runtime.physics.playerBody.linvel();
    const infiniteStamina = useTrainingStore.getState().infiniteStamina;
    const movement = {
      x: Number(keys.has("KeyD")) - Number(keys.has("KeyA")),
      z: Number(keys.has("KeyS")) - Number(keys.has("KeyW")),
    };
    const effectiveMovement = runtime.mode === "serve" && runtime.serveAction
      ? { x: 0, z: 0 }
      : movement;
    if (runtime.playerAction.phase !== "diving" && runtime.playerAction.phase !== "recovering") {
      const targetYaw = getMovementHeadingTarget({
        movement: effectiveMovement,
        readyYawRadians: config.player.animation.readyStanceYawRadians,
        currentYawRadians: runtime.headingYaw,
      });
      if (!runtime.serveAction) runtime.headingYaw = advancePlayerHeading(
        runtime.headingYaw,
        targetYaw,
        deltaSeconds,
        config.player.animation.headingTurnRadiansPerSecond,
      );
    }
    const actionStep = stepPlayerActions(
      runtime.player,
      runtime.playerAction,
      {
        movement: {
          x: effectiveMovement.x,
          z: effectiveMovement.z,
          sprint: keys.has("ShiftLeft") || keys.has("ShiftRight"),
        },
        jumpPressed: !runtime.serveAction && runtime.jumpRequested,
        divePressed: !runtime.serveAction && runtime.diveRequested && runtime.swing === null,
        grounded: isPlayerGrounded(playerBodyPosition.y, playerBodyVelocity.y),
      },
      deltaSeconds,
      runtime.stamina,
      infiniteStamina,
      {
        walkSpeed: config.player.walkSpeed,
        sprintSpeed: config.player.sprintSpeed,
        staminaMax: config.player.staminaMax,
        sprintDrainPerSecond: config.player.sprintDrainPerSecond * (runtime.timeSlowEndsAt > runtime.elapsed ? 0.2 : 1),
        staminaRegenPerSecond: config.player.staminaRegenPerSecond * (runtime.timeSlowEndsAt > runtime.elapsed ? 0.2 : 1),
        jumpStaminaCost: config.player.jump.staminaCost,
        diveStaminaCost: config.player.dive.staminaCost,
        diveDistanceMeters: config.player.dive.distanceMeters,
        diveDurationSeconds: config.player.dive.durationSeconds,
        diveRecoverySeconds: config.player.dive.recoverySeconds,
      },
      halfCourt,
    );
    const previousPosition = runtime.player;
    runtime.player = runtime.mode === "serve"
      ? {
          x: clampToRange(actionStep.position.x, ...getServingPlayerXBounds(runtime)),
          z: clampToRange(actionStep.position.z, halfCourt.halfLength - 3, halfCourt.halfLength - 0.35),
        }
      : actionStep.position;
    const distance = Math.hypot(runtime.player.x - previousPosition.x, runtime.player.z - previousPosition.z);
    const running = distance > config.player.walkSpeed * deltaSeconds * 1.01;
    const cadence = running ? config.player.animation.sprintCadenceHz : config.player.animation.walkCadenceHz;
    if (actionStep.action.phase === "grounded") {
      const foot = Math.floor(runtime.gaitPhase / Math.PI);
      runtime.gaitPhase += distance * cadence * 2 * Math.PI / (running ? config.player.sprintSpeed : config.player.walkSpeed);
      if (Math.floor(runtime.gaitPhase / Math.PI) !== foot) playStep();
    }
    if (!runtime.swing) {
      const back = runtime.mode !== "serve" && runtime.chargeKind === "regular" && runtime.chargeButton === 0;
      runtime.preparationBlend = THREE.MathUtils.damp(runtime.preparationBlend, Number(back), 23, deltaSeconds);
    }
    runtime.playerAction = actionStep.action;
    runtime.jumpRequested = false;
    runtime.diveRequested = false;
    runtime.stamina = actionStep.stamina;
    if (actionStep.diveStarted) {
      runtime.chargeStartedAt = null;
      runtime.chargeKind = null;
      runtime.swing = {
        kind: "dive",
        strokeSide: "forehand",
        chargeRatio: config.player.dive.shotChargeRatio,
        elapsed: 0,
        contactTargetWorld: calculateDiveContactTarget(runtime),
      };
    }
    runtime.physics.playerBody.setTranslation(
      { x: runtime.player.x, y: playerBodyPosition.y, z: runtime.player.z },
      true,
    );
    if (actionStep.jumpStarted) {
      const playerBody = runtime.physics.playerBody;
      playerBody.applyImpulse(
        { x: 0, y: playerBody.mass() * config.player.jump.initialVerticalSpeed, z: 0 },
        true,
      );
    }

    if (runtime.swing) {
      runtime.swing.elapsed += deltaSeconds;
      if (runtime.swing.kind === "dive") {
        runtime.swing.contactTargetWorld = calculateDiveContactTarget(runtime);
      }
    }
    if (runtime.serveAction) updateServeAction(runtime, deltaSeconds);
    const racketPose = getRacketPose(runtime);
    runtime.physics.racketBody.setNextKinematicTranslation(racketPose.worldPosition);
    runtime.racketQuaternion.set(
      racketPose.worldRotation.x,
      racketPose.worldRotation.y,
      racketPose.worldRotation.z,
      racketPose.worldRotation.w,
    );
    runtime.physics.racketBody.setNextKinematicRotation(runtime.racketQuaternion);

    if (!runtime.ballActive && runtime.mode !== "serve" && runtime.elapsed >= runtime.nextLaunchAt) {
      launchBall(runtime, launcherSpeed);
    }
  }

  const previousBallPosition = { ...runtime.physics.ballBody.translation() };
  const timeScale = runtime.timeSlowEndsAt > runtime.elapsed ? 0.2 : 1;
  const world = runtime.physics.world as typeof runtime.physics.world & { timestep: number };
  const originalTimeStep = world.timestep;
  try {
    world.timestep = config.physics.fixedStepSeconds * timeScale;
    if (runtime.ballActive && runtime.curve !== null) {
      const body = runtime.physics.ballBody;
      const vx = curveVelocityX(runtime.curve, body.translation().x, world.timestep, halfCourt.halfWidth);
      body.setLinvel({ ...body.linvel(), x: vx }, true);
      if (runtime.curve.elapsed >= runtime.curve.landing.timeSeconds) runtime.curve = null;
    }
    world.step();
  } finally {
    world.timestep = originalTimeStep;
  }

  if (runtime.countdown > 0) return;
  if (runtime.dashPending) {
    const position = runtime.physics.ballBody.translation();
    if (!runtime.ballActive || runtime.lastHitBy === "player") runtime.dashPending = false;
    else if (position.z >= config.court.netClearance &&
      (position.y <= config.ball.radius + 0.14 || position.z >= halfCourt.halfLength - 0.4)) {
      runtime.dashPending = false;
      activateTrainingAbility(runtime, useTrainingStore.getState().equippedAbilities.indexOf("flashDash"));
    }
  }
  handleSwingContact(runtime, previousBallPosition, previousRacketPose);
  updateRobotMovement(runtime, deltaSeconds);
  updateRobotReturn(runtime);
  updateBallLifecycle(runtime);
}


function abilityName(id: AbilityId): string {
  return ({ curveShot: "Curve Shot", timeSlow: "Time Slow", recovery: "Recovery", flashDash: "Flash Dash", poisonShot: "Poison Shot" })[id];
}

function gainTrainingEnergy(runtime: Runtime, amount = 5) {
  if (runtime.timeSlowEndsAt > runtime.elapsed) return;
  const store = useTrainingStore.getState();
  if (!store.infiniteEnergy) store.setSpecialEnergy(store.specialEnergy + amount);
}

function activateTrainingAbility(runtime: Runtime, slot: number): void {
  const store = useTrainingStore.getState();
  const ability = store.equippedAbilities[slot];
  if (!ability || runtime.abilityReadyAt[ability] > runtime.elapsed) return;
  if (ability === "recovery" && !store.infiniteStamina && runtime.stamina >= config.player.staminaMax) return;
  if (!store.infiniteEnergy && store.specialEnergy < abilityRules[ability].energy) return;

  if (ability === "timeSlow") {
    if (runtime.timeSlowEndsAt > runtime.elapsed) return;
    const cost = config.player.staminaMax * 0.8;
    if (!store.infiniteStamina && runtime.stamina < cost) return;
    if (!store.infiniteStamina) runtime.stamina = Math.max(0, runtime.stamina - cost);
    runtime.timeSlowEndsAt = runtime.elapsed + 5;
  } else if (ability === "recovery") {
    runtime.stamina = Math.min(config.player.staminaMax, runtime.stamina + config.player.staminaMax * 0.3);
  } else if (ability === "flashDash") {
    const hint = (detail: string) => window.dispatchEvent(new CustomEvent("dash-hint", { detail }));
    if (!runtime.ballActive || runtime.lastHitBy === "player" || runtime.groundBounces > 1) {
      hint(runtime.mode === "serve" ? "Use na devolução" : "Aguarde a bola adversária");
      return;
    }
    const ball = runtime.physics.ballBody.translation();
    if (runtime.mode === "serve" || ball.z > halfCourt.halfLength || Math.abs(ball.x) > halfCourt.halfWidth) {
      hint("Bola fora da janela de defesa");
      return;
    }
    if (ball.z < config.court.netClearance) {
      if (!runtime.dashPending) {
        runtime.dashPending = true;
        hint("Interceptação preparada");
      }
      return;
    }
    runtime.dashPending = false;
    const oldPosition = { ...runtime.player };
    const { start, velocity } = flashReturn(ball, halfCourt.halfWidth, halfCourt.halfLength, config.physics.gravity.y, config.ball.radius);
    runtime.player = { x: start.x, z: start.z };
    runtime.physics.playerBody.setTranslation({ ...runtime.player, y: runtime.physics.playerBody.translation().y }, true);
    runtime.chargeStartedAt = null;
    runtime.chargeKind = null;
    runtime.swing = {
      kind: "regular", strokeSide: "forehand", chargeRatio: 0.5,
      elapsed: config.racket.idealContactSeconds, contactTargetWorld: start,
    };
    runtime.physics.ballBody.setTranslation(start, true);
    runtime.physics.ballBody.setLinvel(velocity, true);
    runtime.physics.ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
    runtime.ballAge = 0;
    runtime.rallyHits += 1;
    playGameSound("good");
    runtime.lastHitBy = "player";
    runtime.ballAttempted = true;
    runtime.robotHasValidBounce = false;
    runtime.groundBounces = 0;
    runtime.wasGrounded = false;
    runtime.flashDashEffect = { from: oldPosition, to: { ...runtime.player }, expiresAt: runtime.elapsed + 0.42 };
    runtime.poisonedBall = false;
    runtime.curve = null;
    store.registerHit("Good");
  } else if (ability === "curveShot" || ability === "poisonShot") {
    if (runtime.armedAbilities.has(ability)) return;
    runtime.armedAbilities.add(ability);
  }

  if (!store.infiniteEnergy) store.setSpecialEnergy(store.specialEnergy - abilityRules[ability].energy);
  if (ability === "flashDash") {
    gainTrainingEnergy(runtime);
    runtime.timeSlowEndsAt = 0;
  }
  runtime.abilityReadyAt[ability] = runtime.elapsed + abilityRules[ability].cooldownMs / 1000;
  window.dispatchEvent(new CustomEvent("training-ability-activated", { detail: ability }));
}

function getRacketPose(runtime: Runtime, serveProgressOverride?: number) {
  const swing = runtime.swing;
  const chargeRatio = getChargeRatio(runtime);
  const rootRotation = getPlayerRootRotation(runtime);
  const rootQuaternion = new THREE.Quaternion().setFromEuler(rootRotation);
  const diveProgress = getPlayerDiveProgress(runtime);
  const diveActive =
    runtime.playerAction.phase === "diving" || runtime.playerAction.phase === "recovering";
  const rootPosition = new THREE.Vector3(
    runtime.player.x,
    getPlayerHeight(runtime),
    runtime.player.z,
  );
  const contactTarget = swing?.contactTargetWorld
    ? new THREE.Vector3(
        swing.contactTargetWorld.x - rootPosition.x,
        swing.contactTargetWorld.y - rootPosition.y,
        swing.contactTargetWorld.z - rootPosition.z,
      ).applyQuaternion(rootQuaternion.clone().invert())
    : null;
  const localPose = calculateGuardedPose(config.racket.animation, {
    chargeRatio: runtime.mode === "serve" ? 0 : chargeRatio,
    preparationBlend: runtime.preparationBlend,
    strokeSide: swing?.strokeSide ?? (runtime.chargeButton === 0 ? "backhand" : "forehand"),
    ...(runtime.serveAction
      ? { serveProgress: serveProgressOverride ?? runtime.serveAction.elapsed / SERVE_ACTION_DURATION_SECONDS }
      : {}),
    ...(swing
      ? {
          swingProgress: swing.elapsed / config.racket.swingDurationSeconds,
          kind: swing.kind,
          ...(swing.kind === "dive" ? { diveProgress } : {}),
          ...(contactTarget
            ? { contactTarget: { x: contactTarget.x, y: contactTarget.y, z: contactTarget.z } }
            : {}),
        }
      : diveActive
        ? { kind: "dive", diveProgress }
        : runtime.chargeKind
          ? { kind: runtime.chargeKind }
          : {}),
  });
  const worldPosition = new THREE.Vector3(
    localPose.position.x,
    localPose.position.y,
    localPose.position.z,
  ).applyQuaternion(rootQuaternion).add(rootPosition);
  const localRotation = new THREE.Quaternion().setFromEuler(
    new THREE.Euler(localPose.rotation.x, localPose.rotation.y, localPose.rotation.z),
  );
  const worldRotation = rootQuaternion.clone().multiply(localRotation);
  return {
    ...localPose,
    worldPosition: { x: worldPosition.x, y: worldPosition.y, z: worldPosition.z },
    worldRotation: {
      x: worldRotation.x,
      y: worldRotation.y,
      z: worldRotation.z,
      w: worldRotation.w,
    },
  };
}

function calculateRacketContactTarget(runtime: Runtime) {
  if (!runtime.ballActive) return null;
  const ballPosition = runtime.physics.ballBody.translation();
  const ballVelocity = runtime.physics.ballBody.linvel();
  const contactSeconds = config.racket.idealContactSeconds;
  const rootQuaternion = new THREE.Quaternion().setFromEuler(getPlayerRootRotation(runtime));
  const rootPosition = new THREE.Vector3(
    runtime.player.x,
    getPredictedPlayerHeight(runtime, contactSeconds),
    runtime.player.z,
  );
  const relative = new THREE.Vector3(
    ballPosition.x + ballVelocity.x * contactSeconds,
    ballPosition.y +
      ballVelocity.y * contactSeconds +
      0.5 * config.physics.gravity.y * contactSeconds ** 2,
    ballPosition.z + ballVelocity.z * contactSeconds,
  ).sub(rootPosition).applyQuaternion(rootQuaternion.clone().invert());
  const reach = config.racket.contactReach;
  const sensor = config.racket.sensorHalfExtents;
  if (
    relative.x < reach.minX - sensor.x ||
    relative.x > reach.maxX + sensor.x ||
    relative.y < reach.minY - sensor.y ||
    relative.y > reach.maxY + sensor.y ||
    relative.z < reach.minZ - sensor.z ||
    relative.z > reach.maxZ + sensor.z
  ) {
    return null;
  }

  return new THREE.Vector3(
    clampToRange(relative.x, reach.minX, reach.maxX),
    clampToRange(relative.y, reach.minY, reach.maxY),
    clampToRange(relative.z, reach.minZ, reach.maxZ),
  ).applyQuaternion(rootQuaternion).add(rootPosition);
}

function calculateDiveContactTarget(runtime: Runtime) {
  if (!runtime.ballActive || runtime.ballAttempted) return null;
  const ballPosition = runtime.physics.ballBody.translation();
  const ballVelocity = runtime.physics.ballBody.linvel();
  const stepSeconds = config.physics.fixedStepSeconds;
  const predictedPosition = {
    x: ballPosition.x + ballVelocity.x * stepSeconds,
    y:
      ballPosition.y +
      ballVelocity.y * stepSeconds +
      0.5 * config.physics.gravity.y * stepSeconds ** 2,
    z: ballPosition.z + ballVelocity.z * stepSeconds,
  };
  if (
    predictedPosition.y < config.ball.radius ||
    predictedPosition.y > config.player.dive.maxContactHeightMeters ||
    Math.hypot(predictedPosition.x - runtime.player.x, predictedPosition.z - runtime.player.z) >
      config.player.dive.maxRacketReachMeters
  ) {
    return null;
  }
  return predictedPosition;
}

function clampToRange(value: number, minimum: number, maximum: number) {
  return Math.min(maximum, Math.max(minimum, value));
}

function areCourtCornersVisible(camera: THREE.Camera) {
  camera.updateMatrixWorld(true);
  return [-halfCourt.halfWidth, halfCourt.halfWidth].every((x) =>
    [-halfCourt.halfLength, halfCourt.halfLength].every((z) => {
      const projected = new THREE.Vector3(x, 0.02, z).project(camera);
      return (
        Number.isFinite(projected.x) &&
        Number.isFinite(projected.y) &&
        Number.isFinite(projected.z) &&
        Math.abs(projected.x) <= 1 &&
        Math.abs(projected.y) <= 1 &&
        projected.z >= -1 &&
        projected.z <= 1
      );
    }),
  );
}

function updateChargeMeter(
  element: HTMLDivElement | null,
  runtime: Runtime,
  camera: THREE.Camera,
  width: number,
  height: number,
) {
  if (!element) return;
  if (runtime.chargeStartedAt === null || runtime.chargeKind === null) {
    element.hidden = true;
    return;
  }

  camera.updateMatrixWorld(true);
  const marker = new THREE.Vector3(
    runtime.player.x,
    getPlayerHeight(runtime) + 2.2,
    runtime.player.z,
  ).project(camera);
  const progress = getChargeRatio(runtime);
  const percentage = Math.round(progress * 100);
  const left = (marker.x * 0.5 + 0.5) * width;
  const top = (-marker.y * 0.5 + 0.5) * height;
  element.hidden = false;
  element.dataset.chargeKind = runtime.chargeKind;
  element.dataset.powerServe = String(runtime.mode === "serve" && progress >= 0.85);
  element.style.left = `${left}px`;
  element.style.top = `${top}px`;
  element.style.setProperty("--charge-degrees", `${progress * 360}deg`);
  element.style.setProperty("--charge-glow-opacity", `${0.45 + progress * 0.55}`);
  element.setAttribute("aria-valuenow", String(percentage));
  element.setAttribute("aria-valuetext", `${percentage}% de carga`);
}

function getCharacterVisualSnapshot(object: THREE.Group | null, camera: THREE.Camera) {
  const invisible = {
    visible: false,
    visibleMeshCount: 0,
    intersectsViewport: false,
    projectedWidth: 0,
    projectedHeight: 0,
  };
  if (!object) {
    return invisible;
  }

  object.updateWorldMatrix(true, true);
  camera.updateMatrixWorld(true);
  let visibleMeshCount = 0;
  const projectedCorners: THREE.Vector3[] = [];

  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || !child.geometry.attributes.position?.count) return;
    let ancestor: THREE.Object3D | null = child;
    while (ancestor) {
      if (!ancestor.visible) return;
      ancestor = ancestor.parent;
    }
    const materials = Array.isArray(child.material) ? child.material : [child.material];
    if (!materials.some((material) => material.visible && material.opacity > 0)) return;

    const geometry = child.geometry;
    geometry.computeBoundingBox();
    const localBounds = geometry.boundingBox;
    if (!localBounds) return;
    const worldBounds = localBounds.clone().applyMatrix4(child.matrixWorld);
    const boundsValues = [
      worldBounds.min.x,
      worldBounds.min.y,
      worldBounds.min.z,
      worldBounds.max.x,
      worldBounds.max.y,
      worldBounds.max.z,
    ];
    if (!boundsValues.every(Number.isFinite)) return;

    visibleMeshCount += 1;
    projectedCorners.push(
      new THREE.Vector3(worldBounds.min.x, worldBounds.min.y, worldBounds.min.z).project(camera),
      new THREE.Vector3(worldBounds.min.x, worldBounds.min.y, worldBounds.max.z).project(camera),
      new THREE.Vector3(worldBounds.min.x, worldBounds.max.y, worldBounds.min.z).project(camera),
      new THREE.Vector3(worldBounds.min.x, worldBounds.max.y, worldBounds.max.z).project(camera),
      new THREE.Vector3(worldBounds.max.x, worldBounds.min.y, worldBounds.min.z).project(camera),
      new THREE.Vector3(worldBounds.max.x, worldBounds.min.y, worldBounds.max.z).project(camera),
      new THREE.Vector3(worldBounds.max.x, worldBounds.max.y, worldBounds.min.z).project(camera),
      new THREE.Vector3(worldBounds.max.x, worldBounds.max.y, worldBounds.max.z).project(camera),
    );
  });

  const finiteCorners = projectedCorners.filter((corner) =>
    Number.isFinite(corner.x) && Number.isFinite(corner.y) && Number.isFinite(corner.z),
  );
  if (finiteCorners.length === 0) return invisible;

  const minX = Math.min(...finiteCorners.map((corner) => corner.x));
  const maxX = Math.max(...finiteCorners.map((corner) => corner.x));
  const minY = Math.min(...finiteCorners.map((corner) => corner.y));
  const maxY = Math.max(...finiteCorners.map((corner) => corner.y));
  const minDepth = Math.min(...finiteCorners.map((corner) => corner.z));
  const maxDepth = Math.max(...finiteCorners.map((corner) => corner.z));
  const intersectsViewport =
    maxX >= -1 && minX <= 1 &&
    maxY >= -1 && minY <= 1 &&
    maxDepth >= -1 && minDepth <= 1;

  return {
    visible: object.visible && visibleMeshCount > 0 && intersectsViewport,
    visibleMeshCount,
    intersectsViewport,
    projectedWidth: Math.max(0, maxX - minX),
    projectedHeight: Math.max(0, maxY - minY),
  };
}

function getMascotPartsSnapshot(object: THREE.Group | null) {
  const parts = {
    beanBodyVisible: false,
    faceRimVisible: false,
    facePanelVisible: false,
    headbandVisible: false,
    visibleShoeCount: 0,
    visibleEyeCount: 0,
    gripPalmVisible: false,
    visibleGripFingerCount: 0,
  };
  if (!object) return parts;

  object.traverse((child) => {
    if (!(child instanceof THREE.Mesh) || !child.geometry.attributes.position?.count) return;
    let ancestor: THREE.Object3D | null = child;
    while (ancestor) {
      if (!ancestor.visible) return;
      ancestor = ancestor.parent;
    }
    if (child.name === "mascot-bean-body") parts.beanBodyVisible = true;
    if (child.name === "mascot-face-rim") parts.faceRimVisible = true;
    if (child.name === "mascot-face-panel") parts.facePanelVisible = true;
    if (child.name === "mascot-headband") parts.headbandVisible = true;
    if (child.name === "mascot-tennis-shoe") parts.visibleShoeCount += 1;
    if (child.name === "mascot-eye") parts.visibleEyeCount += 1;
    if (child.name === "mascot-grip-palm") parts.gripPalmVisible = true;
    if (child.name === "mascot-grip-finger") parts.visibleGripFingerCount += 1;
  });
  return parts;
}

function getRacketVisualSnapshot(group: THREE.Group | null) {
  if (!group) return null;
  group.updateWorldMatrix(true, true);
  const bounds = new THREE.Box3().setFromObject(group);
  const dimensions = bounds.getSize(new THREE.Vector3());
  let meshCount = 0;
  let lineSegmentCount = 0;
  group.traverse((object) => {
    if (!object.visible) return;
    if (object instanceof THREE.Mesh && object.geometry.getAttribute("position")?.count) {
      meshCount += 1;
    }
    if (
      ((object instanceof THREE.LineSegments || object instanceof THREE.Mesh && object.name === "mascot-racket-strings") &&
        object.geometry.getAttribute("position")?.count)
    ) {
      lineSegmentCount += 1;
    }
  });
  const finiteDimensions = [dimensions.x, dimensions.y, dimensions.z].every(Number.isFinite);

  return {
    visible: group.visible && meshCount >= 6 && lineSegmentCount > 0 && finiteDimensions,
    meshCount,
    lineSegmentCount,
    dimensions: finiteDimensions
      ? { x: dimensions.x, y: dimensions.y, z: dimensions.z }
      : null,
  };
}

function getRacketGripDistance(racket: THREE.Group | null, hand: THREE.Group | null) {
  if (!racket || !hand) return null;
  const rotation = new THREE.Quaternion().setFromEuler(racket.rotation);
  const expectedGrip = gripAnchor.clone().applyQuaternion(rotation).add(racket.position);
  const distance = hand.position.distanceTo(expectedGrip);
  return Number.isFinite(distance) ? distance : null;
}

function updateLimbSegment(
  segment: THREE.Mesh,
  start: THREE.Vector3,
  end: THREE.Vector3,
  restLength: number,
) {
  armDirection.subVectors(end, start);
  const length = armDirection.length();
  if (!Number.isFinite(length) || length < 0.001) {
    segment.visible = false;
    return;
  }
  segment.visible = true;
  segment.position.copy(segmentMidpoint.copy(start).add(end).multiplyScalar(0.5));
  segment.quaternion.setFromUnitVectors(armUp, armDirection.multiplyScalar(1 / length));
  segment.scale.set(1, length / restLength, 1);
}

function getCharacterPose(runtime: Runtime, serveElapsed = runtime.serveAction?.elapsed) {
  const keys = runtime.keys;
  const infiniteStamina = useTrainingStore.getState().infiniteStamina;
  const movement = runtime.serveAction ? { x: 0, z: 0 } : {
    x: Number(keys.has("KeyD")) - Number(keys.has("KeyA")),
    z: Number(keys.has("KeyS")) - Number(keys.has("KeyW")),
  };
  const isMoving = movement.x !== 0 || movement.z !== 0;
  return calculateCharacterPose(config.player.animation, {
    elapsedSeconds: runtime.elapsed,
    gaitPhase: runtime.gaitPhase,
    movement,
    sprinting:
      isMoving &&
      (keys.has("ShiftLeft") || keys.has("ShiftRight")) &&
      (infiniteStamina || runtime.stamina > 0),
    actionPhase: getPlayerActionPhase(runtime),
    jumpHeight: getPlayerHeight(runtime),
    diveProgress: getPlayerDiveProgress(runtime),
    chargeRatio: runtime.mode === "serve" ? 0 : getChargeRatio(runtime),
    preparationBlend: (runtime.swing?.kind ?? runtime.chargeKind) === "regular" ? runtime.preparationBlend : 0,
    ...(serveElapsed !== undefined ? { serveProgress: serveElapsed / SERVE_ACTION_DURATION_SECONDS } : {}),
    ...(runtime.swing?.contactTargetWorld ? { contactHeight: runtime.swing.contactTargetWorld.y - getPlayerHeight(runtime) } : {}),
    ...(runtime.swing
      ? {
          swingProgress: runtime.swing.elapsed / config.racket.swingDurationSeconds,
          swingKind: runtime.swing.kind,
          swingSide: runtime.swing.strokeSide,
        }
      : runtime.chargeKind
        ? { swingKind: runtime.chargeKind, swingSide: runtime.chargeButton === 0 ? "backhand" : "forehand" }
        : {}),
  });
}

function getChargeRatio(runtime: Runtime) {
  if (runtime.swing) return runtime.swing.chargeRatio;
  if (runtime.chargeStartedAt === null) return 0;
  return Math.min(
    1,
    Math.max(0, (performance.now() - runtime.chargeStartedAt) / 1000) /
      config.shot.maxChargeSeconds,
  );
}

function getPlayerDiveProgress(runtime: Runtime) {
  if (runtime.playerAction.phase === "diving") {
    return clampToRange(
      runtime.playerAction.elapsedSeconds / config.player.dive.durationSeconds,
      0,
      1,
    );
  }
  if (runtime.playerAction.phase === "recovering") {
    return 1 - clampToRange(
      runtime.playerAction.elapsedSeconds / config.player.dive.recoverySeconds,
      0,
      1,
    );
  }
  return 0;
}

function getPlayerRootRotation(runtime: Runtime) {
  const rotation = calculatePlayerRootRotation({
    stanceYawRadians: runtime.headingYaw,
    diveDirection: runtime.playerAction.diveDirection,
    diveProgress: getPlayerDiveProgress(runtime),
  });
  return new THREE.Euler(rotation.x, rotation.y, rotation.z, "YXZ");
}

function getPlayerHeight(runtime: Runtime) {
  // Pivot at the feet. Raise the root as the torso rotates toward the court.
  const height = Math.max(0, runtime.physics.playerBody.translation().y);
  if (runtime.playerAction.phase === "grounded") return height;
  const tilt = Math.abs(getPlayerRootRotation(runtime).x);
  return Math.max(height, 0.55 * Math.sin(tilt));
}

function getPredictedPlayerHeight(runtime: Runtime, seconds: number) {
  const position = getPlayerHeight(runtime);
  const verticalVelocity = runtime.physics.playerBody.linvel().y;
  return Math.max(
    0,
    position + verticalVelocity * seconds + 0.5 * config.physics.gravity.y * seconds ** 2,
  );
}

function getPlayerActionPhase(runtime: Runtime) {
  if (runtime.playerAction.phase !== "grounded") return runtime.playerAction.phase;
  const position = runtime.physics.playerBody.translation();
  const velocity = runtime.physics.playerBody.linvel();
  return position.y > 0.04 || Math.abs(velocity.y) > 0.12 ? "jumping" : "grounded";
}

function isPlayerGrounded(positionY: number, velocityY: number) {
  return positionY <= 0.04 && Math.abs(velocityY) <= 0.12;
}

function launchBall(runtime: Runtime, speed: number) {
  const start = runtime.mode === "robot"
    ? { x: 0, y: 2.1, z: -halfCourt.halfLength + 0.45 }
    : config.ball.launcher.spawn;
  const target = runtime.mode === "robot"
    ? { x: 0.5, y: 0.45, z: halfCourt.halfLength - 2.8 }
    : config.ball.launcher.target;
  const velocity = calculateBallisticVelocity(
    start,
    target,
    speed,
    config.physics.gravity.y,
  );
  if (!velocity) {
    useTrainingStore.getState().setError("A velocidade escolhida não alcança o alvo do lançador.");
    runtime.nextLaunchAt = runtime.elapsed + 1;
    return;
  }

  runtime.physics.ballBody.setTranslation(start, true);
  runtime.physics.ballBody.setLinvel(velocity, true);
  runtime.physics.ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  runtime.ballActive = true;
  runtime.ballAttempted = false;
  runtime.ballAge = 0;
  runtime.ballTrailSamples.length = 0;
  runtime.rallyHits = 0;
  runtime.lastHitBy = "launcher";
  runtime.poisonedBall = false;
  runtime.curve = null;
  runtime.groundBounces = 0;
  runtime.wasGrounded = false;
  runtime.nextLaunchAt = runtime.elapsed + config.ball.launcher.intervalSeconds;
  useTrainingStore.getState().ballLaunched();
}

function beginServe(runtime: Runtime, chargeRatio: number) {
  runtime.serveAction = { elapsed: 0, chargeRatio, contacted: false };
  runtime.ballActive = true;
  runtime.ballAttempted = false;
  runtime.ballAge = 0;
  runtime.ballTrailSamples.length = 0;
  runtime.physics.ballBody.setTranslation(getServeHandPosition(runtime), true);
  runtime.physics.ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
  runtime.physics.ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
}

function updateServeAction(runtime: Runtime, deltaSeconds: number) {
  const serve = runtime.serveAction;
  if (!serve) return;
  serve.elapsed += deltaSeconds;

  if (!serve.contacted && serve.elapsed < SERVE_CONTACT_SECONDS) {
    runtime.physics.ballBody.setTranslation(getServeTossPosition(runtime, serve.elapsed), true);
    runtime.physics.ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
    return;
  }

  if (!serve.contacted) {
    const start = getServeTossPosition(runtime, SERVE_CONTACT_SECONDS);
    const box = getServeTargetBox(runtime);
    const requestedAim = {
      x: clampToRange(runtime.aim.x, box.minX, box.maxX),
      z: clampToRange(runtime.aim.z, box.minZ, box.maxZ),
    };
    const speed = config.ball.initialSpeed * (0.9 + serve.chargeRatio * 0.5);
    const shot = findAssistedServiceShot(
      start,
      requestedAim,
      speed,
      config.physics.gravity.y,
      config.court.netHeight,
      config.ball.radius,
      config.shot.elevationLimitDegrees,
      config.shot.netSafetyMarginMeters,
      box,
      18,
    );
    if (!shot) {
      runtime.serveAction = null;
      runtime.timeSlowEndsAt = 0;
      runtime.dashPending = false;
      runtime.ballActive = false;
      runtime.armedAbilities.clear();
      runtime.curve = null;
      runtime.poisonedBall = false;
      runtime.physics.ballBody.setTranslation({ x: 0, y: -10, z: 0 }, true);
      useTrainingStore.getState().registerMiss();
      return;
    }

    runtime.physics.ballBody.setTranslation(start, true);
    runtime.physics.ballBody.setLinvel(shot.velocity, true);
    runtime.physics.ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
    runtime.ballAge = 0;
    runtime.rallyHits = 0;
    playGameSound("good", "serve");
    runtime.lastHitBy = "player";
    runtime.ballAttempted = false;
    runtime.lastServeTarget = shot.target;
    runtime.curve = runtime.armedAbilities.has("curveShot")
      ? createCurveFlight(runtime.physics.ballBody.translation(), shot.velocity, config.physics.gravity.y, config.ball.radius, runtime.aim.x < 0 ? -1 : 1)
      : null;
    runtime.poisonedBall = runtime.armedAbilities.has("poisonShot");
    runtime.armedAbilities.clear();
    runtime.groundBounces = 0;
    runtime.wasGrounded = false;
    runtime.timeSlowEndsAt = 0;
    serve.contacted = true;
    useTrainingStore.getState().ballLaunched();
  } else if (serve.elapsed >= SERVE_ACTION_DURATION_SECONDS) {
    runtime.serveAction = null;
  }
}

function getServeHandPosition(runtime: Runtime, elapsed = 0) {
  const pose = getCharacterPose(runtime, elapsed);
  const { bodyPosition: offset, bodyRotation: turn } = pose;
  return new THREE.Vector3(0, -0.38, -0.04)
    .applyAxisAngle(new THREE.Vector3(1, 0, 0), pose.leftElbowRotationX)
    .add(new THREE.Vector3(0, -0.31, -0.035))
    .applyEuler(new THREE.Euler(pose.leftArmRotationX, 0, LEFT_ARM_READY_ROTATION_Z + pose.leftArmRotationZ))
    .add(new THREE.Vector3(-0.49, -0.05, -0.04))
    .applyEuler(new THREE.Euler(turn.x, turn.y, turn.z))
    .add(new THREE.Vector3(offset.x, 0.88 + offset.y, offset.z))
    .applyEuler(getPlayerRootRotation(runtime))
    .add(new THREE.Vector3(runtime.player.x, getPlayerHeight(runtime), runtime.player.z));
}

function getServeTossPosition(runtime: Runtime, elapsed: number) {
  const hand = getServeHandPosition(runtime, Math.min(elapsed, SERVE_RELEASE_SECONDS));
  if (elapsed <= SERVE_RELEASE_SECONDS) return hand;
  const flightTime = SERVE_CONTACT_SECONDS - SERVE_RELEASE_SECONDS;
  const tossElapsed = Math.min(flightTime, elapsed - SERVE_RELEASE_SECONDS);
  const contact = getRacketPose(runtime, SERVE_CONTACT_SECONDS / SERVE_ACTION_DURATION_SECONDS).worldPosition;
  const verticalSpeed = (
    contact.y - hand.y - 0.5 * config.physics.gravity.y * flightTime ** 2
  ) / flightTime;
  const travel = tossElapsed / flightTime;
  return {
    x: THREE.MathUtils.lerp(hand.x, contact.x, travel),
    y: hand.y + verticalSpeed * tossElapsed + 0.5 * config.physics.gravity.y * tossElapsed ** 2,
    z: THREE.MathUtils.lerp(hand.z, contact.z, travel),
  };
}

function getServeTargetBox(runtime: Runtime) {
  const targetSide = runtime.serveSide === "deuce" ? "ad" : "deuce";
  return targetSide === "ad"
    ? { minX: -halfCourt.halfWidth, maxX: -0.8, minZ: -config.court.serviceLineDistance, maxZ: -0.45 }
    : { minX: 0.8, maxX: halfCourt.halfWidth, minZ: -config.court.serviceLineDistance, maxZ: -0.45 };
}

function getServingPlayerXBounds(runtime: Runtime): [number, number] {
  return runtime.serveSide === "deuce"
    ? [0.55, halfCourt.halfWidth / 2]
    : [-halfCourt.halfWidth / 2, -0.55];
}

function updateRobotMovement(runtime: Runtime, deltaSeconds: number) {
  if (runtime.mode !== "robot") return;
  const home = { x: 0, z: -halfCourt.halfLength + 0.75 };
  let target = home;
  if (runtime.ballActive && runtime.lastHitBy === "player") {
    const ball = runtime.physics.ballBody.translation();
    const velocity = runtime.physics.ballBody.linvel();
    if (ball.z < -config.court.netClearance && velocity.y < 0) {
      const landing = runtime.curve?.landing ?? predictBallLanding(
        ball,
        velocity,
        config.physics.gravity.y,
        config.ball.radius,
      );
      if (
        landing &&
        Math.abs(landing.x) <= halfCourt.halfWidth &&
        landing.z < -config.court.netClearance &&
        landing.z >= -halfCourt.halfLength
      ) {
        runtime.robotTarget = landing;
      }
    }
    if (runtime.robotHasValidBounce && ball.y <= 2.6) {
      runtime.robotTarget = { x: ball.x, z: ball.z };
    }
    if (runtime.robotTarget) target = runtime.robotTarget;
  } else {
    runtime.robotTarget = null;
  }

  const speed = runtime.timeSlowEndsAt > runtime.elapsed ? 11.5 * 0.2 : runtime.poisonedRobot ? 11.5 / 3 : 11.5;
  runtime.robotPosition = moveRobotTowardTarget(runtime.robotPosition, target, speed, deltaSeconds);
}

function updateRobotReturn(runtime: Runtime) {
  if (runtime.mode !== "robot" || !runtime.ballActive || runtime.lastHitBy !== "player") return;
  const ball = runtime.physics.ballBody.translation();
  const chaseBounds = runtime.robotHasValidBounce
    ? halfCourt.sideRunoff + 0.35
    : 0;
  const insideRobotCourt =
    Math.abs(ball.x) <= halfCourt.halfWidth + chaseBounds &&
    ball.z < -config.court.netClearance &&
    ball.z >= -halfCourt.halfLength - (runtime.robotHasValidBounce ? halfCourt.baselineRunoff : 0);
  if (
    !runtime.robotHasValidBounce || !insideRobotCourt ||
    (ball.y < 0.48 && runtime.physics.ballBody.linvel().y > 0.1) ||
    ball.y > 2.6 ||
    Math.hypot(runtime.robotPosition.x - ball.x, runtime.robotPosition.z - ball.z) > 1.2
  ) return;

  const returnSpeed = Math.max(12, Math.min(18, config.ball.initialSpeed + runtime.rallyHits * 0.5));
  const target = getRobotRallyTarget(runtime.robotReturns, halfCourt.halfWidth, halfCourt.halfLength);
  const shotSettings = {
    halfWidth: halfCourt.halfWidth,
    halfLength: halfCourt.halfLength,
    netClearance: config.court.netClearance,
    netHeight: config.court.netHeight,
    ballRadius: config.ball.radius,
    landingMarginMeters: config.shot.aimAssistOffsetMeters,
    elevationLimitDegrees: config.shot.elevationLimitDegrees,
    netSafetyMarginMeters: config.shot.netSafetyMarginMeters,
    searchSteps: config.shot.aimSearchSteps,
  };
  const returnShot = [returnSpeed, 20, 24, 28, config.ball.initialSpeed * config.ball.maxSpeedMultiplier]
    .filter((speed, index, speeds) => speeds.indexOf(speed) === index)
    .map((speed) => findAssistedFarSideShot(
      { x: ball.x, y: Math.max(ball.y, config.ball.radius + 0.02), z: ball.z },
      target,
      speed,
      config.physics.gravity.y,
      0.75,
      shotSettings,
    ))
    .find((shot) => shot !== null);
  if (!returnShot) return;
  const wasPoisoned = runtime.poisonedRobot;
  runtime.physics.ballBody.setLinvel(returnShot.velocity, true);
  runtime.physics.ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  playGameSound("good");
  runtime.lastHitBy = "robot";
  runtime.ballAge = 0;
  runtime.groundBounces = 0;
  runtime.wasGrounded = false;
  runtime.robotReturns += 1;
  runtime.lastRobotReturnTarget = target;
  runtime.ballAttempted = false;
  runtime.robotTarget = null;
  runtime.robotHasValidBounce = false;
  if (runtime.poisonedBall) {
    runtime.poisonedRobot = true;
    useTrainingStore.getState().setRobotPoisoned(true);
  } else if (wasPoisoned) {
    runtime.poisonedRobot = false;
    useTrainingStore.getState().setRobotPoisoned(false);
  }
  runtime.poisonedBall = false;
  runtime.curve = null;
}

function handleSwingContact(
  runtime: Runtime,
  previousBallPosition: { x: number; y: number; z: number },
  previousRacketPose: ContactTransform,
) {
  const swing = runtime.swing;
  if (!swing) return;

  if (runtime.ballActive && !runtime.ballAttempted && !runtime.dashPending) {
    const touchesRacket = runtime.physics.world.intersectionPair(
      runtime.physics.ballCollider,
      runtime.physics.racketCollider,
    ) || sweptBallTouchesRacket(
      previousBallPosition,
      runtime.physics.ballBody.translation(),
      previousRacketPose,
      {
        position: { ...runtime.physics.racketBody.translation() },
        rotation: { ...runtime.physics.racketBody.rotation() },
      },
      config.racket.sensorHalfExtents,
      config.ball.radius,
    );
    const incoming = runtime.physics.ballBody.translation();
    const ballHeight = incoming.y;
    const x = incoming.x - runtime.player.x;
    const y = ballHeight - getPlayerHeight(runtime);
    const z = incoming.z - runtime.player.z;
    const nearby = swing.kind === "regular" && runtime.lastHitBy !== "player" &&
      incoming.z > 0 && x >= assistedReach.minX && x <= assistedReach.maxX &&
      y >= assistedReach.minY && y <= assistedReach.maxY &&
      z >= assistedReach.minZ && z <= assistedReach.maxZ &&
      (swing.elapsed >= config.racket.idealContactSeconds || z >= -0.78);
    const diveCanReachBall =
      swing.kind !== "dive" || ballHeight <= config.player.dive.maxContactHeightMeters;
    const diveAssist = swing.kind === "dive" && swing.contactTargetWorld !== null &&
      runtime.lastHitBy !== "player" && incoming.z > 0;
    if ((touchesRacket || nearby || diveAssist) && diveCanReachBall) {
      const quality = classifyHitTiming(swing.elapsed, {
        idealContactSeconds: config.racket.idealContactSeconds,
        perfectWindowSeconds: config.racket.perfectWindowSeconds,
        goodWindowSeconds: config.racket.goodWindowSeconds,
      });
      if (quality !== "Miss") {
        applyHit(runtime, swing, quality);
        return;
      }
      runtime.armedAbilities.clear();
    }
  }

  if (swing.elapsed >= config.racket.swingDurationSeconds) {
    runtime.armedAbilities.clear();
    runtime.swing = null;
  }
}

function applyHit(
  runtime: Runtime,
  swing: Swing,
  quality: Exclude<HitQuality, "Miss">,
) {
  const ballPosition = runtime.physics.ballBody.translation();
  const settings = {
    initialSpeed: config.ball.initialSpeed,
    rallySpeedIncrement: config.ball.rallySpeedIncrement,
    maxSpeedMultiplier: config.ball.maxSpeedMultiplier,
    minimumChargeMultiplier: config.shot.minimumChargeMultiplier,
    maximumChargeMultiplier: config.shot.maximumChargeMultiplier,
    goodHitPowerMultiplier: config.shot.goodHitPowerMultiplier,
    minimumStaminaPowerMultiplier: config.shot.minimumStaminaPowerMultiplier,
  };
  const store = useTrainingStore.getState();
  const staminaRatio = store.infiniteStamina
    ? 1
    : runtime.stamina / config.player.staminaMax;
  let speed = calculateShotSpeed(
    runtime.rallyHits,
    swing.chargeRatio,
    quality,
    staminaRatio,
    settings,
  );
  if (swing.kind === "smash") {
    const smashMultiplier = calculateSmashPowerMultiplier(
      swing.chargeRatio,
      config.shot.smashMinimumSpeedMultiplier,
      config.shot.smashSpeedMultiplier,
    );
    speed = Math.min(
      speed * smashMultiplier,
      config.ball.initialSpeed * config.ball.maxSpeedMultiplier,
    );
  }

  const shot = findReachableAim(runtime, ballPosition, speed, quality, swing.chargeRatio);
  if (!shot) {
    const clampedAim = clampAimToOpponentHalf(
      runtime.aim,
      halfCourt,
      config.shot.aimAssistOffsetMeters,
    );
    const netImpact = findNetImpactVelocity(
      ballPosition,
      clampedAim.x,
      speed,
      config.physics.gravity.y,
      config.court.netHeight,
      config.ball.radius,
    );
    runtime.physics.ballBody.setLinvel(netImpact ?? { x: 0, y: 0, z: 0 }, true);
    runtime.physics.ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
    runtime.ballAttempted = true;
    runtime.armedAbilities.clear();
    runtime.poisonedBall = false;
    runtime.curve = null;
    useTrainingStore.getState().registerMiss();
    return;
  }

  runtime.physics.ballBody.setLinvel(shot.velocity, true);
  runtime.physics.ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  runtime.ballAge = 0;
  runtime.rallyHits += 1;
  playGameSound("good", swing.kind);
  runtime.lastHitBy = "player";
  runtime.ballAttempted = true;
  const curveShot = runtime.armedAbilities.has("curveShot");
  runtime.curve = curveShot
      ? createCurveFlight(runtime.physics.ballBody.translation(), shot.velocity, config.physics.gravity.y, config.ball.radius, runtime.aim.x < 0 ? -1 : 1)
      : null;
  runtime.poisonedBall = runtime.armedAbilities.has("poisonShot");
  runtime.armedAbilities.clear();
  runtime.groundBounces = 0;
  runtime.wasGrounded = false;
  if (!store.infiniteStamina) {
    runtime.stamina = Math.max(
      0,
      runtime.stamina - calculateShotStaminaCost(
        swing.chargeRatio,
        swing.kind === "smash",
        {
          staminaMax: config.player.staminaMax,
          staminaCostPerFullCharge: config.shot.staminaCostPerFullCharge,
          smashStaminaCostRatio: config.shot.smashStaminaCostRatio,
        },
      ),
    );
  }
  store.registerHit(quality);
  gainTrainingEnergy(runtime);
  runtime.timeSlowEndsAt = 0;
}

function findReachableAim(
  runtime: Runtime,
  ballPosition: { x: number; y: number; z: number },
  speed: number,
  quality: Exclude<HitQuality, "Miss">,
  charge: number,
) {
  const retention = quality === "Perfect" ? 1 : config.shot.goodAimRetention;
  const clampedAim = clampAimToOpponentHalf(
    runtime.aim,
    halfCourt,
    config.shot.aimAssistOffsetMeters,
  );
  const shotSettings = {
    halfWidth: halfCourt.halfWidth,
    halfLength: halfCourt.halfLength,
    netClearance: config.court.netClearance,
    netHeight: config.court.netHeight,
    ballRadius: config.ball.radius,
    landingMarginMeters: config.shot.aimAssistOffsetMeters,
    elevationLimitDegrees: config.shot.elevationLimitDegrees,
    netSafetyMarginMeters: config.shot.netSafetyMarginMeters,
    searchSteps: config.shot.aimSearchSteps,
  };
  return findAssistedOpponentShot(
    ballPosition, clampedAim, speed, config.physics.gravity.y, retention, shotSettings, charge,
  );
}

function updateBallLifecycle(runtime: Runtime) {
  if (!runtime.ballActive || (runtime.serveAction && !runtime.serveAction.contacted)) return;
  runtime.ballAge += config.physics.fixedStepSeconds * (runtime.timeSlowEndsAt > runtime.elapsed ? 0.2 : 1);
  const position = runtime.physics.ballBody.translation();
  const velocity = runtime.physics.ballBody.linvel();
  const grounded = position.y <= config.ball.radius + 0.025 && velocity.y >= 0;
  if (grounded && !runtime.wasGrounded) {
    runtime.groundBounces += 1;
    playGameSound("bounce");
  }
  runtime.wasGrounded = grounded;
  if (
    runtime.mode === "serve" &&
    runtime.lastHitBy === "player" &&
    runtime.ballAge > 0.35 &&
    position.y <= config.ball.radius + 0.012
  ) {
    const inServiceBox = Boolean(
      runtime.lastServeTarget &&
      Math.abs(position.x) <= halfCourt.halfWidth + 0.05 &&
      position.x * runtime.lastServeTarget.x > 0 &&
      position.z < -0.35 &&
      position.z > -config.court.serviceLineDistance - 0.05
    );
    if (inServiceBox) {
      gainTrainingEnergy(runtime);
      runtime.serveSide = runtime.serveSide === "deuce" ? "ad" : "deuce";
      runtime.player.x = runtime.serveSide === "deuce" ? 1.5 : -1.5;
      const playerBodyPosition = runtime.physics.playerBody.translation();
      runtime.physics.playerBody.setTranslation({ x: runtime.player.x, y: playerBodyPosition.y, z: runtime.player.z }, true);
    } else {
      useTrainingStore.getState().registerMiss();
    }
    runtime.timeSlowEndsAt = 0;
    runtime.dashPending = false;
    runtime.ballActive = false;
    runtime.ballAttempted = true;
    runtime.poisonedBall = false;
    runtime.curve = null;
    runtime.groundBounces = 0;
    runtime.wasGrounded = false;
    runtime.physics.ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
    runtime.physics.ballBody.setTranslation({ x: 0, y: -10, z: 0 }, true);
    runtime.nextLaunchAt = runtime.elapsed + 0.7;
    return;
  }
  const outOfBounds =
    Math.abs(position.x) > halfCourt.halfWidth + halfCourt.sideRunoff + 1 ||
    position.z > halfCourt.halfLength + halfCourt.baselineRunoff ||
    position.z < -halfCourt.halfLength - halfCourt.baselineRunoff ||
    position.y < -1;
    if (
      runtime.mode === "robot" &&
      runtime.lastHitBy === "player" && !runtime.robotHasValidBounce &&
      position.y <= config.ball.radius + 0.012
    ) {
      const landedInRobotCourt =
        Math.abs(position.x) <= halfCourt.halfWidth &&
        position.z < -config.court.netClearance &&
        position.z >= -halfCourt.halfLength;
      if (!landedInRobotCourt) {
        useTrainingStore.getState().registerMiss();
        runtime.ballAttempted = true;
        runtime.timeSlowEndsAt = 0;
        runtime.dashPending = false;
        runtime.ballActive = false;
        runtime.poisonedBall = false;
        runtime.curve = null;
        runtime.physics.ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
        runtime.physics.ballBody.setTranslation({ x: 0, y: -10, z: 0 }, true);
        runtime.nextLaunchAt = runtime.elapsed + 0.7;
        return;
      }
      runtime.robotHasValidBounce = true;
      runtime.robotTarget = { x: position.x, z: position.z };
    }
    if (
      runtime.mode === "robot" &&
      runtime.lastHitBy === "player" &&
      runtime.robotHasValidBounce &&
      outOfBounds
    ) {
      runtime.physics.ballBody.setTranslation({
        x: clampToRange(position.x, -halfCourt.halfWidth - halfCourt.sideRunoff + 0.15, halfCourt.halfWidth + halfCourt.sideRunoff - 0.15),
        y: config.ball.radius + 0.01,
        z: clampToRange(position.z, -halfCourt.halfLength - halfCourt.baselineRunoff + 0.15, -config.court.netClearance - 0.15),
      }, true);
      runtime.physics.ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }
  if (!outOfBounds && runtime.ballAge < config.ball.maxFlightSeconds) return;

  if (!runtime.ballAttempted) {
    runtime.ballAttempted = true;
    useTrainingStore.getState().registerMiss();
  }
  runtime.timeSlowEndsAt = 0;
  runtime.dashPending = false;
  runtime.ballActive = false;
  runtime.armedAbilities.clear();
  runtime.flashDashEffect = null;
  runtime.poisonedRobot = false;
  runtime.poisonedBall = false;
  runtime.curve = null;
  runtime.groundBounces = 0;
  runtime.wasGrounded = false;
  runtime.physics.ballBody.setLinvel({ x: 0, y: 0, z: 0 }, true);
  runtime.physics.ballBody.setTranslation({ x: 0, y: -10, z: 0 }, true);
  runtime.nextLaunchAt = Math.max(
    runtime.nextLaunchAt,
    runtime.elapsed + config.ball.launcher.intervalSeconds,
  );
}

function updateVisuals(
  runtime: Runtime,
  player: THREE.Group | null,
  torso: THREE.Group | null,
  leftArm: THREE.Group | null,
  leftElbow: THREE.Group | null,
  leftLeg: THREE.Group | null,
  rightLeg: THREE.Group | null,
  leftKnee: THREE.Group | null,
  rightKnee: THREE.Group | null,
  ball: THREE.Mesh | null,
  ballTrailGeometry: THREE.BufferGeometry,
  cameraPosition: THREE.Vector3,
  shadow: THREE.Mesh | null,
  landingMarker: THREE.Group | null,
  racket: THREE.Group | null,
  rightUpperArm: THREE.Mesh | null,
  rightForearm: THREE.Mesh | null,
  rightElbow: THREE.Mesh | null,
  rightHand: THREE.Group | null,
  rightWristband: THREE.Mesh | null,
) {
  const characterPose = getCharacterPose(runtime);
  if (player) {
    player.position.set(
      runtime.player.x,
      getPlayerHeight(runtime),
      runtime.player.z,
    );
    player.rotation.copy(getPlayerRootRotation(runtime));
  }
  if (torso) {
    torso.position.set(
      characterPose.bodyPosition.x,
      0.88 + characterPose.bodyPosition.y,
      characterPose.bodyPosition.z,
    );
    torso.rotation.set(
      characterPose.bodyRotation.x,
      characterPose.bodyRotation.y,
      characterPose.bodyRotation.z,
    );
  }
  if (leftArm) {
    leftArm.rotation.x = characterPose.leftArmRotationX;
    leftArm.rotation.z = LEFT_ARM_READY_ROTATION_Z + characterPose.leftArmRotationZ;
  }
  if (leftElbow) leftElbow.rotation.x = characterPose.leftElbowRotationX;
  if (leftLeg) {
    leftLeg.rotation.x = characterPose.leftLegRotationX;
    leftLeg.rotation.z = LEFT_LEG_READY_ROTATION_Z + characterPose.leftLegRotationZ;
  }
  if (leftKnee) leftKnee.rotation.x = characterPose.leftKneeRotationX;
  if (rightLeg) {
    rightLeg.rotation.x = characterPose.rightLegRotationX;
    rightLeg.rotation.z = RIGHT_LEG_READY_ROTATION_Z + characterPose.rightLegRotationZ;
  }
  if (rightKnee) rightKnee.rotation.x = characterPose.rightKneeRotationX;

  const racketPose = getRacketPose(runtime);
  if (racket) {
    racket.position.set(
      racketPose.position.x,
      racketPose.position.y,
      racketPose.position.z,
    );
    racket.rotation.set(
      racketPose.rotation.x,
      racketPose.rotation.y,
      racketPose.rotation.z,
    );
  }
  const racketLocalRotation = new THREE.Euler(
    racketPose.rotation.x,
    racketPose.rotation.y,
    racketPose.rotation.z,
  );
  const racketLocalQuaternion = new THREE.Quaternion().setFromEuler(racketLocalRotation);
  armHand.copy(gripAnchor).applyQuaternion(racketLocalQuaternion).add(
    new THREE.Vector3(
      racketPose.position.x,
      racketPose.position.y,
      racketPose.position.z,
    ),
  );
  if (rightHand) {
    rightHand.position.copy(armHand);
    rightHand.quaternion.copy(racketLocalQuaternion);
  }
  if (rightUpperArm || rightForearm || rightElbow) {
    const torsoPosition = new THREE.Vector3(
      characterPose.bodyPosition.x,
      0.88 + characterPose.bodyPosition.y,
      characterPose.bodyPosition.z,
    );
    const torsoRotation = new THREE.Euler(
      characterPose.bodyRotation.x,
      characterPose.bodyRotation.y,
      characterPose.bodyRotation.z,
    );
    armShoulder
      .set(0.49, -0.05, -0.04)
      .applyEuler(torsoRotation)
      .add(torsoPosition);
    placeRacketElbow(rightElbowPosition, armShoulder, armHand);
    if (rightElbow) rightElbow.position.copy(rightElbowPosition);
    if (rightUpperArm) {
      updateLimbSegment(rightUpperArm, armShoulder, rightElbowPosition, 0.36);
    }
    if (rightForearm) {
      updateLimbSegment(rightForearm, rightElbowPosition, armHand, 0.34);
    }
    if (rightWristband) {
      rightWristband.position.copy(armHand).lerp(rightElbowPosition, 0.2);
      armDirection.subVectors(armHand, rightElbowPosition).normalize();
      rightWristband.quaternion.setFromUnitVectors(armUp, armDirection);
    }
  }
  if (ball) {
    ball.visible = runtime.ballActive;
    const ballMaterial = ball.material as THREE.MeshStandardMaterial;
    ballMaterial.color.set(runtime.poisonedBall ? "#68ee75" : "#eaff27");
    ballMaterial.emissive.set(runtime.poisonedBall ? "#29b844" : "#c9ee11");
    if (runtime.ballActive) {
      const position = runtime.physics.ballBody.translation();
      const rotation = runtime.physics.ballBody.rotation();
      ball.position.set(position.x, position.y, position.z);
      ball.scale.setScalar(THREE.MathUtils.clamp((cameraPosition.z - position.z) / 23, 1, 1.55));
      ball.quaternion.set(rotation.x, rotation.y, rotation.z, rotation.w);
    }
  }
  if (runtime.ballActive) {
    const position = runtime.physics.ballBody.translation();
    const lastSample = runtime.ballTrailSamples.at(-1);
    if (
      !lastSample ||
      runtime.elapsed - lastSample.timeSeconds >= config.ball.trailSampleIntervalSeconds
    ) {
      runtime.ballTrailSamples.push({
        position: { x: position.x, y: position.y, z: position.z },
        timeSeconds: runtime.elapsed,
      });
    }
    const oldestVisibleTime = runtime.elapsed - config.ball.trailLifetimeSeconds;
    while (
      runtime.ballTrailSamples.length > 0 &&
      (runtime.ballTrailSamples[0]?.timeSeconds ?? runtime.elapsed) < oldestVisibleTime
    ) {
      runtime.ballTrailSamples.shift();
    }
    if (runtime.ballTrailSamples.length > 18) runtime.ballTrailSamples.shift();
  } else {
    runtime.ballTrailSamples.length = 0;
  }
  const ballVelocity = runtime.physics.ballBody.linvel();
  updateBallTrailGeometry(
    ballTrailGeometry,
    runtime.ballTrailSamples,
    cameraPosition,
    config.ball.trailWidthMeters,
    config.ball.trailLifetimeSeconds,
    getBallTrailStrength(
      Math.hypot(ballVelocity.x, ballVelocity.y, ballVelocity.z),
      config.ball.initialSpeed,
    ),
  );
  if (shadow) {
    shadow.visible = runtime.ballActive;
    if (runtime.ballActive) {
      const position = runtime.physics.ballBody.translation();
      shadow.position.set(position.x, 0.005, position.z);
      const scale = Math.max(0.35, 1 - Math.max(0, position.y) * 0.08);
      shadow.scale.setScalar(scale);
      (shadow.material as THREE.MeshBasicMaterial).opacity = Math.max(0.07, 0.23 - position.y * 0.025);
    }
  }
  if (runtime.ballActive) {
    const position = runtime.physics.ballBody.translation();
    const velocity = runtime.physics.ballBody.linvel();
    const predicted = predictBallLanding(
      position,
      velocity,
      config.physics.gravity.y,
      config.ball.radius,
    );
    runtime.predictedLanding = predicted &&
      Math.abs(predicted.x) <= halfCourt.halfWidth &&
      predicted.z >= halfCourt.netClearance &&
      predicted.z <= halfCourt.halfLength
      ? predicted
      : null;
  } else {
    runtime.predictedLanding = null;
  }
  if (landingMarker) {
    const predicted = runtime.predictedLanding;
    landingMarker.visible = Boolean(predicted);
    if (predicted) landingMarker.position.set(predicted.x, 0, predicted.z);
  }
}

/** Lower-detail opponent for the far baseline. */
function PracticePartner({ runtimeRef }: { runtimeRef: RefObject<Runtime | null> }) {
  const body = useMemo(createBeanBodyGeometry, []);
  const band = useMemo(createBeanHeadbandGeometry, []);
  const shoes = useMemo(createBeanShoeGeometry, []);
  const torso = useRef<THREE.Group>(null);
  const arm = useRef<THREE.Group>(null);
  const feet = useRef<THREE.Group>(null);
  const poisonIcon = useRef<THREE.Group>(null);
  const bodyMaterial = useRef<THREE.MeshStandardMaterial>(null);
  const motion = useRef({ x: 0, z: -halfCourt.halfLength + 0.75, stride: 0, returns: 0, hitAt: -1 });
  useEffect(() => () => { body.dispose(); band.dispose(); shoes.dispose(); }, [body, band, shoes]);
  useFrame(() => {
    const runtime = runtimeRef.current;
    if (!runtime || !torso.current || !arm.current || !feet.current) return;
    if (poisonIcon.current) poisonIcon.current.visible = runtime.poisonedRobot;
    bodyMaterial.current?.color.set(runtime.poisonedRobot ? "#82c970" : "#f34038");
    const m = motion.current;
    const { x, z } = runtime.robotPosition;
    const distance = Math.hypot(x - m.x, z - m.z);
    m.stride += distance * 3.6;
    m.x = x;
    m.z = z;
    if (m.returns !== runtime.robotReturns) {
      m.returns = runtime.robotReturns;
      m.hitAt = runtime.elapsed;
    }
    const step = Math.sin(m.stride) * Math.min(1, distance * 18);
    const finish = 1 - THREE.MathUtils.smoothstep(runtime.elapsed - m.hitAt, 0, 0.38);
    const ball = runtime.physics.ballBody.translation();
    const load = runtime.lastHitBy === "player" && runtime.ballActive
      ? 1 - THREE.MathUtils.smoothstep(Math.hypot(ball.x - x, ball.z - z), 0.8, 5) : 0;
    torso.current.position.y = 0.9 + Math.abs(step) * 0.065 - load * 0.08;
    torso.current.rotation.y = -0.42 * load + 0.55 * finish;
    arm.current.rotation.y = -0.62 * load + 1.32 * finish;
    arm.current.rotation.x = 0.25 * load - 0.44 * finish;
    feet.current.children.forEach((foot, i) => {
      const wave = step * (i === 0 ? -1 : 1);
      foot.position.y = 0.12 + Math.max(0, wave) * 0.16;
      foot.position.z = wave * 0.2;
    });
  });
  return (
    <group rotation={[0, Math.PI, 0]}>
      <group ref={poisonIcon} position={[0, 2.55, 0]} visible={false}>
        <mesh><sphereGeometry args={[0.16, 12, 10]} /><meshBasicMaterial color="#e2f5c5" /></mesh>
        <mesh position={[-0.06, 0.02, -0.13]}><sphereGeometry args={[0.035, 8, 6]} /><meshBasicMaterial color="#33452d" /></mesh>
        <mesh position={[0.06, 0.02, -0.13]}><sphereGeometry args={[0.035, 8, 6]} /><meshBasicMaterial color="#33452d" /></mesh>
      </group>
      <group ref={torso} position={[0, 0.9, 0]}>
        <mesh geometry={body} castShadow><meshStandardMaterial ref={bodyMaterial} color="#f34038" /></mesh>
        <mesh geometry={band} position={[0, 0.68, 0]}><meshStandardMaterial color="#fffaf1" /></mesh>
        <mesh position={[0, 0.36, -0.446]} scale={[0.31, 0.26, 0.066]}>
          <sphereGeometry args={[1, 16, 10]} /><meshStandardMaterial color="#fff8e8" />
        </mesh>
        {[-1, 1].map(side => <mesh key={side} position={[side * 0.11, 0.37, -0.51]} scale={[0.046, 0.1, 0.035]}>
          <sphereGeometry args={[1, 10, 8]} /><meshBasicMaterial color="#11181e" />
        </mesh>)}
        <mesh position={[-0.51, -0.12, -0.1]} rotation={[0.5, 0, -0.68]}>
          <capsuleGeometry args={[0.122, 0.38, 4, 8]} /><meshStandardMaterial color="#ed4439" />
        </mesh>
        <group ref={arm} position={[0.39, 0, -0.1]}>
          <mesh position={[0.12, -0.06, -0.22]} rotation={[1.3, -0.5, 0]}>
            <capsuleGeometry args={[0.12, 0.37, 4, 8]} /><meshStandardMaterial color="#f34038" />
          </mesh>
          <group position={[0.6, 0.45, -0.53]} rotation={[-0.2, 0, -0.56]}>
            <mesh><torusGeometry args={[0.31, 0.033, 6, 24]} /><meshStandardMaterial color="#102e26" /></mesh>
            <mesh position={[0, -0.51, 0]}><cylinderGeometry args={[0.035, 0.045, 0.44, 8]} /><meshStandardMaterial color="#fff3db" /></mesh>
          </group>
        </group>
      </group>
      <group ref={feet}>
        {[-1, 1].map(side => <mesh key={side} geometry={shoes} position={[side * 0.24, 0.12, 0]} scale={1.24} castShadow>
          <meshStandardMaterial color="#fff6e7" />
        </mesh>)}
      </group>
    </group>
  );
}

function TrainingDashTrail({ runtimeRef }: { runtimeRef: RefObject<Runtime | null> }) {
  const mesh = useRef<THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>>(null);
  const flare = useRef<THREE.Mesh>(null);
  const vectors = useMemo(() => ({ start: new THREE.Vector3(), end: new THREE.Vector3(), direction: new THREE.Vector3() }), []);
  useFrame(() => {
    const runtime = runtimeRef.current;
    const object = mesh.current;
    const effect = runtime?.flashDashEffect;
    if (!runtime || !object || !effect || runtime.elapsed >= effect.expiresAt) {
      if (object) object.visible = false;
      if (flare.current) flare.current.visible = false;
      if (runtime?.flashDashEffect && runtime.elapsed >= runtime.flashDashEffect.expiresAt) runtime.flashDashEffect = null;
      return;
    }
    const { start, end, direction } = vectors;
    start.set(effect.from.x, 0.72, effect.from.z);
    end.set(effect.to.x, 0.72, effect.to.z);
    direction.subVectors(end, start);
    const length = Math.max(0.15, direction.length());
    object.position.copy(start).add(end).multiplyScalar(0.5);
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    const fade = Math.min(1, (effect.expiresAt - runtime.elapsed) / 0.42);
    object.material.opacity = 0.82 * fade;
    if (flare.current) {
      flare.current.visible = true;
      flare.current.position.copy(end);
      flare.current.scale.setScalar(fade * 0.21);
    }
    object.scale.y = length;
    object.visible = true;
  });
  return <>
    <mesh ref={flare} visible={false}><sphereGeometry args={[1, 12, 8]}/><meshBasicMaterial color="#bafaff" transparent opacity={0.8} depthWrite={false}/></mesh>
    <mesh ref={mesh} visible={false} renderOrder={5}>
    <cylinderGeometry args={[0.045, 0.11, 1, 8, 1, true]} />
    <meshBasicMaterial color="#54dcff" transparent opacity={0.72} depthWrite={false} />
    </mesh>
  </>;
}

function Mascot({
  torsoRef,
  leftArmRef,
  leftElbowRef,
  rightUpperArmRef,
  rightForearmRef,
  rightElbowRef,
  rightHandRef,
  rightWristbandRef,
  leftLegRef,
  rightLegRef,
  leftKneeRef,
  rightKneeRef,
}: {
  torsoRef: RefObject<THREE.Group | null>;
  leftArmRef: RefObject<THREE.Group | null>;
  leftElbowRef: RefObject<THREE.Group | null>;
  rightUpperArmRef: RefObject<THREE.Mesh | null>;
  rightForearmRef: RefObject<THREE.Mesh | null>;
  rightElbowRef: RefObject<THREE.Mesh | null>;
  rightHandRef: RefObject<THREE.Group | null>;
  rightWristbandRef: RefObject<THREE.Mesh | null>;
  leftLegRef: RefObject<THREE.Group | null>;
  rightLegRef: RefObject<THREE.Group | null>;
  leftKneeRef: RefObject<THREE.Group | null>;
  rightKneeRef: RefObject<THREE.Group | null>;
}) {
  const blue = "#1265f1";
  const cream = "#fff9ed";
  const bodyGeometry = useMemo(createBeanBodyGeometry, []);
  const faceGeometry = useMemo(createBeanFaceGeometry, []);
  const faceRimGeometry = useMemo(createBeanFaceRimGeometry, []);
  const eyeGeometry = useMemo(createBeanEyeGeometry, []);
  const headbandGeometry = useMemo(createBeanHeadbandGeometry, []);
  const headbandTexture = useMemo(createTerryclothTexture, []);
  const shoeGeometry = useMemo(createBeanShoeGeometry, []);
  const shoeSoleGeometry = useMemo(createBeanShoeSoleGeometry, []);
  const palmGeometry = useMemo(createMascotPalmGeometry, []);
  const fingerGeometry = useMemo(createMascotFingerGeometry, []);

  useEffect(() => () => {
    bodyGeometry.dispose();
    faceGeometry.dispose();
    faceRimGeometry.dispose();
    eyeGeometry.dispose();
    headbandGeometry.dispose();
    headbandTexture.dispose();
    shoeGeometry.dispose();
    shoeSoleGeometry.dispose();
    palmGeometry.dispose();
    fingerGeometry.dispose();
  }, [bodyGeometry, faceGeometry, faceRimGeometry, eyeGeometry, headbandGeometry, headbandTexture, shoeGeometry, shoeSoleGeometry, palmGeometry, fingerGeometry]);

  return (
    <group>
      <group ref={torsoRef} position={[0, 0.88, 0]}>
        <mesh name="mascot-bean-body" geometry={bodyGeometry} castShadow receiveShadow>
          <meshStandardMaterial color={blue} roughness={0.72} />
        </mesh>
        <mesh name="mascot-headband" geometry={headbandGeometry} position={[0, 0.68, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#fffaf0" map={headbandTexture} roughness={0.96} side={THREE.DoubleSide} />
        </mesh>
        <mesh name="mascot-face-rim" geometry={faceRimGeometry} position={[-0.045, 0.39, -0.455]} castShadow>
          <meshStandardMaterial color="#326d9a" roughness={0.78} />
        </mesh>
        <mesh name="mascot-face-panel" geometry={faceGeometry} position={[-0.045, 0.39, -0.495]} castShadow>
          <meshStandardMaterial color="#fffaf0" roughness={0.58} />
        </mesh>
        <mesh name="mascot-eye" geometry={eyeGeometry} position={[-0.145, 0.4, -0.543]} castShadow>
          <meshStandardMaterial color="#10171c" roughness={0.2} />
        </mesh>
        <mesh name="mascot-eye" geometry={eyeGeometry} position={[0.055, 0.4, -0.543]} castShadow>
          <meshStandardMaterial color="#10171c" roughness={0.2} />
        </mesh>
        <group
          ref={leftArmRef}
          position={[-0.49, -0.05, -0.04]}
          rotation={[0, 0, LEFT_ARM_READY_ROTATION_Z]}
        >
          <mesh position={[0, -0.12, 0]} castShadow>
            <capsuleGeometry args={[0.105, 0.24, 6, 12]} />
            <meshStandardMaterial color={blue} roughness={0.72} />
          </mesh>
          <group ref={leftElbowRef} position={[0, -0.31, -0.035]}>
            <mesh position={[0, -0.3, -0.04]} castShadow>
              <sphereGeometry args={[0.092, 14, 10]} />
              <meshStandardMaterial color={blue} roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.025, 0]} castShadow>
              <sphereGeometry args={[0.075, 16, 12]} />
              <meshStandardMaterial color={blue} roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.13, -0.025]} castShadow>
              <capsuleGeometry args={[0.082, 0.21, 6, 12]} />
              <meshStandardMaterial color={blue} roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.205, -0.025]} castShadow>
              <cylinderGeometry args={[0.094, 0.094, 0.07, 20, 1, true]} />
              <meshStandardMaterial color="#fffaf0" roughness={0.92} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      </group>
      <mesh ref={rightUpperArmRef} castShadow>
        <capsuleGeometry args={[0.1, 0.17, 6, 12]} />
        <meshStandardMaterial color={blue} roughness={0.72} />
      </mesh>
      <mesh ref={rightForearmRef} castShadow>
        <capsuleGeometry args={[0.075, 0.176, 6, 12]} />
        <meshStandardMaterial color={blue} roughness={0.72} />
      </mesh>
      <mesh ref={rightElbowRef} castShadow>
        <sphereGeometry args={[0.071, 16, 12]} />
        <meshStandardMaterial color={blue} roughness={0.72} />
      </mesh>
      <mesh ref={rightWristbandRef} castShadow>
        <cylinderGeometry args={[0.093, 0.093, 0.075, 20, 1, true]} />
        <meshStandardMaterial color="#fffaf0" roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      <group ref={rightHandRef}>
        <mesh name="mascot-grip-palm" geometry={palmGeometry} position={[0.018, 0.015, 0.075]} castShadow>
          <meshStandardMaterial color={blue} roughness={0.72} />
        </mesh>
        {[-0.045, -0.012, 0.021, 0.054].map((x, index) => (
          <mesh
            name="mascot-grip-finger"
            key={`gripping-finger-${index}`}
            geometry={fingerGeometry}
            position={[x, 0.045 - index * 0.031, 0.052]}
            rotation={[0, 0, 0]}
            castShadow
          >
            <meshStandardMaterial color={blue} roughness={0.72} />
          </mesh>
        ))}
        <mesh
          name="mascot-grip-finger"
          geometry={fingerGeometry}
          position={[0.09, -0.012, 0.06]}
          rotation={[0, 0, -0.86]}
          castShadow
        >
          <meshStandardMaterial color={blue} roughness={0.72} />
        </mesh>
      </group>
      <group ref={leftLegRef} position={[-0.22, 0.35, 0.06]} rotation={[0, 0, LEFT_LEG_READY_ROTATION_Z]}>
        <mesh position={[0, -0.09, 0]} castShadow>
          <capsuleGeometry args={[0.115, 0.14, 4, 8]} />
          <meshStandardMaterial color={cream} roughness={0.85} />
        </mesh>
        <group ref={leftKneeRef} position={[0, -0.18, 0]}>
          <mesh position={[0, -0.1, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.14, 4, 8]} />
            <meshStandardMaterial color={cream} roughness={0.85} />
          </mesh>
          <TennisShoe geometry={shoeGeometry} soleGeometry={shoeSoleGeometry} side="left" shoeName="mascot-tennis-shoe" />
        </group>
      </group>
      <group ref={rightLegRef} position={[0.22, 0.35, 0.06]} rotation={[0, 0, RIGHT_LEG_READY_ROTATION_Z]}>
        <mesh position={[0, -0.09, 0]} castShadow>
          <capsuleGeometry args={[0.115, 0.14, 4, 8]} />
          <meshStandardMaterial color={cream} roughness={0.85} />
        </mesh>
        <group ref={rightKneeRef} position={[0, -0.18, 0]}>
          <mesh position={[0, -0.1, 0]} castShadow>
            <capsuleGeometry args={[0.095, 0.14, 4, 8]} />
            <meshStandardMaterial color={cream} roughness={0.85} />
          </mesh>
          <TennisShoe geometry={shoeGeometry} soleGeometry={shoeSoleGeometry} side="right" shoeName="mascot-tennis-shoe" />
        </group>
      </group>
    </group>
  );
}

function Racket() {
  const frameGeometry = useMemo(createRacketFrameGeometry, []);
  const accentGeometry = useMemo(createRacketAccentGeometry, []);
  const stringGeometry = useMemo(createRacketStringGeometry, []);
  const leftThroatGeometry = useMemo(() => createRacketThroatGeometry(-1), []);
  const rightThroatGeometry = useMemo(() => createRacketThroatGeometry(1), []);
  const handleGeometry = useMemo(createRacketHandleGeometry, []);
  const gripWrapGeometry = useMemo(createRacketGripWrapGeometry, []);
  const buttCapGeometry = useMemo(createRacketButtCapGeometry, []);

  useEffect(() => () => {
    frameGeometry.dispose();
    accentGeometry.dispose();
    stringGeometry.dispose();
    leftThroatGeometry.dispose();
    rightThroatGeometry.dispose();
    handleGeometry.dispose();
    gripWrapGeometry.dispose();
    buttCapGeometry.dispose();
  }, [
    frameGeometry,
    accentGeometry,
    stringGeometry,
    leftThroatGeometry,
    rightThroatGeometry,
    handleGeometry,
    gripWrapGeometry,
    buttCapGeometry,
  ]);

  return (
    <group scale={config.racket.modelScale}>
      <mesh geometry={frameGeometry} castShadow receiveShadow>
        <meshStandardMaterial color="#263b32" roughness={0.34} metalness={0.28} />
      </mesh>
      <mesh geometry={accentGeometry} position={[0, 0, 0.066]} castShadow>
        <meshStandardMaterial color="#cafa12" roughness={0.38} metalness={0.12} />
      </mesh>
      <mesh name="mascot-racket-strings" geometry={stringGeometry} position={[0, 0, 0.076]} frustumCulled={false}>
        <meshBasicMaterial color="#fff4d7" side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
      <mesh geometry={leftThroatGeometry} castShadow>
        <meshStandardMaterial color="#263b32" roughness={0.32} metalness={0.25} />
      </mesh>
      <mesh geometry={rightThroatGeometry} castShadow>
        <meshStandardMaterial color="#263b32" roughness={0.32} metalness={0.25} />
      </mesh>
      <mesh geometry={handleGeometry} position={[0, -0.8, 0.02]} castShadow>
        <meshStandardMaterial color="#333b35" roughness={0.62} />
      </mesh>
      <mesh geometry={gripWrapGeometry} position={[0, 0, 0.02]} castShadow>
        <meshStandardMaterial color="#ddd5bd" roughness={0.94} />
      </mesh>
      <mesh geometry={buttCapGeometry} position={[0, -1.08, 0.02]} castShadow>
        <meshStandardMaterial color="#293a32" roughness={0.52} />
      </mesh>
    </group>
  );
}
