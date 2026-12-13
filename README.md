# Tennis Duel

Jogo web arcade de tênis 3D para desktop, com treino local e partidas privadas para dois jogadores.

## Estado atual

A árvore contém o rebrand da home, criação e entrada de salas, lobby e quadra, treino com saque e partida contra robô, animações do mascote, placar de jogo e publicidade rotativa Tennis Duel / Anuncie Aqui. O treino é jogável. O multiplayer tem uma primeira implementação autoritativa e ainda precisa de validação integrada com duas sessões.

Continuam em desenvolvimento a validação de gameplay e animações, o balanceamento dos cinco poderes, seleção de sons com licenças adequadas, revisão de desempenho e operação do servidor. Veja [o guia de retomada](docs/START-HERE.md) para estado e próximos passos.

## Ambiente

- Node.js 24
- pnpm 10.32.1
- Navegador desktop com WebGL 2

## Executar

```sh
pnpm install
pnpm dev
```

Abra `http://localhost:5173`. Os comandos de verificação e a ordem para continuar estão em [START-HERE](docs/START-HERE.md).

## Documentos

- [Índice da documentação](docs/README.md)
- [Backlog ativo](docs/08-planning/backlog.md)
- [Roadmap](docs/08-planning/roadmap.md)
- [Requisitos](docs/00-governance/requirements-matrix.md)
- [Arquitetura](docs/05-architecture/system-architecture.md)
- [Direção visual](docs/03-art-direction/art-bible.md)
- [Infraestrutura de produção](docs/07-infrastructure/production-and-migration-guide.md)

O código do jogo é proprietário. Verifique as licenças de dependências e assets antes da distribuição.
