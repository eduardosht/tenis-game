export {};

declare global {
  interface Window {
    Colyseus?: {
      Client: new (endpoint: string) => ColyseusClient;
    };
  }

  interface ColyseusPlayerState {
    id: "player1" | "player2";
    displayName: string;
    color: "blue" | "red";
    ready: boolean;
    ability1: string;
    ability2: string;
    ability3: string;
    ability4: string;
    ability5: string;
    poisoned: boolean;
    x: number;
    z: number;
    jumpHeight: number;
    sprinting: boolean;
    swingType: "" | "regular" | "backhand" | "smash";
    swingStartTick: number;
    swingChargeRatio: number;
    pingMs: number;
  }

  interface ColyseusMatchState {
    phase: "waiting" | "ready" | "starting" | "in_progress" | "reconnecting" | "interrupted" | "completed" | "closed";
    serverTick: number;
    setsPerMatch: number;
    gamesPerSet: number;
    ballActive: boolean;
    ballX: number;
    ballY: number;
    ballZ: number;
    ballVx: number;
    ballVy: number;
    ballVz: number;
    ballLandingX: number;
    ballLandingZ: number;
    ballCurved: boolean;
    ballPoisoned: boolean;
    ballEvent: string;
    scoreP1: string;
    scoreP2: string;
    gamesP1: number;
    gamesP2: number;
    setsP1: number;
    setsP2: number;
    scorePhase: string;
    intervalRemainingMs: number;
    scoreWinner: string;
    timeSlowOwner: string;
    timeSlowEndsAt: number;
    endsSwapped: boolean;
    servingPlayer: string;
    serveSide: string;
    players: {
      get(sessionId: string): ColyseusPlayerState | undefined;
      values(): Iterable<ColyseusPlayerState>;
    };
  }

  interface ColyseusSignal<T extends (...args: never[]) => void> {
    (listener: T): unknown;
    remove(listener: T): void;
    once(listener: T): void;
  }

  interface ColyseusRoom {
    reconnectionToken: string;
    reconnection: { minUptime: number; maxEnqueuedMessages: number; enabled: boolean };
    onDrop: ColyseusSignal<() => void>;
    onReconnect: ColyseusSignal<() => void>;
    roomId: string;
    sessionId: string;
    state: ColyseusMatchState;
    onStateChange: ColyseusSignal<(state: ColyseusMatchState) => void>;
    onMessage(type: string, listener: (message: unknown) => void): () => void;
    onLeave: { once(listener: (code: number, reason?: string) => void): void };
    send(type: string, payload?: unknown): void;
    leave(consented?: boolean): Promise<number>;
  }

  interface ColyseusClient {
    reconnect(token: string): Promise<ColyseusRoom>;
    create(roomName: string, options?: unknown): Promise<ColyseusRoom>;
    joinById(roomId: string, options?: unknown): Promise<ColyseusRoom>;
  }
}
