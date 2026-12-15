# Registro de decisões

## DEC-RES-001 — Ganho de energia especial

Em 2026-12-13, o usuário definiu o ganho antes pendente em RES-006. Cada saque válido e cada rebatida bem-sucedida rendem 5% da capacidade máxima. Saques em falta não geram energia. A energia persiste entre pontos e o ganho é suspenso durante o Time Slow.

A entrevista de dez etapas é a fonte de aprovação. Cada entrada da [matriz](requirements-matrix.md) constitui uma decisão aprovada. Alterações exigem registro do ID, decisão anterior, nova decisão, justificativa, impactos e aprovação do responsável. Recomendações não substituem requisitos.

## DEC-REL-001 — Encerramento da versão atual

Em 2026-12-14, o responsável declarou concluída a versão atual do jogo e o rebrand. Melhorias futuras serão planejadas em outra etapa. Os itens ainda abertos em roteiros e no backlog passam a ser referências futuras, sem trabalho ativo nesta versão.

A primeira versão foi implantada na VPS HostGator e ainda não recebeu o código mais recente do repositório. A revisão implantada não está registrada. O estado operacional está descrito em [current-release.md](current-release.md). Esta decisão registra a implantação existente e não solicita uma nova publicação.

## DEC-ABL-015 — Cooldowns da versão atual

Em 2026-12-14, o responsável definiu como finais para a versão atual os cooldowns já usados no código em `packages/game-config/src/training.ts`. Essa configuração compartilhada é lida pelo servidor e pela interface.

| Poder | Cooldown |
|---|---:|
| Time Slow | 20 segundos |
| Curve Shot | 10 segundos |
| Recovery | 10 segundos |
| Flash Dash | 10 segundos |
| Poison Shot | 10 segundos |

Esta decisão substitui para a versão atual a referência de 20 segundos de Poison Shot em DEC-ABL-004. Mudanças futuras exigem planejamento próprio.

## DEC-MP-001 - Baseline do protocolo de gameplay autoritativo

- **Data/aprovação:** 2026-12-10; o usuário aprovou a proposta de decisões do protocolo.
- **Decisão anterior:** contrato de gameplay RECOMMENDED, com semântica incompleta para `seq`, `tick`, vetores, mira e carga de golpe.
- **Nova decisão:** adotar como baseline de projeto a proposta em [`protocol-decisions-proposal.md`](../06-multiplayer/protocol-decisions-proposal.md): identidade derivada da sessão; comandos sequenciados; tick de execução definido pelo servidor; direção por eixo limitada a `[-1, 1]` e normalizada; carga calculada pelo tempo observado no servidor; simulação alvo de 60 Hz, física 120 Hz e publicação 30 Hz; estado privado enviado somente ao dono.
- **Valores iniciais aceitos para orientar a implementação:** até 30 atualizações contínuas por segundo e teto de 1 KiB para uma mensagem de entrada. Devem ser medidos e ajustados se a responsividade, o transporte ou o custo por sala exigir; não constituem resultado de teste de carga.
- **Justificativa:** estabelecer uma base server-authoritative antes de integrar gameplay em rede, reduzindo a autoridade concedida ao cliente e evitando cálculo duplicado de física e placar.
- **Impactos:** o protocolo da partida deve distinguir tipo de golpe no `chargeStart`; `smash` deixa de ser ação independente. O servidor mede carga e valida estado/fase; clientes enviam intenções e consomem snapshots.
- **Ainda TBD / gate técnico:** forma de negociação de versão; janela de ticks atrasados/futuros e compensação; limites de taxa para abuso; semântica de liberação sem carga e desconexão durante carga; custo real de Rapier por sala. Confirmar suporte do Rapier no Node antes de ligar a simulação.
- **Escopo:** esta decisão aprova o baseline de contrato, não comprova implementação, performance, estabilidade nem aceite manual.

## DEC-ABL-001 - Remover Blink do catálogo

- Data: 2026-12-13.
- Decisão: remover Blink do catálogo inicial por se sobrepor ao Flash Dash. Manter seis poderes: Curve Shot, Time Slow, Recovery, Flash Dash, Super Jump e Gravity Shot.
- Flash Dash: teleporte até a bola, rebatida garantida e alvo aleatório dentro da quadra adversária. A trajetória precisa passar pela rede e quicar dentro das linhas.
- Impacto: atualizar matriz de requisitos, especificação de poderes, Art Bible, backlog e implementação futura.

## DEC-ABL-002 - Remover Super Jump do catálogo

- Data: 2026-12-13.
- Decisão: remover Super Jump por não fazer mais sentido para o jogo.
- Impacto: catálogo inicial reduzido a Curve Shot, Time Slow, Recovery, Flash Dash e Gravity Shot. Atualizar requisitos, Art Bible, backlog e implementação futura.

## DEC-ABL-003 - Substituir Gravity Shot por Poison Shot

- Data: 2026-12-13.
- Decisão: remover Gravity Shot e incluir Poison Shot no catálogo.
- Efeito: a próxima rebatida aplica veneno à bola. Quando o adversário rebate, sua velocidade sem Shift fica reduzida até a rebatida seguinte. Shift permite correr na velocidade normal de corrida.
- Valores de redução, custo, recarga e feedback visual detalhado ainda precisam ser definidos.

## DEC-ABL-004 - Valores e feedback do Poison Shot

- Data: 2026-12-13.
- Custo: 50% da energia especial.
- Velocidades de referência: envenenado 1/3 da escala de corrida; caminhada normal 2/3; corrida normal com Shift 3/3. Durante veneno, Shift fica limitado à caminhada normal (2/3).
- A bola fica verde até o adversário rebatê-la. Após o contato, uma caveira discreta aparece acima do personagem e o tom esverdeado permanece até a próxima rebatida.
- Registro histórico: esta entrada adotava 20 segundos para Poison Shot. O valor vigente da versão atual é 10 segundos, conforme DEC-ABL-015 e `packages/game-config/src/training.ts`. A duração do efeito termina na próxima rebatida do adversário.

## DEC-ABL-005 - Saque e devolução com poderes

Em 2026-12-13, o produto confirmou Poison Shot no saque diagonal e no rally. A lentidão com Shift permite apenas caminhar normalmente. Flash Dash devolve em linha reta com força padrão, substituindo o alvo aleatório de DEC-ABL-001. Ver [regras vigentes](../02-game-design/ability-design-decisions.md).

## DEC-ABL-006 - Custo do Curve Shot

Em 2026-12-13, o usuário aprovou custo de 25% da energia especial por ativação. Não consome stamina.

## DEC-ABL-007 - Custo do Recovery

Em 2026-12-13, o usuário aprovou custo de 25% da energia especial por ativação. O poder restaura 30% da stamina máxima e não pode ser usado com a stamina cheia.

## DEC-ABL-008 - Recovery em fases jogáveis e Poison Shot no saque

Em 2026-12-13, o usuário confirmou que Recovery pode ser ativado em qualquer fase jogável, se houver energia e a stamina não estiver cheia. Confirmou também Poison Shot no saque e rally, mantendo a área diagonal válida.

## DEC-ABL-009 - Intensidade do Curve Shot

Em 2026-12-13, o usuário aprovou curva moderada e fixa por ativação, contínua durante o voo. A carga do golpe controla força e profundidade, sem aumentar a curvatura.

## DEC-ABL-010 - Restauração do Recovery

Em 2026-12-13, o usuário confirmou que Recovery restaura 30% da stamina máxima imediatamente, até o limite configurado.

## DEC-ABL-011 - Trajetória válida do Flash Dash

Em 2026-12-13, o usuário confirmou rebatida automática reta e sem mira lateral, com ajuste mínimo para quicar dentro das linhas adversárias, inclusive perto das laterais.

## DEC-ABL-012 - Curve Shot também no saque

Em 2026-12-13, o usuário confirmou Curve Shot no saque e no rally. A regra normal da área diagonal de saque continua valendo.

## DEC-ABL-013 - HUD dos poderes

Em 2026-12-13, o usuário escolheu barra compacta com três espaços equipados, energia compartilhada e cooldown por ícone. Stamina fica em medidor separado.

## DEC-ABL-014 - Posição da barra de poderes

Em 2026-12-13, o usuário posicionou a barra compacta no canto inferior esquerdo, acima da stamina.
