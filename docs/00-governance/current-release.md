# Estado da versão atual

**Atualizado em 14/12/2026.** Este documento centraliza o estado aceito do jogo e orienta a leitura do backlog, das decisões de gameplay e da implantação.

## Decisão do responsável

A versão atual do jogo está concluída. O rebrand está aceito como concluído. Melhorias adicionais serão planejadas em outra etapa. Os itens abertos nos registros antigos são referências para planejamento futuro e não representam trabalho ativo desta versão.

## Código-fonte

O estado final registrado no repositório é `main` no commit `6621d86` (`feat: P1 — Multiplayer + P2 — Áudio`, de 13/12/2026). A árvore estava limpa quando este registro foi preparado.

O README e as especificações de domínio descrevem a versão atual do código. O histórico de testes e playtests mantém suas datas e limitações originais.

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

O backlog preserva o histórico e as ideias de melhoria. Itens marcados como abertos ficam adiados até que uma próxima etapa seja planejada. Eles não reabrem nem bloqueiam a versão atual.

Os roteiros de playtest e os relatórios E2E são registros datados. Seus resultados se referem aos comandos, ambientes e revisões indicados em cada entrada.

