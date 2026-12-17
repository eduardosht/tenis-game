# Estado da versão atual

**Atualizado em 17/12/2026.** Este documento centraliza o estado aceito do jogo e orienta a leitura do backlog, das decisões de gameplay e da implantação.

## Decisão do responsável

A versão atual do jogo está concluída. O rebrand está aceito como concluído. Melhorias adicionais serão planejadas em outra etapa. Os itens abertos nos registros antigos são referências para planejamento futuro e não representam trabalho ativo desta versão.

## Código-fonte

O código de jogo registrado como versão final está no commit `6621d86` (`feat: P1 — Multiplayer + P2 — Áudio`, de 13/12/2026). A revisão de documentação `089c98c` foi baseada nesse código. O plano de encerramento foi integrado à `main` no commit `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b`. A candidata atual retoma a sequência de input com o `ackSeq` privado, carimba os comandos com o `serverTick` recebido e deixa de enviar comandos se o estado privado ficar desatualizado por mais de um segundo. Isso fecha a retomada aprovada REC-006 e evita `stale_input` após congelamento/recarga sem alterar regras, física, balanceamento, poderes ou cooldowns. O perfil de renderização rápida é limitado ao servidor de E2E.

O README e as especificações de domínio descrevem a versão atual do código. O histórico de testes e playtests mantém suas datas e limitações originais.

Em 16/12/2026, a [execução remota #27](https://github.com/eduardosht/tenis-game/actions/runs/49932234017), no commit `170117c`, passou todos os gates Linux, com 28/28 E2E. A [execução #28](https://github.com/eduardosht/tenis-game/actions/runs/49934063907) terminou em 27/28 por um contador de retorno do robô não relativo ao rally atual; a correção passou na [execução #29](https://github.com/eduardosht/tenis-game/actions/runs/49936981932), que passou 28/28 E2E em 8,2 minutos. A execução #29 também passou instalação, Vitest (190/190), typecheck (10/10), build (6/6), Chromium e health. A [execução #30](https://github.com/eduardosht/tenis-game/actions/runs/49938757555) terminou em 27/28 E2E no mergulho; o trace mostrou uma bola apoiada no chão ser tratada como descendente. A correção alinha a janela à altura prevista, queda real e alcance configurado. A [execução #31](https://github.com/eduardosht/tenis-game/actions/runs/49941414281), no SHA `c38681f`, passou todos os gates Linux: instalação, Vitest (190/190), typecheck (10/10), build (6/6), Chromium, health e 28/28 E2E em 7,7 minutos. Health: 40 requisições, p50 6,85 ms, p95 20,50 ms e máximo 42,36 ms. O cenário de mergulho corrigido passou em 5/5 local e não altera gameplay. Na revisão final, o [CI #32](https://github.com/eduardosht/tenis-game/actions/runs/49943068356) passou na PR `b7db63d9e78d52bc714d14a3b9c73029ac49ec11` (Vitest 190/190, typecheck 10/10, build 6/6, health e E2E Chromium 28/28). Após o merge, o [CI #33](https://github.com/eduardosht/tenis-game/actions/runs/49944603687) passou os mesmos gates na `main`, SHA `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b`; health do runner: 40 requisições, p50 4,01 ms, p95 13,28 ms, máximo 39,48 ms.

## Implantação

Em 17/12/2026, a revisão `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b` foi publicada na VPS HostGator como release `20261217011459`. O checkout remoto `/home/tennis-game-vps-deploy/tenis-game` está limpo em `main` no SHA publicado; o serviço `tennis-duel` está ativo e `http://127.0.0.1:2567/health` responde `{"status":"ok"}`.

O smoke público de 17/12 retornou HTTP 200 na página `https://tennis.wezoa.com.br/` e `{"status":"ok"}` em `https://matches.wezoa.com.br/health`. Em duas sessões Chrome, a sala foi criada, aberta pelo convite, os dois jogadores ficaram prontos e a partida iniciou nos dois clientes, confirmando matchmaking e WebSocket públicos. A primeira tentativa local de health durante a reinicialização foi recusada; o retry do script respondeu OK e publicou o release. Na limpeza do smoke, após uma sessão sair primeiro durante a partida, a outra recebeu `invalid_phase` enquanto também saía; criação, entrada e início passaram e essa observação foi registrada para avaliação futura. Uma sondagem GET `/matchmake/available/match` retornou 404; o cliente usa criação de sala e entrada por convite, ambos verificados com sucesso.

A matriz mantém Hostinger como requisito aprovado no planejamento original. A publicação HostGator é o estado operacional atual.

## Poderes e cooldowns

Os valores finais desta versão são definidos no código em `packages/game-config/src/training.ts`, no objeto `abilityRules`. O servidor e a interface importam essa configuração compartilhada.

Esta tabela descreve o código da revisão publicada na HostGator: `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b`, release `20261217011459`.

| Poder | Cooldown |
|---|---:|
| Time Slow | 20 segundos |
| Curve Shot | 10 segundos |
| Recovery | 10 segundos |
| Flash Dash | 10 segundos |
| Poison Shot | 10 segundos |

O cooldown de 20 segundos que aparece na decisão histórica `DEC-ABL-004` foi substituído pelos valores acima para esta versão. O comportamento documentado de cada poder está em `docs/02-game-design/ability-design-decisions.md`.

## Backlog e validação

O backlog preserva o histórico e as ideias de melhoria. As 33 tarefas identificadas no plano receberam disposição final; nenhuma está ativa para a versão atual. O CI remoto e a publicação HostGator passaram pelos gates operacionais. O rollback integral e a avaliação subjetiva de áudio e nos navegadores Edge/Firefox continuam sem validação.

Os roteiros de playtest e os relatórios E2E são registros datados. Seus resultados se referem aos comandos, ambientes e revisões indicados em cada entrada.

