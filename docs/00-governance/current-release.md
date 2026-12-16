# Estado da versão atual

**Atualizado em 16/12/2026.** Este documento centraliza o estado aceito do jogo e orienta a leitura do backlog, das decisões de gameplay e da implantação.

## Decisão do responsável

A versão atual do jogo está concluída. O rebrand está aceito como concluído. Melhorias adicionais serão planejadas em outra etapa. Os itens abertos nos registros antigos são referências para planejamento futuro e não representam trabalho ativo desta versão.

## Código-fonte

O código de jogo registrado como versão final está no commit `6621d86` (`feat: P1 — Multiplayer + P2 — Áudio`, de 13/12/2026). A revisão de documentação `089c98c` foi baseada nesse código. A execução do plano de encerramento ocorre na branch `codex/backlog-closure`. A candidata atual retoma a sequência de input com o `ackSeq` privado, carimba os comandos com o `serverTick` recebido e deixa de enviar comandos se o estado privado ficar desatualizado por mais de um segundo. Isso fecha a retomada aprovada REC-006 e evita `stale_input` após congelamento/recarga sem alterar regras, física, balanceamento, poderes ou cooldowns. O perfil de renderização rápida é limitado ao servidor de E2E.

O README e as especificações de domínio descrevem a versão atual do código. O histórico de testes e playtests mantém suas datas e limitações originais.

Em 16/12/2026, a [execução remota #25](https://github.com/eduardosht/tenis-game/actions/runs/49928284353), no commit `ec83db6`, passou todos os gates Linux. O commit documental `fb8d411` teve sucesso nas etapas de preparação, mas a [execução #26](https://github.com/eduardosht/tenis-game/actions/runs/49930106409) terminou em 27/28 E2E por uma leitura tardia de previsão transitória de aterrissagem. O teste passou a capturar previsão e marcador no mesmo quadro; o cenário direcionado passou em 3/3 local. A [execução #27](https://github.com/eduardosht/tenis-game/actions/runs/49932234017), no commit `170117c`, passou todos os gates Linux: instalação congelada, Vitest (190/190), typecheck (10/10), build (6/6), Chromium, health check e 28/28 E2E em 7,6 minutos. O health fez 40 requisições no runner, p50 5,54 ms, p95 23,48 ms e máximo 46,75 ms. A revisão documental seguinte ainda precisa passar no CI no SHA final antes de mesclar e publicar. Nenhum deploy HostGator foi feito; a chave SSH dedicada não está disponível nesta máquina.

## Implantação

A primeira versão foi implantada na VPS HostGator e validada com o fluxo de criação, convite, prontidão e início da partida. Essa implantação não foi atualizada com o código mais recente deste repositório. A revisão exata que está publicada não consta nos registros disponíveis. O deploy da candidata depende de CI Linux verde e da chave dedicada documentada em `~/.ssh/tennis-game-vps-deploy`, que não foi encontrada na máquina nesta sessão; nenhum acesso remoto ou deploy foi realizado.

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

