# Contratos multiplayer — RECOMMENDED

## Saque e sincronização em operação desde 21/12/2026

O cliente usa Colyseus sobre WebSocket seguro em produção. O contrato de sala permanece na versão 2. A simulação autoritativa roda a 60 Hz, com dois subpassos Rapier por tick. Patches públicos e atualizações privadas periódicas seguem a 30 Hz. A mensagem privada de contato `hitQuality` admite `chargeRatio` de 0 a 1 calculado pelo servidor. As faixas visuais do saque usam a porcentagem arredondada, fraco abaixo de 30%, médio entre 30% e 84%, forte a partir de 85%. O resultado do ponto segue a trajetória validada pelo servidor.

Na fase `playing`, com `ballActive=false`, só o sacador permanece fixo. A mira e os números de sequência continuam atualizados. Movimento, corrida e salto do sacador ficam bloqueados até o lançamento. O quique na mão livre é apenas visual. A primeira falta permite outra tentativa. Ao encerrar o voo, o servidor limpa golpes e cargas pendentes antes de abrir uma nova janela de saque. Ao sair do intervalo, redefine a bola para `waiting`.

Em 21/12, o cliente exibia a bola com dois ticks de atraso e até 100 ms de extrapolação. A revisão de 22/12 atualizou esse limite conforme a trajetória. O relógio visual não retrocede na mesma trajetória, a altura respeita o piso e a extrapolação acompanha Time Slow. Uma lacuna superior a 12 ticks reinicia o histórico. Após 180 ms sem amostra durante o voo, a tela sinaliza sincronização até chegar estado novo. O cliente não simula um resultado de ponto na ausência de dados.

## Fluidez online em produção (22/12/2026)

O cliente mantém o protocolo e o atraso nominal de dois ticks. A cada quadro, aplica o movimento local previsto e suaviza apenas a diferença que já existia antes da entrada daquele quadro. A constante de tempo é de 75 ms. Ao caminhar, a correção fica limitada a 65% do passo. Diferenças de 75 cm ou mais e quadros a partir de 250 ms reposicionam o modelo imediatamente. O medidor de força acompanha o modelo exibido.

Para a bola, o relógio visual absorve a variação entre entregas ajustando o avanço em até 20% por quadro durante a reprodução contínua. Em voo reto confirmado (`flying` ou `bounce`), o cliente prolonga o arco atual por até 650 ms desde o último estado, limitado pelo chão e por possível contato com a rede. Trajetórias curvas e eventos desconhecidos mantêm o limite de 100 ms. O cálculo respeita Time Slow. A lacuna acima de 12 ticks limpa as amostras antigas e preserva o avanço visual se a atualização atrasada ainda corresponde à continuação do arco reto. O aviso de sincronização continua aos 180 ms. Quiques, novas rebatidas e pontos dependem do servidor.

## Estado implementado da partida - 2026-12-19

Política de fase aplicada no servidor: movimento e cancelamento de carga são aceitos durante intervalos da partida; início/liberação de golpe e `jump` exigem um ponto em jogo; `ability` é validado no servidor conforme os recursos e o equipamento do jogador. O servidor executa o salto com gravidade e velocidade vertical configuradas, cobra a Stamina e replica a altura; `dive` permanece fora do recorte online.

A saída voluntária durante a partida mantém o estado `interrupted` sem vitória automática. Em queda de conexão durante o jogo, `onDrop` reserva a vaga por 30 s reais. A fase `reconnecting` congela a simulação e impede ações até o retorno. Se o prazo terminar, o servidor publica `completed` e o adversário vence. A retomada preserva o placar, limpa efeitos e reinicia o ponto com a stamina e os tempos de recarga do início do ponto. A queda em intervalo preserva o tempo restante e os recursos desse intervalo.

O navegador usa reconexão do Colyseus sem enfileirar comandos durante a queda. Para recarregar a página na mesma aba, o token individual e a seleção de poderes ficam no sessionStorage por endpoint e sala. O link compartilhado continua contendo apenas a identificação da sala. A autoridade sobre o equipamento permanece no servidor.

O servidor publica `endsSwapped` no estado da sala e na mensagem privada de movimento. O valor segue a troca prevista pelo placar ao final dos games ímpares, exceto após o fim da partida. Jogadores mantêm identidade, recursos e mira local. A simulação converte posições, trajetórias, contato da raquete, curva, quadrante de saque e teletransporte para o lado atual. A tela mantém o jogador local próximo da câmera. Para reconciliar movimento, usa o lado da própria mensagem privada, que pode chegar antes da atualização pública.

A mensagem privada `hitQuality` pode incluir `stroke` em contatos bem-sucedidos (serve, regular, backhand ou smash) para selecionar o som local.

O contrato abaixo continua sendo a referência recomendada; esta seção registra o recorte já conectado ao código. `MatchRoom` aceita `move`, `chargeStart`, `chargeRelease` e `chargeCancel`, usa sequência crescente por sessão, calcula carga e stamina no servidor, valida lado do saque e uma zona espacial provisória de alcance, simula a bola com Rapier e publica bola/placar. O cliente online envia movimento, mira e carga e renderiza o estado da sala.

A sala usa o acumulador de passo fixo do Colyseus a 60 Hz. Cada passo ativo mantém dois subpassos físicos de 1/120 s e o envio privado a cada dois passos. A versão instalada do Colyseus limita a recuperação a cinco passos por chamada. O contador de simulação replicado permite estimar a frequência observada durante a partida. Essa medida não equivale à taxa de renderização ou ao número de mensagens recebidas.

O servidor aceita `tick` observado até 120 ticks atrás ou 6 à frente; limita mensagens de movimento a 60 por segundo (burst 60) e comandos pontuais a 8 por segundo (burst 10), rejeita input decodificado acima de 1.024 caracteres JSON e limita cada mensagem bruta WebSocket a 4 KiB. `move` continua coalescido/amostrado a no máximo 30 Hz. O cliente prediz o movimento local e reconcilia posição/stamina com o estado privado e a sequência confirmada pelo servidor, reaplicando comandos pendentes; o rival continua interpolado, inclusive a altura de salto replicada, e a bola usa buffer de snapshots com extrapolação curta por velocidade/gravidade para renderização, sempre corrigida pelo servidor. Cargas agora são canceladas em perda de foco/ponteiro e expiram no servidor após o limite máximo mais 5 s. O salto autoritativo está disponível apenas durante o ponto e ajusta a zona vertical de contato da raquete pela altura do jogador. Mergulho e colisão física da raquete animada seguem fora do recorte. O limite bruto ainda precisa ser validado com o handshake/patch do Colyseus e o ciclo de dois clientes.

Mensagens versionadas, validadas em runtime; identidade derivada da sessão, nunca do payload. A versão atual do contrato comum de sala é `2`; clientes `1` são rejeitados. Esta versão formaliza o loadout online com os cinco poderes e remove a configuração `powersEnabled`. O servidor segue autoridade para equipamento, stamina, cooldown e ativação.

O nome de exibição aceita provisoriamente de 1 a 24 caracteres sem espaço externo ou caracteres de controle. O payload de configuração é `{ setsPerMatch: 1 | 3 | 5, gamesPerSet: 1 | 3 | 6 }`; prontidão é `{ ready: boolean }`; início exige objeto vazio. A sala não usa identidade enviada pelo cliente.

```ts
type AbilityId = "timeSlow" | "curveShot" | "recovery" | "flashDash" | "poisonShot";
type AbilityLoadout = [AbilityId, AbilityId, AbilityId, AbilityId, AbilityId]; // cada ID uma vez; posição define tecla 1–5
type MatchSettings = {setsPerMatch: 1 | 3 | 5; gamesPerSet: 1 | 3 | 6};
type SelectLoadout = {abilities: AbilityLoadout}; // permitido no lobby; todos os cinco seguem equipados
type InputBase = {seq:number; tick:number}; // tick observado; o servidor define o tick de execução
type Input =
  | (InputBase & {action:"move"; direction:{x:number;z:number}; sprint:boolean; aim?:{x:number;z:number}})
  | (InputBase & {action:"chargeStart"; shotType:"regular"|"backhand"|"smash"})
  | (InputBase & {action:"chargeRelease"})
  | (InputBase & {action:"chargeCancel"})
  | (InputBase & {action:"jump"})
  | (InputBase & {action:"dive"; direction?:{x:number;z:number}})
  | (InputBase & {action:"ability"; slot:0|1|2|3|4});
type ProposedSnapshot = {serverTick:number; phase:string; ball:{position:number[];velocity:number[]}; players:{id:string;position:number[];velocity:number[];animation:string}[]; score:{points:number[];games:number[];sets:number[]}; effects:string[]};
type PrivateState = {ackSeq:number; position:Vector2; serverTick:number; stamina:number; cooldownMs:number[]};
```

| Mensagem | Direção | Validação |
|---|---|---|
| createRoom | cliente → servidor | sessão única, formato válido |
| joinRoom | cliente → servidor | convite válido, vaga disponível |
| selectLoadout | cliente → servidor | lobby, permutação dos cinco poderes; nenhum pode ser removido |
| ready/start | cliente → servidor | ambos prontos, start só anfitrião |
| input | cliente → servidor | sequência crescente, tick estrutural, ação/campos válidos; fase e recursos verificados na sala |
| snapshot/patch | servidor → cliente | versão, tick crescente, base conhecida |
| privateState | servidor → dono | nunca enviar ao rival |
| reconnect | cliente → servidor | credencial exclusiva e prazo |
| rematch/abandon | cliente → servidor | fase válida, consentimento bilateral para revanche |

Predição local de movimento, confirmação de sequência e replay de comandos pendentes; interpolação do rival e bola. Compensação de rebatidas por histórico limitado de poses e bola, nunca confiar em timestamp arbitrário; limite TBD. Rejeitar mensagens duplicadas, fora de ordem ou inválidas; limitar frequência. Snapshot completo após reconexão ou perda de base. WSS (WebSocket Secure).

## Rascunho do contrato para gameplay online - RECOMMENDED

Esta seção esclarece semântica e responsabilidades para orientar o próximo incremento. O baseline foi aprovado em 2026-12-10, mas não altera o protocolo do lobby já implementado. Os pontos explicitamente TBD precisam de decisão antes da integração ao transporte.

Para comparação de valores candidatos, trade-offs e critérios de aceite, consulte a [proposta de decisões do protocolo](protocol-decisions-proposal.md). Ela também permanece RECOMMENDED.

### Responsabilidades

- O servidor associa cada comando ao `sessionId` Colyseus que o enviou. A identidade, lado da quadra, stamina, resultado do golpe e placar nunca são aceitos do payload como autoridade.
- O servidor simula física e regras em passo fixo. O cliente envia intenção de controle, renderiza snapshots e pode predizer somente o movimento local sujeito a reconciliação.
- A carga de um golpe decorre do tempo/ticks que o servidor observou entre início e liberação. O cliente não envia potência final nem declara que houve contato.
- O tempo de colisão e o estado da bola no instante do contato vêm da simulação autoritativa. Timestamps do cliente podem auxiliar exibição/diagnóstico, mas não reescrevem o passado.

### Semântica proposta para comandos

Esta proposta conserva o histórico de decisões. Para a implementação vigente, leia a seção de estado atual acima: poderes online estão ativos, loadout é uma permutação dos cinco e o protocolo de sala é v2.

| Ação atual | Interpretação proposta no servidor | Campos e validação |
|---|---|---|
| `move` | Estado contínuo de direção, corrida e mira até ser substituído pelo próximo comando | `direction` finita, normalizada/clampada pelo servidor; `sprint` booleano; `aim` validada e limitada à quadra adversária. Definir se direção zero é comando de parada. |
| `chargeStart` | Começa uma tentativa de forehand, backhand ou smash | `shotType` é `regular`, `backhand` ou `smash`; o servidor captura a tentativa atual. A mira continua recebida como estado contínuo e validado. |
| `chargeRelease` | Finaliza carga e solicita o golpe iniciado pelo mesmo jogador | Exigir tentativa ativa, fase permitida e ordem de sequência; servidor calcula a carga observada e usa a mira validada mais recente. Limitar a duração da carga no servidor e rejeitar liberação sem início; `chargeCancel` descarta a tentativa sem disparar. |
| `chargeCancel` | Cancela uma carga sem executar o golpe | Permitido ao perder foco, receber `pointercancel` ou abandonar a tentativa; sem carga ativa, é idempotente. O servidor também expira cargas esquecidas após a carga máxima mais uma tolerância de 5 s. |
| `smash` | Removido como ação independente pelo baseline aprovado | Informar `shotType: "smash"` em `chargeStart`; entradas antigas com `action: "smash"` são rejeitadas pelo validador. |
| `jump` | Solicita salto uma vez | Só durante o ponto; servidor valida chão e Stamina e integra a altura com os valores de `trainingDefaults`. |
| `dive` | Ação futura, ainda indisponível no online | O servidor continua rejeitando o comando enquanto não houver implementação aprovada. |
| `ability` | Solicita ativação de poder equipado | `slot` limitado a `0..4`; o servidor valida poder escolhido, stamina, cooldown, fase e alvo. Todos os cinco poderes ficam equipados e são reordenáveis no lobby. |

O validador estrutural exige `seq` inteiro seguro positivo, `tick` inteiro seguro não negativo, direção por eixo em `[-1, 1]` e `shotType` em `chargeStart`; `smash` não é uma ação independente. `InputSessionGuard` verifica sequência crescente e a sala coalesce o movimento a no máximo 30 amostras/s. O protocolo comum de sala está na versão 2. A mira é finita e assistida; a janela de tick, limites de payload e taxa e compensação de contato são aplicados pela implementação documentada acima.

### Estado replicado proposto

- **Público:** versão de contrato acordada, tick do servidor, fase, posições/velocidades necessárias para renderizar jogadores e bola, estado de saque/rally, placar e eventos visíveis.
- **Privado por jogador:** sequência confirmada, stamina e cooldowns; enviar apenas ao dono da sessão. O servidor retém a cópia autoritativa.
- Enviar snapshot completo ao entrar/reconectar; patches só podem depender de uma base identificada. O cliente descarta patches com base ausente e solicita/requer um snapshot completo conforme fluxo a definir.
- O snapshot deve distinguir fase de lobby, jogo, intervalo, encerramento e desconexão. A máquina final de estados ainda precisa ser especificada junto ao fluxo de saque e ponto.

### Decisões pendentes antes do transporte

- **Resolvido em 19/12/2026 (DEC-ABL-017):** o contrato comum usa protocolo `2`; a versão `1` é rejeitada após mudança incompatível no loadout e em `MatchSettings`.
- Tipo do golpe no contrato, semântica de direção/mira e liberação sem carga ativa.
- Tipo inteiro e inicial de `seq`/`tick`, janela permitida, limites de comando por segundo, tamanho máximo de payload, rate limiting (limitação de frequência) e reação a flood.
- Limites dos vetores por eixo e política para normalizar, limitar ou rejeitar direção/mira fora do intervalo.
- Frequências efetivas de simulação/publicação, tratamento de atraso do servidor e compensação máxima de contato.
- Comportamento de desconexão no meio de um ponto e retomada do estado. Reconexão permanece fora da primeira fatia, mas a partida precisa de uma regra provisória para abandono.

## Estado implementado - 2026-12-10

- O cliente envia `move` em frequência nominal de 30 Hz, `chargeStart` e `chargeRelease` com sequência compartilhada. O servidor observa o tempo de carga e a janela de swing; o cliente não envia potência nem declara qualidade do golpe.
- Ao iniciar, a sala cria um mundo Rapier por partida. A bola usa dois passos de física de 1/120 s por tick de jogo nominal de 1/60 s; estado público inclui posição, velocidade, atividade e evento. Os intervalos de ponto são conduzidos pelo motor de pontuação do servidor.
- A velocidade considera carga, qualidade Perfect/Good, stamina, smash e aceleração de rally; a mira recebe retenção maior no Perfect. A liberação inicia um swing e o servidor tenta contato durante a janela, usando ainda uma caixa de alcance configurada, não a trajetória de uma raquete animada.
- Rede, bola fora, primeiro quique e segundo quique encerram/continuam o rally conforme a regra; o servidor converte os eventos terminais em pontos e replica o placar. Stamina e confirmação de sequência seguem privadas.
A tela online renderiza bola e placar, permite mirar pelo mouse e mostra Perfect/Good/Miss. O movimento local tem predição com replay de comandos não confirmados; as correções do servidor atualizam posição, stamina e ack, enquanto o rival segue interpolado. Ainda faltam teste ao vivo com dois clientes, contato da raquete física e validação do teto bruto de transporte com handshake/patch do Colyseus.

### Bloqueio de comandos após encerramento - 2026-12-10

- A fase `match-over` bloqueia comandos de movimento e início de golpe no servidor; a interface para de enviar movimento e não inicia carga fora da fase `playing`.
- `between-points`, `between-games` e `between-sets` continuam permitindo movimento, sem permitir nova carga de golpe.

### Encerramento estável da partida - 2026-12-10

- `completed` é a fase terminal após `match-over`; não é convertida em `interrupted` quando alguém sai depois do resultado.
- A sessão mantém a tela de resultado ao participante restante; nova sala exige sair da sala concluída.

### Limites autoritativos para mira online - 2026-12-10

- `move.aim` agora recebe validação de domínio no servidor, limitada à área de simples do lado adversário conforme os parâmetros compartilhados da quadra. O validador estrutural continua verificando formato e finitude.
- Entradas fora da área não consomem `seq`; a mira permanece privada por sessão e a direção do golpe continua calculada pela simulação autoritativa.

### Contato varrido da bola na zona de alcance - 2026-12-10

- A sala usa os segmentos da trajetória recente da bola nos subpassos de física, aplica teste de interseção com o AABB de alcance e reposiciona o início da devolução no primeiro contato calculado.
- A colisão ainda não segue uma raquete animada. Dimensões do volume e leitura do golpe continuam sujeitas a playtest.

### Classificação do timing no instante de contato - 2026-12-10

- O servidor ajusta o elapsed do swing pela fração da trajetória da bola que toca o volume no passo atual. A qualidade de devolução fica referenciada ao contato e não ao fim do tick de 60 Hz.
- O saque segue seu caminho sem trajetória inicial de bola; usa a janela temporal própria. A cadência e o ajuste precisam de validação em partida ao vivo.

### Swing visível sincronizado na partida online - 2026-12-10

- Servidor replica tipo e tick de início do swing por jogador; o cliente desenha o modelo de raquete e anima smash com arco mais alto que o golpe comum.
- O timer visual é limitado pela duração da animação configurada no servidor. A colisão continua baseada na caixa de alcance varrida; não sincroniza poses físicas do modelo.

#### Razão de carga replicada para a pose do swing - 2026-12-10

Após `chargeRelease` válido, o estado público do jogador inclui `swingType`, `swingStartTick` e `swingChargeRatio` para reproduzir os keyframes de preparação e acompanhamento no cliente. A razão é calculada pelo servidor no instante da soltura, limitada pelo tempo máximo de carga e zerada quando a pose expira ou é limpa. Não inclui a mira privada. O servidor continua decidindo contato, potência e resultado; a pose da raquete não é fonte de colisão.

### Potência e destino do golpe - 2026-12-12

A carga afeta a velocidade do golpe; a mira define o destino sem deslocá-lo para mais fundo. A assistência só modifica o alvo quando necessário para produzir uma trajetória dentro da quadra e acima da rede. A margem de segurança de rede foi reduzida para 3 cm para permitir trajetórias de smash com velocidade máxima sem registrar contato com a rede.

O campo shotType de chargeStart aceita regular (forehand), backhand e smash. O servidor replica o valor em swingType. Os dois primeiros têm a mesma regra de potência e custo. O servidor valida a proximidade e o quique para a devolução.

## Ping, previsão de queda e segundo quique (21/12/2026, revisão local)

Campos aditivos no fim dos schemas da sala v2. `player.pingMs` é o tempo de ida e volta em ms do WebSocket entre aquele jogador e o servidor. Uma sonda de controle com identificador aleatório a cada dois segundos usa relógio monotônico no servidor e o pong automático do navegador. O heartbeat vazio do transporte permanece independente. Uma medição ausente, vencida ou interrompida vale −1. Somente os dois jogadores da sala recebem os valores individuais. O cliente não envia estimativas e a medida não interfere no relógio, nos controles, no placar nem na física. Os limiares de 100 e 200 ms são uma escolha de interface. A [referência sobre jogos online da Commerce Commission](https://www.comcom.govt.nz/__data/assets/pdf_file/0019/362521/Measuring-Broadband-New-Zealand-Report-21-September-2024.pdf#page=15) observa que atrasos podem ser percebidos já entre 50 e 100 ms.

`ballLandingX` e `ballLandingZ` indicam o primeiro contato previsto em coordenadas canônicas. O servidor calcula o alvo uma vez a cada golpe, incluindo a trajetória base do Curve Shot e o retorno do Flash Dash. O par volta a zero no contato ou reset. O cliente espelha a marca conforme o lado e omite previsões inválidas, fora da quadra ou sem voo ativo. A sombra acompanha a posição interpolada da bola.

O quique de preparação na mão é apenas visual. Na simulação, após um primeiro quique legal, cruzar as linhas não encerra o ponto. O segundo exige novo contato com o piso depois de separar-se do primeiro, inclusive além do recuo jogável. A extensão do piso não altera as linhas, a rede ou o alcance de deslocamento. Flash Dash permanece limitado à quadra. A bola pode tocar o chão fora do enquadramento em golpes profundos.
