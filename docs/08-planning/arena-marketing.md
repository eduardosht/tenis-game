# Tennis Duel | Publicidade na arena

EP-18 · A primeira versão de publicidade da arena está incluída no jogo concluído. Este documento preserva as especificações e ideias de revisão para um planejamento futuro. As três zonas e a marca Tennis Duel fazem parte do estado atual. As medidas de entrega, tempos e limites abaixo são referências para eventual parceria.

## Guia para o parceiro

Envie uma arte horizontal por campanha. O jogo repete a imagem inteira em cada placa da zona contratada. A mesma arte atende às três zonas. Para variar a mensagem, envie arquivos separados.

| Item | Entrega |
|---|---|
| Imagem | 2048 × 256 pixels, proporção 8:1 |
| Arquivo | PNG ou WebP estático, sRGB, fundo opaco, até 1 MB por imagem |
| Área segura | 1840 × 192 pixels centrais. Reserve 104 pixels de cada lado e 32 acima e abaixo. Estenda o fundo até as bordas. |
| Leitura | Logo grande e frase de até quatro palavras. Letras com pelo menos 96 pixels de altura. Evite texto fino, códigos e detalhes pequenos. |
| Identificação | marca-campanha-01.png, nome da marca e zonas desejadas |

Use o [gabarito em escala real](arena-template.svg). O retângulo tracejado delimita a área segura. Remova as guias ao exportar. O jogo faz a animação.

## Implementação e aceite

1. **Zonas.** Em CourtStands, aproveitar as três placas de cada lateral e as duas atrás do adversário. Cada plano atual mede 5,30 × 0,66 unidades. Ajustar a largura para 5,28 para obter 8:1 exato. Conferir as duas perspectivas online e o treino. Nenhum texto espelhado ou cortado entre placas.
2. **Estreia.** Apenas TENNIS DUEL e ANUNCIE AQUI. Laterais iniciam com a marca e fundo com o convite. Alternar uma zona por vez, na ordem esquerda, fundo e direita. As artes internas compartilham uma textura de 2048 por 128 pixels com dois blocos de 1024 por 128.
3. **Movimento.** Manter cada arte por pelo menos 12 segundos. Defasar as zonas em 4 segundos. Fazer uma varredura horizontal suave de 600 milissegundos entre texturas, sem clarão. Adiar a troca durante o ponto até a próxima pausa. Em treino contínuo, usar a reposição de bola. Com movimento reduzido, trocar diretamente na pausa.
4. **Parceiros.** Cadastrar marca, arquivo, zonas e ordem em configuração local. Validar tamanho, formato e proporção antes de publicar. Pré-carregar a próxima arte, compartilhar texturas entre placas e liberar recursos ao sair. Se o arquivo falhar, usar Tennis Duel. A partida nunca depende do carregamento da publicidade.
5. **Revisão.** Comparar capturas em 1366 × 768 e 1920 × 1080 nos dois lados da partida e no treino. Verificar a leitura lateral em perspectiva, a distinção da bola e o placar. Comparar tempo de quadro e memória com as placas estáticas na mesma máquina durante três ciclos. Rever se o tempo de quadro no percentil 95 aumentar mais de 5% ou se a memória crescer a cada ciclo.
