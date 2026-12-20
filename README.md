# Tennis Duel

Jogo web arcade de tênis 3D para desktop, com treino local e partidas privadas para dois jogadores.

## Estado da versão atual

A página inicial da branch local abre com uma troca de sete golpes dos Beans em 8,6 segundos. O smash final revela o menu. Use **Pular** ou Esc para ir direto ao menu. Os links de convite e a preferência por movimento reduzido levam direto à tela de destino.

O menu e a sala de espera têm música instrumental em loop. Ajuste **Música do menu e lobby** nas opções da tela inicial. Se o navegador bloquear o áudio automático, clique ou pressione uma tecla. A música pausa no treino e na partida online.

A versão publicada e o rebrand estão aceitos. A branch `codex/online-jump-colors-audio` trata ajustes posteriores de salto online, cor do personagem, áudio e lobby: os cinco poderes ficam equipados em toda partida (teclas 1–5), o convidado confirma prontidão manualmente e o seletor de cor ocupa toda a largura com as opções em coluna. Esta revisão está em validação e ainda não foi publicada. Custos, cooldowns, efeitos e autoridade do servidor permanecem iguais.

A versão atual da `main` foi publicada na HostGator. Consulte o [estado da versão atual](docs/00-governance/current-release.md) para o commit, release e validações da implantação.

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
