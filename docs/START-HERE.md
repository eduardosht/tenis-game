# Tennis Duel — Guia de referência

Ponto de entrada para preparar o projeto em outra máquina e consultar a versão atual. O jogo e o rebrand estão concluídos para esta versão. Uma nova etapa de desenvolvimento começa quando as melhorias futuras forem planejadas.

## Ordem de leitura

1. [README](../README.md) para instalar e executar.
2. [Visão do produto](01-product/product-vision.md), [matriz de requisitos](00-governance/requirements-matrix.md), [decisões](00-governance/decision-log.md) e [questões em aberto](00-governance/open-questions.md).
3. [Arquitetura](05-architecture/system-architecture.md), [stack](05-architecture/technology-stack.md) e [protocolo](06-multiplayer/game-protocol.md).
4. [Backlog](08-planning/backlog.md), [roadmap](08-planning/roadmap.md) e [playtest manual](08-planning/manual-playtest.md).
5. Para trabalho visual, [Art Bible](03-art-direction/art-bible.md) e [quadro de referências](03-art-direction/ui-reference-board.md).

## Estado atual

- O código atual usa React/TypeScript/Vite, React Three Fiber, Rapier e Colyseus. A arquitetura aprovada mantém o servidor autoritativo e as sessões em memória.
- O treino local, as partidas privadas, o lobby, as animações, os cinco poderes e o áudio fazem parte da versão atual.
- O rebrand está concluído para esta versão.
- A primeira versão publicada está na VPS HostGator. Ela não contém o código mais recente em `main`. A revisão publicada não foi identificada nos registros disponíveis.
- Consulte o [estado da versão atual](00-governance/current-release.md) para o registro consolidado. Itens abertos em roteiros e no backlog são possibilidades de melhoria futura.

## Preparar outro desktop

1. Obtenha a versão mais recente do repositório remoto.
2. Instale Node.js 24 e pnpm 10.32.1.
3. Execute `pnpm install` e `pnpm dev`.
4. Rode `pnpm typecheck`, `pnpm test` e `pnpm build`. Para E2E, instale o Chromium do Playwright. Registre resultados reais.
5. Para uma nova mudança, consulte as decisões aprovadas e planeje o escopo futuro antes de reabrir o backlog.

## Mapa da documentação

- `00-governance`: requisitos, decisões e dúvidas vigentes.
- `01-product`, `02-game-design`: visão e comportamento.
- `03-art-direction`: referências visuais vigentes.
- `05-architecture`, `06-multiplayer`: arquitetura e contratos.
- `07-infrastructure`: operação e deploy.
- `08-planning`: backlog, roadmap, validação e riscos.
- [Índice](README.md).
