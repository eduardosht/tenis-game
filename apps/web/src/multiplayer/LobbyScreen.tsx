import { RoomScene } from "./RoomScene";
import { GameErrorDialog, type GameError } from "../game/GameErrorDialog";
import { loadColyseus } from "./load-colyseus";
import { enterMenuMusic, unlockGameAudio } from "../game/game-audio";
import { privateStateFor } from "./private-state";
import { powerName as abilityLabel, type Power as AbilityId } from "../game/PowerHud";
import { LobbyAbilities } from "./LobbyAbilities";
import { LobbyCharacterPreview } from "./LobbyCharacterPreview";
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";

function ActionArrow() {
  return (
    <svg aria-hidden="true" className="action-arrow" width="21" height="21" viewBox="0 0 24 24">
      <path d="M4 12h16m-7-7 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

type AbilityLoadout = [AbilityId, AbilityId, AbilityId, AbilityId, AbilityId];
type LobbyError = GameError & { field?: "name" | "invite" };

function roomError(code: string): LobbyError {
  switch (code) {
    case "players_not_ready":
      return { title: "Falta confirmar", description: "Os dois jogadores precisam confirmar que estão prontos." };
    case "host_only":
      return { title: "Ação do anfitrião", description: "Só o anfitrião pode fazer essa alteração." };
    case "physics_initialization_failed":
      return { title: "Quadra indisponível", description: "Não foi possível preparar a quadra. Tente iniciar a partida novamente." };
    case "room_closed":
      return { title: "Sala encerrada", description: "Peça um novo convite ao anfitrião." };
    default:
      return { title: "Ação indisponível", description: "Não foi possível concluir essa ação na sala. Tente novamente." };
  }
}

type MatchSettings = { setsPerMatch: 1 | 3 | 5; gamesPerSet: 1 | 3 | 6 };
type Player = {
  id: "player1" | "player2";
  displayName: string;
  color: "blue" | "red";
  ready: boolean;
  ability1: string; ability2: string; ability3: string; ability4: string; ability5: string;
  x: number;
  z: number;
  jumpHeight: number;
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
      color: player.color as Player["color"],
      ready: player.ready,
      ability1: player.ability1, ability2: player.ability2, ability3: player.ability3,
      ability4: player.ability4, ability5: player.ability5,
      poisoned: player.poisoned,
      x: player.x,
      z: player.z,
      jumpHeight: player.jumpHeight,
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
  const [settings, setSettings] = useState<MatchSettings>({ setsPerMatch: 1, gamesPerSet: 3 });
  const [selectedAbilities, setSelectedAbilities] = useState<AbilityLoadout>(["timeSlow", "curveShot", "recovery", "flashDash", "poisonShot"]);
  const [room, setRoom] = useState<ColyseusRoom | null>(null);
  const [snapshot, setSnapshot] = useState(EMPTY_SNAPSHOT);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<LobbyError | null>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const inviteInput = useRef<HTMLInputElement>(null);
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
  const [restoring, setRestoring] = useState(Boolean(inviteId));
  const inLobby = !restoring && (snapshot.phase === "waiting" || snapshot.phase === "ready");
  useEffect(() => {
    if (inLobby) return enterMenuMusic();
  }, [inLobby]);
  const keyFor = (id: string) => "tennis-duel:resume:" + getServerEndpoint() + "/" + id;

  useEffect(() => {
    if (attemptedRestore.current || !inviteId) return;
    attemptedRestore.current = true;
    try {
      const saved = JSON.parse(sessionStorage.getItem(keyFor(inviteId)) ?? "null");
      if (typeof saved?.token === "string" && saved.token.startsWith(inviteId + ":") &&
          Array.isArray(saved.abilities) && saved.abilities.length === 5) {
        setSelectedAbilities(saved.abilities as AbilityLoadout);
        void connect("resume", saved.token).finally(() => setRestoring(false));
        return;
      }
    } catch { /* Storage may be disabled. Normal joins remain available. */ }
    setRestoring(false);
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
    if (action !== "resume" && !normalizedName) return setError({
      title: "Falta seu nick", description: "Digite seu nome para entrar na quadra.", field: "name",
    });
    if (action === "join" && !targetId) return setError({
      title: "Falta o convite", description: "Cole o link do convite ou digite o código da sala.", field: "invite",
    });

    setBusy(true);
    setError(null);
    setNotice("");
    try {
      const { Client } = await loadColyseus();
      const client = new Client(getServerEndpoint());
      const options = { protocolVersion: 2, displayName: normalizedName };
      const connectedRoom = token ? await client.reconnect(token) : action === "create"
        ? await client.create("match", { ...options, matchSettings: settings })
        : await client.joinById(targetId, options);
      connectedRoom.reconnection.minUptime = 0;
      connectedRoom.reconnection.maxEnqueuedMessages = 0;
      connectedRoom.onDrop(() => setOffline(true));
      connectedRoom.onReconnect(() => setOffline(false));
      privateStateFor(connectedRoom);
      setRoom(connectedRoom);
      const local = connectedRoom.state.players?.get?.(connectedRoom.sessionId);
      if (!token) setSelectedAbilities([
        local?.ability1 ?? "timeSlow", local?.ability2 ?? "curveShot", local?.ability3 ?? "recovery",
        local?.ability4 ?? "flashDash", local?.ability5 ?? "poisonShot",
      ] as AbilityLoadout);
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
            color: player.color as Player["color"],
            ready: player.ready,
            ability1: player.ability1, ability2: player.ability2, ability3: player.ability3,
            ability4: player.ability4, ability5: player.ability5,
            poisoned: player.poisoned,
            x: player.x,
            z: player.z,
            jumpHeight: player.jumpHeight,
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
        // In-match actions have their own HUD feedback. Never queue them for the next lobby.
        if (["waiting", "ready", "starting"].includes(connectedRoom.state.phase)) {
          setError(roomError(code));
        }
      });
      connectedRoom.onLeave.once((code) => {
        try { sessionStorage.removeItem(keyFor(connectedRoom.roomId)); } catch {}
        setOffline(false);
        setRoom(null);
        if (!expectedDisconnect.current && code !== 1000) {
          setError({ title: "Conexão perdida", description: "Confira sua conexão e entre na sala novamente." });
        }
        expectedDisconnect.current = false;
      });
      const nextUrl = new URL(window.location.href);
      if (action === "create") nextUrl.searchParams.set("roomId", connectedRoom.roomId);
      window.history.replaceState({}, "", nextUrl);
    } catch (connectionError) {
      if (token) {
        try { sessionStorage.removeItem(keyFor(inviteId)); } catch {}
        setError({ title: "Partida indisponível", description: "Não foi possível recuperar a partida. Confira sua conexão ou peça outro convite." });
        return;
      }
      const message = connectionError instanceof Error ? connectionError.message : "";
      if (action === "join" && /room.*not found|expired/i.test(message)) {
        setError({ title: "Sala indisponível", description: "Sala não encontrada ou encerrada. Peça um novo convite ao anfitrião." });
      } else if (action === "join" && /full|locked/i.test(message)) {
        setError({ title: "Sala indisponível", description: "A sala está cheia ou a partida já começou. Peça um novo convite ao anfitrião." });
      } else {
        setError({ title: "Falha na conexão", description: "Não foi possível conectar à sala. Confira sua conexão e tente novamente." });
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
      setError({ title: "Convite não copiado", description: "Copie o link da sala manualmente e envie para seu amigo." });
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
          abilities={selectedAbilities}
        ball={snapshot.ball}
        score={snapshot.score}
          isLeaving={isLeavingMatch}
          onLeave={() => void leaveRoom()}
        />
      </Suspense>
    );
  }

  const joining = isInviteFlow || lobbyMode === "join";
  return (
    <main className={isLeaving ? "lobby-page is-leaving" : "lobby-page"} tabIndex={-1}>
      <header className="lobby-header">
        <a className="brand-mark" data-ui-sound="back" href="#inicio" onClick={(event) => { event.preventDefault(); onExit(); }}>
          <span className="brand-ball" />
          <span>TENNIS DUEL</span>
        </a>
        <button className="lobby-back" data-ui-sound="back" onClick={room ? leaveRoom : onExit} type="button"><ActionArrow />Voltar</button>
      </header>

      <RoomScene key={joining ? "join" : "create"} joining={joining} paused={busy || !!error || isLeaving || !!room} />

      <section className="lobby-content">
        <p className="home-kicker">{room ? "Sala de espera" : joining ? "Entrar em uma sala" : "Partida privada"}</p>
        <h1 key={joining ? "join" : "create"}>{room ? "A sala está pronta." : joining ? "Entre no duelo." : "Chame alguém para a quadra."}</h1>
        <p className="lobby-intro">{room ? "Confira o formato, aguarde o outro jogador e confirme quando estiver pronto." : isInviteFlow ? "Digite seu nick para entrar na sala do convite." : lobbyMode === "join" ? "Cole o convite que recebeu ou digite o código da sala." : "Crie uma sala, ajuste o formato e compartilhe o convite com seu adversário."}</p>
        {!room ? (
          <div className="lobby-card lobby-connect-card">
            {!isInviteFlow && <div className="lobby-mode-switch" role="group" aria-label="Ação da sala">
              <button className={lobbyMode === "create" ? "is-selected" : ""} aria-pressed={lobbyMode === "create"} onClick={() => setLobbyMode("create")} type="button">Criar sala</button>
              <button className={lobbyMode === "join" ? "is-selected" : ""} aria-pressed={lobbyMode === "join"} onClick={() => setLobbyMode("join")} type="button">Entrar com convite</button>
            </div>}
            <label className="lobby-field"><span>Seu nick</span><input ref={nameInput} maxLength={24} autoComplete="nickname" onChange={(event) => setDisplayName(event.target.value)} placeholder="Como quer aparecer na partida?" value={displayName} /></label>
            {!isInviteFlow && lobbyMode === "join" && <label className="lobby-field"><span>Convite ou código da sala</span><input ref={inviteInput} autoComplete="off" onChange={(event) => setInviteId(event.target.value)} placeholder="Cole o link ou digite o código" value={inviteId} /></label>}
            {!isInviteFlow && lobbyMode === "create" && <>
              <div className="lobby-form-grid">
                <label className="lobby-field"><span>Formato da partida</span><select onChange={(event) => setSettings((current) => ({ ...current, setsPerMatch: Number(event.target.value) as MatchSettings["setsPerMatch"] }))} value={settings.setsPerMatch}><option value={1}>Set único</option><option value={3}>Melhor de 3 sets</option><option value={5}>Melhor de 5 sets</option></select></label>
                <label className="lobby-field"><span>Games por set</span><select onChange={(event) => setSettings((current) => ({ ...current, gamesPerSet: Number(event.target.value) as MatchSettings["gamesPerSet"] }))} value={settings.gamesPerSet}><option value={1}>1 game</option><option value={3}>3 games</option><option value={6}>6 games</option></select></label>
              </div>
            </>}
            <button className="primary-cta lobby-action" disabled={busy}
              onClick={() => void connect(joining ? "join" : "create")} type="button">
              {joining
                ? busy ? "Entrando na partida." : "Entrar na sala"
                : busy ? "Conectando." : "Criar sala e gerar convite"}
              {!busy && <ActionArrow />}
            </button>
            <p className="lobby-server-note">{joining ? "Ao entrar, você poderá confirmar sua prontidão na sala." : "Você poderá compartilhar o link e aguardar seu adversário na sala."}</p>
          </div>
        ) : (
          <div className="lobby-card lobby-room-card">
            {isHost && <div className="lobby-invite-row"><label className="lobby-field"><span>Link do convite</span><input readOnly value={inviteUrl} /></label><button className="lobby-copy-button" onClick={() => void copyInvite()} type="button">Copiar</button></div>}
            <div className="lobby-form-grid">
              <label className="lobby-field"><span>Formato da partida</span><select disabled={!isHost} onChange={(event) => updateSettings({ ...settings, setsPerMatch: Number(event.target.value) as MatchSettings["setsPerMatch"] })} value={snapshot.setsPerMatch || settings.setsPerMatch}><option value={1}>Set único</option><option value={3}>Melhor de 3 sets</option><option value={5}>Melhor de 5 sets</option></select></label>
              <label className="lobby-field"><span>Games por set</span><select disabled={!isHost} onChange={(event) => updateSettings({ ...settings, gamesPerSet: Number(event.target.value) as MatchSettings["gamesPerSet"] })} value={snapshot.gamesPerSet || settings.gamesPerSet}><option value={1}>1 game</option><option value={3}>3 games</option><option value={6}>6 games</option></select></label>
            </div>
            <div className="lobby-players" aria-label="Jogadores na sala">{(["player1", "player2"] as const).map((id) => {
              const player = snapshot.players.find((entry) => entry.id === id);
              const avatarColor = player?.color === "red" ? "#FF644F" : "#0866DF";
              return <div className={"lobby-player " + (player?.ready ? "is-ready" : "")} key={id}><span className="lobby-avatar" style={{ backgroundColor: avatarColor, boxShadow: player?.color === "red" ? "0 0 16px rgba(255,100,79,.34)" : "0 0 16px rgba(8,102,223,.34)" }} aria-hidden="true">{player?.displayName.slice(0, 1).toUpperCase() ?? "?"}</span><div><strong>{player?.displayName ?? "Aguardando jogador."}</strong><small>{id === "player1" ? "Anfitrião" : "Adversário"}{player ? ` · Cor: ${player.color === "red" ? "Vermelho" : "Azul"}` : ""}{player ? ` · Poderes: ${[player.ability1, player.ability2, player.ability3, player.ability4, player.ability5].map(abilityLabel).join(", ")}` : ""}</small></div><span className="lobby-ready-state">{player ? player.ready ? "Pronto" : "Aguardando" : "Vaga livre"}</span></div>;
            })}</div>
            {myPlayer && <section className="lobby-color-picker" aria-label="Escolha a cor do personagem">
              <LobbyCharacterPreview color={myPlayer.color} />
              <div className="lobby-color-options" role="group" aria-label="Cores disponíveis">
                {(["blue", "red"] as const).map((color) => <button
                  key={color}
                  aria-label={`Cor do personagem: ${color === "blue" ? "Azul" : "Vermelho"}`}
                  title={color === "blue" ? "Azul" : "Vermelho"}
                  aria-pressed={myPlayer.color === color}
                  className={myPlayer.color === color ? "is-selected" : ""}
                  onClick={() => room.send("selectColor", { color })}
                  type="button"
                ><span className={`lobby-color-swatch is-${color}`} aria-hidden="true" /></button>)}
              </div>
            </section>}
            <LobbyAbilities
              equipped={selectedAbilities}
              canReorder={!!myPlayer && !myPlayer.ready}
              onSwap={(from, to) => {
                const next: AbilityLoadout = [...selectedAbilities];
                [next[from], next[to]] = [next[to]!, next[from]!];
                setSelectedAbilities(next);
                room.send("selectLoadout", { abilities: next });
              }}
            />
            <div className="lobby-room-actions">
              {myPlayer && (isHost || !myPlayer.ready) && (
                <button className="lobby-secondary-action" type="button" onClick={() => {
                  if (!myPlayer.ready) unlockGameAudio();
                  room.send("ready", { ready: !myPlayer.ready });
                }}>{isHost && myPlayer.ready ? "Cancelar prontidão" : "Estou pronto"}</button>
              )}
              {isHost && <button className="primary-cta lobby-action" disabled={!bothReady || snapshot.phase === "in_progress" || snapshot.phase === "starting"} onClick={() => room.send("start", {})} type="button">{snapshot.phase === "starting" ? "Preparando quadra." : "Iniciar partida"}</button>}
            </div>
            {(snapshot.phase === "starting" || snapshot.phase === "in_progress" || bothReady || (!isHost && myPlayer?.ready)) && <p className="lobby-phase-note" role="status">{snapshot.phase === "starting" ? "Preparando a física da partida." : snapshot.phase === "in_progress" ? "Partida iniciada." : bothReady ? "Os dois jogadores estão prontos." : "Pronto. Aguardando o anfitrião iniciar."}</p>}
          </div>
        )}
        {room && <output className="sr-only" data-testid="online-player-positions" aria-label="Posições dos jogadores na sala">
          {snapshot.players.map((player) => `${player.id}:${player.x.toFixed(2)},${player.z.toFixed(2)}`).join("|")}
        </output>}
        {room && <output className="sr-only" data-testid="online-player-colors" aria-label="Cores dos jogadores">
          {snapshot.players.map((player) => `${player.id}:${player.color}`).join("|")}
        </output>}
        {notice && <p className="lobby-feedback" role="status">{notice}</p>}
      </section>
      {error && (
        <GameErrorDialog title={error.title} description={error.description} onDismiss={() => {
          setError(null);
          if (error.field === "name") nameInput.current?.focus();
          if (error.field === "invite") inviteInput.current?.focus();
        }} />
      )}
    </main>
  );
}
