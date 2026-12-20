# Abilities

Status: APPROVED — requisitos da entrevista v1.0.

No treino e no multiplayer, as teclas 1 a 5 ativam Time Slow, Curve Shot, Recovery, Flash Dash e Poison Shot, respectivamente. Os cinco poderes ficam equipados em toda partida online; o jogador pode reordenar os atalhos no lobby, sem remover habilidades do equipamento. O anfitrião não pode desligar poderes. O relógio sobre cada ícone indica a recarga desde a ativação. O treino oferece **Stamina infinita**, que cobre movimento, golpes e poderes sem desativar recargas. Os cooldowns finais desta versão e os custos percentuais de stamina estão em `packages/game-config/src/training.ts` e resumidos em [Comportamento dos poderes](ability-design-decisions.md#cooldowns-finais-da-versão-atual). A decisão multiplayer mais recente está em [DEC-ABL-017](../00-governance/decision-log.md#dec-abl-017--cinco-poderes-equipados-no-multiplayer).

## ABL-001
Catálogo inicial Curve Shot, Time Slow, Recovery, Flash Dash e Poison Shot

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-002 — Atualizado por DEC-ABL-017
Cinco habilidades equipadas simultaneamente no multiplayer e no treino

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-003
Sem restrição por categoria

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-004
Escolha antes da partida sem alterações durante

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-005
Poderes adversários visíveis durante seleção no lobby, não durante partida salvo notificações de ativação

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-006
Recarga individual de 10 segundos e de 20 segundos para Time Slow

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-007
Cooldown inicia na ativação

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-008
Cooldown continua entre pontos e pausa entre games e sets

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-009
Erro após ativação ofensiva mantém custo de stamina e cooldown

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-010
Combinação livre na mesma bola

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-011
Sobreposição livre de poderes

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-012
Sem intervalo global

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-013
Poderes aplicáveis permitidos no saque

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-014
Feedback visual, sonoro e indicador na interface

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-015
Todos efeitos encerrados ao fim do ponto

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## ABL-016 — Supersedido por DEC-ABL-017
Poderes ficam sempre ativos em partidas multiplayer; não há controle do criador para desligá-los.

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

