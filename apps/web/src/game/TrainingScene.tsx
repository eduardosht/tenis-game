import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import {
  calculateBallisticVelocity,
  applyChargeToAim,
  findNetImpactVelocity,
  calculateShotStaminaCost,
  calculateSmashPowerMultiplier,
  calculateShotSpeed,
  clampAimToOpponentHalf,
  classifyHitTiming,
  findAssistedOpponentShot,
  predictBallLanding,
  stepPlayerActions,
  type PlayerActionState,
  type HitQuality,
} from "@tennis-duel/game-core";
import { trainingDefaults } from "@tennis-duel/game-config";
import { createTrainingPhysicsWorld } from "@tennis-duel/game-physics/training-world";
import { Court } from "./Court";
import { getTrainingAccuracy, useTrainingStore } from "./training-store";
import { attachTrainingTestApi } from "./training-test-api";
import { calculateRacketPose } from "./racket-animation";
import {
  createBallTrailGeometry,
  createBallTrailMaterial,
  updateBallTrailGeometry,
  type BallTrailSample,
} from "./ball-trail";
import {
  createBeanBodyGeometry,
  createBeanEyeGeometry,
  createBeanFaceGeometry,
  createBeanFaceRimGeometry,
  createMascotFingerGeometry,
  createMascotPalmGeometry,
} from "./mascot-model";
import {
  createRacketAccentGeometry,
  createRacketButtCapGeometry,
  createRacketFrameGeometry,
  createRacketGripWrapGeometry,
  createRacketHandleGeometry,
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

type Swing = {
  kind: "regular" | "smash" | "dive";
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
  nextLaunchAt: number;
  ballAge: number;
  ballTrailSamples: BallTrailSample[];
  ballActive: boolean;
  ballAttempted: boolean;
  player: { x: number; z: number };
  headingYaw: number;
  playerAction: PlayerActionState;
  jumpRequested: boolean;
  diveRequested: boolean;
  stamina: number;
  aim: { x: number; z: number };
  keys: Set<string>;
  chargeStartedAt: number | null;
  chargeKind: "regular" | "smash" | null;
  swing: Swing | null;
  rallyHits: number;
  predictedLanding: { x: number; z: number; timeSeconds: number } | null;
  racketQuaternion: THREE.Quaternion;
};

type TrainingSceneProps = {
  onExit: () => void;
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
const elbowOutward = new THREE.Vector3(0.1, 0.025, 0.035);
const halfCourt = {
  halfWidth: config.court.singlesWidth / 2,
  halfLength: config.court.length / 2,
  sideRunoff: config.court.sideRunoff,
  baselineRunoff: config.court.baselineRunoff,
  netClearance: config.court.netClearance,
};

export function TrainingScene({ onExit }: TrainingSceneProps) {
  const chargeMeterRef = useRef<HTMLDivElement>(null);
  const launcherSpeed = useTrainingStore((state) => state.launcherSpeed);
  const panelOpen = useTrainingStore((state) => state.panelOpen);
  const ready = useTrainingStore((state) => state.ready);
  const error = useTrainingStore((state) => state.error);
  const countdown = useTrainingStore((state) => state.countdown);
  const stamina = useTrainingStore((state) => state.stamina);
  const infiniteStamina = useTrainingStore((state) => state.infiniteStamina);
  const ballsLaunched = useTrainingStore((state) => state.ballsLaunched);
  const hits = useTrainingStore((state) => state.hits);
  const misses = useTrainingStore((state) => state.errors);
  const accuracy = useTrainingStore((state) => getTrainingAccuracy(state.hits, state.errors));
  const feedback = useTrainingStore((state) => state.lastFeedback);
  const setLauncherSpeed = useTrainingStore((state) => state.setLauncherSpeed);
  const setInfiniteStamina = useTrainingStore((state) => state.setInfiniteStamina);
  const setPanelOpen = useTrainingStore((state) => state.setPanelOpen);

  return (
    <main className="training-screen" onContextMenu={(event) => event.preventDefault()}>
      <Canvas
        shadows
        dpr={[1, 1.5]}
        camera={{ position: [0, 17.5, 28.5], fov: 48, near: 0.1, far: 100 }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#c7dbe0"]} />
        <fog attach="fog" args={["#c7dbe0", 32, 72]} />
        <ambientLight intensity={0.72} />
        <directionalLight
          position={[-7, 13, 7]}
          intensity={2.1}
          castShadow
          shadow-mapSize={[1024, 1024]}
        />
        <TrainingWorld launcherSpeed={launcherSpeed} chargeMeterRef={chargeMeterRef} />
      </Canvas>

      <header className="training-topbar">
        <button className="quiet-button" onClick={onExit} type="button">
          ← Menu
        </button>
        <div className="training-title">
          <span className={`status-dot${error ? " is-error" : ""}`} />
          <div>
            <strong>Treino local</strong>
            <span>{error ? "Falha na simulação" : ready ? "Simulação ativa" : "Preparando quadra…"}</span>
          </div>
        </div>
        <button
          className="quiet-button panel-toggle"
          onClick={() => setPanelOpen(!panelOpen)}
          type="button"
        >
          {panelOpen ? "Recolher painel" : "Abrir painel"}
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
        <div className={`hit-feedback hit-feedback-${feedback.toLowerCase()}`} aria-live="polite">
          {feedback === "Perfect" ? "PERFEITO" : feedback === "Good" ? "BOM" : "ERRO"}
        </div>
      )}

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
        <label className="toggle-control">
          <span><strong>Stamina infinita</strong><small>Corra sem limite durante o treino</small></span>
          <input
            type="checkbox"
            checked={infiniteStamina}
            onChange={(event) => setInfiniteStamina(event.currentTarget.checked)}
          />
        </label>
        <div className="stamina-readout">
          <div><span>Stamina</span><strong>{infiniteStamina ? "∞" : `${Math.round(stamina)}%`}</strong></div>
          <div className="stamina-track"><span style={{ width: `${infiniteStamina ? 100 : stamina}%` }} /></div>
        </div>
        {error && <p className="training-error">{error}</p>}
        <div className="training-note">Os ajustes físicos desta versão são provisórios e servem para validação manual.</div>
      </aside>

      <div className="training-controls">
        <span><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> mover</span>
        <span><kbd>Shift</kbd> correr</span>
        <span><kbd>Space</kbd> saltar</span>
        <span><kbd>F</kbd> mergulhar</span>
        <span><kbd>segurar clique esquerdo</kbd> carregar · soltar para rebater</span>
        <span><kbd>segurar clique direito</kbd> carregar smash e soltar para golpear</span>
        <span>mova o mouse para mirar</span>
      </div>
    </main>
  );
}

function TrainingWorld({
  launcherSpeed,
  chargeMeterRef,
}: {
  launcherSpeed: number;
  chargeMeterRef: RefObject<HTMLDivElement | null>;
}) {
  const runtimeRef = useRef<Runtime | null>(null);
  const playerRef = useRef<THREE.Group | null>(null);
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
  const leftLegRef = useRef<THREE.Group | null>(null);
  const rightLegRef = useRef<THREE.Group | null>(null);
  const leftKneeRef = useRef<THREE.Group | null>(null);
  const rightKneeRef = useRef<THREE.Group | null>(null);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const cameraTarget = useMemo(() => new THREE.Vector3(0, 0.8, 0), []);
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
        nextLaunchAt: config.countdownSeconds,
        ballAge: 0,
        ballTrailSamples: [],
        ballActive: false,
        ballAttempted: false,
        player: { ...config.player.start },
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
        chargeKind: null,
        swing: null,
        rallyHits: 0,
        predictedLanding: null,
        racketQuaternion: new THREE.Quaternion(),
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
      const runtime = runtimeRef.current;
      if (!runtime) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable ||
          target.closest(
            "textarea, input:not([type='range']):not([type='checkbox']), [contenteditable='true']",
          ))
      ) {
        return;
      }
      const isInteractiveControl =
        target instanceof HTMLElement &&
        Boolean(
          target.closest("input[type='range'], input[type='checkbox'], button, select, a"),
        );
      if (!isInteractiveControl) {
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
    const onPointerUp = (event: PointerEvent) => {
      const runtime = runtimeRef.current;
      if (!runtime || runtime.swing || runtime.chargeStartedAt === null || !runtime.chargeKind) return;
      const expectedButton = runtime.chargeKind === "smash" ? 2 : 0;
      if (event.button !== expectedButton) return;
      const chargedSeconds = Math.max(0, (performance.now() - runtime.chargeStartedAt) / 1000);
      const kind = runtime.chargeKind;
      const chargeRatio = Math.min(1, chargedSeconds / config.shot.maxChargeSeconds);
      runtime.chargeStartedAt = null;
      runtime.chargeKind = null;
      runtime.swing = {
        kind,
        chargeRatio,
        elapsed: 0,
        contactTargetWorld: calculateRacketContactTarget(runtime),
      };
    };

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("blur", onWindowBlur);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("blur", onWindowBlur);
    };
  }, []);

  useFrame((_, frameDelta) => {
    const runtime = runtimeRef.current;
    if (!runtime) return;

    const step = config.physics.fixedStepSeconds;
    const maximumFrameDelta = step * config.physics.maxCatchUpSteps;
    runtime.accumulator = Math.min(
      runtime.accumulator + Math.min(frameDelta, maximumFrameDelta),
      maximumFrameDelta,
    );

    try {
      while (runtime.accumulator >= step) {
        stepSimulation(runtime, step, launcherSpeed);
        runtime.accumulator -= step;
      }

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
      );
      camera.lookAt(cameraTarget);
      updateChargeMeter(chargeMeterRef.current, runtime, camera, size.width, size.height);

      runtime.uiAccumulator += frameDelta;
      if (runtime.uiAccumulator >= 0.1) {
        runtime.uiAccumulator = 0;
        const store = useTrainingStore.getState();
        store.setStamina(runtime.stamina);
        store.setCountdown(runtime.countdown);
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
    const runtime = runtimeRef.current;
    if (!runtime || runtime.countdown > 0 || runtime.swing || runtime.chargeStartedAt !== null) return;
    if (event.button === 0) {
      runtime.chargeStartedAt = performance.now();
      runtime.chargeKind = "regular";
    } else if (event.button === 2) {
      runtime.chargeStartedAt = performance.now();
      runtime.chargeKind = "smash";
    }
  };

  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    const runtime = runtimeRef.current;
    if (!runtime) return;
    runtime.aim = clampAimToOpponentHalf(
      { x: event.point.x, z: event.point.z },
      halfCourt,
      config.shot.aimAssistOffsetMeters,
    );
  };

  return (
    <>
      <Court onPointerDown={onPointerDown} onPointerMove={onPointerMove} />
      <group ref={playerRef}>
        <Mascot
          torsoRef={torsoRef}
          leftArmRef={leftArmRef}
          leftElbowRef={leftElbowRef}
          rightUpperArmRef={rightUpperArmRef}
          rightForearmRef={rightForearmRef}
          rightElbowRef={rightElbowRef}
          rightHandRef={rightHandRef}
          leftLegRef={leftLegRef}
          rightLegRef={rightLegRef}
          leftKneeRef={leftKneeRef}
          rightKneeRef={rightKneeRef}
        />
        <group ref={racketRef}>
          <Racket />
        </group>
      </group>
      <mesh ref={ballRef} visible={false} castShadow>
        <sphereGeometry args={[config.ball.visualRadius, 20, 16]} />
        <meshStandardMaterial
          color="#e0f54a"
          emissive="#48550a"
          emissiveIntensity={0.2}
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
  if (runtime.countdown > 0) {
    runtime.countdown = Math.max(0, runtime.countdown - deltaSeconds);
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
    if (runtime.playerAction.phase !== "diving" && runtime.playerAction.phase !== "recovering") {
      const targetYaw = getMovementHeadingTarget({
        movement,
        readyYawRadians: config.player.animation.readyStanceYawRadians,
        currentYawRadians: runtime.headingYaw,
      });
      runtime.headingYaw = advancePlayerHeading(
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
          x: movement.x,
          z: movement.z,
          sprint: keys.has("ShiftLeft") || keys.has("ShiftRight"),
        },
        jumpPressed: runtime.jumpRequested,
        divePressed: runtime.diveRequested && runtime.swing === null,
        grounded: isPlayerGrounded(playerBodyPosition.y, playerBodyVelocity.y),
      },
      deltaSeconds,
      runtime.stamina,
      infiniteStamina,
      {
        walkSpeed: config.player.walkSpeed,
        sprintSpeed: config.player.sprintSpeed,
        staminaMax: config.player.staminaMax,
        sprintDrainPerSecond: config.player.sprintDrainPerSecond,
        staminaRegenPerSecond: config.player.staminaRegenPerSecond,
        jumpStaminaCost: config.player.jump.staminaCost,
        diveStaminaCost: config.player.dive.staminaCost,
        diveDistanceMeters: config.player.dive.distanceMeters,
        diveDurationSeconds: config.player.dive.durationSeconds,
        diveRecoverySeconds: config.player.dive.recoverySeconds,
      },
      halfCourt,
    );
    runtime.player = actionStep.position;
    runtime.playerAction = actionStep.action;
    runtime.jumpRequested = false;
    runtime.diveRequested = false;
    runtime.stamina = actionStep.stamina;
    if (actionStep.diveStarted) {
      runtime.chargeStartedAt = null;
      runtime.chargeKind = null;
      runtime.swing = {
        kind: "dive",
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
    const racketPose = getRacketPose(runtime);
    runtime.physics.racketBody.setNextKinematicTranslation(racketPose.worldPosition);
    runtime.racketQuaternion.set(
      racketPose.worldRotation.x,
      racketPose.worldRotation.y,
      racketPose.worldRotation.z,
      racketPose.worldRotation.w,
    );
    runtime.physics.racketBody.setNextKinematicRotation(runtime.racketQuaternion);

    if (!runtime.ballActive && runtime.elapsed >= runtime.nextLaunchAt) {
      launchBall(runtime, launcherSpeed);
    }
  }

  runtime.physics.world.step();

  if (runtime.countdown > 0) return;
  handleSwingContact(runtime);
  updateBallLifecycle(runtime);
}

function getRacketPose(runtime: Runtime) {
  const swing = runtime.swing;
  const chargeRatio = getChargeRatio(runtime);
  const rootRotation = getPlayerRootRotation(runtime);
  const rootQuaternion = new THREE.Quaternion().setFromEuler(rootRotation);
  const diveProgress = getPlayerDiveProgress(runtime);
  const diveActive =
    runtime.playerAction.phase === "diving" || runtime.playerAction.phase === "recovering";
  const playerBob = getPlayerBob(runtime);
  const rootPosition = new THREE.Vector3(
    runtime.player.x,
    getPlayerHeight(runtime) + playerBob,
    runtime.player.z,
  );
  const contactTarget = swing?.contactTargetWorld
    ? new THREE.Vector3(
        swing.contactTargetWorld.x - rootPosition.x,
        swing.contactTargetWorld.y - rootPosition.y,
        swing.contactTargetWorld.z - rootPosition.z,
      ).applyQuaternion(rootQuaternion.clone().invert())
    : null;
  const localPose = calculateRacketPose(config.racket.animation, {
    chargeRatio,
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
    getPredictedPlayerHeight(runtime, contactSeconds) + getPlayerBob(runtime),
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
    if (object instanceof THREE.LineSegments && object.geometry.getAttribute("position")?.count) {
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

function getCharacterPose(runtime: Runtime) {
  const keys = runtime.keys;
  const infiniteStamina = useTrainingStore.getState().infiniteStamina;
  const movement = {
    x: Number(keys.has("KeyD")) - Number(keys.has("KeyA")),
    z: Number(keys.has("KeyS")) - Number(keys.has("KeyW")),
  };
  const isMoving = movement.x !== 0 || movement.z !== 0;
  return calculateCharacterPose(config.player.animation, {
    elapsedSeconds: runtime.elapsed,
    movement,
    sprinting:
      isMoving &&
      (keys.has("ShiftLeft") || keys.has("ShiftRight")) &&
      (infiniteStamina || runtime.stamina > 0),
    actionPhase: getPlayerActionPhase(runtime),
    jumpHeight: getPlayerHeight(runtime),
    diveProgress: getPlayerDiveProgress(runtime),
    chargeRatio: getChargeRatio(runtime),
    ...(runtime.swing
      ? {
          swingProgress: runtime.swing.elapsed / config.racket.swingDurationSeconds,
          swingKind: runtime.swing.kind,
        }
      : runtime.chargeKind
        ? { swingKind: runtime.chargeKind }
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

function getPlayerBob(runtime: Runtime) {
  if (runtime.playerAction.phase !== "grounded" || getPlayerHeight(runtime) > 0.02) return 0;
  return getCharacterPose(runtime).bodyPosition.y;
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
  return new THREE.Euler(rotation.x, rotation.y, rotation.z, "XYZ");
}

function getPlayerHeight(runtime: Runtime) {
  return Math.max(0, runtime.physics.playerBody.translation().y);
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
  const start = config.ball.launcher.spawn;
  const target = config.ball.launcher.target;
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
  runtime.nextLaunchAt = runtime.elapsed + config.ball.launcher.intervalSeconds;
  useTrainingStore.getState().ballLaunched();
}

function handleSwingContact(runtime: Runtime) {
  const swing = runtime.swing;
  if (!swing) return;

  if (runtime.ballActive && !runtime.ballAttempted) {
    const touchesRacket = runtime.physics.world.intersectionPair(
      runtime.physics.ballCollider,
      runtime.physics.racketCollider,
    );
    const ballHeight = runtime.physics.ballBody.translation().y;
    const diveCanReachBall =
      swing.kind !== "dive" || ballHeight <= config.player.dive.maxContactHeightMeters;
    if (touchesRacket && diveCanReachBall) {
      const quality = classifyHitTiming(swing.elapsed, {
        idealContactSeconds: config.racket.idealContactSeconds,
        perfectWindowSeconds: config.racket.perfectWindowSeconds,
        goodWindowSeconds: config.racket.goodWindowSeconds,
      });
      if (quality !== "Miss") {
        applyHit(runtime, swing, quality);
        return;
      }
    }
  }

  if (swing.elapsed >= config.racket.swingDurationSeconds) {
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
    useTrainingStore.getState().registerMiss();
    return;
  }

  runtime.physics.ballBody.setLinvel(shot.velocity, true);
  runtime.physics.ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  runtime.rallyHits += 1;
  runtime.ballAttempted = true;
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
}

function findReachableAim(
  runtime: Runtime,
  ballPosition: { x: number; y: number; z: number },
  speed: number,
  quality: Exclude<HitQuality, "Miss">,
  chargeRatio: number,
) {
  const retention = quality === "Perfect" ? 1 : config.shot.goodAimRetention;
  const clampedAim = clampAimToOpponentHalf(
    runtime.aim,
    halfCourt,
    config.shot.aimAssistOffsetMeters,
  );
  const requestedAim = clampAimToOpponentHalf(
    applyChargeToAim(
      clampedAim,
      chargeRatio,
      halfCourt.netClearance,
      config.shot.minimumChargeMultiplier,
      config.shot.maximumChargeMultiplier,
    ),
    halfCourt,
    config.shot.aimAssistOffsetMeters,
  );
  return findAssistedOpponentShot(
    ballPosition,
    requestedAim,
    speed,
    config.physics.gravity.y,
    retention,
    {
      halfWidth: halfCourt.halfWidth,
      halfLength: halfCourt.halfLength,
      netClearance: config.court.netClearance,
      netHeight: config.court.netHeight,
      ballRadius: config.ball.radius,
      landingMarginMeters: config.shot.aimAssistOffsetMeters,
      elevationLimitDegrees: config.shot.elevationLimitDegrees,
      netSafetyMarginMeters: config.shot.netSafetyMarginMeters,
      searchSteps: config.shot.aimSearchSteps,
    },
  );
}

function updateBallLifecycle(runtime: Runtime) {
  if (!runtime.ballActive) return;
  runtime.ballAge += config.physics.fixedStepSeconds;
  const position = runtime.physics.ballBody.translation();
  const outOfBounds =
    Math.abs(position.x) > halfCourt.halfWidth + halfCourt.sideRunoff + 1 ||
    position.z > halfCourt.halfLength + halfCourt.baselineRunoff ||
    position.z < -halfCourt.halfLength - halfCourt.baselineRunoff ||
    position.y < -1;
  if (!outOfBounds && runtime.ballAge < config.ball.maxFlightSeconds) return;

  if (!runtime.ballAttempted) {
    runtime.ballAttempted = true;
    useTrainingStore.getState().registerMiss();
  }
  runtime.ballActive = false;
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
) {
  const characterPose = getCharacterPose(runtime);
  if (player) {
    player.position.set(
      runtime.player.x,
      getPlayerHeight(runtime) + getPlayerBob(runtime),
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
    new THREE.Vector3(racketPose.position.x, racketPose.position.y, racketPose.position.z),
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
    rightElbowPosition.copy(armShoulder).add(armHand).multiplyScalar(0.5).add(elbowOutward);
    if (rightElbow) rightElbow.position.copy(rightElbowPosition);
    if (rightUpperArm) {
      updateLimbSegment(rightUpperArm, armShoulder, rightElbowPosition, 0.36);
    }
    if (rightForearm) {
      updateLimbSegment(rightForearm, rightElbowPosition, armHand, 0.34);
    }
  }
  if (ball) {
    ball.visible = runtime.ballActive;
    if (runtime.ballActive) {
      const position = runtime.physics.ballBody.translation();
      const rotation = runtime.physics.ballBody.rotation();
      ball.position.set(position.x, position.y, position.z);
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
  updateBallTrailGeometry(
    ballTrailGeometry,
    runtime.ballTrailSamples,
    cameraPosition,
    config.ball.trailWidthMeters,
    config.ball.trailLifetimeSeconds,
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

function Mascot({
  torsoRef,
  leftArmRef,
  leftElbowRef,
  rightUpperArmRef,
  rightForearmRef,
  rightElbowRef,
  rightHandRef,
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
  leftLegRef: RefObject<THREE.Group | null>;
  rightLegRef: RefObject<THREE.Group | null>;
  leftKneeRef: RefObject<THREE.Group | null>;
  rightKneeRef: RefObject<THREE.Group | null>;
}) {
  const blue = "#3b83bd";
  const cream = "#f4eee0";
  const bodyGeometry = useMemo(createBeanBodyGeometry, []);
  const faceGeometry = useMemo(createBeanFaceGeometry, []);
  const faceRimGeometry = useMemo(createBeanFaceRimGeometry, []);
  const eyeGeometry = useMemo(createBeanEyeGeometry, []);
  const palmGeometry = useMemo(createMascotPalmGeometry, []);
  const fingerGeometry = useMemo(createMascotFingerGeometry, []);

  useEffect(() => () => {
    bodyGeometry.dispose();
    faceGeometry.dispose();
    faceRimGeometry.dispose();
    eyeGeometry.dispose();
    palmGeometry.dispose();
    fingerGeometry.dispose();
  }, [bodyGeometry, faceGeometry, faceRimGeometry, eyeGeometry, palmGeometry, fingerGeometry]);

  return (
    <group>
      <group ref={torsoRef} position={[0, 0.88, 0]}>
        <mesh name="mascot-bean-body" geometry={bodyGeometry} castShadow receiveShadow>
          <meshStandardMaterial color={blue} roughness={0.72} />
        </mesh>
        <mesh name="mascot-face-rim" geometry={faceRimGeometry} position={[-0.045, 0.39, -0.455]} castShadow>
          <meshStandardMaterial color="#326d9a" roughness={0.78} />
        </mesh>
        <mesh name="mascot-face-panel" geometry={faceGeometry} position={[-0.045, 0.39, -0.495]} castShadow>
          <meshStandardMaterial color="#fffaf0" roughness={0.58} />
        </mesh>
        <mesh name="mascot-eye" geometry={eyeGeometry} position={[-0.15, 0.4, -0.543]} castShadow>
          <meshStandardMaterial color="#18211f" roughness={0.36} />
        </mesh>
        <mesh name="mascot-eye" geometry={eyeGeometry} position={[-0.015, 0.4, -0.543]} castShadow>
          <meshStandardMaterial color="#18211f" roughness={0.36} />
        </mesh>
        <group
          ref={leftArmRef}
          position={[-0.49, -0.05, -0.04]}
          rotation={[0, 0, LEFT_ARM_READY_ROTATION_Z]}
        >
          <mesh position={[0, -0.12, 0]} castShadow>
            <capsuleGeometry args={[0.105, 0.18, 4, 8]} />
            <meshStandardMaterial color={blue} roughness={0.72} />
          </mesh>
          <group ref={leftElbowRef} position={[0, -0.27, 0]}>
            <mesh position={[0, -0.025, 0]} castShadow>
              <sphereGeometry args={[0.105, 12, 10]} />
              <meshStandardMaterial color={blue} roughness={0.72} />
            </mesh>
            <mesh position={[0, -0.13, 0]} castShadow>
              <capsuleGeometry args={[0.09, 0.17, 4, 8]} />
              <meshStandardMaterial color={blue} roughness={0.72} />
            </mesh>
          </group>
        </group>
      </group>
      <mesh ref={rightUpperArmRef} castShadow>
        <capsuleGeometry args={[0.095, 0.17, 4, 8]} />
        <meshStandardMaterial color={blue} roughness={0.72} />
      </mesh>
      <mesh ref={rightForearmRef} castShadow>
        <capsuleGeometry args={[0.082, 0.176, 4, 8]} />
        <meshStandardMaterial color={blue} roughness={0.72} />
      </mesh>
      <mesh ref={rightElbowRef} castShadow>
        <sphereGeometry args={[0.095, 12, 10]} />
        <meshStandardMaterial color={blue} roughness={0.72} />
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
            position={[x, 0.045 - index * 0.031, -0.035]}
            rotation={[0, 0, Math.PI / 2]}
            castShadow
          >
            <meshStandardMaterial color={blue} roughness={0.72} />
          </mesh>
        ))}
        <mesh
          name="mascot-grip-finger"
          geometry={fingerGeometry}
          position={[0.09, -0.012, 0.005]}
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
          <mesh position={[0, -0.205, -0.065]} scale={[1, 0.44, 1.45]} castShadow>
            <sphereGeometry args={[0.11, 12, 10]} />
            <meshStandardMaterial color="#28362f" roughness={0.68} />
          </mesh>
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
          <mesh position={[0, -0.205, -0.065]} scale={[1, 0.44, 1.45]} castShadow>
            <sphereGeometry args={[0.11, 12, 10]} />
            <meshStandardMaterial color="#28362f" roughness={0.68} />
          </mesh>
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
      <mesh geometry={accentGeometry} position={[0, 0, 0.056]} castShadow>
        <meshStandardMaterial color="#a8b951" roughness={0.38} metalness={0.2} />
      </mesh>
      <lineSegments geometry={stringGeometry} frustumCulled={false}>
        <lineBasicMaterial color="#e7e4d8" transparent opacity={0.92} />
      </lineSegments>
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
