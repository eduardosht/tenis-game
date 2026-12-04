import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import {
  applyAimRetention,
  calculateBallisticVelocity,
  calculateShotSpeed,
  clampAimToOpponentHalf,
  classifyHitTiming,
  movePlayer,
  type HitQuality,
} from "@tennis-duel/game-core";
import { trainingDefaults } from "@tennis-duel/game-config";
import { createTrainingPhysicsWorld } from "@tennis-duel/game-physics/training-world";
import { Court } from "./Court";
import { getTrainingAccuracy, useTrainingStore } from "./training-store";

type Swing = {
  kind: "regular" | "smash";
  chargeRatio: number;
  elapsed: number;
};

type Runtime = {
  physics: Awaited<ReturnType<typeof createTrainingPhysicsWorld>>;
  accumulator: number;
  elapsed: number;
  uiAccumulator: number;
  countdown: number;
  nextLaunchAt: number;
  ballAge: number;
  ballActive: boolean;
  ballAttempted: boolean;
  player: { x: number; z: number };
  stamina: number;
  aim: { x: number; z: number };
  keys: Set<string>;
  chargeStartedAt: number | null;
  swing: Swing | null;
  rallyHits: number;
};

type TrainingSceneProps = {
  onExit: () => void;
};

const config = trainingDefaults;
const halfCourt = {
  halfWidth: config.court.singlesWidth / 2,
  halfLength: config.court.length / 2,
  sideRunoff: config.court.sideRunoff,
  baselineRunoff: config.court.baselineRunoff,
  netClearance: config.court.netClearance,
};

export function TrainingScene({ onExit }: TrainingSceneProps) {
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
        camera={{ position: [0, 7, 19], fov: 48, near: 0.1, far: 100 }}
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
        <TrainingWorld launcherSpeed={launcherSpeed} />
      </Canvas>

      <header className="training-topbar">
        <button className="quiet-button" onClick={onExit} type="button">
          ← Menu
        </button>
        <div className="training-title">
          <span className="status-dot" />
          <div>
            <strong>Treino local</strong>
            <span>{error ? "Falha ao carregar a física" : ready ? "Simulação ativa" : "Preparando quadra…"}</span>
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
        <span><kbd>segurar clique esquerdo</kbd> carregar · soltar para rebater</span>
        <span><kbd>clique direito</kbd> smash</span>
        <span>mova o mouse para mirar</span>
      </div>
    </main>
  );
}

function TrainingWorld({ launcherSpeed }: { launcherSpeed: number }) {
  const runtimeRef = useRef<Runtime | null>(null);
  const playerRef = useRef<THREE.Group | null>(null);
  const ballRef = useRef<THREE.Mesh | null>(null);
  const ballShadowRef = useRef<THREE.Mesh | null>(null);
  const racketRef = useRef<THREE.Group | null>(null);
  const camera = useThree((state) => state.camera);
  const cameraTarget = useMemo(() => new THREE.Vector3(), []);
  const cameraPosition = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    let cancelled = false;
    const store = useTrainingStore.getState();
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
        ballActive: false,
        ballAttempted: false,
        player: { ...config.player.start },
        stamina: config.player.staminaMax,
        aim: { x: 0, z: -5 },
        keys: new Set<string>(),
        chargeStartedAt: null,
        swing: null,
        rallyHits: 0,
      };
      store.setReady(true);
    }).catch((reason: unknown) => {
      if (cancelled) return;
      const message = reason instanceof Error ? reason.message : "Falha ao iniciar a física.";
      store.setError(message);
    });

    return () => {
      cancelled = true;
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
        (target.isContentEditable || target.closest("input, button, textarea, select, a"))
      ) {
        return;
      }
      if (["Space", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.code)) {
        event.preventDefault();
      }
      runtime.keys.add(event.code);
    };
    const onKeyUp = (event: KeyboardEvent) => runtimeRef.current?.keys.delete(event.code);
    const onWindowBlur = () => {
      const runtime = runtimeRef.current;
      if (!runtime) return;
      runtime.keys.clear();
      runtime.chargeStartedAt = null;
    };
    const onPointerUp = (event: PointerEvent) => {
      const runtime = runtimeRef.current;
      if (!runtime || event.button !== 0 || runtime.chargeStartedAt === null) return;
      const chargedSeconds = Math.max(0, (performance.now() - runtime.chargeStartedAt) / 1000);
      runtime.chargeStartedAt = null;
      runtime.swing = {
        kind: "regular",
        chargeRatio: Math.min(1, chargedSeconds / config.shot.maxChargeSeconds),
        elapsed: 0,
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

    while (runtime.accumulator >= step) {
      stepSimulation(runtime, step, launcherSpeed);
      runtime.accumulator -= step;
    }

    updateVisuals(runtime, playerRef.current, ballRef.current, ballShadowRef.current, racketRef.current);
    cameraPosition.set(runtime.player.x, 5.8, runtime.player.z + 10.5);
    camera.position.lerp(cameraPosition, 0.08);
    cameraTarget.set(runtime.player.x, 0.95, runtime.player.z - 3.2);
    camera.lookAt(cameraTarget);

    runtime.uiAccumulator += frameDelta;
    if (runtime.uiAccumulator >= 0.1) {
      runtime.uiAccumulator = 0;
      const store = useTrainingStore.getState();
      store.setStamina(runtime.stamina);
      store.setCountdown(runtime.countdown);
    }
  });

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    const runtime = runtimeRef.current;
    if (!runtime || runtime.countdown > 0) return;
    if (event.button === 0) {
      runtime.chargeStartedAt = performance.now();
    } else if (event.button === 2) {
      runtime.swing = {
        kind: "smash",
        chargeRatio: 1,
        elapsed: 0,
      };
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
        <Mascot />
      </group>
      <group ref={racketRef}>
        <Racket />
      </group>
      <mesh ref={ballRef} visible={false} castShadow>
        <sphereGeometry args={[config.ball.radius, 20, 16]} />
        <meshStandardMaterial color="#d7eb62" roughness={0.54} />
      </mesh>
      <mesh ref={ballShadowRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <circleGeometry args={[0.16, 20]} />
        <meshBasicMaterial color="#352b25" transparent opacity={0.24} depthWrite={false} />
      </mesh>
    </>
  );
}

function stepSimulation(runtime: Runtime, deltaSeconds: number, launcherSpeed: number) {
  runtime.elapsed += deltaSeconds;
  if (runtime.countdown > 0) {
    runtime.countdown = Math.max(0, runtime.countdown - deltaSeconds);
  } else {
    const keys = runtime.keys;
    const moved = movePlayer(
      runtime.player,
      {
        x: Number(keys.has("KeyD")) - Number(keys.has("KeyA")),
        z: Number(keys.has("KeyS")) - Number(keys.has("KeyW")),
        sprint: keys.has("ShiftLeft") || keys.has("ShiftRight"),
      },
      deltaSeconds,
      runtime.stamina,
      useTrainingStore.getState().infiniteStamina,
      {
        walkSpeed: config.player.walkSpeed,
        sprintSpeed: config.player.sprintSpeed,
        staminaMax: config.player.staminaMax,
        sprintDrainPerSecond: config.player.sprintDrainPerSecond,
        staminaRegenPerSecond: config.player.staminaRegenPerSecond,
      },
      halfCourt,
    );
    runtime.player = moved.position;
    runtime.stamina = moved.stamina;

    if (runtime.swing) runtime.swing.elapsed += deltaSeconds;
    const racketPosition = getRacketPosition(runtime);
    runtime.physics.racketBody.setNextKinematicTranslation(racketPosition);

    if (!runtime.ballActive && runtime.elapsed >= runtime.nextLaunchAt) {
      launchBall(runtime, launcherSpeed);
    }
  }

  runtime.physics.world.step();

  if (runtime.countdown > 0) return;
  handleSwingContact(runtime);
  updateBallLifecycle(runtime);
}

function getRacketPosition(runtime: Runtime) {
  const swing = runtime.swing;
  const progress = swing
    ? Math.min(1, swing.elapsed / config.racket.swingDurationSeconds)
    : 0;
  const arc = swing ? Math.sin(progress * Math.PI) : 0;
  return {
    x: runtime.player.x + 0.42 + arc * 0.1,
    y: 0.96 + arc * 0.08,
    z: runtime.player.z - 0.48 - arc * 0.78,
  };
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
    if (touchesRacket) {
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
    speed = Math.min(
      speed * config.shot.smashSpeedMultiplier,
      config.ball.initialSpeed * config.ball.maxSpeedMultiplier,
    );
  }

  const target = findReachableAim(runtime, ballPosition, speed, quality);
  const velocity = target
    ? calculateBallisticVelocity(
        ballPosition,
        { x: target.x, y: config.ball.radius, z: target.z },
        speed,
        config.physics.gravity.y,
      )
    : null;
  if (!velocity) {
    runtime.ballAttempted = true;
    useTrainingStore.getState().registerMiss();
    runtime.swing = null;
    return;
  }

  runtime.physics.ballBody.setLinvel(velocity, true);
  runtime.physics.ballBody.setAngvel({ x: 0, y: 0, z: 0 }, true);
  runtime.rallyHits += 1;
  runtime.ballAttempted = true;
  if (!store.infiniteStamina) {
    runtime.stamina = Math.max(
      0,
      runtime.stamina - config.shot.staminaCostPerFullCharge * swing.chargeRatio,
    );
  }
  runtime.swing = null;
  store.registerHit(quality);
}

function findReachableAim(
  runtime: Runtime,
  ballPosition: { x: number; y: number; z: number },
  speed: number,
  quality: Exclude<HitQuality, "Miss">,
) {
  const requestedAim = clampAimToOpponentHalf(
    runtime.aim,
    halfCourt,
    config.shot.aimAssistOffsetMeters,
  );
  const retention = quality === "Perfect" ? 1 : config.shot.goodAimRetention;
  const aimCenterZ = -(halfCourt.netClearance + halfCourt.halfLength) / 2;
  const requested = applyAimRetention(
    requestedAim,
    { x: 0, z: aimCenterZ },
    retention,
  );
  const nearNetZ = -halfCourt.netClearance - 0.5;

  for (let index = 0; index <= 32; index += 1) {
    const amount = index / 32;
    const target = {
      x: requested.x * (1 - amount),
      z: requested.z * (1 - amount) + nearNetZ * amount,
    };
    const velocity = calculateBallisticVelocity(
      ballPosition,
      { x: target.x, y: config.ball.radius, z: target.z },
      speed,
      config.physics.gravity.y,
    );
    const elevationDegrees = velocity
      ? Math.abs(Math.asin(Math.max(-1, Math.min(1, velocity.y / speed))) * (180 / Math.PI))
      : Number.POSITIVE_INFINITY;
    if (velocity && elevationDegrees <= config.shot.elevationLimitDegrees) {
      return target;
    }
  }

  return null;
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
  ball: THREE.Mesh | null,
  shadow: THREE.Mesh | null,
  racket: THREE.Group | null,
) {
  if (player) {
    const moving = runtime.keys.has("KeyW") || runtime.keys.has("KeyA") || runtime.keys.has("KeyS") || runtime.keys.has("KeyD");
    player.position.set(runtime.player.x, moving ? Math.sin(runtime.elapsed * 15) * 0.025 : 0, runtime.player.z);
  }
  const racketPosition = getRacketPosition(runtime);
  if (racket) {
    racket.position.set(racketPosition.x, racketPosition.y, racketPosition.z);
    racket.rotation.x = runtime.swing ? -Math.sin(Math.min(1, runtime.swing.elapsed / config.racket.swingDurationSeconds) * Math.PI) * 0.45 : 0;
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
}

function Mascot() {
  return (
    <group>
      <mesh position={[0, 0.88, 0]} castShadow>
        <capsuleGeometry args={[0.42, 0.68, 6, 12]} />
        <meshStandardMaterial color="#3b83bd" roughness={0.72} />
      </mesh>
      <mesh position={[-0.15, 1.12, -0.35]} castShadow>
        <sphereGeometry args={[0.095, 16, 12]} />
        <meshStandardMaterial color="#fff9e9" roughness={0.5} />
      </mesh>
      <mesh position={[0.15, 1.12, -0.35]} castShadow>
        <sphereGeometry args={[0.095, 16, 12]} />
        <meshStandardMaterial color="#fff9e9" roughness={0.5} />
      </mesh>
      <mesh position={[-0.15, 1.12, -0.425]}>
        <sphereGeometry args={[0.043, 12, 10]} />
        <meshStandardMaterial color="#20332c" roughness={0.45} />
      </mesh>
      <mesh position={[0.15, 1.12, -0.425]}>
        <sphereGeometry args={[0.043, 12, 10]} />
        <meshStandardMaterial color="#20332c" roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.91, -0.41]} scale={[0.13, 0.045, 0.025]}>
        <sphereGeometry args={[1, 14, 10]} />
        <meshStandardMaterial color="#563e36" roughness={0.7} />
      </mesh>
      <mesh position={[-0.49, 0.83, -0.04]} rotation={[0, 0, -0.45]} castShadow>
        <capsuleGeometry args={[0.12, 0.42, 4, 8]} />
        <meshStandardMaterial color="#3b83bd" roughness={0.72} />
      </mesh>
      <mesh position={[0.49, 0.83, -0.04]} rotation={[0, 0, 0.45]} castShadow>
        <capsuleGeometry args={[0.12, 0.42, 4, 8]} />
        <meshStandardMaterial color="#3b83bd" roughness={0.72} />
      </mesh>
      <mesh position={[-0.22, 0.22, 0.06]} rotation={[0, 0, -0.12]} castShadow>
        <capsuleGeometry args={[0.13, 0.28, 4, 8]} />
        <meshStandardMaterial color="#f4eee0" roughness={0.85} />
      </mesh>
      <mesh position={[0.22, 0.22, 0.06]} rotation={[0, 0, 0.12]} castShadow>
        <capsuleGeometry args={[0.13, 0.28, 4, 8]} />
        <meshStandardMaterial color="#f4eee0" roughness={0.85} />
      </mesh>
    </group>
  );
}

function Racket() {
  return (
    <group>
      <mesh castShadow>
        <torusGeometry args={[0.28, 0.035, 8, 28]} />
        <meshStandardMaterial color="#293d34" roughness={0.5} />
      </mesh>
      <mesh position={[0, -0.37, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.045, 0.5, 10]} />
        <meshStandardMaterial color="#d9c8a2" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <circleGeometry args={[0.245, 28]} />
        <meshBasicMaterial color="#e9e3d3" wireframe transparent opacity={0.8} />
      </mesh>
    </group>
  );
}
