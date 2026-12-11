# Proposta de decisões do protocolo de gameplay online

**Estado:** baseline aprovado pelo usuário em 2026-12-10; validação estrutural e guard reutilizável implementados. A integração ao transporte e os TBDs abaixo permanecem abertos.  
**Objetivo:** fechar o contrato mínimo antes de conectar entradas à física do servidor.  
**Referências:** `docs/06-multiplayer/game-protocol.md`, `docs/08-planning/next-multiplayer-slice.md` e `docs/05-architecture/system-architecture.md`.

## Propostas

| Decisão | Proposta recomendada | Motivo e condição |
|---|---|---|
| Versão | Manter o lobby compatível durante a fatia inicial e negociar uma versão de gameplay para a sala. Se houver alteração incompatível no formato comum de sala, incrementar a versão antes de qualquer cliente público. | Evita quebrar o lobby que já usa `protocolVersion: 1`. Decidir se a versão será um campo por mensagem ou uma versão negociada no ingresso à sala, além da rejeição de incompatibilidade. |
| Identidade | Derivar o jogador somente de `client.sessionId`; nunca receber `playerId`, score, energia, velocidade ou força do golpe como autoridade. | Alinha com o modelo autoritativo e com o lobby atual. |
| Número de sequência | `seq` deve ser inteiro seguro positivo por sessão, crescente; duplicatas e valores menores são descartados. Saltos são aceitos para não travar quando uma entrada contínua for substituída por outra. | A sequência confirma/reconcilia comandos sem exigir que cada pacote contínuo chegue. Política de janela e reinício de sequência em reconexão permanecem pendentes. |
| Tick do cliente | Tratar o tick observado pelo cliente apenas como referência para compensação limitada. O servidor atribui o tick de execução e nunca simula em tick futuro solicitado pelo cliente. | Preserva previsibilidade sem permitir que o cliente avance ou retroceda arbitrariamente a simulação. Janela de ticks antigos só deve ser fixada após medir atraso e testar rollback. |
| Movimento e mira | Enviar o estado mais recente de direção normalizada, sprint e mira atual; o servidor os amostra no passo fixo. Recomenda-se limitar atualizações contínuas a 30 por segundo, alinhando a publicação nominal de estado, e coalescer valores intermediários. | A simulação nominal é 60 Hz e a publicação 30 Hz na arquitetura. O limite é proposta e precisa de teste de responsividade/latência. |
| Ações pontuais | Salto, mergulho, habilidade e transições de golpe são eventos com sequência própria; nunca inferir que o evento ocorreu porque o cliente alterou um campo de estado replicado. | Evita que perda/coalescência de estado contínuo apague uma ação pontual. |
| Carga do golpe | Unificar o fluxo como `chargeStart` contendo tipo (`regular` ou `smash`); `chargeRelease` finaliza a tentativa usando a mira mais recente validada pelo servidor. O servidor mede a duração pelos ticks recebidos e calcula a potência com configuração compartilhada. | Elimina a ambiguidade atual de `smash` separado e permite atualizar a mira durante a carga. Regras para soltar sem carga, começar nova carga e interromper ao desconectar ainda precisam ser definidas. |
| Vetor de movimento | Exigir números finitos em `[-1, 1]` por eixo; normalizar magnitude acima de 1 no servidor. | Compatível com WASD/diagonais e impede velocidades maiores por vetor diagonal. Baseline aprovado; validar a implementação e resposta de controle. |
| Mira | Enviar alvo pretendido em coordenadas de quadra; rejeitar valores não finitos e limitar a posição para a metade adversária e para os limites configurados. | O cliente não escolhe diretamente a velocidade da bola nem afirma que o golpe foi válido. Coordenadas e margem de rede devem continuar usando configuração centralizada. |
| Tick do servidor | Servidor simula em passo fixo de 60 Hz, física a 120 Hz; snapshots públicos a 30 Hz, como definido na arquitetura recomendada. | Esses valores já estão documentados, mas precisam ser medidos no servidor Node. Não são resultado de teste de carga ainda. |
| Snapshot e confirmação | Snapshot público contém `serverTick`, fase, bola, transformações/velocidades mínimas dos jogadores, saque/rally e placar. Estado privado contém `ackSeq`, stamina, energia e cooldowns; enviar apenas ao dono. | Mantém a predição possível sem revelar recursos privados ao rival. Limites do schema e política de patch ainda pendentes. |
| Erros e abuso | Rejeitar payload inválido ou incompatível sem alterar estado. Contabilizar erros por sessão e limitar taxa; desconexão por abuso deve depender de um limiar explícito, não de um valor improvisado em código. | Mantém o servidor protegido sem transformar falha de rede isolada em punição imprevisível. Limites precisam de teste de carga e decisão. |
| Tamanho de mensagem | Fixar teto pequeno para entradas (proposta inicial: 1 KiB por mensagem) e rejeitar payload maior antes da lógica do jogo. | Entradas têm poucos campos; o teto reduz payloads acidentais/abusivos. Confirmar junto da configuração do transporte e do envelope final. |

## O que já está definido e o que ainda falta

- **Já documentado como arquitetura recomendada:** passo fixo; simulação de servidor a 60 Hz; física a 120 Hz; publicação a 30 Hz; predição/reconciliação do jogador local; interpolação de rival e bola; compensação de contato limitada e histórico finito.
- **Ainda precisa de confirmação técnica:** suporte do Rapier em Node e custo da simulação por sala; versão/envelope; limites de atraso e compensação; comportamento com comando fora da janela; carga interrompida; esquema de snapshots/patches; limiares de limitação de taxa.
- **Não entra no primeiro corte:** habilidades online, reconexão completa e múltiplos processos. O estado de partida deve preservar pontos de extensão para isso, sem implementar esses fluxos agora.

## Gates técnicos para iniciar a integração de gameplay

1. Integrar uma sessão de simulação a uma sala Node e comprovar inicialização, avanço e descarte de seus recursos; a prova isolada do mundo de treino já passou.
2. Exercitar comandos com atraso, duplicação e sequência fora de ordem em integração de dois clientes.
3. Medir CPU por sala e frequência real de ticks antes de fixar concorrência e rate limits.
4. Preservar no contrato e no registro de decisões os pontos resolvidos e TBDs. Não declarar que performance ou balanceamento foi validado antes de medições e playtest.
