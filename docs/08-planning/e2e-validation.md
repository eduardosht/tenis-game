# Validacao E2E online

Este documento acompanha testes ponta a ponta (E2E, *end-to-end*) do multiplayer usando duas sessoes independentes. Teste unitario ou do lobby isolado nao fecha o aceite da partida online.

## Cenarios prioritarios

| ID | Cenario | Resultado esperado |
|---|---|---|
| ONLINE-01 | Anfitriao cria sala e abre link em uma segunda sessao | IDs diferentes, mesma sala, papeis estaveis. |
| ONLINE-02 | Convidado abre link compartilhado | Tela propria: nick e entrar/pronto; sem configuracao/criacao. |
| ONLINE-03 | Ambos ficam prontos e anfitriao inicia | Mesmo estado de partida nos dois clientes; lados opostos antes e depois do inicio. |
| ONLINE-04 | Ambos movimentam e param | Atualizacao suave, lado correto, soltura interrompe movimento e sem teleporte. |
| ONLINE-05 | Um jogador sai normalmente | Encerramento esperado sem alerta tecnico para quem saiu; adversario recebe interrupcao. |

## Evidencias

- **2026-12-11, smoke em producao anterior a este patch:** em duas sessoes foi possivel criar sala, entrar por convite, ambos ficarem prontos e iniciar. Isso comprovou conectividade do lobby, sem medir posicao 3D ou fluidez.
- **E2E local, 2026-12-11:** menu principal e rota direta do convite passaram (2 testes Chromium). Cobrem wallpaper/acoes principais e tela de convidado sem formulario de criacao.
- **E2E conectado de duas sessoes:** escrito em `apps/web/e2e/multiplayer.spec.ts`, mas nao executado com sucesso nesta rodada. O teste local falha ao criar sala porque o servidor local nao inicia: faltam links de pacotes workspace e `pnpm install --offline` foi bloqueado por `EPERM` ao criar symlink. Apontar a interface local ao endpoint publico tambem falha no navegador por origem cruzada. Uma tentativa de abrir a pagina publica pelo Chromium foi negada pelo ambiente (`ERR_NETWORK_ACCESS_DENIED`).
- O codigo do teste verifica pronto automatico do convidado, posicoes opostas no lobby e na partida, movimento, parada e saida normal. Esses resultados permanecem pendentes de execucao apos preparar o ambiente local.
- **E2E de treino, 2026-12-11:** smash carregado reproduziu uma falha: nao houve devolucao (`hits=0`) e a bola foi contabilizada como erro (`errors=1`). A causa ainda nao esta confirmada (mira, timing ou trajetoria); ver `GAME-BUG-001` no backlog.

## Alteracoes em validacao

- O servidor publica posicoes iniciais opostas desde a entrada do segundo jogador. O motor ja espelhava a posicao no inicio da partida; o teste confere ambos os momentos.
- O cliente suprime o erro de transporte quando a propria interface solicitou a saida. A regressao conectada ainda precisa provar o evento real de `4000`.
- A fluidez de movimento continua em aberto. Nao aumentar frequencia ou esconder correcoes visuais sem reproduzir e medir o problema.

## Registro de execucao

| Data | Execucao | Resultado | Evidencia |
|---|---|---|---|
| 2026-12-11 | Menu e rota de convite, Chromium local | 2 passaram | `pnpm exec playwright test apps/web/e2e/multiplayer.spec.ts --project=chromium --workers=1 --grep 'menu principal|link compartilhado'` usando Chrome instalado e Vite local. |
| 2026-12-11 | Duas sessoes multiplayer, Chromium local | Bloqueado pelo ambiente | Servidor Colyseus nao inicia devido a links workspace ausentes; reinstalacao offline foi impedida pelo sandbox ao criar symlink. |
| 2026-12-11 | Smash carregado no treino, Chromium local | Falhou: 0 acertos, 1 erro | E2E Playwright direcionado; evidencias em `coverage/playwright/`. |

## Criterios para fechar uma falha

1. O teste reproduz a falha antes da correcao ou registra claramente que o relato nao foi reproduzido.
2. A correcao cobre a causa, nao apenas um atraso arbitrario ou ocultacao visual.
3. A suite de duas sessoes passa depois da correcao e volta a falhar de modo util se houver regressao.
4. Registrar comando, ambiente (local ou producao), cenarios, resultado e limitacoes. Nao publicar credenciais nem links ativos de convite.

| 2026-12-12 | Home, criacao de sala e rota de convite, Chromium em `127.0.0.1:5175` | 3 passaram; processo Playwright nao encerrou normalmente e foi interrompido | Seletores atualizados para a interface corrente: `TREINO`, `Entre no duelo.`, `Entrar na sala` e `.home-arena`. |
| 2026-12-12 | Suite Chromium completa, 9 testes | 3 passaram, 6 falharam; processo Playwright nao encerrou normalmente | Falhas em conexao/entrada entre sessoes, smash sem devolucao e expectativas de movimento; a devolucao temporizada, mergulho e criacao de sala passaram. Traces em `coverage/playwright/`. |
| 2026-12-12 | Entrada/convidado com game-server isolado em `2568` | 2 falharam por timeout | Repeticao com `VITE_GAME_SERVER_URL=http://127.0.0.1:2568`; a causa da conexao ainda nao foi determinada. Servidor isolado encerrado ao final. |
| 2026-12-12 | Suite Chromium completa, 9 testes; Vite `5175` + Colyseus `2568` iniciados externamente | 9 passaram; processo Playwright encerrou normalmente | `pnpm exec playwright test --project=chromium --workers=1 --reporter=line` com `PLAYWRIGHT_BASE_URL`, `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` e `VITE_GAME_SERVER_URL` definidos. Abrange home, lobby, dois clientes, movimento/saída, treino, smash, salto e mergulho. |
| 2026-12-12 | `pnpm test` | 170 passaram em 37 arquivos | Inclui os 3 testes de varredura de contato bola-raquete. |
| 2026-12-12 | `pnpm typecheck` | 10 tarefas passaram | Todos os pacotes e apps do monorepo. |
| 2026-12-12 | `pnpm build` | 6 tarefas passaram | Vite produziu o bundle; avisos de chunk acima de 500 kB em `mascot-model` (930 kB) e `TrainingScene` (4.373 kB) permanecem como pendencia de performance. |
| 2026-12-12 | `pnpm test:e2e` com `webServer` gerenciado pelo Playwright | Nao revalidado | A suite 9/9 foi executada com Vite e game-server iniciados externamente; o encerramento do comando padrao continua pendente. |
