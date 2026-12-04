# Build jogável para validação manual

## Escopo desta entrega

Esta build serve para experimentar uma sessão individual na quadra 3D. Ela reutiliza o Game Core e a física Rapier para movimento, colisões e golpes. Os defaults ficam centralizados em `packages/game-config/src/training.ts` e foram autorizados para teste como provisórios e editáveis; nenhum deles aprova o balanceamento final.

Requisitos diretamente exercitados nesta etapa: PRD-004, PRD-005, PRD-010; MOV-001 a MOV-005 e MOV-007 a MOV-010; SHT-001, SHT-003 a SHT-010; PHY-002, PHY-004 e PHY-005; TRN-001 a TRN-004, TRN-006 e TRN-008; ART-004, ART-009, ART-012, ART-015 e ART-017; UX-005 e UX-016.

## Iniciar

Na raiz do repositório:

```sh
pnpm install
pnpm dev
```

Abra `http://localhost:5173`, entre no treino e aguarde a contagem inicial. Para finalizar a sessão, use **Menu** no topo da tela.

O Vite usa o carregador nativo de configuração do Node.js 24 e mantém o cache em `.vite/web`, fora de `node_modules`. O servidor Colyseus inicia com o registro de salas vazio, conforme o escopo desta versão. A física usa `@dimforge/rapier3d-compat` 0.21.0 e aguarda sua inicialização WebAssembly antes de criar o mundo.

## Roteiro

1. Na tela inicial, confirme que o acesso disponível é o treino local.
2. Entre no treino. A contagem deve começar em 3 e o lançador deve iniciar sozinho.
3. Use `W`, `A`, `S`, `D` para se deslocar. Tente as diagonais, corra com `Shift` e confirme que o mascote não atravessa a rede nem sai dos limites definidos.
4. Mova o mouse sobre a quadra para alterar a mira. A mira é mantida somente no lado adversário.
5. Segure o botão esquerdo e solte para iniciar o golpe. Varie o instante da soltura para observar `Perfeito`, `Bom` e erros no contato.
6. Use o botão direito quando a bola estiver próxima para tentar o smash.
7. Recolha e reabra o painel. Ajuste a velocidade do lançador entre os extremos do controle e confirme que a bola continua sendo lançada.
8. Desative **Stamina infinita**, corra com movimento, deixe a barra regenerar e faça um golpe carregado para perceber o efeito provisório da stamina na potência.
9. Confirme que o resumo de bolas, rebatidas, erros e percentual muda. Saia ao menu e entre novamente para verificar que a sessão reinicia.

## Testes automatizados relacionados

- `packages/game-config/src/training.test.ts`: defaults provisórios e limite do controle de velocidade.
- `packages/game-core/src/training.test.ts`: normalização, limites da quadra, movimento, stamina, mira, timing, potência, limite de velocidade e trajetória balística.
- `packages/game-physics/src/ccd.test.ts`: passo de física e prevenção de atravessamento por objeto rápido.
- `packages/game-physics/src/training-world.test.ts`: passo de 120 atualizações por segundo e contato do sensor de raquete com a bola.
- `apps/web/src/game/training-setup.test.ts`: alcance do alvo do lançador nas velocidades mínima e máxima.
- `apps/web/src/game/training-store.test.ts`: estatísticas e controles do treino.

Execute `pnpm test`, `pnpm typecheck` e `pnpm build` depois de instalar as dependências. Registre aqui os resultados reais antes de considerar a build verificada.

### Execução neste ambiente — 2026-12-04

- Smoke checks do Game Core e de `game-config`, executados com o modo de remoção de tipos do Node.js 24: passaram para movimento, stamina, mira, limite de velocidade, validação do lançador e alcance nos extremos da faixa.
- Verificação sintática com `node --experimental-strip-types --check` em 11 arquivos TypeScript de código e teste: passou.
- `pnpm install` com as opções padrão: bloqueado por `EPERM` ao tentar criar um link simbólico do projeto para o armazenamento de pacotes fora da área gravável.
- Nova tentativa com armazenamento local e cópia hoisted: bloqueada por `ENOTFOUND registry.npmjs.org`; o arquivo de lock e `node_modules` não foram criados.
- `pnpm dev`: executado, mas bloqueado porque o Turborepo não está instalado.
- `pnpm test`: executado, mas bloqueado; o comando Vitest não está instalado.
- `pnpm typecheck` e `pnpm build`: executados, mas bloqueados; Turborepo não está instalado.
- Validação no navegador: não executada neste ambiente sem as dependências.

Os itens bloqueados não são considerados aprovados. Repetir as verificações depois de instalar as dependências em um ambiente com acesso ao registro npm.

### Revalidação da inicialização - 2026-12-04

- Smoke check do Colyseus com `rooms: {}`: passou; a configuração não lança a exceção de registro de salas vazias.
- Smoke check do Vite com o plugin React e cache fora de `node_modules`: a página e `src/main.tsx` responderam com status 200.
- `pnpm dev` completo após essas alterações: não executado. O clone fornecido está somente para leitura neste ambiente; a instalação offline em uma cópia gravável também foi bloqueada pela permissão de criar links simbólicos do pnpm. Revalidar localmente após atualizar o clone.

### Correção do congelamento do treino - 2026-12-04

- O Chrome em modo headless reproduziu erros não tratados durante `world.step()`: o Vite servia o WebAssembly do pacote Rapier padrão como um arquivo, deixando as funções WebAssembly indisponíveis. Isso interrompia o ciclo de quadros antes de atualizar a contagem e o movimento.
- A física agora usa o pacote oficial compatível com bundlers, na mesma versão Rapier 0.21.0, e compartilha uma inicialização aguardada antes de construir mundos. Foi adicionado um teste de regressão para executar o primeiro passo físico.
- A suíte Vitest e a validação do navegador após a correção ainda não foram executadas neste ambiente. Depois de atualizar o clone, rode `pnpm install`, `pnpm test` e `pnpm dev`.

## Limites conhecidos

- Não há dois jogadores, salas, placar de tênis, saque, regras de game/set, reconexão ou validação no servidor.
- Não há poderes, energia especial, troca de poderes nem cooldowns.
- Salto e mergulho ainda não foram ligados aos controles.
- A stamina infinita se aplica ao treino; energia especial não está disponível porque o sistema de poderes está fora desta fatia.
- O percentual usa sucessos e erros registrados. A definição de uma tentativa — por golpe ou por bola lançada — continua pendente de validação.
- Velocidades, timing, custos e regeneração são valores provisórios. O resultado desta sessão deve orientar a próxima revisão.
- A build precisa ser conferida nos navegadores-alvo e em diferentes proporções de tela. Testes de desempenho não foram executados nesta etapa.
