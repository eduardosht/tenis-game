# Registro histórico: partida autoritativa online

**Estado atual (branch `codex/online-jump-colors-audio`):** salto autoritativo, seleção/replicação de cores e cinco poderes simultâneos foram adicionados; o convidado confirma prontidão manualmente; somente o mergulho permanece indisponível. O protocolo multiplayer está na versão 2. Consulte o [backlog](backlog.md) para o estado e os resultados dos testes.

**Estado em 14/12/2026:** a versão atual do jogo foi declarada concluída pelo responsável. Este documento registra o plano e a execução da fatia multiplayer. Os pontos ainda descritos como incompletos são referências para melhorias futuras, sem trabalho ativo.

O primeiro deploy HostGator contém uma revisão anterior à versão atual do repositório. Consulte [current-release.md](../00-governance/current-release.md).

### Atualização de implementação - 2026-12-10

- O servidor já processa `move`, `chargeStart`, `chargeRelease` e `chargeCancel`; executa o mundo Rapier a dois subpassos por tick, aplica carga/stamina, simula saque/rebatida, rede, primeiro/segundo quique e envia pontuação/intervalos no estado da sala.
- O cliente já abre a quadra online após o início e apresenta jogadores, bola, pontuação, stamina local e qualidade do golpe. Nesta rodada passaram 160 testes em 34 arquivos, typecheck dos 10 pacotes e build das seis tarefas do monorepo.
- A liberação inicia um swing autoritativo. O servidor espera o contato dentro da janela e classifica Perfect/Good/Miss; Good reduz potência e precisão, Miss deixa a bola seguir. O contato agora testa a trajetória recente da bola contra uma caixa de alcance varrida em dois subpassos de física; ainda não usa uma raquete animada. A qualidade do golpe usa a fração do subpasso de contato para medir o timing. Predição/reconciliação local está implementada; falta validação ao vivo com dois clientes.
- O servidor valida tick observado (120 no passado/6 à frente), limita mensagens de movimento (60/s, burst 60), eventos pontuais (8/s, burst 10), input decodificado (1.024 caracteres) e quadro WebSocket bruto (4 KiB); a simulação aplica movimento a até 30 amostras/s. O teto bruto ainda requer teste de compatibilidade com o protocolo Colyseus.
- A política de fase agora permite movimento/cancelamento nos intervalos, bloqueia início/liberação de golpes fora do ponto e rejeita ações online ainda não implementadas (`jump`, `dive`, `ability`).
- Duas tentativas e caixa diagonal de saque agora são controladas pelo servidor; o lado deuce/ad alterna após cada ponto e sacador/lado são publicados para o cliente. Os limites da caixa usam as dimensões provisórias do protótipo; falta playtest ao vivo em dois clientes.
- O build e o typecheck completos do monorepo passaram nesta rodada. Nenhum navegador, cliente web ou servidor de jogo foi iniciado; a conexão online entre clientes ainda não tem evidência.

## Objetivo

Fechar a partida jogável entre dois clientes: o servidor simula e decide movimento, bola, rebatidas e placar; os clientes enviam intenção e renderizam o mesmo estado remoto. O primeiro corte já está implementado parcialmente, sem validação ao vivo.

## Base existente e lacuna

- `MatchRoom` e `LobbySession` atendem ao lobby; `MatchRoom` agora mantém movimento, mundo Rapier, bola, eventos terminais, intervalos e placar autoritativos em uma partida inicial.
- `packages/game-core/src/match.ts` é chamado pela sala para pontos, intervalos e alternância Deuce/Ad; a sala calcula e valida a caixa de saque diagonal com dimensões provisórias.
- `packages/game-physics/src/match-world.ts` cria o mundo Rapier reduzido da partida; typecheck passou, mas custo por sala/carga ainda não foi medido.
- O protocolo valida `seq`, `tick`, limites de mensagem e janela temporal no primeiro corte; permanecem TBD a negociação de versão e a validação do teto bruto com o handshake/patch Colyseus.
- O cliente substitui o lobby pela quadra remota, envia movimento/mira/carga e renderiza posições, bola, stamina e placar. Predição/reconciliação local, interpolação do rival e buffer de snapshots da bola estão implementados; falta validação ao vivo de dois clientes.

## Sequência de trabalho

### 0. Baseline aprovado; fechar viabilidade e TBDs técnicos

- **Concluído parcialmente:** validador estrutural, `InputSessionGuard`, janela de tick, limites de mensagem/eventos e teto bruto WebSocket foram ligados à sala/transporte. Falta validar a compatibilidade do teto de 4 KiB com frames do Colyseus e fechar fases permitidas para todas as ações.
- Resolver os TBDs de tick atrasado/futuro, compensação, negociação de versão e rate limits antes de abrir o transporte de gameplay.
- **Concluído parcialmente:** prova isolada no Node 24 criou o mundo de treino Rapier, executou um passo fixo e o descartou com sucesso. Medir custo por sala, frequência sustentada e compatibilidade do ciclo de vida por partida antes de ligar a simulação.
- Definir o que acontece quando um jogador desconecta durante a partida. Não aceitar timestamps arbitrários do cliente.

**Saída:** validar o contrato implementado em `docs/06-multiplayer/game-protocol.md` com dois clientes; manter negociação de versão, desconexão e limites de compensação identificados como TBDs. Nenhum parâmetro de balanceamento deve ser aprovado implicitamente nesta etapa.

### 1. Completar a sessão de simulação por sala

- **Concluído parcialmente:** sessão de movimento independente de React/renderização é criada ao iniciar a sala, usa coordenadas canônicas espelhadas e encerra com o ciclo da sala. Cobertura atual valida movimento e recursos de cada jogador.
- **Concluído parcialmente:** a sala cria mundo Rapier, bola, ciclo de simulação e descarta recursos. Falta integrar corpos/sensores de raquete e medir custo por sala/carga.
- Executar a lógica de jogo no servidor usando passo fixo e configuração centralizada. A cadência nominal documentada é 60 atualizações de jogo e 120 passos de física por segundo, sujeita à validação de carga.
- Associar cada entrada à identidade da sessão Colyseus do remetente; nunca aceitar que o payload escolha qual jogador está controlando.

### 2. Ligar comandos, física e regras

- **Concluído parcialmente:** a sala aceita movimento e carga/liberação; servidor calcula potência/stamina, valida saque e zona de alcance, simula rede/quiques e atualiza pontuação. `jump`, `dive` e poderes online seguem fora do corte atual.
- **Concluído parcialmente:** entradas validadas alimentam a simulação autoritativa e eventos de bola/ponto. Integrar a colisão da raquete animada e validar trajetórias/contato ao vivo.
- Chamar o motor de pontuação exclusivamente a partir do resultado autoritativo do ponto; avançar intervalos pelo relógio do servidor.
- Tratar stamina e recursos como estado privado de cada jogador; valores enviados pelo cliente não podem conceder recursos.

### 3. Publicar estado e conectar a cena web

- **Concluído parcialmente:** sala replica estado público e confirmação de sequência; privateState envia posição, stamina e ack ao dono. Reconexão e recuperação por snapshot completo permanecem fora da primeira fatia.
- Incluir no estado público somente fase, jogadores, bola, placar e efeitos visíveis necessários; enviar recursos privados somente ao dono.
- Medir e ajustar a suavização das correções com dois clientes sob atraso/perda, preservando o servidor como autoridade.
- **Concluído parcialmente:** movimento local predito e reconciliado por posição/stamina/ack, com replay de comandos pendentes; rival interpolado. Validar convergência sob atraso/perda com dois clientes.

### 4. Validar a fatia como um todo

- Testes unitários: regras de validação de entrada, ciclo da sessão, eventos de ponto e transições do motor de pontuação.
- Teste de integração com dois clientes: iniciar sala, enviar entradas, receber estado de ambos, marcar ponto e avançar intervalo.
- Teste de ponta a ponta (E2E): um navegador cria a sala, outro entra e os dois chegam à quadra; verificar que a sala continua simulando quando uma aba fica em segundo plano.
- Injetar atraso, perda/duplicação de comandos e payload inválido em testes; confirmar que o servidor rejeita comandos fora da política e que ambos convergem para o estado do servidor.
- Registrar evidências e bugs sem declarar aceite manual ou acesso público. O playtest de dois navegadores e a validação entre redes são etapas separadas.

## Critérios de conclusão

- Dois clientes entram na mesma sala e controlam apenas o jogador associado à própria sessão.
- Saque, movimento e rebatidas alteram a mesma simulação mantida no servidor; bola, colisões, ponto e placar não dependem do relógio do navegador.
- Pontuação e intervalo permanecem iguais nos dois clientes após cada evento de ponto.
- Entrada inválida, duplicada, fora de sequência ou enviada na fase errada não altera o estado autoritativo.
- Snapshot inicial/reconexão permite reconstruir o estado público e os dados privados não são enviados ao rival.
- Testes automatizados, typecheck, build e E2E da fatia passam; os testes são efetivamente executados e seus resultados registrados. Aceite manual continua separado.

## Fora desta fatia

Reconexão com retomada, revanche, poderes online, espectadores, persistência, escalabilidade horizontal, balanceamento final, arte definitiva e implantação pública. A VPS HostGator só entra após a decisão de provedor e após haver uma partida de servidor que valha a pena publicar.

## Dependências e riscos

- O protocolo e os limites de compensação ainda têm TBDs em `docs/00-governance/open-questions.md`.
- A compatibilidade da inicialização do Rapier em Node precisa ser comprovada; não presumir que o mundo de treino acoplado à inicialização existente já serve ao processo do servidor.
- Colyseus e a simulação precisam de um único ciclo de vida por sala para evitar timers duplicados ou estado após descarte.
- Se houver discrepância entre regras aprovadas e o protótipo do treino, as regras aprovadas prevalecem; decisões novas devem voltar ao registro de decisões.

### Efeitos sonoros curtos na partida online - 2026-12-10

- A partida gera sinais sintetizados curtos para Perfect/Good/Miss e para quique, rede, falta no saque, bola fora e dois quiques. O Web Audio e liberado somente apos interacao do jogador; o volume de cada cue e limitado. Nao ha musica, voz, arquivos ou dependencias adicionais, e nenhum resultado de gameplay depende do som.
- Testes cobrem o mapeamento de eventos/qualidades e os limites de duracao/ganho dos cues. Playtest precisa conferir desbloqueio em navegadores e equilibrio audivel. Ambiencia especifica da quadra continua pendente; o requisito aprovado preve sons ambientais por cenario.
- Verificacao: `pnpm test` passou com 163 testes em 35 arquivos; `pnpm typecheck` passou nas 10 tarefas; `pnpm build` passou nas 6 tarefas. O build ainda avisa chunks 3D grandes (933 kB e 4,37 MB sem gzip); `git diff --check` passou. Nenhum jogo, navegador ou servidor local foi iniciado.

### Diagnostico do peso dos recursos web - 2026-12-10

- Build: entrada 230,34 kB (72,80 kB gzip); cena de treino 4.374,13 kB (1.680,99 kB gzip); modulo 3D compartilhado 933,27 kB (247,78 kB gzip). Treino e lobby/partida sao carregados sob demanda, portanto o maior arquivo nao faz parte do carregamento inicial.
- A cena de treino inclui `@dimforge/rapier3d-compat`, que embute o WebAssembly em JavaScript. O binario `.wasm` esta presente no pacote, mas retirar a compatibilidade exige verificar a inicializacao tanto no navegador quanto no servidor Node.js.
- Manter como tarefa de backlog uma prova com carregador e arquivo WebAssembly externos; não tratar mera fragmentacao do mesmo payload como reducao de tamanho.

### Validacao automatizada em CI - 2026-12-10

- `.github/workflows/ci.yml` agora executa em Ubuntu Linux a instalacao congelada pelo lockfile e as etapas `pnpm test`, `pnpm typecheck` e `pnpm build` para pull requests e pushes a `main`.
- Criacao do workflow concluida; sucesso de um run remoto continua pendente e nao foi presumido.
- E2E de dois clientes ampliado para terminar na quadra online, validar HUD e confirmacao de movimento. A lista Playwright reconhece seis testes; unitarios (163/35) e typecheck (10 tarefas) passaram. A execucao E2E runtime foi delegada ao CI para nao iniciar a aplicacao nesta maquina.
