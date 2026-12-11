import { lazy, Suspense, useState } from "react";
import { useTrainingStore } from "./game/training-store";
import "./App.css";

const TrainingScene = lazy(() => import("./game/TrainingScene").then((module) => ({ default: module.TrainingScene })));
const LobbyScreen = lazy(() => import("./multiplayer/LobbyScreen").then((module) => ({ default: module.LobbyScreen })));

export function App() {
  const [screen, setScreen] = useState<"home" | "training" | "multiplayer">("home");
  const resetTraining = useTrainingStore((state) => state.reset);

  if (screen === "training") {
    return (
      <Suspense fallback={<main className="screen-loading" role="status">Preparando o treino…</main>}>
        <TrainingScene
          onExit={() => {
            resetTraining();
            setScreen("home");
          }}
        />
      </Suspense>
    );
  }

  if (screen === "multiplayer") {
    return (
      <Suspense fallback={<main className="screen-loading" role="status">Conectando à sala…</main>}>
        <LobbyScreen onExit={() => setScreen("home")} />
      </Suspense>
    );
  }

  return (
    <main className="home-page">
      <div className="home-topbar">
        <a className="brand-mark" href="#inicio" aria-label="Tennis Duel, início">
          <span className="brand-ball" />
          <span>TENNIS DUEL</span>
        </a>
        <span className="build-status"><i /> Versão de validação</span>
      </div>

      <section className="home-hero" id="inicio">
        <div className="hero-copy">
          <p className="home-kicker">Entre na quadra</p>
          <h1>Seu próximo ponto começa <em>aqui.</em></h1>
          <p className="hero-description">
            Treine os golpes, encontre seu tempo e sinta a bola. Esta versão abre
            uma sessão local para você testar a jogabilidade.
          </p>
          <button
            className="primary-cta"
            onClick={() => setScreen("training")}
            type="button"
          >
            Entrar no treino <span aria-hidden="true">↗</span>
          </button>
          <button className="secondary-cta" onClick={() => setScreen("multiplayer")} type="button">
            Jogar com um amigo
          </button>          <p className="local-note"><span /> Jogo local · sem cadastro ou conexão
          </p>
        </div>

        <div className="court-art" aria-hidden="true">
          <div className="court-art-sun" />
          <div className="court-art-stands"><span /><span /><span /><span /><span /></div>
          <div className="court-art-court">
            <i className="court-art-baseline court-art-baseline-top" />
            <i className="court-art-baseline court-art-baseline-bottom" />
            <i className="court-art-singles court-art-singles-left" />
            <i className="court-art-singles court-art-singles-right" />
            <i className="court-art-service court-art-service-top" />
            <i className="court-art-service court-art-service-bottom" />
            <i className="court-art-center court-art-center-top" />
            <i className="court-art-center court-art-center-bottom" />
            <i className="court-art-net" />
            <span className="court-art-player"><b /><b /><b /></span>
            <span className="court-art-ball" />
          </div>
          <p>Quadra de saibro · treino individual</p>
        </div>
      </section>

      <section className="home-details" aria-label="Como testar">
        <article>
          <span className="detail-icon detail-icon-move">W</span>
          <div><h2>Movimente-se</h2><p>WASD para correr pela sua metade da quadra.</p></div>
        </article>
        <article>
          <span className="detail-icon detail-icon-hit">↗</span>
          <div><h2>Encontre o tempo</h2><p>Segure e solte o clique esquerdo para rebater.</p></div>
        </article>
        <article>
          <span className="detail-icon detail-icon-aim">◎</span>
          <div><h2>Escolha a direção</h2><p>Mova o mouse para mirar no lado adversário.</p></div>
        </article>
      </section>

      <footer className="home-footer">
        <span>Os valores de velocidade, movimento e timing são provisórios.</span>
        <span>Tennis Duel <b>©</b> 2026</span>
      </footer>
    </main>
  );
}
