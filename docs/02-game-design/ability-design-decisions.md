# Comportamento dos poderes na versão atual

Esta especificação descreve a versão concluída do jogo. Para a versão atual, os valores implementados em `packages/game-config/src/training.ts` são finais. Mudanças posteriores serão planejadas separadamente. Consulte também as [regras comuns](abilities.md) e o [Time Slow](time-slow.md).

## Cooldowns finais da versão atual

| Poder | Cooldown no código |
|---|---:|
| Time Slow | 20 segundos |
| Curve Shot | 10 segundos |
| Recovery | 10 segundos |
| Flash Dash | 10 segundos |
| Poison Shot | 10 segundos |

## Curve Shot

- Pode ser ativado no saque ou no rally. Aplica-se à próxima tentativa de golpe do jogador. O saque deve respeitar a área diagonal válida.
- O lado do mouse em relação ao centro do alvo escolhe a direção da curva.
- A carga do golpe controla força e profundidade. O poder controla a curva.
- A bola faz uma curva em S, muda de lado durante o voo e volta à trajetória original antes do quique. Com a mira central, começa pela direita. A amplitude diminui perto das linhas.
- Custo aprovado: 25% da energia especial por ativação. A stamina não é consumida.
- Recarga de 10 segundos, conforme ABL-006. Começa ao ativar.
- Se o golpe falhar depois da ativação, o custo e a recarga são mantidos, conforme ABL-009.
- Encerrar efeito pendente ao fim do ponto, conforme ABL-015.

## Recovery

- Com stamina cheia, bloquear a ativação sem custo nem recarga.
- Pode ser ativado em qualquer fase jogável, inclusive entre pontos e durante o saque, se houver energia suficiente.

- Restaurar imediatamente 30% da stamina máxima, limitado ao máximo configurado.
- Custo aprovado: 25% da energia especial por ativação. A stamina não é consumida para ativar.
- Recarga de 10 segundos, conforme ABL-006. Começa ao ativar.
- A versão atual restaura 30% da stamina máxima.

## Flash Dash

- Pode ser ativado em resposta a qualquer golpe do adversário, incluindo saque e rebatida em rally.
- Antes da rede, o comando fica pendente até a bola se aproximar do primeiro quique. Com a bola já no próprio campo, o teleporte e a devolução são imediatos. No saque online, aguarda o quique válido. A energia e a recarga são aplicadas na execução.
- O jogador não escolhe a direção. A bola segue reta para frente, em direção ao campo adversário.
- Custo aceito: 50% da energia especial. Recarga de 10 segundos, iniciada na ativação.
- Executa uma rebatida padrão automática, sem carga ou mira. A trajetória reta deve passar pela rede e cair dentro das linhas adversárias; o alvo recebe ajuste automático mínimo para manter validade, inclusive perto das laterais.
- Feedback visual: rastro azul elétrico curto do jogador até a bola e destaque discreto no contato, sem alterar a leitura da bola.
- Pode ser ativado desde a rebatida do adversário (inclusive saque) até depois do primeiro quique válido no lado do usuário, enquanto a bola permanecer dentro da quadra. Não pode salvar após o segundo quique ou bola fora.

## Poison Shot

- Pode ser ativado antes do saque ou durante a troca de bola. O próximo golpe do usuário deixa a bola verde. No saque, a bola precisa cair na área de serviço diagonal válida.
- Uma falta consome a ativação e mantém a recarga, conforme ABL-009. O veneno não passa ao segundo saque.
- A primeira devolução válida do adversário transfere o veneno da bola para ele. A lentidão termina quando esse mesmo jogador rebate novamente ou quando o ponto acaba.
- Na escala de velocidade, a corrida vale 3/3 e a caminhada 2/3. Envenenado, o jogador anda a 1/3 (metade da caminhada) e com Shift alcança a caminhada normal (2/3).
- Custo aprovado: 50% da energia especial. Stamina independente. Recarga individual de 10 segundos, iniciada na ativação conforme ABL-006/007.
- Enquanto a bola estiver envenenada, ela fica verde até o adversário rebater. Após o contato, exibir símbolo pequeno de caveira acima do personagem e tom esverdeado leve até o fim do efeito.
- Não cobrir bola, personagem ou HUD.

## Energia especial

Cada saque válido e cada rebatida bem-sucedida rendem 5% da barra. Saques em falta não geram energia. Sem gastos, são 20 ações válidas para encher a barra a partir de zero. A energia persiste entre pontos e não aumenta durante o Time Slow. Ver [RES-004 a RES-008](resource-system.md#res-004).

## Melhorias futuras

A intensidade do Curve Shot, o retorno do Flash Dash, custos e recargas permanecem como estão na versão atual. Uma eventual revisão será planejada em uma etapa futura.

## Interface de poderes

- Exibir barra compacta com os três poderes equipados, energia especial compartilhada e recarga em cada ícone.
- A ativação usa a tecla numérica do espaço equipado.
- Posicionar a barra no canto inferior esquerdo, alinhada acima do medidor de stamina.
- Manter o medidor de stamina separado.
