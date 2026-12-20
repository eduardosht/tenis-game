# Estratégia de testes

Este documento descreve a estratégia e preserva evidências de execuções anteriores. A versão atual foi declarada concluída em 2026-12-14. Verificações que os registros chamam de pendentes ficam para planejamento futuro.

Status original: estratégia para a fatia de treino local; não aprova balanceamento nem comportamento de fases posteriores.

## Requisitos cobertos

- `ARC-001` a `ARC-005`: cena 3D no navegador, renderização, Rapier e estado local.
- `ARC-014` e `TRN-002`: o treino reutiliza o Game Core.
- `ARC-012`: os pacotes geram declarações TypeScript para verificação entre módulos.
- `ARC-016` e `PHY-005`: física em passo fixo e simulação integral por Rapier.
- `ARC-028`: navegadores desktop Chrome, Firefox e Edge.
- `PRD-005` e `MOV-001`: teclado e mouse no desktop; movimento por WASD.
- MOV-001, MOV-010, MOV-013, SHT-008, SHT-009, SHT-010, CHR-001, CHR-002, CHR-008, CHR-011, ART-007 e ART-018: controle lateral voltado para a quadra, alcance, preparacao do smash, timing/contato, silhueta de mascote, cores aprovadas, animacao compartilhada e raquete.
- `MOV-012`, `MOV-014`, `MOV-015` e `MOV-016`: salto com `Espaço`, mergulho com `F`, tentativa automática de golpe rasteiro, consumo de stamina e bloqueio de movimento até levantar.
- `TRN-003`, `TRN-004`, `TRN-006` e `TRN-008`: lançador, stamina infinita, painel recolhível e estatísticas.
- `ART-015` e `ART-017`: bola amarela visível, sombra sob a bola e projeção de queda no lado do jogador.

## Camadas

### Regressão online desta branch

`apps/game-server/src/match-movement-session.test.ts` cobre salto autoritativo, custo de Stamina, bloqueio no ar e aterrissagem; `gameplay-input-policy.test.ts` cobre as fases permitidas; os testes de `LobbySession` e do protocolo verificam cor, protocolo v2, loadout dos cinco poderes e slots 1–5. `apps/web/e2e/multiplayer.spec.ts` usa dois clientes para confirmar cores, salto, largura/coluna do seletor, prontidão manual do convidado e cinco atalhos. A revisão sonora tem testes unitários de mapeamento; a mixagem e a percepção do ambiente/aplausos continuam sujeitas a escuta manual.

| Camada | Ferramenta | Verifica | Comando |
|---|---|---|---|
| Unidade | Vitest | Game Core, limites, stamina, estados e custos de salto/mergulho, mira, timing, assistência para passar a rede, previsão de queda, poses da raquete, configuração e estado do treino | `pnpm test` |
| Integração física | Vitest + Rapier real | Inicialização WebAssembly concorrente, primeiro passo, colisão contínua, sensor da raquete e arco de salto com aterrissagem no piso | `pnpm test -- packages/game-physics` |
| Navegador | Playwright | Verifica passada A/D mantendo a face para a quadra, recuo `S` sem giro, corpo bean com aro facial, mao no grip, raquete proporcional, smash seguro, salto, mergulho, stamina, visibilidade e erros de runtime/rede/console | `pnpm test:e2e` |
| Matriz de navegadores | Playwright | Repete o fluxo real em Chromium, Firefox e Microsoft Edge | `pnpm test:e2e:matrix` |
| Aceite manual | roteiro de playtest | Alcance em bolas altas/laterais, marcador de queda, mira, golpes, smash, painel, stamina, retorno ao menu e leitura/naturalidade da animação provisória; avaliação final com referências esportivas na fase 8 | `docs/08-planning/manual-playtest.md` |

O teste de navegador consulta uma interface de teste somente de leitura, disponível apenas no servidor de desenvolvimento quando a URL inclui `?e2e=1`. A produção não expõe esse estado. O teste verifica tanto a posição da simulação quanto a posição do grupo 3D renderizado após pressionar `W`; em cada ação também consulta malhas com material visível e seus limites finitos projetados pela câmera. Isso cobre personagem ausente, oculto, fora da tela, com transformação inválida ou reduzido a uma presença residual. A interface devolve somente medidas, não permite alterar a simulação, e não é incluída em produção. Comparar imagens isoladamente não comprova esse requisito.

`@playwright/test` 1.65.2 é dependência exclusiva de desenvolvimento sob licença Apache-2.0; não entra no pacote de execução do jogo. O Rapier compatível 0.21.0 também declara Apache-2.0. A auditoria completa das licenças transitivas continua pendente.

## Critérios de aceite para treino

1. `pnpm test`, `pnpm typecheck` e `pnpm build` terminam sem falhas.
2. A cena passa de inicialização para ativa, a contagem termina e a primeira bola é lançada.
3. Pressionar `W` altera a posição do jogador na direção da rede mesmo com foco no controle de velocidade; soltar a tecla interrompe esse deslocamento.
4. O primeiro passo de Rapier ocorre depois de WebAssembly inicializado; dois mundos criados em paralelo podem executar `world.step()`.
5. O painel não mostra erro; a página não registra exceções nem erros de console durante o fluxo.
6. A suíte de navegador passa em Chromium. Antes de considerar compatibilidade desktop aceita, a matriz também passa em Firefox e Edge.
7. O roteiro manual confirma mira, rebatida, smash, opções do treino e reinício da sessão.
8. Os testes unitários confirmam que a pose carregada transita sem salto para o golpe, o contato se adapta à altura prevista, a raquete retorna ao repouso e um smash recebe elevação provisória. A validação visual do tamanho da bola e da coerência entre collider e imagem segue no playtest manual.
9. O teste de navegador confirma um contato real, a velocidade da bola segue para z negativo, cruza a rede acima do topo e entra na metade adversária. A assistência tenta a mira solicitada e, se a velocidade elevada inviabilizar a trajetória, busca um alvo mais profundo dentro das linhas.
10. O teste unitário confirma a previsão do próximo quique por posição, velocidade e gravidade atuais; no jogo, o marcador só aparece quando a projeção fica dentro da quadra do jogador.
11. A integração com Rapier confirma que `Espaço` aplica impulso vertical e retorna ao piso; `F` executa a pose de mergulho com tentativa automática de golpe rasteiro, só registra rebatida após sobreposição real do sensor da raquete com uma bola abaixo do limite provisório, consome stamina e mantém o movimento bloqueado até concluir a recuperação.
12. Na fase 3, testes unitários confirmam passada alternada, flexão dos joelhos, recuo em marcha a ré e poses de golpe; o E2E confirma que A/D mantém o rosto voltado para a quadra, `S` desloca para trás sem girar o personagem, as articulações se movem, a mão segue no grip e o mascote permanece visível. Os testes de geometria verificam o corpo verticalmente alongado, o aro facial suave e a escala relativa da raquete. O usuário ainda precisa avaliar naturalidade e semelhança da silhueta. Na fase 8, revisar com referências esportivas apoio, transferência de peso e sequência da raquete; verificar sincronização em forehand, smash e bolas em alturas diferentes.
13. O E2E exige que o personagem continue visível e com tamanho projetado mínimo no repouso, carga, golpe, corrida, salto, mergulho e recuperação. Se o grupo, suas malhas ou a projeção dentro da câmera desaparecerem, o teste falha antes da validação manual.
14. A unidade de animação garante rotação finita se a configuração de postura estiver ausente ou inválida. O app segue exibindo o personagem, e o E2E acusa imediatamente uma regressão de visibilidade em qualquer estado exercitado.

### Extensão provisória da corrida e do rig - 2026-12-07

- A animação mantém o eixo do rosto voltado para a quadra na passada lateral A/D. Ao recuar com `S`, preserva o ângulo atual e inverte a passada e a inclinação do tronco; diagonais de recuo também mantêm o ângulo atual.
- Braço de apoio articulado no cotovelo; braço da raquete em segmentos independentes com cotovelo; pernas divididas em coxa/panturrilha com joelho articulado.
- A mão usa um ponto de ancoragem definido na empunhadura. Teste de unidade cobre heading e geometria do anchor; E2E mede separação menor que 0,001 unidade entre a mão e o ponto do grip em repouso, carga, golpe e movimento.
- E2E também confirma os dois sentidos A/D, postura voltada para a quadra, flexão das articulações e visibilidade do personagem; a avaliação de naturalidade visual pelo usuário continua pendente.
- Testes unitários e E2E também cobrem a marcha a ré com `S`, sem virar para o sentido do deslocamento, e a face deve continuar renderizada dentro do aro facial.
- Nenhuma mudança em velocidade de movimento, stamina, câmera, colisões, alcance, sensor ou timing de rebatida. A validação esportiva final continua na fase 8.

### Smash com assistência para trajetória segura - 2026-12-07

- Quando a velocidade do smash torna inviável a mira curta solicitada, o Game Core tenta pontos progressivamente mais profundos no lado adversário. Cada trajetória continua sujeita à altura de segurança da rede, ao limite de elevação e às linhas da quadra.
- `pnpm test`: 67 testes passaram em 14 arquivos. `pnpm typecheck`: 9 tarefas passaram. `pnpm build`: 6 tarefas passaram; o bundle principal ficou em 5.528,19 kB e continua acima do aviso padrão de 500 kB.
- `pnpm test:e2e` no Chromium local passou nos 4 cenários em 31,5 s. O cenário do botão direito confirmou smash elevado, contato sem erro registrado, velocidade acima do golpe normal e cruzamento da rede.
- A validação manual da naturalidade e da sensação de potência continua pendente. Firefox e Edge ainda não foram executados.

## Execução local

```sh
pnpm install
pnpm exec playwright install chromium firefox msedge
pnpm test
pnpm typecheck
pnpm build
pnpm test:e2e
pnpm test:e2e:matrix
```

Se o navegador Chromium gerenciado pelo Playwright não estiver instalado, a configuração aceita um executável Chrome local por `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. No PowerShell do Windows, por exemplo:

```powershell
$env:PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
pnpm test:e2e
```

`pnpm test:e2e` inicia `pnpm dev` automaticamente, reutilizando um servidor já ativo na porta `5173`. A matriz cobre Chrome via Chromium, Firefox e Microsoft Edge. Falhas mantêm captura de tela e rastreamento para diagnóstico; não classificar uma execução bloqueada por instalação como aprovada.

Para isolar o E2E quando a porta `5173` estiver ocupada, defina `PLAYWRIGHT_BASE_URL` para outra porta local, por exemplo `http://127.0.0.1:5174`. Essa execução usa `--bypass-lock` no servidor temporário do Playwright; ainda exige que a URL responda antes de iniciar os cenários.

## Integração contínua

Os comandos e testes locais estão preparados, e o lockfile agora registra as versões diretas usadas. A validação de instalação limpa, a auditoria completa das licenças e a configuração da integração contínua (CI) continuam pendentes. Quando configurada, a CI deve executar unidade, integração física, verificação de tipos, build e o fluxo de navegador em Chromium; a matriz de Firefox e Edge deve permanecer como verificação de compatibilidade desktop.

## Política para regressões

- Corrigir uma falha reproduzida com um teste que falhe antes da correção e passe depois dela.
- Executar primeiro a camada relacionada à mudança; executar todas as camadas antes de declarar a fatia jogável.
- Se o ambiente bloquear a instalação de dependências ou navegadores, registrar o comando, a falha e a camada pendente. Não substituir o resultado por inspeção visual ou compilação.
- Guardar mensagem e rastreamento de erros de runtime. Não mascarar exceções da simulação como estado ativo.
- Usar dados sintéticos apenas nos testes físicos; manter os parâmetros provisórios do treino fora dos critérios de balanceamento.

## Regressão corrigida e estado atual

Na captura manual de 2026-12-04, a contagem terminava, o painel mostrava `Cannot read properties of undefined (reading '__wbindgen_export')` e o jogador não respondia ao teclado. A inicialização de Rapier compatível com bundlers e a captura de falhas da simulação foram cobertas por testes de integração física e navegador. Em 2026-12-07, `pnpm test`, `pnpm typecheck`, `pnpm build` e o E2E de Chromium passaram; o E2E confirmou contagem, movimento, interrupção ao soltar a tecla e lançamento sem erros no navegador.

O roteiro manual de mira, rebatida, smash, stamina e reinício ainda precisa ser executado. Não declarar essas interações aceitas somente com base no E2E atual.

Na alteração de poses da raquete e raio visual, os testes unitários passaram (34 testes em 11 arquivos), assim como `pnpm typecheck` e `pnpm build`. O E2E passou no Chrome instalado com `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`, cobrindo carregamento, preparação, animação não cancelável, retorno ao repouso, movimento, lançador e ausência de erros de runtime, console e respostas HTTP com falha. A cena também foi conferida visualmente, sem erro de runtime após limpar a otimização Vite antiga. Validar manualmente contato, smash, timing e relação entre a imagem da bola e os colliders continua pendente.

Na validação das dinâmicas de rebatida e previsão, em 2026-12-07, `pnpm test` passou com 38 casos em 11 arquivos, `pnpm typecheck` com 9 tarefas, `pnpm build` com 6 tarefas e `pnpm test:e2e` com 2 cenários no Chrome instalado. O segundo cenário atingiu a bola do lançador, registrou o acerto e observou a bola atravessar a rede acima da altura física até a metade adversária. Um cache otimizado antigo do Vite causou uma tela inicial em branco no primeiro ensaio; limpar o cache gerado e reiniciar o servidor resolveu o problema. A validação manual de alcance para diferentes alturas, smash, timing e stamina ainda está pendente.

Na implementação de salto e mergulho, em 2026-12-07, `pnpm test` passou com 41 testes em 11 arquivos, `pnpm typecheck` com 9 tarefas e `pnpm build` com 6 tarefas. O bundle principal ficou em 5.510,54 kB após minificação, acima do aviso de 500 kB. O primeiro `pnpm test:e2e` não abriu os cenários porque faltava o Chromium gerenciado pelo Playwright; usando `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` com o Chrome instalado, os 3 cenários passaram em 24,9 s. O teste novo desativa a stamina infinita, verifica salto e custo, depois faz um mergulho direcional e confirma deslocamento, custo e bloqueio durante a recuperação. O usuário validou a mecânica de salto, mergulho e recuperação, mas reportou naturalidade visual insuficiente; a avaliação de `ART-007` foi planejada para a fase 8. A matriz Firefox/Edge e o ajuste dos defaults continuam pendentes.

Na primeira camada procedural de `ART-007`, em 2026-12-07, `pnpm test` passou com 47 testes em 12 arquivos, `pnpm typecheck` com 9 tarefas, `pnpm build` com 6 tarefas e `pnpm test:e2e` com 3 cenários no Chrome instalado. Os novos testes verificam cadência e alternância dos membros, inclinação/rotação do tronco e sincronização da pose da raquete com o sensor. Os parâmetros são provisórios e não alteram a física. A naturalidade depende de validação do usuário; Firefox/Edge e avaliação contra referências ficam pendentes.

Na postura lateral e no golpe automático do mergulho, em 2026-12-07, `pnpm test` passou com 51 testes em 12 arquivos, `pnpm typecheck` com 9 tarefas e `pnpm build` com 6 tarefas. `pnpm test:e2e` passou nos 3 cenários de Chromium em 24,5 s; o cenário de mergulho aguardou uma bola descendente abaixo do limite, pressionou `F` com direção, confirmou `swing.kind=dive`, contato físico e rebatida registrada, consumo de stamina e bloqueio durante a recuperação. As capturas locais mostraram a raquete exposta na postura e o braço/raquete estendidos no contato rasteiro. O bundle ficou em 5.516,43 kB após minificação e segue acima do aviso de 500 kB. A aceitação visual pelo usuário e a matriz Firefox/Edge permanecem pendentes.

Na conexão da mão à raquete e na corrida articulada, em 2026-12-07, `pnpm test` passou com 61 testes em 13 arquivos; `pnpm typecheck` passou nas 9 tarefas; `pnpm build` passou nas 6 tarefas. O bundle principal ficou em 5.526,63 kB e continua acima do aviso de 500 kB. `pnpm test:e2e` passou nos 3 cenários de Chromium em 25,8 s, confirmando passada A/D nos dois sentidos com o rosto voltado para a quadra, joelhos e cotovelos articulados, mão a menos de 0,001 unidade do grip e personagem visível nos estados exercitados. O teste de geometria verifica que o anchor fica dentro da região texturizada da empunhadura. A naturalidade ainda aguarda validação manual do usuário; Firefox/Edge também permanecem pendentes.

### Validacao da passada lateral e da raquete - 2026-12-07

- pnpm test: 58 testes passaram em 13 arquivos. pnpm typecheck: 9 tarefas passaram. pnpm build: 6 tarefas passaram; o bundle principal ficou em 5,522.15 kB após minificação e segue acima do aviso padrão de 500 kB.
- pnpm test:e2e no Chromium local: 3 cenários passaram em 23.9 s. O primeiro cobre deslocamento A/D nos dois sentidos, alternância lateral das pernas, compensação do tronco/braço, orientação estável, personagem visível e modelo da raquete montado.
- Os testes de geometria confirmam cabeça oval vazada, cordas cruzadas e volumes finitos para garganta, cabo, grip e tampa. A interface de teste verifica ao menos seis malhas, a cama de cordas e dimensões válidas durante a sessao.
- O primeiro E2E encontrou que uma dependência local antiga podia omitir parâmetros novos e produzir rotação NaN. O fallback de animação foi coberto por teste unitário; a aparencia usa a geometria procedural provisória conforme ARC-024.
- pnpm install offline frozen-lockfile nao concluiu neste ambiente: o Windows bloqueou a criação do link simbolico exigido pelo pnpm com EPERM. Para esta validação, o pacote local instalado foi sincronizado manualmente com o build do workspace; a reinstalação normal precisa ser feita em ambiente que permita esse link.


A regressao visual do mascote tem assercoes de unidade para os limites das geometrias e verificacoes E2E para corpo, painel, olhos, palma e cinco dedos da pegada. A passada A/D verifica que a rotacao raiz permanece na orientacao de espera; a raquete de smash e verificada durante a preparacao e depois de uma rebatida fisica.

### Silhueta do Bean, recuo e interceptação do mergulho - 2026-12-07

- Requisitos relacionados: `MOV-001`, `MOV-010`, `CHR-001`, `ART-004`, `ART-007` e `ART-018`. Nenhum requisito aprovado foi alterado; a silhueta alongada, a escala da raquete e as animações continuam provisórias.
- O corpo procedural ficou moderadamente mais alto, mantendo largura arredondada, rosto deslocado com aro suave e olhos reposicionados. A raquete foi reduzida para `0.90` e a empunhadura/sensor continuam alinhados ao avatar. O anexo é uma imagem 2D e não fornece um mesh 3D importável.
- Ao recuar com `S`, a passada inverte o avanço das pernas e inclina o tronco para trás sem girar a orientação atual; a regra também cobre diagonais de recuo. Testes de unidade verificam passada e orientação.
- O E2E revelou que, a 16 m/s, o sensor do mergulho perseguia a posição anterior da bola por um passo fixo da física. O alvo agora antecipa um passo; o teste de `F` passou três execuções repetidas e a suíte Chromium completa passou nos quatro cenários usando um worker.
- `pnpm test`: 67 testes em 14 arquivos. `pnpm typecheck`: 9 tarefas. `pnpm build`: 6 tarefas; bundle principal de 5.528,96 kB, ainda acima do aviso de 500 kB.
- A validação manual da semelhança com a imagem, do contato mão/grip, da leitura da raquete e da marcha para trás continua pendente. Firefox e Edge não foram executados.

### Regressao de camera, carga do smash, pegada e rastro

- Unidade: validar rastro com buffers pre-alocados, vertices finitos, largura afunilada, alpha decrescente, faixa de desenho limitada e ausencia de geometria visivel com menos de dois pontos.
- Unidade: validar que a potencia do smash cresce com a carga, limita valores invalidos e respeita o teto maximo configurado. Validar que a pose de carga e a pose do primeiro frame do golpe sao continuas.
- Unidade: validar o ponto de ancoragem da mao na parte baixa do grip e a varredura lateral/vertical da raquete sem alterar o ponto de contato calculado.
- E2E Chromium: verificar os quatro cantos da quadra projetados dentro do campo de visao, o personagem visivel, o rastro com pontos durante voo, o medidor circular visivel e crescente (aria-valuenow), e o ciclo do botao direito pressionar-carregar-soltar com `kind=smash`, carga registrada, contato fisico e velocidade limitada.
- Playtest manual continua obrigatorio para naturalidade, leitura da potencia e visibilidade do rastro; a camera e os valores fisicos continuam provisorios.
