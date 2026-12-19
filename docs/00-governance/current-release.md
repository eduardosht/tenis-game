# Estado da versão atual

**Atualizado em 19/12/2026.** Este documento centraliza o estado aceito do jogo e orienta a leitura do backlog, das decisões de gameplay e da implantação.

## Decisão do responsável

A versão publicada e o rebrand estão aceitos como baseline concluído. A solicitação de 18/12/2026 abriu três correções nesta branch de trabalho: suavização visual da animação remota, modal de controles e uso da Stamina como recurso único. Elas não estão na produção até passarem CI e um release separado.

## Trabalho atual ainda não publicado

A branch `codex/audio-feedback` contém a revisão de áudio AUD-010 e a implementação das solicitações NET-BUG-005, RES-004 a RES-008 e UX-033. O CI #47 passou instalação, testes unitários (201/201), typecheck, build e health, mas falhou em 28/29 E2E por uma corrida no cenário de reconexão; o teste foi corrigido para esperar a nova bola antes de observar o saque. O CI #48 passou todos os gates, incluindo 29/29 E2E Chromium; a correção também passou em três repetições locais do cenário de reconexão. O CI #49 encontrou uma amostragem instável no E2E de movimento do treino (28/29): a leitura instantânea do joelho foi substituída pela medição da variação ao longo de 60 quadros, sem alterar a animação do jogo. O CI #50 passou todos os gates no código `36e6a66`, com 201/201 testes, typecheck 10/10, build 6/6 e 29/29 E2E Chromium. O CI #51 voltou a falhar somente nesse teste de movimento, na verificação do braço (28/29); o CI #52 mostrou que a leitura sequencial do joelho e braço podia deixar o jogador chegar à lateral antes da segunda amostra (28/29). O E2E agora mede ambos na mesma janela de 60 quadros e passou localmente em 3/3; a nova execução Linux está pendente. A revisão do recurso usa uma única Stamina para movimento, golpes e poderes, mantendo os custos percentuais e cooldowns aprovados no código. O HUD fica centralizado na parte inferior, com Stamina acima dos poderes; a ajuda abre pelo `?` no canto inferior direito. O avatar adversário recebe suavização somente na entrada da animação visual.

Essas alterações não foram publicadas na HostGator. A revisão publicada continua sendo a indicada na seção Implantação abaixo. A confirmação visual do movimento em dispositivos diferentes permanece pendente; publicação desta branch exige uma etapa separada.

## Código-fonte

O código base do jogo declarado final está no commit `6621d86` (`feat: P1 — Multiplayer + P2 — Áudio`, de 13/12/2026). A revisão de documentação `089c98c` e o plano de encerramento `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b` preservam esse estado. A revisão atual da `main` e da produção é `ad6bba82b1bc0e48ea64adec7e98ba350b206f01`, integrada pela PR [#6](https://github.com/eduardosht/tenis-game/pull/6). Ela mantém a predição local por frame, o envio imediato de transições de input e a interpolação remota, e corrige um recuo visual quando snapshots chegam atrasados: o cursor de reprodução passa a avançar monotonicamente a 60 Hz entre snapshots. O servidor continua autoritativo; velocidade, simulação, regras, poderes e cooldowns não mudaram. Também mantém a retomada REC-006: sequência de input por `ackSeq`, tick recebido do servidor e bloqueio de envio quando o estado privado está desatualizado por mais de um segundo. O perfil de renderização rápida é limitado ao servidor de E2E.

O README e as especificações de domínio descrevem a versão atual do código. O histórico de testes e playtests mantém suas datas e limitações originais.

Em 16/12/2026, a [execução remota #27](https://github.com/eduardosht/tenis-game/actions/runs/49932234017), no commit `170117c`, passou todos os gates Linux, com 28/28 E2E. A [execução #28](https://github.com/eduardosht/tenis-game/actions/runs/49934063907) terminou em 27/28 por um contador de retorno do robô não relativo ao rally atual; a correção passou na [execução #29](https://github.com/eduardosht/tenis-game/actions/runs/49936981932), que passou 28/28 E2E em 8,2 minutos. A execução #29 também passou instalação, Vitest (190/190), typecheck (10/10), build (6/6), Chromium e health. A [execução #30](https://github.com/eduardosht/tenis-game/actions/runs/49938757555) terminou em 27/28 E2E no mergulho; o trace mostrou uma bola apoiada no chão ser tratada como descendente. A correção alinha a janela à altura prevista, queda real e alcance configurado. A [execução #31](https://github.com/eduardosht/tenis-game/actions/runs/49941414281), no SHA `c38681f`, passou todos os gates Linux: instalação, Vitest (190/190), typecheck (10/10), build (6/6), Chromium, health e 28/28 E2E em 7,7 minutos. Health: 40 requisições, p50 6,85 ms, p95 20,50 ms e máximo 42,36 ms. O cenário de mergulho corrigido passou em 5/5 local e não altera gameplay. Na revisão final, o [CI #32](https://github.com/eduardosht/tenis-game/actions/runs/49943068356) passou na PR `b7db63d9e78d52bc714d14a3b9c73029ac49ec11` (Vitest 190/190, typecheck 10/10, build 6/6, health e E2E Chromium 28/28). Após o merge, o [CI #33](https://github.com/eduardosht/tenis-game/actions/runs/49944603687) passou os mesmos gates na `main`, SHA `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b`; health do runner: 40 requisições, p50 4,01 ms, p95 13,28 ms, máximo 39,48 ms.
Em 17/12, a PR #4 passou no [CI #38](https://github.com/eduardosht/tenis-game/actions/runs/50187379681) e o merge passou no [CI #39 da `main`](https://github.com/eduardosht/tenis-game/actions/runs/50188970275): Vitest 194/194, typecheck 10/10, build 6/6, health e 28/28 E2E Chromium. Health: 40 requisições, p50 5,35 ms, p95 23,68 ms e máximo 47,69 ms.

Em 18/12, a PR #6 passou no [CI #41](https://github.com/eduardosht/tenis-game/actions/runs/50284821289) e o merge passou no [CI #42 da `main`](https://github.com/eduardosht/tenis-game/actions/runs/50286341596): Vitest 195/195, typecheck 10/10, build 6/6, health e 28/28 E2E Chromium. Health: 40 requisições, p50 7,17 ms, p95 19,21 ms e máximo 55,66 ms.

## Implantação

Em 18/12/2026, a revisão `ad6bba82b1bc0e48ea64adec7e98ba350b206f01` foi publicada na VPS HostGator como release `20261218114241` (timestamp UTC). O checkout remoto `/home/tennis-game-vps-deploy/tenis-game` está limpo em `main` nesse SHA; o serviço `tennis-duel` está ativo e `http://127.0.0.1:2567/health` responde `{"status":"ok"}`.

Esse release é anterior à solicitação de recurso único. Na produção, a barra de energia dos poderes ainda está separada da Stamina até que uma revisão posterior seja validada e publicada.

No smoke público da revisão anterior, em 17/12, a página `https://tennis.wezoa.com.br/` retornou HTTP 200 e `https://matches.wezoa.com.br/health` respondeu `{"status":"ok"}`. Em duas sessões Chrome, criar sala, entrar por convite e iniciar passaram nos dois clientes. Na limpeza, após uma sessão sair primeiro durante a partida, a outra recebeu `invalid_phase` enquanto também saía; isso foi registrado para avaliação futura. Uma sondagem GET `/matchmake/available/match` retornou 404; o cliente usa criação de sala e entrada por convite, ambos verificados com sucesso.

Após o release `20261218114241`, o frontend público retornou HTTP 200 e o endpoint público de health respondeu OK. O E2E de dois clientes passou contra a produção: criar sala, entrar pelo convite, iniciar, movimentar e sair sem falso erro. O teste direcionado de interpolação com snapshots atrasados também passou na produção. Durante o restart, a primeira sondagem local encontrou a porta ainda indisponível; o retry do script confirmou `/health` OK antes de informar o release.

A matriz mantém Hostinger como requisito aprovado no planejamento original. A publicação HostGator é o estado operacional atual.

## Poderes e cooldowns

Os valores finais desta versão são definidos no código em `packages/game-config/src/training.ts`, no objeto `abilityRules`. O servidor e a interface importam essa configuração compartilhada.

Esta tabela descreve o código publicado na HostGator: `ad6bba82b1bc0e48ea64adec7e98ba350b206f01`, release `20261218114241`.

| Poder | Cooldown |
|---|---:|
| Time Slow | 20 segundos |
| Curve Shot | 10 segundos |
| Recovery | 10 segundos |
| Flash Dash | 10 segundos |
| Poison Shot | 10 segundos |

O cooldown de 20 segundos que aparece na decisão histórica `DEC-ABL-004` foi substituído pelos valores acima para esta versão. O comportamento documentado de cada poder está em `docs/02-game-design/ability-design-decisions.md`.

## Backlog e validação

O backlog preserva o histórico e as ideias de melhoria. As 33 tarefas do plano original receberam disposição final. AUD-010 continua ativa para avaliação auditiva manual. As correções de controles, recursos e animação remota passaram no CI #48 da PR [#7](https://github.com/eduardosht/tenis-game/pull/7), mas ainda não fazem parte da versão publicada. O CI remoto e a publicação HostGator dos releases descritos acima passaram pelos gates operacionais. O rollback integral, a confirmação do movimento em dispositivos diferentes e a avaliação subjetiva de áudio e nos navegadores Edge/Firefox continuam sem validação.

Os roteiros de playtest e os relatórios E2E são registros datados. Seus resultados se referem aos comandos, ambientes e revisões indicados em cada entrada.

