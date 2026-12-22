# Backlog rastreável

## Fluidez do jogador local (22/12/2026)

- [x] Reproduzir os recuos durante a corrida do recebedor no Mac e separar as correções de posição das quedas de FPS. [Diagnóstico](e2e-validation.md#corrida-no-mac-22122026).
- [x] Suavizar o erro visual do jogador local e a trajetória da bola entre atualizações. [Comparar a mesma partida com latência variável nos dois lados da quadra](e2e-validation.md#comparação-de-fluidez-online-22122026).
- [x] Publicar as correções do cliente após a aprovação da comparação e verificar uma [partida em produção](e2e-validation.md#publicação-20261222211804).
- [ ] Realizar o [teste cruzado em duas máquinas e redes distintas](manual-playtest.md#corrida-local-e-remota).

## Desempenho, quique e saque online (21/12/2026)

- [x] Orientar a palma para baixo, prever a queda uma vez por golpe e exigir dois contatos separados para encerrar o ponto. [Validação local](e2e-validation.md#desempenho-e-quiques-online-21122026).
- [x] Mostrar ping dos dois jogadores e medir quadros, intervalos entre estados e atraso do servidor. Reduzir o trabalho gráfico da arena e testar a recuperação.
- [x] Conferir a VPS sem alterar produção e validar a [coleta de picos](../07-infrastructure/operations.md#diagnóstico-de-lentidão-no-jogo-online-21122026).
- [x] Atualizar a main, publicar em produção e manter a coleta de picos habilitada no boot. [Publicação 20261221230844](e2e-validation.md#publicação-20261221230844).
- [ ] Correlacionar uma partida real no dispositivo afetado com os registros simultâneos dos dois lados e da VPS. [Roteiro](manual-playtest.md#saque-marca-e-desempenho-online-21122026).

## Posição do saque (21/12/2026)

- [x] RUL-004 e TRN-010. Manter os pés atrás da linha de fundo nos dois lados do online, no treino de saque e no início da bola do robô. Alinhar lançamento e animação e conferir o enquadramento na câmera normal.
- [x] Conferir a base já publicada com as fontes locais e separar seu registro da correção de posicionamento. [Testes do saque](e2e-validation.md#saque-atrás-da-linha-de-fundo).
- [x] Integrar a `main`, publicar site, configuração e serviço e conferir uma sala com dois clientes. [Release 20261221221030](e2e-validation.md#publicação-20261221221030).

## Saque e sincronização online (21/12/2026)

- [x] Travar apenas o sacador até o contato, preservar a mira e animar o quique de preparação para os dois clientes.
- [x] Diferenciar a carga, a qualidade do contato, o resultado e o intervalo. Reutilizar o modal do lobby na pausa, interrupção e fim.
- [x] Corrigir o relógio de renderização da bola sob atraso, proteger a transição de ponto, capturar os dois lados e publicar. [Validação](e2e-validation.md#publicação-20261221213024).
- [ ] Complementar os testes com jogadores em redes físicas diferentes. [Roteiro](manual-playtest.md#saque-e-rede-online).

## Torcida, treino, poderes e smash final (20/12/2026)

**TASK-ART-011-05 e TASK-UX-036-04 · ART-008, TRN-001 e UX-036.** Revisão do movimento da arquibancada, da identificação do treino, da barra de poderes nos dois modos e do último plano da abertura. [Testes](e2e-validation.md#ajustes-finais-da-arena-e-da-abertura) e [revisão visual](manual-playtest.md#ajustes-finais-da-arena-e-da-abertura). Aprovada pelo responsável e publicada na HostGator. [Verificação do release 20261221005046](e2e-validation.md#publicação-20261221005046).

## Publicação do frontend (20/12/2026)

Aprovada pelo responsável e concluída na HostGator. [Release 20261221002704 e verificações](e2e-validation.md#publicação-20261221002704). A integração do código à branch principal continua pendente.

## Movimento das salas (20/12/2026)

**TASK-UX-003-05 · UX-003, UX-004, UX-008 e UX-010.** Paralaxe e animações de criação de sala e entrada por link ou código publicadas. Ações do menu e das salas compartilham relevo, resposta ao ponteiro, pressão e foco. [Validação local](e2e-validation.md#movimento-das-salas--20122026) e [roteiro de revisão](manual-playtest.md#movimento-das-salas--20122026). Aprovado pelo responsável.

## Movimento do menu (20/12/2026)

**TASK-UX-003-04 · UX-003 e UX-004.** Paralaxe da quadra, do Bean e da bola publicada. A entrada do menu anima o sublinhado e os botões. A cena respeita a redução de movimento e preserva a ilustração original como alternativa em falha de carregamento. [Validação local](e2e-validation.md#movimento-do-menu--20122026) e [roteiro de revisão](manual-playtest.md#movimento-do-menu--20122026). Aprovado pelo responsável.

## Abertura a 60 fps (20/12/2026)

**TASK-UX-036-03 · Entrada completa.** O carregamento fica visível por um ciclo da bola mesmo em acesso com cache. O download e a preparação da imagem do menu ocorrem em paralelo. O primeiro quadro da abertura aparece após a espera. Pular e ativar áudio continuam disponíveis imediatamente. [Verificação da entrada completa](e2e-validation.md#entrada-completa--20122026).

**US-UX-036 · TASK-UX-036-02.** Revisão local com dois cortes de 9,6 segundos, sete golpes, cinco poderes, torcida animada e trilha original. Progresso do download, áudio opcional e saída por botão ou Esc desde a espera. A cada nova carga da página inicial, a abertura volta a aparecer. [Validação](e2e-validation.md#abertura-a-60-fps--20122026) e [roteiro](manual-playtest.md#abertura-do-site-ux-036). Aguardando avaliação visual e sonora. Sem publicação.

## Quadra e torcida em avaliação (20/12/2026)

**TASK-ART-011-04 · Arena e reações aos lances.** Implementada localmente a revisão [DEC-ART-011](../00-governance/decision-log.md#dec-art-011--reações-da-arquibancada). O saibro recebe desgaste visual e as arquibancadas ganham assentos, escadas e torcida articulada. Conversas, espanto e palmas acompanham o áudio existente. [Validação local](e2e-validation.md#quadra-e-torcida--20122026) concluída no Chrome. Faltam o [aceite visual](manual-playtest.md#quadra-e-torcida--20122026) e a avaliação em hardware de menor desempenho. Abertura preservada.

## Movimento do Bean em avaliação na partida, no lobby e no treino

**TASK-ART-007-16 · Partida pela internet (20/12/2026).** [Verificação parcial](e2e-validation.md#sincronização-pela-internet--20122026) no servidor público com dois navegadores no mesmo Mac e na mesma rede. Contatos visíveis passaram de 14 para 25 em 26 observações. Em uma vista houve uma pausa de 605 ms durante um golpe. O segundo computador estava indisponível. [Teste em duas máquinas e redes independentes](manual-playtest.md#etapa-5--partida-pela-internet) preparado e ainda não executado. Sem mudança do jogo nem publicação.

**TASK-ART-007-16 · Saque e devolução com atraso alto (20/12/2026).** Ajuste visual implementado a pedido do responsável. Nas duas câmeras dos três pontos originais, o contato passou de 23 para 36 em 36 observações. Em mais três partidas locais com a versão final, todos os 21 golpes aceitos tocaram as cordas nas duas vistas. As tentativas classificadas como erro conservaram a separação entre bola e cordas. [Comparação lado a lado](manual-playtest.md#etapa-5--correção-do-contato-com-atraso-alto) e [resultados](e2e-validation.md#contato-com-atraso-alto--20122026). Aguarda avaliação visual. Sem publicação.

**TASK-ART-007-16 · Latência variável (20/12/2026).** [Teste local com dois clientes WebSocket](manual-playtest.md#etapa-5--partida-com-latência-variável) concluído. Em 18 golpes aceitos, houve contato visual em 12 pela câmera de Lia e 11 pela de Teo. Persistem falhas no saque e em devoluções com atraso alto, em particular no 6º golpe do terceiro ponto. [Medições e limites](e2e-validation.md). Pendente avaliação do responsável antes de alterar novamente a animação.

**TASK-ART-007-16 · Sincronização das cordas (20/12/2026).** O responsável identificou rebatidas sem contato aparente. Correção visual implementada na partida local. Nos dois ângulos do ponto de referência, a bola tocou as cordas em nove dos nove golpes após o ajuste, frente a um antes. [Comparação na câmera normal](manual-playtest.md#etapa-5--sincronização-da-raquete) e [medições](e2e-validation.md). Aguarda avaliação visual.

**TASK-ART-007-16 · Ponto com bola (20/12/2026).** Comparação complementar disponível para [avaliação da fluidez](manual-playtest.md#etapa-5--ponto-com-bola-na-câmera-da-partida). O mesmo ponto de nove golpes aparece antes e depois da integração, nas perspectivas de Lia e Teo. [Validação local](e2e-validation.md) com a câmera normal e a física da partida. Aguarda avaliação do responsável.

**US-ART-007 · Etapa 5 (20/12/2026).** A revisão do backhand alto foi aceita para avançar. Em `codex/bean-forehand`, a montagem do treino agora atende também os dois jogadores da partida, o robô e o lobby. Avaliar a postura e a fluidez nas nove cenas do [roteiro](manual-playtest.md). A [validação](e2e-validation.md) inclui dois clientes e custo por quadro. Edge pendente. Sem publicação.

## Estado do backlog - 2026-12-20

**Versão encerrada.** Não há tarefas ativas. O responsável aceitou a mixagem, a fluidez atual e os vídeos de habilidades existentes. A avaliação em redes e aparelhos separados, os testes no Edge e a reversão integral da implantação foram dispensados nesta versão. As anotações de pendências nas revisões anteriores são históricas.

**ARC-028 — Firefox desktop.** Passaram os 40 cenários locais, com dois repetidos após suspensão do computador, os quatro cenários públicos e uma partida privada entre Firefox e Chrome. Consulte o [registro de validação](e2e-validation.md) para os resultados, as diferenças observadas e as repetições locais.

A [PR #9](https://github.com/eduardosht/tenis-game/pull/9) foi integrada à `main` como `fb3c35fe672a77705886866ce01ddd98cded9e87` e publicada em 20/12/2026 na HostGator como release `20261220140841`. O [CI #59 da PR](https://github.com/eduardosht/tenis-game/actions/runs/50633170068) e o [CI #60 da main](https://github.com/eduardosht/tenis-game/actions/runs/50634300206) passaram nos 213 testes, nas dez tarefas de verificação de tipos, nas seis de build, na verificação de saúde e nos 40 cenários do Chromium. Ver [validação em produção](manual-playtest.md).

**US-UX-004, US-UX-005 e US-UX-031 — Sons dos botões e avisos de erro.** A seleção e o retorno têm sons distintos. O diálogo de erro segue o tema claro (US-UX-002), com painel creme, fundo levemente desfocado, título, orientação e **OK**. Ao fechar o aviso, o foco volta ao campo de nick ou convite pendente. Ver [roteiro manual](manual-playtest.md) e [validação](e2e-validation.md).

**US-ART-024, US-ART-025 e US-UX-031 — Música fora da quadra.** Faixa instrumental original disponível no menu e no lobby, com volume independente e silêncio persistente. A abertura mantém o áudio próprio. Treino e partida permanecem sem música. Ver [roteiro de escuta](manual-playtest.md) e [validação](e2e-validation.md).

**US-ART-004 e US-ART-005 — Modelo do Bean.** Após a revisão baseada nas ilustrações do menu e das salas, a terceira revisão corrige a anatomia das mãos e as proporções dos dedos no lobby, no treino, na partida online e nos dois formatos da abertura. O Bean mantém a raquete na mão direita em todos os planos. Os pontos de contato, as regras e a simulação permanecem iguais. Os cinco clipes individuais de habilidades preservam a versão anterior. Ver [roteiro de revisão](manual-playtest.md) e [registro dos testes](e2e-validation.md).

**US-UX-036 — Abertura anterior.** A versão de 8,6 segundos a 30 fps foi sucedida localmente pela TASK-UX-036-02.

A revisão AUD-012 inclui 15 sons originais para a arena, os golpes, os poderes e a arbitragem. A versão de 20/12 reduz o vento, acrescenta conversas distantes e traz duas reações de surpresa da torcida. Confira o [registro de validação](e2e-validation.md) e o [roteiro de escuta](manual-playtest.md). O responsável aceitou a mixagem publicada e encerrou AUD-010.

A sala de espera apresenta um vídeo por poder em **Habilidades** (US-UX-013). A seção mantém os cinco atalhos reordenáveis de EP-21. A [validação local](e2e-validation.md) inclui 12 cenários de interface multiplayer no Chrome.

**Partida online.** O salto está disponível e as cores escolhidas no lobby são visíveis para os dois jogadores. O convidado confirma prontidão manualmente. O servidor continua responsável pela simulação e pela Stamina.

## Histórico das revisões anteriores

O rebrand e a versão publicada foram aceitos. Em 18/12/2026, o responsável abriu a revisão de áudio (AUD-010) e solicitou correções de fluidez visual do rival, guia de controles e recurso único de Stamina. Esses itens foram integrados na PR #7, passaram nos CI #54/#55 e foram publicados na HostGator como release `20261219152839` a partir do SHA `bc3e968f5193b184a82db0b76b1d5e8e7ccaff67`. A validação manual da movimentação em partida online real fica pendente com o responsável; a revisão auditiva continua adiada. As 33 caixas do plano anterior mantêm suas disposições históricas. O estado de produção está em [current-release.md](../00-governance/current-release.md).

**Correção direcionada de fluidez multiplayer — concluída em 17/12/2026:** PR [#4](https://github.com/eduardosht/tenis-game/pull/4) integrada como `35c7a0b8e9037bb4f657ab88de766d0598d37c2f`; CI PR #38 e `main` #39 passaram (Vitest 194/194, typecheck 10/10, build 6/6, health e 28/28 E2E). Publicada na HostGator como release `20261218001545`; smoke público de sala e movimento com dois clientes passou. O registro detalhado está em [manual-playtest.md](manual-playtest.md). Sem alteração de autoridade, velocidade, física, regras, poderes ou cooldowns.

**Correção da fluidez do oponente — concluída em 18/12/2026:** após novo relato de movimento remoto travado, PR [#6](https://github.com/eduardosht/tenis-game/pull/6) integrou `ad6bba82b1bc0e48ea64adec7e98ba350b206f01`. O cursor de reprodução monotônico evita que um snapshot atrasado faça a posição renderizada recuar. CI #41/#42 passaram (Vitest 195/195, typecheck 10/10, build 6/6, health e 28/28 E2E); release HostGator `20261218114241` e teste de dois clientes em produção passaram. Ver [current-release.md](../00-governance/current-release.md) e [manual-playtest.md](manual-playtest.md). Não altera autoridade, velocidade, física, regras, poderes ou cooldowns.

**Gates preservados fora do backlog de melhorias:** a execução CI #31 passou todos os gates no SHA `c38681f`: instalação congelada, Vitest (190/190), typecheck (10/10), build (6/6), Chromium, health e 28/28 E2E. O E2E de mergulho corrigido espera uma bola em queda real dentro do alcance; nenhuma regra ou física foi alterada. A publicação de 18/12 passou nos CI #41/#42 e está documentada em [current-release.md](../00-governance/current-release.md). Revisão auditiva subjetiva e matriz Firefox/Edge seguem adiadas.

## Repriorização registrada em 2026-12-11 — referência histórica

Esta ordem foi usada antes do encerramento da versão atual. A tabela não define a prioridade de melhorias futuras.

### P0 - Rebrand e interface dos poderes

Brief detalhado em [Art Bible](../03-art-direction/art-bible.md) e estado em [progresso do rebranding](visual-rebranding-progress.md). Esta frente muda apresentação, composição, arte e feedback visual; regras, balanceamento, física e contratos permanecem vinculantes.

- [x] **ART-REBRAND-001:** consolidar tokens, direção de tela e referências oficiais consultáveis.
- [x] **ART-REBRAND-002:** primeira fatia de arena: saibro/textura procedural, público instanciado nos três lados, árvores de moldura e HUD flutuante; silhueta da rede e uniforme base conferidos visualmente.
- [x] **ART-REBRAND-003:** corrigir a contagem do treino para relógio monotônico e adicionar regressão unitária; E2E existente cobre o fim da contagem e o loop do treino.
- [x] **ART-REBRAND-004** — Arena, rede, câmera dos dois lados e amostras WebGL. Ver [resumo](visual-rebranding-progress.md).
- [x] **ART-REBRAND-005** — Lobby ilustrado, convite, seleção dos poderes e início com dois jogadores.
- [x] **ART-REBRAND-006** - Transições implementadas. Conferidos foco por Tab e opção de movimento reduzido no desktop.
- [x] **ART-REBRAND-007** — Tipografia desktop revisada. Conferir outras plataformas na matriz de compatibilidade.
- [x] **ART-REBRAND-008** — Rebrand e interface dos cinco poderes aceitos como concluídos para a versão atual. Ver [resumo](visual-rebranding-progress.md).

### Menu e jornadas distintas incluídos na versão atual

Menu principal, fluxo separado de anfitrião, tela de convidado por link e fundos ilustrados do lobby estão implementados. Os fluxos de erro/loading e breakpoints menores ficam como possibilidades de melhoria futura.

- [x] **UX-MENU-001:** transformar a tela inicial em menu de jogo, com wallpaper/arte temática no fundo e menu de ações no centro inferior. Garantir contraste, responsividade e foco de teclado.
- [x] **UX-MENU-002:** separar criação de sala e entrada por convite em telas/rotas distintas.
- [x] **UX-MENU-003:** ao abrir link compartilhado (`roomId`), mostrar somente entrada de nick e ação de confirmar prontidão; sem formulário de criação ou configuração de sala.
- [x] **UX-MENU-004** - Fluxo de convite cobre erro, carregamento e nova tentativa em `apps/web/e2e/multiplayer.spec.ts`. Chrome local passou no teste direcionado e na suíte completa de 26/26 em 15/12. Ver [e2e-validation.md](e2e-validation.md).

### P1 — Possibilidades de melhoria da partida online

- [x] **NET-E2E-001:** E2E Chromium com duas páginas na mesma sala, nicknames distintos e lados/posições opostos antes e depois do início. IDs de sessão não são expostos ao cliente e não são assertados diretamente.
- [x] **NET-E2E-002:** concluído em `apps/web/e2e/multiplayer.spec.ts`: ambos se movem, soltar a tecla interrompe o deslocamento e os dois clientes convergem. A revisão visual de continuidade foi feita em duas abas Chrome locais em 15/12; veja NET-BUG-002 e [manual-playtest.md](manual-playtest.md).
- [x] **NET-E2E-003:** validar sincronização da transição de lobby para partida, placar e posição inicial a partir dos dois clientes.
- [x] **NET-BUG-001:** encerrado sem correção porque não foi reproduzido em 13/12. O E2E mantém regressão para lados opostos e parada por perda de foco. Ver [e2e-validation.md](e2e-validation.md).
- [x] **NET-BUG-002:** primeiro relato de falta de fluidez não reproduzido em 15/12. A correção posterior de resposta e interpolação foi registrada em 17/12; o novo relato de travamento do oponente foi corrigido em 18/12 e está rastreado em NET-BUG-004.
- [x] **NET-BUG-004:** snapshots remotos atrasados podiam fazer o tick-alvo de renderização andar para trás quando recalculado com base no snapshot mais recente. Mantido um cursor de reprodução monotônico a 60 Hz, com limite de delta por frame e ressincronização quando o cursor fica para trás dos snapshots retidos. Teste de regressão cobriu snapshot atrasado 50 ms sem recuo de posição. Integrado na PR #6, CI #41/#42 verde e publicado na HostGator como `20261218114241`.
- [x] **NET-BUG-005 — animação visual remota:** suavizar a direção/ritmo usados pela pose de marcha do adversário nos pontos de troca da interpolação. Alteração restrita ao cliente; posição, física, velocidade, protocolo e autoridade continuam no servidor. Teste unitário, E2E de dois clientes, CI #54/#55 e publicação HostGator `20261219152839` passaram. A validação manual da partida online real ainda está pendente.
- [x] **NET-BUG-003:** saída voluntária não deve exibir encerramento inesperado (`4000`) como erro; distinguir encerramento normal de falha/reconexão.
- [x] **NET-E2E-004:** salvar rastros/screenshot em falhas e repetir a suíte depois das correções; registrar resultados em [validação E2E online](e2e-validation.md). A execução Chromium de 2026-12-12 passou em 9/9.

Em 13/12/2026, NET-BUG-001 não foi reproduzido. A perda de foco envia movimento zero. O teste de parada por perda de foco do convidado foi adicionado. Medições adicionais de continuidade quadro a quadro ficam para planejamento futuro. Ver [registro](e2e-validation.md).

- [x] REC-001 a REC-004 e REC-006 — Pausa, prazo, vitória por expiração, retomada do ponto com placar e recarga da página em Chrome local.
- [x] REC-005 — cenário E2E histórico antes da unificação de recursos preservou o saldo separado de energia e cooldowns. O teste foi atualizado e passou em 18/12: Stamina e cooldown autoritativos foram preservados durante reconexão.
- [x] Partida curta online de um game com saques sem devolução e vencedor nos dois clientes.
- [x] Validar saque e duas devoluções no mesmo rally. Em cenário separado, validar a alternância do sacador e uma melhor de três sets de um game até 2–1.
- [x] RUL-020 — troca física de lados, direção do saque e formatos de 3 e 6 games validados a cada início de game nos dois clientes locais em 15/12. Ver [e2e-validation.md](e2e-validation.md).

### P3 — Possibilidades de melhoria de qualidade

- [x] Medir /health e verificar dez partidas simultâneas, isolamento e interrupção por saída. Ver [resultados](e2e-validation.md).
- [x] Exercitar carga local por mais de dois minutos e medir avanço do contador de simulação com passo fixo.
- [x] Separar Rapier da cena de treino e validar o carregamento do build no Chrome.
- [x] **Disposto em 15/12/2026:** `nginx -t`, cache do `index.html` e gzip/cache imutável de bundle passaram em Nginx temporário Docker com o build local. Edge/Firefox, alertas remotos e rollback na VPS foram adiados. Não houve publicação.

### Possibilidades futuras de gameplay e operação

- [x] **GAME-BUG-001:** o E2E anterior carregava o smash depois da janela de aproximação e combinava carga máxima com alvo curto, para o qual a trajetória segura não estava disponível. O cenário agora sincroniza a bola na janela de contato, mira fundo e usa carga parcial; o smash retorna a bola e a suite cobre velocidade e stamina.
- [x] Completar o ciclo de regras com duas sessões online. Saque, rally, faltas, pontuação, melhor de três, 3/6 games, vencedor e troca física de lados passaram em `local-rooms.spec.ts` em 15/12. Ver [e2e-validation.md](e2e-validation.md).
- [x] **Descartado em 15/12/2026:** item genérico sem defeito reproduzível. O rebrand foi aceito. Abrir nova tarefa apenas com passos, evidência e componente afetado.
- [x] Integrar poderes e regras autoritativas. Aceite em ART-REBRAND-008.
- [x] **Disposto em 15/12/2026:** health local, dez salas/vinte clientes, reconexão e reinício de processo foram validados. Não representam carga máxima nem recuperação da VPS. Compatibilidade adicional e operação remota ficam para o gate de publicação.

Itens sem atualização de estado são referências históricas. Os estados abaixo registram implementação e evidência daquela etapa; eles não reabrem a versão atual.

## Diagnóstico pós-merge e primeira implantação HostGator - 2026-12-11

Registro histórico de 11/12/2026: naquela data, a primeira versão havia chegado à HostGator e a implantação ainda não incluía o código posterior. A revisão atual foi publicada em 17/12/2026; veja [current-release.md](../00-governance/current-release.md).

- [x] Corrigida regressão no merge `8b6b34c`: `packages/game-physics/src/index.ts` retornava `PhysicsWorld`, mas a declaração do tipo tinha sido removida. A declaração agora é derivada do retorno de `loadRapier()`.
- [x] Verificações locais após a correção: `pnpm build` (6 tarefas), `pnpm typecheck` (10 tarefas) e `pnpm test` (164 testes em 35 arquivos) passaram. O build ainda reporta chunks 3D acima de 500 kB.
- [x] Confirmado acesso SSH à VPS pelo terminal Bash do VSCode com a identidade Ed25519 já configurada. Inventário: Ubuntu 22.04.5, Nginx e Certbot instalados, portas 80/443/22022 em escuta; `/health` de outro serviço Node usa `127.0.0.1:3000`. Esse serviço e o site `api.fujisys.com.br` não devem ser alterados.
- [x] Inspecionada a conta de deploy: está no grupo `sudo`, mas a senha é exigida para operações administrativas. Docker 29 existe, porém o usuário não tem acesso ao socket; Node.js e pnpm não estão disponíveis no PATH dessa conta.
- [x] Confirmado no painel que `wezoa.com.br` está registrado e usa DNS HostGator. O registro A do domínio raiz aponta para `162.240.81.81` e existem registros de e-mail; o domínio raiz não será alterado para evitar impacto nesses serviços.
- [x] Preparada configuração versionável em `deploy/`: instalador verificado de Node.js 24, serviço systemd, virtual hosts Nginx com proxy WebSocket e script de publicação por releases.
- [x] Configurar os registros A `tennis.wezoa.com.br` e `matches.wezoa.com.br` para a VPS HostGator.
- [x] Instalar e habilitar Nginx e o serviço systemd para a primeira versão.
- [x] Emitir certificados TLS com Certbot.
- [x] Publicar a primeira versão e validar `/health`, criação/entrada em sala e início da partida com dois clientes. Essa validação se refere à primeira versão implantada.

## Registro de execução e baixas parciais - 2026-12-10

Este backlog é a lista oficial de tarefas do projeto; não foi encontrado um arquivo `TODO.md` separado. As baixas abaixo se limitam ao escopo comprovado e não encerram requisitos amplos nem substituem aceitação manual.

**Recomendação registrada naquela data:** concluir e endurecer a partida autoritativa online. Essa recomendação foi superada pelo encerramento da versão atual em 2026-12-14 e não é uma tarefa ativa.

### Concluído nesta etapa

- [x] Protótipo local de treino validado inicialmente pelo usuário; base de movimento, golpe, física e feedback visual implementada. Refinamento de balanceamento/arte permanece aberto na fase 3.
- [x] Motor compartilhado de pontuação integrado à sala online para eventos terminais da bola e intervalos; ainda faltam validar fluxo completo de saque, troca de lados e partida ao vivo com dois clientes.
- [x] Primeira fatia de lobby privado implementada no servidor e cliente web: criar/entrar, convite, configuração, prontidão bilateral e início pelo anfitrião.
- [x] Smoke de integração do lobby com dois clientes passou para criar, entrar, ficar pronto e iniciar. O teste não comprova conexão entre dispositivos pela internet.
- [x] Verificações automatizadas registradas em 2026-12-09: `pnpm test` (90 testes em 17 arquivos), `pnpm typecheck` (9 tarefas) e `pnpm build` (6 tarefas). O bundle principal ainda gera alerta acima de 500 kB.
- [x] E2E (teste ponta a ponta) da tela inicial passou; correção do fallback HTTP foi implementada após o fluxo de dois navegadores revelar conflito. Repetição do fluxo de dois navegadores permanece pendente, sem aceite.
- [x] Baseline de semântica cliente-servidor para gameplay aprovado e registrado como `DEC-MP-001`; compensação de contato continua TBD. Janela de tick e rate limits foram definidos e ligados à sala.
- [x] Baseline da proposta de protocolo aprovado pelo usuário em 2026-12-10 e registrado como `DEC-MP-001`; compensação de contato e negociação de versão continuam TBD. Rate limits estão definidos e implementados.
- [x] Validação do contrato implementada: `seq`/`tick` como inteiros seguros, direção limitada, campos por ação e tipo de golpe na carga. A janela temporal do tick está aplicada; a compatibilidade dos quadros WebSocket de 4 KiB com handshake/patch Colyseus ainda precisa de validação.
- [x] `InputSessionGuard` implementado no pacote de protocolo para rejeitar sequência/tick antigos, entradas futuras fora da janela e excesso de eventos; a sessão coalesce estados contínuos e aplica o mais recente a no máximo 30 amostras/s. Testes cobrem sequência, janela, rate limit, coalescência e comando de parada.
- [x] Prova isolada Rapier no Node 24: factory do mundo de treino criou o mundo, executou um passo a `1/120 s` e liberou recursos. Isso valida compatibilidade básica do mundo de treino; não valida custo por sala ou desempenho de partida.
- [x] Movimento autoritativo conectado à sala e ao cliente web: WASD/setas e Shift enviam `move` a 30 Hz; o cliente interpola posições públicas e mostra stamina/ack privados. Typecheck do frontend, build de produção e 14 testes focados passaram.
- [x] Carregamento sob demanda aplicado à tela de treino, ao lobby e à quadra online: o chunk inicial ficou em 230,34 kB (72,80 kB gzip); chunks 3D só são requisitados ao abrir essas telas. Os chunks de R3F (917,29 kB) e do treino (4.389,29 kB) ainda excedem 500 kB e seguem como otimização pendente.
- [x] Simulação online inicial implementada: a sala cria um mundo Rapier ao iniciar; carga e liberação são medidas no relógio do servidor; mira, saque, alcance de contato, velocidade, stamina, rede, primeiro quique e fim do ponto são processados no servidor. A tela recebe bola/placar; foram adicionados testes de trajetórias e atribuição de ponto.
- [x] Saque online: rede ou primeiro contato fora da caixa diagonal selecionada gera falta; a primeira falta permite novo saque e a segunda concede o ponto ao recebedor. O servidor alterna a caixa deuce/ad a cada ponto e publica sacador/lado de serviço para o cliente; validação em rede com dois clientes ainda pendente.
- [x] Janela de timing no servidor: após a liberação, o swing aguarda o contato, classifica Perfect/Good/Miss usando o relógio do servidor, reduz potência e retenção de mira em Good, e exibe o resultado ao jogador. Miss não rebate; contato ainda usa AABB provisória.
- [x] Proteções básicas de input online: janela `tick` de 120 ticks passados/6 futuros, limite de mensagens de movimento de 60/s (burst 60), eventos pontuais de 8/s (burst 10), input decodificado até 1.024 caracteres JSON e frame WebSocket bruto até 4 KiB; avisos de erro são limitados por jogador.
- [x] Build do servidor integrado ao monorepo: `apps/game-server/tsconfig.json` resolve declarações geradas dos pacotes internos; `pnpm build` compila as seis tarefas via Turbo e `pnpm typecheck` passa com as dependências construídas primeiro. Os imports emitidos seguem apontando para os pacotes workspace para execução em ambiente instalado.
- [x] Predição/reconciliação do movimento local: cliente usa o mesmo motor/configuração de movimento, stamina e limites, e mostra stamina prevista imediatamente e a reconcilia com a confirmação do servidor; ao receber posição, stamina e `ackSeq` privados do servidor, descarta comandos confirmados e reaplica os ainda pendentes. Rival permanece interpolado. Cobertura para predição imediata, replay e rejeição de estado antigo por tick/ack; integração online real continua pendente.
- [x] Interpolação visual da bola online: snapshots públicos carregam tick, posição e velocidade; cliente interpola com atraso curto e extrapola por até 100 ms durante lacunas de pacote. Estado de bola e colisões continuam exclusivamente autoritativos no servidor. Latência real segue pendente.
- [x] Feedback visual de trajetória online: sombra acompanha a altura da bola e um anel mostra a previsão de queda quando o cálculo indica aterrissagem dentro da quadra. Previsão usa velocidade/gravidade compartilhadas; não concede ponto nem altera a simulação do servidor. Testes cobrem trajetória válida, fora dos limites e entrada inválida.
- [x] Ciclo de carga protegido: cliente cancela carga em perda de foco, aba oculta ou `pointercancel`, associa liberação ao mesmo botão que iniciou a carga, e servidor aceita cancelamento idempotente e expira cargas esquecidas após carga máxima + 5 s.

### Pendências registradas em 2026-12-10, adiadas para planejamento futuro

Os itens abaixo descreviam o estado conhecido naquela data. Permanecem como histórico e ideias para uma etapa futura, sem reabrir a versão atual.

- [x] **Consolidado em 15/12/2026:** descartado o acoplamento novo entre animação e colisão, que alteraria a física aceita. Saque e lados permanecem cobertos no ciclo de regras. Predição/reconciliação foi consolidada em NET-BUG-002 e o transporte em NET-E2E-004/validação de 4 KiB.
- [x] **Disposto em 15/12/2026:** duas sessões locais passaram nos E2E. Navegadores distintos, dispositivos distintos e Internet pública ficam adiados para o smoke da revisão atual, após autorização de publicação.
Registro histórico de 10/12: Hostinger constava como provedor aprovado e HostGator estava em planejamento. A primeira versão foi posteriormente implantada na HostGator. A diferença entre o requisito original e a implantação atual está documentada em [current-release.md](../00-governance/current-release.md).
- [x] **Disposto em 15/12/2026:** manter o acionamento manual SSH e o script versionado. Automação ampliada foi descartada. Rollback de produção e validação externa permanecem documentados para uma operação futura.
- [x] **Disposto em 15/12/2026:** CI remoto consultado, com falha E2E ao usar dois workers. O workflow foi alterado para executar `scripts/test-local.mjs` em série com health check e os 28 cenários. Nova execução Linux remota e health após deploy continuam gates futuros.
- [x] **Consolidado em 15/12/2026:** `multiplayer.spec.ts` e `local-rooms.spec.ts` já exercitam salas com dois clientes, movimento, saída e partidas. A limitação de atraso/perda de rede segue na tarefa de 4 KiB.
- [x] Validar o limite bruto de 4 KiB com handshake, patches e input sob condições controladas. O teste `frames Colyseus ficam abaixo de 4 KiB com latência e perda de input` observou 99 quadros, máximo 1.126 bytes, 60 ms por direção e uma entrada de movimento descartada; o comando seguinte sincronizou nos dois clientes. Ver [e2e-validation.md](e2e-validation.md). Não equivale a perda aleatória de pacotes TCP nem a rede de internet.
- [x] **Consolidado em 15/12/2026:** frequência observada em 47,14 Hz com passo por chamada e 59,96 Hz com acumulador, além do teste local de dez salas. Descartada a medição de custo por sala por não haver alvo aprovado de capacidade. Ver [e2e-validation.md](e2e-validation.md).
Registro histórico de 10/12: o plano antigo listava as fases 5-10 e regras, poderes, arte, balanceamento, compatibilidade, carga e publicação como abertas. Essa sequência foi superada pelo encerramento da versão atual em 14/12. Os itens adiados permanecem referências para planejamento futuro, sem definir o estado atual do jogo.

## Catálogo de requisitos e histórias

As histórias e critérios abaixo foram preservados para rastreabilidade do escopo. Os campos `TASK` e `Aceite` pertencem ao formato original do catálogo e não representam tarefas ativas nesta versão. Para o estado aceito, consulte [current-release.md](../00-governance/current-release.md). Melhorias futuras exigem planejamento próprio.

## EP-01 — product-vision
### FE-01 — product-vision

#### US-PRD-001 — Arcade competitivo fácil de aprender e difícil de dominar
Como participante ou responsável pelo sistema, quero que arcade competitivo fácil de aprender e difícil de dominar, para cumprir a especificação PRD-001.
- TASK-PRD-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/01-product/product-vision.md`.
- TASK-PRD-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PRD-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Arcade competitivo fácil de aprender e difícil de dominar; nenhuma regressão nos requisitos relacionados.


#### US-PRD-002 — Rally progressivamente mais rápido
Como participante ou responsável pelo sistema, quero que rally progressivamente mais rápido, para cumprir a especificação PRD-002.
- TASK-PRD-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/01-product/product-vision.md`.
- TASK-PRD-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PRD-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Rally progressivamente mais rápido; nenhuma regressão nos requisitos relacionados.


#### US-PRD-003 — Física arcade e regras tradicionais
Como participante ou responsável pelo sistema, quero que física arcade e regras tradicionais, para cumprir a especificação PRD-003.
- TASK-PRD-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/01-product/product-vision.md`.
- TASK-PRD-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PRD-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Física arcade e regras tradicionais; nenhuma regressão nos requisitos relacionados.


#### US-PRD-004 — Cartunesco 3D
Como participante ou responsável pelo sistema, quero que cartunesco 3D, para cumprir a especificação PRD-004.
- TASK-PRD-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/01-product/product-vision.md`.
- TASK-PRD-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PRD-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Cartunesco 3D; nenhuma regressão nos requisitos relacionados.


#### US-PRD-005 — Desktop teclado e mouse
Como participante ou responsável pelo sistema, quero que desktop teclado e mouse, para cumprir a especificação PRD-005.
- TASK-PRD-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/01-product/product-vision.md`.
- TASK-PRD-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PRD-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Desktop teclado e mouse; nenhuma regressão nos requisitos relacionados.


#### US-PRD-006 — Partidas casuais privadas entre amigos
Como participante ou responsável pelo sistema, quero que partidas casuais privadas entre amigos, para cumprir a especificação PRD-006.
- TASK-PRD-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/01-product/product-vision.md`.
- TASK-PRD-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PRD-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Partidas casuais privadas entre amigos; nenhuma regressão nos requisitos relacionados.


#### US-PRD-007 — Atributos iguais e poderes selecionáveis
Como participante ou responsável pelo sistema, quero que atributos iguais e poderes selecionáveis, para cumprir a especificação PRD-007.
- TASK-PRD-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/01-product/product-vision.md`.
- TASK-PRD-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PRD-007-03: revisar integração e registrar evidência de aceite.
- Aceite: Atributos iguais e poderes selecionáveis; nenhuma regressão nos requisitos relacionados.


#### US-PRD-008 — Tênis e poderes igualmente importantes
Como participante ou responsável pelo sistema, quero que tênis e poderes igualmente importantes, para cumprir a especificação PRD-008.
- TASK-PRD-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/01-product/product-vision.md`.
- TASK-PRD-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PRD-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Tênis e poderes igualmente importantes; nenhuma regressão nos requisitos relacionados.


#### US-PRD-009 — Nome Tennis Duel
Como participante ou responsável pelo sistema, quero que nome Tennis Duel, para cumprir a especificação PRD-009.
- TASK-PRD-009-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/01-product/product-vision.md`.
- TASK-PRD-009-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PRD-009-03: revisar integração e registrar evidência de aceite.
- Aceite: Nome Tennis Duel; nenhuma regressão nos requisitos relacionados.


#### US-PRD-010 — Perspectiva terceira pessoa
Como participante ou responsável pelo sistema, quero que perspectiva terceira pessoa, para cumprir a especificação PRD-010.
- TASK-PRD-010-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/01-product/product-vision.md`.
- TASK-PRD-010-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PRD-010-03: revisar integração e registrar evidência de aceite.
- Aceite: Perspectiva terceira pessoa; nenhuma regressão nos requisitos relacionados.


## EP-02 — match-rules
### FE-02 — match-rules

#### US-RUL-001 — Pontuação 0, 15, 30, 40, game e set
Como participante ou responsável pelo sistema, quero que pontuação 0, 15, 30, 40, game e set, para cumprir a especificação RUL-001.
- TASK-RUL-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Pontuação 0, 15, 30, 40, game e set; nenhuma regressão nos requisitos relacionados.


#### US-RUL-002 — Formato configurável pelo criador
Como participante ou responsável pelo sistema, quero que formato configurável pelo criador, para cumprir a especificação RUL-002.
- TASK-RUL-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Formato configurável pelo criador; nenhuma regressão nos requisitos relacionados.


#### US-RUL-003 — Sem duração predeterminada
Como participante ou responsável pelo sistema, quero que sem duração predeterminada, para cumprir a especificação RUL-003.
- TASK-RUL-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem duração predeterminada; nenhuma regressão nos requisitos relacionados.


#### US-RUL-004 — Saque manual com direção e potência
Como participante ou responsável pelo sistema, quero que saque manual com direção e potência, para cumprir a especificação RUL-004.
- TASK-RUL-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Saque manual com direção e potência; nenhuma regressão nos requisitos relacionados.


#### US-RUL-005 — Alternância de saque a cada game
Como participante ou responsável pelo sistema, quero que alternância de saque a cada game, para cumprir a especificação RUL-005.
- TASK-RUL-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Alternância de saque a cada game; nenhuma regressão nos requisitos relacionados.


#### US-RUL-006 — Duas tentativas de saque
Como participante ou responsável pelo sistema, quero que duas tentativas de saque, para cumprir a especificação RUL-006.
- TASK-RUL-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Duas tentativas de saque; nenhuma regressão nos requisitos relacionados.


#### US-RUL-007 — Bola fora perde ponto conforme regras tradicionais
Como participante ou responsável pelo sistema, quero que bola fora perde ponto conforme regras tradicionais, para cumprir a especificação RUL-007.
- TASK-RUL-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-007-03: revisar integração e registrar evidência de aceite.
- Aceite: Bola fora perde ponto conforme regras tradicionais; nenhuma regressão nos requisitos relacionados.


#### US-RUL-008 — Apenas um quique antes da devolução
Como participante ou responsável pelo sistema, quero que apenas um quique antes da devolução, para cumprir a especificação RUL-008.
- TASK-RUL-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Apenas um quique antes da devolução; nenhuma regressão nos requisitos relacionados.


#### US-RUL-009 — Aceleração a cada rebatida até limite
Como participante ou responsável pelo sistema, quero que aceleração a cada rebatida até limite, para cumprir a especificação RUL-009.
- TASK-RUL-009-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-009-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-009-03: revisar integração e registrar evidência de aceite.
- Aceite: Aceleração a cada rebatida até limite; nenhuma regressão nos requisitos relacionados.


#### US-RUL-010 — Reinício da aceleração a cada ponto
Como participante ou responsável pelo sistema, quero que reinício da aceleração a cada ponto, para cumprir a especificação RUL-010.
- TASK-RUL-010-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-010-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-010-03: revisar integração e registrar evidência de aceite.
- Aceite: Reinício da aceleração a cada ponto; nenhuma regressão nos requisitos relacionados.


#### US-RUL-011 — Poderes podem ignorar regras específicas
Como participante ou responsável pelo sistema, quero que poderes podem ignorar regras específicas, para cumprir a especificação RUL-011.
- TASK-RUL-011-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-011-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-011-03: revisar integração e registrar evidência de aceite.
- Aceite: Poderes podem ignorar regras específicas; nenhuma regressão nos requisitos relacionados.


#### US-RUL-012 — Derrota após prazo de desconexão
Como participante ou responsável pelo sistema, quero que derrota após prazo de desconexão, para cumprir a especificação RUL-012.
- TASK-RUL-012-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-012-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-012-03: revisar integração e registrar evidência de aceite.
- Aceite: Derrota após prazo de desconexão; nenhuma regressão nos requisitos relacionados.


#### US-RUL-013 — Resultado e revanche imediata
Como participante ou responsável pelo sistema, quero que resultado e revanche imediata, para cumprir a especificação RUL-013.
- TASK-RUL-013-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-013-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-013-03: revisar integração e registrar evidência de aceite.
- Aceite: Resultado e revanche imediata; nenhuma regressão nos requisitos relacionados.


#### US-RUL-014 — Set único, melhor de 3 ou 5
Como participante ou responsável pelo sistema, quero que set único, melhor de 3 ou 5, para cumprir a especificação RUL-014.
- TASK-RUL-014-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-014-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-014-03: revisar integração e registrar evidência de aceite.
- Aceite: Set único, melhor de 3 ou 5; nenhuma regressão nos requisitos relacionados.


#### US-RUL-015 — 1, 3 ou 6 games por set
Como participante ou responsável pelo sistema, quero que 1, 3 ou 6 games por set, para cumprir a especificação RUL-015.
- TASK-RUL-015-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-015-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-015-03: revisar integração e registrar evidência de aceite.
- Aceite: 1, 3 ou 6 games por set; nenhuma regressão nos requisitos relacionados.


#### US-RUL-016 — Deuce exige dois pontos de diferença
Como participante ou responsável pelo sistema, quero que deuce exige dois pontos de diferença, para cumprir a especificação RUL-016.
- TASK-RUL-016-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-016-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-016-03: revisar integração e registrar evidência de aceite.
- Aceite: Deuce exige dois pontos de diferença; nenhuma regressão nos requisitos relacionados.


#### US-RUL-017 — Sem tie-break; dois games de diferença
Como participante ou responsável pelo sistema, quero que sem tie-break; dois games de diferença, para cumprir a especificação RUL-017.
- TASK-RUL-017-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-017-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-017-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem tie-break; dois games de diferença; nenhuma regressão nos requisitos relacionados.


#### US-RUL-018 — Set de um game termina no primeiro game vencido
Como participante ou responsável pelo sistema, quero que set de um game termina no primeiro game vencido, para cumprir a especificação RUL-018.
- TASK-RUL-018-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-018-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-018-03: revisar integração e registrar evidência de aceite.
- Aceite: Set de um game termina no primeiro game vencido; nenhuma regressão nos requisitos relacionados.


#### US-RUL-019 — Criador realiza primeiro saque
Como participante ou responsável pelo sistema, quero que criador realiza primeiro saque, para cumprir a especificação RUL-019.
- TASK-RUL-019-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-019-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-019-03: revisar integração e registrar evidência de aceite.
- Aceite: Criador realiza primeiro saque; nenhuma regressão nos requisitos relacionados.


#### US-RUL-020 — Troca de lados tradicional
Como participante ou responsável pelo sistema, quero que troca de lados tradicional, para cumprir a especificação RUL-020.
- TASK-RUL-020-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-020-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-020-03: revisar integração e registrar evidência de aceite.
- Aceite: Troca de lados tradicional; nenhuma regressão nos requisitos relacionados.


#### US-RUL-021 — Intervalos de 2 segundos entre pontos, 5 entre games e 10 entre sets
Como participante ou responsável pelo sistema, quero que intervalos de 2 segundos entre pontos, 5 entre games e 10 entre sets, para cumprir a especificação RUL-021.
- TASK-RUL-021-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/match-rules.md`.
- TASK-RUL-021-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RUL-021-03: revisar integração e registrar evidência de aceite.
- Aceite: Intervalos de 2 segundos entre pontos, 5 entre games e 10 entre sets; nenhuma regressão nos requisitos relacionados.


## EP-03 — movement-and-controls
### FE-03 — movement-and-controls

#### US-MOV-001 — WASD com diagonais
Como participante ou responsável pelo sistema, quero que wASD com diagonais, para cumprir a especificação MOV-001.
- TASK-MOV-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-001-03: revisar integração e registrar evidência de aceite.
- TASK-MOV-001-04 (fase 3, provisoria): ao usar `S`, preservar o angulo atual do personagem e animar o recuo com passo e inclinacao do tronco para tras; cobrir recuo a partir da postura e apos corrida para frente com testes unitarios e E2E.
- Aceite: WASD com diagonais; nenhuma regressão nos requisitos relacionados.


#### US-MOV-002 — Movimento dentro e fora das linhas limitado ao próprio lado
Como participante ou responsável pelo sistema, quero que movimento dentro e fora das linhas limitado ao próprio lado, para cumprir a especificação MOV-002.
- TASK-MOV-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Movimento dentro e fora das linhas limitado ao próprio lado; nenhuma regressão nos requisitos relacionados.


#### US-MOV-003 — Câmera fixa elevada atrás do jogador
Como participante ou responsável pelo sistema, quero que câmera fixa elevada atrás do jogador, para cumprir a especificação MOV-003.
- TASK-MOV-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-003-04 (fase 3, provisoria): enquadrar as duas metades da quadra com camera elevada atras do jogador, acompanhar deslocamentos laterais suavemente e verificar os quatro cantos visiveis em teste E2E; consultar `docs/03-art-direction/gameplay-camera-and-motion-reference.md`.
- TASK-MOV-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Câmera fixa elevada atrás do jogador; nenhuma regressão nos requisitos relacionados.


#### US-MOV-004 — Início e parada imediatos
Como participante ou responsável pelo sistema, quero que início e parada imediatos, para cumprir a especificação MOV-004.
- TASK-MOV-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Início e parada imediatos; nenhuma regressão nos requisitos relacionados.


#### US-MOV-005 — Shift corre consumindo stamina
Como participante ou responsável pelo sistema, quero que shift corre consumindo stamina, para cumprir a especificação MOV-005.
- TASK-MOV-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Shift corre consumindo stamina; nenhuma regressão nos requisitos relacionados.


#### US-MOV-006 — Clique esquerdo padrão personalizável
Como participante ou responsável pelo sistema, quero que clique esquerdo padrão personalizável, para cumprir a especificação MOV-006.
- TASK-MOV-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Clique esquerdo padrão personalizável; nenhuma regressão nos requisitos relacionados.


#### US-MOV-007 — Mira assistida pelo mouse
Como participante ou responsável pelo sistema, quero que mira assistida pelo mouse, para cumprir a especificação MOV-007.
- TASK-MOV-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-007-03: revisar integração e registrar evidência de aceite.
- Aceite: Mira assistida pelo mouse; nenhuma regressão nos requisitos relacionados.


#### US-MOV-008 — Mira privada
Como participante ou responsável pelo sistema, quero que mira privada, para cumprir a especificação MOV-008.
- TASK-MOV-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Mira privada; nenhuma regressão nos requisitos relacionados.


#### US-MOV-009 — Movimento normal durante carregamento
Como participante ou responsável pelo sistema, quero que movimento normal durante carregamento, para cumprir a especificação MOV-009.
- TASK-MOV-009-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-009-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-009-03: revisar integração e registrar evidência de aceite.
- Aceite: Movimento normal durante carregamento; nenhuma regressão nos requisitos relacionados.


#### US-MOV-010 — Alcance realista da raquete
Como participante ou responsável pelo sistema, quero que alcance realista da raquete, para cumprir a especificação MOV-010.
- TASK-MOV-010-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-010-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-010-03: revisar integração e registrar evidência de aceite.
- Aceite: Alcance realista da raquete; nenhuma regressão nos requisitos relacionados.
- Estado em 2026-12-07: alcance lateral/vertical e contato sincronizado foram implementados e cobertos por testes; validar manualmente os limites e a naturalidade visual junto com `ART-007` na fase 8.


#### US-MOV-011 — Voleio permitido exceto devolução do saque
Como participante ou responsável pelo sistema, quero que voleio permitido exceto devolução do saque, para cumprir a especificação MOV-011.
- TASK-MOV-011-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-011-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-011-03: revisar integração e registrar evidência de aceite.
- Aceite: Voleio permitido exceto devolução do saque; nenhuma regressão nos requisitos relacionados.


#### US-MOV-012 — Salto e mergulho disponíveis
Como participante ou responsável pelo sistema, quero que salto e mergulho disponíveis, para cumprir a especificação MOV-012.
- TASK-MOV-012-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-012-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-012-03: revisar integração e registrar evidência de aceite.
- Aceite: Salto e mergulho disponíveis; nenhuma regressão nos requisitos relacionados.
- Estado em 2026-12-07: controles e comportamento mecânico validados pelo usuário; defaults continuam provisórios. Após pedido do usuário, a postura de espera foi girada para exibir melhor braço/raquete e o mergulho agora inclui golpe automático baixo. O refinamento esportivo final continua rastreado em `US-ART-007`.


#### US-MOV-013 — Animação de golpe não cancelável
Como participante ou responsável pelo sistema, quero que animação de golpe não cancelável, para cumprir a especificação MOV-013.
- TASK-MOV-013-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-013-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-013-03: revisar integração e registrar evidência de aceite.
- Aceite: Animação de golpe não cancelável; nenhuma regressão nos requisitos relacionados.
- Estado em 2026-12-07: o golpe não é cancelado por nova entrada e tem preparação, contato e continuação funcionais. O usuário validou a mecânica, mas pediu refinamento visual de pernas, corpo e raquete, rastreado em `US-ART-007` para a fase 8.


#### US-MOV-014 — Espaço salta consumindo stamina
Como participante ou responsável pelo sistema, quero que espaço salta consumindo stamina, para cumprir a especificação MOV-014.
- TASK-MOV-014-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-014-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-014-03: revisar integração e registrar evidência de aceite.
- Aceite: Espaço salta consumindo stamina; nenhuma regressão nos requisitos relacionados.
- Estado em 2026-12-07: impulso vertical Rapier e custo de stamina implementados e validados mecanicamente pelo usuário; ajuste visual e de naturalidade fica em `US-ART-007`. O custo permanece provisório.


#### US-MOV-015 — F mergulha consumindo stamina
Como participante ou responsável pelo sistema, quero que f mergulha consumindo stamina, para cumprir a especificação MOV-015.
- TASK-MOV-015-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-015-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-015-03: revisar integração e registrar evidência de aceite.
- Aceite: F mergulha consumindo stamina; nenhuma regressão nos requisitos relacionados.
- Estado em 2026-12-07: mergulho direcional e custo de stamina validados mecanicamente pelo usuário. Nesta iteração, `F` também dispara uma tentativa automática de golpe rasteiro que só registra contato físico até 0,66 m e dentro do alcance provisório. Naturalidade, altura, alcance e força da devolução seguem pendentes de playtest; refinamento final rastreado em `US-ART-007`.


#### US-MOV-016 — Levantar antes de voltar a mover após mergulho
Como participante ou responsável pelo sistema, quero que levantar antes de voltar a mover após mergulho, para cumprir a especificação MOV-016.
- TASK-MOV-016-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-016-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-016-03: revisar integração e registrar evidência de aceite.
- Aceite: Levantar antes de voltar a mover após mergulho; nenhuma regressão nos requisitos relacionados.
- Estado em 2026-12-07: bloqueio de movimento durante a recuperação validado mecanicamente pelo usuário; a duração permanece provisória e o ciclo visual de levantar fica em `US-ART-007`.


#### US-MOV-017 — Atalhos 1, 2, 3; 4 reservada
Como participante ou responsável pelo sistema, quero que atalhos 1, 2, 3; 4 reservada, para cumprir a especificação MOV-017.
- TASK-MOV-017-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-017-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-017-03: revisar integração e registrar evidência de aceite.
- Aceite: Atalhos 1, 2, 3; 4 reservada; nenhuma regressão nos requisitos relacionados.


#### US-MOV-018 — Somente golpes e poderes remapeáveis
Como participante ou responsável pelo sistema, quero que somente golpes e poderes remapeáveis, para cumprir a especificação MOV-018.
- TASK-MOV-018-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/movement-and-controls.md`.
- TASK-MOV-018-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-MOV-018-03: revisar integração e registrar evidência de aceite.
- Aceite: Somente golpes e poderes remapeáveis; nenhuma regressão nos requisitos relacionados.


## EP-04 — shot-system
### FE-04 — shot-system

#### US-SHT-001 — Apenas golpe reto e smash inicialmente
Como participante ou responsável pelo sistema, quero que apenas golpe reto e smash inicialmente, para cumprir a especificação SHT-001.
- TASK-SHT-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/shot-system.md`.
- TASK-SHT-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SHT-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Apenas golpe reto e smash inicialmente; nenhuma regressão nos requisitos relacionados.


#### US-SHT-002 — Botão específico por golpe
Como participante ou responsável pelo sistema, quero que botão específico por golpe, para cumprir a especificação SHT-002.
- TASK-SHT-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/shot-system.md`.
- TASK-SHT-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SHT-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Botão específico por golpe; nenhuma regressão nos requisitos relacionados.


#### US-SHT-003 — Segurar clique esquerdo carrega e soltar inicia golpe
Como participante ou responsável pelo sistema, quero que segurar clique esquerdo carrega e soltar inicia golpe, para cumprir a especificação SHT-003.
- TASK-SHT-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/shot-system.md`.
- TASK-SHT-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SHT-003-04 (fase 3, provisoria): exibir acima do personagem um anel de carga durante o clique esquerdo/direito; preencher ate 100% no tempo configurado, comunicar a forca e validar aria-valuenow e ocultacao ao soltar em teste E2E.
- TASK-SHT-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Segurar clique esquerdo carrega e soltar inicia golpe; nenhuma regressão nos requisitos relacionados.


#### US-SHT-004 — Janela de timing fixa
Como participante ou responsável pelo sistema, quero que janela de timing fixa, para cumprir a especificação SHT-004.
- TASK-SHT-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/shot-system.md`.
- TASK-SHT-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SHT-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Janela de timing fixa; nenhuma regressão nos requisitos relacionados.


#### US-SHT-005 — Feedback somente após golpe: Perfect, Good, Miss
Como participante ou responsável pelo sistema, quero que feedback somente após golpe: Perfect, Good, Miss, para cumprir a especificação SHT-005.
- TASK-SHT-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/shot-system.md`.
- TASK-SHT-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SHT-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Feedback somente após golpe: Perfect, Good, Miss; nenhuma regressão nos requisitos relacionados.


#### US-SHT-006 — Timing ruim reduz potência e precisão
Como participante ou responsável pelo sistema, quero que timing ruim reduz potência e precisão, para cumprir a especificação SHT-006.
- TASK-SHT-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/shot-system.md`.
- TASK-SHT-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SHT-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Timing ruim reduz potência e precisão; nenhuma regressão nos requisitos relacionados.


#### US-SHT-007 — Potência máxima depende de stamina
Como participante ou responsável pelo sistema, quero que potência máxima depende de stamina, para cumprir a especificação SHT-007.
- TASK-SHT-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/shot-system.md`.
- TASK-SHT-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SHT-007-03: revisar integração e registrar evidência de aceite.
- Aceite: Potência máxima depende de stamina; nenhuma regressão nos requisitos relacionados.


#### US-SHT-008 — Mira assistida mantém bola dentro em golpe bem executado
Como participante ou responsável pelo sistema, quero que mira assistida mantém bola dentro em golpe bem executado, para cumprir a especificação SHT-008.
- TASK-SHT-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/shot-system.md`.
- TASK-SHT-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SHT-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Mira assistida mantém bola dentro em golpe bem executado; nenhuma regressão nos requisitos relacionados.


#### US-SHT-009 — Smash com clique direito pressionado no timing correto
Como participante ou responsável pelo sistema, quero que smash com clique direito pressionado no timing correto, para cumprir a especificação SHT-009.
- TASK-SHT-009-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/shot-system.md`.
- TASK-SHT-009-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SHT-009-03: revisar integração e registrar evidência de aceite.
- TASK-SHT-009-05 (fase 3, provisoria): carregar o smash enquanto o botao direito estiver pressionado e iniciar o golpe ao solta-lo; elevar raquete e corpo, aplicar potencia progressiva e testar continuidade, contato e teto de velocidade.
- TASK-SHT-009-04 (fase 3, provisoria): preparar o smash com raquete elevada e varredura lateral; aumentar a potencia por multiplicador configuravel sem ultrapassar o teto aprovado; manter o ponto de contato e o sensor sincronizados; quando a mira curta nao produzir trajetoria legal na potencia do smash, tentar um alvo mais profundo que cruze a rede e permaneça na quadra; cobrir pose, acerto e limite de velocidade com testes.
- Aceite: Smash com clique direito pressionado no timing correto; nenhuma regressão nos requisitos relacionados.


#### US-SHT-010 — Contato físico e validação de timing
Como participante ou responsável pelo sistema, quero que contato físico e validação de timing, para cumprir a especificação SHT-010.
- TASK-SHT-010-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/shot-system.md`.
- TASK-SHT-010-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SHT-010-03: revisar integração e registrar evidência de aceite.
- Aceite: Contato físico e validação de timing; nenhuma regressão nos requisitos relacionados.


## EP-05 — ball-physics
### FE-05 — ball-physics

#### US-PHY-001 — Aceleração por rebatida definida em testes
Como participante ou responsável pelo sistema, quero que aceleração por rebatida definida em testes, para cumprir a especificação PHY-001.
- TASK-PHY-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/ball-physics.md`.
- TASK-PHY-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PHY-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Aceleração por rebatida definida em testes; nenhuma regressão nos requisitos relacionados.


#### US-PHY-002 — Limite absoluto de 200% da velocidade inicial inclusive poderes
Como participante ou responsável pelo sistema, quero que limite absoluto de 200% da velocidade inicial inclusive poderes, para cumprir a especificação PHY-002.
- TASK-PHY-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/ball-physics.md`.
- TASK-PHY-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PHY-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Limite absoluto de 200% da velocidade inicial inclusive poderes; nenhuma regressão nos requisitos relacionados.


#### US-PHY-003 — Time Slow restaura velocidade anterior
Como participante ou responsável pelo sistema, quero que time Slow restaura velocidade anterior, para cumprir a especificação PHY-003.
- TASK-PHY-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/ball-physics.md`.
- TASK-PHY-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PHY-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Time Slow restaura velocidade anterior; nenhuma regressão nos requisitos relacionados.


#### US-PHY-004 — Quique com comportamento físico padronizado
Como participante ou responsável pelo sistema, quero que quique com comportamento físico padronizado, para cumprir a especificação PHY-004.
- TASK-PHY-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/ball-physics.md`.
- TASK-PHY-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PHY-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Quique com comportamento físico padronizado; nenhuma regressão nos requisitos relacionados.


#### US-PHY-005 — Rapier integralmente responsável pela física
Como participante ou responsável pelo sistema, quero que rapier integralmente responsável pela física, para cumprir a especificação PHY-005.
- TASK-PHY-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/ball-physics.md`.
- TASK-PHY-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-PHY-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Rapier integralmente responsável pela física; nenhuma regressão nos requisitos relacionados.


## EP-06 — resource-system
### FE-06 — resource-system

#### US-RES-001 — Stamina consumida por corrida e golpes potentes
Como participante ou responsável pelo sistema, quero que stamina consumida por corrida e golpes potentes, para cumprir a especificação RES-001.
- TASK-RES-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/resource-system.md`.
- TASK-RES-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RES-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Stamina consumida por corrida e golpes potentes; nenhuma regressão nos requisitos relacionados.


#### US-RES-002 — Regeneração passiva constante de stamina
Como participante ou responsável pelo sistema, quero que regeneração passiva constante de stamina, para cumprir a especificação RES-002.
- TASK-RES-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/resource-system.md`.
- TASK-RES-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RES-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Regeneração passiva constante de stamina; nenhuma regressão nos requisitos relacionados.


#### US-RES-003 — Stamina zero permite golpe normal mas impede corrida, salto e mergulho
Como participante ou responsável pelo sistema, quero que stamina zero permite golpe normal mas impede corrida, salto e mergulho, para cumprir a especificação RES-003.
- TASK-RES-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/resource-system.md`.
- TASK-RES-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-RES-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Stamina zero permite golpe normal mas impede corrida, salto e mergulho; nenhuma regressão nos requisitos relacionados.


#### US-RES-004 — Recurso único compartilhado de Stamina
Como participante, quero que movimentos, golpes e poderes usem a mesma Stamina, para entender e administrar um único recurso.
- Status: especificação atualizada pela DEC-RES-002; testes locais, E2E, CI #54/#55 e publicação HostGator `20261219152839` passaram.
- Aceite: uma única barra representa o recurso; o servidor cobra poderes em percentuais da stamina máxima; nenhum saldo separado de energia existe.


#### US-RES-005 — Stamina inicial cheia e infinita no treino
Como participante, quero iniciar com a Stamina máxima e poder ativar Stamina infinita no treino para todos os custos, sem remover cooldowns.
- Status: especificação atualizada pela DEC-RES-002; testes locais, E2E, CI #54/#55 e publicação HostGator `20261219152839` passaram.
- Aceite: partidas iniciam com Stamina máxima; treino tem uma única opção de Stamina infinita que cobre corrida, movimentos, golpes e poderes.


#### US-RES-006 — Custos percentuais dos poderes em Stamina
Como participante, quero pagar os poderes com percentuais definidos da Stamina máxima para usar um recurso comum.
- Status: custos 80/25/25/50/50% implementados em configuração compartilhada; servidor, treino e HUD usam a mesma regra. E2E, CI #54/#55 e publicação HostGator `20261219152839` passaram.
- Aceite: cada poder debita o percentual documentado; saldo insuficiente não ativa nem inicia cooldown; valores de cooldown permanecem iguais.


#### US-RES-007 — Stamina e cooldowns preservados entre pontos e reconexão
Como participante, quero que a reconexão restaure os recursos e cooldowns autoritativos para retomar o ponto com estado coerente.
- Status: teste E2E de recuperação para Stamina compartilhada, CI #54/#55 e publicação HostGator `20261219152839` passaram.
- Aceite: somente a Stamina e cooldowns próprios são restaurados; nenhum recurso privado é enviado ao adversário.


#### US-RES-008 — Saques e rebatidas não concedem Stamina
Como participante, quero que saques e rebatidas não aumentem a Stamina para que o recurso reflita somente regeneração e custos definidos.
- Status: regra aprovada pela DEC-RES-002 e implementada no servidor e treino; E2E, CI #54/#55 e publicação HostGator `20261219152839` passaram.
- Aceite: nenhum saque ou rebatida concede Stamina, durante Time Slow ou fora dele.


## EP-07 — abilities
### FE-07 — abilities

#### US-ABL-001 — Catálogo inicial Curve Shot, Time Slow, Recovery, Flash Dash e Poison Shot
Como participante ou responsável pelo sistema, quero que catálogo inicial Curve Shot, Time Slow, Recovery, Flash Dash e Poison Shot, para cumprir a especificação ABL-001.
- TASK-ABL-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Catálogo inicial Curve Shot, Time Slow, Recovery, Flash Dash e Poison Shot; nenhuma regressão nos requisitos relacionados.


#### US-ABL-002 — Cinco habilidades equipadas simultaneamente (atualizado por DEC-ABL-017)
Como participante, quero que os cinco poderes estejam equipados em toda partida online, para poder usar o catálogo completo.
- TASK-ABL-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-002-03: revisar integração e registrar evidência de aceite.
- Aceite: todos os cinco poderes estão equipados; as teclas 1–5 podem ser reordenadas; nenhuma partida pode desligar poderes; custos, cooldowns, efeitos e validação autoritativa permanecem iguais.


#### US-ABL-003 — Sem restrição por categoria
Como participante ou responsável pelo sistema, quero que sem restrição por categoria, para cumprir a especificação ABL-003.
- TASK-ABL-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem restrição por categoria; nenhuma regressão nos requisitos relacionados.


#### US-ABL-004 — Escolha antes da partida sem alterações durante
Como participante ou responsável pelo sistema, quero que escolha antes da partida sem alterações durante, para cumprir a especificação ABL-004.
- TASK-ABL-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Escolha antes da partida sem alterações durante; nenhuma regressão nos requisitos relacionados.


#### US-ABL-005 — Poderes adversários visíveis durante seleção no lobby, não durante partida salvo notificações de ativação
Como participante ou responsável pelo sistema, quero que poderes adversários visíveis durante seleção no lobby, não durante partida salvo notificações de ativação, para cumprir a especificação ABL-005.
- TASK-ABL-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Poderes adversários visíveis durante seleção no lobby, não durante partida salvo notificações de ativação; nenhuma regressão nos requisitos relacionados.


#### US-ABL-006 — Recarga individual de 10 segundos e de 20 segundos para Time Slow
Como jogador, quero ver o tempo restante de cada poder no próprio ícone.
- TASK-ABL-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Recarga individual de 10 segundos e de 20 segundos para Time Slow; nenhuma regressão nos requisitos relacionados.


#### US-ABL-007 — Cooldown inicia na ativação
Como participante ou responsável pelo sistema, quero que cooldown inicia na ativação, para cumprir a especificação ABL-007.
- TASK-ABL-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-007-03: revisar integração e registrar evidência de aceite.
- Aceite: Cooldown inicia na ativação; nenhuma regressão nos requisitos relacionados.


#### US-ABL-008 — Cooldown continua entre pontos e pausa entre games e sets
Como participante ou responsável pelo sistema, quero que cooldown continua entre pontos e pausa entre games e sets, para cumprir a especificação ABL-008.
- TASK-ABL-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Cooldown continua entre pontos e pausa entre games e sets; nenhuma regressão nos requisitos relacionados.


#### US-ABL-009 — Erro após ativação ofensiva mantém custo de Stamina e cooldown
Como participante, quero que erro após ativação ofensiva mantenha o custo de Stamina e cooldown, conforme a regra atual.
- TASK-ABL-009-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-009-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-009-03: revisar integração e registrar evidência de aceite.
- Aceite: Erro após ativação ofensiva mantém o custo de Stamina e cooldown; nenhuma regressão nos requisitos relacionados.


#### US-ABL-010 — Combinação livre na mesma bola
Como participante ou responsável pelo sistema, quero que combinação livre na mesma bola, para cumprir a especificação ABL-010.
- TASK-ABL-010-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-010-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-010-03: revisar integração e registrar evidência de aceite.
- Aceite: Combinação livre na mesma bola; nenhuma regressão nos requisitos relacionados.


#### US-ABL-011 — Sobreposição livre de poderes
Como participante ou responsável pelo sistema, quero que sobreposição livre de poderes, para cumprir a especificação ABL-011.
- TASK-ABL-011-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-011-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-011-03: revisar integração e registrar evidência de aceite.
- Aceite: Sobreposição livre de poderes; nenhuma regressão nos requisitos relacionados.


#### US-ABL-012 — Sem intervalo global
Como participante ou responsável pelo sistema, quero que sem intervalo global, para cumprir a especificação ABL-012.
- TASK-ABL-012-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-012-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-012-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem intervalo global; nenhuma regressão nos requisitos relacionados.


#### US-ABL-013 — Poderes aplicáveis permitidos no saque
Como participante ou responsável pelo sistema, quero que poderes aplicáveis permitidos no saque, para cumprir a especificação ABL-013.
- TASK-ABL-013-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-013-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-013-03: revisar integração e registrar evidência de aceite.
- Aceite: Poderes aplicáveis permitidos no saque; nenhuma regressão nos requisitos relacionados.


#### US-ABL-014 — Feedback visual, sonoro e indicador na interface
Como participante ou responsável pelo sistema, quero que feedback visual, sonoro e indicador na interface, para cumprir a especificação ABL-014.
- TASK-ABL-014-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-014-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-014-03: revisar integração e registrar evidência de aceite.
- Aceite: Feedback visual, sonoro e indicador na interface; nenhuma regressão nos requisitos relacionados.


#### US-ABL-015 — Todos efeitos encerrados ao fim do ponto
Como participante ou responsável pelo sistema, quero que todos efeitos encerrados ao fim do ponto, para cumprir a especificação ABL-015.
- TASK-ABL-015-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-015-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-015-03: revisar integração e registrar evidência de aceite.
- Aceite: Todos efeitos encerrados ao fim do ponto; nenhuma regressão nos requisitos relacionados.


#### US-ABL-016 — Criador pode desativar poderes (supersedido por DEC-ABL-017)
Como participante ou responsável pelo sistema, quero poderes sempre ativos em toda partida, para manter o catálogo multiplayer completo.
- TASK-ABL-016-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/abilities.md`.
- TASK-ABL-016-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ABL-016-03: revisar integração e registrar evidência de aceite.
- Status: comportamento anterior removido conforme DEC-ABL-017.
- Aceite vigente: o criador não consegue desligar poderes; todos os cinco estão equipados.


## EP-08 — time-slow
### FE-08 — time-slow

#### US-TSL-001 — Desaceleração de 80% da bola, ambiente e adversário
Como participante ou responsável pelo sistema, quero que desaceleração de 80% da bola, ambiente e adversário, para cumprir a especificação TSL-001.
- TASK-TSL-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/time-slow.md`.
- TASK-TSL-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TSL-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Desaceleração de 80% da bola, ambiente e adversário; nenhuma regressão nos requisitos relacionados.


#### US-TSL-002 — Usuário mantém movimento normal
Como participante ou responsável pelo sistema, quero que usuário mantém movimento normal, para cumprir a especificação TSL-002.
- TASK-TSL-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/time-slow.md`.
- TASK-TSL-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TSL-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Usuário mantém movimento normal; nenhuma regressão nos requisitos relacionados.


#### US-TSL-003 — Duração até rebatida do usuário ou máximo de 5 segundos reais
Como participante ou responsável pelo sistema, quero que duração até rebatida do usuário ou máximo de 5 segundos reais, para cumprir a especificação TSL-003.
- TASK-TSL-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/time-slow.md`.
- TASK-TSL-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TSL-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Duração até rebatida do usuário ou máximo de 5 segundos reais; nenhuma regressão nos requisitos relacionados.


#### US-TSL-004 — Encerra imediatamente na rebatida do usuário
Como participante ou responsável pelo sistema, quero que encerra imediatamente na rebatida do usuário, para cumprir a especificação TSL-004.
- TASK-TSL-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/time-slow.md`.
- TASK-TSL-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TSL-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Encerra imediatamente na rebatida do usuário; nenhuma regressão nos requisitos relacionados.


#### US-TSL-005 — Segundo Time Slow bloqueado enquanto ativo
Como participante ou responsável pelo sistema, quero que segundo Time Slow bloqueado enquanto ativo, para cumprir a especificação TSL-005.
- TASK-TSL-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/time-slow.md`.
- TASK-TSL-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TSL-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Segundo Time Slow bloqueado enquanto ativo; nenhuma regressão nos requisitos relacionados.


#### US-TSL-006 — Recursos de ambos desacelerados
Como participante ou responsável pelo sistema, quero que recursos de ambos desacelerados, para cumprir a especificação TSL-006.
- TASK-TSL-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/time-slow.md`.
- TASK-TSL-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TSL-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Recursos de ambos desacelerados; nenhuma regressão nos requisitos relacionados.


#### US-TSL-007 — Sem aceleração acumulada durante efeito
Como participante ou responsável pelo sistema, quero que sem aceleração acumulada durante efeito, para cumprir a especificação TSL-007.
- TASK-TSL-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/time-slow.md`.
- TASK-TSL-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TSL-007-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem aceleração acumulada durante efeito; nenhuma regressão nos requisitos relacionados.


#### US-TSL-008 — Restaura velocidade anterior ao efeito
Como participante ou responsável pelo sistema, quero que restaura velocidade anterior ao efeito, para cumprir a especificação TSL-008.
- TASK-TSL-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/time-slow.md`.
- TASK-TSL-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TSL-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Restaura velocidade anterior ao efeito; nenhuma regressão nos requisitos relacionados.


#### US-TSL-009 — Escala de cinza em toda tela inclusive interface
Como participante ou responsável pelo sistema, quero que escala de cinza em toda tela inclusive interface, para cumprir a especificação TSL-009.
- TASK-TSL-009-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/time-slow.md`.
- TASK-TSL-009-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TSL-009-03: revisar integração e registrar evidência de aceite.
- Aceite: Escala de cinza em toda tela inclusive interface; nenhuma regressão nos requisitos relacionados.


#### US-TSL-010 — Distorção e som de relógio
Como participante ou responsável pelo sistema, quero que distorção e som de relógio, para cumprir a especificação TSL-010.
- TASK-TSL-010-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/time-slow.md`.
- TASK-TSL-010-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TSL-010-03: revisar integração e registrar evidência de aceite.
- Aceite: Distorção e som de relógio; nenhuma regressão nos requisitos relacionados.


#### US-TSL-011 — Transição suave e rápida
Como participante ou responsável pelo sistema, quero que transição suave e rápida, para cumprir a especificação TSL-011.
- TASK-TSL-011-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/time-slow.md`.
- TASK-TSL-011-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TSL-011-03: revisar integração e registrar evidência de aceite.
- Aceite: Transição suave e rápida; nenhuma regressão nos requisitos relacionados.


#### US-TSL-012 — Nomes acima dos personagens
Como participante ou responsável pelo sistema, quero que nomes acima dos personagens, para cumprir a especificação TSL-012.
- TASK-TSL-012-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/time-slow.md`.
- TASK-TSL-012-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TSL-012-03: revisar integração e registrar evidência de aceite.
- Aceite: Nomes acima dos personagens; nenhuma regressão nos requisitos relacionados.


#### US-TSL-013 — Áudio desacelerado e abafado
Como participante ou responsável pelo sistema, quero que áudio desacelerado e abafado, para cumprir a especificação TSL-013.
- TASK-TSL-013-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/time-slow.md`.
- TASK-TSL-013-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TSL-013-03: revisar integração e registrar evidência de aceite.
- Aceite: Áudio desacelerado e abafado; nenhuma regressão nos requisitos relacionados.


## EP-09 — characters
### FE-09 — characters

#### US-CHR-001 — Mascotes estilizados
Como participante ou responsável pelo sistema, quero que mascotes estilizados, para cumprir a especificação CHR-001.
- TASK-CHR-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-001-03: revisar integração e registrar evidência de aceite.
- TASK-CHR-001-04 (fase 3, provisoria): modelar um mascote bean arredondado e verticalmente alongado, com moldura suave no painel facial e olhos simples, preservando as cores aprovadas; cobrir geometria, visibilidade e componentes criticos com testes.
- Aceite: Mascotes estilizados; nenhuma regressão nos requisitos relacionados.


#### US-CHR-002 — Um modelo base com duas variações
Como participante ou responsável pelo sistema, quero que um modelo base com duas variações, para cumprir a especificação CHR-002.
- TASK-CHR-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Um modelo base com duas variações; nenhuma regressão nos requisitos relacionados.


#### US-CHR-003 — Qualquer tipo futuro respeitando atributos padronizados
Como participante ou responsável pelo sistema, quero que qualquer tipo futuro respeitando atributos padronizados, para cumprir a especificação CHR-003.
- TASK-CHR-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Qualquer tipo futuro respeitando atributos padronizados; nenhuma regressão nos requisitos relacionados.


#### US-CHR-004 — Diferenças apenas aparência e roupas
Como participante ou responsável pelo sistema, quero que diferenças apenas aparência e roupas, para cumprir a especificação CHR-004.
- TASK-CHR-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Diferenças apenas aparência e roupas; nenhuma regressão nos requisitos relacionados.


#### US-CHR-005 — Mesmo personagem permitido com diferenciação automática
Como participante ou responsável pelo sistema, quero que mesmo personagem permitido com diferenciação automática, para cumprir a especificação CHR-005.
- TASK-CHR-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Mesmo personagem permitido com diferenciação automática; nenhuma regressão nos requisitos relacionados.


#### US-CHR-006 — Personalização apenas seleção de personagem
Como participante ou responsável pelo sistema, quero que personalização apenas seleção de personagem, para cumprir a especificação CHR-006.
- TASK-CHR-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Personalização apenas seleção de personagem; nenhuma regressão nos requisitos relacionados.


#### US-CHR-007 — Raquetes diferentes exclusivamente cosméticas
Como participante ou responsável pelo sistema, quero que raquetes diferentes exclusivamente cosméticas, para cumprir a especificação CHR-007.
- TASK-CHR-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-007-03: revisar integração e registrar evidência de aceite.
- Aceite: Raquetes diferentes exclusivamente cosméticas; nenhuma regressão nos requisitos relacionados.


#### US-CHR-008 — Cores predefinidas azul e vermelho
Como participante ou responsável pelo sistema, quero que cores predefinidas azul e vermelho, para cumprir a especificação CHR-008.
- TASK-CHR-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Cores predefinidas azul e vermelho; nenhuma regressão nos requisitos relacionados.


#### US-CHR-009 — Sem acessórios inicialmente
Como participante ou responsável pelo sistema, quero que sem acessórios inicialmente, para cumprir a especificação CHR-009.
- TASK-CHR-009-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-009-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-009-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem acessórios inicialmente; nenhuma regressão nos requisitos relacionados.


#### US-CHR-010 — Seleção antes de cada partida
Como participante ou responsável pelo sistema, quero que seleção antes de cada partida, para cumprir a especificação CHR-010.
- TASK-CHR-010-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-010-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-010-03: revisar integração e registrar evidência de aceite.
- Aceite: Seleção antes de cada partida; nenhuma regressão nos requisitos relacionados.


#### US-CHR-011 — Animações compartilhadas
Como participante ou responsável pelo sistema, quero que animações compartilhadas, para cumprir a especificação CHR-011.
- TASK-CHR-011-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-011-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-011-03: revisar integração e registrar evidência de aceite.
- Aceite: Animações compartilhadas; nenhuma regressão nos requisitos relacionados.


#### US-CHR-012 — Sem emotes
Como participante ou responsável pelo sistema, quero que sem emotes, para cumprir a especificação CHR-012.
- TASK-CHR-012-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-012-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-012-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem emotes; nenhuma regressão nos requisitos relacionados.


#### US-CHR-013 — Sem voz, apenas efeitos sonoros
Como participante ou responsável pelo sistema, quero que sem voz, apenas efeitos sonoros, para cumprir a especificação CHR-013.
- TASK-CHR-013-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-013-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-013-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem voz, apenas efeitos sonoros; nenhuma regressão nos requisitos relacionados.


#### US-CHR-014 — Stamina baixa com indicador e expressão de cansaço
Como participante ou responsável pelo sistema, quero que stamina baixa com indicador e expressão de cansaço, para cumprir a especificação CHR-014.
- TASK-CHR-014-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-014-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-014-03: revisar integração e registrar evidência de aceite.
- Aceite: Stamina baixa com indicador e expressão de cansaço; nenhuma regressão nos requisitos relacionados.


#### US-CHR-015 — Cosméticos gratuitos disponíveis desde início
Como participante ou responsável pelo sistema, quero que cosméticos gratuitos disponíveis desde início, para cumprir a especificação CHR-015.
- TASK-CHR-015-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-015-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-015-03: revisar integração e registrar evidência de aceite.
- Aceite: Cosméticos gratuitos disponíveis desde início; nenhuma regressão nos requisitos relacionados.


#### US-CHR-016 — Todos poderes desbloqueados
Como participante ou responsável pelo sistema, quero que todos poderes desbloqueados, para cumprir a especificação CHR-016.
- TASK-CHR-016-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-016-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-016-03: revisar integração e registrar evidência de aceite.
- Aceite: Todos poderes desbloqueados; nenhuma regressão nos requisitos relacionados.


#### US-CHR-017 — Sem nível ou experiência
Como participante ou responsável pelo sistema, quero que sem nível ou experiência, para cumprir a especificação CHR-017.
- TASK-CHR-017-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-017-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-017-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem nível ou experiência; nenhuma regressão nos requisitos relacionados.


#### US-CHR-018 — Preferências locais sem cadastro
Como participante ou responsável pelo sistema, quero que preferências locais sem cadastro, para cumprir a especificação CHR-018.
- TASK-CHR-018-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/characters.md`.
- TASK-CHR-018-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-CHR-018-03: revisar integração e registrar evidência de aceite.
- Aceite: Preferências locais sem cadastro; nenhuma regressão nos requisitos relacionados.


## EP-10 — room-lifecycle
### FE-10 — room-lifecycle

#### US-SES-001 — Nome escolhido ao entrar no jogo
Como participante ou responsável pelo sistema, quero que nome escolhido ao entrar no jogo, para cumprir a especificação SES-001.
- TASK-SES-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Nome escolhido ao entrar no jogo; nenhuma regressão nos requisitos relacionados.


#### US-SES-002 — Entrada exclusivamente por link compartilhável
Como participante ou responsável pelo sistema, quero que entrada exclusivamente por link compartilhável, para cumprir a especificação SES-002.
- TASK-SES-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Entrada exclusivamente por link compartilhável; nenhuma regressão nos requisitos relacionados.


#### US-SES-003 — Uma sala ativa por jogador
Como participante ou responsável pelo sistema, quero que uma sala ativa por jogador, para cumprir a especificação SES-003.
- TASK-SES-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Uma sala ativa por jogador; nenhuma regressão nos requisitos relacionados.


#### US-SES-004 — Sem senha
Como participante ou responsável pelo sistema, quero que sem senha, para cumprir a especificação SES-004.
- TASK-SES-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem senha; nenhuma regressão nos requisitos relacionados.


#### US-SES-005 — Sala vazia ou inativa expira em 5 minutos
Como participante ou responsável pelo sistema, quero que sala vazia ou inativa expira em 5 minutos, para cumprir a especificação SES-005.
- TASK-SES-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Sala vazia ou inativa expira em 5 minutos; nenhuma regressão nos requisitos relacionados.


#### US-SES-006 — Somente criador altera configurações
Como participante ou responsável pelo sistema, quero que somente criador altera configurações, para cumprir a especificação SES-006.
- TASK-SES-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Somente criador altera configurações; nenhuma regressão nos requisitos relacionados.


#### US-SES-007 — Criador inicia após ambos prontos
Como participante ou responsável pelo sistema, quero que criador inicia após ambos prontos, para cumprir a especificação SES-007.
- TASK-SES-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-007-03: revisar integração e registrar evidência de aceite.
- Aceite: Criador inicia após ambos prontos; nenhuma regressão nos requisitos relacionados.


#### US-SES-008 — Saída do criador antes do início encerra sala
Como participante ou responsável pelo sistema, quero que saída do criador antes do início encerra sala, para cumprir a especificação SES-008.
- TASK-SES-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Saída do criador antes do início encerra sala; nenhuma regressão nos requisitos relacionados.


#### US-SES-009 — Sem chat
Como participante ou responsável pelo sistema, quero que sem chat, para cumprir a especificação SES-009.
- TASK-SES-009-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-009-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-009-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem chat; nenhuma regressão nos requisitos relacionados.


#### US-SES-010 — Sem espectadores
Como participante ou responsável pelo sistema, quero que sem espectadores, para cumprir a especificação SES-010.
- TASK-SES-010-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-010-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-010-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem espectadores; nenhuma regressão nos requisitos relacionados.


#### US-SES-011 — Sem histórico
Como participante ou responsável pelo sistema, quero que sem histórico, para cumprir a especificação SES-011.
- TASK-SES-011-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-011-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-011-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem histórico; nenhuma regressão nos requisitos relacionados.


#### US-SES-012 — Ambos reconfirmam prontidão após alteração de configuração
Como participante ou responsável pelo sistema, quero que ambos reconfirmam prontidão após alteração de configuração, para cumprir a especificação SES-012.
- TASK-SES-012-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-012-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-012-03: revisar integração e registrar evidência de aceite.
- Aceite: Ambos reconfirmam prontidão após alteração de configuração; nenhuma regressão nos requisitos relacionados.


#### US-SES-013 — Revanche exige aceitação de ambos
Como participante ou responsável pelo sistema, quero que revanche exige aceitação de ambos, para cumprir a especificação SES-013.
- TASK-SES-013-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-013-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-013-03: revisar integração e registrar evidência de aceite.
- Aceite: Revanche exige aceitação de ambos; nenhuma regressão nos requisitos relacionados.


#### US-SES-014 — Revanche mantém personagens, poderes e configurações
Como participante ou responsável pelo sistema, quero que revanche mantém personagens, poderes e configurações, para cumprir a especificação SES-014.
- TASK-SES-014-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-014-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-014-03: revisar integração e registrar evidência de aceite.
- Aceite: Revanche mantém personagens, poderes e configurações; nenhuma regressão nos requisitos relacionados.


#### US-SES-015 — Criador pode convidar novo adversário após partida
Como participante ou responsável pelo sistema, quero que criador pode convidar novo adversário após partida, para cumprir a especificação SES-015.
- TASK-SES-015-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-015-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-015-03: revisar integração e registrar evidência de aceite.
- Aceite: Criador pode convidar novo adversário após partida; nenhuma regressão nos requisitos relacionados.


#### US-SES-016 — Abandono voluntário confirmado concede vitória ao adversário
Como participante ou responsável pelo sistema, quero que abandono voluntário confirmado concede vitória ao adversário, para cumprir a especificação SES-016.
- TASK-SES-016-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/room-lifecycle.md`.
- TASK-SES-016-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-SES-016-03: revisar integração e registrar evidência de aceite.
- Aceite: Abandono voluntário confirmado concede vitória ao adversário; nenhuma regressão nos requisitos relacionados.


## EP-11 — reconnection
### FE-11 — reconnection

#### US-REC-001 — Pausa completa imediatamente após desconexão
Como participante ou responsável pelo sistema, quero que pausa completa imediatamente após desconexão, para cumprir a especificação REC-001.
- TASK-REC-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/reconnection.md`.
- TASK-REC-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-REC-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Pausa completa imediatamente após desconexão; nenhuma regressão nos requisitos relacionados.


#### US-REC-002 — Prazo de reconexão 30 segundos
Como participante ou responsável pelo sistema, quero que prazo de reconexão 30 segundos, para cumprir a especificação REC-002.
- TASK-REC-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/reconnection.md`.
- TASK-REC-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-REC-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Prazo de reconexão 30 segundos; nenhuma regressão nos requisitos relacionados.


#### US-REC-003 — Após prazo adversário vence
Como participante ou responsável pelo sistema, quero que após prazo adversário vence, para cumprir a especificação REC-003.
- TASK-REC-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/reconnection.md`.
- TASK-REC-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-REC-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Após prazo adversário vence; nenhuma regressão nos requisitos relacionados.


#### US-REC-004 — Reiniciar ponto mantendo placar
Como participante ou responsável pelo sistema, quero que reiniciar ponto mantendo placar, para cumprir a especificação REC-004.
- TASK-REC-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/reconnection.md`.
- TASK-REC-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-REC-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Reiniciar ponto mantendo placar; nenhuma regressão nos requisitos relacionados.


#### US-REC-005 — Preservar Stamina e cooldowns ao reconectar
Como participante, quero que Stamina e cooldowns sejam restaurados ao estado autoritativo para continuar a partida.
- TASK-REC-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/reconnection.md`.
- TASK-REC-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-REC-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Restaurar Stamina e cooldowns do início do ponto sem saldo de energia separado; estado privado só para o próprio jogador.


#### US-REC-006 — Atualizar página reconecta automaticamente
Como participante ou responsável pelo sistema, quero que atualizar página reconecta automaticamente, para cumprir a especificação REC-006.
- TASK-REC-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/reconnection.md`.
- TASK-REC-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-REC-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Atualizar página reconecta automaticamente; nenhuma regressão nos requisitos relacionados.


#### US-REC-007 — Latência alta gera alerta sem bloquear
Como participante ou responsável pelo sistema, quero que latência alta gera alerta sem bloquear, para cumprir a especificação REC-007.
- TASK-REC-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/reconnection.md`.
- TASK-REC-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-REC-007-03: revisar integração e registrar evidência de aceite.
- Aceite: Latência alta gera alerta sem bloquear; nenhuma regressão nos requisitos relacionados.


#### US-REC-008 — Página em segundo plano mantém partida ativa
Como participante ou responsável pelo sistema, quero que página em segundo plano mantém partida ativa, para cumprir a especificação REC-008.
- TASK-REC-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/06-multiplayer/reconnection.md`.
- TASK-REC-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-REC-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Página em segundo plano mantém partida ativa; nenhuma regressão nos requisitos relacionados.


## EP-12 — visual-identity
### FE-12 — visual-identity

#### US-ART-001 — Vibrant Arcade
Como participante ou responsável pelo sistema, quero que vibrant Arcade, para cumprir a especificação ART-001.
- TASK-ART-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Vibrant Arcade; nenhuma regressão nos requisitos relacionados.


#### US-ART-002 — Paleta Sport Classic
Como participante ou responsável pelo sistema, quero que paleta Sport Classic, para cumprir a especificação ART-002.
- TASK-ART-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Paleta Sport Classic; nenhuma regressão nos requisitos relacionados.


#### US-ART-003 — Atmosfera divertida e descontraída
Como participante ou responsável pelo sistema, quero que atmosfera divertida e descontraída, para cumprir a especificação ART-003.
- TASK-ART-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Atmosfera divertida e descontraída; nenhuma regressão nos requisitos relacionados.


#### US-ART-004 — Bean arredondado compacto com membros curtos
Como participante ou responsável pelo sistema, quero que bean arredondado compacto com membros curtos, para cumprir a especificação ART-004.
- TASK-ART-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-004-03: revisar integração e registrar evidência de aceite.
- TASK-ART-004-04 (fase 3, provisoria): aproximar a silhueta arredondada da referencia visual com extensao vertical moderada e membros curtos; ajustar a escala da raquete e do sensor ao avatar e cobrir proporcoes e contato com testes, preservando as cores aprovadas.
- Aceite: Bean arredondado compacto com membros curtos; nenhuma regressão nos requisitos relacionados.


#### US-ART-005 — Olhos e boca com expressões simples
- Revisão visual de 20/12/2026. Conferir o encaixe dos olhos com o painel creme durante rotações e mudanças de direção do olhar. A identidade do Bean sem boca foi preservada.
Como participante ou responsável pelo sistema, quero que olhos e boca com expressões simples, para cumprir a especificação ART-005.
- TASK-ART-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Olhos e boca com expressões simples; nenhuma regressão nos requisitos relacionados.


#### US-ART-006 — Materiais foscos de brinquedo
Como participante ou responsável pelo sistema, quero que materiais foscos de brinquedo, para cumprir a especificação ART-006.
- TASK-ART-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Materiais foscos de brinquedo; nenhuma regressão nos requisitos relacionados.


#### US-ART-007 — Animações fluidas próximas de movimentos esportivos reais
Detalhamento das tarefas 04 e 05 em 20/12/2026. Etapas 1 a 5 implementadas localmente. A etapa 5 aguarda avaliação visual.

- TASK-ART-007-12 (implementada no treino) — Comparar o forehand baixo parado e em corrida. Conferir a transferência de peso no deslocamento, a estabilidade da base parada e a distância dos dedos ao piso durante a varredura.
- TASK-ART-007-13 (implementada no treino) — Desenhar braços e pernas com superfícies contínuas, refinar o arco do cotovelo e do joelho em corrida e verificar de perto o encaixe da mão no cabo. Diferenciar espessura, alcance e dobra dos dedos. Conferir o contato com o cabo e a transição entre o polegar e a palma. A etapa 5 compartilha a pegada com os demais personagens.
- TASK-ART-007-14 (implementada no treino) — Coordenar guarda, apoio da sola na quadra, impulso e retorno. Verificar a inversão lateral, a passada em diagonal, o recuo, o forehand em corrida e parado, o backhand alto, a aterrissagem, o mergulho e o saque.
- TASK-ART-007-15 (implementada no treino) — Articular os cinco dedos da mão esquerda, orientar o punho na corrida e nas rebatidas e conferir o encaixe da munhequeira, o apoio da bola no saque e a pegada da mão direita.
- TASK-ART-007-15 (revisão do backhand alto implementada) — Conferir a linha de visão até o rosto durante a preparação, a subida e o contato, mantendo o centro e o plano das cordas. [Resultados](e2e-validation.md) e [roteiro](manual-playtest.md).
- TASK-ART-007-16 (implementada localmente) — Compartilhar a montagem visual com a partida, o lobby e o robô. Passada dos dois lados, pegada do robô e desempenho verificados. Conferir a [comparação](manual-playtest.md) e repetir os testes em Edge quando disponível.

História e tarefas anteriores

Como participante ou responsável pelo sistema, quero que animações fluidas próximas de movimentos esportivos reais, para cumprir a especificação ART-007.
- TASK-ART-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-007-03: revisar integração e registrar evidência de aceite.
- TASK-ART-007-04 (fase 8): refinar as animações de deslocamento, corrida, salto, mergulho/recuperação e rebatida; articular pernas, corpo, braço e raquete para transmitir apoio, transferência de peso, preparação, contato, continuação e retorno.
- TASK-ART-007-05 (fase 8): avaliar a implementação com referências e playtest em deslocamentos laterais, bolas altas/baixas, forehand e smash; verificar continuidade das poses e sincronização visual da raquete com o contato físico, preservando `MOV-010` e `MOV-013`.
- TASK-ART-007-06 (fase 3, provisória): adicionar animação procedural configurável para alternância das pernas ao andar/correr, inclinação e oscilação do tronco, e transferência de peso durante preparação/contato/continuação; manter o sensor físico da raquete sincronizado e cobrir as poses com testes unitários e de navegador.
- TASK-ART-007-07 (fase 3, provisória): completar a animação procedural de passada lateral com alternância de pernas, compensação do tronco e contrabalanço do braço livre; manter orientação para a quadra e cobrir movimentos A/D em testes unitários e de navegador.
- TASK-ART-007-08 (fase 3, provisoria): manter o rosto voltado para a quadra nos deslocamentos laterais A/D, animar a passada lateral com pernas e joelhos articulados e validar os dois sentidos sem alterar velocidade ou colisoes.
- TASK-ART-007-09 (fase 3, provisória): separar braços e pernas em segmentos articulados no cotovelo e joelho; manter a mão de golpe ancorada ao grip da raquete durante repouso, carga, golpe e mergulho.
- TASK-ART-007-11 (fase 3, provisoria): completar o arco lateral e vertical da raquete em repouso, carga, contato e continuacao; validar a leitura pela camera e preservar contato fisico e ancoragem da mao.
- TASK-ART-007-10 (fase 3, provisoria): arredondar a silhueta do mascote e criar palma, dedos e polegar envolvendo a empunhadura; verificar geometria e visibilidade do corpo, painel facial, olhos e mao com testes unitarios e de navegador.
- Estado em 2026-12-07: primeira camada procedural implementada e coberta por testes automatizados. A postura lateral expõe a raquete; o mergulho combina rotação gradual do corpo, apoio com o braço livre e trajetória baixa da raquete. A naturalidade ainda depende de validação manual; rig, clips, assets e refinamento esportivo final permanecem na fase 8.
- Aceite: Animações fluidas próximas de movimentos esportivos reais; nenhuma regressão nos requisitos relacionados.


#### US-ART-008 — Uma quadra compartilhada treino e multiplayer
Como participante ou responsável pelo sistema, quero que uma quadra compartilhada treino e multiplayer, para cumprir a especificação ART-008.
- TASK-ART-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Uma quadra compartilhada treino e multiplayer; nenhuma regressão nos requisitos relacionados.


#### US-ART-009 — Saibro em estádio esportivo
Como participante ou responsável pelo sistema, quero que saibro em estádio esportivo, para cumprir a especificação ART-009.
- TASK-ART-009-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-009-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-009-03: revisar integração e registrar evidência de aceite.
- Aceite: Saibro em estádio esportivo; nenhuma regressão nos requisitos relacionados.


#### US-ART-010 — Cenário detalhado com animações ambientais
Como participante ou responsável pelo sistema, quero que cenário detalhado com animações ambientais, para cumprir a especificação ART-010.
- TASK-ART-010-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-010-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-010-03: revisar integração e registrar evidência de aceite.
- Aceite: Cenário detalhado com animações ambientais; nenhuma regressão nos requisitos relacionados.


#### US-ART-011 — Público da arena
Como jogador, quero que a arquibancada expresse as reações que ouço nos lances e respeite a opção de reduzir movimento.
- TASK-ART-011-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-011-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-011-03: revisar integração e registrar evidência de aceite.
- TASK-ART-011-04 substitui a restrição de público estático na arena ativa conforme DEC-ART-011.
- Aceite visual depende da correspondência entre gestos e áudio, do repouso com movimento reduzido e da legibilidade da partida.


#### US-ART-012 — Dia ensolarado
Como participante ou responsável pelo sistema, quero que dia ensolarado, para cumprir a especificação ART-012.
- TASK-ART-012-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-012-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-012-03: revisar integração e registrar evidência de aceite.
- Aceite: Dia ensolarado; nenhuma regressão nos requisitos relacionados.


#### US-ART-013 — Clima fixo
Como participante ou responsável pelo sistema, quero que clima fixo, para cumprir a especificação ART-013.
- TASK-ART-013-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-013-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-013-03: revisar integração e registrar evidência de aceite.
- Aceite: Clima fixo; nenhuma regressão nos requisitos relacionados.


#### US-ART-014 — Criador escolhe quadra
Como participante ou responsável pelo sistema, quero que criador escolhe quadra, para cumprir a especificação ART-014.
- TASK-ART-014-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-014-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-014-03: revisar integração e registrar evidência de aceite.
- Aceite: Criador escolhe quadra; nenhuma regressão nos requisitos relacionados.


#### US-ART-015 — Bola tradicional amarela
Como participante ou responsável pelo sistema, quero que bola tradicional amarela, para cumprir a especificação ART-015.
- TASK-ART-015-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-015-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-015-03: revisar integração e registrar evidência de aceite.
- Aceite: Bola tradicional amarela; nenhuma regressão nos requisitos relacionados.


#### US-ART-016 — Rastro discreto normal
Como participante ou responsável pelo sistema, quero que rastro discreto normal, para cumprir a especificação ART-016.
- TASK-ART-016-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-016-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-016-03: revisar integração e registrar evidência de aceite.
- Aceite: Rastro discreto normal; nenhuma regressão nos requisitos relacionados.


#### US-ART-017 — Sombra da bola no chão
Como participante ou responsável pelo sistema, quero que sombra da bola no chão, para cumprir a especificação ART-017.
- TASK-ART-017-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-017-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-017-03: revisar integração e registrar evidência de aceite.
- Aceite: Sombra da bola no chão; nenhuma regressão nos requisitos relacionados.


#### US-ART-018 — Raquetes esportivas convencionais
Como participante ou responsável pelo sistema, quero que raquetes esportivas convencionais, para cumprir a especificação ART-018.
- TASK-ART-018-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-018-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-018-03: revisar integração e registrar evidência de aceite.
- TASK-ART-018-04 (fase 3, provisória): modelar raquete esportiva convencional em geometria procedural com aro oval oco, cordas, garganta e empunhadura texturizada; validar dimensões, geometria finita e montagem no navegador sem alterar o sensor fisico.
- TASK-ART-018-06 (fase 3, provisoria): posicionar a mao na parte baixa do grip, proxima ao butt cap, e verificar o contato entre palma, cabo e raquete durante o golpe lateral.
- TASK-ART-018-05 (fase 3, provisória): definir um ponto de pegada sobre a empunhadura e manter mão, antebraço e raquete conectados em todas as poses; testar distância de ancoragem e visibilidade durante carga, contato e mergulho.
- Estado em 2026-12-07: modelo procedural provisório implementado e coberto por testes; assets finais permanecem na fase 8.
- Aceite: Raquetes esportivas convencionais; nenhuma regressão nos requisitos relacionados.


#### US-ART-019 — Efeitos moderados identificáveis
Como participante ou responsável pelo sistema, quero que efeitos moderados identificáveis, para cumprir a especificação ART-019.
- TASK-ART-019-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-019-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-019-03: revisar integração e registrar evidência de aceite.
- Aceite: Efeitos moderados identificáveis; nenhuma regressão nos requisitos relacionados.


#### US-ART-020 — Cor exclusiva por habilidade
Como participante ou responsável pelo sistema, quero que cor exclusiva por habilidade, para cumprir a especificação ART-020.
- TASK-ART-020-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-020-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-020-03: revisar integração e registrar evidência de aceite.
- Aceite: Cor exclusiva por habilidade; nenhuma regressão nos requisitos relacionados.


#### US-ART-021 — Tremor de câmera apenas golpes especiais
Como participante ou responsável pelo sistema, quero que tremor de câmera apenas golpes especiais, para cumprir a especificação ART-021.
- TASK-ART-021-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-021-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-021-03: revisar integração e registrar evidência de aceite.
- Aceite: Tremor de câmera apenas golpes especiais; nenhuma regressão nos requisitos relacionados.


#### US-ART-022 — Cinemáticas curtas sem interromper partida
Como participante ou responsável pelo sistema, quero que cinemáticas curtas sem interromper partida, para cumprir a especificação ART-022.
- TASK-ART-022-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-022-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-022-03: revisar integração e registrar evidência de aceite.
- Aceite: Cinemáticas curtas sem interromper partida; nenhuma regressão nos requisitos relacionados.


#### US-ART-023 — Sobreposição dos efeitos individuais
Como participante ou responsável pelo sistema, quero que sobreposição dos efeitos individuais, para cumprir a especificação ART-023.
- TASK-ART-023-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-023-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-023-03: revisar integração e registrar evidência de aceite.
- Aceite: Sobreposição dos efeitos individuais; nenhuma regressão nos requisitos relacionados.


#### US-ART-024 — Sem música durante partidas
Como participante ou responsável pelo sistema, quero que sem música durante partidas, para cumprir a especificação ART-024.
- TASK-ART-024-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-024-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-024-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem música durante partidas; nenhuma regressão nos requisitos relacionados.


#### US-ART-025 — Sons ambientais por cenário
Como participante ou responsável pelo sistema, quero que sons ambientais por cenário, para cumprir a especificação ART-025.
- TASK-ART-025-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-025-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-025-03: revisar integração e registrar evidência de aceite.
- Aceite: Sons ambientais por cenário; nenhuma regressão nos requisitos relacionados.


#### US-ART-026 — Qualidade gráfica única otimizada
Como participante ou responsável pelo sistema, quero que qualidade gráfica única otimizada, para cumprir a especificação ART-026.
- TASK-ART-026-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-026-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-026-03: revisar integração e registrar evidência de aceite.
- Aceite: Qualidade gráfica única otimizada; nenhuma regressão nos requisitos relacionados.


#### US-ART-027 — Meta 30 quadros por segundo
Como participante ou responsável pelo sistema, quero que meta 30 quadros por segundo, para cumprir a especificação ART-027.
- TASK-ART-027-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-027-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-027-03: revisar integração e registrar evidência de aceite.
- Aceite: Meta 30 quadros por segundo; nenhuma regressão nos requisitos relacionados.


#### US-ART-028 — Sem opção de reduzir efeitos inicialmente
Como participante ou responsável pelo sistema, quero que sem opção de reduzir efeitos inicialmente, para cumprir a especificação ART-028.
- TASK-ART-028-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-ART-028-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ART-028-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem opção de reduzir efeitos inicialmente; nenhuma regressão nos requisitos relacionados.


## EP-13 — screens
### FE-13 — screens

#### US-UX-001 — Sport Arcade
Como participante ou responsável pelo sistema, quero que sport Arcade, para cumprir a especificação UX-001.
- TASK-UX-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Sport Arcade; nenhuma regressão nos requisitos relacionados.


#### US-UX-002 — Tema claro
Como participante ou responsável pelo sistema, quero que tema claro, para cumprir a especificação UX-002.
- TASK-UX-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Tema claro; nenhuma regressão nos requisitos relacionados.


#### US-UX-003 — Menu com estádio 3D animado e mascote
Como participante ou responsável pelo sistema, quero que menu com estádio 3D animado e mascote, para cumprir a especificação UX-003.
- TASK-UX-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Menu com estádio 3D animado e mascote; nenhuma regressão nos requisitos relacionados.


#### US-UX-004 — Transições suaves rápidas
Como participante ou responsável pelo sistema, quero que transições suaves rápidas, para cumprir a especificação UX-004.
- TASK-UX-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Transições suaves rápidas; nenhuma regressão nos requisitos relacionados.


#### US-UX-005 — Português brasileiro
Como participante ou responsável pelo sistema, quero que português brasileiro, para cumprir a especificação UX-005.
- TASK-UX-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Português brasileiro; nenhuma regressão nos requisitos relacionados.


#### US-UX-006 — Tela exclusiva de nome no primeiro acesso
Como participante ou responsável pelo sistema, quero que tela exclusiva de nome no primeiro acesso, para cumprir a especificação UX-006.
- TASK-UX-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Tela exclusiva de nome no primeiro acesso; nenhuma regressão nos requisitos relacionados.


#### US-UX-007 — Nome alterável fora da partida
Como participante ou responsável pelo sistema, quero que nome alterável fora da partida, para cumprir a especificação UX-007.
- TASK-UX-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-007-03: revisar integração e registrar evidência de aceite.
- Aceite: Nome alterável fora da partida; nenhuma regressão nos requisitos relacionados.


#### US-UX-008 — Menu criar partida, treinamento e configurações
Como participante ou responsável pelo sistema, quero que menu criar partida, treinamento e configurações, para cumprir a especificação UX-008.
- TASK-UX-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Menu criar partida, treinamento e configurações; nenhuma regressão nos requisitos relacionados.


#### US-UX-009 — Tutorial opcional
Como participante ou responsável pelo sistema, quero que tutorial opcional, para cumprir a especificação UX-009.
- TASK-UX-009-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-009-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-009-03: revisar integração e registrar evidência de aceite.
- Aceite: Tutorial opcional; nenhuma regressão nos requisitos relacionados.


#### US-UX-010 — Configuração em tela antes de criar sala
Como participante ou responsável pelo sistema, quero que configuração em tela antes de criar sala, para cumprir a especificação UX-010.
- TASK-UX-010-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-010-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-010-03: revisar integração e registrar evidência de aceite.
- Aceite: Configuração em tela antes de criar sala; nenhuma regressão nos requisitos relacionados.


#### US-UX-011 — Personagem, raquete e poderes na mesma tela do lobby
Como participante ou responsável pelo sistema, quero que personagem, raquete e poderes na mesma tela do lobby, para cumprir a especificação UX-011.
- TASK-UX-011-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-011-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-011-03: revisar integração e registrar evidência de aceite.
- Aceite: Personagem, raquete e poderes na mesma tela do lobby; nenhuma regressão nos requisitos relacionados.


#### US-UX-012 — Botão copiar link
Como participante ou responsável pelo sistema, quero que botão copiar link, para cumprir a especificação UX-012.
- TASK-UX-012-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-012-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-012-03: revisar integração e registrar evidência de aceite.
- Aceite: Botão copiar link; nenhuma regressão nos requisitos relacionados.


#### US-UX-013 — Demonstrações dos poderes na sala
Como jogador, quero ver um exemplo de cada habilidade antes de entrar na quadra.

- [x] Exibir os cinco atalhos em uma linha abaixo do texto da seção e abrir um modal com título, descrição e demonstração do poder escolhido.
- [x] Integrar cinco clipes locais, manter a troca de teclas antes da prontidão e permitir a consulta depois de confirmar.
- [x] Permitir trocar de demonstração por keycaps numeradas sem fechar o modal e reordenar os atalhos no próprio modal com arraste ou setas.
- [x] Validar a reprodução, o foco de teclado, a preferência por movimento reduzido e a troca de atalhos em dois clientes. Ver [registro de execução](e2e-validation.md) e [roteiro manual](manual-playtest.md).


#### US-UX-014 — Reordenar atalhos de poderes
Como participante ou responsável pelo sistema, quero que reordenar atalhos de poderes, para cumprir a especificação UX-014.
- TASK-UX-014-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-014-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-014-03: revisar integração e registrar evidência de aceite.
- Aceite: Reordenar atalhos de poderes; nenhuma regressão nos requisitos relacionados.


#### US-UX-015 — Sem apresentação pré-partida
Como participante ou responsável pelo sistema, quero que sem apresentação pré-partida, para cumprir a especificação UX-015.
- TASK-UX-015-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-015-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-015-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem apresentação pré-partida; nenhuma regressão nos requisitos relacionados.


#### US-UX-016 — Contagem inicial de 3 segundos
Como participante ou responsável pelo sistema, quero que contagem inicial de 3 segundos, para cumprir a especificação UX-016.
- TASK-UX-016-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-016-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-016-03: revisar integração e registrar evidência de aceite.
- Aceite: Contagem inicial de 3 segundos; nenhuma regressão nos requisitos relacionados.


#### US-UX-017 — Placar nos cantos superiores
Como participante ou responsável pelo sistema, quero que placar nos cantos superiores, para cumprir a especificação UX-017.
- TASK-UX-017-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-017-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-017-03: revisar integração e registrar evidência de aceite.
- Aceite: Placar nos cantos superiores; nenhuma regressão nos requisitos relacionados.


#### US-UX-018 — Somente recursos próprios visíveis
Como participante ou responsável pelo sistema, quero que somente recursos próprios visíveis, para cumprir a especificação UX-018.
- TASK-UX-018-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-018-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-018-03: revisar integração e registrar evidência de aceite.
- Aceite: Somente recursos próprios visíveis; nenhuma regressão nos requisitos relacionados.


#### US-UX-019 — Marcador circular privado na quadra adversária
Como participante ou responsável pelo sistema, quero que marcador circular privado na quadra adversária, para cumprir a especificação UX-019.
- TASK-UX-019-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-019-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-019-03: revisar integração e registrar evidência de aceite.
- Aceite: Marcador circular privado na quadra adversária; nenhuma regressão nos requisitos relacionados.


#### US-UX-020 — Barra de carga próxima ao personagem
Como participante ou responsável pelo sistema, quero que barra de carga próxima ao personagem, para cumprir a especificação UX-020.
- TASK-UX-020-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-020-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-020-03: revisar integração e registrar evidência de aceite.
- Aceite: Barra de carga próxima ao personagem; nenhuma regressão nos requisitos relacionados.


#### US-UX-021 — Feedback de golpe próximo ao personagem
Como participante ou responsável pelo sistema, quero que feedback de golpe próximo ao personagem, para cumprir a especificação UX-021.
- TASK-UX-021-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-021-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-021-03: revisar integração e registrar evidência de aceite.
- Aceite: Feedback de golpe próximo ao personagem; nenhuma regressão nos requisitos relacionados.


#### US-UX-022 — Notificação lateral de poder adversário
Como participante ou responsável pelo sistema, quero que notificação lateral de poder adversário, para cumprir a especificação UX-022.
- TASK-UX-022-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-022-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-022-03: revisar integração e registrar evidência de aceite.
- Aceite: Notificação lateral de poder adversário; nenhuma regressão nos requisitos relacionados.


#### US-UX-023 — Cooldown adversário oculto
Como participante ou responsável pelo sistema, quero que cooldown adversário oculto, para cumprir a especificação UX-023.
- TASK-UX-023-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-023-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-023-03: revisar integração e registrar evidência de aceite.
- Aceite: Cooldown adversário oculto; nenhuma regressão nos requisitos relacionados.


#### US-UX-024 — Ícone de qualidade da conexão
Como participante ou responsável pelo sistema, quero que ícone de qualidade da conexão, para cumprir a especificação UX-024.
- TASK-UX-024-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-024-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-024-03: revisar integração e registrar evidência de aceite.
- Aceite: Ícone de qualidade da conexão; nenhuma regressão nos requisitos relacionados.


#### US-UX-025 — Sem menu durante partida, apenas abandono
Como participante ou responsável pelo sistema, quero que sem menu durante partida, apenas abandono, para cumprir a especificação UX-025.
- TASK-UX-025-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-025-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-025-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem menu durante partida, apenas abandono; nenhuma regressão nos requisitos relacionados.


#### US-UX-026 — Tela cheia opcional
Como participante ou responsável pelo sistema, quero que tela cheia opcional, para cumprir a especificação UX-026.
- TASK-UX-026-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-026-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-026-03: revisar integração e registrar evidência de aceite.
- Aceite: Tela cheia opcional; nenhuma regressão nos requisitos relacionados.


#### US-UX-027 — Intervalo entre pontos apenas reposicionamento
Como participante ou responsável pelo sistema, quero que intervalo entre pontos apenas reposicionamento, para cumprir a especificação UX-027.
- TASK-UX-027-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-027-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-027-03: revisar integração e registrar evidência de aceite.
- Aceite: Intervalo entre pontos apenas reposicionamento; nenhuma regressão nos requisitos relacionados.


#### US-UX-028 — Intervalos de games e sets com sobreposição discreta
Como participante ou responsável pelo sistema, quero que intervalos de games e sets com sobreposição discreta, para cumprir a especificação UX-028.
- TASK-UX-028-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-028-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-028-03: revisar integração e registrar evidência de aceite.
- Aceite: Intervalos de games e sets com sobreposição discreta; nenhuma regressão nos requisitos relacionados.


#### US-UX-029 — Resultado com mascote animado, vencedor e placar final
Como participante ou responsável pelo sistema, quero que resultado com mascote animado, vencedor e placar final, para cumprir a especificação UX-029.
- TASK-UX-029-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-029-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-029-03: revisar integração e registrar evidência de aceite.
- Aceite: Resultado com mascote animado, vencedor e placar final; nenhuma regressão nos requisitos relacionados.


#### US-UX-030 — Botão revanche com status de aceitação
Como participante ou responsável pelo sistema, quero que botão revanche com status de aceitação, para cumprir a especificação UX-030.
- TASK-UX-030-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-030-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-030-03: revisar integração e registrar evidência de aceite.
- Aceite: Botão revanche com status de aceitação; nenhuma regressão nos requisitos relacionados.


#### US-UX-031 — Volume geral
Como participante ou responsável pelo sistema, quero que volume geral, para cumprir a especificação UX-031.
- TASK-UX-031-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-031-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-031-03: revisar integração e registrar evidência de aceite.
- Aceite: Volume geral; nenhuma regressão nos requisitos relacionados.


#### US-UX-032 — Restaurar padrões com confirmação
Como participante ou responsável pelo sistema, quero que restaurar padrões com confirmação, para cumprir a especificação UX-032.
- TASK-UX-032-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/03-art-direction/art-bible.md`.
- TASK-UX-032-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-UX-032-03: revisar integração e registrar evidência de aceite.
- Aceite: Restaurar padrões com confirmação; nenhuma regressão nos requisitos relacionados.


#### US-UX-033 — Guia de controles acessível durante o jogo
Como participante, quero abrir os controles pelo botão `?` e identificar as teclas e botões do mouse por ícones claros.
- Status: implementado e publicado no release HostGator `20261219152839`; inspeção visual Chrome, E2E para Rebatida/Saque/online, fechamento, posição do HUD e CI #54/#55 passaram.
- Aceite: botão no canto inferior direito; modal com keycaps e glifos; `Escape` e botão de fechar funcionam; comandos listados correspondem ao modo atual.


## EP-14 — training-mode
### FE-14 — training-mode

#### US-TRN-001 — Quadra livre individual compartilhada com multiplayer
Como participante ou responsável pelo sistema, quero que quadra livre individual compartilhada com multiplayer, para cumprir a especificação TRN-001.
- TASK-TRN-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/training-mode.md`.
- TASK-TRN-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TRN-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Quadra livre individual compartilhada com multiplayer; nenhuma regressão nos requisitos relacionados.


#### US-TRN-002 — Simulação local reutiliza Game Core
Como participante ou responsável pelo sistema, quero que simulação local reutiliza Game Core, para cumprir a especificação TRN-002.
- TASK-TRN-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/training-mode.md`.
- TASK-TRN-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TRN-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Simulação local reutiliza Game Core; nenhuma regressão nos requisitos relacionados.


#### US-TRN-003 — Lançador automático com apenas velocidade configurável
Como participante ou responsável pelo sistema, quero que lançador automático com apenas velocidade configurável, para cumprir a especificação TRN-003.
- TASK-TRN-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/training-mode.md`.
- TASK-TRN-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TRN-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Lançador automático com apenas velocidade configurável; nenhuma regressão nos requisitos relacionados.


#### US-TRN-004 — Stamina infinita opcional
Como participante, quero Stamina infinita no treino para movimentos, golpes e poderes sem desligar cooldowns.
- TASK-TRN-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/training-mode.md`.
- TASK-TRN-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TRN-004-03: revisar integração e registrar evidência de aceite.
- Aceite: uma única opção de Stamina infinita cobre todos os custos; cooldowns permanecem independentes.


#### US-TRN-005 — Cooldowns desativáveis
Como participante ou responsável pelo sistema, quero que cooldowns desativáveis, para cumprir a especificação TRN-005.
- TASK-TRN-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/training-mode.md`.
- TASK-TRN-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TRN-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Cooldowns desativáveis; nenhuma regressão nos requisitos relacionados.


#### US-TRN-006 — Painel lateral recolhível
Como participante ou responsável pelo sistema, quero que painel lateral recolhível, para cumprir a especificação TRN-006.
- TASK-TRN-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/training-mode.md`.
- TASK-TRN-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TRN-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Painel lateral recolhível; nenhuma regressão nos requisitos relacionados.


#### US-TRN-007 — Troca livre de poderes sem reiniciar
Como participante ou responsável pelo sistema, quero que troca livre de poderes sem reiniciar, para cumprir a especificação TRN-007.
- TASK-TRN-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/training-mode.md`.
- TASK-TRN-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TRN-007-03: revisar integração e registrar evidência de aceite.
- Aceite: Troca livre de poderes sem reiniciar; nenhuma regressão nos requisitos relacionados.


#### US-TRN-008 — Contador de rebatidas, erros e percentual de acertos
Como participante ou responsável pelo sistema, quero que contador de rebatidas, erros e percentual de acertos, para cumprir a especificação TRN-008.
- TASK-TRN-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/02-game-design/training-mode.md`.
- TASK-TRN-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-TRN-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Contador de rebatidas, erros e percentual de acertos; nenhuma regressão nos requisitos relacionados.


## EP-15 — technology-stack
### FE-15 — technology-stack

#### US-ARC-001 — React Three Fiber e Three.js
Como participante ou responsável pelo sistema, quero que react Three Fiber e Three.js, para cumprir a especificação ARC-001.
- TASK-ARC-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-001-03: revisar integração e registrar evidência de aceite.
- Aceite: React Three Fiber e Three.js; nenhuma regressão nos requisitos relacionados.


#### US-ARC-002 — WebGL 2 inicialmente, WebGPU futuro
Como participante ou responsável pelo sistema, quero que webGL 2 inicialmente, WebGPU futuro, para cumprir a especificação ARC-002.
- TASK-ARC-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-002-03: revisar integração e registrar evidência de aceite.
- Aceite: WebGL 2 inicialmente, WebGPU futuro; nenhuma regressão nos requisitos relacionados.


#### US-ARC-003 — React TypeScript Vite
Como participante ou responsável pelo sistema, quero que react TypeScript Vite, para cumprir a especificação ARC-003.
- TASK-ARC-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-003-03: revisar integração e registrar evidência de aceite.
- Aceite: React TypeScript Vite; nenhuma regressão nos requisitos relacionados.


#### US-ARC-004 — Rapier integralmente
Como participante ou responsável pelo sistema, quero que rapier integralmente, para cumprir a especificação ARC-004.
- TASK-ARC-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Rapier integralmente; nenhuma regressão nos requisitos relacionados.


#### US-ARC-005 — Zustand
Como participante ou responsável pelo sistema, quero que zustand, para cumprir a especificação ARC-005.
- TASK-ARC-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Zustand; nenhuma regressão nos requisitos relacionados.


#### US-ARC-006 — Colyseus
Como participante ou responsável pelo sistema, quero que colyseus, para cumprir a especificação ARC-006.
- TASK-ARC-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Colyseus; nenhuma regressão nos requisitos relacionados.


#### US-ARC-007 — Node.js TypeScript
Como participante ou responsável pelo sistema, quero que node.js TypeScript, para cumprir a especificação ARC-007.
- TASK-ARC-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-007-03: revisar integração e registrar evidência de aceite.
- Aceite: Node.js TypeScript; nenhuma regressão nos requisitos relacionados.


#### US-ARC-008 — Monorepositório pnpm Turborepo
Como participante ou responsável pelo sistema, quero que monorepositório pnpm Turborepo, para cumprir a especificação ARC-008.
- TASK-ARC-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Monorepositório pnpm Turborepo; nenhuma regressão nos requisitos relacionados.


#### US-ARC-009 — Monólito modular
Como participante ou responsável pelo sistema, quero que monólito modular, para cumprir a especificação ARC-009.
- TASK-ARC-009-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-009-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-009-03: revisar integração e registrar evidência de aceite.
- Aceite: Monólito modular; nenhuma regressão nos requisitos relacionados.


#### US-ARC-010 — Sessões em memória
Como participante ou responsável pelo sistema, quero que sessões em memória, para cumprir a especificação ARC-010.
- TASK-ARC-010-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-010-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-010-03: revisar integração e registrar evidência de aceite.
- Aceite: Sessões em memória; nenhuma regressão nos requisitos relacionados.


#### US-ARC-011 — Sem banco de dados
Como participante ou responsável pelo sistema, quero que sem banco de dados, para cumprir a especificação ARC-011.
- TASK-ARC-011-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-011-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-011-03: revisar integração e registrar evidência de aceite.
- Aceite: Sem banco de dados; nenhuma regressão nos requisitos relacionados.


#### US-ARC-012 — Configurações TypeScript centralizadas
Como participante ou responsável pelo sistema, quero que configurações TypeScript centralizadas, para cumprir a especificação ARC-012.
- TASK-ARC-012-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-012-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-012-03: revisar integração e registrar evidência de aceite.
- Aceite: Configurações TypeScript centralizadas; nenhuma regressão nos requisitos relacionados.


#### US-ARC-013 — Sistema extensível de efeitos e modificadores
Como participante ou responsável pelo sistema, quero que sistema extensível de efeitos e modificadores, para cumprir a especificação ARC-013.
- TASK-ARC-013-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-013-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-013-03: revisar integração e registrar evidência de aceite.
- Aceite: Sistema extensível de efeitos e modificadores; nenhuma regressão nos requisitos relacionados.


#### US-ARC-014 — Treinamento local com Game Core
Como participante ou responsável pelo sistema, quero que treinamento local com Game Core, para cumprir a especificação ARC-014.
- TASK-ARC-014-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-014-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-014-03: revisar integração e registrar evidência de aceite.
- Aceite: Treinamento local com Game Core; nenhuma regressão nos requisitos relacionados.


#### US-ARC-015 — Servidor 60 atualizações por segundo
Como participante ou responsável pelo sistema, quero que servidor 60 atualizações por segundo, para cumprir a especificação ARC-015.
- TASK-ARC-015-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-015-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-015-03: revisar integração e registrar evidência de aceite.
- Aceite: Servidor 60 atualizações por segundo; nenhuma regressão nos requisitos relacionados.


#### US-ARC-016 — Física 120 atualizações por segundo
Como participante ou responsável pelo sistema, quero que física 120 atualizações por segundo, para cumprir a especificação ARC-016.
- TASK-ARC-016-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-016-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-016-03: revisar integração e registrar evidência de aceite.
- Aceite: Física 120 atualizações por segundo; nenhuma regressão nos requisitos relacionados.


#### US-ARC-017 — Sincronização 30 atualizações por segundo
Como participante ou responsável pelo sistema, quero que sincronização 30 atualizações por segundo, para cumprir a especificação ARC-017.
- TASK-ARC-017-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-017-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-017-03: revisar integração e registrar evidência de aceite.
- Aceite: Sincronização 30 atualizações por segundo; nenhuma regressão nos requisitos relacionados.


#### US-ARC-018 — Servidor autoritativo
Como participante ou responsável pelo sistema, quero que servidor autoritativo, para cumprir a especificação ARC-018.
- TASK-ARC-018-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-018-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-018-03: revisar integração e registrar evidência de aceite.
- Aceite: Servidor autoritativo; nenhuma regressão nos requisitos relacionados.


#### US-ARC-019 — Predição e reconciliação desde primeira versão multiplayer
Como participante ou responsável pelo sistema, quero que predição e reconciliação desde primeira versão multiplayer, para cumprir a especificação ARC-019.
- [x] TASK-ARC-019-01: contrato implementado em `apps/web/src/multiplayer/movement-predictor.ts`, ligado à tela online e à posição/stamina/ack do servidor.
- [x] TASK-ARC-019-02: testes cobrem predição, confirmação, replay pendente e rejeição de estado privado antigo por tick/ack.
- TASK-ARC-019-03: revisar integração e registrar evidência de aceite.
- Aceite: Predição e reconciliação desde primeira versão multiplayer; nenhuma regressão nos requisitos relacionados.


#### US-ARC-020 — Compensação de latência limitada
Como participante ou responsável pelo sistema, quero que compensação de latência limitada, para cumprir a especificação ARC-020.
- TASK-ARC-020-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-020-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-020-03: revisar integração e registrar evidência de aceite.
- Aceite: Compensação de latência limitada; nenhuma regressão nos requisitos relacionados.


#### US-ARC-021 — Snapshots e alterações incrementais
Como participante ou responsável pelo sistema, quero que snapshots e alterações incrementais, para cumprir a especificação ARC-021.
- TASK-ARC-021-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-021-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-021-03: revisar integração e registrar evidência de aceite.
- Aceite: Snapshots e alterações incrementais; nenhuma regressão nos requisitos relacionados.


#### US-ARC-022 — Página em segundo plano não pausa servidor
Como participante ou responsável pelo sistema, quero que página em segundo plano não pausa servidor, para cumprir a especificação ARC-022.
- TASK-ARC-022-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-022-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-022-03: revisar integração e registrar evidência de aceite.
- Aceite: Página em segundo plano não pausa servidor; nenhuma regressão nos requisitos relacionados.


#### US-ARC-023 — Assets prontos inicialmente, Blender depois
Como participante ou responsável pelo sistema, quero que assets prontos inicialmente, Blender depois, para cumprir a especificação ARC-023.
- TASK-ARC-023-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-023-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-023-03: revisar integração e registrar evidência de aceite.
- Aceite: Assets prontos inicialmente, Blender depois; nenhuma regressão nos requisitos relacionados.


#### US-ARC-024 — Modelos provisórios até validar gameplay
Como participante ou responsável pelo sistema, quero que modelos provisórios até validar gameplay, para cumprir a especificação ARC-024.
- TASK-ARC-024-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-024-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-024-03: revisar integração e registrar evidência de aceite.
- Aceite: Modelos provisórios até validar gameplay; nenhuma regressão nos requisitos relacionados.


#### US-ARC-025 — Animações personalizadas e procedurais
Como participante ou responsável pelo sistema, quero que animações personalizadas e procedurais, para cumprir a especificação ARC-025.
- TASK-ARC-025-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-025-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-025-03: revisar integração e registrar evidência de aceite.
- Aceite: Animações personalizadas e procedurais; nenhuma regressão nos requisitos relacionados.


#### US-ARC-026 — Howler.js e Web Audio API
Como participante ou responsável pelo sistema, quero que howler.js e Web Audio API, para cumprir a especificação ARC-026.
- TASK-ARC-026-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-026-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-026-03: revisar integração e registrar evidência de aceite.
- Aceite: Howler.js e Web Audio API; nenhuma regressão nos requisitos relacionados.


#### US-ARC-027 — Efeitos combinam partículas, shaders, pós-processamento, animações e texturas
Como participante ou responsável pelo sistema, quero que efeitos combinam partículas, shaders, pós-processamento, animações e texturas, para cumprir a especificação ARC-027.
- TASK-ARC-027-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-027-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-027-03: revisar integração e registrar evidência de aceite.
- Aceite: Efeitos combinam partículas, shaders, pós-processamento, animações e texturas; nenhuma regressão nos requisitos relacionados.


#### US-ARC-028 — Chrome Edge Firefox desktop
Como participante ou responsável pelo sistema, quero que chrome Edge Firefox desktop, para cumprir a especificação ARC-028.
- TASK-ARC-028-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/05-architecture/technology-stack.md`.
- TASK-ARC-028-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-ARC-028-03: revisar integração e registrar evidência de aceite.
- Aceite: Chrome Edge Firefox desktop; nenhuma regressão nos requisitos relacionados.


## EP-16 — deployment
### FE-16 — deployment

#### US-INF-001 — Frontend Hostinger
Como participante ou responsável pelo sistema, quero que frontend Hostinger, para cumprir a especificação INF-001.
- TASK-INF-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/07-infrastructure/deployment.md`.
- TASK-INF-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-INF-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Frontend Hostinger; nenhuma regressão nos requisitos relacionados.


#### US-INF-002 — Servidor Hostinger VPS
Como participante ou responsável pelo sistema, quero que servidor Hostinger VPS, para cumprir a especificação INF-002.
- TASK-INF-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/07-infrastructure/deployment.md`.
- TASK-INF-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-INF-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Servidor Hostinger VPS; nenhuma regressão nos requisitos relacionados.


#### US-INF-003 — Região Brasil ou América do Sul
Como participante ou responsável pelo sistema, quero que região Brasil ou América do Sul, para cumprir a especificação INF-003.
- TASK-INF-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/07-infrastructure/deployment.md`.
- TASK-INF-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-INF-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Região Brasil ou América do Sul; nenhuma regressão nos requisitos relacionados.


#### US-INF-004 — Docker para servidor e desenvolvimento
Como participante ou responsável pelo sistema, quero que docker para servidor e desenvolvimento, para cumprir a especificação INF-004.
- TASK-INF-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/07-infrastructure/deployment.md`.
- TASK-INF-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-INF-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Docker para servidor e desenvolvimento; nenhuma regressão nos requisitos relacionados.


#### US-INF-005 — Ambientes local e produção
Como participante ou responsável pelo sistema, quero que ambientes local e produção, para cumprir a especificação INF-005.
- TASK-INF-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/07-infrastructure/deployment.md`.
- TASK-INF-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-INF-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Ambientes local e produção; nenhuma regressão nos requisitos relacionados.


#### US-INF-006 — Deploy automatizado com aprovação manual para produção
Como participante ou responsável pelo sistema, quero que deploy automatizado com aprovação manual para produção, para cumprir a especificação INF-006.
- TASK-INF-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/07-infrastructure/deployment.md`.
- TASK-INF-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-INF-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Deploy automatizado com aprovação manual para produção; nenhuma regressão nos requisitos relacionados.


#### US-INF-007 — Orçamento preferêncialmente gratuito
Como participante ou responsável pelo sistema, quero que orçamento preferêncialmente gratuito, para cumprir a especificação INF-007.
- TASK-INF-007-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/07-infrastructure/deployment.md`.
- TASK-INF-007-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-INF-007-03: revisar integração e registrar evidência de aceite.
- Aceite: Orçamento preferêncialmente gratuito; nenhuma regressão nos requisitos relacionados.


#### US-INF-008 — Meta 10 partidas simultâneas
Como participante ou responsável pelo sistema, quero que meta 10 partidas simultâneas, para cumprir a especificação INF-008.
- TASK-INF-008-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/07-infrastructure/deployment.md`.
- TASK-INF-008-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-INF-008-03: revisar integração e registrar evidência de aceite.
- Aceite: Meta 10 partidas simultâneas; nenhuma regressão nos requisitos relacionados.


#### US-INF-009 — Testes unitários, integração e ponta a ponta
Como participante ou responsável pelo sistema, quero que testes unitários, integração e ponta a ponta, para cumprir a especificação INF-009.
- TASK-INF-009-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/07-infrastructure/deployment.md`.
- TASK-INF-009-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-INF-009-03: revisar integração e registrar evidência de aceite.
- Aceite: Testes unitários, integração e ponta a ponta; nenhuma regressão nos requisitos relacionados.


#### US-INF-010 — Vitest Playwright Artillery
Como participante ou responsável pelo sistema, quero que vitest Playwright Artillery, para cumprir a especificação INF-010.
- TASK-INF-010-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/07-infrastructure/deployment.md`.
- TASK-INF-010-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-INF-010-03: revisar integração e registrar evidência de aceite.
- Aceite: Vitest Playwright Artillery; nenhuma regressão nos requisitos relacionados.


#### US-INF-011 — Logs, health checks e Sentry
Como participante ou responsável pelo sistema, quero que logs, health checks e Sentry, para cumprir a especificação INF-011.
- TASK-INF-011-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/07-infrastructure/deployment.md`.
- TASK-INF-011-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-INF-011-03: revisar integração e registrar evidência de aceite.
- Aceite: Logs, health checks e Sentry; nenhuma regressão nos requisitos relacionados.


#### US-INF-012 — Servidor autoritativo, validação de mensagens e rate limiting
Como participante ou responsável pelo sistema, quero que servidor autoritativo, validação de mensagens e rate limiting, para cumprir a especificação INF-012.
- TASK-INF-012-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/07-infrastructure/deployment.md`.
- TASK-INF-012-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-INF-012-03: revisar integração e registrar evidência de aceite.
- Aceite: Servidor autoritativo, validação de mensagens e rate limiting; nenhuma regressão nos requisitos relacionados.


#### US-INF-013 - Provisionamento e publicação automatizados da VPS HostGator (solicitado; provedor TBD)

Como responsável pelo projeto, quero automatizar a configuração e a publicação do servidor de jogo na VPS indicada da HostGator, para disponibilizar salas online com uma implantação repetível.

- TASK-INF-013-01: resolver a divergência de provedor entre INF-002 (Hostinger aprovado) e o pedido HostGator; confirmar que `143.95.217.57` é o IP público correto, estático e destinado a este ambiente.
- TASK-INF-013-02: documentar pré-requisitos da conta/painel [HostGator - Servidores](https://cliente.hostgator.com.br/servidores), sistema operacional e acesso SSH por chave; não guardar credenciais no repositório.
- TASK-INF-013-03: criar provisionamento idempotente (cloud-init ou Ansible): atualização segura do sistema, Node.js e pnpm compatíveis, usuário de serviço, firewall e diretórios/permissões mínimos.
- TASK-INF-013-04: automatizar build e deploy do servidor Colyseus, serviço com reinício automático, proxy reverso com suporte a WebSocket, DNS/TLS e configuração de `VITE_GAME_SERVER_URL` no build web.
- TASK-INF-013-05: configurar secrets fora do código, logs, health check, monitoramento, backup da configuração e procedimento de rollback.
- TASK-INF-013-06: validar primeiro em ambiente controlado: deploy, reinício, health check, conexão WebSocket externa e criação/entrada em sala; registrar evidências antes da publicação.
- TASK-INF-013-07: publicar em produção somente após aprovação manual do release, conforme INF-006.
- Aceite: VPS provisionada por automação reproduzível e implantada por pipeline; endpoint HTTPS/WSS acessível, health check verde, sala online funcional, secrets fora do repositório e rollback documentado.


## EP-17 — project-governance
### FE-17 — project-governance

#### US-GOV-001 — Gameplay e física primeiro, arte definitiva depois
Como participante ou responsável pelo sistema, quero que gameplay e física primeiro, arte definitiva depois, para cumprir a especificação GOV-001.
- TASK-GOV-001-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/08-planning/project-governance.md`.
- TASK-GOV-001-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-GOV-001-03: revisar integração e registrar evidência de aceite.
- Aceite: Gameplay e física primeiro, arte definitiva depois; nenhuma regressão nos requisitos relacionados.


#### US-GOV-002 — Balanceamento experimental por testes práticos
Como participante ou responsável pelo sistema, quero que balanceamento experimental por testes práticos, para cumprir a especificação GOV-002.
- TASK-GOV-002-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/08-planning/project-governance.md`.
- TASK-GOV-002-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-GOV-002-03: revisar integração e registrar evidência de aceite.
- Aceite: Balanceamento experimental por testes práticos; nenhuma regressão nos requisitos relacionados.


#### US-GOV-003 — Código privado e proprietário
Como participante ou responsável pelo sistema, quero que código privado e proprietário, para cumprir a especificação GOV-003.
- TASK-GOV-003-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/08-planning/project-governance.md`.
- TASK-GOV-003-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-GOV-003-03: revisar integração e registrar evidência de aceite.
- Aceite: Código privado e proprietário; nenhuma regressão nos requisitos relacionados.


#### US-GOV-004 — Documentação Markdown em arquivos separados
Como participante ou responsável pelo sistema, quero que documentação Markdown em arquivos separados, para cumprir a especificação GOV-004.
- TASK-GOV-004-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/08-planning/project-governance.md`.
- TASK-GOV-004-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-GOV-004-03: revisar integração e registrar evidência de aceite.
- Aceite: Documentação Markdown em arquivos separados; nenhuma regressão nos requisitos relacionados.


#### US-GOV-005 — Backlog com épicos, funcionalidades, histórias e tarefas
Como participante ou responsável pelo sistema, quero que backlog com épicos, funcionalidades, histórias e tarefas, para cumprir a especificação GOV-005.
- TASK-GOV-005-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/08-planning/project-governance.md`.
- TASK-GOV-005-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-GOV-005-03: revisar integração e registrar evidência de aceite.
- Aceite: Backlog com épicos, funcionalidades, histórias e tarefas; nenhuma regressão nos requisitos relacionados.


#### US-GOV-006 — Contratos, critérios de aceite e instruções detalhadas para agentes
Como participante ou responsável pelo sistema, quero que contratos, critérios de aceite e instruções detalhadas para agentes, para cumprir a especificação GOV-006.
- TASK-GOV-006-01: definir contrato e implementar comportamento no módulo responsável; consultar `docs/08-planning/project-governance.md`.
- TASK-GOV-006-02: criar teste de cenário válido e cenário inválido/limite aplicável.
- TASK-GOV-006-03: revisar integração e registrar evidência de aceite.
- Aceite: Contratos, critérios de aceite e instruções detalhadas para agentes; nenhuma regressão nos requisitos relacionados.


### Política de fase de comandos online - 2026-12-10

- Centralizada a permissão de ações multiplayer por fase: movimento e cancelamento da carga permanecem disponíveis nos intervalos; início e liberação de golpes só são aceitos com ponto em jogo; `jump`, `dive` e `ability` continuam rejeitados até serem implementados no servidor.
- A sequência e o rate limit são consumidos antes da rejeição por fase para manter a confirmação de input monotônica entre cliente e servidor.
- Pendente: playtest com dois clientes para confirmar que o movimento durante os intervalos e as mensagens de erro atendem ao fluxo desejado.

### Interrupção segura da partida por desconexão - 2026-12-10

- A sala transita para `interrupted` quando qualquer jogador sai durante a partida; o servidor remove a sessão, limpa cargas e swings pendentes e o ciclo de simulação deixa de avançar.
- A tela do participante restante mantém o placar congelado e explica que não há resultado contabilizado. Não foi criada vitória automática nem retomada sem decisão de regra.
- Teste cobre a saída do anfitrião e do convidado, permanência de apenas um jogador e bloqueio de entrada substituta; aceite em rede real continua pendente.

### Bloqueio de comandos após encerramento - 2026-12-10

- A política agora permite movimento nas fases de jogo e intervalos, mas rejeita movimento e golpes após `match-over`. O cancelamento da carga permanece aceito para descarte seguro.
- O cliente não envia mais movimento nem inicia cargas durante intervalos/fim da partida; mira e movimento podem continuar nos intervalos conforme o fluxo atual.

### Encerramento estável da partida - 2026-12-10

- Quando o servidor concede o ponto que fecha a partida, a sala passa de `in_progress` para `completed`, interrompe o tick de gameplay e limpa cargas/swing restantes.
- A desconexão posterior ao fim não transforma o resultado em interrupção; a sala concluída também não aceita novo participante ou comandos de jogo.
- O cliente mantém a tela final e bloqueia controles de jogo após receber a fase concluída.

### Limites autoritativos para mira online - 2026-12-10

- O servidor aceita mira do jogador apenas dentro da quadra simples adversária, considerando os limites laterais, a linha de fundo e a margem da rede configurada.
- Mira externa é rejeitada como `invalid_input` antes de consumir sequência ou rate limit; uma entrada válida seguinte pode reutilizar a sequência.
- Testes cobrem centro, limites da quadra, lado errado da rede, coordenadas extremas e valores não finitos.

### Contato varrido da bola na zona de alcance - 2026-12-10

- O servidor guarda os pontos percorridos nos subpassos recentes de Rapier e testa os segmentos contra o volume de alcance configurado da raquete. Um retorno pode ser registrado mesmo quando a bola atravessa o volume entre posições amostradas.
- O golpe de retorno começa no primeiro ponto de interseção do segmento com o volume. O cálculo continua sendo um AABB de alcance provisório, não a colisão de um modelo animado de raquete.
- Testes unitários cobrem passagem completa pelo volume, início dentro e caminhos paralelos/externos; playtest continua necessário para validar a sensação e o alcance.

### Classificação do timing no instante de contato - 2026-12-10

- Para devoluções, a qualidade `Perfect`/`Good`/`Miss` agora usa o instante interpolado de entrada da bola no volume dentro do passo de física, em vez do fim do tick do servidor.
- A regra do saque continua usando o tempo de swing porque a bola ainda não está em voo antes do contato. A temporização é estimada dentro da cadência fixa nominal do servidor; validação sob carga/latência segue pendente.

### Swing visível sincronizado na partida online - 2026-12-10

- O estado público por jogador agora inclui tipo (`regular`/`smash`) e tick de início do swing. O servidor encerra a pose pela duração configurada e limpa as poses ao interromper ou concluir a partida.
- A quadra online desenha raquete para os dois jogadores e aplica arcos diferentes para golpe comum e smash; essa animação é visual e não altera o volume autoritativo de contato.
- Cobertura inclui expiração de swing por tick e entrada inválida; validar leitura, sincronização e escala em playtest ao vivo ainda é necessário.

### Alinhamento temporal da animação de golpe online - 2026-12-10

- O cliente estima o progresso do swing a partir do tick autoritativo mais recente e interpola localmente entre patches, reduzindo diferenças de latência visual entre os dois jogadores.
- Cobertura de progresso, interpolação e valores inválidos adicionada; playtest de sincronização ainda pendente.
### Mascote Bean nos avatares da quadra online - 2026-12-10

- Os modelos online reutilizam as geometrias Bean e paleta de equipe azul/vermelha do treino, incluindo face, membros e tênis. A alteração é exclusivamente visual; movimento, contato e estado permanecem autoritativos no servidor.
- Cobertura de geometria existente e build passaram. Playtest visual conectado ainda precisa confirmar escala, orientação e integração da mão/raquete.
### Animação procedural dos jogadores na partida online - 2026-12-10

- O cliente online aplica as poses compartilhadas do treino usando o deslocamento interpolado, incluindo passada, balanço lateral, pernas e inclinação de tronco. Velocidade visual limitada e normalizada; nenhuma decisão de gameplay passou ao cliente.
- Testes de conversão de deslocamento, limites diagonais e entradas inválidas passaram. Revisão visual em dois clientes ainda pendente.
### Orientação e pegada do mascote online - 2026-12-10

- A rotação do adversário agora aponta o rosto para a rede; a raquete online inclui palma e dedos modelados no cabo.
- Teste unitário cobre orientação por lado; legibilidade da pegada deve ser confirmada em playtest visual.
### Raquete detalhada da partida online - 2026-12-10

- A tela online utiliza as mesmas geometrias de raquete do treino, alinhadas pelo anchor de empunhadura. A mão e os dedos permanecem associados ao pivô enquanto a raquete recebe a animação comum ou de smash.
- Teste do alinhamento do grip e build passaram; conferir visualmente o contato da mão com o cabo no playtest.
### Pose da raquete online pelos keyframes compartilhados - 2026-12-10

- O cliente usa a mesma função/configuração de pose do treino. A sala publica `swingChargeRatio` junto de tipo/tick apenas após a soltura e limpa o valor ao expirar/interromper/concluir.
- A animação de smash usa a preparação/elevação configuradas. Colisão permanece independente da pose renderizada.
- Testes, typecheck e build passaram; revisão visual e partida com dois clientes pendentes.
### Anel de força acessível na partida online - 2026-12-10

- O indicador durante a carga mostra somente o aro, com centro transparente, gradiente azul/vermelho e brilho progressivo. A porcentagem permanece disponível por tecnologia assistiva, sem texto sobre a quadra.
- Typecheck e build passaram; validar contraste e posição em revisão visual continua pendente.
### Medidor de carga ancorado no Bean online - 2026-12-10

- A posição do anel é projetada da posição prevista do jogador para a tela a cada frame e ocultada quando sai do campo de visão. Os testes cobrem projeção, limites, viewport inválido e pontos fora da câmera.
- Validação automatizada passou; conferir visualmente o espaçamento para o personagem em playtest pendente.
### Rastro interpolado da bola na quadra online - 2026-12-10

- A tela multiplayer amostra a posição renderizada da bola, alimenta a fita visual reutilizável do treino e limita seu histórico por duração e capacidade. A fita é removida quando a bola está inativa.
- Não participa de física nem de pontuação. Testes automatizados passaram; revisar visualmente brilho e largura em uma partida conectada.
## Possíveis melhorias futuras da partida online

- [x] **Disposto em 15/12/2026:** duas sessões locais e o movimento visual passaram. Playtest subjetivo de swing, bola/rastro e feedback sonoro foi adiado, pois a captura de áudio não está disponível e o jogo atual foi declarado final.
- [x] **Disposto em 15/12/2026:** Chrome passou nos testes de gesto, volume, silêncio, persistência e encerramento. Edge e Firefox não foram executados e ficam adiados.
- [x] **Concluído:** áudio ambiente por cenário e ausência de música em quadra estão implementados. E2E confirma início após gesto e parada ao sair do treino e multiplayer; a avaliação auditiva continua separada.
- [x] **Descartado em 15/12/2026:** lazy loading e separação de Rapier já foram implementados. Não há orçamento aprovado de bytes ou tempo de carregamento. Manter os resultados e avisos registrados em [e2e-validation.md](e2e-validation.md).

### Diagnostico dos chunks 3D - 2026-12-10

- A pagina inicial esta separada das cenas por carregamento sob demanda: chunk inicial de 230,34 kB (72,80 kB gzip). A cena de treino pesa 4,27 MB (1,64 MB gzip) e e solicitada ao entrar no treino; a tela online permanece em chunk proprio, compartilhando o modulo 3D.
- A causa dominante no treino e `@dimforge/rapier3d-compat`: o pacote compat embute o WebAssembly no modulo JavaScript. O pacote inclui tambem o binario `.wasm`, mas trocar o carregador pode afetar o uso compartilhado no navegador e no servidor Node.js.
- A tarefa de reducao permanece aberta. Proximo passo tecnico: avaliar uma distribuicao/carregador com WebAssembly externo e medir os bundles nos dois ambientes antes de alterar a dependencia. Dividir artificialmente o chunk nao reduziria o total transferido.

### CI Linux para install limpo e verificacoes - 2026-12-10

- Adicionado `.github/workflows/ci.yml`: em pull requests e pushes para `main`, usa Ubuntu, Node.js 24, pnpm 10.32.1 e instala com `pnpm install --frozen-lockfile`; em seguida executa testes, typecheck e build.
- O workflow foi criado, mas ainda nao executou no GitHub. Portanto a validacao real de instalacao Linux, incluindo permissao de links do pnpm, permanece pendente ate o primeiro run remoto.

### E2E multiplayer evoluido para a quadra online - 2026-12-10

- O teste de dois clientes deixou de parar na mensagem antiga de lobby: agora segue ate os dois receberem a tela de partida, verifica placar/controles e espera a confirmacao autoritativa de movimento. A limpeza das duas paginas ocorre tambem em caso de falha.
- O CI agora instala Chromium e executa a suite E2E, guardando `coverage/playwright/` como artefato se houver falha. `pnpm exec playwright test --list --project=chromium` reconheceu os seis cenarios; `pnpm test` passou com 163 testes/35 arquivos e `pnpm typecheck` com 10 tarefas.
- O E2E de runtime ainda nao foi executado nesta maquina para respeitar a restricao de nao iniciar o jogo/servidor local; o CI remoto e o proximo local de execucao.

### Bloqueio observado na VPS HostGator - 2026-12-10

- Confirmados visualmente no painel o produto VPS OCI NVMe 4 e o endereco `143.95.217.57`. A constancia do IP e o sistema operacional ainda nao estao visiveis.
- `Gerenciar` esta desabilitado e o painel sinaliza fatura(s) vencida(s) com possivel interrupcao do servico. Nenhuma transacao financeira foi feita. Provisionamento, deploy e firewall ficam bloqueados ate o painel liberar o gerenciamento.
- Pendencia para o responsavel: conferir e resolver a situacao da conta no painel HostGator e retornar quando o gerenciamento da VPS estiver acessivel. Na retomada, verificar sistema operacional, acesso SSH/chave, dominio e DNS antes de aplicar automacao.

### Acesso administrativo e requisitos restantes da VPS - 2026-12-10

- Inventario HostGator confirmado: Ubuntu 22.04, 2 vCPUs, 4 GB RAM, 100 GB, Sao Paulo, IP `143.95.217.57`, SSH 22022/root; painel indica servidor `Online`.
- Console VNC chega ao prompt Linux, mas exige autenticacao. Existe uma chave publica `fujisys-vps-admin`; a chave privada correspondente nao esta no perfil local. Nao houve alteracao de senha nem tentativa de login no servidor.
- Para continuar sem expor credenciais, escolher uma destas acoes: (a) inserir a senha root diretamente no console VNC pelo navegador, ou (b) aprovar agora a criacao e instalacao de uma chave de deploy dedicada e definir seu destino seguro no CI. Informar tambem o dominio/subdominio que deve resolver para a VPS para configurar HTTPS/WSS.
- Sem esses dados/acessos, nao executar provisionamento remoto, firewall, deploy ou alteracao de SSH. O painel e console permanecem abertos.

### Chave SSH preparada; inclusao no painel falhou - 2026-12-10

- Par Ed25519 exclusivo criado fora do repo com ACL restrita. O painel HostGator rejeitou a inclusao da chave publica com erro generico e continua mostrando apenas a chave antiga ativa; nao foi feita segunda tentativa.
- Para destravar sem revelar credenciais: o responsavel precisa autenticar diretamente no console VNC, no prompt root ja aberto. Depois desse login, continuar a instalacao da chave e o deploy via SSH. Nao compartilhar senha root no chat.

### Acesso SSH pelo usuario de deploy confirmado - 2026-12-11

- O usuario confirmou conexao bem-sucedida pelo Windows com `ssh -o IdentitiesOnly=yes -i "$env:USERPROFILE\.ssh\tennis-game-vps-deploy" -p 22022 tennis-game-vps-deploy@143.95.217.57`.
- O par Ed25519 do desktop existe em `C:\Users\Pichau\.ssh\tennis-game-vps-deploy` e `.pub`. Nunca registrar ou copiar a chave privada no repositorio.
- Uma tentativa desta sessao de abrir SSH terminou antes da autenticacao com `ssh: connect to host 143.95.217.57 port 22022: Permission denied`; nenhum comando remoto foi executado. Para continuar a configuracao, e necessario um terminal SSH com acesso de rede a VPS.
- Ainda nao foi verificado se `tennis-game-vps-deploy` tem sudo. O acesso SSH nao comprova configuracao, firewall, dominio, TLS/WSS, deploy ou health check; todos permanecem pendentes.
- O usuario forneceu a saida de `whoami`, `id`, `hostname` e `/etc/os-release`: Ubuntu 22.04.5, `tennis-game-vps-deploy` pertence ao grupo `sudo`, mas `sudo -n true` retorna `SUDO_REQUIRED`. Nenhuma senha foi compartilhada; comandos administrativos precisarao de senha digitada diretamente no terminal SSH.

- Atualização de ART-REBRAND-004: primeira iteração de fidelidade do uniforme e raquete implementada nos três contextos; manter o item aberto até capturar treino/lobby/online e revisar escala/silhueta contra a referência fornecida pelo usuário.

- Revisão de ART-REBRAND-004 após captura: observado corte da sola pelo plano da quadra, pegada visual deslocada para a ponta do cabo, aro e encordoamento com contraste insuficiente. Correções aplicadas em modelo compartilhado e materiais; aguarda nova captura para fechar proporções e leitura da raquete.

## EP-18 - Publicidade da arena

A versão atual inclui publicidade na arena. Os itens abaixo são possibilidades de melhoria para planejamento futuro. [Plano, dimensões e critérios de referência](arena-marketing.md).

- [x] US-MKT-001 — Implementado em `CourtStands`, compartilhado por `Court` e `OnlineMatchScreen`, com zonas laterais e de fundo no treino e online.
- [x] **US-MKT-002 descartado em 15/12/2026:** não há parceiro, campanha ou entrega de arte aprovada.
- [x] **US-MKT-003 descartado em 15/12/2026:** rotação e transições de campanha são expansão sem parceiro aprovado.
- [x] **US-MKT-004 descartado em 15/12/2026:** cadastro de parceiros e carregamento externo não pertencem ao escopo aceito desta versão.
- [x] **US-MKT-005 consolidado em 15/12/2026** com o aceite do rebrand. Reabrir somente perante uma campanha ou falha visual reproduzível.


## EP-19 - Áudio e ambientação sonora

A versão atual inclui efeitos e torcida com volumes separados, silêncio global persistente, variação por golpe e sons de partida documentados em [e2e-validation.md](e2e-validation.md). Em 18/12/2026, o responsável autorizou uma revisão curta dos cues de poderes e pontuação, mantendo o ambiente atual e sem alterar gameplay.

- [x] **US-AUD-001 consolidado em 15/12/2026:** `playStep()` acompanha mudanças de passada no treino e no online. E2E Chrome observou o início de uma amostra após movimento. Áudio dedicado ao mergulho não foi incluído nesta versão final.
- [x] **US-AUD-002 consolidado em 15/12/2026:** o código mapeia qualidade do golpe, eventos de bola e timbre por tipo de swing. `game-audio.test.ts` cobre os cues e a suíte completa segue registrada em [e2e-validation.md](e2e-validation.md). Novas amostras ficam fora do escopo.
- [x] **US-AUD-003 descartado em 15/12/2026:** variação por superfície, altura e velocidade não está em requisito aprovado. O quique atual usa a amostra existente e a escala de tempo.
- [x] **US-AUD-004 consolidado em 15/12/2026:** o ambiente da arena inicia após gesto, encerra ao sair e a torcida aumenta por fase de ponto/game/set/partida. Vitest e E2E cobrem o mapeamento e o ciclo. A mixagem não foi aprovada por escuta nesta sessão.
- [x] **US-AUD-005 consolidado em 15/12/2026:** `between-sets` e `match-over` usam reações progressivas da torcida, cobertas por `game-audio.test.ts`. Nenhuma amostra foi adicionada.
- [x] US-AUD-006 - Disponibilizar controles independentes para efeitos, ambiente e publico, com opcao de silenciar.
- [x] **US-AUD-007 consolidado em 15/12/2026:** o desbloqueio espera gesto, os controles independentes e mute persistem, e o áudio termina ao sair da arena. Redução de movimento pertence à animação visual. Chrome verificado; Edge e Firefox permanecem sem validação nesta sessão.
- [x] **US-AUD-008 concluído em 15/12/2026:** inventário e licenças dos cinco OGG registrados em [e2e-validation.md](e2e-validation.md). Kenney RPG Audio consta como CC0 e Applause ii como domínio público. Nenhuma biblioteca ou asset novo foi incluído.
- [x] **US-AUD-009 adiado em 15/12/2026:** E2E confirma ciclo e início das amostras no Chrome. Avaliação de mixagem, repetição e qualidade auditiva depende de escuta em navegador, indisponível nesta sessão. Reabrir somente no próximo planejamento com navegador e critério de audição definidos.
- [x] **AUD-010 encerrada em 20/12/2026.** O responsável aceitou a revisão de áudio publicada, sem solicitar novos ajustes.
  - [x] Cues Web Audio distintos adicionados para os cinco poderes e para ponto/game/set/partida; mapeamento e limites de duração/ganho cobertos por `game-audio.test.ts`.
  - [x] Mantidos os sons existentes de Perfect/Good/Miss e a ambiência de torcida. Nenhum asset ou dependência nova.
  - [x] Volume, distinção dos efeitos e emenda do loop aceitos pelo responsável. Não houve nova sessão de escuta técnica.

- [x] **AUD-011 — ambientação e efeitos de partida, solicitado em 19/12/2026:** reforçada a ambiência de público já licenciada, mantidos aplausos por ponto/game/set/partida, rebatida Perfect combina amostra de impacto e destaque tonal, e cada ponto recebe apito sintético de arbitragem. Web Audio usa síntese e os arquivos existentes; nenhuma dependência ou asset de terceiros foi adicionado. Mapeamento e limites têm cobertura unitária. Aceite consolidado em AUD-010.

- [x] **AUD-012 — Sons da quadra e das ações dos poderes.** O ambiente estéreo começa no treino e na partida após o gesto de entrada. A rebatida perfeita, o erro e o contato da raquete adversária têm sons próprios. O apito acompanha cada ponto confirmado, inclusive os que encerram game, set ou partida. A torcida reage após o apito com intensidade crescente.
  - [x] Diferenciar preparação e voo de Curve Shot, ativação e transferência de Poison Shot, recuperação, deslocamento do Flash Dash e relógio de Time Slow com o ambiente desacelerado.
  - [x] Cobrir no Chrome a saída durante Time Slow e a sequência de saque com curva, contato remoto e pontuação em duas sessões.
  - [x] Após o relato de zumbido, substituir o fundo contínuo de vozes por brisa leve com quatro murmúrios espaçados. A nova faixa ficou cerca de 7 dB mais baixa.
  - [x] Em 20/12, reduzir mais o vento e alternar conversas distantes sem idioma identificável. Tocar uma reação de surpresa discreta da torcida quando o jogador acerta uma bola com poder ou mergulho.
  - [x] Sobrepor falas de quatro grupos na arquibancada para criar um murmúrio coletivo discreto durante a partida.
  - [x] Nova mixagem aceita no encerramento de AUD-010.

### Tarefas de pesquisa e integracao

- TASK-AUD-001: mapear bibliotecas de audio compatíveis com navegadores e Three.js, avaliando Web Audio API, Howler.js e alternativas mantidas.
- TASK-AUD-002: comparar acervos de efeitos gratuitos e comerciais pela licenca, atribuicao, redistribuicao e uso em jogo publicado.
- TASK-AUD-003: definir catalogo de eventos, prioridades, variacoes, volumes, atenuacao e limitacao de repeticoes.
- TASK-AUD-004: prototipar selecao de efeitos existentes para passos, raquete, quique, rede, publico e aplausos, sem produzir sons originais.
- TASK-AUD-005: documentar origem, licenca, atribuicao e processo de atualizacao de cada arquivo incorporado.

## EP-20 — Salto e cores na partida online

- [x] **MOV-ONLINE-001 — salto autoritativo:** Espaço envia `jump` somente durante o ponto; o servidor verifica chão e Stamina, integra o arco com a gravidade configurada, replica a altura e a usa na janela vertical de contato. Mergulho continua indisponível online. Unidade cobre custo, bloqueio no ar e aterrissagem; E2E verifica salto em ambas as telas.
- [x] **CHR-ONLINE-001 — cor escolhida no lobby:** opções azul/vermelha, seleção guardada pelo servidor e replicada aos dois clientes. A mesma cor é permitida quando escolhida pelos dois usuários. E2E verifica a mesma associação de jogador/cor nos dois clientes antes e durante a partida.
- [x] **UX-034 — prévia animada da cor:** o seletor mostra apenas a miniatura 3D do personagem e as amostras de cor; o mesmo modelo Bean gira 360° em sete segundos, atualiza a cor sem recriar a cena e respeita movimento reduzido. O teste automatizado verifica que a prévia acompanha a escolha local. O responsável aceitou o visual atual.
- Publicado na HostGator com a PR #9, release `20261220140841`.

## EP-21 — Cinco poderes e prontidão do convidado

- [x] **ABL-002 / DEC-ABL-017:** todos os cinco poderes ficam equipados ao mesmo tempo; teclas 1–5 reordenáveis; sem opção de desligar poderes. Custos, cooldowns e regras permanecem inalterados. Loadout, slots e configuração são validados pelo servidor; protocolo atualizado para v2.
- [x] **UX-035 / DEC-UX-035:** convidado não fica pronto automaticamente e recebe somente a ação **Estou pronto**; ao confirmar, a ação some. Início continua exclusivo do anfitrião e a frase genérica de espera foi removida.
- [x] **UX-035:** seletor de cor usa toda a largura do cartão, com as opções em coluna ao lado da miniatura 3D.
- [x] Testes unitários e documentação atualizados; Vitest 207/207, typecheck 10/10, build 6/6 e E2E multiplayer Chromium 11/11. O E2E ativa Poison Shot pela tecla 5 nos dois clientes. `local-rooms.spec.ts` executou sem cenários por exigir `LOCAL_MATCH_PROBE` e script de carga específicos; ver [registro](e2e-validation.md).
- Publicado com a PR #9 e verificado em produção. Consulte o [registro de validação](e2e-validation.md).
