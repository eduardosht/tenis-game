# Tennis Duel v1.0

Jogo web arcade 3D privado entre dois amigos. A primeira fatia jogável está focada no **treino local individual**, para validar movimento, timing, golpes e física antes do multiplayer.

Os valores usados nesta versão são defaults provisórios e editáveis, autorizados para teste manual. Eles não representam balanceamento aprovado. A partida online, o placar completo e os poderes ainda não estão disponíveis.

## Requisitos locais

- Node.js 24
- pnpm 10.32.1
- Navegador desktop com WebGL 2

O arquivo `pnpm-lock.yaml` ainda não foi gerado porque a instalação de dependências depende do acesso ao registro npm. Não há garantia de instalação até esse arquivo ser criado e auditado.

## Executar

```sh
pnpm install
pnpm dev
```

Abra `http://localhost:5173`, selecione **Entrar no treino** e aguarde a contagem de 3 segundos. O comando de desenvolvimento compila os pacotes compartilhados antes de iniciar a aplicação web e o servidor local. O servidor Colyseus permanece sem salas de jogo.

## Controles do treino

| Ação | Controle |
|---|---|
| Mover | `W`, `A`, `S`, `D` |
| Correr | `Shift` + movimento |
| Carregar e rebater | Segure o botão esquerdo do mouse e solte |
| Smash | Botão direito do mouse |
| Mirar | Mova o mouse sobre a quadra |
| Ajustar velocidade do lançador | Controle deslizante no painel |
| Alternar stamina infinita | Caixa de seleção no painel |

O painel lateral pode ser recolhido. A interface mostra bolas lançadas, rebatidas, erros e percentual de acertos. Consulte [o roteiro de validação manual](docs/08-planning/manual-playtest.md) para uma sequência de teste e para os limites desta versão.

## Verificações

```sh
pnpm test
pnpm typecheck
pnpm build
```

Esses comandos só podem ser avaliados depois que `pnpm install` concluir. A ausência de `pnpm-lock.yaml` e de dependências instaladas precisa ser resolvida antes de considerar os resultados reproduzíveis.

## Estrutura

- `apps/web`: React, TypeScript, Vite e React Three Fiber; entrada do treino local e cena 3D.
- `apps/game-server`: processo Node.js/TypeScript com transporte Colyseus e endpoint de saúde, ainda sem salas.
- `packages/game-core`: movimento local, mira, timing, velocidade de golpe e trajetória.
- `packages/game-physics`: Rapier e criação do mundo de treino.
- `packages/game-config`: parâmetros provisórios concentrados em `src/training.ts`.
- `packages/game-protocol`: formatos iniciais de mensagens multiplayer.
- `docs/`: requisitos, arquitetura, decisões e roteiro de validação.

## Documentação do projeto

- [Matriz de requisitos](docs/00-governance/requirements-matrix.md)
- [Pendências](docs/00-governance/open-questions.md)
- [Registro de decisões](docs/00-governance/decision-log.md)
- [Arquitetura](docs/05-architecture/system-architecture.md)
- [Stack tecnológica](docs/05-architecture/technology-stack.md)
- [Roadmap](docs/08-planning/roadmap.md)
- [Backlog](docs/08-planning/backlog.md)
- [Validação manual](docs/08-planning/manual-playtest.md)
- [Instruções para agentes](AGENTS.md)

O código é proprietário. Licenças das dependências transitivas ainda precisam de auditoria com o lockfile.
