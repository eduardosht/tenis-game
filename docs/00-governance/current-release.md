# Estado da versão atual

**Atualizado em 16/12/2026.** Este documento centraliza o estado aceito do jogo e orienta a leitura do backlog, das decisões de gameplay e da implantação.

## Decisão do responsável

A versão atual do jogo está concluída. O rebrand está aceito como concluído. Melhorias adicionais serão planejadas em outra etapa. Os itens abertos nos registros antigos são referências para planejamento futuro e não representam trabalho ativo desta versão.

## Código-fonte

O código de jogo registrado como versão final está no commit `6621d86` (`feat: P1 — Multiplayer + P2 — Áudio`, de 13/12/2026). A revisão de documentação `089c98c` foi baseada nesse código. A execução do plano de encerramento ocorre na branch `codex/backlog-closure`. A candidata atual retoma a sequência de input com o `ackSeq` privado, carimba os comandos com o `serverTick` recebido e deixa de enviar comandos se o estado privado ficar desatualizado por mais de um segundo. Isso fecha a retomada aprovada REC-006 e evita `stale_input` após congelamento/recarga sem alterar regras, física, balanceamento, poderes ou cooldowns. O perfil de renderização rápida é limitado ao servidor de E2E.

O README e as especificações de domínio descrevem a versão atual do código. O histórico de testes e playtests mantém suas datas e limitações originais.

Em 16/12/2026, a [execução remota #27](https://github.com/eduardosht/tenis-game/actions/runs/49932234017), no commit `170117c`, passou todos os gates Linux, com 28/28 E2E. A [execução #28](https://github.com/eduardosht/tenis-game/actions/runs/49934063907) terminou em 27/28 por um contador de retorno do robô não relativo ao rally atual; a correção passou na [execução #29](https://github.com/eduardosht/tenis-game/actions/runs/49936981932), que passou 28/28 E2E em 8,2 minutos. A execução #29 também passou instalação, Vitest (190/190), typecheck (10/10), build (6/6), Chromium e health. A [execução #30](https://github.com/eduardosht/tenis-game/actions/runs/49938757555) terminou em 27/28 E2E no mergulho; o trace mostrou uma bola apoiada no chão ser tratada como descendente. A correção alinha a janela à altura prevista, queda real e alcance configurado. A [execução #31](https://github.com/eduardosht/tenis-game/actions/runs/49941414281), no SHA `c38681f`, passou todos os gates Linux: instalação, Vitest (190/190), typecheck (10/10), build (6/6), Chromium, health e 28/28 E2E em 7,7 minutos. Health: 40 requisições, p50 6,85 ms, p95 20,50 ms e máximo 42,36 ms. O cenário de mergulho corrigido passou em 5/5 local e não altera gameplay. A revisão documental atual ainda precisa passar no CI antes de mesclar/publicar.

## Implantação

A primeira versão foi implantada na VPS HostGator e validada com o fluxo de criação, convite, prontidão e início da partida. Essa implantação não foi atualizada com o código mais recente deste repositório. A revisão exata que está publicada não consta nos registros disponíveis. A checagem somente de leitura confirmou acesso pelo alias SSH `fujisys-vps` (login `deploy`) ao IP documentado. O checkout de deploy `/home/tennis-game-vps-deploy/tenis-game` estava limpo em `main`, SHA `6b7e884`; o serviço `tennis-duel` estava ativo e seu `/health` local respondeu `ok`. O usuário `deploy` pode executar como `tennis-game-vps-deploy`, mas o `sudo` administrativo exige senha interativa. CI verde no SHA final, deploy e smoke público HTTPS/WebSocket ainda estão pendentes.

O guia de produção descreve o ambiente HostGator efetivamente implantado. A matriz mantém Hostinger como requisito aprovado no planejamento original. A publicação HostGator é o estado operacional da primeira versão.

## Poderes e cooldowns

Os valores finais desta versão são definidos no código em `packages/game-config/src/training.ts`, no objeto `abilityRules`. O servidor e a interface importam essa configuração compartilhada.

Esta tabela descreve o código atual do repositório. A revisão publicada na HostGator não foi identificada e pode conter valores anteriores.

| Poder | Cooldown |
|---|---:|
| Time Slow | 20 segundos |
| Curve Shot | 10 segundos |
| Recovery | 10 segundos |
| Flash Dash | 10 segundos |
| Poison Shot | 10 segundos |

O cooldown de 20 segundos que aparece na decisão histórica `DEC-ABL-004` foi substituído pelos valores acima para esta versão. O comportamento documentado de cada poder está em `docs/02-game-design/ability-design-decisions.md`.

## Backlog e validação

O backlog preserva o histórico e as ideias de melhoria. As 33 tarefas identificadas no plano receberam disposição final. Nenhuma está ativa para a versão atual. CI remoto verde e publicação HostGator são gates operacionais ainda pendentes e não foram inferidos a partir das verificações locais.

Os roteiros de playtest e os relatórios E2E são registros datados. Seus resultados se referem aos comandos, ambientes e revisões indicados em cada entrada.

