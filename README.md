# Tennis Duel

Jogo web arcade de tênis 3D para desktop, com treino local e partidas privadas para dois jogadores.

## Estado da versão atual

A cada acesso ou recarga da página inicial, o jogo carrega a abertura de 9,6 segundos a 60 fps. A torcida acompanha sete golpes dos Beans e o smash final revela o menu. Use **Ativar som** durante o carregamento para ouvir a trilha desde o início. **Pular** ou Esc leva direto ao menu, inclusive durante o download. Convites e a preferência por movimento reduzido levam direto à tela de destino.

O menu e a sala de espera têm música instrumental em loop. Ajuste **Música do menu e lobby** nas opções da tela inicial. Se o navegador bloquear o áudio automático, clique ou pressione uma tecla. A música pausa no treino e na partida online.

O sacador começa atrás da linha de fundo. No online, pode mirar e carregar o saque, e volta a se mover após o contato. No treino de saque, pode ajustar a posição atrás da linha antes de iniciar a animação.

Na partida online, os dois jogadores veem as cores escolhidas no lobby e podem saltar. Os cinco poderes ficam equipados em toda partida. No lobby é possível assistir às demonstrações e reordenar os atalhos de 1 a 5. O convidado confirma a prontidão antes de o anfitrião iniciar.

O placar online mostra o ping de cada jogador. Verde indica menos de 100 ms, amarelo de 100 a 199 ms e vermelho a partir de 200 ms. Para investigar travamentos, acrescente `?stats` à página inicial ou `&stats` ao convite antes de entrar. Consulte o [roteiro de monitoramento da VPS](docs/07-infrastructure/operations.md#coleta-contínua-na-vps).

[Jogue o Tennis Duel](https://tennis.wezoa.com.br/) ou consulte o [estado da versão atual](docs/00-governance/current-release.md) para conferir a publicação na HostGator e as validações.

## Ambiente

- Node.js 24
- pnpm 10.32.1
- Navegador desktop com WebGL 2

## Executar

```sh
pnpm install
pnpm dev
```

Abra `http://localhost:5173`. O [guia de retomada](docs/START-HERE.md) explica o ambiente local e aponta os documentos de referência.

## Documentos

- [Índice da documentação](docs/README.md)
- [Backlog de melhorias futuras](docs/08-planning/backlog.md)
- [Estado da versão atual](docs/00-governance/current-release.md)
- [Roadmap de referência](docs/08-planning/roadmap.md)
- [Requisitos](docs/00-governance/requirements-matrix.md)
- [Arquitetura](docs/05-architecture/system-architecture.md)
- [Direção visual](docs/03-art-direction/art-bible.md)
- [Infraestrutura de produção](docs/07-infrastructure/production-and-migration-guide.md)

O contrato multiplayer atual usa `protocolVersion: 2`; os cinco poderes ficam equipados em toda partida online e usam as teclas 1–5. Veja [requisitos aprovados](docs/00-governance/requirements-matrix.md), [decisões](docs/00-governance/decision-log.md) e [contrato multiplayer](docs/06-multiplayer/game-protocol.md).

O código do jogo é proprietário. Verifique as licenças de dependências e assets antes da distribuição.
