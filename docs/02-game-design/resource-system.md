# Resource System

Status: APPROVED — atualizado em 2026-12-18 por solicitação do responsável.

## RES-001 — Stamina usada por corrida e golpes potentes

A stamina continua sendo consumida por corrida, salto, mergulho e golpes potentes conforme os valores vigentes em `packages/game-config/src/training.ts`. Esses custos não foram alterados nesta revisão.

## RES-002 — Regeneração passiva constante de stamina

A regeneração passiva conserva o valor atual do código. Durante Time Slow, a escala de movimento e regeneração permanece conforme a implementação vigente.

## RES-003 — Comportamento com stamina zero

Stamina zero permite o golpe normal e impede corrida, salto e mergulho, conforme a regra atual.

## RES-004 — Uma barra de stamina compartilhada

Existe somente a Stamina. Não há uma segunda barra ou saldo de energia especial. Corrida, movimentos, golpes e poderes debitam a mesma stamina autoritativa do servidor. A interface mostra uma única barra.

## RES-005 — Stamina inicial

Cada participante inicia com a stamina máxima configurada (`100` pontos nesta versão). O treino inicia com stamina infinita habilitada; a opção afeta todos os custos de stamina, inclusive poderes, sem alterar cooldowns.

## RES-006 — Custos percentuais dos poderes

O custo é uma porcentagem da stamina máxima, conforme `abilityRules` em `packages/game-config/src/training.ts`:

| Poder | Custo por ativação |
|---|---:|
| Time Slow | 80% |
| Curve Shot | 25% |
| Recovery | 25% |
| Flash Dash | 50% |
| Poison Shot | 50% |

O servidor valida e cobra o custo; o cliente recebe apenas seu estado privado de stamina. Se não houver saldo suficiente, o poder não é ativado e não inicia cooldown. Flash Dash mantém o comportamento existente: quando fica pendente, o custo é aplicado quando a devolução é executada.

Recovery cobra 25% e restaura 30% da stamina máxima, limitado ao máximo. Não pode ser usado com a barra cheia e exige saldo suficiente para o custo.

## RES-007 — Stamina entre pontos

A stamina permanece no estado de cada participante entre pontos; a regeneração continua conforme as regras existentes. Na reconexão, a sala restaura o valor autoritativo e os cooldowns preservados no início do ponto.

## RES-008 — Sem ganho de stamina por rebatidas

Rebatidas e saques não adicionam stamina. O ganho anterior de 5% de energia especial por ação válida foi removido junto com a barra separada.

## Restrições

- Stamina, posição privada e cooldowns são calculados e validados pelo servidor nas partidas online.
- Não introduzir mudança nos valores existentes de corrida, golpe, salto, mergulho, regeneração ou cooldown sem outra aprovação.
- A apresentação da interface não revela a stamina ou os cooldowns privados do adversário.
