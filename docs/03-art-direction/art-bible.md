# Tennis Duel — Art Bible do rebranding

**Status:** direção visual aprovada. O responsável declarou o rebrand concluído para a versão atual em 2026-12-14. Este documento permanece como referência para mudanças futuras. Regras e stack aprovadas do produto permanecem vinculantes.

## Contexto de design

- **Produto:** jogo arcade 3D de tênis no navegador, com partidas privadas entre amigos e treino local.
- **Público e momento:** pessoas que querem iniciar uma partida rapidamente, entender a ação sem ler instruções extensas e receber feedback visual claro.
- **Ação principal:** jogar. Treino é a alternativa de prática; criar/entrar em sala deve permanecer direto e reconhecível.
- **Personalidade:** esportiva, enérgica, acolhedora e competitiva sem parecer agressiva.
- **Idioma:** português do Brasil. Câmera e interação continuam próprias de jogo, com leitura em tela cheia; evitar composição de landing page ou dashboard.

## Abertura do site (UX-036)

A abertura usa a quadra, os modelos e os sons do projeto em doze planos animados sem HUD. A câmera desce da arquibancada para o sacador. Sete golpes alternam entre os Beans. A câmera acompanha a curva do saque e o deslocamento elétrico de Flash Dash. Um plano aberto mostra a troca sobre a rede. A bola de Poison Shot deixa um rastro violeta. O relógio de Time Slow desacelera a ação antes da defesa com Recovery e da sequência de voleio e smash. Cordas, metais e percussão sintetizados a 150 bpm acompanham os contatos, com uma pausa rítmica no Time Slow. A trilha é exclusiva da abertura.

O filme dura 9,6 segundos a 60 quadros por segundo. A página baixa integralmente um único WebM conforme a orientação inicial e prepara a imagem do menu em paralelo. Os cortes horizontal e vertical usam enquadramentos próprios. O carregamento usa a bola verde-limão e o título sobre fundo verde-escuro, barra de progresso e percentual quando o tamanho da resposta é conhecido. Desde a espera, o usuário pode ativar o som ou pular. No último golpe, o Bean comprime as pernas, impulsiona o corpo e alterna a extensão dos pés no ar. A câmera se aproxima no contato e abre espaço para a continuação do golpe. A bola avança até preencher a tela e a luz do impacto se dissolve em 500 ms sobre o menu interativo. O vídeo termina sem cartela de título.

A abertura aparece a cada acesso e recarga da página inicial, mesmo após ter sido pulada. A bola completa um ciclo de 1,3 segundo enquanto o corte é carregado. Isso permite ativar o áudio antes do saque em acessos com cache. Pular interrompe a espera imediatamente. Convites, reconexões por link e a preferência por movimento reduzido dispensam o vídeo. Voltar ao menu ou iniciar uma partida não repete a execução (UX-015).

## Regras visuais

### Forma e material

- As imagens originais do [menu](../../apps/web/public/images/rebrand/menu-main-background.jpg), da [criação](../../apps/web/public/images/rebrand/room-create-background.jpg) e da [entrada em sala](../../apps/web/public/images/rebrand/room-join-background.jpg) orientam a modelagem. A miniatura do lobby, o treino e a partida usam o Bean em tempo real. A abertura usa o mesmo modelo em cenas pré-renderizadas.
- O corpo azul ou vermelho tem topo arredondado, curva contínua até a barriga e membros curtos na mesma cor. A faixa branca de tecido acompanha a cabeça em uma diagonal suave. As munhequeiras têm bordas arredondadas. Os tênis brancos têm cadarços em relevo, duas listras verdes em cada lateral e sola verde. O uniforme é fixo.
- O rosto oval em tom de marfim acompanha a curvatura do corpo, com borda estreita na cor do personagem e sombra suave sob a faixa. Os olhos são ovais, escuros e próximos, com um reflexo pequeno. Na abertura e em quadra, o olhar acompanha a bola com deslocamento limitado ao painel.
- Os dois Beans seguram a raquete com a mão direita. O indicador fica mais perto das cordas e o polegar cruza os dedos em oposição. A mão esquerda permanece livre. Com a palma voltada para a frente e os dedos para baixo, o polegar esquerdo fica do lado de fora, junto ao indicador. O dedo médio é o mais longo e o mínimo é mais curto e fino. A palma se alarga a partir do pulso e os dedos relaxados têm curvaturas diferentes.
- A câmera pode mudar de lado, mas a montagem preserva a lateralidade dos personagens. O pulso direito se apoia atrás do cabo e o modelo preserva o ponto de contato da raquete com a bola.
- Usar quadra de saibro, linhas claras, rede, mascotes coloridos, público e vegetação como elementos recorrentes da arena.
- Rede compartilhada entre treino, lobby e partida: grade quadrada fina em verde-carvão com transparência, fita superior marfim e postes claros, evitando a malha triangular escura que competia com a bola.
- Priorizar silhuetas legíveis, formas arredondadas e detalhes em escala coerente. Geometria decorativa não pode competir com bola, jogador, linhas ou HUD.
- Criar assets próprios ou proceduralmente. As referências do usuário são guias de direção e não devem ser incorporadas como conteúdo do produto.

### Saibro e arquibancada (ART-011)

- Variar a granulação do saibro com rastros de manutenção e desgaste nas linhas de fundo. Preservar o contraste das linhas, da bola e dos jogadores. As marcas no piso são parte da textura.
- Separar as fileiras com corredores, escadas e corrimãos. Variar as roupas, os cabelos e os rostos da torcida. Usar formas arredondadas compatíveis com os Beans, com mais detalhes nas primeiras filas.
- No repouso, cada pessoa varia sutilmente a postura em ritmo próprio. Durante o murmúrio, poucas pessoas por vez se viram e conversam. Suavizar os picos de áudio antes de aplicá-los às poses. Reservar gestos amplos para as reações da torcida. No espanto, variar as sobrancelhas, a boca e as mãos. Nas palmas, variar o ritmo individual e acompanhar a intensidade e a duração da comemoração do jogo.
- Com movimento reduzido ou fora da arena ativa, manter as poses em repouso. Ao silenciar tudo, cessam as conversas animadas e permanecem os gestos que sinalizam os lances.

### Cor

| Token de trabalho | Valor | Uso |
|---|---|---|
| `forest` | `#003D25` | Texto, contornos, painéis escuros e estruturas da arena |
| `lime` | `#CAFA12` | Ação primária, Stamina e estados ativos |
| `cream` | `#FFF9ED` | Painéis, texto sobre superfícies escuras e respiro |
| `blue` | `#0866DF` | Mascote/jogador azul e indicadores secundários |
| `coral` | `#FF644F` | Mascote rival e feedback de oposição |
| `clay` | `#D65A32` | Saibro e elementos da quadra |
| `sky` | `#45C7DE` | Céu, detalhes frios e informação auxiliar |

Os valores acima são tokens de implementação definidos pelo brief desta tarefa. Status visual não altera atributos de gameplay ou identidade dos mascotes.

### Tipografia

- **Display:** `Arial Black`, `Franklin Gothic Heavy`, `Impact`, `Segoe UI Black`, com fallback sans-serif. Títulos de menu usam caixa alta, peso máximo, inclinação esportiva, entrelinha curta e poucas palavras por linha. Headline da home escala com viewport; títulos de sala permanecem entre 2,45 e 4,2 rem.
- **Interface:** `Avenir Next`, `Avenir`, `Segoe UI`, sans-serif. Usar pesos fortes em rótulos, peso normal em descrições, entrelinha de 1,4 a 1,5 e medida aproximada de 35 a 40 caracteres por linha.
- **Placar e dados:** `Bahnschrift SemiCondensed`, `Arial Narrow`, `Segoe UI`, sans-serif, com algarismos tabulares alinhados. Reservar esta face para placar, stamina, estatísticas e valores de configuração.
- **Ações principais:** usar face Display em itálico/negrito e contraste alto; reservar lime para a ação primária. Microcopy usa Interface sem competir com o nome da ação.
- As pilhas são locais e usam fallbacks do sistema; não carregar fonte remota nem adicionar dependência sem necessidade comprovada. Tokens compartilhados estão definidos em `apps/web/src/styles.css`.
- Rótulos do HUD usam caixa alta, espaçamento entre letras e tamanho compacto; manter leitura em 1920×1080 e layouts estreitos.
- Não usar títulos gigantes em telas de partida/treino nem permitir colisão do texto com a navegação.

### Composição por tela

**Avisos de erro.** A validação do lobby e as falhas de conexão, de reprodução das demonstrações e de simulação do treino usam um painel central creme com sombra suave sobre a tela levemente desfocada. Uma pequena bola com exclamação acompanha o título em verde escuro, a descrição orienta a próxima ação e o botão **OK** recebe o foco. Ao fechar, o jogador pode corrigir o campo pendente. Resultados de golpes, recargas e avisos da partida permanecem no HUD.

**Habilidades na sala de espera (UX-013).** Os cinco ícones formam uma linha logo abaixo do texto da seção. Cada um mostra nome e tecla. Ao selecionar um poder, o jogador vê um modal verde escuro com ícone, título, custo, recarga e descrição. Abaixo do texto, um vídeo curto em 16:9 demonstra o efeito na quadra. Os clipes usam a arena e os personagens do jogo. Com movimento reduzido, a reprodução depende de uma ação do jogador. Na base do modal, cinco keycaps numéricas com os ícones permitem alternar a demonstração sem fechar. Antes da prontidão, arrastar um atalho ou usar seta esquerda/direita reordena os poderes no próprio modal; essa fileira não tem rótulo visível.

- **Menu principal.** A ilustração original do Bean e da bola fica sobre uma quadra sem jogadores. O movimento do ponteiro desloca as camadas em profundidades diferentes. A bola gira e se desloca mais que o Bean, e a arena se move menos. O título e as ações permanecem legíveis e fixos após a entrada. Preservar “Jogar online” como ação primária e “Treino” como secundária. Em retrato, manter o personagem e a bola visíveis entre o título e os controles.
- **Criar partida.** Usar a arte de duelo. A quadra com o adversário se desloca menos que o Bean azul, e a bola em voo gira e acompanha o ponteiro com maior amplitude. Manter os campos estáveis e o convite disponível somente após a criação.
- **Entrar por convite.** Manter as raquetes em contato durante o cumprimento. Os traços sobre o encontro pulsam e a bola rola pelo saibro. O link direto pede apenas o nick. Na entrada manual, exibir também o campo para código ou link.
- **Ações do menu e das salas.** Usar verde-limão para a ação principal e creme para a secundária, com luz superior e borda inferior. Ao passar o mouse, elevar a face do botão. Ao pressionar, aproximá-la da borda. Manter foco visível e evitar movimento de controles desabilitados. Respeitar a redução de animações do jogo e do sistema. Se a quadra em camadas falhar, preservar a arte original.
- **Lobby:** usar arte contextual no palco visual, configuração e escolha de personagem integradas à interface, estado de prontidão bilateral e convite evidente. No seletor de cor, ocupar toda a largura disponível; exibir somente uma miniatura 3D do Bean escolhido em rotação de 360° e amostras compactas de azul/vermelho dispostas verticalmente ao lado; a miniatura reflete imediatamente a cor selecionada e respeita movimento reduzido.
- **Treino/partida:** quadra ocupa o palco. Câmera fixa, elevada e central atrás do jogador local; personagem no terço inferior, rede perto do meio, adversário e as duas metades da quadra visíveis. No lado oposto, inverter a câmera para conservar essa leitura. No treino, usar o estado da simulação sem título e manter apenas o símbolo gráfico da marca nas placas. O painel de poderes tem fundo verde translúcido, com respiro entre os cinco ícones e rótulos de alto contraste. Manter placar/estatísticas no topo, poderes centralizados na parte inferior com Stamina logo acima e botão de ajuda no canto inferior direito, ajustes em painel lateral recolhível.
- **Preset atual da câmera:** posição `[0, 7.8, 25.5]`, alvo `[0, 0.9, 2.4]`, campo de visão de 34°. O sinal do eixo longitudinal se inverte para o lado oposto. É um ponto de partida visual; revisar cortes em 16:9 e telas estreitas antes de fixar o aceite.

## Movimento e transições

- No menu, limitar o movimento contínuo à cena. Usar a sombra e pequenas partículas de saibro para acompanhar a passada. Na entrada, revelar o sublinhado e as duas ações em sequência. Responder ao foco de teclado e ao ponteiro. Pausar a cena durante a abertura, nas opções e enquanto a página estiver oculta. Com redução de movimento, manter a cena estática.

- Transições de entrada/saída comunicam mudança de tela com deslocamento curto, fade e resposta do botão; transferem o foco programático ao novo palco e não travam input de volta nem bloqueiam o canvas por duração longa. A cena de home/lobby pode ter movimento ocioso discreto; respeitar `prefers-reduced-motion`.
- Alvo inicial recomendado: 140–220 ms para feedback de controle e 220–360 ms para mudança de tela. Usar `prefers-reduced-motion` e respeitar o padrão já existente do app.
- HUD atualiza sem re-renderizar a cena 3D a cada frame. Animação decorativa deve ser suspensa/reduzida quando a tela estiver oculta.
- Feedback de golpe deve manter a semântica e as regras existentes (Perfect/Good/Miss); efeitos adicionais são decorativos e nunca mudam a física autoritativa.

## Direção técnica de arte

- Stack fixa: React, TypeScript, Vite, React Three Fiber e Three.js; Rapier e servidor autoritativo seguem donos das regras físicas/multiplayer.
- Preferir geometrias e materiais reutilizados, `InstancedMesh` para público/vegetação repetidos e texturas procedurais determinísticas quando agregarem leitura visual.
- Manter luz, sombras, DPR, quantidade de instâncias e draw calls sob medição; não aumentar silenciosamente a carga gráfica para obter uma captura melhor.
- Sem asset pago, dependência nova ou conteúdo de terceiros sem licença compatível e validação documentada.

## Critério de qualidade

1. Em um primeiro olhar, a tela parece um jogo de tênis arcade e a ação principal fica clara.
2. Bola, jogador, rede, linhas e placar são distinguíveis em movimento e nas resoluções suportadas.
3. Home, sala privada, lobby, treino e partida usam a mesma linguagem, sem confundir anfitrião e convidado.
4. Animações não escondem conteúdo, causam movimento excessivo ou desrespeitam redução de movimento.
5. E2E de fluxos e captura visual confirmam estados reais da aplicação; documento ou mock isolado não constitui aceite.

## Feedback de gameplay e efeitos especiais

O rebrand inclui a leitura visual de mecânicas durante a partida, não apenas menus. Esta seção orienta a apresentação; regras, números, disponibilidade, autoridade do servidor, física e custos continuam nos documentos de gameplay. Os efeitos implementados fazem parte da versão aceita. Ajustes adicionais desta tabela são possibilidades futuras, sem pendência de aceite para o rebrand atual.

| Mecânica | Direção visual para o rebrand | Acento visual proposto | Estado |
|---|---|---|---|
| Stamina | Único recurso compartilhado: drena com corrida, golpes potentes, salto, mergulho e poderes; regenera segundo as regras atuais e sinaliza nível baixo sem cobrir a bola. A barra discreta fica acima dos poderes no centro inferior. O limite visual de 25% não altera a mecânica. | Verde-limão do sistema de recursos; âmbar/vermelho suave em stamina baixa | Especificação atualizada em 18/12/2026 |
| Guia de controles | Botão `?` no canto inferior direito abre modal escuro com título “CONTROLES”, linhas separadas, keycaps creme e ícones simples do mouse. Mostrar apenas ações disponíveis no modo atual. | Creme, verde escuro e realce verde-limão | Implementado na branch em revisão; ver UX-033 |
| Golpe carregado / smash | Manter o anel de carga perto do personagem; diferenciar golpe normal e smash pela pose da raquete, brilho/ritmo do anel e feedback `Perfect`, `Good` ou `Miss`. O custo de 40% de stamina do smash em rebatida bem-sucedida permanece igual. | Gradiente azul-claro a vermelho já aprovado para carga; pulso âmbar ao carregar smash | Apresentação incluída na versão aceita |
| Saque potente / atributo de saque | Uma preparação ou efeito dedicado só pode representar uma regra de saque definida no gameplay e no servidor. Poderes permitidos no saque continuam obedecendo ABL-013. | A definir caso uma mecânica futura seja aprovada | Não faz parte da versão atual; ideia futura sem regra de gameplay aprovada |
| Curve Shot | Rastro curvo contínuo e uma pequena resposta na raquete no momento do contato; a curva visual acompanha a trajetória autoritativa. | Ciano `#32C9F4` | Integrado na versão aceita |
| Time Slow | Entrada com distorção/ripple temporal e dessaturação de toda a tela, inclusive interface, mantendo o jogador que ativou em velocidade normal; saída rápida ao rebater ou no limite aprovado. | Lavanda `#9A8FD7` antes da dessaturação | Integrado na versão aceita |
| Recovery | Pulso verde-limão que percorre o personagem e aponta para a barra compartilhada de Stamina enquanto a recuperação acontece. | Verde-limão `#B9E63A` | Integrado na versão aceita |
| Flash Dash | Teleporte com rastro azul curto e brilho discreto no contato. A bola volta reta, sem mira. | Azul elétrico #2D82F5 | Integrado na versão aceita |
| Poison Shot | Bola verde até a devolução adversária. Depois do contato, caveira pequena acima do personagem e tom esverdeado leve até a próxima rebatida. | Violeta tóxico `#9B6BE8` e verde ácido `#B9E63A` | Integrado na versão aceita |

### Gramática visual comum dos poderes

- Cada poder recebe cor e forma/movimento próprios; a cor nunca é o único canal. Ícone, silhueta, direção do movimento e notificação devem permitir distinguir poderes sem depender de texto pequeno.
- A interface informa ativação e estado visível; cooldown do adversário continua oculto conforme ABL-005. A notificação do adversário só aparece na ativação.
- Combinações são permitidas pelas regras aprovadas: sobrepor os efeitos sem alterar a ordem ou os modificadores da simulação; limitar intensidade e duração visual para bola, jogadores, placar e feedback de contato continuarem visíveis.
- Limpar todos os efeitos ao fim do ponto e na desmontagem da sala; efeitos são feedback, nunca uma segunda fonte da física.
- ART-REBRAND-008 está concluído para a versão atual. Capturas e ajustes de contraste podem ser planejados como melhorias futuras.

## Referências

- [Quadro de referência enviado pelo usuário](ui-reference-board.md)
- [Requisitos rastreáveis e decisões aprovadas](../00-governance/requirements-matrix.md)

## Direção sonora da versão atual

- Os botões usam um toque curto ascendente. Voltar à tela anterior pelo lobby, sair da partida ou retornar ao menu pelo treino usa um toque descendente. Ambos seguem **Efeitos sonoros** e **Silenciar tudo**.

- **ART-024:** partidas não usam música. Efeitos de golpe, bola, poder e sons ambientais permanecem permitidos.
- **ART-025:** a ambientação corresponde à cena ativa. Treino e partida online usam o som ambiente da arena compartilhada, iniciado após interação do jogador e encerrado ao sair da cena.
- No menu, na criação de sala, no convite e na espera dos jogadores, uma faixa instrumental original de 68,27 segundos combina piano elétrico, marimba, baixo e percussão. A música inicia após a abertura ou na primeira interação permitida pelo navegador. A faixa pausa ao ocultar a aba e ao entrar na quadra. O retorno ao menu ou à sala retoma a reprodução do ponto anterior.
- **Música do menu e lobby** tem volume inicial de 24% e preferência própria. **Silenciar tudo** inclui a música. A abertura mantém sua trilha e seu controle de áudio próprios. Consulte o [registro de validação](../08-planning/e2e-validation.md).
