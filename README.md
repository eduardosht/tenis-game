# Tennis Duel

Jogo web arcade de tênis 3D para desktop, com treino local e partidas privadas para dois jogadores.

## Estado da versão atual

A versão publicada e o rebrand estão aceitos. Uma solicitação posterior está implementada e em revisão na branch `codex/audio-feedback`: animação visual do adversário, guia de controles e uso de Stamina como recurso único para movimentos, golpes e poderes. Essa revisão não altera autoridade do servidor, física ou cooldowns, e ainda não está publicada. A revisão de áudio dos poderes e da pontuação continua registrada no backlog.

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

O código do jogo é proprietário. Verifique as licenças de dependências e assets antes da distribuição.
