# Comportamento dos poderes na versão atual

Esta especificação descreve as regras finais vigentes após a decisão de recurso único registrada em 2026-12-18. Os valores estão em `packages/game-config/src/training.ts`; o servidor valida o estado online e cobra os custos. Consulte também as [regras comuns](abilities.md), [Time Slow](time-slow.md) e [sistema de recursos](resource-system.md).

## Custos e cooldowns finais

Todos os custos são porcentagens da stamina máxima, debitadas da mesma barra usada por movimento e golpes. O custo não varia com o saldo atual. Se o saldo for insuficiente, o poder não ativa e não inicia cooldown.

| Poder | Custo de Stamina | Cooldown |
|---|---:|---:|
| Time Slow | 80% | 20 segundos |
| Curve Shot | 25% | 10 segundos |
| Recovery | 25% | 10 segundos |
| Flash Dash | 50% | 10 segundos |
| Poison Shot | 50% | 10 segundos |

## Curve Shot

- Pode ser ativado no saque ou no rally. Aplica-se à próxima tentativa de golpe do jogador. O saque deve respeitar a área diagonal válida.
- O lado do mouse em relação ao centro do alvo escolhe a direção da curva.
- A carga do golpe controla força e profundidade. O poder controla a curva.
- A bola faz uma curva em S, muda de lado durante o voo e volta à trajetória original antes do quique. Com a mira central, começa pela direita. A amplitude diminui perto das linhas.
- Custa 25% da stamina máxima. Recarga de 10 segundos, iniciada ao ativar.
- Se o golpe falhar depois da ativação, o custo e a recarga são mantidos, conforme ABL-009.
- Encerrar efeito pendente ao fim do ponto, conforme ABL-015.

## Recovery

- Pode ser ativado em qualquer fase jogável, inclusive entre pontos e durante o saque, se houver stamina suficiente. Com stamina cheia, não ativa nem cobra custo.
- Custa 25% da stamina máxima e restaura imediatamente 30% da máxima, limitado ao valor máximo; portanto, o ganho líquido é 5 pontos percentuais quando há saldo suficiente.
- Recarga de 10 segundos, iniciada ao ativar.

## Flash Dash

- Pode ser ativado em resposta a qualquer golpe do adversário, incluindo saque e rebatida em rally.
- Antes da rede, o comando fica pendente até a bola se aproximar do primeiro quique. Com a bola já no próprio campo, o teleporte e a devolução são imediatos. No saque online, aguarda o quique válido. A stamina e a recarga são aplicadas quando a devolução pendente é executada.
- O jogador não escolhe a direção. A bola segue reta para frente, em direção ao campo adversário.
- Custa 50% da stamina máxima e tem recarga de 10 segundos.
- Executa uma rebatida padrão automática, sem carga ou mira. A trajetória reta deve passar pela rede e cair dentro das linhas adversárias; o alvo recebe ajuste automático mínimo para manter validade, inclusive perto das laterais.
- Feedback visual: rastro azul elétrico curto do jogador até a bola e destaque discreto no contato, sem alterar a leitura da bola.
- Pode ser ativado desde a rebatida do adversário (inclusive saque) até depois do primeiro quique válido no lado do usuário, enquanto a bola permanecer dentro da quadra. Não pode salvar após o segundo quique ou bola fora.

## Poison Shot

- Pode ser ativado antes do saque ou durante a troca de bola. O próximo golpe do usuário deixa a bola verde. No saque, a bola precisa cair na área de serviço diagonal válida.
- Uma falta consome a ativação, stamina e recarga, conforme ABL-009. O veneno não passa ao segundo saque.
- A primeira devolução válida do adversário transfere o veneno da bola para ele. A lentidão termina quando esse mesmo jogador rebate novamente ou quando o ponto acaba.
- Na escala de velocidade, a corrida vale 3/3 e a caminhada 2/3. Envenenado, o jogador anda a 1/3 (metade da caminhada) e com Shift alcança a caminhada normal (2/3).
- Custa 50% da stamina máxima. A recarga individual é de 10 segundos, iniciada na ativação conforme ABL-006/007.
- Enquanto a bola estiver envenenada, ela fica verde até o adversário rebater. Após o contato, exibir símbolo pequeno de caveira acima do personagem e tom esverdeado leve até o fim do efeito.
- Não cobrir bola, personagem ou HUD.

## Time Slow

- Custa 80% da stamina máxima e tem cooldown de 20 segundos.
- Duração máxima de 5 segundos reais; o usuário mantém velocidade normal e os demais relógios seguem os fatores aprovados em [time-slow.md](time-slow.md).
- A stamina regenera conforme a escala temporal já implementada. Rebatidas não concedem stamina.

## Interface e controles

- Exibir uma única barra discreta de Stamina diretamente acima dos poderes, centralizados na parte inferior da tela. A mesma barra mostra o recurso usado por movimento, golpes e poderes.
- Mostrar o custo percentual da stamina máxima e o cooldown em cada espaço equipado; custos e cooldowns do adversário permanecem privados.
- Um botão com `?` no canto inferior direito abre o modal **CONTROLES**. A lista usa ícones/keycaps pequenos e descreve os comandos disponíveis no modo atual.
- Treino e online: teclas 1 a 5 para os cinco poderes; no online todos permanecem equipados em toda partida conforme DEC-ABL-017.

## Melhorias futuras

Intensidade do Curve Shot, retorno do Flash Dash, custos e recargas permanecem como estão na versão atual. Uma eventual revisão será planejada em uma etapa futura.
