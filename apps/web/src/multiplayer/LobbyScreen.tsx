import { loadColyseus } from "./load-colyseus";
import { privateStateFor } from "./private-state";
import { PowerPicker } from "../game/PowerHud";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";

type MatchSettings = { setsPerMatch: 1 | 3 | 5; gamesPerSet: 1 | 3 | 6; powersEnabled: boolean };
type Player = {
  id: "player1" | "player2";
  displayName: string;
  ready: boolean;
  timeSlowSlot: 0 | 1 | 2;
  ability1: string; ability2: string; ability3: string;
  x: number;
  z: number;
  sprinting: boolean;
  swingType: "" | "regular" | "backhand" | "smash";
  swingStartTick: number;
  swingChargeRatio: number;
  poisoned: boolean;
};
type LobbySnapshot = {
  phase: string;
  setsPerMatch: number;
  gamesPerSet: number;
  players: Player[];
  ball: {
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
  };
  score: {
    points: [string, string];
    games: [number, number];
    sets: [number, number];
    phase: string;
    intervalRemainingMs: number;
    winner: string;
    servingPlayer: string;
    serveSide: string;
  };
};

const OnlineMatchScreen = lazy(() => import("./OnlineMatchScreen").then((module) => ({ default: module.OnlineMatchScreen })));

const EMPTY_SNAPSHOT: LobbySnapshot = {
  phase: "waiting",
  setsPerMatch: 0,
  gamesPerSet: 0,
  players: [],
  ball: { active: false, x: 0, y: -10, z: 0, vx: 0, vy: 0, vz: 0, curved: false, poisoned: false, event: "waiting", serverTick: 0 },
  score: { points: ["0", "0"], games: [0, 0], sets: [0, 0], phase: "playing", intervalRemainingMs: 0, winner: "", servingPlayer: "player1", serveSide: "deuce" },
};

function getServerEndpoint(): string {
  const configuredEndpoint = import.meta.env.VITE_GAME_SERVER_URL?.trim();
  if (configuredEndpoint) return configuredEndpoint;
  const protocol = window.location.protocol === "https:" ? "https:" : "http:";
  return `${protocol}//${window.location.hostname}:2567`;
}

function resolveInviteRoomId(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return "";
  try {
    return new URL(trimmed, window.location.origin).searchParams.get("roomId") ?? trimmed;
  } catch {
    return trimmed;
  }
}

function abilityLabel(id: string): string {
  return ({ curveShot: "Curve Shot", timeSlow: "Time Slow", recovery: "Recovery", flashDash: "Flash Dash", poisonShot: "Poison Shot" } as Record<string, string>)[id] ?? id;
}

function makeSnapshot(room: ColyseusRoom): LobbySnapshot {
  return {
    phase: room.state.phase,
    setsPerMatch: room.state.setsPerMatch,
    gamesPerSet: room.state.gamesPerSet,
    ball: {
      active: room.state.ballActive,
      x: room.state.ballX,
      y: room.state.ballY,
      z: room.state.ballZ,
      vx: room.state.ballVx,
      vy: room.state.ballVy,
      vz: room.state.ballVz,
      curved: room.state.ballCurved, poisoned: room.state.ballPoisoned,
      event: room.state.ballEvent,
      serverTick: room.state.serverTick,
    },
    score: {
      points: [room.state.scoreP1, room.state.scoreP2],
      games: [room.state.gamesP1, room.state.gamesP2],
      sets: [room.state.setsP1, room.state.setsP2],
      phase: room.state.scorePhase,
      intervalRemainingMs: room.state.intervalRemainingMs,
      winner: room.state.scoreWinner,
      servingPlayer: room.state.servingPlayer,
      serveSide: room.state.serveSide,
    },
    players: Array.from(room.state.players?.values?.() ?? []).map((player) => ({
      id: player.id,
      displayName: player.displayName,
      ready: player.ready,
      timeSlowSlot: player.timeSlowSlot as 0 | 1 | 2,
      ability1: player.ability1, ability2: player.ability2, ability3: player.ability3,
      poisoned: player.poisoned,
      x: player.x,
      z: player.z,
      sprinting: player.sprinting,
      swingType: player.swingType,
      swingStartTick: player.swingStartTick,
      swingChargeRatio: player.swingChargeRatio,
    })),
  };
}

export function LobbyScreen({ onExit, isLeaving = false }: { onExit: () => void; isLeaving?: boolean }) {
  const [displayName, setDisplayName] = useState("");
  const [inviteId, setInviteId] = useState(() => new URLSearchParams(window.location.search).get("roomId") ?? "");
  const [lobbyMode, setLobbyMode] = useState<"create" | "join">(() => new URLSearchParams(window.location.search).has("roomId") ? "join" : "create");
  const [settings, setSettings] = useState<MatchSettings>({ setsPerMatch: 1, gamesPerSet: 3, powersEnabled: true });
  const [selectedAbilities, setSelectedAbilities] = useState<[string, string, string]>(["timeSlow", "curveShot", "recovery"]);
  const [room, setRoom] = useState<ColyseusRoom | null>(null);
  const [snapshot, setSnapshot] = useState(EMPTY_SNAPSHOT);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isLeavingMatch, setIsLeavingMatch] = useState(false);
  const expectedDisconnect = useRef(false);
  const [isInviteFlow] = useState(() => Boolean(new URLSearchParams(window.location.search).get("roomId")));
  const inviteUrl = useMemo(() => {
    if (!room) return "";
    const url = new URL(window.location.href);
    url.searchParams.delete("stats");
    url.searchParams.set("roomId", room.roomId);
    return url.toString();
  }, [room]);

  const attemptedRestore = useRef(false);
  const [offline, setOffline] = useState(false);
  const keyFor = (id: string) => "tennis-duel:resume:" + getServerEndpoint() + "/" + id;

  useEffect(() => {
    if (attemptedRestore.current || !inviteId) return;
    attemptedRestore.current = true;
    try {
      const saved = JSON.parse(sessionStorage.getItem(keyFor(inviteId)) ?? "null");
      if (typeof saved?.token === "string" && saved.token.startsWith(inviteId + ":") &&
          Array.isArray(saved.abilities) && saved.abilities.length === 3) {
        setSelectedAbilities(saved.abilities);
        void connect("resume", saved.token);
      }
    } catch { /* Storage may be disabled. Normal joins remain available. */ }
  }, []);

  useEffect(() => {
    if (!room) return;
    try {
      if (snapshot.phase === "in_progress" || snapshot.phase === "reconnecting") {
        sessionStorage.setItem(keyFor(room.roomId), JSON.stringify({
          token: room.reconnectionToken, abilities: selectedAbilities,
        }));
      } else if (snapshot.phase === "completed" || snapshot.phase === "interrupted") {
        sessionStorage.removeItem(keyFor(room.roomId));
      }
    } catch { /* In-memory SDK reconnection still works. */ }
  }, [room, snapshot.phase, selectedAbilities, offline]);

  async function connect(action: "create" | "join" | "resume", token?: string) {
    const normalizedName = displayName.trim();
    const targetId = resolveInviteRoomId(inviteId);
    if (action !== "resume" && !normalizedName) return setError("Digite seu nome para entrar na quadra.");
    if (action === "join" && !targetId) return setError("Informe o código do convite.");

    setBusy(true);
    setError("");
    setNotice("");
    try {
      const { Client } = await loadColyseus();
      const client = new Client(getServerEndpoint());
      const options = { protocolVersion: 1, displayName: normalizedName };
      const connectedRoom = token ? await client.reconnect(token) : action === "create"
        ? await client.create("match", { ...options, matchSettings: settings })
        : await client.joinById(targetId, options);
      if (action === "join" && isInviteFlow) connectedRoom.send("ready", { ready: true });
      connectedRoom.reconnection.minUptime = 0;
      connectedRoom.reconnection.maxEnqueuedMessages = 0;
      connectedRoom.onDrop(() => setOffline(true));
      connectedRoom.onReconnect(() => setOffline(false));
      privateStateFor(connectedRoom);
      setRoom(connectedRoom);
      const local = connectedRoom.state.players?.get?.(connectedRoom.sessionId);
      if (!token) setSelectedAbilities([local?.ability1 ?? "timeSlow", local?.ability2 ?? "curveShot", local?.ability3 ?? "recovery"]);
      setSnapshot(makeSnapshot(connectedRoom));
      connectedRoom.onStateChange((state) => {
        setSnapshot({
          phase: state.phase,
          setsPerMatch: state.setsPerMatch,
          gamesPerSet: state.gamesPerSet,
          ball: {
            active: state.ballActive,
            x: state.ballX,
            y: state.ballY,
            z: state.ballZ,
            vx: state.ballVx,
            vy: state.ballVy,
            vz: state.ballVz,
            curved: state.ballCurved, poisoned: state.ballPoisoned,
            event: state.ballEvent,
            serverTick: state.serverTick,
          },
          score: {
            points: [state.scoreP1, state.scoreP2],
            games: [state.gamesP1, state.gamesP2],
            sets: [state.setsP1, state.setsP2],
            phase: state.scorePhase,
            intervalRemainingMs: state.intervalRemainingMs,
            winner: state.scoreWinner,
            servingPlayer: state.servingPlayer,
            serveSide: state.serveSide,
          },
          players: Array.from(state.players?.values?.() ?? []).map((player) => ({
            id: player.id,
            displayName: player.displayName,
            ready: player.ready,
            timeSlowSlot: player.timeSlowSlot as 0 | 1 | 2,
            ability1: player.ability1, ability2: player.ability2, ability3: player.ability3,
            poisoned: player.poisoned,
            x: player.x,
            z: player.z,
            sprinting: player.sprinting,
            swingType: player.swingType,
            swingStartTick: player.swingStartTick,
            swingChargeRatio: player.swingChargeRatio,
          })),
        });
      });
      connectedRoom.onMessage("roomError", (payload) => {
        const code = typeof payload === "object" && payload !== null && "code" in payload
          ? String(payload.code)
          : "erro_desconhecido";
        setError(`O servidor recusou a ação: ${code}.`);
      });
      connectedRoom.onLeave.once((code, reason) => {
        try { sessionStorage.removeItem(keyFor(connectedRoom.roomId)); } catch {}
        setOffline(false);
        setRoom(null);
        if (!expectedDisconnect.current && code !== 1000) setError(reason || `A conexão foi encerrada (${code}).`);
        expectedDisconnect.current = false;
      });
      const nextUrl = new URL(window.location.href);
      if (action === "create") nextUrl.searchParams.set("roomId", connectedRoom.roomId);
      window.history.replaceState({}, "", nextUrl);
    } catch (connectionError) {
      if (token) {
        try { sessionStorage.removeItem(keyFor(inviteId)); } catch {}
        setError("Não foi possível recuperar a partida. Verifique a conexão ou peça outro convite.");
        return;
      }
      const message = connectionError instanceof Error ? connectionError.message : "";
      if (action === "join" && /room.*not found|expired/i.test(message)) {
        setError("Sala não encontrada ou encerrada. Peça um novo convite ao anfitrião.");
      } else if (action === "join" && /full|locked/i.test(message)) {
        setError("A sala está cheia ou a partida já começou. Peça um novo convite ao anfitrião.");
      } else {
        setError("Não foi possível conectar à sala. Confira sua conexão e tente novamente.");
      }
    } finally {
      setBusy(false);
    }
  }

  function updateSettings(next: MatchSettings) {
    setSettings(next);
    if (room) room.send("settings", next);
  }

  async function leaveRoom() {
    if (isLeavingMatch) return;
    const wasInMatch = snapshot.phase === "in_progress" || snapshot.phase === "reconnecting" || snapshot.phase === "interrupted" || snapshot.phase === "completed";
    if (wasInMatch) {
      setIsLeavingMatch(true);
      await new Promise<void>((resolve) => {
        window.setTimeout(resolve, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 180);
      });
    }
    if (room) {
      expectedDisconnect.current = true;
      await room.leave();
    }
    setIsLeavingMatch(false);
    setRoom(null);
    setSnapshot(EMPTY_SNAPSHOT);
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.delete("roomId");
    window.history.replaceState({}, "", nextUrl);
  }

  async function copyInvite() {
    try {
      await navigator.clipboard.writeText(inviteUrl);
      setNotice("Convite copiado. Envie o link para seu amigo.");
    } catch {
      setNotice("Copie o link exibido e envie para seu amigo.");
    }
  }

  // Colyseus may resolve create()/join() before the first state patch arrives.
  // Keep rendering the lobby until the initial players collection is available.
  const localPlayerId = room?.state?.players?.get(room.sessionId)?.id;
  const myPlayer = snapshot.players.find((player) => player.id === localPlayerId);
  const isHost = myPlayer?.id === "player1";
  const bothReady = snapshot.players.length === 2 && snapshot.players.every((player) => player.ready);

  if (room && myPlayer && (
    snapshot.phase === "in_progress" || snapshot.phase === "reconnecting" || snapshot.phase === "interrupted" || snapshot.phase === "completed"
  )) {
    return (
      <Suspense fallback={<main className="screen-loading" role="status">Preparando a quadra online…</main>}>
        <OnlineMatchScreen
          room={room}
          localPlayerId={myPlayer.id}
          phase={offline ? "reconnecting" : snapshot.phase}
          players={snapshot.players}
          abilities={selectedAbilities as [string, string, string]}
        ball={snapshot.ball}
        score={snapshot.score}
          isLeaving={isLeavingMatch}
          onLeave={() => void leaveRoom()}
        />
      </Suspense>
    );
  }

  return (
    <main className={isLeaving ? "lobby-page is-leaving" : "lobby-page"} tabIndex={-1}>
      <header className="lobby-header">
        <a className="brand-mark" href="#inicio" onClick={(event) => { event.preventDefault(); onExit(); }}>
          <span className="brand-ball" />
          <span>TENNIS DUEL</span>
        </a>
        <button className="lobby-back" onClick={room ? leaveRoom : onExit} type="button">Voltar</button>
      </header>

      <div className={isInviteFlow || lobbyMode === "join" ? "lobby-arena is-joining" : "lobby-arena"} aria-hidden="true">
        <img
          className="lobby-background"
          src={isInviteFlow || lobbyMode === "join"
? "/images/rebrand/room-join-background.jpg"
: "/images/rebrand/room-create-background.jpg"}
          alt=""
        />
      </div>

      <section className="lobby-content">
        <p className="home-kicker">{room ? "Sala de espera" : isInviteFlow || lobbyMode === "join" ? "Entrar em uma sala" : "Partida privada"}</p>
        <h1>{room ? "A sala está pronta." : isInviteFlow || lobbyMode === "join" ? "Entre no duelo." : "Chame alguém para a quadra."}</h1>
        <p className="lobby-intro">{room ? "Confira o formato, aguarde o outro jogador e confirme quando estiver pronto." : isInviteFlow ? "Digite seu nick para entrar na sala do convite." : lobbyMode === "join" ? "Cole o convite que recebeu ou digite o código da sala." : "Crie uma sala, ajuste o formato e compartilhe o convite com seu adversário."}</p>
        {!room ? (
          <div className="lobby-card lobby-connect-card">
            {!isInviteFlow && <div className="lobby-mode-switch" role="group" aria-label="Ação da sala">
              <button className={lobbyMode === "create" ? "is-selected" : ""} aria-pressed={lobbyMode === "create"} onClick={() => setLobbyMode("create")} type="button">Criar sala</button>
              <button className={lobbyMode === "join" ? "is-selected" : ""} aria-pressed={lobbyMode === "join"} onClick={() => setLobbyMode("join")} type="button">Entrar com convite</button>
            </div>}
            <label className="lobby-field"><span>Seu nick</span><input maxLength={24} autoComplete="nickname" onChange={(event) => setDisplayName(event.target.value)} placeholder="Como quer aparecer na partida?" value={displayName} /></label>
            {!isInviteFlow && lobbyMode === "join" && <label className="lobby-field"><span>Convite ou código da sala</span><input autoComplete="off" onChange={(event) => setInviteId(event.target.value)} placeholder="Cole o link ou digite o código" value={inviteId} /></label>}
            {!isInviteFlow && lobbyMode === "create" && <>
              <div className="lobby-form-grid">
                <label className="lobby-field"><span>Formato da partida</span><select onChange={(event) => setSettings((current) => ({ ...current, setsPerMatch: Number(event.target.value) as MatchSettings["setsPerMatch"] }))} value={settings.setsPerMatch}><option value={1}>Set único</option><option value={3}>Melhor de 3 sets</option><option value={5}>Melhor de 5 sets</option></select></label>
                <label className="lobby-field"><span>Games por set</span><select onChange={(event) => setSettings((current) => ({ ...current, gamesPerSet: Number(event.target.value) as MatchSettings["gamesPerSet"] }))} value={settings.gamesPerSet}><option value={1}>1 game</option><option value={3}>3 games</option><option value={6}>6 games</option></select></label>
              </div>
              <label className="toggle-control"><strong>Partida com poderes</strong><input type="checkbox" checked={settings.powersEnabled} onChange={event => setSettings({ ...settings, powersEnabled: event.target.checked })}/></label>
            </>}
            {isInviteFlow || lobbyMode === "join"
              ? <button className="primary-cta lobby-action" disabled={busy} onClick={() => void connect("join")} type="button">{busy ? "Entrando na partida." : "Entrar na sala"}</button>
              : <button className="primary-cta lobby-action" disabled={busy} onClick={() => void connect("create")} type="button">{busy ? "Conectando." : "Criar sala e gerar convite"}</button>}
            <p className="lobby-server-note">{lobbyMode === "join" || isInviteFlow ? "Ao entrar, você poderá confirmar sua prontidão na sala." : "Você poderá compartilhar o link e aguardar seu adversário na sala."}</p>
          </div>
        ) : (
          <div className="lobby-card lobby-room-card">
            {isHost && <div className="lobby-invite-row"><label className="lobby-field"><span>Link do convite</span><input readOnly value={inviteUrl} /></label><button className="lobby-copy-button" onClick={() => void copyInvite()} type="button">Copiar</button></div>}
            <div className="lobby-form-grid">
              <label className="lobby-field"><span>Formato da partida</span><select disabled={!isHost} onChange={(event) => updateSettings({ ...settings, setsPerMatch: Number(event.target.value) as MatchSettings["setsPerMatch"] })} value={snapshot.setsPerMatch || settings.setsPerMatch}><option value={1}>Set único</option><option value={3}>Melhor de 3 sets</option><option value={5}>Melhor de 5 sets</option></select></label>
              <label className="lobby-field"><span>Games por set</span><select disabled={!isHost} onChange={(event) => updateSettings({ ...settings, gamesPerSet: Number(event.target.value) as MatchSettings["gamesPerSet"] })} value={snapshot.gamesPerSet || settings.gamesPerSet}><option value={1}>1 game</option><option value={3}>3 games</option><option value={6}>6 games</option></select></label>
            </div>
            <label className="toggle-control"><strong>Partida com poderes</strong><input type="checkbox" disabled={!isHost} checked={room.state.powersEnabled ?? settings.powersEnabled} onChange={event => updateSettings({ ...settings, powersEnabled: event.target.checked })}/></label>
            <div className="lobby-players" aria-label="Jogadores na sala">{(["player1", "player2"] as const).map((id) => {
              const player = snapshot.players.find((entry) => entry.id === id);
              return <div className={"lobby-player " + (player?.ready ? "is-ready" : "")} key={id}><span className={"lobby-avatar " + id} aria-hidden="true">{player?.displayName.slice(0, 1).toUpperCase() ?? "?"}</span><div><strong>{player?.displayName ?? "Aguardando jogador."}</strong><small>{id === "player1" ? "Anfitrião" : "Adversário"}{player && room.state.powersEnabled ? ` · Poderes: ${[player.ability1, player.ability2, player.ability3].map(abilityLabel).join(", ")}` : ""}</small></div><span className="lobby-ready-state">{player ? player.ready ? "Pronto" : "Aguardando" : "Vaga livre"}</span></div>;
            })}</div>
            {room.state.powersEnabled && <section className="lobby-loadout" aria-label="Seleção de habilidades">
              <div><strong>Habilidades</strong><p>Equipe três poderes diferentes. As teclas 1, 2 e 3 ativam os espaços.</p></div>
              <PowerPicker equipped={selectedAbilities} disabled={Boolean(myPlayer?.ready)} onPick={(slot, power) => {
                const next = [...selectedAbilities] as [string, string, string];
                const previous = next.indexOf(power);
                if (previous >= 0) next[previous] = next[slot]!;
                next[slot] = power;
                setSelectedAbilities(next);
                room.send("selectLoadout", { abilities: next });
              }} />
            </section>}
            <div className="lobby-room-actions">{myPlayer && <button className="lobby-secondary-action" onClick={() => room.send("ready", { ready: !myPlayer.ready })} type="button">{myPlayer.ready ? "Cancelar prontidão" : "Estou pronto"}</button>}{isHost && <button className="primary-cta lobby-action" disabled={!bothReady || snapshot.phase === "in_progress" || snapshot.phase === "starting"} onClick={() => room.send("start", {})} type="button">{snapshot.phase === "starting" ? "Preparando quadra." : "Iniciar partida"}</button>}</div>
            <p className="lobby-phase-note" role="status">{snapshot.phase === "starting" ? "Preparando a física da partida." : snapshot.phase === "in_progress" ? "Partida iniciada." : bothReady ? "Os dois jogadores estão prontos." : isInviteFlow && myPlayer?.ready ? "Pronto. Aguardando o anfitrião iniciar." : "A partida começa quando os dois confirmarem."}</p>
          </div>
        )}
        {room && <output className="sr-only" data-testid="online-player-positions" aria-label="Posições dos jogadores na sala">
          {snapshot.players.map((player) => `${player.id}:${player.x.toFixed(2)},${player.z.toFixed(2)}`).join("|")}
        </output>}
        {error && <p className="lobby-feedback is-error" role="alert">{error}</p>}
        {notice && <p className="lobby-feedback" role="status">{notice}</p>}
      </section>
    </main>
  );
}
