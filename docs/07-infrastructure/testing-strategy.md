# Estratégia de testes — RECOMMENDED

Vitest: regras, recursos, poderes, contratos e física; Playwright: dois contextos de navegador, convite, lobby, partida, reconexão, abandono, revanche e treino; Artillery: 10 salas com 20 jogadores e comandos realistas. Medir duração de tick, memória, tráfego, latência e erros; critérios numéricos além dos aprovados são TBD. Testar Chrome, Edge e Firefox; medir 30 FPS em hardware de referência a definir. Testar ausência de dados privados no tráfego do rival. Simular perda de conexão, latência e jitter.

## Evidência da fundação técnica - 2026-12-04

- **Passou:** `docker compose config` validou a configuração dos serviços web e game-server.
- **Smoke checks executados:** Node.js 24 executou diretamente o validador de entrada e o handler HTTP de saúde. Passaram: payload válido aceito, `playerId` fornecido pelo cliente rejeitado, valor infinito rejeitado e `GET /health` respondendo HTTP 200 com JSON esperado. Isso não substitui a suíte Vitest.
- **Vitest não executado:** `pnpm test` falhou porque as dependências locais não estão instaladas. A tentativa de gerar o lockfile foi bloqueada por `ENOTFOUND` ao acessar `registry.npmjs.org`.
- **Typecheck e build não executados:** `pnpm typecheck` e `pnpm build` falharam antes de iniciar as tarefas porque o executável local `turbo` não está instalado; nenhum `tsc` foi executado.
- **Build Docker não executado:** `docker compose build` inicialmente falhou ao abrir `C:\Users\Pichau\.docker\buildx\.lock`; na repetição com configuração temporária no diretório temporário, o Docker Engine não estava disponível (`//./pipe/docker_engine` ausente).
- **Pendência:** gerar `pnpm-lock.yaml`, concluir a auditoria das dependências transitivas e então executar Vitest, typecheck, build e build Docker. Nenhum desses itens está marcado como aprovado.

## Evidência da prova de Rapier - 2026-12-04

- **Implementado, não verificado:** pacote isolado `packages/game-physics`, passo configurado em 1/120 s, validação finita de gravidade e teste de CCD com geometria sintética.
- **Instalação bloqueada:** `pnpm install --lockfile-only` falhou com `EPERM` ao tentar criar link simbólico para registrar o projeto no armazenamento pnpm. A tentativa com armazenamento em `C:\workspace` teve o mesmo resultado.
- **Testes não executados após esta alteração:** não há Vitest instalado; o teste da prova não está aprovado. Não foram executados typecheck ou build do pacote.
