# Shot System

Status: APPROVED — requisitos da entrevista v1.0.

## SHT-001
Apenas golpe reto e smash inicialmente

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## SHT-002
Botão específico por golpe

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## SHT-003
Segurar clique esquerdo carrega e soltar inicia golpe

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## Interação de carga e medidor circular (detalhamento do protótipo)

**Requisitos relacionados:** `SHT-003`, `SHT-007`, `SHT-009` e `SHT-010`.

- O botão esquerdo prepara o backhand, o direito prepara o forehand e o central prepara o smash. A direção da mira é independente do lado escolhido.
- Enquanto o botão estiver pressionado, mostrar ao lado do personagem um medidor circular visível e iluminado, sem texto visível. Somente o anel externo é preenchido conforme a carga, com gradiente do azul claro (carga baixa) ao vermelho (carga alta).
- A barra completa em `maxChargeSeconds`; o valor atual é `0,7 s` e é provisório/editável. Ao chegar a 100%, a carga permanece completa até soltar o botão.
- Soltar inicia a animação e o golpe correspondente. A carga participa da força do golpe: o golpe normal usa a faixa de carga existente; o smash aplica o multiplicador progressivo configurado. Os golpes comuns aceitam também a proximidade da bola na janela de rebatida. O alcance assistido é configurado em assistedReach.
- Carga maior também aumenta progressivamente a profundidade do alvo no lado adversário, para que um golpe mais forte percorra mais quadra. A mira horizontal do mouse é preservada e a assistência continua limitando a queda às linhas válidas. A faixa de multiplicadores de carga já configurada controla esse efeito; seus valores continuam provisórios para validação manual.
- O smash do botão do meio consome 40% da stamina máxima quando rebate a bola com sucesso; o custo não escala com o tempo carregado. O golpe normal mantém o custo proporcional à carga.
- O medidor desaparece quando o botão é solto ou a janela perde foco. Ele comunica a força carregada e não decide sozinho se houve contato com a bola.

Este detalhamento da fase 3 não altera os critérios aprovados acima; tempo de carga, aparência do anel e multiplicadores permanecem provisórios para validação manual.

## SHT-011
Carga maior aumenta a profundidade do golpe no lado adversário

**Aceite:** com stamina e timing equivalentes e mirando para a mesma região horizontal, uma carga maior deve produzir um ponto de queda mais distante da rede; a bola deve continuar respeitando a assistência e os limites da quadra.

## SHT-004
Janela de timing fixa

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## SHT-005
Feedback somente após golpe: Perfect, Good, Miss

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## SHT-006
Timing ruim reduz potência e precisão

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## SHT-007
Potência máxima depende de stamina

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## SHT-008
Mira assistida mantém bola dentro em golpe bem executado

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## SHT-009
Smash com o botão do meio

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## SHT-010
Contato físico ou por proximidade na janela do golpe

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## SHT-012
Medidor de força legível e brilho progressivo

**Aceite:** durante a carga, o anel permanece legível sobre a quadra, usa cores saturadas e aumenta o brilho com o progresso; o centro permanece transparente.

## SHT-013
Golpe insuficiente colide com a rede

**Aceite:** quando a trajetória não consegue passar acima da rede, a bola colide com a rede, perde o movimento horizontal e cai junto a ela, sendo contabilizada como erro.

