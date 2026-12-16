# Estado da versão atual

**Atualizado em 15/12/2026.** Este documento centraliza o estado aceito do jogo e orienta a leitura do backlog, das decisões de gameplay e da implantação.

## Decisão do responsável

A versão atual do jogo está concluída. O rebrand está aceito como concluído. Melhorias adicionais serão planejadas em outra etapa. Os itens abertos nos registros antigos são referências para planejamento futuro e não representam trabalho ativo desta versão.

## Código-fonte

O código de jogo registrado como versão final está no commit `6621d86` (`feat: P1 — Multiplayer + P2 — Áudio`, de 13/12/2026). A revisão de documentação `089c98c` foi baseada nesse código. A execução do plano de encerramento ocorre na branch `codex/backlog-closure`, a partir de `089c98c`, e adiciona testes E2E e registros. A árvore atual contém alterações locais ainda não commitadas. Nenhum código de jogo, regra, física, poder ou cooldown foi alterado nesta execução.

O README e as especificações de domínio descrevem a versão atual do código. O histórico de testes e playtests mantém suas datas e limitações originais.

Em 15/12/2026, a branch `codex/backlog-closure` registrou alterações locais de testes E2E, fluxo CI e documentação. As alterações não foram commitadas e não têm SHA de release. O código de jogo e os valores finais de cooldown permaneceram inalterados. Vitest (190/190), typecheck (10/10), build (6/6) e E2E integrado em Chrome (28/28) passaram localmente com Node.js 26.4.0; o projeto e o CI usam Node.js 24. A [execução remota disponível](https://github.com/eduardosht/tenis-game/actions/runs/49440374977) falhou nos E2E com dois workers. O workflow agora usa o script local integrado em série e aguarda nova confirmação remota.

## Implantação

A primeira versão foi implantada na VPS HostGator e validada com o fluxo de criação, convite, prontidão e início da partida. Essa implantação não foi atualizada com o código mais recente deste repositório. A revisão exata que está publicada não consta nos registros disponíveis.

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

O backlog preserva o histórico e as ideias de melhoria. As 33 tarefas identificadas no plano receberam disposição final. Nenhuma está ativa para a versão atual. CI remoto verde e publicação HostGator são gates operacionais futuros e não foram inferidos a partir das verificações locais.

Os roteiros de playtest e os relatórios E2E são registros datados. Seus resultados se referem aos comandos, ambientes e revisões indicados em cada entrada.

