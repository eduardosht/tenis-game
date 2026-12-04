# Tennis Duel v1.0

Jogo web arcade 3D privado entre dois amigos. A fundação técnica da fase 1 está iniciada; gameplay e demais fases ainda não foram implementados.

## Navegação
- [Matriz de requisitos](docs/00-governance/requirements-matrix.md)
- [Pendências](docs/00-governance/open-questions.md)
- [Arquitetura](docs/05-architecture/system-architecture.md)
- [Protocolo](docs/06-multiplayer/game-protocol.md)
- [Backlog](docs/08-planning/backlog.md)
- [Roadmap](docs/08-planning/roadmap.md)
- [Instruções para agentes](AGENTS.md)

APPROVED: decisões da entrevista; RECOMMENDED: propostas; TBD: pendências. O código inicial da fase 1 está em implementação; não há gameplay nem benchmarks nesta etapa.

## Desenvolvimento local

Requisitos locais: Node.js 24 e pnpm 10.32.1, declarados para esta fundação técnica. O arquivo `pnpm-lock.yaml` ainda precisa ser gerado com `pnpm install` quando o registro npm estiver acessível.

```sh
pnpm install
pnpm dev
pnpm test
pnpm typecheck
pnpm build
```

O servidor web de desenvolvimento usa a porta 5173. O servidor Colyseus usa a porta 2567 e expõe `GET /health`. Para executar os dois serviços em contêineres Docker, use `docker compose up --build`.

O contrato em `packages/game-protocol` espelha o formato RECOMMENDED do protocolo multiplayer. A validação atual verifica somente a estrutura documentada e valores numéricos finitos; versão da mensagem e limites de sequência/tick continuam pendentes. O servidor não registra salas nem aceita gameplay nesta fase.

## Estrutura técnica inicial

- `apps/web`: aplicação React com Vite, atualmente uma tela temporária de inicialização.
- `apps/game-server`: processo Node.js/TypeScript com transporte Colyseus e endpoint de saúde, sem salas.
- `packages/game-protocol`: tipos iniciais de mensagens e estado compartilhado.
- `Dockerfile` e `compose.yaml`: imagem do servidor e execução local dos serviços.

## Índice completo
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
