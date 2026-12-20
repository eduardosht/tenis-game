import { describe, expect, it } from "vitest";
import { isSelectColorMessage } from "@tennis-duel/game-protocol";
import {
  isCreateOptions,
  isJoinOptions,
  isMatchSettings,
  isReadyMessage,
  isStartMessage,
  LobbySession,
} from "./lobby-session.js";

const settings = { setsPerMatch: 3, gamesPerSet: 6 } as const;

describe("authoritative lobby session", () => {
  it("validates versioned lobby options and rejects malformed or extra fields", () => {
    expect(isCreateOptions({ protocolVersion: 2, displayName: "Ana", matchSettings: settings })).toBe(true);
    expect(isJoinOptions({ protocolVersion: 2, displayName: "Bia" })).toBe(true);
    expect(isJoinOptions({ protocolVersion: 1, displayName: "Bia" })).toBe(false);
    expect(isJoinOptions({ protocolVersion: 2, displayName: " Bia " })).toBe(false);
    expect(isJoinOptions({ protocolVersion: 2, displayName: "Bia", playerId: "host" })).toBe(false);
    expect(isMatchSettings({ ...settings, powersEnabled: false })).toBe(false);
    expect(isMatchSettings({ setsPerMatch: 2, gamesPerSet: 6 })).toBe(false);
    expect(isReadyMessage({ ready: true })).toBe(true);
    expect(isReadyMessage({ ready: true, sessionId: "spoofed" })).toBe(false);
    expect(isStartMessage({})).toBe(true);
    expect(isStartMessage({ playerId: "host" })).toBe(false);
    expect(isSelectColorMessage({ color: "blue" })).toBe(true);
    expect(isSelectColorMessage({ color: "green" })).toBe(false);
    expect(isSelectColorMessage({ color: "blue", playerId: "host" })).toBe(false);
  });

  it("assigns the host and opponent from server sessions, with a two-player limit", () => {
    const lobby = new LobbySession();

    expect(lobby.addPlayer("host-session", "Ana")).toEqual({ ok: true });
    expect(lobby.addPlayer("guest-session", "Bia")).toEqual({ ok: true });
    expect(lobby.addPlayer("spectator-session", "Caio")).toEqual({ ok: false, error: "room_closed" });
    expect(lobby.getSnapshot().players.map(({ id }) => id)).toEqual(["player1", "player2"]);
  });

  it("allows only the host to change settings and resets both ready flags", () => {
    const lobby = new LobbySession();
    lobby.addPlayer("host", "Ana");
    lobby.addPlayer("guest", "Bia");
    lobby.setSettings("host", settings);
    lobby.setReady("host", true);
    lobby.setReady("guest", true);

    expect(lobby.setSettings("guest", { setsPerMatch: 1, gamesPerSet: 1 })).toEqual({ ok: false, error: "host_only" });
    expect(lobby.setSettings("host", { setsPerMatch: 1, gamesPerSet: 1 })).toEqual({ ok: true });
    expect(lobby.getSnapshot().players.every(({ ready }) => !ready)).toBe(true);
    expect(lobby.getSnapshot().phase).toBe("waiting");
  });

  it("requires both players ready and host initiation", () => {
    const lobby = new LobbySession();
    lobby.addPlayer("host", "Ana");
    lobby.addPlayer("guest", "Bia");
    lobby.setSettings("host", settings);

    expect(lobby.start("host")).toEqual({ ok: false, error: "players_not_ready" });
    lobby.setReady("host", true);
    expect(lobby.start("host")).toEqual({ ok: false, error: "players_not_ready" });
    lobby.setReady("guest", true);
    expect(lobby.start("guest")).toEqual({ ok: false, error: "host_only" });
    expect(lobby.start("host")).toEqual({ ok: true });
    expect(lobby.getSnapshot().phase).toBe("in_progress");
  });

  it("equips all five powers by default and permits reordering them before readiness", () => {
    const lobby = new LobbySession();
    lobby.addPlayer("host", "Ana");
    lobby.addPlayer("guest", "Bia");
    lobby.setSettings("host", settings);
    expect(lobby.getSnapshot().players[0]?.abilities).toEqual(["timeSlow", "curveShot", "recovery", "flashDash", "poisonShot"]);
    lobby.setReady("host", true);
    lobby.setReady("guest", true);

    expect(lobby.setLoadout("guest", ["curveShot", "recovery", "timeSlow", "poisonShot", "flashDash"])).toEqual({ ok: true });
    expect(lobby.getSnapshot().players.find((player) => player.sessionId === "guest")?.abilities).toEqual(["curveShot", "recovery", "timeSlow", "poisonShot", "flashDash"]);
    expect(lobby.getSnapshot().players.every((player) => !player.ready)).toBe(true);
  });

  it("assigns default colors and keeps each player's selected color authoritative", () => {
    const lobby = new LobbySession();
    lobby.addPlayer("host", "Ana");
    lobby.addPlayer("guest", "Bia");
    lobby.setSettings("host", settings);
    lobby.setReady("host", true);
    lobby.setReady("guest", true);

    expect(lobby.getSnapshot().players.map((player) => player.color)).toEqual(["blue", "red"]);
    expect(lobby.setColor("host", "red")).toEqual({ ok: true });
    expect(lobby.setColor("guest", "red")).toEqual({ ok: true });
    expect(lobby.getSnapshot().players.map((player) => player.color)).toEqual(["red", "red"]);
    expect(lobby.setColor("guest", "blue")).toEqual({ ok: true });
    expect(lobby.getSnapshot().players.map((player) => player.color)).toEqual(["red", "blue"]);
    expect(lobby.getSnapshot().players.every((player) => !player.ready)).toBe(true);
    expect(lobby.setColor("missing", "red")).toEqual({ ok: false, error: "invalid_message" });
  });

  it("closes when the host leaves before start and removes a guest without carrying readiness forward", () => {
    const hostLeaves = new LobbySession();
    hostLeaves.addPlayer("host", "Ana");
    hostLeaves.addPlayer("guest", "Bia");
    expect(hostLeaves.removePlayer("host")).toBe("close");
    expect(hostLeaves.addPlayer("new", "Caio")).toEqual({ ok: false, error: "invalid_phase" });

    const guestLeaves = new LobbySession();
    guestLeaves.addPlayer("host", "Ana");
    guestLeaves.addPlayer("guest", "Bia");
    guestLeaves.setSettings("host", settings);
    guestLeaves.setReady("host", true);
    guestLeaves.removePlayer("guest");
    expect(guestLeaves.getSnapshot().players[0]?.ready).toBe(false);
    expect(guestLeaves.getSnapshot().phase).toBe("waiting");
  });

  it("interrupts the match when either player disconnects and prevents replacement joins", () => {
    for (const departingPlayer of ["host", "guest"]) {
      const lobby = new LobbySession();
      lobby.addPlayer("host", "Ana");
      lobby.addPlayer("guest", "Bia");
      lobby.setSettings("host", settings);
      lobby.setReady("host", true);
      lobby.setReady("guest", true);
      lobby.start("host");

      expect(lobby.removePlayer(departingPlayer)).toBe("keep");
      expect(lobby.getSnapshot().phase).toBe("interrupted");
      expect(lobby.getSnapshot().players).toHaveLength(1);
      expect(lobby.addPlayer("replacement", "Caio")).toEqual({ ok: false, error: "invalid_phase" });
    }
  });

  it("marks a finished match completed and does not turn a later departure into an interruption", () => {
    const lobby = new LobbySession();
    lobby.addPlayer("host", "Ana");
    lobby.addPlayer("guest", "Bia");
    lobby.setSettings("host", settings);
    lobby.setReady("host", true);
    lobby.setReady("guest", true);
    lobby.start("host");

    expect(lobby.finish()).toBe(true);
    expect(lobby.getSnapshot().phase).toBe("completed");
    expect(lobby.removePlayer("guest")).toBe("keep");
    expect(lobby.getSnapshot().phase).toBe("completed");
    expect(lobby.addPlayer("replacement", "Caio")).toEqual({ ok: false, error: "invalid_phase" });
  });
});
