# Tennis Duel v1.0

Jogo web arcade 3D privado entre dois amigos. A funda��o t�cnica da fase 1 est� iniciada; gameplay e demais fases ainda n�o foram implementados.

## Navega��o
- [Matriz de requisitos](docs/00-governance/requirements-matrix.md)
- [Pend�ncias](docs/00-governance/open-questions.md)
- [Arquitetura](docs/05-architecture/system-architecture.md)
- [Protocolo](docs/06-multiplayer/game-protocol.md)
- [Backlog](docs/08-planning/backlog.md)
- [Roadmap](docs/08-planning/roadmap.md)
- [Instru��es para agentes](AGENTS.md)

APPROVED: decis�es da entrevista; RECOMMENDED: propostas; TBD: pend�ncias. O c�digo inicial da fase 1 est� em implementa��o; n�o h� gameplay nem benchmarks nesta etapa.

## Desenvolvimento local

Requisitos locais: Node.js 24 e pnpm 10.32.1, declarados para esta funda��o t�cnica. O arquivo `pnpm-lock.yaml` ainda precisa ser gerado com `pnpm install` quando o registro npm estiver acess�vel.

```sh
pnpm install
pnpm dev
pnpm test
pnpm typecheck
pnpm build
```

O servidor web de desenvolvimento usa a porta 5173. O servidor Colyseus usa a porta 2567 e exp�e `GET /health`. Para executar os dois servi�os em cont�ineres Docker, use `docker compose up --build`.

O contrato em `packages/game-protocol` espelha o formato RECOMMENDED do protocolo multiplayer. A valida��o atual verifica somente a estrutura documentada e valores num�ricos finitos; vers�o da mensagem e limites de sequ�ncia/tick continuam pendentes. O servidor n�o registra salas nem aceita gameplay nesta fase.

## Estrutura t�cnica inicial

- `apps/web`: aplica��o React com Vite, atualmente uma tela tempor�ria de inicializa��o.
- `apps/game-server`: processo Node.js/TypeScript com transporte Colyseus e endpoint de sa�de, sem salas.
- `packages/game-protocol`: tipos iniciais de mensagens e estado compartilhado.
- `Dockerfile` e `compose.yaml`: imagem do servidor e execu��o local dos servi�os.

## �ndice completo
- [docs/00-governance/decision-log.md](docs/00-governance/decision-log.md)
- [docs/00-governance/glossary.md](docs/00-governance/glossary.md)
- [docs/00-governance/open-questions.md](docs/00-governance/open-questions.md)
- [docs/00-governance/requirements-matrix.md](docs/00-governance/requirements-matrix.md)
- [docs/01-product/product-vision.md](docs/01-product/product-vision.md)
- [docs/02-game-design/abilities.md](docs/02-game-design/abilities.md)
- [docs/02-game-design/ball-physics.md](docs/02-game-design/ball-physics.md)
- [docs/02-game-design/characters.md](docs/02-game-design/characters.md)
- [docs/02-game-design/match-rules.md](docs/02-game-design/match-rules.md)
- [docs/02-game-design/movement-and-controls.md](docs/02-game-design/movement-and-controls.md)
- [docs/02-game-design/resource-system.md](docs/02-game-design/resource-system.md)
- [docs/02-game-design/shot-system.md](docs/02-game-design/shot-system.md)
- [docs/02-game-design/time-slow.md](docs/02-game-design/time-slow.md)
- [docs/02-game-design/training-mode.md](docs/02-game-design/training-mode.md)
- [docs/03-art-direction/visual-identity.md](docs/03-art-direction/visual-identity.md)
- [docs/04-user-experience/screens.md](docs/04-user-experience/screens.md)
- [docs/05-architecture/ability-system.md](docs/05-architecture/ability-system.md)
- [docs/05-architecture/system-architecture.md](docs/05-architecture/system-architecture.md)
- [docs/05-architecture/technology-stack.md](docs/05-architecture/technology-stack.md)
- [docs/05-architecture/time-system.md](docs/05-architecture/time-system.md)
- [docs/06-multiplayer/game-protocol.md](docs/06-multiplayer/game-protocol.md)
- [docs/06-multiplayer/reconnection.md](docs/06-multiplayer/reconnection.md)
- [docs/06-multiplayer/room-lifecycle.md](docs/06-multiplayer/room-lifecycle.md)
- [docs/06-multiplayer/session-management.md](docs/06-multiplayer/session-management.md)
- [docs/07-infrastructure/deployment.md](docs/07-infrastructure/deployment.md)
- [docs/07-infrastructure/operations.md](docs/07-infrastructure/operations.md)
- [docs/07-infrastructure/testing-strategy.md](docs/07-infrastructure/testing-strategy.md)
- [docs/08-planning/backlog.md](docs/08-planning/backlog.md)
- [docs/08-planning/project-governance.md](docs/08-planning/project-governance.md)
- [docs/08-planning/risks.md](docs/08-planning/risks.md)
- [docs/08-planning/roadmap.md](docs/08-planning/roadmap.md)

