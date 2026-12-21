import { watchMatchPing } from "./match-ping.js";
import { Client, Room, defineRoom } from "@colyseus/core";
import { MapSchema, schema, t, type SchemaType } from "@colyseus/schema";
import { performance } from "node:perf_hooks";
import { MatchMovementSession, SERVER_SIMULATION_STEP_SECONDS } from "./match-movement-session.js";
import { MatchBallSimulation } from "./match-ball-simulation.js";
import { scoreBallEvent } from "./match-scoring.js";
import { getContactElapsedSeconds, resolveSwingContact } from "./match-swing.js";
import { hasChargeTimedOut } from "./charge-timeout.js";
import { checkGameplayInputPolicy } from "./gameplay-input-policy.js";
import { isSwingAnimationExpired } from "./swing-state.js";
import {
  advanceMatchInterval,
  calculateShotSpeed,
  calculateShotStaminaCost,
  calculateSmashPowerMultiplier,
  createMatchScore,
  getPointDisplay,
  type MatchScore,
} from "@tennis-duel/game-core";
import { abilityRules, trainingDefaults } from "@tennis-duel/game-config";
import { isSelectColorMessage, isSelectLoadoutMessage, type AbilityId, type AbilitySlot } from "@tennis-duel/game-protocol";
import {
  isCreateOptions,
  isJoinOptions,
  isMatchSettings,
  isReadyMessage,
  isStartMessage,
  LobbySession,
  type LobbyPhase,
  type MatchSettings,
} from "./lobby-session.js";

const EMPTY_ROOM_TTL_MS = 5 * 60 * 1000;
const MAX_INPUT_PAYLOAD_CHARS = 1_024;
const CHARGE_TIMEOUT_GRACE_MS = 5_000;
const TIME_SLOW_DURATION_MS = 5_000;
const TIME_SLOW_FACTOR = 0.2;
const SUPPORTED_ABILITIES: readonly AbilityId[] = ["curveShot", "timeSlow", "recovery", "flashDash", "poisonShot"];
type PendingShot = Readonly<{
  playerId: "player1" | "player2";
  startedAtMs: number;
  chargeRatio: number;
  shotType: "regular" | "backhand" | "smash";
  staminaCost: number;
  aim: { x: number; z: number };
}>;

const PlayerState = schema({
  id: t.string(),
  displayName: t.string(),
  color: t.string().default("blue"),
  ready: t.boolean(),
  ability1: t.string().default("timeSlow"),
  ability2: t.string().default("curveShot"),
  ability3: t.string().default("recovery"),
  ability4: t.string().default("flashDash"),
  ability5: t.string().default("poisonShot"),
  poisoned: t.boolean().default(false),
  x: t.number().default(0),
  z: t.number().default(0),
  jumpHeight: t.number().default(0),
  sprinting: t.boolean().default(false),
  swingType: t.string().default(""),
  swingStartTick: t.number().default(0),
  swingChargeRatio: t.number().default(0),
  pingMs: t.number().default(-1),
}, "MatchPlayerState");
type PlayerState = SchemaType<typeof PlayerState>;

const MatchRoomState = schema({
  phase: t.string().default("waiting"),
  serverTick: t.number().default(0),
  setsPerMatch: t.number().default(0),
  gamesPerSet: t.number().default(0),
  ballActive: t.boolean().default(false),
  ballX: t.number().default(0),
  ballY: t.number().default(-10),
  ballZ: t.number().default(0),
  ballVx: t.number().default(0),
  ballVy: t.number().default(0),
  ballVz: t.number().default(0),
  ballCurved: t.boolean().default(false),
  ballPoisoned: t.boolean().default(false),
  ballEvent: t.string().default("waiting"),
  scoreP1: t.string().default("0"),
  scoreP2: t.string().default("0"),
  gamesP1: t.number().default(0),
  gamesP2: t.number().default(0),
  setsP1: t.number().default(0),
  setsP2: t.number().default(0),
  scorePhase: t.string().default("playing"),
  intervalRemainingMs: t.number().default(0),
  scoreWinner: t.string().default(""),
  timeSlowOwner: t.string().default(""),
  timeSlowEndsAt: t.number().default(0),
  servingPlayer: t.string().default("player1"),
  serveSide: t.string().default("deuce"),
  players: t.map(PlayerState),
  endsSwapped: t.boolean().default(false),
  ballLandingX: t.number().default(0),
  ballLandingZ: t.number().default(0),
}, "MatchRoomState");
type MatchRoomState = SchemaType<typeof MatchRoomState>;

export class MatchRoom extends Room<{ state: MatchRoomState }> {
  private lobby = new LobbySession();
  private initialSettings: MatchSettings | undefined;
  private emptyRoomTimeout: ReturnType<typeof setTimeout> | undefined;
  private movementSession: MatchMovementSession | undefined;
  private ballSimulation: MatchBallSimulation | undefined;
  private matchScore: MatchScore | undefined;
  private starting = false;
  private serveFaults = 0;
  private readonly chargeStarts = new Map<string, { atMs: number; shotType: "regular" | "backhand" | "smash" }>();
  private readonly pendingShots = new Map<string, PendingShot>();
  private readonly nextShotAllowedAt = new Map<string, number>();
  private queuedDash?: { sessionId: string; slot: AbilitySlot };
  private cooldownClockMs = 0;
  private readonly abilityCooldownUntil = new Map<string, Map<AbilityId, number>>();
  private readonly armedAbility = new Map<string, Set<"curveShot" | "poisonShot">>();
  private timeSlowOwner: string | undefined;
  private timeSlowEndsAt = 0;
  private readonly lastInputWarningAt = new Map<string, number>();

  override async onCreate(options: unknown): Promise<void> {
    if (!isCreateOptions(options)) throw new Error("Invalid room options");

    this.maxClients = 2;
    this.autoDispose = false;
    this.setPatchRate(1_000 / 30);
    this.initialSettings = options.matchSettings;
    this.setState(new MatchRoomState());
    await this.setPrivate(true);
    this.scheduleEmptyRoomExpiration();
    this.onMessage("ready", (client, message: unknown) => {
      if (this.starting) return this.sendError(client, "invalid_phase");
      if (!isReadyMessage(message)) return this.sendError(client, "invalid_message");
      const result = this.lobby.setReady(client.sessionId, message.ready);
      if (!result.ok) return this.sendError(client, result.error);
      this.syncState();
    });
    this.onMessage("selectLoadout", (client, message: unknown) => {
      if (this.starting) return this.sendError(client, "invalid_phase");
      if (!isSelectLoadoutMessage(message)) return this.sendError(client, "invalid_message");
      const result = this.lobby.setLoadout(client.sessionId, message.abilities);
      if (!result.ok) return this.sendError(client, result.error);
      this.syncState();
    });
    this.onMessage("selectColor", (client, message: unknown) => {
      if (this.starting) return this.sendError(client, "invalid_phase");
      if (!isSelectColorMessage(message)) return this.sendError(client, "invalid_message");
      const result = this.lobby.setColor(client.sessionId, message.color);
      if (!result.ok) return this.sendError(client, result.error);
      this.syncState();
    });
    this.onMessage("settings", (client, message: unknown) => {
      if (this.starting) return this.sendError(client, "invalid_phase");
      if (!isMatchSettings(message)) return this.sendError(client, "invalid_message");
      const result = this.lobby.setSettings(client.sessionId, message);
      if (!result.ok) return this.sendError(client, result.error);
      this.syncState();
    });
    this.onMessage("start", (client, message: unknown) => {
      if (!isStartMessage(message)) return this.sendError(client, "invalid_message");
      if (this.starting) return this.sendError(client, "invalid_phase");
      const snapshot = this.lobby.getSnapshot();
      if (snapshot.players[0]?.sessionId !== client.sessionId) return this.sendError(client, "host_only");
      if (snapshot.phase !== "ready" || snapshot.players.length !== 2) {
        return this.sendError(client, "players_not_ready");
      }
      this.starting = true;
      this.state.phase = "starting";
      void this.prepareMatch(client.sessionId);
    });
    this.onMessage("input", (client, message: unknown) => {
      if (!this.movementSession || !this.ballSimulation || this.state.phase !== "in_progress") {
        return this.sendError(client, "invalid_phase");
      }

      const nowMs = performance.now();
      const serializedMessage = JSON.stringify(message);
      if (typeof serializedMessage !== "string" || serializedMessage.length > MAX_INPUT_PAYLOAD_CHARS) {
        return this.sendThrottledInputError(client, "invalid_message", nowMs);
      }
      const result = this.movementSession.acceptSequencedInput(
        client.sessionId,
        message,
        nowMs,
        this.state.serverTick,
      );
      if (!result.accepted) {
        if (result.reason === "event_rate_limited" || result.reason === "continuous_rate_limited") {
          return this.sendThrottledInputError(client, "input_rate_limited", nowMs);
        }
        const errorCode = result.reason === "stale_sequence" || result.reason === "tick_out_of_window"
          ? "stale_input"
          : "invalid_message";
        return this.sendThrottledInputError(client, errorCode, nowMs);
      }
      const policy = checkGameplayInputPolicy(
        result.input.action,
        this.state.phase,
        this.matchScore?.phase,
      );
      if (!policy.allowed) return this.sendError(client, policy.error);

      if (result.input.action === "chargeStart") {
        if (this.chargeStarts.has(client.sessionId)) return this.sendError(client, "charge_already_active");
        this.chargeStarts.set(client.sessionId, { atMs: nowMs, shotType: result.input.shotType });
      } else if (result.input.action === "chargeRelease") {
        this.releaseShot(client, nowMs);
      } else if (result.input.action === "chargeCancel") {
        this.chargeStarts.delete(client.sessionId);
      } else if (result.input.action === "ability") {
        this.activateAbility(client, result.input.slot, nowMs);
      } else if (result.input.action === "jump") {
        if (!this.state.ballActive && this.state.players.get(client.sessionId)?.id === this.matchScore?.servingPlayer) return;
        if (!this.movementSession.jump(client.sessionId) &&
          (this.movementSession.getPlayerSnapshot(client.sessionId)?.stamina ?? 0) < trainingDefaults.player.jump.staminaCost) {
          this.sendError(client, "insufficient_stamina");
        }
      } else if (result.input.action !== "move") {
        this.sendError(client, "unsupported_action");
      }
    });
    // A delayed Node timer can span several ticks. Colyseus accumulates elapsed
    // time and bounds catch-up while Rapier keeps its two fixed substeps.
    this.setFixedTimestep(() => this.advanceSimulation(), 1 / SERVER_SIMULATION_STEP_SECONDS);
  }

  override onAuth(_client: Client, options: unknown): boolean {
    return isJoinOptions(options) && this.clients.length < 2;
  }

  override onJoin(client: Client, options: unknown): void {
    if (!isJoinOptions(options)) {
      client.leave(4000, "invalid_message");
      return;
    }
    if (this.emptyRoomTimeout) clearTimeout(this.emptyRoomTimeout);
    this.emptyRoomTimeout = undefined;

    const result = this.lobby.addPlayer(client.sessionId, options.displayName);
    if (!result.ok) {
      client.leave(4001, result.error);
      return;
    }
    if (this.lobby.getSnapshot().players[0]?.sessionId === client.sessionId && this.initialSettings) {
      this.lobby.setSettings(client.sessionId, this.initialSettings);
    }
    this.syncState();
    this.startPing(client);
  }

  private readonly pingWatchers = new Map<string, () => void>();

  private startPing(client: Client): void {
    this.stopPing(client);
    const player = this.state.players.get(client.sessionId);
    if (player) this.pingWatchers.set(client.sessionId, watchMatchPing(client.ref, player));
  }

  private stopPing(client: Client): void {
    this.pingWatchers.get(client.sessionId)?.();
    this.pingWatchers.delete(client.sessionId);
  }

  private readonly missing = new Set<string>();
  private checkpoint?: ReturnType<MatchRoom["captureResources"]>;

  private captureResources() {
    return {
      clock: this.cooldownClockMs,
      stamina: this.movementSession?.getSnapshot().map(p => [p.sessionId, p.stamina] as const) ?? [],
      cooldowns: new Map(Array.from(this.abilityCooldownUntil, ([id, entries]) => [id, new Map(entries)])),
    };
  }

  override onDrop(client: Client): void {
    this.stopPing(client);
    if (this.state.phase !== "in_progress" && this.state.phase !== "reconnecting") return;
    if (this.state.phase === "in_progress" && this.matchScore?.phase !== "playing") {
      this.checkpoint = this.captureResources();
    }
    this.missing.add(client.sessionId);
    this.state.phase = "reconnecting";
    this.endTimeSlow();
    this.allowReconnection(client, 30);
  }

  override onReconnect(client: Client): void {
    if (!this.missing.delete(client.sessionId) || this.state.phase !== "reconnecting") return;
    this.startPing(client);
    if (this.missing.size > 0) return;
    const saved = this.checkpoint;
    if (!saved || !this.ballSimulation) return;
    const tick = this.state.serverTick;
    this.initializeMovementSession();
    this.state.serverTick = tick;
    this.cooldownClockMs = saved.clock;
    this.abilityCooldownUntil.clear();
    for (const [id, entries] of saved.cooldowns) this.abilityCooldownUntil.set(id, new Map(entries));
    for (const [id, stamina] of saved.stamina) {
      this.movementSession?.consumeStamina(id, trainingDefaults.player.staminaMax - stamina);
    }
    this.chargeStarts.clear();
    this.pendingShots.clear();
    this.nextShotAllowedAt.clear();
    this.armedAbility.clear();
    this.queuedDash = undefined;
    this.serveFaults = 0;
    this.clearSwingAnimations();
    this.ballSimulation.resetPoint();
    this.syncBallState(this.ballSimulation.getSnapshot());
    this.syncMovementState(false);
    this.state.phase = "in_progress";
  }

  override onLeave(client: Client): void {
    this.stopPing(client);
    if (this.missing.delete(client.sessionId) && this.state.phase === "reconnecting" && this.matchScore) {
      const opponent = this.lobby.getSnapshot().players.find(p => p.sessionId !== client.sessionId);
      if (opponent) {
        this.matchScore = { ...this.matchScore, phase: "match-over", winner: opponent.id, intervalRemainingMs: 0 };
        this.lobby.finish();
        this.state.phase = "completed";
        this.syncScore();
        return;
      }
    }
    const matchWasInProgress = this.state.phase === "in_progress";
    this.movementSession?.removePlayer(client.sessionId);
    this.chargeStarts.delete(client.sessionId);
    this.pendingShots.delete(client.sessionId);
    this.nextShotAllowedAt.delete(client.sessionId);
    if (this.queuedDash?.sessionId === client.sessionId) this.queuedDash = undefined;
    this.abilityCooldownUntil.delete(client.sessionId);
    this.armedAbility.delete(client.sessionId);
    this.lastInputWarningAt.delete(client.sessionId);
    const disposition = this.lobby.removePlayer(client.sessionId);
    if (disposition === "close") {
      this.lobby.close();
      this.state.phase = "closed";
      void this.disconnect();
      return;
    }

    if (matchWasInProgress) {
      this.chargeStarts.clear();
      this.pendingShots.clear();
      this.nextShotAllowedAt.clear();
      this.serveFaults = 0;
      this.endTimeSlow();
      this.clearSwingAnimations();
    }

    this.syncState();
    this.scheduleEmptyRoomExpiration();
  }

  override onDispose(): void {
    for (const stop of this.pingWatchers.values()) stop();
    this.pingWatchers.clear();
    if (this.emptyRoomTimeout) clearTimeout(this.emptyRoomTimeout);
    this.movementSession = undefined;
    this.ballSimulation?.dispose();
    this.ballSimulation = undefined;
    this.matchScore = undefined;
    this.serveFaults = 0;
    this.chargeStarts.clear();
    this.pendingShots.clear();
    this.nextShotAllowedAt.clear();
    this.endTimeSlow();
    this.lastInputWarningAt.clear();
  }

  private syncState(): void {
    const snapshot = this.lobby.getSnapshot();
    this.state.phase = snapshot.phase satisfies LobbyPhase;
    this.state.setsPerMatch = snapshot.settings?.setsPerMatch ?? 0;
    this.state.gamesPerSet = snapshot.settings?.gamesPerSet ?? 0;
    const activeSessions = new Set(snapshot.players.map((player) => player.sessionId));
    for (const id of this.state.players.keys()) {
      if (!activeSessions.has(id)) this.state.players.delete(id);
    }
    for (const player of snapshot.players) {
      const state = this.state.players.get(player.sessionId) ?? new PlayerState();
      state.id = player.id;
      state.displayName = player.displayName;
      state.color = player.color;
      state.ready = player.ready;
      const showLoadout = snapshot.phase === "waiting" || snapshot.phase === "ready";
      state.ability1 = showLoadout ? player.abilities[0] : "";
      state.ability2 = showLoadout ? player.abilities[1] : "";
      state.ability3 = showLoadout ? player.abilities[2] : "";
      state.ability4 = showLoadout ? player.abilities[3] : "";
      state.ability5 = showLoadout ? player.abilities[4] : "";
      state.poisoned = false;
      // Keep both sides visibly assigned before the host starts the simulation.
      const side = player.id === "player1" ? 1 : -1;
      state.x = trainingDefaults.player.start.x * side;
      state.z = trainingDefaults.player.start.z * side;
      this.state.players.set(player.sessionId, state);
    }
  }

  private initializeMovementSession(): void {
    const snapshot = this.lobby.getSnapshot();
    this.movementSession = new MatchMovementSession(
      snapshot.players.map(({ sessionId, id }) => ({ sessionId, id })),
    );
    this.movementSession.endsSwapped = this.state.endsSwapped;
    this.state.serverTick = 0;
    if (this.matchScore?.phase === "playing") {
      this.movementSession.holdForServe(this.matchScore.servingPlayer, this.matchScore.serveSide);
    }
    this.syncMovementState(false);
  }

  private advanceSimulation(): void {
    if (this.state.phase !== "in_progress" || !this.movementSession) return;
    const nowMs = performance.now();
    if (this.timeSlowOwner && nowMs >= this.timeSlowEndsAt) this.endTimeSlow();
    this.state.serverTick += 1;
    const phase = this.matchScore?.phase;
    if (phase === "playing" || phase === "between-points") {
      this.cooldownClockMs += SERVER_SIMULATION_STEP_SECONDS * 1_000;
    }
    if (this.matchScore?.phase === "playing" && !this.state.ballActive) {
      this.movementSession.holdForServe(this.matchScore.servingPlayer, this.matchScore.serveSide);
    }
    this.movementSession.step(nowMs, this.timeSlowOwner ? this.lobby.getSnapshot().players.find((p) => p.sessionId === this.timeSlowOwner)?.id : undefined, this.timeSlowOwner ? TIME_SLOW_FACTOR : 1);
    this.expireStaleCharges(nowMs);
    const previousBall = this.ballSimulation?.getSnapshot();
    if (this.matchScore && this.matchScore.phase !== "playing") {
      this.matchScore = advanceMatchInterval(this.matchScore, 1_000 / 60);
      if (this.matchScore.phase === "playing") {
        this.ballSimulation?.resetPoint();
        this.movementSession.holdForServe(this.matchScore.servingPlayer, this.matchScore.serveSide);
        this.checkpoint = this.captureResources();
      }
      this.syncScore();
    }
    const ball = this.matchScore?.phase === "playing"
      ? this.ballSimulation?.step(1, this.timeSlowOwner ? TIME_SLOW_FACTOR : 1)
      : previousBall;
    // A pending return must never become a serve on the terminal physics tick.
    if (previousBall?.active && ball && !ball.active) {
      this.pendingShots.clear();
      this.chargeStarts.clear();
      this.clearSwingAnimations();
    } else if (this.matchScore?.phase === "playing") {
      this.processPendingShots(nowMs);
    }
    this.expireSwingAnimations();
    if (
      previousBall?.event !== "bounce" &&
      ball?.event === "bounce" &&
      ball.lastHitter === this.matchScore?.servingPlayer
    ) this.serveFaults = 0;
    if (previousBall?.active && ball && !ball.active && ball.lastHitter) {
      this.endTimeSlow();
      this.armedAbility.clear();
      this.queuedDash = undefined;
      if (this.matchScore?.phase === "playing") {
        if (ball.event === "serve_fault") this.serveFaults += 1;
        const updatedScore = scoreBallEvent(
          this.matchScore,
          ball.event,
          ball.lastHitter,
          this.serveFaults,
        );
        if (updatedScore) {
          for (const participant of this.lobby.getSnapshot().players) this.movementSession?.setPoisoned(participant.sessionId, false);
          this.matchScore = updatedScore;
          this.serveFaults = 0;
          this.syncScore();
          if (updatedScore.phase === "match-over") {
            this.lobby.finish();
            this.state.phase = "completed";
            this.chargeStarts.clear();
            this.pendingShots.clear();
            this.nextShotAllowedAt.clear();
            this.clearSwingAnimations();
          }
        } else if (ball.event !== "serve_fault") {
          this.serveFaults = 0;
        }
      }
    }
    if (this.queuedDash) {
      const { sessionId, slot } = this.queuedDash;
      const receiver = this.movementSession.getPlayerSnapshot(sessionId);
      const current = this.ballSimulation?.getSnapshot();
      if (!current || !receiver || !this.ballSimulation?.canQueueDash(receiver.id)) {
        this.queuedDash = undefined;
      } else if (this.ballSimulation?.canDashNow(receiver.id) &&
        (current.event === "bounce" || current.position.y <= trainingDefaults.ball.radius + 0.14 ||
          Math.abs(current.position.z) >= trainingDefaults.court.length / 2 - 0.4)) {
        this.queuedDash = undefined;
        const client = this.clients.find(candidate => candidate.sessionId === sessionId);
        if (client) this.activateAbility(client, slot, nowMs);
      }
    }
    if (this.ballSimulation) this.syncBallState(this.ballSimulation.getSnapshot());
    this.syncMovementState(this.state.serverTick % 2 === 0);
  }

  private async prepareMatch(hostSessionId: string): Promise<void> {
    let ballSimulation: MatchBallSimulation;
    try {
      ballSimulation = await MatchBallSimulation.create();
    } catch {
      this.starting = false;
      this.syncState();
      const host = this.clients.find((candidate) => candidate.sessionId === hostSessionId);
      if (host) this.sendError(host, "physics_initialization_failed");
      return;
    }

    const lobbySnapshot = this.lobby.getSnapshot();
    if (lobbySnapshot.phase !== "ready" || lobbySnapshot.players.length !== 2) {
      ballSimulation.dispose();
      this.starting = false;
      this.syncState();
      return;
    }

    const result = this.lobby.start(hostSessionId);
    if (!result.ok) {
      ballSimulation.dispose();
      this.starting = false;
      this.syncState();
      const host = this.clients.find((candidate) => candidate.sessionId === hostSessionId);
      if (host) this.sendError(host, result.error);
      return;
    }

    this.ballSimulation = ballSimulation;
    this.starting = false;
    const settings = lobbySnapshot.settings ?? this.initialSettings ?? { setsPerMatch: 1, gamesPerSet: 3 };
    this.matchScore = createMatchScore(settings, "player1");
    this.serveFaults = 0;
    this.initializeMovementSession();
    this.checkpoint = this.captureResources();
    this.syncBallState(ballSimulation.getSnapshot());
    this.syncScore();
    void this.lock();
    this.syncState();
    this.syncMovementState(false);
  }

  private releaseShot(client: Client, nowMs: number): void {
    const charge = this.chargeStarts.get(client.sessionId);
    this.chargeStarts.delete(client.sessionId);
    if (!charge || !this.movementSession || !this.ballSimulation) {
      return this.sendError(client, "charge_not_started");
    }
    if (this.matchScore?.phase !== "playing") return this.sendError(client, "invalid_phase");
    if (this.pendingShots.has(client.sessionId)) return this.sendError(client, "swing_already_active");
    const nextShotTime = this.nextShotAllowedAt.get(client.sessionId) ?? 0;
    if (nowMs < nextShotTime) return this.sendError(client, "shot_cooldown");

    const player = this.movementSession.getPlayerSnapshot(client.sessionId);
    if (!player) return this.sendError(client, "unknown_player");
    const ballBeforeShot = this.ballSimulation.getSnapshot();
    if (!ballBeforeShot.active && player.id !== this.matchScore.servingPlayer) {
      return this.sendError(client, "not_your_serve");
    }
    if (ballBeforeShot.active && ballBeforeShot.lastHitter === player.id) {
      return this.sendError(client, "already_hit_this_rally");
    }

    const chargeRatio = clamp(
      (nowMs - charge.atMs) / (trainingDefaults.shot.maxChargeSeconds * 1_000),
      0,
      1,
    );
    const staminaCost = calculateShotStaminaCost(chargeRatio, charge.shotType === "smash", {
      staminaMax: trainingDefaults.player.staminaMax,
      staminaCostPerFullCharge: trainingDefaults.shot.staminaCostPerFullCharge,
      smashStaminaCostRatio: trainingDefaults.shot.smashStaminaCostRatio,
    });
    if (player.stamina < staminaCost) return this.sendError(client, "insufficient_stamina");
    this.pendingShots.set(client.sessionId, {
      playerId: player.id,
      startedAtMs: nowMs,
      chargeRatio,
      shotType: charge.shotType,
      staminaCost,
      aim: { ...player.aim },
    });
    const playerState = this.state.players.get(client.sessionId);
    if (playerState) {
      playerState.swingType = charge.shotType;
      playerState.swingStartTick = this.state.serverTick;
      playerState.swingChargeRatio = chargeRatio;
    }
    this.nextShotAllowedAt.set(client.sessionId, nowMs + trainingDefaults.racket.swingDurationSeconds * 1_000);
  }

  private expireSwingAnimations(): void {
    const durationTicks = Math.ceil(
      trainingDefaults.racket.swingDurationSeconds / SERVER_SIMULATION_STEP_SECONDS,
    );
    for (const player of this.state.players.values()) {
      if (player.swingType && isSwingAnimationExpired(player.swingStartTick, this.state.serverTick, durationTicks)) {
        player.swingType = "";
        player.swingStartTick = 0;
        player.swingChargeRatio = 0;
      }
    }
  }

  private clearSwingAnimations(): void {
    for (const player of this.state.players.values()) {
      player.swingType = "";
      player.swingStartTick = 0;
      player.swingChargeRatio = 0;
    }
  }

  private expireStaleCharges(nowMs: number): void {
    const maxHoldMs = trainingDefaults.shot.maxChargeSeconds * 1_000 + CHARGE_TIMEOUT_GRACE_MS;
    for (const [sessionId, charge] of this.chargeStarts) {
      if (!hasChargeTimedOut(charge.atMs, nowMs, maxHoldMs)) continue;
      this.chargeStarts.delete(sessionId);
      const client = this.clients.find((candidate) => candidate.sessionId === sessionId);
      client?.send("roomError", { code: "charge_expired" });
      client?.send("hitQuality", { quality: "Miss" });
    }
  }

  private processPendingShots(nowMs: number): void {
    if (!this.movementSession || !this.ballSimulation || !this.matchScore) return;
    const ball = this.ballSimulation.getSnapshot();
    const settings = {
      idealContactSeconds: trainingDefaults.racket.idealContactSeconds,
      perfectWindowSeconds: trainingDefaults.racket.perfectWindowSeconds,
      goodWindowSeconds: trainingDefaults.racket.goodWindowSeconds,
    };

    for (const [sessionId, shot] of this.pendingShots) {
      const player = this.movementSession.getPlayerSnapshot(sessionId);
      if (!player || player.id !== shot.playerId) {
        this.pendingShots.delete(sessionId);
        continue;
      }
      const elapsedSeconds = (nowMs - shot.startedAtMs) / 1_000;
      const isServe = !ball.active && player.id === this.matchScore.servingPlayer;
      const racketContact = ball.active && ball.event === "bounce" && ball.lastHitter !== player.id
        ? this.ballSimulation.getRacketContact(player.id, player.position, player.jumpHeight)
        : null;
      const canReturn = racketContact !== null;
      const canContact = isServe ? elapsedSeconds >= settings.idealContactSeconds : canReturn;
      const contactElapsedSeconds = racketContact
        ? getContactElapsedSeconds(elapsedSeconds, racketContact.frameFraction, SERVER_SIMULATION_STEP_SECONDS)
        : null;
      const resolution = resolveSwingContact(contactElapsedSeconds ?? elapsedSeconds, canContact, settings);
      if (resolution.kind === "waiting") continue;

      this.pendingShots.delete(sessionId);
      const client = this.clients.find((candidate) => candidate.sessionId === sessionId);
      if (resolution.kind === "miss") {
        this.armedAbility.delete(sessionId);
        client?.send("hitQuality", { quality: "Miss" });
        continue;
      }

      const staminaRatio = player.stamina / trainingDefaults.player.staminaMax;
      const shotSettings = {
        initialSpeed: trainingDefaults.ball.initialSpeed,
        rallySpeedIncrement: trainingDefaults.ball.rallySpeedIncrement,
        maxSpeedMultiplier: trainingDefaults.ball.maxSpeedMultiplier,
        minimumChargeMultiplier: trainingDefaults.shot.minimumChargeMultiplier,
        maximumChargeMultiplier: trainingDefaults.shot.maximumChargeMultiplier,
        goodHitPowerMultiplier: trainingDefaults.shot.goodHitPowerMultiplier,
        minimumStaminaPowerMultiplier: trainingDefaults.shot.minimumStaminaPowerMultiplier,
      };
      let speed = calculateShotSpeed(
        this.ballSimulation.getSuccessfulRallies(),
        shot.chargeRatio,
        resolution.quality,
        staminaRatio,
        shotSettings,
      );
      if (shot.shotType === "smash") {
        speed *= calculateSmashPowerMultiplier(
          shot.chargeRatio,
          trainingDefaults.shot.smashMinimumSpeedMultiplier,
          trainingDefaults.shot.smashSpeedMultiplier,
        );
        speed = Math.min(speed, trainingDefaults.ball.initialSpeed * trainingDefaults.ball.maxSpeedMultiplier);
      }
      if (player.stamina < shot.staminaCost) {
        client && this.sendError(client, "insufficient_stamina");
        client?.send("hitQuality", { quality: "Miss" });
        continue;
      }

      const armedAbilities = this.armedAbility.get(sessionId) ?? new Set<"curveShot" | "poisonShot">();
      const poisonTransferred = ball.poisoned && ball.lastHitter !== player.id;
      const launch = this.ballSimulation.launch(
        player.id,
        player.position,
        shot.aim,
        speed,
        this.matchScore.serveSide,
        resolution.quality,
        shot.chargeRatio,
        {
          curveDirection: armedAbilities.has("curveShot") ? (shot.aim.x < 0 ? -1 : 1) : 0,
          poisoned: armedAbilities.has("poisonShot"),
        },
        player.jumpHeight,
      );
      if (!launch.launched) {
        this.armedAbility.delete(sessionId);
        if (client) this.sendError(client, launch.reason);
        client?.send("hitQuality", { quality: "Miss" });
        continue;
      }

      this.movementSession.consumeStamina(sessionId, shot.staminaCost);
      this.armedAbility.delete(sessionId);
      this.movementSession.setPoisoned(sessionId, poisonTransferred);
      this.syncBallState(this.ballSimulation.getSnapshot());
      if (client && this.timeSlowOwner === client.sessionId) this.endTimeSlow();
      client?.send("hitQuality", { quality: resolution.quality, stroke: isServe ? "serve" : shot.shotType, chargeRatio: shot.chargeRatio });
    }
  }

  private syncMovementState(sendPrivateState: boolean): void {
    if (!this.movementSession) return;
    for (const player of this.movementSession.getSnapshot()) {
      const state = this.state.players.get(player.sessionId);
      if (state) {
        state.x = player.position.x;
        state.z = player.position.z;
        state.jumpHeight = player.jumpHeight;
        state.sprinting = player.sprinting;
        state.poisoned = player.poisoned;
      }
      if (!sendPrivateState) continue;
      const client = this.clients.find((candidate) => candidate.sessionId === player.sessionId);
      const abilities = this.lobby.getSnapshot().players.find((candidate) => candidate.sessionId === player.sessionId)?.abilities;
      const cooldownMs = [0, 0, 0, 0, 0];
      const cooldowns = this.abilityCooldownUntil.get(player.sessionId);
      abilities?.forEach((ability, index) => {
        cooldownMs[index] = Math.max(0, (cooldowns?.get(ability) ?? 0) - this.cooldownClockMs);
      });
      client?.send("privateState", {
        ackSeq: player.ackSeq,
        stamina: player.stamina,
        position: player.position,
        endsSwapped: this.state.endsSwapped,
        serverTick: this.state.serverTick,
        cooldownMs,
        abilityCooldowns: Object.fromEntries(SUPPORTED_ABILITIES.map((id) => [id, Math.max(0, (cooldowns?.get(id) ?? 0) - this.cooldownClockMs)])),
      });
    }
  }

  private activateAbility(client: Client, slot: AbilitySlot, nowMs: number): void {
    const lobbyPlayer = this.lobby.getSnapshot().players.find((player) => player.sessionId === client.sessionId);
    const ability = lobbyPlayer?.abilities[slot];
    if (!ability) return this.sendError(client, "ability_unavailable");
    if (this.matchScore?.phase !== "playing" && ability !== "recovery") return this.sendError(client, "invalid_phase");
    const player = this.movementSession?.getPlayerSnapshot(client.sessionId);
    if (!player) return this.sendError(client, "unknown_player");
    if (ability === "recovery" && player.stamina >= trainingDefaults.player.staminaMax) return this.sendError(client, "stamina_full");
    const cooldowns = this.abilityCooldownUntil.get(client.sessionId) ?? new Map<AbilityId, number>();
    this.abilityCooldownUntil.set(client.sessionId, cooldowns);
    if (this.cooldownClockMs < (cooldowns.get(ability) ?? 0)) return this.sendError(client, "ability_cooldown");
    const staminaCost = trainingDefaults.player.staminaMax * abilityRules[ability].staminaCostPercent / 100;
    let activationData: Record<string, number> = {};

    if (ability === "timeSlow") {
      if (this.timeSlowOwner) return this.sendError(client, "ability_already_active");
      if (!this.movementSession?.consumeStamina(client.sessionId, staminaCost)) return this.sendError(client, "insufficient_stamina");
      this.timeSlowOwner = client.sessionId;
      this.timeSlowEndsAt = nowMs + TIME_SLOW_DURATION_MS;
      this.state.timeSlowOwner = player.id;
      this.state.timeSlowEndsAt = this.timeSlowEndsAt;
    } else if (ability === "recovery") {
      if (!this.movementSession?.consumeStamina(client.sessionId, staminaCost)) return this.sendError(client, "insufficient_stamina");
      this.movementSession?.restoreStamina(client.sessionId, trainingDefaults.player.staminaMax * 0.3);
    } else if (ability === "flashDash") {
      if (!this.ballSimulation?.canQueueDash(player.id)) return this.sendError(client, "flash_dash_unavailable");
      if (!this.ballSimulation?.canDashNow(player.id)) {
        this.pendingShots.delete(client.sessionId);
        this.chargeStarts.delete(client.sessionId);
        this.queuedDash = { sessionId: client.sessionId, slot };
        return;
      }
      const ball = this.ballSimulation.getSnapshot();
      const target = this.ballSimulation.dashReturn(player.id);
      if (!target) return this.sendError(client, "flash_dash_unavailable");
      if (!this.movementSession?.consumeStamina(client.sessionId, staminaCost)) return this.sendError(client, "insufficient_stamina");
      this.queuedDash = undefined;
      this.movementSession!.teleportTo(client.sessionId, target);
      this.chargeStarts.delete(client.sessionId);
      this.pendingShots.delete(client.sessionId);
      const avatar = this.state.players.get(client.sessionId);
      if (avatar) {
        avatar.swingType = "regular";
        avatar.swingStartTick = this.state.serverTick;
        avatar.swingChargeRatio = 0.5;
      }
      activationData = { fromX: player.position.x, fromZ: player.position.z, toX: target.x, toZ: target.z };
      this.movementSession?.setPoisoned(client.sessionId, ball.poisoned);
      this.syncBallState(this.ballSimulation!.getSnapshot());
    } else if (ability === "curveShot" || ability === "poisonShot") {
      const armed = this.armedAbility.get(client.sessionId) ?? new Set<"curveShot" | "poisonShot">();
      if (armed.has(ability)) return this.sendError(client, "ability_already_armed");
      if (!this.movementSession?.consumeStamina(client.sessionId, staminaCost)) return this.sendError(client, "insufficient_stamina");
      armed.add(ability);
      this.armedAbility.set(client.sessionId, armed);
    }
    if (ability === "flashDash") {
      if (this.timeSlowOwner === client.sessionId) this.endTimeSlow();
    }
    cooldowns.set(ability, this.cooldownClockMs + abilityRules[ability].cooldownMs);
    this.broadcast("abilityActivated", { ability, playerId: player.id, endsAt: ability === "timeSlow" ? this.timeSlowEndsAt : nowMs + abilityRules[ability].cooldownMs, ...activationData });
    this.syncMovementState(true);
  }

  private endTimeSlow(): void {
    this.timeSlowOwner = undefined;
    this.timeSlowEndsAt = 0;
    this.state.timeSlowOwner = "";
    this.state.timeSlowEndsAt = 0;
  }

  private syncBallState(ball: ReturnType<MatchBallSimulation["getSnapshot"]>): void {
    this.state.ballActive = ball.active;
    this.state.ballX = ball.position.x;
    this.state.ballY = ball.position.y;
    this.state.ballZ = ball.position.z;
    this.state.ballVx = ball.velocity.x;
    this.state.ballVy = ball.velocity.y;
    this.state.ballVz = ball.velocity.z;
    this.state.ballLandingX = ball.landing?.x ?? 0;
    this.state.ballLandingZ = ball.landing?.z ?? 0;
    this.state.ballEvent = ball.event;
    this.state.ballCurved = ball.active && ball.curved;
    this.state.ballPoisoned = ball.active && ball.poisoned;
  }

  private syncScore(): void {
    if (!this.matchScore) return;
    // Apply an end change only between games, never after the final point.
    if (this.matchScore.phase !== "match-over") {
      this.state.endsSwapped = this.matchScore.endsSwapped;
      if (this.movementSession) this.movementSession.endsSwapped = this.state.endsSwapped;
      if (this.ballSimulation) this.ballSimulation.endsSwapped = this.state.endsSwapped;
    }
    const points = getPointDisplay(this.matchScore.points);
    this.state.scoreP1 = points[0];
    this.state.scoreP2 = points[1];
    this.state.gamesP1 = this.matchScore.games[0];
    this.state.gamesP2 = this.matchScore.games[1];
    this.state.setsP1 = this.matchScore.sets[0];
    this.state.setsP2 = this.matchScore.sets[1];
    this.state.scorePhase = this.matchScore.phase;
    this.state.intervalRemainingMs = this.matchScore.intervalRemainingMs;
    this.state.scoreWinner = this.matchScore.winner ?? "";
    this.state.servingPlayer = this.matchScore.servingPlayer;
    this.state.serveSide = this.matchScore.serveSide;
  }

  private scheduleEmptyRoomExpiration(): void {
    if (this.emptyRoomTimeout) clearTimeout(this.emptyRoomTimeout);
    this.emptyRoomTimeout = setTimeout(() => {
      if (this.clients.length === 0) void this.disconnect();
    }, EMPTY_ROOM_TTL_MS);
  }

  private sendError(client: Client, code: string): void {
    client.send("roomError", { code });
  }

  private sendThrottledInputError(client: Client, code: string, nowMs: number): void {
    const previousWarningAt = this.lastInputWarningAt.get(client.sessionId) ?? Number.NEGATIVE_INFINITY;
    if (nowMs - previousWarningAt < 1_000) return;
    this.lastInputWarningAt.set(client.sessionId, nowMs);
    this.sendError(client, code);
  }
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.min(maximum, Math.max(minimum, value));
}

export const matchRoomDefinition = defineRoom(MatchRoom);
