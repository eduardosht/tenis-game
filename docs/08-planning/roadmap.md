# Roadmap — RECOMMENDED

| Fase | Entrega verificável |
|---|---|
| 1 | Monorepo, contratos, Docker e testes básicos |
| 2 | Prova Rapier, CCD, Time Slow e raquete |
| 3 | Gameplay local com modelos e animações provisórios para validação das mecânicas |
| 4 | Dois clientes online, predição e compensação |
| 5 | Regras completas e placar |
| 6 | Sete poderes e recursos |
| 7 | Lobby, sessões, interfaces e treinamento |
| 8 | Arte definitiva, animações esportivas e áudio |
| 9 | Balanceamento, compatibilidade e carga |
| 10 | Provisionamento e publicação automatizados, com aprovação manual; decidir Hostinger/HostGator antes do ambiente de produção |

## Estado de execução

- **Fase 3:** protótipo local validado inicialmente pelo usuário; refinamento de arte e ajustes de balanceamento continuam pendentes de playtest.
- **Fase 4:** iniciada. Lobby privado Colyseus existe; a sala agora tem uma camada inicial de movimento autoritativo e publica posições/stamina privada a partir das entradas. O cliente ainda não envia comandos nem renderiza essas posições; bola, golpes, física da partida e placar não estão sincronizados. Validação do fluxo de dois navegadores continua pendente.
- **Próxima fatia da fase 4:** conectar a interface aos comandos e ao estado de movimento do servidor; depois incluir bola, rebatidas, física e pontuação. Falta também integrar validação temporal e verificar o typecheck do servidor em ambiente com dependências workspace instaladas. Sequência e critérios estão em [partida autoritativa online](next-multiplayer-slice.md).
- **Hospedagem:** publicação pública ainda não iniciada. A VPS HostGator (`143.95.217.57`) foi adicionada ao backlog como solicitação; a decisão vigente INF-002 ainda aponta Hostinger e precisa ser resolvida antes de configurar produção.
- **Fases 5–10:** não concluídas.

Sem prazo comprometido. Priorizar provas de conceito antes de arte. Dependências: física antes de golpes; regras e recursos antes de poderes; rede antes de reconexão; testes de carga antes de publicação.

Na fase 3, animações funcionais e modelos provisórios servem para validar a jogabilidade. Uma primeira camada procedural de passos, inclinação do tronco e transferência de peso no golpe foi adicionada para melhorar a leitura da mecânica; seus parâmetros são provisórios e cobertos por testes. A fase 8 continua responsável pelo refinamento esportivo definitivo de `ART-007`, com referências e avaliação manual. Essa animação não muda a física, o alcance ou o timing aprovados.

Na fase 3, a passada lateral A/D preserva o rosto voltado para a quadra e usa articulacao lateral de pernas e joelhos. Ao recuar com `S`, o jogador preserva o angulo atual e anima uma marcha a re. A pose provisoria do smash eleva corpo e raquete durante a preparacao, volta ao ponto exato de contato e aplica potencia adicional sob o teto aprovado. O mascote bean recebe silhueta arredondada verticalmente alongada, aro facial suave e raquete reduzida proporcionalmente ao avatar. Testes unitarios e E2E protegem esses elementos; refinamento esportivo e artistico definitivo continua na fase 8.
Na fase 3, a raquete provisória recebeu geometria procedural convencional (aro oval, cordas, ponte, cabo e grip) para validar legibilidade em jogo. Assets finais, marcas e refinamento artístico continuam na fase 8.

## Referencia de camera e movimento para a validacao local

A imagem de Mario Tennis Aces enviada em 2026-12-07 passa a orientar apenas o enquadramento e a leitura esportiva: camera elevada atras do jogador, ambas as metades e a rede no quadro, jogador na faixa inferior, passos laterais legiveis, arco completo da raquete e rastro curto da bola. A implementacao de fase 3 usa parametros editaveis e ativos originais; nao introduz personagens, cenarios, poderes, multiplayer ou arte final de fases futuras. Detalhes e fluxo de assets: `docs/03-art-direction/gameplay-camera-and-motion-reference.md`.
