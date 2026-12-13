# Match Rules

Status: APPROVED — requisitos da entrevista v1.0.

## Implementação do motor de pontuação

O Game Core fornece uma máquina de estados pura em `packages/game-core/src/match.ts`, exportada pelo pacote compartilhado. Ela recebe o vencedor de cada ponto e atualiza placar, game, set, partida, sacador, troca de lados e intervalo seguinte. O módulo não depende de interface, física ou transporte de rede.

- Pontos seguem 0, 15, 30 e 40; em deuce, é necessária diferença de dois pontos.
- Os formatos aceitos são melhor de 1, 3 ou 5 sets e sets de 1, 3 ou 6 games. Set de 1 game termina no primeiro game vencido; os demais exigem dois games de vantagem, sem tie-break.
- O criador saca primeiro. O saque alterna a cada game e os lados trocam após cada quantidade ímpar de games concluídos no set.
- Os intervalos são 2 segundos entre pontos, 5 entre games e 10 entre sets. O resultado da partida não inicia intervalo.

Esta entrega implementa e testa o núcleo compartilhado. A interface da partida e a integração ao servidor Colyseus permanecem pendentes.

## Estado atual da integração online - 2026-12-10

O núcleo compartilhado é implementado e testado. Na sala Colyseus, a bola já tem uma primeira integração autoritativa: o servidor identifica falha de saque por rede/fora do lado adversário e permite uma segunda tentativa; a segunda falha concede o ponto ao recebedor. O servidor seleciona e valida a caixa diagonal de saque, alternando deuce/ad após cada ponto; as medidas seguem os limites provisórios da quadra do jogo. Dois clientes Colyseus em Chrome local concluíram sets de 3 e 6 games e uma melhor de três sets de um game. A troca de lados usa a paridade de games do set e conserva os comandos relativos à câmera de cada jogador. Ver o [registro de testes](../08-planning/e2e-validation.md).

## RUL-001
Pontuação 0, 15, 30, 40, game e set

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-002
Formato configurável pelo criador

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-003
Sem duração predeterminada

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-004
Saque manual com direção e potência

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-005
Alternância de saque a cada game

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-006
Duas tentativas de saque

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-007
Bola fora perde ponto conforme regras tradicionais

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-008
Apenas um quique antes da devolução

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-009
Aceleração a cada rebatida até limite

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-010
Reinício da aceleração a cada ponto

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-011
Poderes podem ignorar regras específicas

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-012
Derrota após prazo de desconexão

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-013
Resultado e revanche imediata

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-014
Set único, melhor de 3 ou 5

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-015
1, 3 ou 6 games por set

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-016
Deuce exige dois pontos de diferença

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-017
Sem tie-break; dois games de diferença

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-018
Set de um game termina no primeiro game vencido

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-019
Criador realiza primeiro saque

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-020
Troca de lados tradicional

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## RUL-021
Intervalos de 2 segundos entre pontos, 5 entre games e 10 entre sets

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

