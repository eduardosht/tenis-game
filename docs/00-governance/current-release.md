# Estado da versão atual

**Atualizado em 22/12/2026, horário de Brasília.** O [Tennis Duel](https://tennis.wezoa.com.br/) está no release web `20261222211804` (UTC). A [revisão b78661e](https://github.com/eduardosht/tenis-game/commit/b78661e1b62869f1cf7948d646df6843c1212c00) suaviza a corrida local e a trajetória da bola entre atualizações de rede. O servidor de partidas e o monitor permaneceram ativos. [Validação e reversão](../08-planning/e2e-validation.md#publicação-20261222211804).

O release anterior foi `20261221230844` (UTC). O [jogo](https://github.com/eduardosht/tenis-game/commit/9fabe81d77cbf3a1d6257305e9602468c67ec65e) e a [configuração do monitor](https://github.com/eduardosht/tenis-game/commit/bcaccc69fb2d4b9347f77820ecd7620d6aefcdeb) estão na `main`. O placar exibe o ping dos dois jogadores. A atualização inclui a mão no saque, o segundo quique, a marca de queda fixa, a qualidade adaptativa e o painel local opcional [com estatísticas](https://tennis.wezoa.com.br/?stats). O [monitor de picos](../07-infrastructure/operations.md#coleta-contínua-na-vps) está ativo na VPS. [Validação e reversão](../08-planning/e2e-validation.md#publicação-20261221230844).

A `main` inclui as melhorias de quadra, personagens, abertura, menus e jogo online das versões anteriores. As fontes em produção foram conferidas contra o arquivo local do release anterior antes da integração em `550ad2f`.

## Publicações anteriores

O release `20261221221030` levou o sacador para trás da linha de fundo no online, no treino de saque e no lançamento do robô. [Validação e reversão](../08-planning/e2e-validation.md#publicação-20261221221030).

O release `20261221213024` incluiu saque online, indicadores de força e resultado, modais e correções de sincronização. [Evidências e reversão](../08-planning/e2e-validation.md#publicação-20261221213024).

O responsável aprovou e o [site do Tennis Duel](https://tennis.wezoa.com.br/) recebeu o release estático `20261221005046` (ID em UTC). Foram publicados o novo smash da abertura, a suavização dos movimentos da torcida, o treino sem o título e a nova barra de poderes. O servidor permaneceu ativo em `fb3c35f`. [Validação em produção](../08-planning/e2e-validation.md#publicação-20261221005046).

Após aprovação do responsável, o [site do Tennis Duel](https://tennis.wezoa.com.br/) passou a servir o release estático `20261221002704` (ID em UTC). Inclui a abertura a 60 fps, as melhorias visuais dos jogadores e da quadra, a paralaxe do menu e das salas e as novas respostas dos botões. O servidor permanece ativo em `fb3c35f`, sem reinicialização. [Validação em produção](../08-planning/e2e-validation.md#publicação-20261221002704).

A [PR #9](https://github.com/eduardosht/tenis-game/pull/9) foi integrada à `main` como `fb3c35fe672a77705886866ce01ddd98cded9e87` e publicada em 20/12/2026 na HostGator como release `20261220140841`.

### Decisão do responsável

O responsável aprovou a publicação após a revisão do tema claro dos avisos de erro. O rebrand permanece concluído.

### Trabalho publicado na PR #9

O jogo recebeu salto online, cores sincronizadas, confirmação do convidado e cinco poderes equipados com demonstrações e atalhos reordenáveis. A abertura animada, a modelagem dos personagens, a música do menu e do lobby, os efeitos de partida e de navegação e os novos avisos de erro estão em produção. A simulação e a Stamina continuam sob autoridade do servidor.

O [CI #59 da PR](https://github.com/eduardosht/tenis-game/actions/runs/50633170068) e o [CI #60 da main](https://github.com/eduardosht/tenis-game/actions/runs/50634300206) passaram nos 213 testes, nas dez tarefas de verificação de tipos, nas seis de build, na verificação de saúde e nos 40 cenários do Chromium.

O [site](https://tennis.wezoa.com.br/) e a [API de partidas](https://matches.wezoa.com.br/health) responderam HTTP 200. Os quatro cenários no Chrome em produção passaram. Foram verificados a abertura com transição para o menu, os avisos de nick e convite, os cinco vídeos de habilidades e uma partida privada com dois clientes, incluindo cores, movimento, salto, gasto de Stamina, poderes, reconexão e saída.

## Histórico do código e da validação

O código base do jogo declarado final está no commit `6621d86` (`feat: P1 — Multiplayer + P2 — Áudio`, de 13/12/2026). A revisão de documentação `089c98c` e o plano de encerramento `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b` preservam esse estado. A revisão de 18/12, PR [#6](https://github.com/eduardosht/tenis-game/pull/6), adicionou um cursor monotônico para evitar recuo visual quando snapshots remotos chegam atrasados. A PR [#7](https://github.com/eduardosht/tenis-game/pull/7) introduziu a Stamina única, o modal de controles e a suavização visual do adversário.

Em 16/12/2026, a [execução remota #27](https://github.com/eduardosht/tenis-game/actions/runs/49932234017), no commit `170117c`, passou todos os gates Linux, com 28/28 E2E. A [execução #28](https://github.com/eduardosht/tenis-game/actions/runs/49934063907) terminou em 27/28 por um contador de retorno do robô não relativo ao rally atual; a correção passou na [execução #29](https://github.com/eduardosht/tenis-game/actions/runs/49936981932), que passou 28/28 E2E em 8,2 minutos. A execução #29 também passou instalação, Vitest (190/190), typecheck (10/10), build (6/6), Chromium e health. A [execução #30](https://github.com/eduardosht/tenis-game/actions/runs/49938757555) terminou em 27/28 E2E no mergulho; o trace mostrou uma bola apoiada no chão ser tratada como descendente. A correção alinha a janela à altura prevista, queda real e alcance configurado. A [execução #31](https://github.com/eduardosht/tenis-game/actions/runs/49941414281), no SHA `c38681f`, passou todos os gates Linux: instalação, Vitest (190/190), typecheck (10/10), build (6/6), Chromium, health e 28/28 E2E em 7,7 minutos. Health: 40 requisições, p50 6,85 ms, p95 20,50 ms e máximo 42,36 ms. O cenário de mergulho corrigido passou em 5/5 local e não altera gameplay. Na revisão final, o [CI #32](https://github.com/eduardosht/tenis-game/actions/runs/49943068356) passou na PR `b7db63d9e78d52bc714d14a3b9c73029ac49ec11` (Vitest 190/190, typecheck 10/10, build 6/6, health e E2E Chromium 28/28). Após o merge, o [CI #33](https://github.com/eduardosht/tenis-game/actions/runs/49944603687) passou os mesmos gates na `main`, SHA `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b`; health do runner: 40 requisições, p50 4,01 ms, p95 13,28 ms, máximo 39,48 ms.
Em 17/12, a PR #4 passou no [CI #38](https://github.com/eduardosht/tenis-game/actions/runs/50187379681) e o merge passou no [CI #39 da `main`](https://github.com/eduardosht/tenis-game/actions/runs/50188970275): Vitest 194/194, typecheck 10/10, build 6/6, health e 28/28 E2E Chromium. Health: 40 requisições, p50 5,35 ms, p95 23,68 ms e máximo 47,69 ms.

Em 18/12, a PR #6 passou no [CI #41](https://github.com/eduardosht/tenis-game/actions/runs/50284821289) e o merge passou no [CI #42 da `main`](https://github.com/eduardosht/tenis-game/actions/runs/50286341596): Vitest 195/195, typecheck 10/10, build 6/6, health e 28/28 E2E Chromium. Health: 40 requisições, p50 7,17 ms, p95 19,21 ms e máximo 55,66 ms.

Em 19/12/2026, a PR #7 passou no [CI #54](https://github.com/eduardosht/tenis-game/actions/runs/50501257954) e o merge passou no [CI #55 da `main`](https://github.com/eduardosht/tenis-game/actions/runs/50503927076): 201/201 testes, typecheck 10/10, build 6/6, health e E2E Chromium 29/29.

## Implantação

O servidor, o pacote de física e o site foram atualizados em conjunto. O monitor de desempenho usa systemd e logrotate e continua ativo independentemente do processo do jogo.

### Publicações anteriores

O release `20261221221030` levou o sacador para trás da linha de fundo no online, no treino de saque e no lançamento do robô. [Validação e reversão](../08-planning/e2e-validation.md#publicação-20261221221030).

Após o release `20261218114241`, o frontend público retornou HTTP 200 e o endpoint público de health respondeu OK. O E2E de dois clientes passou contra a produção: criar sala, entrar pelo convite, iniciar, movimentar e sair sem falso erro. O teste direcionado de interpolação com snapshots atrasados também passou na produção. Durante o restart, a primeira sondagem local encontrou a porta ainda indisponível; o retry do script confirmou `/health` OK antes de informar o release.

Após o release `20261219152839`, a página `https://tennis.wezoa.com.br/` retornou HTTP 200 e `https://matches.wezoa.com.br/health` respondeu `{"status":"ok"}`. O build remoto terminou e o serviço ficou ativo no SHA `bc3e968f5193b184a82db0b76b1d5e8e7ccaff67`. Esses checks confirmam a publicação e a saúde do servidor; a fluidez da pose adversária em uma partida online aguarda playtest manual do responsável.

A matriz mantém Hostinger como requisito aprovado no planejamento original. A publicação HostGator é o estado operacional atual.

## Poderes e cooldowns

Os valores finais desta versão são definidos no código em `packages/game-config/src/training.ts`, no objeto `abilityRules`. O servidor e a interface importam essa configuração compartilhada.

Os poderes consomem percentuais da única barra de Stamina.

| Poder | Cooldown |
|---|---:|
| Time Slow | 20 segundos |
| Curve Shot | 10 segundos |
| Recovery | 10 segundos |
| Flash Dash | 10 segundos |
| Poison Shot | 10 segundos |

O cooldown de 20 segundos que aparece na decisão histórica `DEC-ABL-004` foi substituído pelos valores acima para esta versão. O comportamento documentado de cada poder está em `docs/02-game-design/ability-design-decisions.md`.

## Backlog e validação

Em 20/12/2026, os quatro cenários de produção passaram também no Firefox 159. Uma sessão no Firefox e outra no Chrome, no mesmo Mac, confirmaram as cores, os movimentos, os saltos dos dois jogadores e o Time Slow. O placar permaneceu legível com uma pequena diferença de transparência no Firefox.

O responsável encerrou o [backlog](../08-planning/backlog.md) e aceitou a mixagem, a fluidez e os vídeos atuais. Edge, teste em redes e equipamentos separados e rollback integral foram dispensados sem execução. Consulte o [registro dos testes](../08-planning/e2e-validation.md) e o [roteiro de comparação](../08-planning/manual-playtest.md).
