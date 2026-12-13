# Tennis Duel — Guia de retomada

Ponto de entrada para continuar o desenvolvimento em outra máquina. O backlog indica o que fazer. Requisitos, decisões e documentos de domínio definem o comportamento. O histórico do rebrand fica resumido, sem repetir tarefas concluídas.

## Ordem de leitura

1. [README](../README.md) para instalar e executar.
2. [Visão do produto](01-product/product-vision.md), [matriz de requisitos](00-governance/requirements-matrix.md), [decisões](00-governance/decision-log.md) e [questões em aberto](00-governance/open-questions.md).
3. [Arquitetura](05-architecture/system-architecture.md), [stack](05-architecture/technology-stack.md) e [protocolo](06-multiplayer/game-protocol.md).
4. [Backlog](08-planning/backlog.md), [roadmap](08-planning/roadmap.md) e [playtest manual](08-planning/manual-playtest.md).
5. Para trabalho visual, [Art Bible](03-art-direction/art-bible.md) e [quadro de referências](03-art-direction/ui-reference-board.md).

## Estado atual

- Jogo web 3D desktop com React/TypeScript/Vite, React Three Fiber, Rapier e Colyseus.
- Treino local jogável com saque, rebatida, treino contra robô, carga, stamina, pulo e mergulho. Movimentos e física continuam em refinamento.
- Home, fluxos de sala e lobby receberam rebrand. A arena tem arquibancada, público procedural e placas Tennis Duel / Anuncie Aqui.
- Multiplayer tem lobby privado e simulação autoritativa em implementação. Validar ponta a ponta com dois clientes.
- Revisar visual e desempenho da publicidade da arena.
- Planejar biblioteca/acervo de áudio para passos, bola, quadra e plateia. Ver EP-19.
- Cinco poderes integrados no treino. No multiplayer, três por jogador ou sala sem poderes. Ver [estado do P0](08-planning/visual-rebranding-progress.md).
- Deploy e domínios existem, porém validar segurança, operação e rollback no ambiente de destino.

## Preparar outro desktop

1. Obtenha a versão mais recente do repositório remoto.
2. Instale Node.js 24 e pnpm 10.32.1.
3. Execute `pnpm install` e `pnpm dev`.
4. Rode `pnpm typecheck`, `pnpm test` e `pnpm build`. Para E2E, instale o Chromium do Playwright. Registre resultados reais.
5. Continue pelo próximo item aberto do backlog.

## Mapa da documentação

- `00-governance`: requisitos, decisões e dúvidas vigentes.
- `01-product`, `02-game-design`: visão e comportamento.
- `03-art-direction`: referências visuais vigentes.
- `05-architecture`, `06-multiplayer`: arquitetura e contratos.
- `07-infrastructure`: operação e deploy.
- `08-planning`: backlog, roadmap, validação e riscos.
- [Índice](README.md).
