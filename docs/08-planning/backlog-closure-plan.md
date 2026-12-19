# Plano de encerramento do backlog

> Para a execução futura, use `superpowers:executing-plans` ou `superpowers:subagent-driven-development`. As etapas abaixo têm caixas de acompanhamento.

**Data:** 16/12/2026
**Estado em 17/12/2026:** as 33 disposições e validações planejadas estão concluídas. CI #32/#33 passou na revisão de código; CI #34 e #35 também terminou verde após reruns documentais. A revisão `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b` foi publicada como release `20261217011459`; o serviço `tennis-duel` está ativo e o health local responde OK. O smoke HTTPS e a partida em duas sessões estão registrados neste plano, no guia de produção e em `e2e-validation.md`. O rollback integral, a avaliação auditiva e a matriz Edge/Firefox continuam adiados.

## Objetivo

Encerrar as 33 caixas desmarcadas do backlog com evidência existente, validação do código atual ou decisão explícita de descarte.

## Abordagem

Separar a reconciliação documental, validação multiplayer, validação de áudio, validação operacional e descarte de propostas. Cada frente pode ser encerrada com evidência independente. A revisão da publicação HostGator fica como gate final e não muda as regras do jogo.

## Stack atual

React, TypeScript, Vite, React Three Fiber, Rapier, Colyseus, pnpm e Playwright, conforme o projeto atual. Este plano não adiciona dependências.

## Referências

[Backlog](backlog.md), [estado da versão atual](../00-governance/current-release.md), [matriz de requisitos](../00-governance/requirements-matrix.md), [validação E2E](e2e-validation.md), [roteiro manual](manual-playtest.md) e [guia de produção](../07-infrastructure/production-and-migration-guide.md).

## Restrições globais

- O responsável declarou o jogo e o rebrand atuais concluídos. Este plano fecha o registro, sem iniciar mudanças de gameplay por conta própria.
- Os cooldowns atuais permanecem finais. Time Slow usa 20 s. Curve Shot, Recovery, Flash Dash e Poison Shot usam 10 s.
- Requisitos `APPROVED` permanecem vinculantes. Requisitos `RECOMMENDED` podem ser descartados. Questões `TBD` serão investigadas e qualquer mudança de regra, física, protocolo ou operação que se torne necessária terá revisão própria.
- Preservar servidor autoritativo, privacidade e a stack existente. Não adicionar banco, microsserviços, bibliotecas de áudio ou outros pacotes.
- Se uma correção de código for aprovada, escrever primeiro o teste que falha, confirmar a falha e implementar a menor correção compatível com o requisito aprovado.
- No início do plano (16/12), HostGator tinha a primeira versão. A publicação da revisão atual foi autorizada e concluída em 17/12; a escolha Hostinger aprovada na matriz não foi alterada.
- A revisão publicada está identificada: `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b`, release `20261217011459`. CI pós-merge e smoke público estão registrados no guia de produção e no histórico E2E; os limites desses testes permanecem explícitos.

## Focos de revisão

- Caminhos de convite expirado, rejeitado ou indisponível devem terminar em estado recuperável.
- Os dois jogadores devem receber posição, movimento, placar e fim de ponto consistentes, sem expor estado privado do rival.
- Restauração após ponto deve respeitar os valores finais de Stamina e cooldown configurados no código.
- Handshake e patches Colyseus precisam respeitar o limite bruto de 4 KiB sob o contrato aprovado.
- Áudio deve iniciar após gesto, obedecer mute e volumes, encerrar ao sair da arena e manter ausência de música durante partidas.

## Arquivos por frente

- Governança e encerramento: `docs/08-planning/backlog.md`, `docs/08-planning/backlog-closure-plan.md`, `docs/00-governance/current-release.md`.
- Multiplayer e gameplay: `apps/web/e2e/multiplayer.spec.ts`, `apps/web/e2e/local-rooms.spec.ts`, `docs/08-planning/e2e-validation.md`, `docs/08-planning/manual-playtest.md`.
- Áudio: `apps/web/src/game/game-audio.ts`, `apps/web/src/game/game-audio.test.ts`, `apps/web/e2e/multiplayer.spec.ts`, `docs/03-art-direction/art-bible.md`.
- Operação: `.github/workflows/ci.yml`, `deploy/`, `docs/07-infrastructure/production-and-migration-guide.md`.

## Situação inicial

O backlog tinha 35 caixas desmarcadas. Duas eram notas históricas com aparência de tarefa e foram convertidas em texto histórico. As 33 caixas restantes agora têm disposição explícita na matriz abaixo. A marcação no backlog indica que a decisão foi registrada. O texto identifica itens validados, consolidados, descartados ou adiados.

Há cobertura para movimento em dois clientes, início e saída de sala, regras de saque, formatos de partida, efeitos de áudio, dez salas locais e carregamento sob demanda. A validação integrada desta execução concluiu 28/28 testes no Chrome. As limitações incluem ausência de rede externa, dois dispositivos, Firefox e Edge nesta sessão. O teste de transporte descarta uma entrada, sem simular perda aleatória de TCP.

## Matriz de disposição

| Item | Disposição originalmente proposta | Evidência ou critério preservado | Resultado final em 15/12/2026 |
|---|---|---|---|
| `UX-MENU-004` | Executar validação | Cobrir estados de erro e carregamento do convite em `apps/web/e2e/multiplayer.spec.ts`. Fechar se a interface sempre termina em estado compreensível e permite sair ou tentar novamente. | Fechado. E2E Chrome confirma carregamento, erro legível e nova tentativa. |
| `NET-E2E-002` | Consolidar como concluído | A especificação atual verifica movimento dos dois jogadores, parada ao soltar a tecla e convergência de posições. Conferir o registro de execução correspondente e fechar com referência a `multiplayer.spec.ts`. | Fechado. Movimento, parada e convergência passaram em duas sessões locais. |
| `NET-BUG-001` | Descartar como não reproduzido | Atribuição de lados opostos está coberta pelo E2E e o registro de 13/12 diz que o bug não foi reproduzido. Manter o teste de regressão. Reabrir somente com reprodução concreta. | Descartado como não reproduzido. A regressão automatizada permanece. |
| `NET-BUG-002` | Executar validação manual | Observar continuidade do movimento dos dois clientes em Chrome. Se não houver defeito reproduzível, fechar como verificado. Se houver, abrir uma tarefa específica com cenário e evidência, sem alterar interpolação ou simulação por tentativa. | Fechado no recorte local. Revisão visual em duas abas Chrome não reproduziu interrupção. Internet e dois dispositivos seguem fora da evidência. |
| `REC-005` | Executar teste complementar | Registro histórico anterior à DEC-RES-002: verificar a restauração do recurso então chamado energia e dos cooldowns em ambos os clientes. | Fechado para a versão antiga. O cenário atualizado de Stamina única está em `local-rooms.spec.ts`; ver o apêndice atual de validação. |
| Validar Nginx, cache, compressão, navegadores, alertas, restauração e rollback | Executar validação operacional | Na revisão preparada para publicação, validar sintaxe Nginx, cabeçalhos/cache e fluxo documentado de restauração e rollback. Executar a matriz de navegadores já definida pelo projeto. Registrar limites sem inventar metas de desempenho. | Configuração, cache e gzip passaram em Nginx temporário Docker com o build local. Edge, Firefox e rollback de produção ficam adiados. |
| Completar o ciclo de regras com duas sessões | Consolidar e fechar após revisão | Conferir `local-rooms.spec.ts` contra saque, faltas, rally, pontuação, games, sets e troca de lados. A revisão deve verificar a troca física de lados, marcada como ausente no registro de teste. Corrigir somente divergência de requisito aprovado. | Fechado. Saques, faltas, rally, pontuação, sets, formatos de 3/6 games e troca de lados passaram na rodada integrada 28/28. |
| Corrigir bugs visuais/interacionais reportados em playtests | Descartar item genérico | O item não aponta falha reproduzível e o rebrand foi aceito. Remover como tarefa aberta. Bugs futuros devem ter passo de reprodução, captura e componente afetado. | Descartado como tarefa genérica. Reabrir somente com reprodução e evidência específicas. |
| Carga, compatibilidade, reconexão e recuperação da VPS | Executar validação operacional | Completar health check, reconexão e recuperação do serviço em ambiente controlado. Reutilizar os resultados existentes de dez salas como histórico, sem apresentá-los como capacidade máxima. | Health local, dez salas e vinte clientes, reconexão e reinício de processo foram verificados. Carga máxima, compatibilidade além do Chrome e VPS real ficam adiadas. |
| Substituir contato AABB por contato ligado à animação, validar saque/lados/predição/reconciliação | Dividir e consolidar | Descartar a mudança de acoplamento entre animação e colisão, pois altera física aceita nesta versão. Fechar saque/lados onde já há evidência. Encaminhar qualquer lacuna de predição para `NET-BUG-002` e de transporte para o item de 4 KiB. | Acoplamento entre animação e colisão descartado por alterar a física final. Saque, lados e transporte foram fechados nas validações correspondentes. |
| Validar lobby em dois navegadores e acesso por dois dispositivos | Consolidar e completar no gate de publicação | Fechar o fluxo em duas páginas com o E2E existente. No gate HostGator, executar smoke de convite e início com dois clientes externos usando a revisão atual. | Duas sessões locais passaram. Smoke externo entre dispositivos fica para a publicação autorizada da revisão atual. |
| Automatizar provisionamento, publicação, health, TLS, logs, rollback e conexão externa | Consolidar a automação existente e descartar automação ampliada | Auditar `deploy/` e `deploy/deploy-vps.sh`, que já instalam, constroem, publicam por release e verificam health. Manter o procedimento manual documentado. Descartar pipeline automático, alertas e provisionamento não requeridos, preservando um procedimento de retorno operacional. | Automação ampliada descartada. O procedimento manual versionado foi auditado. Rollback em produção não foi executado e permanece documentado como operação futura. |
| Instalação limpa Linux/CI e health check após deploy | Executar validação | Confirmar uma execução verde de `.github/workflows/ci.yml` a partir do lockfile. Após a publicação autorizada, registrar `/health` e smoke funcional. Uma execução local não substitui o CI remoto. | [Execução #19](https://github.com/eduardosht/tenis-game/actions/runs/49911836344), no SHA `fb3a847`, passou instalação, Vitest (190/190), typecheck, build e Chromium, mas terminou em 27/28 E2E. A única falha foi a segunda batida do robô. A revisão acompanha a bola horizontalmente e limita a tentativa ao lançamento atual; cenário direcionado passou em 1/1 e typecheck em 10/10. Novo CI Linux ainda pendente. |
| Adicionar integração de sala, dois clientes, E2E e teste de rede | Consolidar como duplicado | `multiplayer.spec.ts` e `local-rooms.spec.ts` já cobrem duas sessões, movimento, saída e várias salas. Fechar com links aos testes e resultados. Teste de perda de rede fica no item seguinte. | Fechado como duplicado das coberturas de `multiplayer.spec.ts` e `local-rooms.spec.ts`. |
| Validar frame bruto de 4 KiB, handshake/patch Colyseus e atraso/perda | Executar investigação de protocolo | Testar handshake, patch e movimento sob atraso/perda controlados. Manter o limite aprovado de 4 KiB durante o teste. Se falhar, registrar evidência e pedir decisão antes de alterar o contrato. | Fechado no escopo local. 99 quadros Colyseus, máximo 1.126 bytes, 60 ms por direção e uma entrada descartada; não inclui cabeçalhos HTTP do upgrade nem perda aleatória de TCP. |
| Medir custo do Rapier por sala e frequência de ticks | Consolidar frequência medida e descartar custo por sala | A frequência observada já está registrada em `e2e-validation.md` e há teste de dez salas. Fechar com esses dados. Descartar a medição de custo por sala enquanto não houver capacidade-alvo aprovada. | Frequência de 59,96 Hz e prova de dez salas registradas. Custo por sala descartado sem capacidade-alvo aprovada. |
| Playtest conectado de swing, bola/rastro e feedback sonoro | Executar revisão manual | Com dois clientes na revisão atual, conferir sincronização visual do swing e da bola, rastro e sons. Registrar navegador, revisão e resultado em `manual-playtest.md`. | Movimento visual revisado em duas abas e gatilhos de áudio cobertos por E2E. Audição subjetiva de swing, bola/rastro e feedback foi adiada. |
| Validar desbloqueio e níveis de Web Audio | Executar validação de áudio | Em cada navegador suportado pela matriz do projeto, verificar início após gesto e controles de volume, silêncio e persistência. Anotar falhas de ambiente separadamente. | Chrome passou em gesto inicial, decodificação, mute, volumes, persistência e encerramento. Edge e Firefox ficam adiados por indisponibilidade neste ambiente. |
| Implementar áudio ambiente da quadra sem música | Verificar requisito aprovado e fechar | `ART-024` e `ART-025` são aprovados. Verificar ambiente no treino e multiplayer, encerramento ao sair, controles de volume e ausência de música. O loop já existe no código, então implementar somente se a verificação encontrar uma lacuna aprovada. | Fechado como já implementado. E2E confirma início após gesto e encerramento em treino e multiplayer. Qualidade percebida não foi avaliada por escuta. |
| Reduzir tamanho dos chunks 3D | Descartar a otimização sem orçamento definido | Carregamento sob demanda e separação do módulo Rapier já foram implementados. O tamanho absoluto ainda gera aviso, mas não há limite aprovado para bytes ou tempo de carregamento. Preservar os dados medidos e reabrir apenas com meta acordada. | Descartado sem orçamento aprovado para bytes ou tempo. Avisos de bundle permanecem registrados. |
| `US-MKT-001` — agrupar placas nas zonas atuais | Verificar implementação e fechar | Conferir as três zonas no treino e na partida. A marca e as zonas atuais fazem parte do escopo aceito. Não criar sistema novo de anúncios. | Fechado pela implementação e aceite visual da versão atual. |
| `US-MKT-002` — produzir três artes para parceiros | Descartar | Não há parceiro, campanha ou entrega de arte aprovada. Preservar o guia como referência comercial futura. | Descartado sem parceiro, campanha ou arte aprovada. |
| `US-MKT-003` — alternar anúncios com transições | Descartar | Rotação e temporização de anúncios são uma expansão de produto sem campanha aprovada. | Descartado como expansão de produto sem campanha aprovada. |
| `US-MKT-004` — cadastro/configuração de parceiros e fallback | Descartar | Não implementar gestão de campanhas ou carregamento externo nesta versão. Não há requisito aprovado nem contrato de conteúdo. | Descartado sem contrato aprovado de gestão ou conteúdo externo. |
| `US-MKT-005` — nova validação genérica de publicidade | Consolidar com o aceite do rebrand | A revisão visual da publicidade atual fica coberta pelo aceite da versão. Remover a tarefa genérica. Reabrir com um defeito ou campanha concreta. | Consolidado com o aceite do rebrand. Nova tarefa exige defeito ou campanha concreta. |
| `US-AUD-001` — passos sincronizados | Verificar e fechar | O código chama `playStep()` a partir da passada no treino e no online. Conferir timing em um playtest e registrar a evidência. | Fechado mecanicamente. E2E confirma o disparo de passos no deslocamento. A audição subjetiva fica adiada. |
| `US-AUD-002` — impactos distintos por golpe/evento | Verificar e fechar | Conferir o mapeamento atual de golpe, qualidade e evento em `apps/web/src/game/game-audio.ts`. Não adicionar amostras se a leitura sonora atual for aceita. | Fechado mecanicamente. Mapeamentos e limites têm testes automatizados. A avaliação por escuta fica adiada. |
| `US-AUD-003` — variação do quique por quadra, altura e velocidade | Descartar variação adicional | A versão usa a amostra de quique existente e a escala de tempo do jogo. Variação por superfície/altura/velocidade não consta como requisito aprovado e amplia o escopo sonoro. | Descartado. Variação adicional de quique não é requisito aprovado. |
| `US-AUD-004` — ambiente e reação gradual da plateia | Verificar e fechar requisito | O código possui ambiente contínuo e reações por fase/rally. Testar treino e multiplayer e vincular a `ART-025`. | Fechado por E2E e testes de estados. Ambiente e reações iniciam e param conforme os cenários. A avaliação subjetiva fica adiada. |
| `US-AUD-005` — aplausos ao fim de set/partida | Verificar e fechar | Confirmar as reações `between-sets` e `match-over` em teste ou playtest, sem mudar os níveis aceitos. | Fechado pela cobertura automatizada das reações por fase. A qualidade sonora não foi aprovada por escuta. |
| `US-AUD-007` — desbloqueio, desempenho e continuidade | Consolidar com a validação Web Audio | Gesto inicial, mute, volumes e saída de tela serão verificados no item de Web Audio. Descartar apenas a relação com movimento reduzido, que governa movimento visual e não áudio. | Chrome passou em gesto, preferências e continuidade ao sair. Relação com movimento reduzido descartada; compatibilidade de outros navegadores adiada. |
| `US-AUD-008` — origem e licenças de áudio | Verificar e fechar | Conferir a atribuição já registrada para Kenney RPG Sounds/CC0 e Applause ii/domínio público. Registrar os arquivos incluídos e a licença consultada. Não buscar nem incluir novos assets. | Fechado. Origem e licença dos cinco arquivos locais foram conferidas e documentadas. |
| `US-AUD-009` — mixagem, repetição, latência e navegadores | Executar revisão sonora final | Cobrir passos repetidos, quique, Time Slow, níveis e navegadores suportados no playtest de áudio. Corrigir somente defeito reproduzível dentro do comportamento já aceito. | Adiado. Captura auditiva indisponível e Firefox/Edge não executados. Não há mudança de mixagem autorizada nesta versão. |

## Execução por frente

### Task 1 — reconciliar evidências e disposições

**Files**
- `docs/08-planning/backlog.md`
- `docs/08-planning/e2e-validation.md`
- `docs/08-planning/backlog-closure-plan.md`

- [x] **Step 1** Conferir cada afirmação de teste contra o commit e o registro datado correspondente.
- [x] **Step 2** Fechar por evidência `NET-E2E-002`, `NET-BUG-001`, integração multiplayer duplicada e `US-MKT-001`.
- [x] **Step 3** Consolidar os testes repetidos e marcar itens descartados no lugar, com justificativas e links históricos.
- [x] **Step 4** Registrar no backlog a evidência e a disposição final de todos os itens examinados.

**Verification** `git diff --check` passou. Cada uma das 33 disposições aponta para teste, código, registro datado ou justificativa de adiamento/descarte.

### Task 2 — validar gameplay e transporte aprovados

**Files**
- `apps/web/e2e/multiplayer.spec.ts`
- `apps/web/e2e/local-rooms.spec.ts`
- `packages/game-core/src/match.test.ts`
- `docs/08-planning/e2e-validation.md`
- `docs/08-planning/manual-playtest.md`

- [x] **Step 1** Adicionar casos E2E para convite em erro/loading e restauração de recursos/cooldowns em ponto posterior. O relatório de energia refere-se à implementação anterior à DEC-RES-002.
- [x] **Step 2** Verificar troca física de lados e regras do ciclo em partida online. Reusar cenários existentes quando cobrem o critério.
- [x] **Step 3** Verificar movimento e convergência dos dois clientes. Fazer avaliação visual manual e registrar se a falta de fluidez é reproduzível.
- [x] **Step 4** Testar quadros WebSocket Colyseus e movimento com o limite de 4 KiB sob atraso bidirecional e descarte controlado de uma entrada. O teste não simula perda aleatória de pacotes TCP.
- [x] **Step 5** Executar `pnpm test`, `pnpm typecheck`, `pnpm build` e a suíte E2E Chrome completa. Registrar saída, revisão e ambiente.

**Verification** Vitest 190/190, typecheck 10/10, build 6/6 e a suíte integrada Chrome 28/28 passaram. Os casos cobrem convite, movimento/parada, restauração, ciclo de regras e transporte. A execução integrada mediu dez salas e vinte clientes, 2.000 comandos, início em 356 ms, 5.183 ms de carga e 310 ticks mínimos. A verificação visual usou duas abas na mesma máquina. Nenhum código de gameplay, física, regra ou dependência foi alterado. Limitações de rede externa e navegadores constam em `e2e-validation.md`.

### Task 3 — validar áudio aprovado e licenças

**Files**
- `apps/web/src/game/game-audio.ts`
- `apps/web/src/game/game-audio.test.ts`
- `apps/web/e2e/multiplayer.spec.ts`
- `docs/03-art-direction/art-bible.md`
- `docs/08-planning/e2e-validation.md`
- `docs/08-planning/manual-playtest.md`

- [x] **Step 1** Confirmar por inspeção e testes a ausência de música e o ciclo de ambiente em treino e multiplayer conforme `ART-024` e `ART-025`.
- [x] **Step 2** Verificar disparo de passos, mapeamentos de impactos e reações, gesto inicial, volumes, mute, persistência e encerramento ao sair.
- [x] **Step 3** Revisar licença e atribuição dos cinco arquivos de `apps/web/public/audio` e registrar as origens.
- [x] **Step 4** Executar Vitest e E2E no Chrome e tentar a avaliação auditiva. A captura de áudio não está disponível neste ambiente. Escuta subjetiva e Edge/Firefox ficam explicitamente adiados, sem alterar a mixagem.

**Verification** Quatro testes unitários de áudio e cinco cenários E2E direcionados passaram. Os cenários integrados também passaram na rodada 28/28. Licenças estão registradas no guia visual. A qualidade percebida, a emenda do loop e a avaliação nos demais navegadores não foram aprovadas por escuta.

### Task 4 — validar operação e preparar a publicação

**Files**
- `.github/workflows/ci.yml`
- `deploy/`
- `docs/07-infrastructure/production-and-migration-guide.md`
- `docs/08-planning/e2e-validation.md`
- `docs/00-governance/current-release.md`

- [x] **Step 1** Consultar as execuções Linux remotas. As execuções seriais #11 a #24 tiveram falhas E2E documentadas por run. A #25 passou 28/28 E2E; a #26 falhou na observação da aterrissagem; a #27 passou 28/28; a #28 falhou no contador absoluto do robô; a #29 passou 28/28. A #30 falhou no mergulho porque a janela incluía bola apoiada no chão; o trace mostrou velocidade vertical quase zero e alvo nulo. A #31 passou todos os gates e 28/28 E2E no SHA `c38681f`. O SHA documental novo também precisa passar na CI Linux.
- [x] **Step 2** Revisar `deploy/deploy-vps.sh`, Nginx e roteiro de retorno. `bash -n` passou. `nginx -t`, HTML sem cache, bundle com gzip e cache imutável passaram em Nginx temporário Docker usando o build local.
- [x] **Step 3** Executar health, reconexão e carga delimitada. Quarenta consultas locais tiveram p50 de 2,13 ms, p95 de 6,59 ms e máximo de 17,11 ms. A rodada cobriu dez salas e vinte clientes. Encerrar e reiniciar o processo restaurou `/health`. Esses dados não estabelecem capacidade da VPS.
- [x] **Step 4** Registrar o estado da preparação. A execução #31 passou 28/28 E2E, health (40 requisições: p50 6,85 ms, p95 20,50 ms, máximo 42,36 ms), Vitest (190/190), typecheck (10/10) e build (6/6). O cenário de mergulho passou em 5/5 local, typecheck em 10/10 e `git diff --check`. A suíte integrada local completa não foi repetida após esse ajuste. Nenhum pacote de publicação foi criado.
- [x] **Step 5** Registrar o gate da publicação autorizada. A #31 está verde para `c38681f`. O novo SHA documental precisa passar no CI antes da PR ser mesclada. O acesso SSH foi confirmado pelo alias `fujisys-vps`; o clone `/home/tennis-game-vps-deploy/tenis-game` está limpo em `main` no SHA `6b7e884`, serviço ativo e health local OK. `sudo` administrativo exige senha interativa. Deploy e smoke HTTPS/WebSocket seguem pendentes.

**Verification** Health local e smoke registrados. Sintaxe e diretivas estáticas do Nginx foram testadas. A execução #31 passou instalação, Vitest (190/190), typecheck (10/10), build (6/6), Chromium, health e 28/28 E2E. O health fez 40 requisições (p50 6,85 ms, p95 20,50 ms e máximo 42,36 ms). O cenário de mergulho passou em 5/5 local e `git diff --check`; health local: 40 requisições, p50 2,31 ms, p95 7,30 ms e máximo 20,44 ms. A suíte integral local não foi repetida após esse ajuste. A checagem somente de leitura da VPS confirmou serviço ativo e `/health` local OK. Naquele registro de 16/12, deploy e TLS público estavam pendentes; os gates foram concluídos em 17/12 conforme o estado final ao fim deste documento. Rollback integral continua sem exercício na VPS.

### Task 5 — encerrar os itens adiados

**Files**
- `docs/08-planning/backlog.md`
- `docs/08-planning/arena-marketing.md`
- `docs/08-planning/backlog-closure-plan.md`
- `docs/00-governance/current-release.md`

- [x] **Step 1** Registrar como descartadas as propostas sem parceiro ou campanha, variação de quique, otimização sem meta e relatos genéricos sem reprodução.
- [x] **Step 2** Consolidar as ideias de áudio implementadas e marcar as validações subjetivas e de navegador indisponíveis como adiadas.
- [x] **Step 3** Registrar disposição e resultado para cada uma das 33 caixas na matriz.
- [x] **Step 4** Atualizar o estado da versão e separar o código local da primeira implantação HostGator.
- [x] **Step 5** Confirmar `git diff --check` e ausência de caixas abertas sem disposição no backlog.

**Verification** As 33 caixas estão dispostas e o backlog ativo não tem caixas abertas. Pendências de publicação permanecem gates operacionais fora do conjunto de melhorias do jogo. Nenhum requisito aprovado foi descartado.

## Critério de conclusão

O encerramento exige uma disposição registrada para cada item aberto, resultados reais para todas as validações executadas, nenhum requisito aprovado descartado e nenhuma mudança de gameplay ou protocolo sem revisão. O critério de publicação foi satisfeito em 17/12/2026: SHA e release estão identificados e o smoke público foi registrado abaixo.

## Estado final e pendências futuras — 17/12/2026

- As 33 tarefas do backlog receberam disposição e nenhuma ficou ativa para esta versão.
- CI #32 (PR de código) e #33 (merge na `main`) passaram 190/190 testes, typecheck 10/10, build 6/6, health e E2E Chromium 28/28. Na PR documental #2, a execução #34 passou em 28/28 no rerun final e o CI pós-merge #35 passou em 28/28 no rerun final. As tentativas iniciais de #34 e #35 tiveram falhas intermitentes nos E2E do robô/animação; não houve alterações de código entre os reruns.
- A revisão `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b` está publicada na VPS HostGator como release `20261217011459`; a validação de serviço, HTTPS e partida com duas sessões foi registrada em `docs/07-infrastructure/production-and-migration-guide.md` e `docs/08-planning/e2e-validation.md`.
- O rollback integral na VPS ainda não foi exercido. O procedimento está documentado; reverter apenas o frontend pode torná-lo incompatível com o servidor.
- Escuta subjetiva de áudio e validação em Edge/Firefox continuam adiadas. O smoke público usou duas sessões na mesma máquina/rede. A sondagem `GET /matchmake/available/match` retornou 404, mas o caminho efetivo de criação e entrada por convite passou.
- Na limpeza da sessão de smoke, o jogador remanescente recebeu `invalid_phase` ao encerrar depois da saída do adversário. Foi registrado como observação, sem alteração em gameplay, física, poderes, cooldowns ou dependências.
- Melhorias futuras de produto devem ser planejadas em outra etapa, como definido pelo responsável.
