# Prova técnica de física

Status: em andamento. Esta prova inicia a fase 2 do roadmap; não define física de produção nem conclui os requisitos relacionados.

## Escopo implementado

- `packages/game-physics` inicializa um mundo Rapier com passo fixo de `1/120` segundo, conforme ARC-016.
- A gravidade é parâmetro obrigatório da criação do mundo e precisa conter valores finitos. Nenhuma gravidade de jogo foi escolhida.
- O teste de CCD usa gravidade zero e uma parede cinemática. Posição, dimensões e velocidade do teste são dados sintéticos para verificar tunelamento; não são escala de quadra ou balanceamento.
- A dependência direta está fixada em `@dimforge/rapier3d-compat` `0.21.0`, publicada sob licença Apache-2.0. A inicialização de WebAssembly é aguardada uma única vez antes da criação de mundos.

## Fora do escopo desta prova

- integração com o servidor, bola, quadra ou raquete do jogo;
- escolha de gravidade, escala do mundo, raio da bola, atrito ou restituição;
- Time Slow e escalas de tempo por entidade;
- confirmação de PHY-002, PHY-003, PHY-004 ou dos critérios completos de ARC-016.

## Evidência e pendências

Os testes estão escritos, mas ainda não foram executados neste ambiente. A instalação do workspace falhou com `EPERM` quando o pnpm tentou criar um link simbólico no armazenamento; o Vitest também não está instalado. A prova não está aprovada até a instalação e execução dos testes.

Antes de implementar Time Slow no mundo físico, investigar como aplicar escalas diferentes a corpos e forças sem dupla integração ou teletransporte, conforme `docs/05-architecture/time-system.md`. Manter aberta a decisão sobre limites para recuperação de atraso e demais parâmetros de simulação.

## Referências do fornecedor

- [Guia de início do Rapier para JavaScript](https://www.rapier.rs/docs/user_guides/javascript/getting_started_js/)
- [Guia de detecção contínua de colisão](https://rapier.rs/docs/user_guides/javascript/rigid_body_ccd/)
- [API do passo temporal do mundo](https://www.rapier.rs/javascript3d/classes/World.html)
- [Pacote `@dimforge/rapier3d-compat`](https://www.npmjs.com/package/@dimforge/rapier3d-compat)
