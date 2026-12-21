# Plano de implementação da movimentação dos Beans

> Para execução por agentes, usar `superpowers:executing-plans` ou `superpowers:subagent-driven-development` conforme o método escolhido. As cinco etapas foram implementadas localmente. A etapa 5 aguarda avaliação visual e validação em Edge.

**Objetivo** — Fazer o Bean carregar o peso em uma perna, alcançar a bola e voltar à guarda com curvas contínuas nos braços e nas pernas, mantendo a mão firme no cabo.

**Arquitetura proposta (RECOMMENDED)** — Usar a pose e a raquete atuais como entradas de uma camada visual comum ao treino e à partida. Resolver primeiro os pontos de apoio, depois desenhar uma superfície contínua por membro. Validar o movimento em quadra antes de decidir sobre um modelo definitivo.

**Tecnologias** — TypeScript, React Three Fiber, Three.js, WebGL 2, Vitest e Playwright já presentes no projeto.

**Especificação** — [ART-004, ART-007 e CHR-011](../../00-governance/requirements-matrix.md), [personagens](../../02-game-design/characters.md), [Art Bible](../../03-art-direction/art-bible.md), [câmera e movimento](../../03-art-direction/gameplay-camera-and-motion-reference.md), [US-ART-007](../../08-planning/backlog.md). As três imagens recebidas em 20/12 são estudos de pose. O ritmo abaixo é uma proposta a testar.

## Estado da comparação

A etapa 5 compara a versão anterior à integração com a montagem compartilhada em nove cenas de partida, treino com robô e lobby. O [roteiro](../../08-planning/manual-playtest.md) descreve as cenas e o [registro](../../08-planning/e2e-validation.md) inclui o custo por quadro e os testes com dois clientes.

A revisão da etapa 4, aceita para avançar, compara o backhand alto com a primeira versão da mão livre em seis cenas. O tronco sustenta o giro durante a subida da raquete e o punho fica abaixo do aro. Centro e normal das cordas permanecem iguais aos da simulação.

A etapa 3 serve de base para a [comparação anterior da etapa 4](../../08-planning/e2e-validation.md). A mão esquerda acompanha a passada, fecha no forehand, abre no backhand e sustenta a bola no início do saque. A direita mantém a pegada da quinta revisão. O [roteiro](../../08-planning/manual-playtest.md) inclui oito cenas para avaliação do responsável.

## Restrições globais

- Manter o Bean compacto, os membros curtos, o uniforme, as duas cores e a mesma animação para ambas. Raquete na direita e esquerda livre em qualquer câmera.
- Preservar a câmera fixa, o início e a parada imediatos, o movimento durante a carga e o golpe não cancelável. Nenhum efeito sobre controles, alcance, sensor, física, tempos, Stamina, previsão, servidor, protocolo ou mira privada.
- Usar o ambiente do projeto (Node.js 24 e pnpm 10.32.1). Sem novas dependências, envio das imagens a terceiros, incorporação dos anexos ou alteração dos vídeos pré-renderizados.

## Pontos de revisão

1. Bola baixa — distinguir a perna que freia da que impulsiona em corrida. Parado, verificar se o golpe parte do tronco e do braço sem abrir a passada.
2. Braço quase reto ou cruzando o peito — evitar inversão do cotovelo, vinco e alongamento excessivo.
3. Troca rápida de direção — soltar o apoio antigo sem arrastar o tênis nem atrasar o jogador.
4. Saque e mergulho — preservar o lançamento, a mão no cabo e a recuperação mesmo nas poses extremas.
5. Adversário visto do outro lado da rede — mostrar joelhos e braço livre articulados, sem espelhar a mão dominante.

---

## Primeiro resultado a avaliar

**Começar pela imagem 2.** Gravar o mesmo forehand baixo antes e depois, da guarda até a recuperação. Mostrar o clipe na velocidade do jogo e a ¼ da velocidade, em câmera de jogo e em três quartos para inspeção. A primeira decisão é se dá para reconhecer qual perna sustenta o corpo e para onde o Bean vai, mesmo escondendo a raquete na revisão da silhueta.

| Referência | Como construir a pose | O que observar em movimento |
|---|---|---|
| 2 · passada baixa | Quadril desce sobre o pé da frente. Joelho aponta na direção do tênis. Perna de trás mais longa, calcanhar solto. Cotovelo afastado da barriga, punho alinhado ao cabo. | O pé recebe a carga antes da extensão do braço. O corpo passa sobre o apoio e volta a subir sem deslizar. |
| 1 · corrida em extensão | Inclinar o tronco, avançar um ombro e levar o braço livre para trás. Abrir a passada, mostrar a sola da perna à frente e recolher a outra. | O alcance vem da passada, do giro e da abertura do cotovelo. Usar a suspensão apenas onde a ação existente permite, sem criar um salto. |
| 3 · prontidão | Base larga e baixa, joelhos macios, antebraços curvos à frente. Aproximar a esquerda do centro sem tocar no cabo. | A guarda deve poder sair para os dois lados sem uma pose intermediária rígida. A raquete continua visível junto ao corpo. |

### O que já existe e onde intervir

| Arquivo em `apps/web/src/` | Observação na revisão `acf9d54` | Consequência para o plano |
|---|---|---|
| `game/character-animation.ts` | Já calcula giro, passada e flexão. No golpe parado, a parcela de flexão do golpe é igual para os dois joelhos. | Separar apoio e impulso na pose visual. |
| `game/TrainingScene.tsx` e `game/racket-model.ts` | Cápsulas articuladas e peças sobrepostas. O cotovelo direito parte do ponto médio entre ombro e pulso com deslocamento variável. | Preservar os pontos de contato e desenhar o contorno sobre uma curva. |
| `multiplayer/OnlineMatchScreen.tsx` | Chama o mesmo cálculo de pose, mas não aplica as rotações dos joelhos e do cotovelo esquerdo. Usa tempo para a passada, enquanto o treino acumula distância. | Compartilhar a montagem dos membros e a fase por distância. |
| `multiplayer/LobbyCharacter.tsx` | Os braços já usam curvas com três pontos em pose fixa. | Usar como comparação de silhueta e evitar reconstruir tubos a cada quadro. |
| `game/mascot-model.ts` e `game/BeanDetails.tsx` | Já há palma, polegar e quatro dedos por mão, com formas fixas por lado. | Trabalhar o gesto da esquerda e o encaixe do punho antes de acrescentar detalhes. |

**Medição inicial.** Amostras calculadas diretamente pelas funções atuais, sem renderização. Bean no chão, parado, carga completa, forehand em progresso 0,5, alvo local `(0,54 m, altura, −0,94 m)`. O comprimento soma as distâncias ombro–cotovelo e cotovelo–pulso, usando `placeRacketElbow`, a âncora escalada do cabo e `GRIP_WRIST`.

| Altura do alvo | Joelho esquerdo | Joelho direito | Comprimento do braço direito |
|---|---:|---:|---:|
| 0,50 m | 0,482 rad | 0,482 rad | 0,910 m |
| 1,10 m | 0,170 rad | 0,170 rad | 0,677 m |
| 1,60 m | 0,160 rad | 0,160 rad | 0,524 m |

No alvo baixo, o braço mede cerca de **34% a mais** que no alvo médio. A flexão dos dois joelhos aumenta, mas continua simétrica. Usar essas amostras para verificar se o tronco e o apoio passaram a contribuir para o alcance. Esses valores descrevem o modelo atual e não definem novos limites.

### Sequência do primeiro clipe

| Momento do golpe comum | Pernas e tronco | Braços e mão |
|---|---|---|
| Guarda e carga | Pés separados, peso entre eles. Girar o tronco na preparação. | Punho perto do corpo, cotovelo arredondado. |
| 0 → 27% | Aceitar o peso sobre a perna à frente. Descer o quadril com o calcanhar traseiro livre. | O ombro conduz a descida. A esquerda abre para equilibrar. |
| 27 → 50% | Iniciar a extensão da perna de impulso e avançar o ombro. | Abrir o cotovelo gradualmente. Preservar a passagem pelo alvo sem pausa. |
| 50 → 76% | Terminar o giro sobre o apoio. | Deixar a mão seguir o arco existente e o cotovelo voltar a dobrar. |
| 76 → 100% | Redistribuir o peso ou entrar na passada em curso. | Recuperar a guarda sem estalo no pulso. |

As marcas vêm de `game/racket-animation.ts`. O golpe comum dura 0,32 s, com contato ideal em 0,16 s na configuração atual. A passada pode começar durante a carga. Se o jogador soltar imediatamente, reduzir a antecipação visual para manter o instante do golpe. Saque, smash e mergulho conservam suas próprias fases.

## Etapas propostas

Os caminhos abaixo partem de `apps/web/src/`, salvo indicação contrária. Os comandos partem da raiz. Em cada etapa, rodar primeiro o novo teste para verificar a falha esperada, repetir após a mudança e registrar a evidência antes de avançar. Manter cada entrega em um commit separado durante a implementação.

**Contrato visual proposto para `game/bean-pose.ts`** — Todos os pontos estão no espaço local do jogador, antes da rotação de lado da quadra. O braço direito termina no pulso. A palma segue a âncora do cabo. Cada personagem mantém seus próprios vetores.

```ts
type Limb = { start: THREE.Vector3, joint: THREE.Vector3, end: THREE.Vector3 }
type BeanVisualPose = CharacterPose & {
  leftArm: Limb, rightArm: Limb, leftLeg: Limb, rightLeg: Limb
  support: "left" | "right" | null
}
```

### 1 · Apoio e alcance no treino — TASK-ART-007-12

**Arquivos** — Criar `game/bean-pose.ts` e `game/bean-pose.test.ts`. Integrar em `game/TrainingScene.tsx` usando as peças atuais. O refinamento da mão direita usa `createTrainingGrip` em `game/mascot-model.ts` e `game/BeanDetails.tsx`, com testes em `game/mascot-model.test.ts`. Ler `game/character-animation.ts`, `game/racket-animation.ts` e `game/racket-model.ts` como entradas.

- [x] Gravar a referência inicial conforme o [roteiro manual](../../08-planning/manual-playtest.md). Reproduzir as três amostras da tabela com os mesmos alvos antes de mudar a pose.
- [x] Escrever o teste do forehand baixo com a perna direita de apoio em corrida frontal e pés estáveis no golpe parado. Comparar também a extensão do braço entre as três alturas e verificar que as entradas da raquete ficam intactas.

  ```ts
  expect(low.rightKneeRotationX).toBeGreaterThan(low.leftKneeRotationX)
  expect(low.rightKneeRotationX).toBeGreaterThan(high.rightKneeRotationX)
  expect(Math.abs(lowArmLength - middleArmLength)).toBeLessThan(0.233)
  expect(racket).toEqual(before)
  ```

- [x] Implementar `resolveBeanPose(base: CharacterPose, input: CharacterAnimationInput, racket: ReturnType<typeof calculateGuardedPose>, velocity: { x: number, z: number }): BeanVisualPose`. Usar somente na montagem visual, depois do cálculo da raquete. Deslocar o quadril visual e o tronco juntos, aproximar o ombro do pulso e distribuir a flexão entre os joelhos. Conservar a pose original do saque usada em `getServeHandPosition` e `getServeTossPosition`.
- [x] Resolver a cadeia ombro–cotovelo–pulso com o pulso como alvo. Usar os comprimentos de repouso como referência, escolher o lado de dobra a partir do tronco e estabilizar a direção quando o braço se alinha. No limite, priorizar o encaixe no cabo, registrar a extensão residual e revisar a pose. Nunca deslocar a raquete ou o sensor para encurtar o braço.
- [x] Rodar `pnpm test bean-pose character-animation racket-animation racket-model`. Conferir o apoio em três quartos, a passagem do braço pelo tronco e a altura das solas. A diferença de 0,233 m é uma comparação inicial. Rejeitar uma redução obtida apenas alongando as demais poses.

### 2 · Contorno contínuo de braços e pernas — TASK-ART-007-13

**Arquivos** — Criar `game/bean-limb.ts`, `game/bean-limb.test.ts` e `game/BeanLimb.tsx`. Adaptar `game/TrainingScene.tsx` e preservar as leituras de `game/training-test-api.ts`.

- [x] Testar três pontos alinhados, dobra forte, pontos coincidentes e passagem pela extensão. Exigir posições e normais finitas, centros das extremidades nos pontos de origem e destino e o mesmo buffer após várias poses.

  ```ts
  expect(geometry.getAttribute("position").array).toBe(originalBuffer)
  expect(Array.from(originalBuffer).every(Number.isFinite)).toBe(true)
  expect(Array.from(geometry.getAttribute("normal").array).every(Number.isFinite)).toBe(true)
  ```

- [x] Implementar `createLimbGeometry(): THREE.BufferGeometry` e `updateLimbGeometry(geometry: THREE.BufferGeometry, start: THREE.Vector3, joint: THREE.Vector3, end: THREE.Vector3, kind: "arm" | "leg", endTangent?: THREE.Vector3): void`. Usar os três pontos no espaço local do Bean. Unir os trechos com tangente comum na dobra, concentrar seções perto da articulação e variar o raio do ombro ao pulso e da coxa ao tornozelo.
- [x] Transportar a orientação das seções ao longo da curva, limitar a dobra interna para evitar sobreposição e manter volume na face externa. Quando os pontos coincidirem, usar a última direção válida ou um eixo local estável. Atualizar normais e limites, reutilizar índices, vetores e buffers e liberar a geometria ao desmontar.
- [x] Substituir as cápsulas visíveis por `BeanLimb` no treino. Conservar as leituras de teste e posicionar a munhequeira pela tangente final. Esconder os extremos no corpo, sob a faixa do punho e no colarinho do tênis.
- [x] Rodar `pnpm test bean-limb bean-pose` e `node scripts/test-local.mjs training.spec.ts --project=chromium --workers=1`. Comparar a mesma pose antes e depois, congelada e em movimento. Conferir se o cotovelo continua legível sem esfera saliente e se o joelho dobra sem afinar ou criar quina.

**Primeira revisão visual após 1 e 2.** Só ampliar para os demais gestos se a passada baixa funcionar na câmera elevada. Se o problema for a distribuição do peso, rever a pose. Se for uma dobra ou sombra quebrada, rever a malha. Se a solução procedural não preservar volume e desempenho, documentar o limite e avaliar separadamente uma malha com esqueleto e pesos de deformação, conforme as [questões de arte](../../00-governance/open-questions.md).

### 3 · Passada, impulso e recuperação — TASK-ART-007-14

**Arquivos** — Criar `game/bean-footwork.ts`. Estender `game/training-test-api.ts`, `game/bean-pose.ts`, `game/bean-pose.test.ts` e `game/TrainingScene.tsx`. Cobrir transições em `apps/web/e2e/training.spec.ts`.

- [x] Testar saída da guarda, corrida diagonal, inversão A/D, recuo e parada em duas taxas de quadros. Para a mesma distância em solo, exigir `expect(phase30).toBeCloseTo(phase60)`. Com apoio ativo, medir deslocamento da sola no mundo. No salto e no mergulho, exigir `expect(support).toBeNull()`.
- [x] Extrair o avanço por distância já usado no treino em `advanceGaitPhase(phase: number, distance: number, running: boolean): number`. Manter os parâmetros e os sons atuais. Usar `gaitPhase` para alternar apoio, impulso e retorno. Guardar o ponto de apoio da sola no mundo em uma referência por jogador. Transformá-lo de volta ao espaço local do Bean a cada quadro e resolver quadril–joelho–tornozelo com o joelho voltado para a ponta do tênis. Liberar o apoio na troca de direção, ao sair do chão ou ao atingir o limite natural da perna. Não prender a raiz do jogador.
- [x] Aplicar a guarda da imagem 3 e a oposição braço–perna da imagem 1. Variar o arco do pé livre e a inclinação da sola. Sobrepor o golpe à passada em curso sem zerar a fase. No backhand, avançar o ombro direito ao cruzar o peito. Tratar separadamente extensão alta, aterrissagem e recuperação do mergulho.
- [x] Rodar `pnpm test bean-pose character-animation racket-animation swept-racket-contact` e repetir o teste de treino da etapa 2. Inspecionar apoio e inversão em velocidade normal e quadro a quadro. Conferir a trajetória do saque nos instantes de soltura e contato e a recuperação sem cancelamento.

### 4 · Mãos, pegada e punhos — TASK-ART-007-15

**Arquivos** — Alterar `game/mascot-model.ts`, `game/mascot-model.test.ts`, `game/BeanDetails.tsx`, `game/bean-pose.ts`, os testes de pose, a montagem em `game/TrainingScene.tsx` e a instrumentação do treino. Preservar `game/Racket.tsx`.

- [x] Nos testes da esquerda, comparar repouso e corrida com `expect(closedTip.distanceTo(palmCenter)).toBeLessThan(openTip.distanceTo(palmCenter))` para cada um dos quatro dedos. Preservar os testes de lateralidade e de oposição do polegar direito.
- [x] Estender `createMascotFingers(side: HandSide, curl = 0): THREE.BufferGeometry[]` para gerar extremos de mesma topologia na esquerda. Em `BeanHand`, interpolar entre repouso e mão semicerrada com os dados pré-calculados. Relaxar na guarda, fechar parcialmente no impulso e abrir no lançamento. Manter o indicador direito perto das cordas e o polegar envolvendo o cabo.
- [x] Conferir palma, nó dos dedos, transição sob a munhequeira e leitura do punho em perfil. Rodar `pnpm test mascot-model racket-model` e o cenário de treino. Manter os cinco dedos e `expect(snapshot.racketGripDistance).toBeLessThan(0.001)` em guarda, carga, contato, salto e mergulho.

- [x] Revisar o backhand alto no jogador do treino. Medir a visibilidade dos olhos em dois ângulos e comparar a preparação, a subida, o contato e o retorno no [roteiro manual](../../08-planning/manual-playtest.md).

### 5 · Mesmo movimento nas duas pontas da quadra — TASK-ART-007-16

**Arquivos** — Reutilizar a montagem em `multiplayer/OnlineMatchScreen.tsx`, `multiplayer/LobbyCharacter.tsx` e `PracticePartner` em `game/TrainingScene.tsx`. Testar em `multiplayer/online-player-animation.test.ts`, `apps/web/e2e/multiplayer.spec.ts` e `apps/web/e2e/training.spec.ts`.

- [x] Criar o caso de dois clientes. Amostrar a montagem visual local e remota durante uma passada completa. Para cada joelho e cotovelo livre, comparar os pontos efetivamente aplicados à malha com os da pose local correspondente e exigir `expect(maxBend - minBend).toBeGreaterThan(0)`. Usar instrumentação exclusiva de teste, sem expor dados privados nem exigir quadros simultâneos.
- [x] Aplicar as quatro cadeias nos dois jogadores, com a distância renderizada após previsão ou interpolação, preservando a suavização remota. Reiniciar o apoio em reposicionamento ou reconexão. Manter os ticks do golpe, a orientação e o alvo visual existentes. Não adicionar mergulho online.
- [x] Reaproveitar a superfície e os punhos na pose de exibição do lobby e no robô com menor detalhe, mantendo a rotação reduzida e a lógica própria de cada cena. Verificar as duas cores e os dois lados da rede.
- [x] Rodar `pnpm test`, `pnpm typecheck`, `pnpm build` e `node scripts/test-local.mjs training.spec.ts multiplayer.spec.ts --project=chromium --workers=1`. Repetir o roteiro em Firefox.
- [ ] Repetir o roteiro em Edge. O executável não está instalado neste Mac.
- [x] Fazer a comparação final de movimento e desempenho pelo [roteiro manual](../../08-planning/manual-playtest.md). Anotar arquivos, clipes, medições, falhas e pendências no [registro de validação](../../08-planning/e2e-validation.md) e atualizar o backlog.
- [ ] A avaliação visual do responsável encerra a proposta. Uma eventual nova renderização dos vídeos é decisão posterior.
