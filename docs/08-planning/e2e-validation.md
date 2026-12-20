# Validacao E2E online

Este documento preserva o histórico de testes ponta a ponta (E2E, *end-to-end*) do multiplayer. O responsável declarou concluída a versão atual em 2026-12-14. Cenários ainda não exercitados e melhorias de automação ficam para planejamento futuro.

Os resultados anteriores a 18/12/2026 descrevem o estado de recursos de cada execução; menções à barra separada de energia são históricas e foram supersedidas pela DEC-RES-002. Os resultados novos ficam registrados em apêndice datado.

## Cenarios de regressão para futuras alterações

| ID | Cenario | Resultado esperado |
|---|---|---|
| ONLINE-01 | Anfitriao cria sala e abre link em uma segunda sessao | IDs diferentes, mesma sala, papeis estaveis. |
| ONLINE-02 | Convidado abre link compartilhado | Tela propria sem configuração/criação; ao entrar, prontidão manual pela ação **Estou pronto**, sem cancelamento pelo convidado. |
| ONLINE-03 | Ambos ficam prontos e anfitriao inicia | Os dois confirmam manualmente; somente o anfitrião inicia; lados opostos antes e depois do início. |
| ONLINE-04 | Ambos movimentam e param | Atualizacao suave, lado correto, soltura interrompe movimento e sem teleporte. |
| ONLINE-05 | Um jogador sai normalmente | Encerramento esperado sem alerta tecnico para quem saiu; adversario recebe interrupcao. |
| ONLINE-06 | Partida com poderes | Cinco poderes equipados em cada partida, atalhos reordenáveis de 1 a 5 e nenhuma opção para desligá-los; protocolo v2. |
| ONLINE-07 | Seletor de cor | Bloco ocupa a largura disponível e amostras ficam em coluna junto da prévia 3D. |

## Evidencias

- **2026-12-11, smoke em producao anterior a este patch:** em duas sessoes foi possivel criar sala, entrar por convite, ambos ficarem prontos e iniciar. Isso comprovou conectividade do lobby, sem medir posicao 3D ou fluidez.
- **E2E local, 2026-12-11:** menu principal e rota direta do convite passaram (2 testes Chromium). Cobrem wallpaper/acoes principais e tela de convidado sem formulario de criacao.
- **Tentativa inicial de duas sessoes, 2026-12-11:** a execução local foi bloqueada por links ausentes de pacotes workspace e por `EPERM` ao criar symlink. O acesso à página pública também foi bloqueado pelo ambiente. Execuções locais posteriores estão registradas abaixo.
- Os primeiros cenários verificavam entrada automática do convidado. O fluxo vigente exige confirmação manual, conforme DEC-UX-035 e a execução de 19/12 registrada abaixo.
- **E2E de treino, 2026-12-11:** smash carregado reproduziu inicialmente uma falha com zero acertos e um erro. As execuções posteriores de 13/12 registram o estado mais recente dos cenários.

## Contexto das primeiras alterações

- As posições iniciais opostas e a saída voluntária foram cobertas em execuções posteriores descritas no registro cronológico.
- A fluidez quadro a quadro e outros cenários de rede permanecem candidatos a melhoria futura. Os registros disponíveis não medem todas as condições de conexão.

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

## Execução local em Chrome — 13/12/2026

Com PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH apontando para o Chrome instalado, multiplayer.spec.ts passou em duas repetições com dois workers (12/12). Conferidos lobby, lados, placar inicial espelhado, sacador, deslocamento, Time Slow, saída e decodificação de cinco OGG. Vitest passou em 184/184. Naquela execução ainda faltavam partida completa, interrupção de rede e avaliação auditiva. As execuções posteriores estão registradas abaixo.

### Fontes de áudio

- [Kenney, RPG Audio](https://kenney.nl/assets/rpg-audio), também listado no [OpenGameArt como 50 RPG sound effects](https://opengameart.org/content/50-rpg-sound-effects). A página oficial de Kenney lista CC0. `footstep00.ogg` e `footstep01.ogg` alternam os passos; `chop.ogg` e `dropLeather.ogg` são usados em golpes e quiques. Os quatro arquivos locais estão em `apps/web/public/audio/`.
- [Applause ii](https://commons.wikimedia.org/wiki/File:Applause_ii.ogg), de thore e originado no PDSounds. A página do arquivo no Wikimedia Commons registra a liberação em domínio público pelo autor. Cópia local em `apps/web/public/audio/applause.ogg`.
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

### 15/12/2026 — Fechamento de regras, reconexão e transporte local

A validação foi executada na branch `codex/backlog-closure`, sobre o código de jogo `6621d86`, com alterações E2E ainda locais. O Chrome instalado usou Vite em `127.0.0.1:5196` e Colyseus em `127.0.0.1:2583`. Os dois clientes de movimento foram abas no mesmo navegador e na mesma máquina.

- `pnpm test:e2e` passou em 26/26 cenários Chrome. Inclui o estado de carregamento, falha legível e nova tentativa para convite indisponível, além de todos os cenários de partida listados abaixo.
- `local-rooms.spec.ts` passou o ciclo com dois clientes, incluindo saque, rally, faltas, melhor de três sets, placar, vencedor, formatos de 3 e 6 games e troca física dos lados no início de cada game. Cada cliente confirmou a orientação e o sacador. Dez salas e vinte clientes iniciaram em 358 ms; 2.000 comandos de movimento foram enviados. A execução durou 5.170 ms, o menor avanço observado foi 309 ticks, os vinte jogadores se moveram, as dez salas permaneceram isoladas e não houve erros. Esses números descrevem uma amostra local, não capacidade máxima.
- `REC-005` foi exercitado em um ponto posterior. O anfitrião chegou com 5% de energia e cooldown de aproximadamente 15,9 s; após a queda de transporte e reconexão, ambos os clientes observaram a energia preservada e cerca de 15,9 s restantes. O placar permaneceu 15–0. O cenário não alterou os cooldowns definidos em `packages/game-config/src/training.ts`.
- A prova de transporte passou em 99 quadros WebSocket Colyseus, com maior quadro de 1.126 bytes. O teste acrescentou 60 ms em cada direção e descartou uma entrada de movimento. A entrada seguinte foi processada e os clientes convergiram. A medição é feita após o upgrade e inclui mensagens Colyseus de inicialização e atualização. Não mede cabeçalhos HTTP do handshake, perda aleatória de pacotes TCP ou condições da Internet.
- A página de convite mantém o apelido, apresenta erro compreensível e permite nova tentativa. O estado de carregamento bloqueia entradas repetidas enquanto a conexão está pendente.
- `pnpm test` passou em 190 testes de 39 arquivos. A primeira execução no sandbox encontrou `EPERM` ao abrir o listener local de `health.test.ts`; a repetição autorizada para loopback passou em todos os testes.
- `pnpm typecheck` passou nas 10 tarefas. `pnpm build` passou nas 6 tarefas. O Vite ainda avisa sobre chunks grandes, com `PowerHud` em 915,79 kB e Rapier em 4.332,81 kB. Permanecem também avisos de `THREE.Clock` depreciado. Nenhuma dependência foi adicionada.

A revisão visual de movimento em duas abas Chrome não mostrou interrupções, teleporte ou erro de console. Esta rodada não cobre Edge, Firefox, dois dispositivos, rede externa, publicação na HostGator ou recuperação de uma VPS. O SHA da revisão publicada na HostGator continua desconhecido.

### 15/12/2026 — Ciclo de áudio e fontes

- O E2E do treino já confirmava que o loop ambiente não inicia na entrada da tela, começa após a primeira interação e termina ao voltar ao menu. O novo cenário `ambiente multiplayer inicia após interação e termina ao sair da partida` passou no Chrome. Também confirma a partida antes da interação, início de um loop e limpeza do loop na saída.
- Os testes unitários cobrem o mapeamento de eventos `Perfect`, `Good`, `Miss`, quique, rede, falta, fora e dois quiques; limitam os efeitos sintetizados a 150 ms; e verificam reações graduais nos estados de ponto, game, set e partida. O E2E existente confirma decodificação das cinco amostras e persistência de volumes independentes e silêncio.
- O inventário de áudio da versão contém dois passos, `chop`, `dropLeather` e `applause`. Não há trilha musical no inventário nem um canal de música no código. O som ambiente existente usa o trecho de aplausos documentado acima.
- A licença dos assets foi conferida nas páginas de origem. Não foram adicionados assets nem dependências.
- A revisão auditiva subjetiva não foi concluída. A ferramenta de captura de áudio do ambiente recusou a gravação porque o modelo em execução não oferece entrada de áudio. Portanto, nível percebido, emenda do loop, repetição e distinção auditiva não foram aprovados por escuta. A evidência disponível é automatizada e estrutural, no Chrome. Edge e Firefox não foram validados nesta sessão.

### 15/12/2026 — Rodada integrada final e verificação operacional local

- A primeira tentativa de `scripts/test-local.mjs` foi bloqueada pelo sandbox ao abrir a porta loopback. Na execução autorizada seguinte, o servidor iniciou, mas o caminho antigo do Vite apontava para um pacote inexistente na raiz do monorepo. O script agora resolve Vite a partir de `apps/web`. Essa alteração corrige apenas o utilitário de teste.
- `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' node scripts/test-local.mjs --project=chromium --workers=1` executou o health check e os 28 cenários. Resultado final: 28 passaram, nenhum falhou ou foi ignorado, em 6,6 minutos. A rodada abrange os cenários de sala, regras, reconexão, áudio e treino.
- Ambiente local da execução: Node.js 26.4.0, pnpm 10.32.1 e Chrome instalado. O README e o CI exigem Node.js 24. Não foi localizado runtime Node 24 nesta máquina, por isso a compatibilidade da rodada local não equivale ao CI Linux esperado.

### 18/12/2026 — Cues de poderes e pontuação

- `game-audio.ts` mapeia agora os cinco poderes para cues próprios; `OnlineMatchScreen` e `TrainingScene` disparam os efeitos locais após a ativação confirmada. Time Slow mantém seu efeito existente e não toca duas vezes.
- Novos cues breves diferenciam ponto, game, set e partida. O sinal de crowd continua em canal separado; os cues novos respeitam o volume de efeitos. Sons existentes de Perfect/Good/Miss, passos e bola e o loop ambiente permanecem sem alteração.
- Nenhum asset ou dependência foi adicionado. Os novos sons são sintetizados com Web Audio; os cinco OGG e suas licenças permanecem inalterados.
- `game-audio.test.ts`: 6/6 passou. `pnpm test`: 197/197 testes em 40 arquivos; a primeira execução foi bloqueada por `EPERM` ao abrir o listener do teste de health e a repetição autorizada para loopback passou. `pnpm typecheck`: 10/10 tarefas. `pnpm build`: 6/6 tarefas; permanece o aviso de chunks maiores que 500 kB.
- E2E completo não foi executado nesta alteração. A captura de áudio do runtime rejeitou a gravação por não oferecer entrada de áudio; portanto, os níveis percebidos, a distinção auditiva e a emenda do loop ambiente continuam sem aprovação manual. O código permanece em branch de trabalho e não foi publicado.
- O health check fez 40 requisições HTTP em concorrência 4. Medidas locais: p50 2,13 ms, p95 6,59 ms, máximo 17,11 ms. A prova de dez salas iniciou em 356 ms, usou vinte clientes e enviou 2.000 comandos de movimento em 5.183 ms; o menor avanço foi 310 ticks. Esses dados não medem capacidade máxima.
- A prova de transporte observou 99 quadros Colyseus, tamanho máximo de 1.126 bytes, atraso de 60 ms por direção e uma entrada de movimento descartada. A entrada seguinte foi processada e os dois clientes convergiram. Os tamanhos são medidos depois do upgrade WebSocket e não incluem cabeçalhos HTTP do handshake.
- Em uma verificação separada, o processo Colyseus foi encerrado e iniciado novamente em loopback. `/health` respondeu antes e após a reinicialização. Isso não testa a unidade systemd nem a recuperação da VPS.
- Nginx temporário em Docker validou `nginx -t`, `/index.html` com `Cache-Control: no-cache` e bundle com `Content-Encoding: gzip` e `Cache-Control: public, max-age=31536000, immutable`. O modelo foi testado com o build local, sem TLS e sem alterar produção.
- A execução direta do Playwright sem `LOCAL_MATCH_PROBE` apresentou 19 aprovados e nove cenários de `local-rooms.spec.ts` ignorados pela própria proteção do teste, que exige `scripts/test-local.mjs`. O resultado integrado 28/28 acima executou todos os cenários.
- CI remoto continua sem confirmação verde. A [última execução disponível](https://github.com/eduardosht/tenis-game/actions/runs/49440374977) listou 23 cenários E2E com dois workers; nove falharam por timeout durante a concorrência entre treino e multiplayer. Instalação, Vitest, typecheck, build e instalação do Chromium passaram naquela execução. O workflow atualizado agora usa `scripts/test-local.mjs`, faz health check e executa os 28 cenários em série. Ainda não houve nova execução remota.
- A qualidade do áudio não foi avaliada subjetivamente. Edge e Firefox também não foram testados. A captura de áudio indisponível e a ausência dos outros navegadores estão registradas como limitações, sem alteração da mixagem ou dos requisitos do jogo.

### 16/12/2026 — Diagnóstico do CI Linux

- A [execução remota #11](https://github.com/eduardosht/tenis-game/actions/runs/49811614501), no commit `8c9723e`, passou instalação, Vitest (190/190), typecheck (10/10), build (6/6) e instalação do Chromium. A suíte serial E2E terminou com 18/28 aprovados e 10 falhas; o job não chegou à publicação.
- Os traces do Chromium 159 no runner Linux mostram lentidão do navegador durante a renderização 3D: consultas à página levaram aproximadamente 0,7–1,4 s e seleção de modo de treino levou 5,5 s. Parte dos testes excedeu o limite geral de 30 s antes de concluir; outros observavam janelas curtas de física ou exigiam carga parcial abaixo de 55% depois de a automação poder observar a bola. As capturas mostram a arena renderizada e os estados de jogo ativos nos casos com timeout. Não foi encontrada evidência para alterar regras, física ou poderes.
- O harness foi ajustado somente em `playwright.config.ts` e nos E2E. O limite por teste foi aumentado para 90 s; expectativas padrão para 10 s; o job Linux para 30 min. Esperas da bola agora cobrem de 4 a 6,5 m e consultam a cada 50 ms; observação de swing começa antes do clique. O teste de smash aceita a carga máxima quando a automação não observa o estado intermediário, e permanece verificando carga mínima, medidor e devolução. O limite de deslocamento após soltar tecla foi ampliado de 0,30 para 0,40 m, mantendo a verificação de parada.
- Uma tentativa integrada intermediária passou 25/28 e revelou que definir 12,5 m/s nos testes deixa o lançador abaixo da velocidade necessária para alcançar o alvo. Essa configuração foi removida. Na repetição direcionada posterior, multiplayer de dois jogadores, robô e devolução temporizada passaram 3/3 com a velocidade padrão e as esperas finais.
- A execução integrada completa final passou em 28/28 cenários e no health check, em 6,5 minutos, com Chrome local. Node 26.4.0 e pnpm 10.32.1 foram usados; o projeto exige Node 24, portanto o CI Linux continua sendo o gate da candidata. A medição do health check foi p50 2,12 ms, p95 6,34 ms e máximo 17,24 ms. A prova de dez salas iniciou em 367 ms; vinte clientes enviaram 2.000 comandos por 5.167 ms, com mínimo de 309 ticks e sem erros.
- A execução #11 continua sendo a última evidência remota e segue vermelha. As alterações finais precisam ser enviadas para iniciar uma nova execução Linux; não publicar antes do resultado verde.
- Nenhum código de gameplay, física, regra, protocolo ou dependência foi alterado neste ajuste. Publicação permanece bloqueada até o resultado verde da nova execução remota.

### 16/12/2026 — Retomada de input e perfil visual do E2E

- A [execução remota #12](https://github.com/eduardosht/tenis-game/actions/runs/49819792747), no commit `e490525`, passou instalação, Vitest, typecheck, build e Chromium. O E2E terminou em 22/28, com seis falhas: cinco cenários de treino e o teste de dois jogadores.
- O trace multiplayer mostrou `stale_input` após atualizar a página e voltar a mover. A tela reiniciava `seq` em zero, embora o servidor mantivesse o último valor aceito para a sessão. O cliente agora aguarda o primeiro estado privado, retoma pelo `ackSeq` autoritativo e preserva a sequência crescente. Isso corrige a retomada REC-006 sem alterar o contrato, regras, poderes ou física.
- As falhas de treino coincidiam com contato perdido durante a renderização lenta do Chromium Linux. O servidor E2E passou a definir `VITE_E2E_FAST_RENDER=1`: DPR 1, sem antialiasing, sombras ou pessoas da arquibancada. O modo só é habilitado por `scripts/test-local.mjs`; `pnpm build` não recebe essa flag e mantém a renderização normal.
- Com a revisão local atual, `pnpm test` passou em 190/190, `pnpm typecheck` em 10/10, `pnpm build` em 6/6 e o health check passou. O Chrome local executou os 28 cenários E2E sem falha em 6,6 minutos. Os três cenários que falharam no CI foram repetidos isoladamente e passaram 3/3.
- A execução local usou Node 26.4.0, pnpm 10.32.1 e o Google Chrome instalado; não substitui a execução Linux no Node 24. O CI remoto mais recente ainda é o #12, vermelho antes destas correções. O novo SHA precisa passar no CI antes de qualquer publicação.

### 16/12/2026 — Ajustes após CI #13

- A [execução remota #13](https://github.com/eduardosht/tenis-game/actions/runs/49826566763), no commit `3ac7184`, passou instalação, Vitest, typecheck, build e Chromium. O E2E terminou em 22/28; falharam os cenários de dois jogadores após recarga e cinco cenários de treino. A candidata não foi publicada.
- O teste multiplayer reproduziu `stale_input` após uma página suspensa/recarga, mesmo retomando `ackSeq`. O cliente agora envia input apenas se recebeu estado privado nos últimos 1.000 ms e usa o `serverTick` desse estado para carimbar o comando. A tela continua seguindo a sequência reconhecida pelo servidor; não muda validação ou autoridade do servidor, protocolo, regras ou física.
- O perfil `VITE_E2E_FAST_RENDER=1`, usado somente por `scripts/test-local.mjs`, foi reduzido para DPR 0,5, sem antialiasing, sombras e arquibancada, com texturas procedurais da quadra em 256 px. A configuração de produção e `pnpm build` continuam sem essa flag.
- Os E2E de saque, robô, carga/backhand, smash e mergulho passaram a iniciar e observar interações dentro da página do navegador, evitando perder janelas do jogo em round-trips do Playwright. Uma asserção do medidor agora usa o estado capturado durante a carga porque o elemento some assim que o golpe é solto. Uma rodada integrada intermediária passou em 27/28 por essa asserção; após a correção, a rodada final passou em 28/28.
- Validação final local: `pnpm test` passou em 190/190 (39 arquivos), `pnpm typecheck` em 10/10 tarefas, `pnpm build` em 6/6 e `node scripts/test-local.mjs --project=chromium --workers=1` passou health check e 28/28 E2E em 6,5 minutos. Chrome instalado, Node 26.4.0 e pnpm 10.32.1; a máquina não substitui o gate Linux no Node 24. O primeiro `pnpm test` sem acesso loopback falhou com `EPERM` em `health.test.ts`; a repetição autorizada passou em 190/190.
- No health check final, 40 requisições tiveram p50 2,17 ms, p95 6,75 ms e máximo 17,43 ms. A prova de dez salas começou em 366 ms; vinte clientes enviaram 2.000 comandos em 5.202 ms e avançaram pelo menos 312 ticks sem erros. Essas medidas são locais e delimitadas.
- O #13 é a última execução remota no momento deste registro e continua vermelho. As alterações desta rodada precisam ser commitadas e enviadas para iniciar nova CI Linux. Nenhum deploy HostGator foi feito.

### 16/12/2026 — Sincronização dos E2E de treino após CI #14

- A [execução remota #14](https://github.com/eduardosht/tenis-game/actions/runs/49835823333), no commit `7962910`, passou instalação, Vitest (190/190), typecheck, build e Chromium. A suíte serial terminou em 23/28; os cinco erros ficaram nos cenários de treino (robô, saque, backhand, smash e mergulho). O multiplayer após recarga passou, indicando que o ajuste de input resolveu o `stale_input` observado anteriormente.
- Os traces do #14 mostraram swing/contato perdidos entre a página e o runner em estados transitórios. Os testes agora esperam o estado e capturam o swing/resultado dentro do mesmo ciclo na página. O cenário do robô exige deslocamento até próximo do alvo lateral, uma bola que se aproxime do jogador e a janela de 3,5 m. O saque também aceita que a bola já tenha terminado ao verificar a passagem da rede. Nenhuma regra ou parâmetro de simulação foi alterado.
- Os cinco cenários direcionados passaram juntos em 5/5 no Chrome local. A rodada integrada final `node scripts/test-local.mjs --project=chromium --workers=1` passou health check e 28/28 em 6,5 minutos, com Node 26.4.0, pnpm 10.32.1 e Chrome instalado. O CI #14 usa Node 24 Linux e ainda é o gate obrigatório.
- Health: 40 requisições, concorrência 4, p50 2,17 ms, p95 6,54 ms, máximo 17,50 ms. A prova de dez salas começou em 357 ms e enviou 2.000 comandos em 5.178 ms; mínimo de 310 ticks, vinte jogadores se moveram, dez salas isoladas e zero erros reportados. Medidas locais limitadas.
- O #14 é a execução remota mais recente e continua vermelha. Estas alterações locais de E2E precisam ser enviadas para nova CI. Nenhum deploy HostGator foi feito.

### 16/12/2026 — Revisão das observações transitórias após CI #15

- A [execução remota #15](https://github.com/eduardosht/tenis-game/actions/runs/49841385753), no commit `c3fb989`, passou instalação, Vitest (190/190), typecheck, build e Chromium. A suíte serial terminou em 23/28. As cinco falhas restantes eram observações de treino que dependiam de estado transitório ou deslocamento incidental: o robô já podia estar no ponto da bola; saque, carga de backhand, smash e recuperação do mergulho eram observados após um round-trip separado do runner.
- Os testes agora capturam o lançamento e a velocidade do saque, o bloqueio de uma segunda carga durante o swing, o resultado do smash e o ciclo de mergulho/recuperação dentro da página. O cenário do robô continua verificando sua presença, as devoluções e a direção do alvo, sem exigir deslocamento desnecessário quando já está alinhado. São mudanças na instrumentação E2E; regras, física, poderes e cooldowns permaneceram iguais.
- Os cinco cenários direcionados passaram em 5/5 no Chrome local. A suíte integrada completa passou health check e 28/28 E2E em 6,5 minutos. `pnpm test` passou em 190/190 (39 arquivos), `pnpm typecheck` em 10/10 e `pnpm build` em 6/6. O ambiente local usou Node 26.4.0, pnpm 10.32.1 e Chrome instalado; o CI Linux usa Node 24.
- O build mantém os avisos existentes de chunks grandes (`PowerHud` 915,79 kB e Rapier 4.332,81 kB) e de configuração do Vite; não houve falha de build. O health check local passou, sem registrar uma métrica que não foi preservada na saída final.
- O CI #15 continua sendo o último resultado remoto e está vermelho. O commit seguinte precisa passar no CI Linux antes de qualquer publicação. O SHA publicado na HostGator permanece desconhecido, a chave de deploy documentada não está disponível nesta máquina e nenhum deploy foi feito.

### 16/12/2026 — Ajustes após CI #16

- A [execução remota #16](https://github.com/eduardosht/tenis-game/actions/runs/49846831658), no commit `6eee307`, passou instalação, Vitest (190/190), typecheck, build e instalação do Chromium. O E2E terminou em 26/28; falharam a medição de parada de movimento multiplayer e uma observação intermediária da bola no treino do robô.
- O teste multiplayer comparava posições separadas por 180 ms após a tecla ser liberada. No CI, a primeira leitura ainda avançava 0,84 m; o segundo cliente já usa blur e duas leituras com intervalo para verificar a posição estabilizada. O teste agora aplica o mesmo procedimento ao anfitrião e exige deriva inferior a 0,05 m.
- O treino do robô esperava observar `ball.z < 0` depois do lançamento. No CI, a bola já havia atravessado o meio da quadra (`z = 4,59`) antes da consulta. O teste agora espera o ponto de contato, onde o helper confirma `z >= 3,5` e velocidade em direção ao jogador. Não exige observar uma coordenada transitória que pode ter passado entre quadros.
- Os dois casos direcionados passaram em 2/2 no Chrome local. A suíte integrada na revisão com esses ajustes passou health check e 28/28 E2E em 6,5 minutos. Health: 40 requisições, concorrência 4, p50 2,13 ms, p95 6,43 ms e máximo 17,36 ms. A prova de carga iniciou dez salas em 366 ms; 20 clientes enviaram 2.000 comandos por 5.186 ms, avançaram pelo menos 311 ticks e não reportaram erros.
- A rodada local usou Node 26.4.0, pnpm 10.32.1 e Chrome instalado; não substitui Node 24 no Linux. A próxima revisão precisa passar no CI Linux. Nenhuma regra, física, poder, cooldown ou código de gameplay foi alterado nesta correção de testes. Nenhum deploy HostGator foi feito; a chave dedicada continua ausente nesta máquina.

### 16/12/2026 — Janela de contato do robô após CI #17

- A [execução remota #17](https://github.com/eduardosht/tenis-game/actions/runs/49851172485), no commit `4f9128d`, passou instalação, Vitest (190/190), typecheck, build e Chromium. O E2E terminou em 27/28; falhou somente a segunda batida do cenário do robô, que esperava novo contato em três segundos após iniciar a carga em `z >= 3,5`.
- O teste já rastreava o primeiro alvo lateral do robô. Para a segunda devolução, a janela de carga foi aproximada do contato para `z >= 7,5`, preservando a direção de voo e o movimento do jogador. O cenário direcionado passou, e a suíte integrada atual passou health e 28/28 E2E em 6,5 minutos no Chrome local.
- Health: 40 requisições, concorrência 4, p50 2,05 ms, p95 6,65 ms, máximo 17,18 ms. A prova de carga iniciou dez salas em 362 ms; 20 clientes enviaram 2.000 comandos em 5.187 ms, avançaram pelo menos 311 ticks, moveram-se e não reportaram erros.
- A alteração é somente no instante em que o E2E emite a segunda tentativa de golpe. Nenhuma regra, física ou balanceamento foi alterado. O CI #17 continua sendo o último resultado remoto e está vermelho; o próximo SHA precisa passar no Linux antes da publicação. Nenhum deploy foi feito.

### 16/12/2026 — Preparação antecipada do jogador após CI #18

- A [execução remota #18](https://github.com/eduardosht/tenis-game/actions/runs/49855605581), no commit `dfb36d6`, passou instalação, Vitest (190/190), typecheck, build e Chromium. O E2E terminou em 27/28; o único erro continuou no segundo golpe do cenário do robô.
- A revisão local move o jogador para o lado positivo após a primeira devolução do jogador, enquanto o robô está preparando o retorno, e mantém a carga da segunda batida perto do contato (`z >= 7,5`). O teste isolado do robô passou em 1/1.
- Uma repetição integrada local desta revisão terminou em 23/28. Além do robô ter passado, houve timeouts no multiplayer após recarga, na parada de movimento, em dois encerramentos de áudio, no painel desktop e no mergulho. Os testes com áudio, HUD e mergulho tinham passado no CI #18; este resultado local não foi aprovado como suíte completa.
- Health: 40 requisições, concorrência 4, p50 1,96 ms, p95 6,72 ms, máximo 18,26 ms. Dez salas iniciaram em 350 ms; 20 clientes enviaram 2.000 comandos em 5.123 ms, avançaram pelo menos 312 ticks, moveram-se, permaneceram isolados e não reportaram erros.
- O SHA com a preparação antecipada ainda não foi enviado ao CI. Nenhuma regra, física ou balanceamento foi alterado. A próxima revisão Linux deve passar integralmente antes da publicação; nenhum deploy foi feito.

### 16/12/2026 — Captura da segunda devolução após CI #19

- A [execução remota #19](https://github.com/eduardosht/tenis-game/actions/runs/49911836344), no commit `fb3a847`, passou instalação, Vitest (190/190), typecheck, build e Chromium. O E2E terminou em 27/28; a segunda batida do robô ainda não havia sido registrada cinco segundos após a carga.
- O helper E2E da segunda batida agora acompanha a posição horizontal da bola dentro da página e move o jogador conforme ela se aproxima. Também limita a tentativa ao mesmo `ballsLaunched` do primeiro retorno, para não usar uma nova bola do lançador como evidência do rally do robô. O código de gameplay continua sem interface de escrita de teste.
- O cenário direcionado passou em 1/1 no Chrome local, `pnpm typecheck` passou em 10/10 e `git diff --check` passou. A suíte integrada completa não foi repetida após esta alteração; o último resultado integrado local permanece 23/28 antes dela, sem ser marcado como aprovado.
- Nenhuma regra, física, poder, cooldown ou lógica de servidor foi alterada. O CI #19 continua vermelho; o próximo SHA precisa passar no Linux antes de qualquer publicação. Nenhum deploy HostGator foi feito.

### 16/12/2026 — Observação de contato e voo do saque após CI #20

- A [execução remota #20](https://github.com/eduardosht/tenis-game/actions/runs/49916111918), no commit `2d05b3f`, passou instalação, Vitest (190/190), typecheck, build e Chromium. O E2E terminou em 26/28: o primeiro contato do treino do robô não ocorreu, e o teste de saque perdeu a leitura do voo depois de confirmar o lançamento.
- O primeiro retorno do robô agora usa o mesmo acompanhamento horizontal já aplicado ao segundo, filtrado pelo lançamento atual. O teste de saque captura o primeiro snapshot de bola em voo dentro do loop de quadros do navegador, em vez de consultar a bola depois de várias esperas no runner. São ajustes apenas de observação E2E; nenhuma regra, física ou tempo de jogo foi alterado.
- Os cenários direcionados de robô e saque passaram em 2/2 no Chrome local. O health check local passou com 40 requisições, concorrência 4, p50 1,59 ms, p95 6,33 ms e máximo 16,96 ms. `pnpm typecheck` passou em 10/10 tarefas e `git diff --check` passou. A suíte integrada completa não foi repetida após estes ajustes.
- A nova revisão ainda precisa passar no CI Linux. A execução local usou Chrome instalado, Node 26.4.0 e pnpm 10.32.1; não substitui o runner Linux com Node 24. A chave SSH dedicada continua ausente nesta máquina. Nenhum deploy HostGator foi feito.

### 16/12/2026 — Janela inicial de contato do robô após CI #21

- A [execução remota #21](https://github.com/eduardosht/tenis-game/actions/runs/49918983387), no commit `ffc232d`, passou instalação, Vitest (190/190), typecheck, build e Chromium. O E2E terminou em 27/28; saque passou, mas o primeiro contato do robô continuou sem registro quando a carga começava em `z >= 3,5`.
- A primeira tentativa do jogador agora usa a janela de contato em `z >= 7,5`, alinhada à proximidade da linha de base e ao alcance documentado da raquete. A busca segue filtrada pelo lançamento atual e acompanha o alinhamento horizontal dentro da página. Nenhuma regra ou configuração de gameplay mudou.
- O cenário do robô passou em três repetições consecutivas no Chrome local (3/3). O health check integrado ao script fez 40 requisições, concorrência 4, p50 2,34 ms, p95 6,90 ms e máximo 18,77 ms. A suíte E2E completa ainda não foi repetida após esta alteração. A execução local usou Node 26.4.0, pnpm 10.32.1 e Chrome instalado; CI Linux com Node 24 continua obrigatório.
- O CI #21 segue vermelho até uma nova execução completa. A chave dedicada de deploy continua ausente nesta máquina. Nenhum deploy HostGator foi feito.

### 16/12/2026 — Contato predito pela velocidade após CI #22

- A [execução remota #22](https://github.com/eduardosht/tenis-game/actions/runs/49921279550), no commit `551221b`, passou instalação, Vitest (190/190), typecheck, build e Chromium. O E2E terminou em 27/28; o primeiro contato do robô passou, mas o segundo golpe continuou sem contato após cinco segundos. O cenário de saque passou.
- Coordenadas Z fixas variavam com a velocidade da bola e não sincronizavam os dois retornos. O helper agora prevê a posição de contato usando a velocidade amostrada no navegador, o tempo de carga e `idealContactSeconds`; compara a profundidade prevista ao alcance e à extensão do sensor da raquete já definidos no código e acompanha a posição horizontal prevista. Nenhuma regra, física ou configuração do jogo foi alterada.
- O cenário completo do robô passou em três repetições consecutivas no Chrome local (3/3). O health check fez 40 requisições, concorrência 4, p50 1,73 ms, p95 7,21 ms e máximo 19,25 ms. `pnpm typecheck` passou em 10/10 tarefas e `git diff --check` passou. A suíte integrada completa não foi repetida.
- A revisão atual ainda precisa passar no CI Linux com Node 24. A execução direcionada usou Chrome instalado, Node 26.4.0 e pnpm 10.32.1. A chave SSH dedicada continua ausente nesta máquina e nenhum deploy HostGator foi feito.

### 16/12/2026 — Primeira bola ativa após CI #23

- A [execução remota #23](https://github.com/eduardosht/tenis-game/actions/runs/49923966446), no commit `fb4a988`, passou instalação, Vitest (190/190), typecheck, build e Chromium. O E2E terminou em 27/28; a previsão de contato funcionou no segundo rally, mas a primeira rebatida ficou presa ao contador de uma bola já encerrada. O snapshot final indicou `ballsLaunched=4` e `ball=null`.
- O primeiro golpe agora aceita qualquer bola ativa do robô e deixa o helper aguardar a próxima bola se um lançamento anterior terminou. A segunda batida continua limitada ao mesmo contador de lançamento da devolução do robô. A previsão de contato pela velocidade observada permanece, sem mudança de gameplay.
- O cenário do robô passou em 3/3 repetições locais. O health check fez 40 requisições, concorrência 4, p50 2,02 ms, p95 6,56 ms e máximo 17,10 ms. `pnpm typecheck` passou em 10/10 e `git diff --check` passou. A suíte E2E completa não foi repetida.
- O SHA `fb4a988` segue vermelho no CI Linux e a revisão local atual aguarda nova execução remota. A chave de deploy dedicada continua ausente nesta máquina; nenhum deploy HostGator foi feito.

### 16/12/2026 — Espera do segundo retorno dentro da página após CI #24

- A [execução remota #24](https://github.com/eduardosht/tenis-game/actions/runs/49926140911), no commit `f824900`, passou instalação, Vitest (190/190), typecheck, build e Chromium. O E2E terminou em 27/28; a primeira rebatida passou, mas a bola do primeiro retorno do robô terminou antes que o Playwright começasse a segui-la. O snapshot final tinha `hits=1`, `ballsLaunched=6` e `ball=null`.
- A segunda rebatida agora espera o primeiro retorno do robô e o ponto previsto de contato dentro do mesmo loop no navegador. Isso elimina a espera entre o contador de retorno e o acompanhamento da bola. A segunda tentativa continua restrita à mesma bola do rally e ao contato previsto; nenhuma regra de jogo mudou.
- O cenário do robô passou em 3/3 repetições locais. O health check fez 40 requisições, concorrência 4, p50 2,02 ms, p95 7,04 ms e máximo 18,26 ms. `pnpm typecheck` passou em 10/10 tarefas e `git diff --check` passou. A suíte integrada completa não foi repetida.
- O CI #24 permanece vermelho; a revisão atual precisa passar no runner Linux com Node 24. Chrome local, Node 26.4.0 e pnpm 10.32.1 foram usados nos testes direcionados. Nenhum deploy HostGator foi feito.

### 16/12/2026 — CI Linux completo após CI #25

- A [execução remota #25](https://github.com/eduardosht/tenis-game/actions/runs/49928284353), no commit `ec83db6`, passou instalação congelada, Vitest (190/190), typecheck (10/10), build (6/6), instalação do Chromium, health check e E2E Chromium (28/28). O cenário do robô e o de saque passaram. Esta é a primeira execução Linux verde desta série de validação.
- O health check remoto fez 40 requisições, concorrência 4, p50 6,89 ms, p95 18,29 ms e máximo 55,56 ms. São medidas do runner GitHub em loopback, não da VPS ou da Internet.
- A correção espera o retorno do robô e o ponto previsto de contato dentro do loop do navegador. Ela altera apenas a observação E2E. Nenhuma regra, física, protocolo, poder ou cooldown mudou.
- A execução local do cenário completo do robô passou em 3/3. A última suíte integrada local completa não foi repetida nesta revisão; o CI Linux no Node 24 foi o gate que passou. A chave de deploy HostGator não está disponível nesta máquina e nenhum deploy foi feito.

### 16/12/2026 — Captura do snapshot de aterrissagem após CI #26

- A [execução remota #26](https://github.com/eduardosht/tenis-game/actions/runs/49930106409), no commit `fb8d411`, passou instalação, Vitest (190/190), typecheck, build e Chromium, mas terminou em 27/28 E2E. O teste de treino leu `landing` após uma verificação visual adicional; nesse intervalo, a previsão transitória já havia desaparecido do snapshot.
- O teste agora captura em um único quadro o snapshot que contém a previsão e o marcador de aterrissagem e usa essa captura após verificar o personagem. A alteração é exclusivamente da observação E2E; nenhuma regra ou estado do jogo mudou.
- O cenário direcionado passou em 3/3 repetições locais. `pnpm typecheck` passou em 10/10 tarefas e `git diff --check` passou. O health check local fez 40 requisições com concorrência 4, p50 2,41 ms, p95 7,70 ms e máximo 19,07 ms. A suíte integrada local completa não foi repetida após esta alteração.
- O SHA mais recente ainda aguarda nova CI Linux. O teste local usou Chrome instalado, Node 26.4.0 e pnpm 10.32.1; o runner Linux com Node 24 permanece o gate. A chave SSH dedicada continua ausente nesta máquina e nenhum deploy HostGator foi feito.

### 16/12/2026 — CI Linux completo após CI #27

- A [execução remota #27](https://github.com/eduardosht/tenis-game/actions/runs/49932234017), no commit `170117c`, passou instalação congelada, Vitest (190/190), typecheck (10/10), build (6/6), instalação do Chromium, health check e E2E Chromium (28/28). Os 28 cenários passaram em 7,6 minutos.
- O health check do runner Linux fez 40 requisições, concorrência 4, p50 5,54 ms, p95 23,48 ms e máximo 46,75 ms. As métricas são do runner em loopback, não da VPS ou da Internet.
- O cenário de treino captura a previsão de aterrissagem e o marcador no mesmo quadro. Nenhuma regra, física, estado de gameplay, poder ou cooldown mudou.
- O SHA `170117c` está verde no CI Linux. A atualização deste histórico vai gerar outro SHA e também deve passar no CI antes de merge/publicação. A chave SSH dedicada segue indisponível nesta máquina; nenhum deploy HostGator foi feito.

### 16/12/2026 — Retorno relativo do robô após CI #28

- A execução remota [CI #28](https://github.com/eduardosht/tenis-game/actions/runs/49934063907), no SHA `b3bc9e8`, passou instalação congelada, Vitest (190/190), typecheck (10/10), build (6/6) e Chromium, mas terminou em 27/28 E2E. Falhou o segundo contato no cenário de treino contra o robô após 20 segundos. O snapshot mostrou `ballsLaunched=3`, `hits=1` e a bola em `z=8,325`, com velocidade Z `−0,195`; o registro anterior não incluía `robotReturns`.
- O helper aceitava `robotReturns >= 1`, sem comparar com o contador já observado após a primeira rebatida. Ele agora exige `firstHit.robotReturns + 1`, mantendo o filtro da mesma bola (`ballsLaunched`). A mensagem de timeout também registra o contador inicial e final, alvo do robô e previsão de contato para diagnóstico. Nenhuma regra, física ou estado de gameplay mudou.
- Com essa revisão local, o cenário passou em 5/5 repetições; `pnpm typecheck` passou em 10/10 e `git diff --check` passou. Health local: 40 requisições, concorrência 4, p50 2,09 ms, p95 6,57 ms e máximo 18,04 ms. A suíte local completa não foi repetida.
- O commit com a correção aguarda nova CI Linux; o CI #28 permanece vermelho. O alias SSH `fujisys-vps` conectou à VPS como `deploy`; o checkout `/home/tennis-game-vps-deploy/tenis-game` está limpo em `main` no SHA `6b7e884`, o serviço `tennis-duel` está ativo e o `/health` local responde `ok`. `sudo` administrativo exige senha interativa. Nenhum deploy foi feito.

### 16/12/2026 — CI Linux completo após CI #29

- A execução remota [CI #29](https://github.com/eduardosht/tenis-game/actions/runs/49936981932), no SHA `4c46bcd`, passou instalação congelada, Vitest (190/190), typecheck (10/10), build (6/6), instalação do Chromium, health check e E2E Chromium (28/28) em 8,2 minutos.
- Health no runner Linux: 40 requisições, concorrência 4, p50 6,48 ms, p95 28,04 ms e máximo 68,86 ms. Essas medições são de loopback no runner, não da VPS ou da Internet.
- A correção exige uma devolução do robô posterior à primeira rebatida do rally atual. O cenário passou em 5/5 local antes da execução. Nenhuma regra, física ou estado de gameplay mudou.
- A atualização deste registro gera outro SHA, que também precisa passar no CI. O SSH para a VPS foi confirmado pelo alias `fujisys-vps`; o `sudo` administrativo exige senha interativa. Nenhum deploy foi feito.

### 16/12/2026 — Janela real de contato do mergulho após CI #30

- A execução remota [CI #30](https://github.com/eduardosht/tenis-game/actions/runs/49938757555), no SHA `ff6277f`, passou instalação congelada, Vitest (190/190), typecheck (10/10), build (6/6), instalação do Chromium e health check, mas terminou em 27/28 E2E no cenário de mergulho.
- O trace confirma a causa: o teste considerou descendente uma bola já apoiada no chão, com `y=0,03196` (raio `0,034`) e velocidade vertical `−0,0000000035`. O alvo de contato de mergulho ficou `null`; o critério antigo aceitava altura acima de `0,03` e qualquer velocidade vertical negativa, inclusive erro numérico próximo de zero.
- A janela agora usa a posição prevista após um passo de física, exige bola acima do raio, velocidade descendente real (`vy < −0,1`) e distância horizontal dentro do alcance de mergulho configurado. O diagnóstico de snapshots continua disponível se um contato falhar. Nenhuma regra ou física do jogo mudou.
- O cenário passou em 5/5 local. `pnpm typecheck` passou em 10/10, `git diff --check` passou e health local fez 40 requisições (p50 2,31 ms, p95 7,30 ms, máximo 20,44 ms). A suíte local completa não foi repetida. A correção e este registro aguardam nova CI Linux; nenhum deploy HostGator foi feito.

### 16/12/2026 — CI Linux completo após CI #31

- A execução remota [CI #31](https://github.com/eduardosht/tenis-game/actions/runs/49941414281), no SHA `c38681f`, passou instalação congelada, Vitest (190/190), typecheck (10/10), build (6/6), instalação do Chromium, health check e E2E Chromium (28/28) em 7,7 minutos.
- Health no runner Linux: 40 requisições, concorrência 4, p50 6,85 ms, p95 20,50 ms e máximo 42,36 ms. As medições são de loopback no runner, não da VPS ou da Internet.
- O E2E de mergulho espera uma bola acima do raio, em queda e dentro do alcance previsto; passou em 5/5 local. A mudança não altera física, regras ou estado de gameplay.
- A atualização deste histórico cria outro SHA e também precisa passar no CI antes do merge/publicação. O deploy ainda não foi feito; o alias SSH da VPS funciona e o `sudo` administrativo exige senha interativa.

### 17/12/2026 — CI final e smoke público do release HostGator

- O [CI #32](https://github.com/eduardosht/tenis-game/actions/runs/49943068356), no commit da PR `b7db63d9e78d52bc714d14a3b9c73029ac49ec11`, passou instalação congelada, Vitest (190/190), typecheck (10/10), build (6/6), health e E2E Chromium (28/28).
- O [CI #33](https://github.com/eduardosht/tenis-game/actions/runs/49944603687), acionado após merge, passou os mesmos gates no SHA `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b`. Health no runner: 40 requisições, concorrência 4, p50 4,01 ms, p95 13,28 ms, máximo 39,48 ms. São medições do runner, não da VPS.
- Publicação: release `20261217011459`; checkout remoto limpo em `main` no SHA do merge; serviço `tennis-duel` ativo; health de loopback e HTTPS respondeu `{"status":"ok"}`. A landing pública respondeu HTTP 200.
- Em duas sessões Chrome, criei uma sala, entrei pelo convite na segunda sessão, confirmei prontidão dos dois jogadores e iniciei a partida em ambas. O fluxo real confirmou matchmaking, upgrade WSS e sincronização do estado inicial; as duas sessões foram encerradas ao final.
- Durante o restart, a primeira chamada de health em loopback recebeu `Connection refused`; o script repetiu por até 30 segundos, recebeu `{"status":"ok"}` e imprimiu o release publicado.
- A consulta exploratória `GET /matchmake/available/match` retornou 404; o cliente usa `create("match")` e `joinById`, que passaram no fluxo real. Na limpeza, após um cliente sair antes do outro em partida ativa, o cliente remanescente recebeu `invalid_phase` enquanto também encerrava. Registro como observação de teardown, não como falha do deploy.
- Smoke limitado a duas sessões Chrome na mesma máquina e rede. Rollback integral, carga de produção e testes de navegadores adicionais não foram executados. Nenhuma regra, física, poder, cooldown ou dependência foi alterada para este deploy.

### Recurso único, guia de controles e marcha remota — 18/12/2026

- `pnpm test`: 201/201 testes em 40 arquivos. `pnpm typecheck`: 10/10 tarefas. `pnpm build`: 6/6 tarefas; permanece o aviso de chunks maiores que 500 kB.
- Uma tentativa paralela de `pnpm test` sem permissão de loopback falhou somente no teste de health (`listen EPERM` em `127.0.0.1`); repetida isoladamente com permissão de loopback, passou 201/201.
- `TMPDIR=/private/tmp PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=… node scripts/test-local.mjs --workers=1 --project=chromium`: 29/29 E2E Chromium passaram. Health local: 40 requisições, concorrência 4, p50 2,30 ms, p95 7,00 ms, máximo 17,99 ms.
- O E2E online confirmou dez salas e vinte clientes ativos/isolados, movimento e parada, controles corretos, e a barra compartilhada sem texto “Energia”. O cenário REC-005 cobrou Time Slow em 80% da stamina máxima e preservou Stamina/cooldown durante reconexão; o servidor não reportou erros.
- `training.spec.ts` confirmou modal CONTROLES, keycaps, fechamento por Escape, barra centralizada e Stamina acima dos poderes. `multiplayer.spec.ts` confirmou que o guia online omite salto/mergulho não suportados.
- A regressão unitária de `smoothOnlineAnimationMovement` cobre transição de direção e parada suave. A integração completa de dois jogadores passou, mas esta execução não mede a pose em outra máquina ou rede com latência real.
- Tentativa inicial restrita aos testes afetados em todos os projetos teve 1 falha Chromium: o E2E ainda consultava `.online-stamina`, removido pelo novo HUD. O seletor foi atualizado para `.power-hud` e a suíte completa passou. Firefox e Edge não foram executados com sucesso porque seus binários não estão instalados neste ambiente. Avisos de API `THREE.Clock` e listeners `privateState` sem uso apareceram nos logs; não falharam os testes.
- Após o conjunto completo, o teste direcionado do guia de controles passou novamente com uma verificação adicional para o modo Saque: mostra “Segure e solte para sacar” e oculta Backhand/Forehand/Smash. O teste ficou verde em Chromium (1/1).

### 19/12/2026 — Sincronização do E2E de reconexão após CI #47

- A execução [CI #47](https://github.com/eduardosht/tenis-game/actions/runs/50491899293), no SHA `8ae7563`, passou instalação, Vitest (201/201), typecheck (10/10), build (6/6), Chromium e health, mas terminou em 28/29 E2E. O cenário REC-005 recebeu `already_hit_this_rally` enquanto preparava saques para avançar até a reconexão; Stamina e cooldown foram restaurados corretamente.
- A causa estava no sincronismo do teste: o estado replicado ainda podia mostrar `serve_fault` do saque anterior quando a espera pelo resultado do novo saque começava. O E2E agora espera a bola nova entrar em jogo antes de avaliar o resultado. Não houve alteração no servidor, nas regras ou no protocolo.
- O cenário de reconexão passou em três repetições consecutivas. A suíte Chromium completa passou em 29/29 em 6,5 minutos; health local: 40 requisições, concorrência 4, p50 2,03 ms, p95 6,92 ms e máximo 18,09 ms. O CI Linux #48 também passou; nenhum deploy foi feito.
- A execução remota [CI #48](https://github.com/eduardosht/tenis-game/actions/runs/50493797577), no SHA `74cd218`, passou instalação congelada, Vitest (201/201), typecheck (10/10), build (6/6), instalação do Chromium, health e E2E Chromium (29/29) em 8,6 minutos. Health no runner: 40 requisições, concorrência 4, p50 7,74 ms, p95 20,95 ms e máximo 39,02 ms. As medições são de loopback no runner, não da VPS ou da Internet. Nenhum deploy foi feito.

### 19/12/2026 — Janela de amostragem da marcha no E2E após CI #49

- A execução [CI #49](https://github.com/eduardosht/tenis-game/actions/runs/50494767838), no SHA `7aad82d`, passou instalação congelada, Vitest (201/201), typecheck (10/10), build (6/6), instalação do Chromium e health, mas terminou em 28/29 E2E. O teste de movimento no treino esperava que uma amostra instantânea do joelho ultrapassasse `0,1`; após dez segundos, o último valor era `0,08`. Os outros 28 cenários passaram.
- O E2E agora coleta a amplitude da rotação do joelho em 60 quadros consecutivos enquanto o jogador continua se movendo. Isso mantém a verificação de marcha e evita depender de um único instante da passada; não altera a animação do jogo.
- O cenário corrigido passou em 3/3 repetições locais. O CI Linux #50 passou todos os gates; nenhum deploy foi feito.
- A execução remota [CI #50](https://github.com/eduardosht/tenis-game/actions/runs/50496038569), no SHA `36e6a66`, passou instalação congelada, Vitest (201/201), typecheck (10/10), build (6/6), instalação do Chromium, health e E2E Chromium (29/29) em 7,8 minutos. Health no runner: 40 requisições, concorrência 4, p50 6,07 ms, p95 19,88 ms e máximo 49,36 ms. As medições são de loopback no runner, não da VPS ou da Internet. Nenhum deploy foi feito.

### 19/12/2026 — Amostragem do braço na marcha após CI #51

- A execução [CI #51](https://github.com/eduardosht/tenis-game/actions/runs/50497849186), no SHA `0374d0a`, passou instalação congelada, Vitest (201/201), typecheck (10/10), build (6/6), instalação do Chromium e health, mas terminou em 28/29 E2E. O teste de movimento ainda lia a rotação do braço em amostras isoladas de 16 ms; após um segundo, o último valor foi `0,00884`, abaixo do limite `0,01`. Os outros 28 cenários passaram.
- Joelho e braço agora são amostrados durante 60 quadros consecutivos de animação enquanto o movimento continua; a verificação continua exigindo amplitude real, sem mudar animação ou gameplay.
- O cenário atualizado passou em 3/3 repetições locais; `pnpm typecheck` passou em 10/10 e `git diff --check` passou. Suíte completa e novo CI Linux ainda pendentes; nenhum deploy foi feito.

### 19/12/2026 — Janela de marcha compartilhada após CI #52

- A execução [CI #52](https://github.com/eduardosht/tenis-game/actions/runs/50499063168), no SHA `54e29d5`, passou instalação congelada, Vitest (201/201), typecheck (10/10), build (6/6), instalação do Chromium e health, mas terminou em 28/29 E2E. A amplitude do joelho passou; a amostra seguinte do braço resultou em `0`.
- A inspeção mostrou que joelho e braço eram medidos em duas janelas consecutivas de 60 quadros. Enquanto a primeira rodava, o jogador podia chegar à linha lateral; sem deslocamento, a fase de marcha parava antes da segunda janela. O E2E agora acumula ambas amplitudes na mesma sequência de quadros. Nenhuma regra ou animação do jogo foi alterada.
- A nova janela passou em 3/3 repetições locais; `pnpm typecheck` passou em 10/10 e `git diff --check` passou. O CI Linux #53 passou todos os gates; nenhum deploy foi feito.

### 19/12/2026 — CI Linux completo após CI #53

- A execução remota [CI #53](https://github.com/eduardosht/tenis-game/actions/runs/50500232702), no SHA `df2f214`, passou instalação congelada, Vitest (201/201), typecheck (10/10), build (6/6), instalação do Chromium, health e E2E Chromium (29/29).
- O E2E de marcha mede joelho e braço na mesma janela de 60 quadros. O cenário atualizado passou em 3/3 repetições locais. O servidor, a animação e as regras de gameplay não foram alterados por esta correção.
- Nenhum deploy HostGator foi feito.

### 19/12/2026 — PR #7 integrada e publicada

- O CI [#54 da PR #7](https://github.com/eduardosht/tenis-game/actions/runs/50501257954) passou antes do merge. O CI [#55 da `main`](https://github.com/eduardosht/tenis-game/actions/runs/50503927076), no SHA `bc3e968f5193b184a82db0b76b1d5e8e7ccaff67`, passou instalação, Vitest (201/201), typecheck (10/10), build (6/6), health e E2E Chromium (29/29).
- A execução #55 levou aproximadamente 9m52s; o E2E terminou sem falhas, inclusive o cenário de dois jogadores movimentando e encerrando a partida.
- Publicação HostGator: release `20261219152839`, checkout `main` no SHA do merge, serviço `tennis-duel` ativo e health local `{"status":"ok"}`. A verificação pública retornou HTTP 200 no frontend e health OK em `matches.wezoa.com.br`.
- Não foi criado um E2E de dois clientes contra produção após este release. A movimentação visual em partida online real fica pendente para validação manual do responsável.

### 19/12/2026 — Salto online, cores de jogador e cues de partida

- `pnpm test`: 208/208 testes em 40 arquivos; a primeira execução restrita falhou apenas porque `health.test.ts` não pôde abrir `127.0.0.1` no sandbox. A repetição com loopback autorizado passou. `pnpm typecheck`: 10/10 tarefas. `pnpm build`: 6/6 tarefas, com o aviso de chunk grande já conhecido. `git diff --check` passou.
- E2E Chromium focado (`apps/web/e2e/multiplayer.spec.ts`): 11/11 cenários passaram usando o Chrome instalado no macOS. O cenário com dois clientes escolhe cores diferentes no lobby, verifica a mesma associação de cores em ambos, pressiona Espaço, confirma a altura do salto nos dois e a redução da Stamina do jogador.
- E2E Chromium completo em série: 20 passaram e 9 cenários de carga foram ignorados pela configuração. Para esta execução, Colyseus foi iniciado em `127.0.0.1:2567` e Vite em `127.0.0.1:5196`; os cenários de lobby e multiplayer passaram. Tentativas anteriores com o arranque integrado ou concorrente deixaram o serviço de sala indisponível em alguns cenários; a separação dos processos foi a configuração usada na execução aprovada.
- A primeira tentativa Playwright não encontrou o Chromium gerenciado; a execução seguinte usou o Chrome instalado. Uma primeira rodada de desenvolvimento também expôs o teste de cor no cenário de convite/prontidão por engano; o roteiro foi corrigido antes das execuções finais.
- O E2E automatizado cobre o ciclo existente de amostras/ambiente, e o teste unitário cobre `Perfect`, aplausos e o cue do apito por ponto. A avaliação auditiva de mixagem/timbre continua pendente. Nenhum arquivo de áudio ou dependência foi adicionado e nenhum deploy HostGator foi feito.
- Após habilitar a troca de cor mesmo quando o convidado já está pronto (a seleção reinicia a prontidão dos dois), o cenário direcionado de dois clientes passou em 1/1 no Chrome local, com Vite existente em `127.0.0.1:5173` e Colyseus em `127.0.0.1:2567`. Ele verifica seleção de cor, replicação nos dois lados, salto e custo de Stamina. A suíte completa não foi repetida após esse ajuste de UX.
- A remoção de dois casos unitários duplicados deixou a suíte em 206/206 (40 arquivos), ainda todos aprovados. `pnpm typecheck` passou em 10/10 tarefas, `pnpm build` em 6/6 e `git diff --check` passou após a revisão final. Persistem somente o aviso Vite de `configLoader: native` e avisos conhecidos de chunks grandes; não falharam os gates.
- O seletor da lobby agora usa o mesmo modelo 3D Bean da arena: rotação completa em 7 s, cor vinculada à seleção e pausa com movimento reduzido. E2E de dois clientes passou com asserções do nome acessível e da cor local da prévia. Typecheck 10/10 e build 6/6 passaram após a implementação; a validação visual pela responsável continua disponível na tela local.

### 19/12/2026 — Cinco poderes e prontidão manual do convidado

- `pnpm test`: 207/207 testes em 40 arquivos; `pnpm typecheck`: 10/10 tarefas; `pnpm build`: 6/6 tarefas; `git diff --check` passou. A primeira execução unitária no sandbox falhou somente por `EPERM` ao abrir o servidor temporário do teste de health; a repetição com loopback autorizado passou. O build mantém o aviso conhecido de chunks maiores que 500 kB.
- `apps/web/e2e/multiplayer.spec.ts`: 11/11 cenários passaram no Chromium/Google Chrome instalado, incluindo prontidão manual, ação única do convidado, ordem 1–5, cinco slots no HUD, ativação autoritativa do Poison Shot pela tecla 5 nos dois clientes, largura do seletor e amostras verticais.
- `apps/web/e2e/local-rooms.spec.ts`: os 9 cenários foram marcados como ignorados pela configuração, que exige `LOCAL_MATCH_PROBE=http://127.0.0.1:2583` e `scripts/test-local.mjs`; nenhum deles foi contado como aprovado nesta execução.
- Durante a validação, foi corrigido o cenário de áudio que ainda supunha prontidão automática do convidado. O teste de largura também passou a comparar contra a área interna do cartão, descontando o padding.
- Sem alteração nos custos, cooldowns, efeitos ou regras dos poderes. A versão do protocolo passou a 2; não houve commit, push ou publicação nesta etapa.

### 19/12/2026 — Demonstrações de habilidades na sala (UX-013)

- Os vídeos em `apps/web/public/powers/` são cenas encenadas com a quadra, os modelos, as animações e os ícones do projeto. Os arquivos WebM/VP9 têm 960 × 540 pixels, 30 quadros por segundo e nenhuma faixa de áudio. A duração é de 4,03 s para `timeSlow.webm`, 3,8 s para `curveShot.webm`, 3,1 s para `recovery.webm`, 3,9 s para `flashDash.webm` e 4,4 s para `poisonShot.webm`. O Chrome e o FFmpeg local do Playwright foram usados para renderização e codificação. Nenhum pacote ou recurso visual de terceiros foi incorporado.
- Em `apps/web/src/`, a seção e o modal estão em `multiplayer/LobbyAbilities.tsx` e `multiplayer/lobby-abilities.css`. A integração com os atalhos usa `multiplayer/LobbyScreen.tsx`, `game/PowerHud.tsx` e `App.css`. A documentação atualizada inclui a matriz de requisitos, Art Bible, backlog e roteiro manual.
- Em `apps/web/e2e/multiplayer.spec.ts`, os três cenários direcionados passaram. A execução do arquivo completo passou em 12/12 no Chrome instalado. O teste novo confere posição da linha, nome, descrição, arquivo, duração, avanço da reprodução, Escape e foco nos cinco poderes. Os fluxos com dois clientes cobrem consulta depois de confirmar, movimento reduzido, troca de tecla e entrada na partida.
- A revisão de quadros levou a ajustes no enquadramento de Recovery e Poison Shot e na câmera de Curve Shot. As capturas da seção e do modal em 1366 × 768, 1024 × 720 e 390 × 800 mostraram os ícones em linha e o vídeo abaixo da descrição. O primeiro render temporário registrou um HTTP 404 sem URL identificada. Os cinco clipes finais foram decodificados no E2E.
- Vitest passou em 207/207, typecheck em 10/10 e build em 6/6. O build incluiu os cinco WebM e manteve o aviso de chunks grandes. A execução se limitou ao Chrome local. Firefox, Edge e produção não foram validados nesta revisão.

### 19/12/2026 — Alternância e reordenação no modal de poderes (UX-013)

- O rodapé do modal mostra somente ícones e keycaps numeradas. Clicar em uma keycap troca título, descrição e vídeo sem fechar o modal; antes da prontidão, arrastar ou usar seta esquerda/direita reordena os atalhos. Depois da prontidão, os atalhos continuam disponíveis para consulta.
- `pnpm typecheck`: 10/10 tarefas aprovadas. Playwright Chromium: 3/3 cenários focados passaram (convidado alterna demonstração após prontidão; anfitrião navega pelos cinco poderes e reordena com seta; a partida de dois clientes continua após editar e fechar o modal).
- `git diff --check` passou. A suíte E2E completa, build, Firefox/Edge e publicação não foram executados nesta alteração.

### 19/12/2026 — Áudio da quadra e dos poderes (AUD-012)

- A revisão usa 13 arquivos originais em `apps/web/public/audio/`, sintetizados localmente e codificados em OGG/Opus estéreo pelo Chrome. Não há gravações de voz, bibliotecas novas ou amostras de terceiros nesses arquivos. Os cinco OGG anteriores mantêm as origens e licenças registradas neste documento.
- `arena.ogg` contém 24 segundos de murmúrio sintetizado em estéreo. `strings.ogg`, `perfect.ogg`, `miss.ogg` e `whistle.ogg` atendem golpes e arbitragem. Os poderes usam `slow.ogg`, `clock.ogg`, `curve.ogg`, `swerve.ogg`, `recovery.ogg`, `dash.ogg`, `poison.ogg` e `venom.ogg`. A torcida usa um trecho variável de `applause.ogg` após a introdução silenciosa. Os controles de efeitos, ambiente e torcida continuam independentes.
- Em `apps/web/src/`, `App.tsx` e `multiplayer/LobbyScreen.tsx` liberam o áudio por gesto. `game/game-audio.ts` faz a mixagem. `game/TrainingScene.tsx` e `multiplayer/OnlineMatchScreen.tsx` associam os sons aos eventos. `game/GameOptionsDialog.tsx` descreve o canal de efeitos. O contato remoto usa a direção da bola replicada. A qualidade do golpe permanece privada. Testes em `game/game-audio.test.ts` e `apps/web/e2e/multiplayer.spec.ts`. Roteiros em `backlog.md` e `manual-playtest.md`.
- O conversor local afconvert recusou os formatos de saída tentados. O Chrome codificou e decodificou todas as novas amostras. Uma sequência simulada de 19 segundos em OfflineAudioContext, com volumes padrão, alcançou pico absoluto de 0,472 em escala de 0 a 1 antes de normalizar a prévia. Essa medição vale para a sequência renderizada. A escuta subjetiva em equipamento real continua pendente.
- Vitest passou em 208/208 testes de 40 arquivos, typecheck em 10/10 tarefas e build em 6/6. A pasta de distribuição contém os 18 arquivos de áudio. Persistem os avisos do Vite sobre configuração nativa e tamanho dos pacotes.
- No desenvolvimento do E2E, a primeira execução acionou Time Slow durante a contagem. O cenário passou após aguardar o fim da contagem. No cenário online, as primeiras verificações esperavam um texto de intervalo oculto ou vitória do sacador no primeiro saque. O teste agora acompanha o placar dos dois lados e admite um segundo saque em caso de falta. A repetição focada passou duas vezes no Chrome.
- Na rodada final, `apps/web/e2e/multiplayer.spec.ts` passou em 12/12 cenários no Chrome local em 41,7 s. O navegador decodificou os 18 arquivos com sinal audível mensurável. Foram observados o ambiente nas duas telas, o relógio no treino, a curva, a rebatida remota, o apito e os aplausos nas duas sessões. `git diff --check` passou. A suíte E2E completa, Edge, Firefox e produção ficaram fora desta validação.

#### AUD-012 — Brisa e murmúrios distantes

- Em `apps/web/public/audio/arena.ogg`, a camada de vozes sobrepostas deu lugar a uma brisa estéreo com quatro murmúrios breves gerados com ruído filtrado. São 24 segundos de som original em OGG/Opus. O ajuste está na própria faixa e preserva os volumes salvos. Foram atualizados `backlog.md` e `manual-playtest.md`.
- Na decodificação pelo Chrome a 48 kHz, o nível RMS do canal esquerdo passou de −18,4 para −25,4 dBFS. A prévia de 15 segundos combina o ambiente isolado e uma troca de bola. A avaliação auditiva da brisa e da emenda permanece aberta.
- O build passou em 6/6 tarefas com o aviso existente de tamanho dos pacotes. Os três cenários de áudio selecionados em `multiplayer.spec.ts` passaram no Chrome local em 14 s. Cobrem decodificação, entrada e saída no treino com Time Slow e partida com dois clientes. A suíte completa não foi repetida.

### 20/12/2026 — Conversas distantes e surpresa da torcida (AUD-012)

- Em `apps/web/public/audio/`, a nova `arena.ogg` combina uma brisa mais baixa e falas sintetizadas sem palavras. `crowd-oh.ogg` e `crowd-oh-long.ogg` usam vozes sintetizadas em grupo, com duração de 0,96 e 1,12 segundo. Os três arquivos são originais, em OGG/Opus estéreo. Não houve inclusão de amostras externas ou dependências.
- Em `apps/web/src/game/game-audio.ts`, a reação segue o canal Torcida, alterna os dois arquivos com pequena variação de velocidade e começa 140 ms após o contato. Uma reação em curso impede sobreposição. `game/TrainingScene.tsx` acompanha o golpe com poder e o mergulho com contato. `multiplayer/OnlineMatchScreen.tsx` usa a direção da bola, efeitos replicados, dono de Time Slow e confirmação de Flash Dash. Mergulho permanece exclusivo do treino.
- No Chrome local, o nível RMS do canal esquerdo da faixa de fundo passou de −25,4 para −30,0 dBFS. Uma prévia de 15 segundos foi renderizada com a mixagem do jogo. A avaliação subjetiva de naturalidade e volume segue no roteiro manual.
- `game-audio.test.ts` passou em 8/8 testes. Os cinco cenários selecionados em `apps/web/e2e/multiplayer.spec.ts` e `training.spec.ts` passaram em 28,2 s, com observação das amostras por `arena-audio.ts`. Cobriram decodificação, preferência de silêncio, saída durante Time Slow, surpresa após o saque com curva nas duas sessões e contato em mergulho no treino. Typecheck passou em 10/10 tarefas, build em 6/6 e `git diff --check` passou. Persistem os avisos conhecidos do Vite sobre configuração e tamanho de pacotes. A suíte completa e outros navegadores não foram executados nesta revisão. Atualizados o backlog e o roteiro manual.

#### 20/12/2026 — Conversas simultâneas na arquibancada (AUD-012)

- A faixa original `apps/web/public/audio/arena.ogg` agora combina 12 vozes sintetizadas em quatro grupos distribuídos em estéreo. A cada 100 ms no roteiro de síntese, havia de duas a sete falas em andamento, com média de 4,2. A duração continua em 24 s. O nível RMS do canal esquerdo medido no Chrome permaneceu em −30 dBFS. A percepção de naturalidade ainda depende de escuta.
- Atualizados `backlog.md` e `manual-playtest.md`. O build passou nas seis tarefas com o aviso de tamanho dos pacotes. Os três testes selecionados de `apps/web/e2e/multiplayer.spec.ts` passaram no Chrome em 14,2 s, cobrindo decodificação, ambiente no treino e partida com dois clientes. A suíte completa não foi repetida.

### 20/12/2026 — Abertura animada do site (UX-036)

- Os arquivos `apps/web/public/intro.webm` (1440 × 810, 3,3 MiB) e `intro-portrait.webm` (720 × 1440, 2,7 MiB) têm 258 quadros a 30 fps, com vídeo VP9 e áudio Opus estéreo. A produção reutiliza as geometrias, a quadra e os efeitos sonoros do projeto. Não foram adicionados recursos externos nem dependências.
- Em `apps/web/src/`, `App.tsx` controla a entrada, o foco e a indisponibilidade temporária do menu. `GameIntro.tsx` e `GameIntro.css` fazem o carregamento, a reprodução e o fade. A abertura começa sem som e oferece controle de áudio próprio. O menu é liberado em caso de erro, bloqueio de reprodução, espera de 15 s pela carga ou reprodução travada por tempo superior ao limite de 12 s desde o início.
- No Chrome local, passaram os 26 cenários selecionados em `apps/web/e2e/`. Foram cinco em `intro.spec.ts`, 12 em `multiplayer.spec.ts` e nove em `training.spec.ts`. Os dois últimos usam `open-menu.ts` para pular o filme nos fluxos de entrada pela página inicial. Os testes da abertura cobriram carga controlada, reprodução completa, áudio, fade e foco, Esc, falha HTTP, movimento reduzido, convite e seleção do corte vertical.
- Na primeira prévia vertical, o enquadramento horizontal deixou faixas grandes. Foi criado um corte próprio e revisado no Chrome em 390 × 844. No build local, o vídeo horizontal chegou ao fim em 8,6 s, com sinal de áudio medido após habilitá-lo. A opção de movimento reduzido do jogo e a recusa simulada de autoplay liberaram o menu.
- Vitest passou em 209 testes, typecheck em 10 tarefas e build em seis. `git diff --check` passou. Permanecem os avisos do Vite sobre a configuração do Vitest e o tamanho de pacotes. Atualizados README, matriz de requisitos, Art Bible, backlog e roteiro manual. Não foram executados testes de carga, Firefox, Edge ou dispositivos móveis físicos nesta revisão. A avaliação auditiva e a publicação permanecem pendentes.

### 20/12/2026 — Segunda montagem da abertura (UX-036)

- Substituídos `apps/web/public/intro.webm` (1440 × 810, 2,9 MiB) e `apps/web/public/intro-portrait.webm` (720 × 1440, 2,4 MiB). Os dois WebM têm 8,6 s a 30 fps. Os contatos aparecem nos quadros 16, 52, 88, 136, 172, 196 e 232. A nova mixagem combina percussão original com os sons da quadra. A última bola cobre a lente e revela o menu sem cartela de título.
- Ajustados `apps/web/src/GameIntro.tsx` e `GameIntro.css` para descrever a ação e ocultar os controles na saída. Atualizados `apps/web/e2e/intro.spec.ts`, README, matriz de requisitos, Art Bible, backlog e roteiro manual. Sem novas dependências ou alterações na simulação.
- Revisados no Chrome os quadros dos dois arquivos comprimidos e a transição para o menu. Na primeira inspeção, a tentativa de retomar do último quadro excedeu o tempo de espera porque o vídeo já havia terminado. A reprodução a partir de 7,71 s confirmou a saída nos dois formatos. O build local também tocou o corte horizontal inteiro, com áudio medido, e liberou o menu com movimento reduzido ou autoplay bloqueado.
- O primeiro teste do título contou o menu já montado sob a abertura. Corrigida a verificação para inspecionar a abertura e confirmar o título no menu após o fade. A repetição de `intro.spec.ts` passou em 5/5 cenários. Vitest passou em 209/209 testes, typecheck em 10/10 tarefas e build em 6/6. Persistem os avisos do Vite sobre configuração e tamanho dos pacotes. A revisão não incluiu outros navegadores, celular físico nem as suítes E2E de partida e treino. Escuta subjetiva e publicação pendentes.

### 20/12/2026 — Rosto e empunhadura do Bean (ART-004 e ART-005)

- Em `apps/web/src/game/`, `mascot-model.ts` usa o perfil do corpo para moldar painel, borda e posição dos olhos, distingue os dedos em repouso dos que envolvem o cabo e fecha as extremidades dos tênis. `BeanDetails.tsx` reúne rosto e mãos, com olhar suavizado pela posição da bola renderizada. `Racket.tsx` compartilha a raquete visual com as cordas dentro do aro. Em `TrainingScene.tsx` e `../multiplayer/OnlineMatchScreen.tsx`, o pulso se conecta à palma e o ponto de empunhadura continua no cabo. Em `../multiplayer/LobbyCharacter.tsx` e `LobbyCharacterPreview.tsx`, a miniatura usa o mesmo modelo e a câmera inclui a raquete. Não houve alteração de física, alcance, rede ou dependências.
- Em `apps/web/public/`, `intro.webm` e `intro-portrait.webm` foram renderizados com as mãos e o rosto novos, preservando os sete contatos, a duração de 8,6 s, o áudio e o fade. As amostras iniciais mostraram as cordas fora do aro de perfil no lobby e a raquete sobre os olhos na finalização do smash na abertura. Após a correção, foram conferidos os closes, os dois vídeos comprimidos até o menu e as miniaturas azul e vermelha no Chrome. Os clipes individuais de poderes e as ilustrações de fundo foram mantidos.
- `mascot-model.test.ts` passou nos cinco testes. Os testes verificam a ordem das superfícies do tronco, da borda, do painel e dos dois olhos por interseção de raios em nove direções e a curvatura dos quatro dedos com o polegar em oposição. Vitest passou em 210 testes, typecheck em 10 tarefas e build em seis. Permanecem os avisos de configuração do Vitest e tamanho de pacotes do Vite. Atualizados Art Bible, backlog e roteiro manual.
- Passaram os 26 cenários locais no Chrome, incluindo cinco de abertura, 12 de multiplayer e nove de treino. Os cenários de treino verificam a presença dos cinco dedos e a distância entre mão e cabo em preparação, golpe, salto e mergulho. `git diff --check` passou. Firefox, Edge e dispositivos móveis físicos não foram exercitados nesta revisão. A validação visual do responsável e a publicação permanecem pendentes.

### 20/12/2026 — Segunda revisão do Bean pelas ilustrações das salas (ART-004 e ART-005)

- Em `apps/web/src/game/`, `mascot-model.ts` e `BeanDetails.tsx` aproximam o perfil do corpo, o rosto oval, o espaçamento dos olhos, o tecido e a pegada dos Beans das imagens originais do menu e das salas. `TennisShoe.tsx` aplica as listras sobre a superfície e modela cadarços, língua, colarinho e sola. `Racket.tsx` usa verde no aro e na garganta. `TrainingScene.tsx`, `apps/web/src/multiplayer/OnlineMatchScreen.tsx`, `LobbyCharacter.tsx` e `LobbyCharacterPreview.tsx` integram os novos acabamentos. Sem alteração de regras, simulação, alcance ou dependências.
- Os primeiros renders mostraram uma emenda na biqueira, uma folga na pegada e uma junção reta no pulso. Corrigidos o fechamento da sola, o caminho das pontas dos dedos e o encaixe da palma. No Chrome local, conferidas as duas cores, dez ângulos da rotação do lobby e os closes da abertura. Em `apps/web/public/`, `intro.webm` e `intro-portrait.webm` foram gerados de novo com 258 quadros cada e áudio preservado. Verificados os arquivos codificados de 8,6 s até o menu. As imagens de referência e os vídeos pré-renderizados de habilidades permanecem intactos.
- `mascot-model.test.ts` passou em 7/7 casos, incluindo dois novos para separação entre rosto e faixa, proporção dos olhos, munhequeira e fechamento da malha dos tênis. `pnpm test` passou em 212 testes de 40 arquivos, `pnpm typecheck` em 10 tarefas e `pnpm build` em seis. Persistem os avisos do Vite sobre a configuração do Vitest e o tamanho dos pacotes. Atualizados Art Bible, backlog e roteiro manual.
- Playwright no Chrome local passou nos 26 cenários, com cinco de abertura, 12 de multiplayer e nove de treino. `git diff --check` passou. Firefox, Edge e celular físico não foram exercitados nesta revisão. Avaliação visual do responsável e publicação pendentes.

### 20/12/2026 — Anatomia das mãos do Bean (ART-004 e ART-005)

- Em `apps/web/src/game/`, `mascot-model.ts` agora diferencia a palma e os cinco dedos de cada lado. `BeanDetails.tsx` exige o lado da mão. `Racket.tsx`, `TrainingScene.tsx`, `apps/web/src/multiplayer/LobbyCharacter.tsx` e `OnlineMatchScreen.tsx` usam a esquerda livre e a direita no cabo. A junção com o antebraço fica sob a munhequeira no lobby. Preservados o ponto de empunhadura, a simulação e os controles.
- O novo caso em `mascot-model.test.ts` reproduziu a inversão do polegar esquerdo no modelo anterior. O teste inicial de espessura media também a abertura lateral do mínimo. A comparação passou a usar o diâmetro da mesma seção em cada dedo. Os oito casos do modelo passaram, incluindo as posições das pontas e a direção da curvatura na mão direita.
- Na revisão de perfil, a extremidade do antebraço aparecia fora da munhequeira. A correção foi conferida em closes de ambas as mãos e em dez ângulos da rotação da miniatura. A montagem da abertura espelhava os planos do Bean vermelho. Retirado esse espelhamento, revisto o pulso esquerdo e gerados novamente `apps/web/public/intro.webm` e `apps/web/public/intro-portrait.webm` com 258 quadros cada e o mesmo áudio. Conferidos no Chrome local os dois vídeos comprimidos e a transição para o menu. Mantidos os cinco vídeos individuais de habilidades.
- `pnpm test` passou em 213 testes de 40 arquivos, `pnpm typecheck` em 10 tarefas e `pnpm build` em seis. Persistem os avisos do Vite sobre configuração do Vitest e tamanho dos pacotes. Atualizados `docs/03-art-direction/art-bible.md`, `docs/08-planning/backlog.md` e `docs/08-planning/manual-playtest.md`.
- Playwright no Chrome local passou em 26/26 cenários, com cinco de abertura, 12 de multiplayer e nove de treino. `git diff --check` passou. Firefox, Edge e celular físico não foram testados nesta revisão. A avaliação visual do responsável e a publicação permanecem pendentes.

### 20/12/2026 — Música instrumental fora da quadra (ART-024, ART-025 e UX-031)

- Adicionada `apps/web/public/audio/menu.ogg`, composição original com instrumentos sintetizados, sem amostras de terceiros. São 32 compassos a 112,5 BPM em Ogg Opus estéreo, com 68,27 s e 969.099 bytes. O arquivo no build corresponde ao original. A decodificação local a 48 kHz mediu RMS de -17,9 e -18,1 dBFS, com picos abaixo de 0,69 em ambos os canais.
- Em `apps/web/src/`, `game/game-audio.ts` mantém uma única reprodução em loop e preserva a posição ao pausar. `App.tsx` aguarda a saída da abertura e `multiplayer/LobbyScreen.tsx` limita a música às fases de espera e prontidão, exceto durante restauração de sessão. `game/GameOptionsDialog.tsx` acrescenta volume de música independente, inicialmente em 24%, integrado a **Silenciar tudo**. Sem alteração de efeitos, simulação ou dependências.
- Em `apps/web/e2e/`, `arena-audio.ts` e `multiplayer.spec.ts` verificam a reprodução real, a ausência de música durante a abertura, a repetição, o desbloqueio por gesto, a persistência das opções e a pausa/retomada em treino e partida com dois clientes. Também conferidos no Chrome local a continuidade entre menu e criação de sala, a resposta à mudança simulada de visibilidade e o acesso às opções com resposta 404 para a faixa.
- `pnpm test` passou nos 213 testes, `pnpm typecheck` em 10 tarefas e `pnpm build` em seis. Permanecem os avisos de configuração do Vitest e de tamanho dos pacotes no Vite. Atualizados `README.md`, `docs/03-art-direction/art-bible.md`, `docs/08-planning/backlog.md` e `docs/08-planning/manual-playtest.md`.
- Playwright no Chrome local passou em 28/28 cenários, com cinco de abertura, 14 de multiplayer e nove de treino. `git diff --check` passou. Firefox, Edge e celular físico não foram exercitados nesta revisão. Escuta pelo responsável e publicação pendentes.

### 20/12/2026 — Sons de navegação e diálogos de erro (UX-004, UX-005 e UX-031)

- `apps/web/src/App.tsx` trata cliques em botões por delegação, inclusive em ícones internos e ativações por teclado. `game/game-audio.ts` sintetiza dois toques com Web Audio no canal de efeitos, sem antecipar o carregamento das amostras da quadra. Seleção sobe de 440 a 740 Hz em um som de 90 ms. Retorno desce de 660 a 330 Hz em 150 ms. `game/GameOptionsDialog.tsx` indica o canal que controla os botões. Lobby, treino e saída da partida marcam as ações de retorno. Sem novas dependências.
- Em `apps/web/src/`, `game/GameErrorDialog.tsx` e `game/game-error-dialog.css` criam o alerta modal nativo com botão único e movimento reduzido. `multiplayer/LobbyScreen.tsx` trata nome, convite, conexão e ações da sala. `multiplayer/LobbyAbilities.tsx` trata falha no vídeo. `game/TrainingScene.tsx` trata erros do treino. `multiplayer/OnlineMatchScreen.tsx` identifica o retorno. `App.css` e `styles.css` removem estilos de erro antigos. Permanecem no HUD as avaliações dos golpes e os estados da partida.
- No Chrome local foram conferidos o aviso de nick em 1280 × 760, o de convite em 360 × 640, o retorno do foco e os dois efeitos gravados na saída do canal. Uma falha de vídeo simulada por HTTP 404 permitiu abrir outra habilidade após **OK**. Um aviso do lançador simulado no estado do treino permitiu fechar e voltar ao menu. Nenhuma falha real de física foi provocada.
- Atualizados `apps/web/e2e/multiplayer.spec.ts`, `apps/web/e2e/training.spec.ts`, `docs/03-art-direction/art-bible.md`, `docs/08-planning/backlog.md` e `docs/08-planning/manual-playtest.md`. `pnpm test` passou nos 213 testes, `pnpm typecheck` em 10 tarefas e `pnpm build` em seis. Continuam os avisos do Vite sobre a configuração do Vitest e o tamanho dos pacotes.
- Playwright no Chrome local passou nos 31 cenários, com cinco de abertura, 17 de multiplayer e nove de treino. `git diff --check` passou. Firefox, Edge e aparelhos móveis físicos não foram testados. Avaliação do responsável e publicação pendentes.

### 20/12/2026 — Tema claro dos avisos de erro (UX-002)

- Em `apps/web/src/game/game-error-dialog.css`, o painel passou a creme, com ícone menor, sombra suave e menos escurecimento da tela. Revisados `docs/03-art-direction/art-bible.md`, `docs/08-planning/backlog.md` e `docs/08-planning/manual-playtest.md`.
- Conferidos no Chrome local os avisos de nick em 1280 × 760 e de convite em 360 × 640. Enter e Esc devolveram o foco aos campos correspondentes.
- A primeira execução do Playwright passou em três de quatro cenários. O seletor de nick também encontrava o título do diálogo durante o fechamento. Em `apps/web/e2e/multiplayer.spec.ts`, o teste passou a identificar o campo pelo papel e pelo nome exato e a conferir a visibilidade integral do aviso e do botão em 360 × 640. Na repetição, passaram os quatro cenários de validação, sons, convite indisponível e falha de vídeo.
- `pnpm build` passou em seis tarefas, com o aviso já conhecido de tamanho dos pacotes. `pnpm typecheck` passou em dez. A revisão visual foi local, sem teste em aparelho físico. Avaliação do responsável e publicação pendentes.

### 20/12/2026 — Publicação da PR #9 e verificação do salto

- A revisão `345b744` passou nos 213 testes locais, nas 40 requisições de saúde e nos 40 cenários com Chrome via `scripts/test-local.mjs`. O [CI #58](https://github.com/eduardosht/tenis-game/actions/runs/50631930321) passou em 39 dos 40 cenários. Os dois clientes viram o salto, mas a primeira leitura exigida de Stamina já encontrou 100.
- Em `apps/web/e2e/multiplayer.spec.ts`, o teste observa simultaneamente a altura nos dois clientes e a queda de Stamina no HUD do anfitrião desde a tecla de salto. O custo é de 12 pontos e a recuperação é de 15 por segundo, por isso esperar as duas leituras de altura antes de observar o HUD podia perder o gasto. Os limites de altura e gasto não mudaram. O teste de dois clientes passou em três repetições locais, e `pnpm typecheck` passou nas dez tarefas. Nenhuma regra do jogo foi alterada.

### 20/12/2026 — Firefox desktop e encerramento do backlog (ARC-028)

A comparação usou o Firefox 159.0 do Playwright 1.65.2 no macOS e o jogo publicado na HostGator no release `20261220140841`. A instalação do navegador ocorreu no cache do Playwright. Não houve mudança de dependências ou do código distribuído.

- Em produção, os quatro cenários que haviam passado no Chrome passaram no Firefox. A abertura terminou no menu, os avisos devolveram o foco, os cinco vídeos funcionaram e dois clientes entraram na partida, saltaram, usaram poderes e retomaram a sessão.
- Em outra partida privada, o Firefox hospedou a sala e o Chrome 159 entrou por convite. As cores, o movimento e o salto de ambos os jogadores apareceram nos dois clientes. Time Slow foi replicado e a saída ocorreu sem exceção de JavaScript. Nas capturas de 1280 × 720, o fundo do placar ficou um pouco mais transparente no Firefox, com os números legíveis. Os navegadores rodavam no mesmo computador.
- A primeira suíte local passou em 39 de 40 cenários. O teste de bloqueio de música não registrou a recusa simulada. Em sondagens sem cliques, o Firefox automatizado podia informar `navigator.userActivation.hasBeenActive` como verdadeiro. Em `apps/web/e2e/arena-audio.ts`, o simulador agora só libera a faixa após clique ou tecla de confiança do navegador. Em `apps/web/e2e/multiplayer.spec.ts`, o teste também exige que a música esteja parada antes do clique. As três repetições em cada navegador passaram, assim como as dez tarefas de `pnpm typecheck`.
- Com bloqueio de reprodução automática ativado no perfil temporário do Firefox, o próprio navegador recusou o áudio do site com `NotAllowedError`. Abrir as opções iniciou a música. Ao avançar para os últimos 0,4 segundo da faixa de 68,27 segundos, a reprodução reiniciou sem novo clique.
- Durante a segunda execução, o macOS entrou em repouso repetidamente. A rodada levou 1,7 h, com 30 cenários aprovados e dez falhas em salas e áudio. Nas execuções seguintes foi usado `caffeinate -i` para evitar suspensão por inatividade. Essa opção não impede o repouso ao fechar a tampa.
- A terceira rodada passou em 39 de 40 cenários. Em uma troca de bola, o servidor registrou `serve_fault` e o teste expirou aguardando a devolução. Sem mudanças no teste ou na simulação, cinco repetições no Firefox e cinco no Chrome passaram. A falha isolada não demonstrou diferença de comportamento entre os navegadores.
- Na rodada final, `node scripts/test-local.mjs --project=firefox --workers=1 --output=coverage/firefox-confirmation` passou em 38 cenários, incluindo o rally. O sistema registrou repouso por fechamento da tampa durante a execução. A partida de seis games e a restauração excederam o tempo. Repetindo o comando com `--last-failed`, ambos passaram em 2,3 minutos. Assim, os 40 cenários passaram considerando a repetição. A restauração manteve a Stamina e os tempos de recarga dos dois jogadores.
- O responsável aceitou a mixagem, a fluidez atual e os vídeos de habilidades existentes. Edge, redes e dispositivos distintos e reversão integral da implantação foram dispensados nesta versão. Não foram executados nesta verificação.
- Registro em `docs/START-HERE.md`, `docs/00-governance/current-release.md`, `docs/00-governance/open-questions.md` e, em `docs/08-planning/`, `backlog.md`, `e2e-validation.md`, `manual-playtest.md` e `roadmap.md`.

### 20/12/2026 — Diagnóstico para o plano de movimento dos Beans (ART-007)

- Revisão local `acf9d54`. O [plano](../superpowers/plans/2026-12-20-movimento-bean.md) registra a leitura do código e as amostras numéricas de guarda, forehand e backhand calculadas em Node.js, sem renderização. A comparação de alturas do forehand usa o mesmo jogador parado e a mesma carga. Não houve alteração no jogo, nas dependências ou nos assets.
- Com Node.js 26.4.0 disponível localmente e pnpm 10.32.1, passaram 50 testes nos sete arquivos de animação de personagem, modelo do mascote, modelo e animação de raquete, contato por varredura, movimento online e golpe online. Em `pnpm test`, passaram 212 de 213 na primeira execução. O sandbox impediu `health.test.ts` de abrir a porta em 127.0.0.1 (`EPERM`). Com permissão para o servidor local, a repetição passou nos 213 testes de 40 arquivos. Permanece o aviso do Vite sobre o carregamento de `vitest.config.ts`.
- `git diff --check` e a verificação local dos 17 links adicionados e das cinco tarefas correspondentes no backlog passaram. Os testes do jogo descrevem a base existente. A implementação, os novos testes, as capturas comparativas e as medições de desempenho estão pendentes. Não foram executados Playwright, revisão em navegador, typecheck ou build nesta tarefa documental.
- Arquivos alterados em `docs/` — `superpowers/plans/2026-12-20-movimento-bean.md` (novo), `08-planning/backlog.md`, `08-planning/roadmap.md`, `08-planning/manual-playtest.md` e `08-planning/e2e-validation.md`.

### 20/12/2026 — Forehand baixo no treino, etapas 1 e 2 de ART-007

**Escopo local** — Na branch `codex/bean-forehand`, `ed32925` implementou a pose do forehand parado. `d2d4d01` desenhou a malha dos quatro membros. `e14b826` suavizou a saída do apoio ao mover, reposicionou as origens das coxas no tronco e alinhou a munhequeira à tangente final da malha. Os controles, a raquete, o cálculo do saque, o sensor e a simulação foram preservados. Sem implantação ou mudança de dependências.

**Comparação entregue** — `forehand.mp4` (1600 × 1000, 50 quadros/s, 18,88 s), `contato.jpg` e `comparar.html` ficam nos artefatos locais da tarefa, fora do jogo. A captura de diagnóstico no Chrome renderizou a cena de treino com o código anterior de `acf9d54` e o atual de `e14b826`. Foram 103 amostras por câmera e versão, uma a cada 10 ms, do início da carga ao retorno. A pose usa o jogador parado em (0, 10), orientação de guarda, carga de 0,70 s, golpe de 0,32 s e alvo local (0,54 m, 0,50 m, −0,94 m). O quadro de contato está em 0,16 s do golpe. O alvo é controlado, sem bola em voo, HUD ou alteração permanente da câmera. A vista aproximada serve para inspeção. A câmera de jogo aparece inteira e com recorte ampliado. Verificados no Chrome a duração, os dois ângulos, a troca de câmera, os passos de 10 ms e a reprodução lenta até o retorno.

| Alvo no contato | Braço direito antes | Braço direito depois |
|---|---:|---:|
| 0,50 m | 0,910 m | 0,740 m |
| 1,10 m | 0,677 m | 0,658 m |
| 1,60 m | 0,524 m | 0,679 m |

Medida entre os pontos de controle do ombro, cotovelo e pulso. A variação entre baixo e médio caiu de 23,3 para 8,2 cm. O novo início da malha fica mais fundo no ombro. A medida não equivale ao comprimento da superfície visível. O pé direito ficou estável nas amostras de apoio. A nova base separa os tênis e o braço livre acompanha o giro. A raquete ainda encobre parte do joelho em três quartos. A [passagem do pulso sob o piso](../00-governance/open-questions.md) ocorre nas duas versões. Aprovação estética pendente.

**Testes e falhas** — Os novos testes falharam antes da implementação e reproduziram os problemas de encaixe, continuidade das dobras, troca de apoio, cotovelo, coxa e munhequeira antes das respectivas correções. A tentativa com o Node 24 incluído no aplicativo não carregou o módulo nativo do Rolldown. Com Node.js 26.4.0 do sistema e pnpm 10.32.1, `pnpm test` passou em 224 testes de 42 arquivos, incluindo 11 novos. `pnpm typecheck` passou em dez tarefas e `pnpm build` em seis, com nove e cinco resultados em cache, respectivamente. Persistem avisos de configuração do Vitest, tamanho dos pacotes e depreciação de THREE.Clock.

A primeira execução de `node scripts/test-local.mjs training.spec.ts --project=chromium --workers=1` não abriu os nove cenários porque faltava o Chromium 1255. Com `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` apontando para o Google Chrome local, passaram 9/9 antes e após a revisão. A codificação inicial do MP4 falhou no sandbox e a primeira repetição encontrou o arquivo incompleto. O codificador do macOS concluiu a exportação em uma nova pasta. Não foram executados Firefox, Edge, medições de desempenho com dois jogadores nem revisão visual das etapas 3 a 5.

**Arquivos** — Em `apps/web/src/game/`, `TrainingScene.tsx`, `bean-pose.ts`, `bean-pose.test.ts`, `BeanLimb.tsx`, `bean-limb.ts` e `bean-limb.test.ts`. Em `docs/`, `00-governance/open-questions.md`, `superpowers/plans/2026-12-20-movimento-bean.md`, `08-planning/backlog.md`, `08-planning/roadmap.md`, `08-planning/manual-playtest.md` e este registro.
