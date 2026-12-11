# Tennis Duel v1.0

Jogo web arcade 3D privado entre dois amigos. O protótipo de treino local foi validado inicialmente; a fatia de partida online já integra lobby privado, convite, movimento e simulação autoritativos, física da bola, pontuação e tela multiplayer.

**Estado do produto:** a partida online segue em desenvolvimento e ainda depende de validação conectada com dois clientes e de publicação/configuração do servidor. Poderes especiais, sons ambientais, revisão visual final, balanceamento e otimização dos recursos 3D continuam pendentes. Os valores físicos e de movimento são defaults provisórios, editáveis, e não representam balanceamento aprovado.

## Requisitos locais

- Node.js 24
- pnpm 10.32.1
- Navegador desktop com WebGL 2

O `pnpm-lock.yaml` registra as dependências diretas de Rapier compatível e Playwright. A instalação limpa ainda precisa ser validada em um ambiente com acesso ao registro npm; a auditoria completa das dependências transitivas também continua pendente. As licenças diretas de Rapier compatível e Playwright foram verificadas como Apache-2.0.

## Executar

```sh
pnpm install
pnpm dev
```

Abra `http://localhost:5173`, selecione **Entrar no treino** e aguarde a contagem de 3 segundos. O comando de desenvolvimento compila os pacotes compartilhados antes de iniciar a aplicação web e o servidor local. O servidor Colyseus registra a sala privada `match`; use **Jogar com um amigo** para criar uma sala, compartilhar o convite ou entrar pelo link.

## Controles do treino

| Ação | Controle |
|---|---|
| Mover | `W`, `A`, `S`, `D` |
| Correr | `Shift` + movimento |
| Saltar | `Espaço` (consome stamina) |
| Mergulhar e tentar devolução rasteira | `F` + direção opcional com `W`, `A`, `S`, `D` (consome stamina, executa um golpe automático para bolas baixas ao alcance e exige recuperação) |
| Carregar e rebater | Segure o botão esquerdo do mouse e solte |
| Smash | Segure o botao direito para carregar e solte para golpear |
| Mirar | Mova o mouse sobre a quadra |
| Ajustar velocidade do lançador | Controle deslizante no painel |
| Alternar stamina infinita | Caixa de seleção no painel |

Ao segurar qualquer botao de golpe, um medidor circular acompanha o personagem e indica a forca; soltar executa o golpe. O painel lateral pode ser recolhido. A interface mostra bolas lançadas, rebatidas, erros e percentual de acertos. Consulte [o roteiro de validação manual](docs/08-planning/manual-playtest.md) para uma sequência de teste e para os limites desta versão.

## Verificações

```sh
pnpm test
pnpm typecheck
pnpm build
pnpm test:e2e
```

`pnpm test:e2e` executa o fluxo real do treino no Chromium. Instale os navegadores com `pnpm exec playwright install chromium firefox msedge` e use `pnpm test:e2e:matrix` para validar a matriz de desktop. Consulte [a estratégia de testes](docs/08-planning/testing-strategy.md).

Esses comandos precisam ser executados depois que `pnpm install` concluir. Não considere os testes reproduzíveis enquanto a instalação estiver incompleta.

## Estrutura

- `apps/web`: React, TypeScript, Vite, treino 3D e tela de lobby; SDK Colyseus 0.18.10 embutido em `public/vendor` com licença MIT ao lado.
- `apps/game-server`: processo Node.js/TypeScript com transporte Colyseus, sala privada de lobby para dois jogadores e endpoint de saúde.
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
- [Referencia de camera e movimento](docs/03-art-direction/gameplay-camera-and-motion-reference.md)
- [Backlog](docs/08-planning/backlog.md)
- [Validação manual](docs/08-planning/manual-playtest.md)
- [Instruções para agentes](AGENTS.md)

O código é proprietário. Licenças das dependências transitivas ainda precisam de auditoria com o lockfile.
