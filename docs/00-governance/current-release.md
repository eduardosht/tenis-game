# Estado da versão atual

**Atualizado em 19/12/2026.** Este documento centraliza o estado aceito do jogo e orienta a leitura do backlog, das decisões de gameplay e da implantação.

## Decisão do responsável

A versão publicada e o rebrand estão aceitos como baseline concluído. As solicitações de 18/12/2026 — suavização visual da animação remota, modal de controles e uso da Stamina como recurso único — foram integradas na PR [#7](https://github.com/eduardosht/tenis-game/pull/7), passaram no CI e foram publicadas na HostGator como release `20261219152839`.

## Trabalho publicado nesta revisão

O CI #54 passou na revisão da PR #7, e o CI #55 passou na `main` após o merge `bc3e968f5193b184a82db0b76b1d5e8e7ccaff67`, incluindo instalação, testes, typecheck, build, health e E2E Chromium. A revisão usa uma única Stamina para movimento, golpes e poderes, mantendo os custos percentuais e cooldowns aprovados no código. O HUD fica centralizado na parte inferior, com Stamina acima dos poderes; a ajuda abre pelo `?` no canto inferior direito. O avatar adversário recebe suavização somente na entrada da animação visual.

O release está disponível em produção. A confirmação da movimentação em uma partida online real fica pendente para playtest do responsável; também continuam pendentes a avaliação auditiva subjetiva já adiada e a verificação em Firefox/Edge.

## Código-fonte

O código base do jogo declarado final está no commit `6621d86` (`feat: P1 — Multiplayer + P2 — Áudio`, de 13/12/2026). A revisão de documentação `089c98c` e o plano de encerramento `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b` preservam esse estado. A revisão de 18/12, PR [#6](https://github.com/eduardosht/tenis-game/pull/6), adicionou um cursor monotônico para evitar recuo visual quando snapshots remotos chegam atrasados. A revisão publicada mais recente é a PR [#7](https://github.com/eduardosht/tenis-game/pull/7), merge `bc3e968f5193b184a82db0b76b1d5e8e7ccaff67`. Ela inclui a Stamina única, controles acessíveis e suavização da animação remota. A posição e as regras continuam autoritativas no servidor; velocidade, simulação, regras e cooldowns não foram alterados. A retomada REC-006 continua usando sequência de input por `ackSeq`, tick recebido do servidor e bloqueio de envio quando o estado privado está desatualizado por mais de um segundo. O perfil de renderização rápida é limitado ao servidor de E2E.

O README e as especificações de domínio descrevem a versão atual do código. A revisão publicada mais recente é a PR [#7](https://github.com/eduardosht/tenis-game/pull/7), merge `bc3e968f5193b184a82db0b76b1d5e8e7ccaff67`; o histórico de testes e playtests mantém suas datas e limitações originais.

Em 16/12/2026, a [execução remota #27](https://github.com/eduardosht/tenis-game/actions/runs/49932234017), no commit `170117c`, passou todos os gates Linux, com 28/28 E2E. A [execução #28](https://github.com/eduardosht/tenis-game/actions/runs/49934063907) terminou em 27/28 por um contador de retorno do robô não relativo ao rally atual; a correção passou na [execução #29](https://github.com/eduardosht/tenis-game/actions/runs/49936981932), que passou 28/28 E2E em 8,2 minutos. A execução #29 também passou instalação, Vitest (190/190), typecheck (10/10), build (6/6), Chromium e health. A [execução #30](https://github.com/eduardosht/tenis-game/actions/runs/49938757555) terminou em 27/28 E2E no mergulho; o trace mostrou uma bola apoiada no chão ser tratada como descendente. A correção alinha a janela à altura prevista, queda real e alcance configurado. A [execução #31](https://github.com/eduardosht/tenis-game/actions/runs/49941414281), no SHA `c38681f`, passou todos os gates Linux: instalação, Vitest (190/190), typecheck (10/10), build (6/6), Chromium, health e 28/28 E2E em 7,7 minutos. Health: 40 requisições, p50 6,85 ms, p95 20,50 ms e máximo 42,36 ms. O cenário de mergulho corrigido passou em 5/5 local e não altera gameplay. Na revisão final, o [CI #32](https://github.com/eduardosht/tenis-game/actions/runs/49943068356) passou na PR `b7db63d9e78d52bc714d14a3b9c73029ac49ec11` (Vitest 190/190, typecheck 10/10, build 6/6, health e E2E Chromium 28/28). Após o merge, o [CI #33](https://github.com/eduardosht/tenis-game/actions/runs/49944603687) passou os mesmos gates na `main`, SHA `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b`; health do runner: 40 requisições, p50 4,01 ms, p95 13,28 ms, máximo 39,48 ms.
Em 17/12, a PR #4 passou no [CI #38](https://github.com/eduardosht/tenis-game/actions/runs/50187379681) e o merge passou no [CI #39 da `main`](https://github.com/eduardosht/tenis-game/actions/runs/50188970275): Vitest 194/194, typecheck 10/10, build 6/6, health e 28/28 E2E Chromium. Health: 40 requisições, p50 5,35 ms, p95 23,68 ms e máximo 47,69 ms.

Em 18/12, a PR #6 passou no [CI #41](https://github.com/eduardosht/tenis-game/actions/runs/50284821289) e o merge passou no [CI #42 da `main`](https://github.com/eduardosht/tenis-game/actions/runs/50286341596): Vitest 195/195, typecheck 10/10, build 6/6, health e 28/28 E2E Chromium. Health: 40 requisições, p50 7,17 ms, p95 19,21 ms e máximo 55,66 ms.

Em 19/12/2026, a PR #7 passou no [CI #54](https://github.com/eduardosht/tenis-game/actions/runs/50501257954) e o merge passou no [CI #55 da `main`](https://github.com/eduardosht/tenis-game/actions/runs/50503927076): 201/201 testes, typecheck 10/10, build 6/6, health e E2E Chromium 29/29.

## Implantação

Em 19/12/2026, a revisão `bc3e968f5193b184a82db0b76b1d5e8e7ccaff67` foi publicada na VPS HostGator como release `20261219152839` (timestamp UTC). O checkout remoto `/home/tennis-game-vps-deploy/tenis-game` está em `main` nesse SHA; o serviço `tennis-duel` está ativo e `http://127.0.0.1:2567/health` responde `{"status":"ok"}`.

Esse release inclui o recurso único de Stamina, os custos percentuais dos poderes, o novo guia de controles e a suavização da animação visual remota. Não foi feito um playtest de partida real em produção nesta publicação; a verificação da movimentação online aguarda o responsável.

No smoke público da revisão anterior, em 17/12, a página `https://tennis.wezoa.com.br/` retornou HTTP 200 e `https://matches.wezoa.com.br/health` respondeu `{"status":"ok"}`. Em duas sessões Chrome, criar sala, entrar por convite e iniciar passaram nos dois clientes. Na limpeza, após uma sessão sair primeiro durante a partida, a outra recebeu `invalid_phase` enquanto também saía; isso foi registrado para avaliação futura. Uma sondagem GET `/matchmake/available/match` retornou 404; o cliente usa criação de sala e entrada por convite, ambos verificados com sucesso.

Após o release `20261218114241`, o frontend público retornou HTTP 200 e o endpoint público de health respondeu OK. O E2E de dois clientes passou contra a produção: criar sala, entrar pelo convite, iniciar, movimentar e sair sem falso erro. O teste direcionado de interpolação com snapshots atrasados também passou na produção. Durante o restart, a primeira sondagem local encontrou a porta ainda indisponível; o retry do script confirmou `/health` OK antes de informar o release.

Após o release `20261219152839`, a página `https://tennis.wezoa.com.br/` retornou HTTP 200 e `https://matches.wezoa.com.br/health` respondeu `{"status":"ok"}`. O build remoto terminou e o serviço ficou ativo no SHA `bc3e968f5193b184a82db0b76b1d5e8e7ccaff67`. Esses checks confirmam a publicação e a saúde do servidor; a fluidez da pose adversária em uma partida online aguarda playtest manual do responsável.

A matriz mantém Hostinger como requisito aprovado no planejamento original. A publicação HostGator é o estado operacional atual.

## Poderes e cooldowns

Os valores finais desta versão são definidos no código em `packages/game-config/src/training.ts`, no objeto `abilityRules`. O servidor e a interface importam essa configuração compartilhada.

Esta tabela descreve o código publicado na HostGator: `bc3e968f5193b184a82db0b76b1d5e8e7ccaff67`, release `20261219152839`. Os poderes consomem percentuais da única barra de Stamina.

| Poder | Cooldown |
|---|---:|
| Time Slow | 20 segundos |
| Curve Shot | 10 segundos |
| Recovery | 10 segundos |
| Flash Dash | 10 segundos |
| Poison Shot | 10 segundos |

O cooldown de 20 segundos que aparece na decisão histórica `DEC-ABL-004` foi substituído pelos valores acima para esta versão. O comportamento documentado de cada poder está em `docs/02-game-design/ability-design-decisions.md`.

## Backlog e validação

O backlog preserva o histórico e as ideias de melhoria. As 33 tarefas do plano original receberam disposição final. AUD-010 continua ativa para avaliação auditiva manual. As correções de controles, Stamina e animação remota passaram nos CI #54/#55 e estão publicadas como release `20261219152839`. A confirmação da movimentação em partida online real, o rollback integral e a avaliação subjetiva de áudio e nos navegadores Edge/Firefox continuam sem validação.

Os roteiros de playtest e os relatórios E2E são registros datados. Seus resultados se referem aos comandos, ambientes e revisões indicados em cada entrada.

