import { lazy, Suspense, useMemo, useState } from "react";

type MatchSettings = { setsPerMatch: 1 | 3 | 5; gamesPerSet: 1 | 3 | 6 };
type Player = {
  id: "player1" | "player2";
  displayName: string;
  ready: boolean;
  x: number;
  z: number;
  sprinting: boolean;
  swingType: "" | "regular" | "smash";
  swingStartTick: number;
  swingChargeRatio: number;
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
  ball: { active: false, x: 0, y: -10, z: 0, vx: 0, vy: 0, vz: 0, event: "waiting", serverTick: 0 },
  score: { points: ["0", "0"], games: [0, 0], sets: [0, 0], phase: "playing", intervalRemainingMs: 0, winner: "", servingPlayer: "player1", serveSide: "deuce" },
};

function getServerEndpoint(): string {
  const configuredEndpoint = import.meta.env.VITE_GAME_SERVER_URL?.trim();
  if (configuredEndpoint) return configuredEndpoint;
  const protocol = window.location.protocol === "https:" ? "https:" : "http:";
  return `${protocol}//${window.location.hostname}:2567`;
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
      x: player.x,
      z: player.z,
      sprinting: player.sprinting,
      swingType: player.swingType,
      swingStartTick: player.swingStartTick,
      swingChargeRatio: player.swingChargeRatio,
    })),
  };
}

export function LobbyScreen({ onExit }: { onExit: () => void }) {
  const [displayName, setDisplayName] = useState("");
  const [inviteId, setInviteId] = useState(() => new URLSearchParams(window.location.search).get("roomId") ?? "");
  const [settings, setSettings] = useState<MatchSettings>({ setsPerMatch: 1, gamesPerSet: 3 });
  const [room, setRoom] = useState<ColyseusRoom | null>(null);
  const [snapshot, setSnapshot] = useState(EMPTY_SNAPSHOT);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const inviteUrl = useMemo(() => {
    if (!room) return "";
    const url = new URL(window.location.href);
    url.searchParams.set("roomId", room.roomId);
    return url.toString();
  }, [room]);

  async function connect(action: "create" | "join") {
    const normalizedName = displayName.trim();
    const targetId = inviteId.trim();
    if (!normalizedName) return setError("Digite seu nome para entrar na quadra.");
    if (action === "join" && !targetId) return setError("Informe o código do convite.");
    if (!window.Colyseus) return setError("O módulo de conexão não carregou. Atualize a página e tente novamente.");

    setBusy(true);
    setError("");
    setNotice("");
    try {
      const client = new window.Colyseus.Client(getServerEndpoint());
      const options = { protocolVersion: 1, displayName: normalizedName };
      const connectedRoom = action === "create"
        ? await client.create("match", { ...options, matchSettings: settings })
        : await client.joinById(targetId, options);
      setRoom(connectedRoom);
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
        setRoom(null);
        if (code !== 1000) setError(reason || `A conexão foi encerrada (${code}).`);
      });
      const nextUrl = new URL(window.location.href);
      if (action === "create") nextUrl.searchParams.set("roomId", connectedRoom.roomId);
      window.history.replaceState({}, "", nextUrl);
    } catch (connectionError) {
      setError(connectionError instanceof Error ? connectionError.message : "Não foi possível conectar à sala.");
    } finally {
      setBusy(false);
    }
  }

  function updateSettings(next: MatchSettings) {
    setSettings(next);
    if (room) room.send("settings", next);
  }

  async function leaveRoom() {
    if (room) await room.leave();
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
    snapshot.phase === "in_progress" || snapshot.phase === "interrupted" || snapshot.phase === "completed"
  )) {
    return (
      <Suspense fallback={<main className="screen-loading" role="status">Preparando a quadra online…</main>}>
        <OnlineMatchScreen
          room={room}
          localPlayerId={myPlayer.id}
          phase={snapshot.phase}
          players={snapshot.players}
        ball={snapshot.ball}
        score={snapshot.score}
          onLeave={() => void leaveRoom()}
        />
      </Suspense>
    );
  }

  return (
    <main className="lobby-page">
      <header className="lobby-header">
        <a className="brand-mark" href="#inicio" onClick={(event) => { event.preventDefault(); onExit(); }}>
          <span className="brand-ball" />
          <span>TENNIS DUEL</span>
        </a>
        <button className="lobby-back" onClick={room ? leaveRoom : onExit} type="button">Voltar</button>
      </header>

      <section className="lobby-content">
        <p className="home-kicker">Partida privada</p>
        <h1>{room ? "A sala está pronta." : "Chame alguém para a quadra."}</h1>
        <p className="lobby-intro">
          {room ? "Compartilhe o convite, escolha o formato e confirmem a prontidão." : "Crie um convite ou entre na sala que seu amigo compartilhou."}
        </p>

        {!room ? (
          <div className="lobby-card lobby-connect-card">
            <label className="lobby-field">
              <span>Seu nome</span>
              <input maxLength={24} onChange={(event) => setDisplayName(event.target.value)} placeholder="Como você quer aparecer?" value={displayName} />
            </label>
            <div className="lobby-form-grid">
              <label className="lobby-field">
                <span>Formato da partida</span>
                <select onChange={(event) => setSettings((current) => ({ ...current, setsPerMatch: Number(event.target.value) as MatchSettings["setsPerMatch"] }))} value={settings.setsPerMatch}>
                  <option value={1}>Set único</option><option value={3}>Melhor de 3 sets</option><option value={5}>Melhor de 5 sets</option>
                </select>
              </label>
              <label className="lobby-field">
                <span>Games por set</span>
                <select onChange={(event) => setSettings((current) => ({ ...current, gamesPerSet: Number(event.target.value) as MatchSettings["gamesPerSet"] }))} value={settings.gamesPerSet}>
                  <option value={1}>1 game</option><option value={3}>3 games</option><option value={6}>6 games</option>
                </select>
              </label>
            </div>
            <button className="primary-cta lobby-action" disabled={busy} onClick={() => void connect("create")} type="button">
              {busy ? "Conectando…" : "Criar sala e gerar convite"}
            </button>
            <div className="lobby-divider"><span>ou entre por convite</span></div>
            <label className="lobby-field">
              <span>Código ou link da sala</span>
              <input onChange={(event) => {
                const value = event.target.value.trim();
                try { setInviteId(new URL(value).searchParams.get("roomId") ?? value); }
                catch { setInviteId(value); }
              }} placeholder="Cole o link ou código da sala" value={inviteId} />
            </label>
            <button className="lobby-secondary-action" disabled={busy} onClick={() => void connect("join")} type="button">
              {busy ? "Conectando…" : "Entrar na sala"}
            </button>
            <p className="lobby-server-note">Servidor local: {getServerEndpoint()}</p>
          </div>
        ) : (
          <div className="lobby-card lobby-room-card">
            {isHost && (
              <div className="lobby-invite-row">
                <label className="lobby-field">
                  <span>Link do convite</span>
                  <input readOnly value={inviteUrl} />
                </label>
                <button className="lobby-copy-button" onClick={() => void copyInvite()} type="button">Copiar</button>
              </div>
            )}
            <div className="lobby-form-grid">
              <label className="lobby-field">
                <span>Formato da partida {isHost ? "" : "(definido pelo anfitrião)"}</span>
                <select disabled={!isHost} onChange={(event) => updateSettings({ ...settings, setsPerMatch: Number(event.target.value) as MatchSettings["setsPerMatch"] })} value={snapshot.setsPerMatch || settings.setsPerMatch}>
                  <option value={1}>Set único</option><option value={3}>Melhor de 3 sets</option><option value={5}>Melhor de 5 sets</option>
                </select>
              </label>
              <label className="lobby-field">
                <span>Games por set {isHost ? "" : "(definido pelo anfitrião)"}</span>
                <select disabled={!isHost} onChange={(event) => updateSettings({ ...settings, gamesPerSet: Number(event.target.value) as MatchSettings["gamesPerSet"] })} value={snapshot.gamesPerSet || settings.gamesPerSet}>
                  <option value={1}>1 game</option><option value={3}>3 games</option><option value={6}>6 games</option>
                </select>
              </label>
            </div>
            <div className="lobby-players" aria-label="Jogadores na sala">
              {(["player1", "player2"] as const).map((id) => {
                const player = snapshot.players.find((entry) => entry.id === id);
                return (
                  <div className={`lobby-player ${player?.ready ? "is-ready" : ""}`} key={id}>
                    <span className={`lobby-avatar ${id}`} aria-hidden="true">{player?.displayName.slice(0, 1).toUpperCase() ?? "?"}</span>
                    <div><strong>{player?.displayName ?? "Aguardando jogador…"}</strong><small>{id === "player1" ? "Anfitrião" : "Adversário"}</small></div>
                    <span className="lobby-ready-state">{player ? (player.ready ? "Pronto" : "Aguardando") : "Vaga livre"}</span>
                  </div>
                );
              })}
            </div>
            <div className="lobby-room-actions">
              <button className="lobby-secondary-action" disabled={!myPlayer} onClick={() => room.send("ready", { ready: !myPlayer?.ready })} type="button">
                {myPlayer?.ready ? "Cancelar prontidão" : "Estou pronto"}
              </button>
              {isHost && <button className="primary-cta lobby-action" disabled={!bothReady || snapshot.phase === "in_progress" || snapshot.phase === "starting"} onClick={() => room.send("start", {})} type="button">{snapshot.phase === "starting" ? "Preparando quadra…" : "Iniciar partida"}</button>}
            </div>
            <p className="lobby-phase-note" role="status">{snapshot.phase === "starting" ? "Preparando a física da partida…" : snapshot.phase === "in_progress" ? "Partida iniciada." : bothReady ? "Os dois jogadores estão prontos." : "A partida começa quando os dois confirmarem."}</p>
          </div>
        )}
        {error && <p className="lobby-feedback is-error" role="alert">{error}</p>}
        {notice && <p className="lobby-feedback" role="status">{notice}</p>}
      </section>
    </main>
  );
}
