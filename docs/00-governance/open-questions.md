# Pendências — TBD (a definir)

## Fase 1 - contratos e execução

- O protocolo é descrito como versionado, mas o formato ainda não define campo/envelope de versão, política de compatibilidade nem comportamento de negociação. Os tipos iniciais não adicionam versão.
- Limites e regras de `seq` e `tick` (início, inteiros, janela máxima, rejeição e recuperação de comandos fora da janela) ainda precisam de decisão. A validação inicial aceita somente números finitos e não estabelece esses limites.
- Payloads e validações de `createRoom`, `joinRoom`, `selectLoadout`, `ready`, `start`, `snapshot`, `patch`, `privateState`, `reconnect`, `rematch` e `abandon` ainda não têm esquema detalhado.
- Limites dos vetores `direction` e `aim`, requisitos por tipo de ação, tamanhos máximos de mensagens, frequência de entrada e política para propriedades desconhecidas precisam ser definidos antes de conectar o contrato ao transporte.
- A documentação de arquitetura descreve fronteiras entre Game Core, física, habilidades e regras, mas ainda não define as APIs TypeScript completas desses módulos.
- A porta 2567 é um padrão operacional adotado para a inicialização Colyseus; validar sua adequação ao ambiente de hospedagem antes da publicação.
- O registro npm não respondeu no ambiente de implementação. O `pnpm-lock.yaml` precisa ser gerado quando houver acesso ao registro. A inspeção dos metadados dos pacotes diretos selecionados indicou licenças MIT e Apache-2.0; a auditoria da árvore transitiva precisa ser concluída com o lockfile. Os manifestos não constituem evidência de instalação.

Estas pendências não alteram requisitos aprovados. Permanecem abertas para investigação ou decisão antes de fases que dependam delas.

- Velocidade inicial, incremento por rebatida, janela fixa de timing, duração das animações e tolerância de contato.
- Energia por rebatida, custos e cooldowns individuais (mínimo 20 s), consumo e regeneração de stamina, potência mínima e máxima.
- Curve e Gravity: intensidade, direção, duração e composição de forças; Blink e Dash: distância, direção e colisões; Super Jump: altura; Recovery: quantidade.
- Time Slow: ordem atômica de rebatida/encerramento, consumo de stamina durante movimento normal, restauração de velocidade com modificadores concorrentes; validar Rapier com escalas individuais.
- Regras de saque let, faltas de pé, escolha de lado inicial e precedência dos intervalos; nenhum poder inicial possui exceção de pontuação explicitamente definida.
- Reconexão simultânea de ambos, identidade entre abas, definição de inatividade, política de abuso de reconexão.
- Limite de compensação de latência, limiares do ícone de conexão, tolerâncias de performance, hardware de referência.
- Quantidade de raquetes, modelos definitivos, cores exatas e licenças de assets.
- Custos Hostinger, região disponível, capacidade real e estratégia de deploy sem interromper salas.
- Regras de tutorial, nome máximo, comportamento de energia em saque válido e contabilização de acertos no treino.

## Defaults provisórios para a primeira validação manual

Em 2026-12-04, o usuário autorizou usar defaults provisórios e editáveis para quadra, movimento, bola, timing e stamina, sem tratá-los como balanceamento aprovado. O código marca esse conjunto como `prototypeOnly` e o concentra em `packages/game-config/src/training.ts`. A autorização permite testar a fatia local; não altera os requisitos aprovados nem encerra os TBDs abaixo.

- Validar manualmente velocidades, janela de timing, tolerância de contato, consumo/regeneração de stamina, potência conforme stamina e intervalo do lançador.
- Validar se a velocidade mínima e máxima do lançador permanecem jogáveis para diferentes posições do jogador.
- Confirmar se o percentual de acerto deve contar tentativas de golpe ou bolas lançadas; a implementação atual registra no máximo um resultado por bola lançada.
- Confirmar se stamina infinita deve iniciar ativa no modo de treino.
- Ajustar, após playtest, as dimensões provisórias da quadra, posição do lançador/alvo, restituição da bola e deslocamento da mira em golpes `Good`.
