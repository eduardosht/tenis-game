# Training Mode

Status: APPROVED — requisitos da entrevista v1.0.

Na fatia local de treino, a largura da quadra é ampliada para 11 m como ajuste visual/jogável provisório solicitado pelo usuário. Isso não redefine as dimensões da quadra de partidas oficiais; validar a leitura e o alcance manualmente.

## TRN-001
Quadra livre individual compartilhada com multiplayer

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## TRN-002
Simulação local reutiliza Game Core

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## TRN-003
Lançador automático com apenas velocidade configurável

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## TRN-004
Stamina infinita opcional para movimento, golpes e poderes; cooldowns continuam independentes

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## TRN-005
Cooldowns desativáveis

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## TRN-006
Painel lateral recolhível

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## TRN-007
Troca livre de poderes sem reiniciar

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## TRN-008
Contador de rebatidas, erros e percentual de acertos

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## TRN-009 — Modos locais de treino
O jogador pode alternar entre **Rebatida** (lançador automático existente), **Saque** (serviço manual com carregamento) e **Partida contra robô** (oponente visual, saque inicial do robô e devoluções automáticas dos golpes que chegam ao lado dele).

**Aceite:** em pelo menos três trocas consecutivas, cada bola do jogador que pingar dentro da metade do robô deve ser devolvida dentro da metade do jogador, e o treino não deve apresentar condição de fim de partida.

**Implementação:** a troca entre jogador e robô é contínua, sem encerrar por contagem de games ou trocas. Depois de um quique válido, o robô acompanha a bola com velocidade limitada, alcança a posição real de contato e devolve com trajetória assistida para dentro da quadra. Os alvos alternam entre esquerda e direita e entre bolas mais curtas e mais profundas para exigir reposicionamento. Se a bola do jogador sair, o treino alimenta uma nova bola em vez de encerrar a sessão.

## TRN-010 — Movimento e animação do saque
No modo Saque, o centro do personagem fica entre 0,80 m e 1,50 m atrás da linha de fundo, dentro da metade correspondente. O robô também volta para trás da linha antes de iniciar uma nova bola. A posição de recepção e o lançador do treino de rebatidas são independentes da posição de saque. Ao iniciar um serviço, lança a bola com a mão livre, prepara a raquete atrás da cabeça e bate na bola acima da cabeça. O movimento fica bloqueado durante a sequência do saque.

**Aceite:** o braço da raquete sobe em trajetória compacta até a posição de carga, faz uma queda curta atrás da cabeça e acelera para a frente até o contato; não descreve um círculo largo por trás do tronco. A bola sai da mão livre em arco balístico e chega ao ponto de contato no mesmo instante da raquete. Tronco, joelhos, braço de lançamento e acompanhamento devem evoluir sem saltos de pose.

## TRN-011 — Serviço cruzado
Cada serviço válido deve cruzar a rede e cair na caixa diagonal de serviço do lado oposto. A caixa alterna entre os lados de serviço a cada tentativa iniciada. A mira escolhe um destino dentro da caixa; ela não altera a força do serviço.

**Aceite:** trajetória calculada mantém a bola dentro dos limites diagonais da caixa e acima da rede no cruzamento. Alvos centrais que não cruzem para o quadrante diagonal são deslocados para dentro da caixa válida.

## TRN-012 — Potência controlada pela carga
A força do golpe depende da carga acumulada pelo jogador. A posição do cursor escolhe a direção e a região de destino, mas sua distância em relação à rede ou à quadra não altera a força nem desloca o ponto de aterrissagem para mais longe.

**Aceite:** a carga modifica a velocidade do golpe; a mira permanece no ponto solicitado, respeitando a assistência de trajetória e os limites da quadra. A trajetória de maior carga deve procurar uma passagem segura acima da rede antes de registrar erro.

