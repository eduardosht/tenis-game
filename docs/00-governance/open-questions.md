# Questões e melhorias para planejamento futuro

O responsável declarou concluída a versão atual em 2026-12-14. Os registros abaixo preservam decisões e questões técnicas que podem orientar futuras versões. Não representam bloqueios nem tarefas ativas para o estado aceito atual. Os valores de poderes da versão atual estão consolidados em [current-release.md](current-release.md).

## ART-011 · Reações da arquibancada (20/12/2026)

O planejamento original prescrevia público estático. O responsável pediu expressamente que as pessoas da arquibancada reajam às conversas, ao espanto e às palmas durante os lances. Esse pedido resolve a divergência para esses gestos visuais no treino e na partida. Preservar a alternativa estática com movimento reduzido. A revisão não cria espectadores conectados, sons ou regras de pontuação. A abertura fica para depois da avaliação da quadra.

## ART-007 · Cabo no forehand baixo de treino (20/12/2026)

**Decisão do responsável em 20/12/2026** — Corrigir a mão no saibro e reservar a passada da imagem 2 para a rebatida em corrida. A primeira versão levava o pulso abaixo do piso na descida e aplicava a passada ao jogador parado.

No forehand baixo, a versão local gira a raquete visual no plano das cordas e prende a mão ao cabo. Centro, normal das cordas, sensor e tempos permanecem iguais. A quinta comparação da mão foi aceita para prosseguir. O responsável pediu o avanço para a [etapa 4](../08-planning/e2e-validation.md). A revisão da etapa 4 corrige a passagem da raquete diante do rosto no backhand alto do treino. O responsável aceitou a revisão para avançar à etapa 5. Falta avaliar a montagem compartilhada nas [nove cenas](../08-planning/manual-playtest.md). No mergulho sem alvo, a montagem visual afasta o aro e a mão do piso. Quando há alvo, preserva a pose da raquete calculada pelo treino. Conferir a transição entre as duas situações em bolas rasteiras.

## Hospedagem atual e futuras publicações

- A matriz de requisitos e `US-INF-002` registram Hostinger VPS como escolha aprovada. Em 2026-12-10, foi solicitado planejar a publicação automatizada em uma VPS HostGator, com referência ao painel [HostGator - Servidores](https://cliente.hostgator.com.br/servidores) e IP `143.95.217.57`.
- A versão aprovada está publicada na HostGator. O [estado da versão atual](current-release.md) identifica o commit, o release e os testes realizados.
- A implantação atual usa o IP, os domínios, o sistema operacional e os serviços registrados no [guia de produção](../07-infrastructure/production-and-migration-guide.md).
- A matriz preserva Hostinger como requisito do planejamento original. Uma decisão sobre hospedagem de versões futuras fica para o próximo planejamento.
- Para qualquer publicação futura, manter chave SSH e segredos fora do repositório.

## Fase 1 - contratos e execução

- O protocolo é descrito como versionado, mas o formato ainda não define campo/envelope de versão, política de compatibilidade nem comportamento de negociação. Os tipos iniciais não adicionam versão.
- Baseline aprovado: `seq` inteiro seguro positivo, crescente por sessão; duplicatas/valores menores rejeitados e saltos permitidos. `InputSessionGuard` aplica ordem por instância e está conectado ao movimento da sala. O servidor rejeita tick observado mais de 120 ticks atrás ou 6 à frente. Questões sobre reconexão simultânea e políticas de abuso ficam para futuras mudanças.
- Payloads e validações de `createRoom`, `joinRoom`, `selectLoadout`, `ready`, `start`, `snapshot`, `patch`, `privateState`, `reconnect`, `rematch` e `abandon` ainda não têm esquema detalhado.
- Baseline aprovado para transporte: direção por eixo `[-1, 1]` com normalização; movimento limitado a 60 mensagens/s (burst 60) e aplicado até 30 vezes/s com coalescência; comandos pontuais limitados a 8/s (burst 10); payload já decodificado limitado a 1.024 caracteres JSON; payload bruto WebSocket limitado a 4 KiB; campos extras rejeitados. **TBD:** confirmar compatibilidade do teto com o handshake/patch do Colyseus e validar sob rede/carga.
- O protocolo atual aceita `regular`, `backhand` e `smash` em `shotType`. A sala valida carga, expiração e cancelamento segundo o comportamento implementado. Detalhes e mensagens atuais estão em [game-protocol.md](../06-multiplayer/game-protocol.md).
- A documentação de arquitetura descreve fronteiras entre Game Core, física, habilidades e regras, mas ainda não define as APIs TypeScript completas desses módulos.
- A porta 2567 é um padrão operacional adotado para a inicialização Colyseus; validar sua adequação ao ambiente de hospedagem antes da publicação.
- O `pnpm-lock.yaml` está gerado e os seis pacotes passam build/typecheck no workspace usando dependências já disponíveis. Instalação limpa a partir do lockfile ainda precisa ser validada em CI/ambiente Linux; a auditoria de licenças transitivas também permanece pendente.

Estas questões preservam o contexto para uma futura fase. Não alteram o comportamento da versão encerrada.

## Lobby online - valores usados na versão atual

- A sala privada `match` implementa criação por convite/ID, limite de dois clientes, nome de exibição, configuração do anfitrião, prontidão bilateral e início pelo anfitrião. Esses fluxos são derivados de SES-001, SES-002, SES-006, SES-007, SES-008, SES-010 e SES-012.
- A versão de protocolo `1`, o limite de 24 caracteres para nome e a expiração de sala vazia após 5 minutos são os valores usados nesta versão.
- O identificador nativo da sala é o convite. Uma eventual alteração dessa política fica para planejamento futuro.
- O cliente web cria, compartilha e entra em salas. Movimento predito, bola, placar e reconexão estão implementados no código atual. A primeira versão publicada na HostGator permanece em uma revisão anterior.
- A regra de inatividade durante uma sala ocupada não está definida. A implementação só expira quando a sala fica vazia; não inferir inatividade pelo tempo sem input.

- Velocidade inicial, incremento por rebatida, janela fixa de timing, duração das animações, tolerância de contato, stamina e potência são os valores da versão atual. Não há tarefa de balanceamento ativa.
- Os cooldowns finais da versão atual são 20 s para Time Slow e 10 s para Curve Shot, Recovery, Flash Dash e Poison Shot. Os custos e efeitos implementados estão descritos em [ability-design-decisions.md](../02-game-design/ability-design-decisions.md).
- Time Slow custa 80% da stamina máxima. A seleção no lobby permite equipá-lo em qualquer um dos três espaços.
- Regras de saque let, faltas de pé, escolha de lado inicial e precedência dos intervalos; nenhum poder inicial possui exceção de pontuação explicitamente definida.
- Reconexão simultânea de ambos, identidade entre abas, definição de inatividade, política de abuso de reconexão.
- Limite de compensação de latência, limiares do ícone de conexão, tolerâncias de performance, hardware de referência.
- Quantidade de raquetes, modelos definitivos, cores exatas e licenças de assets.
- Custos de hospedagem, capacidade, estratégia de deploy sem interromper salas e provedores para futuras versões.
- Nome máximo e contabilização de acertos no treino.

## Valores de gameplay registrados durante a validação inicial

Em 2026-12-04, o usuário autorizou usar valores provisórios e editáveis para quadra, movimento, bola, timing e stamina durante a validação inicial. Esses valores evoluíram no código. Conforme o aceite de 2026-12-14, o comportamento que está no código atual é a versão final do jogo. Os registros desta seção preservam perguntas e observações da validação inicial para eventual planejamento futuro. Não são tarefas ativas nem alteram requisitos aprovados.

- Validar manualmente velocidades, janela de timing, tolerância de contato, consumo/regeneração de stamina, potência conforme stamina e intervalo do lançador.
- Validar se a velocidade mínima e máxima do lançador permanecem jogáveis para diferentes posições do jogador.
- Confirmar se o percentual de acerto deve contar tentativas de golpe ou bolas lançadas; a implementação atual registra no máximo um resultado por bola lançada.
- Confirmar se stamina infinita deve iniciar ativa no modo de treino.
- Ajustar, após playtest, as dimensões provisórias da quadra, posição do lançador/alvo, restituição da bola e deslocamento da mira em golpes `Good`.
- Validar o raio visual provisório de 0,045 m contra o collider físico de 0,034 m: legibilidade em voo, percepção do contato e consistência com uma bola tradicional.
- O usuário validou mecanicamente salto, mergulho e recuperação em 2026-12-07 e relatou naturalidade visual insuficiente. Uma primeira animação procedural provisória foi implementada na fase 3; validar manualmente contra `ART-007` e manter coerência entre animação, timing e sensor Rapier.
- A técnica procedural atende somente ao protótipo. Escolher na fase 8 se a arte definitiva usará animação procedural refinada ou rig/poses animadas; nenhum pacote, asset ou pipeline foi aprovado. Comparar também o volume do sensor da raquete com a área percebida no playtest.

## Atributo de saque potente - esclarecimento para efeitos visuais

- O rebrand deve comunicar visualmente o saque mais forte associado a atributo especial, conforme pedido do usuário em 2026-12-12. As regras atuais cobrem saque manual com direção e potência (`RUL-004`) e permitem poderes aplicáveis no saque (`ABL-013`), mas não identificam no catálogo um atributo de saque separado, seu gatilho exato, custo ou estado autoritativo.
- **TBD:** na implementação do feedback visual, vincular o efeito ao atributo/estado já aprovado no gameplay. Não criar atributo, valor, custo ou regra nova por causa da animação. Se esse atributo ainda não estiver especificado em gameplay/código, confirmar os detalhes antes de ligar o VFX.
- Validar os limites provisórios de alcance horizontal e vertical da raquete e se o alvo previsto no instante de contato deixa a animação legível sem esticar o braço.
- Confirmar em playtest se a postura lateral de `-0,48 rad` melhora a visibilidade/timing sem atrapalhar orientação de deslocamento. O mergulho automático foi solicitado pelo usuário; validar leitura da animação e se a carga fixa de 65%, a altura de 0,66 m e alcance de 1,55 m são adequados.
- Validar a margem provisória de 0,08 m acima da altura da rede usada pela assistência de mira. A assistência procura um ponto mais profundo quando o alvo indicado não permite cruzar a rede com essa margem.
- Validar o marcador de queda no lado do jogador. A projeção usa posição, velocidade e gravidade atuais da bola; colisões futuras e efeitos de spin ainda não são previstos.
- Validar em playtest os defaults provisórios de salto e mergulho em `packages/game-config/src/training.ts`: velocidade vertical inicial de 5,2 m/s e custo de 12 pontos; mergulho de 2,4 m em 0,42 s, recuperação de 0,45 s e custo de 20 pontos. A devolução automática por `F` usa altura máxima de contato de 0,66 m, alcance horizontal provisório de 1,55 m e carga fixa de 65%; confirmar se a janela de contato e a potência parecem justas.
- O mergulho começa somente no chão; sem direção pressionada, segue em direção à rede. Esses comportamentos foram adotados para viabilizar a primeira validação, mas não estão detalhados nos critérios aprovados e devem ser confirmados antes de estabilizar o controle.
- Confirmar se o salto deve ser permitido enquanto o jogador está se deslocando e se o mergulho deve permitir contato durante a recuperação. Nesta versão, o movimento horizontal permanece disponível no ar; `F` inicia deslocamento cinemático local e golpe automático no mesmo movimento, com colisão física limitada a bolas rasteiras durante a fase de mergulho.

## Modelo do personagem e recuo

- O anexo disponível é uma imagem 2D, não um modelo 3D importável. A implementação desta fase usa geometria procedural para aproximar a silhueta, a face deslocada e os membros. Para usar o mesh exato será necessário um asset 3D, como GLB/GLTF, e confirmação de licença/uso.
- A extensão vertical atual é moderada para continuar como bean arredondado compacto (`ART-004`). Validar manualmente se a proporção se aproxima o suficiente da imagem sem alterar esse requisito aprovado.
- A escala visual provisória da raquete é `0.90`; o sensor de contato foi ajustado para `0.34 x 0.32 x 0.19 m`. Validar se a raquete menor continua fácil de acertar e visualmente alinhada ao contato físico.
- A tecla `S` preserva o ângulo atual e anima a marcha a ré; confirmar no playtest se também deve preservar a orientação em diagonais de recuo.
- O mergulho agora antecipa a posição da bola por um passo fixo da física para reduzir falhas de contato causadas pelo deslocamento entre passos. Validar manualmente se o alcance continua coerente com a imagem da raquete e se a rebatida automática por `F` parece justa.

## Referencia de jogo e parametros locais - 2026-12-07

- A referencia de Mario Tennis Aces define composicao e leitura, nao assets. Confirmar manualmente se a camera elevada continua legivel em widescreen e resolucoes menores sem cortar linhas da quadra ou personagem.
- Confirmar a sensacao do smash carregado ao pressionar/soltar o botao direito: tempo de carga, diferenca entre golpe curto e cheio, custo de stamina e janela de timing. Os multiplicadores minimo `1.12` e maximo `1.55` sao defaults provisorios, respeitando o teto global aprovado de `200%`.
- Confirmar se o rastro ciano curto com duracao de `0.28 s` e largura maxima de `0.075 m` atende a leitura sem conflitar com `ART-016` (rastro normal discreto).
- Confirmar se a pegada na base do cabo e a amplitude lateral/vertical da raquete parecem naturais. O anchor e as poses seguem configuraveis e nao mudam o sensor Rapier.
- Geracao ou importacao de mesh 3D continua opcional. Antes de incorporar qualquer asset, confirmar licenca, permissao comercial, atribuicao, topologia e adequacao para rig e animacao.

### Interrupção segura da partida por desconexão - 2026-12-10

- Comportamento atual implementado: a desconexão durante a partida congela a sala em `interrupted`, sem conceder vitória ou somar ponto; a tela restante oferece saída e informa que o resultado não será contabilizado.
- Reconexão, abandono com resultado e revanche seguem pendentes de decisão; esse recorte evita simular a partida contra um jogador ausente.
