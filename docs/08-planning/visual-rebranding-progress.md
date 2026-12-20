# Tennis Duel — Rebrand da versão atual

**Estado:** concluído. Em 2026-12-14, o responsável aceitou o rebrand como concluído para a versão atual. As observações deste resumo documentam o estado existente e podem orientar melhorias futuras.

Os registros abaixo são históricos, anteriores à decisão DEC-ABL-017 (19/12/2026): a lobby atual sempre oferece os cinco poderes e não permite desligá-los.

## Conferência manual local em 13/12/2026

- Lobby em 1280 × 720 com título e ações visíveis após ajuste. Em 1920 × 1080, título e botão de início dentro da área útil. Desligar poderes ocultou o seletor e religar restaurou os espaços.
- Duas sessões locais completaram convite, prontidão e início. Cada câmera mostrou seu jogador em primeiro plano e ambas identificaram o mesmo sacador. O convidado viu o Time Slow do anfitrião em preto e branco.
- Treino contra robô com cinco teclas. O Flash Dash antecipado mostrou a preparação, reposicionou o jogador e registrou uma devolução automática.
- No saque, Curve Shot, Poison Shot e Recovery entraram juntos em recarga de 10 segundos e voltaram ao estado disponível. O destaque visual de saque forte usa 85% da carga e não altera a física.

## Amostras WebGL

O parâmetro `?stats` em desenvolvimento mostra os dados do quadro anterior. São amostras pontuais, sem extrapolação para outros computadores.

| Cena | Resolução | Chamadas de desenho | Triângulos |
| --- | --- | ---: | ---: |
| Online antes do saque | 1280 × 720 | 227 | 80.740 |
| Treino de rebatida | 1920 × 1080 | 155 | 56.144 |
| Robô | 1280 × 720 | 162 | 61.690 |

## Interface e conexão

- Conferidos foco com Tab, ativação e desativação de movimento reduzido e entrada no lobby.
- Em sala sem poderes, os dois jogadores iniciaram com stamina e sem atalhos de poderes. Pressionar 1 não exibiu efeito.
- Ao reutilizar o convite após fechar as duas sessões, a interface exibiu o aviso em português e orientou a pedir outro convite.
- Checagem de tipos e build passaram. O Vite sinalizou pacotes acima de 500 kB, incluindo a cena de treino.

## Possíveis melhorias futuras

- Revisitar devoluções nos dois lados, trajetória de curva com veneno, transferência e remoção da lentidão e pausa de recarga entre games e sets se uma nova etapa for planejada.
- Os resultados automatizados e manuais estão registrados por data em [e2e-validation.md](e2e-validation.md) e [manual-playtest.md](manual-playtest.md). A aceitação desta versão é a decisão registrada acima.
