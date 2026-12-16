# Estado da versão atual

**Atualizado em 16/12/2026.** Este documento centraliza o estado aceito do jogo e orienta a leitura do backlog, das decisões de gameplay e da implantação.

## Decisão do responsável

A versão atual do jogo está concluída. O rebrand está aceito como concluído. Melhorias adicionais serão planejadas em outra etapa. Os itens abertos nos registros antigos são referências para planejamento futuro e não representam trabalho ativo desta versão.

## Código-fonte

O código de jogo registrado como versão final está no commit `6621d86` (`feat: P1 — Multiplayer + P2 — Áudio`, de 13/12/2026). A revisão de documentação `089c98c` foi baseada nesse código. A execução do plano de encerramento ocorre na branch `codex/backlog-closure`. A candidata atual retoma a sequência de input com o `ackSeq` privado, carimba os comandos com o `serverTick` recebido e deixa de enviar comandos se o estado privado ficar desatualizado por mais de um segundo. Isso fecha a retomada aprovada REC-006 e evita `stale_input` após congelamento/recarga sem alterar regras, física, balanceamento, poderes ou cooldowns. O perfil de renderização rápida é limitado ao servidor de E2E.

O README e as especificações de domínio descrevem a versão atual do código. O histórico de testes e playtests mantém suas datas e limitações originais.

Em 16/12/2026, a [execução remota #23](https://github.com/eduardosht/tenis-game/actions/runs/49923966446), no commit `fb4a988`, passou instalação, Vitest (190/190), typecheck, build e Chromium, mas terminou em 27/28 E2E. O cenário do robô já previa o contato pela velocidade da bola, mas a primeira tentativa ficou filtrada por um contador de uma bola encerrada; o snapshot final tinha `ballsLaunched=4` e `ball=null`. A revisão atual aceita qualquer bola ativa para o primeiro golpe e preserva o filtro da segunda devolução. O cenário do robô passou em 3/3 repetições locais. A suíte local completa não foi repetida após essa revisão; a última execução integrada anterior terminou em 23/28 e não foi aprovada. O novo SHA ainda precisa passar no CI Linux. A execução local usou Node.js 26.4.0 e pnpm 10.32.1; o projeto e o CI usam Node.js 24. Nenhum deploy desta candidata foi feito.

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

