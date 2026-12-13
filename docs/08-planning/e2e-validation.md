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

## 13/12/2026 — Chrome local

Com PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH apontando para o Chrome instalado, multiplayer.spec.ts passou em duas repetições com dois workers (12/12). Conferidos lobby, lados, placar inicial espelhado, sacador, deslocamento, Time Slow, saída e decodificação de cinco OGG. Vitest passou em 184/184. Faltam partida completa, interrupção de rede e avaliação auditiva.

### Fontes de áudio

- [Kenney, RPG Sounds](https://opengameart.org/node/21999), CC0 conforme license.txt. footstep00 e footstep01 alternam os passos. chop e dropLeather aproximam golpe e quique com velocidade ajustada.
- [Applause ii](https://commons.wikimedia.org/wiki/File:Applause_ii.ogg), pdsounds.org, domínio público. Arquivo local applause.ogg.
- Web Audio decodifica após interação. Golpes e quiques preservam o sinal sintetizado caso a amostra esteja indisponível.

### P3 local

Com o servidor ativo, execute node scripts/check-local-health.mjs. Quarenta consultas HTTP em quatro fluxos locais tiveram mediana de 9,89 ms, p95 de 43,25 ms e máximo de 50,71 ms. A medição cobre apenas /health. Capacidade WebSocket, outros navegadores, alertas, restauração e rollback em infraestrutura permanecem em aberto.

### 13/12/2026 — Regressão local P1 a P3

Execute na raiz após o build, com PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH apontando para o Chrome instalado se necessário.

```sh
node scripts/test-local.mjs --project=chromium --workers=1
```

O script inicia Vite em 5196 e Colyseus em 2583, executa check-local-health.mjs e Playwright e encerra os dois processos no finally. Não use essas portas para outra instância durante o teste. O modo padrão com pnpm dev encontrou bloqueio do Vite, e a primeira tentativa com servidores gerenciados pelo Playwright não encerrou normalmente.

- P1 — LobbyScreen, OnlineMatchScreen e private-state.ts preservam apenas o último estado privado pendente por sala. private-state.test.ts cobre isolamento e reinscrição. multiplayer.spec.ts verifica parada do convidado após blur antes de soltar W, além de entrada, lados e saída.
- P2 — App, GameOptionsDialog, game-audio e TrainingScene aplicam volumes persistidos, silêncio e variação por golpe. Teste automatizado cobre preferências e decodificação, sem aferir a qualidade auditiva.
- P3 — training.spec.ts passou a selecionar os modos por rótulo e a distinguir stamina de energia. A primeira rodada falhou nos seletores e no tempo de carga do smash sob concorrência. Edge fechou no lançamento com erro de pipe do Crashpad. Firefox não executado.
- pnpm test passou em 185 testes de 39 arquivos, pnpm typecheck em 10 tarefas e pnpm build em 6. Persistem avisos de tamanho de PowerHud e TrainingScene e avisos de Clock e sombras do Three.js.
- Chrome em série, 14/15 passaram. A asserção do braço falhou em um quadro de repouso. Após observar a passada por até um segundo com o mesmo limiar, o cenário isolado passou em 14,1 s. A suíte completa não foi repetida após essa mudança.
- local-rooms.spec.ts passou separadamente. Quatro salas iniciaram em 308 ms, oito clientes avançaram por dois segundos com jogadores isolados. A saída voluntária interrompeu apenas uma sala. Na mesma execução, 40 requisições HTTP com concorrência 4 tiveram p95 de 31,55 ms. Não mede limite de capacidade, perda de rede ou reconexão.

### 13/12/2026 — Retomada, partida curta e carga

- MatchRoom e MatchBallSimulation guardam recursos por ponto, param o relógio da simulação e descartam a bola anterior na volta. LobbyScreen, OnlineMatchScreen e colyseus-global.d.ts tratam fase, reconexão e recarga na mesma aba. Ver game-protocol.md e os cenários em local-rooms.spec.ts e multiplayer.spec.ts.
- Chrome local, dez salas e vinte clientes no mesmo navegador. Todas iniciaram em 457 ms. Cada cliente enviou 100 comandos de movimento a intervalos de 50 ms. Os vinte se moveram, sem erros de sala. A saída do primeiro convidado interrompeu apenas sua partida. O teste não mede capacidade máxima, memória ou latência de internet. Na mesma execução, 40 consultas a /health tiveram mediana de 4,49 ms e p95 de 21,87 ms.
- Partida curta por saques sem devolução. Transporte fechado com código 4010 e retomado automaticamente pelo SDK. Nova queda no segundo ponto, reconexão por credencial e reinício com placar em 15–0. Os dois clientes confirmaram o mesmo vencedor após 15, 30, 40 e encerramento.
- index.html e load-colyseus.ts adiam o cliente multiplayer de 222.653 bytes antes da compressão até a conexão. Os pacotes de cena 3D continuam acima de 500 kB.
- game-audio.ts e OnlineMatchScreen usam a amostra já documentada de aplausos. Como escolha provisória de mixagem, a reação curta começa após cinco quiques no ponto. Game, set e partida usam níveis e durações crescentes. Falta escuta com jogadores.
- Teste de reset da bola corrigido após tentar avançar 12 ticks em uma chamada limitada a 8. pnpm test passou em 187/187, typecheck em 10/10 e build em 6/6. Primeira rodada de 18 cenários passou em 17. O teste de smash passou a observar a elevação da raquete durante a carga, preservando o limite original de 0,2.
- Rodada seguinte com dez salas e carregamento sob demanda, 16/18 no Chrome. A expiração manteve o tick congelado por 29,989 s medidos no cliente e declarou o adversário vencedor. A recarga durante Time Slow recuperou o lado e 100 de stamina. Falhas de treino no quadro do backhand e na janela do smash. O backhand passou ao verificar o próprio quadro capturado. O smash inicialmente perdeu a primeira bola e passou em duas repetições após iniciar a preparação mais cedo e observar a carga e a distância no mesmo ciclo. Sem nova rodada integral após esses ajustes. Nenhum ajuste de física ou balanceamento.

### 13/12/2026 — Rally, melhor de três e frequência de simulação

Executar na raiz com Chrome disponível para o Playwright. O primeiro comando abaixo habilita 2.400 movimentos por cliente. Sem essa opção, são 100 por cliente.

```powershell
$env:LONG_MATCH_PROBE = "1"
node scripts/test-local.mjs --project=chromium --workers=2 --fully-parallel local-rooms
Remove-Item Env:LONG_MATCH_PROBE
pnpm build
node scripts/check-training-build.mjs
```

**Rede e regras.** Cinco cenários passaram em 2,3 min. Em local-rooms.spec.ts o roteiro inicial de três sets esperou um ponto após uma primeira falta. Agora mira na caixa de serviço e admite a segunda tentativa. Os dois clientes observaram 1–0, 1–1 e 2–1, com sacador alternado e o mesmo vencedor. No rally isolado, a primeira devolução com carga alta e alvo curto saiu. Com mira profunda e carga parcial, houve saque, devolução do convidado e nova devolução do anfitrião cruzando a rede. Também passaram retomada em 15–0 e expiração em aproximadamente 30 s. Não foi testada a troca física dos lados.

**Carga local.** O relógio anterior de MatchRoom avançava um passo por disparo do temporizador mesmo quando o Node atrasava. O acumulador de passo fixo do Colyseus mantém o objetivo de 60 Hz. Cada execução enviou 48.000 movimentos em dez salas por vinte clientes da mesma máquina. Os vinte se moveram sem erros reportados pela sala. O restante da suíte em paralelo diferiu entre as execuções.

| Temporizador | Janela em segundos | Menor avanço em ticks | Frequência observada |
| --- | ---: | ---: | ---: |
| Um passo por chamada | 133,546 | 6.295 | 47,14 Hz |
| Acumulador do Colyseus | 134,262 | 8.051 | 59,96 Hz |

A taxa é o menor avanço de serverTick entre os clientes dividido pelo tempo observado. Não mede quadros renderizados, duração individual de cada passo ou capacidade da VPS.

**Build.** Typecheck 10/10, build 6/6 e Vitest 187/187. Em vite.config.ts, Rapier passou para arquivo próprio de 4.332,81 kB, separado dos 64,83 kB da cena. Antes o arquivo conjunto tinha 4.398,06 kB. O total inicial de treino é semelhante e ainda há avisos de tamanho. check-training-build.mjs serviu o dist no Chrome, confirmou carregamento sob demanda dos dois arquivos, ausência de Colyseus no treino e lançamento de bola sem erro. O modelo deploy/tennis-duel.nginx.conf foi atualizado. Sem Nginx instalado para validar a sintaxe localmente, sem alteração na VPS e sem medição de cache HTTP em produção.

**Interface e treino.** multiplayer.spec.ts e training.spec.ts em Chrome local passaram em 14/15. O teste de smash consultava o total de erros desde o início da sessão e soltou a raquete cedo após perder uma bola anterior. Agora captura a contagem ao selecionar a bola, verifica que o lançamento é o mesmo e exige zero erros adicionais e devolução. O cenário passou nas três repetições isoladas em 31,8 s. Não houve nova rodada conjunta após essa alteração no teste.

### 13/12/2026 — Lados, partidas completas e áudio da arena

- RUL-020. MatchRoom, MatchBallSimulation, MatchMovementSession, OnlineMatchScreen e colyseus-global.d.ts sincronizam os lados. match-ball-simulation.test.ts e match-movement-session.test.ts cobrem trajetórias de saque, stamina, controle e teletransporte. Vitest passou em 190 testes.
- local-rooms.spec.ts em Chrome, dois clientes do SDK. A melhor de três terminou em 2–1 com posições e direção do saque verificadas. No cenário de rally o primeiro saque resultou em falta. Com alvo explícito e carga de 400 ms, o rally passou três vezes. Sets de três e seis games terminaram com quatro e doze devoluções, respectivamente, sem erros de sala. Os cenários conferem a orientação dos dois jogadores e o sacador a cada ponto. Não houve inspeção visual em dois computadores.
- game-audio.ts, GameOptionsDialog, TrainingScene e OnlineMatchScreen. O ambiente usa o trecho central da gravação Applause ii já atribuída acima, com filtro passa-baixas e reprodução a 0,82x. Volume inicial escolhido para avaliação de 35%, independente dos aplausos. Falta conferir por escuta o nível e a emenda do loop.
- Nova tentativa de iniciar o Edge falhou antes de abrir a página, com erro de pipe do Crashpad. O executável de Firefox esperado pelo Playwright não está instalado.
- Chrome local, multiplayer.spec.ts e training.spec.ts passaram em 16/16 numa execução de 1,9 min. Inclui smash, controles de áudio persistentes, início do loop após gesto e término ao sair do treino. Os formatos de partida foram executados separadamente.
- TrainingScene e OnlineMatchScreen passaram a solicitar diretamente a sombra PCF usada pelo Three.js. Continua o aviso de THREE.Clock. Typecheck passou em 10/10 tarefas e build em 6/6. scripts/check-training-build.mjs carregou o build final sem erros e mediu 1.783 intervalos de requestAnimationFrame em cerca de 5 s, p95 de 2,9 ms no Chrome sem janela, canvas de 1283 × 722. Essa amostra não mede quadros efetivamente exibidos no monitor nem certifica desempenho em outro hardware.
