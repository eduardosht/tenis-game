# Tennis Duel — Art Bible do rebranding

**Status:** direção visual aprovada. O responsável declarou o rebrand concluído para a versão atual em 2026-12-14. Este documento permanece como referência para mudanças futuras. Regras e stack aprovadas do produto permanecem vinculantes.

## Contexto de design

- **Produto:** jogo arcade 3D de tênis no navegador, com partidas privadas entre amigos e treino local.
- **Público e momento:** pessoas que querem iniciar uma partida rapidamente, entender a ação sem ler instruções extensas e receber feedback visual claro.
- **Ação principal:** jogar. Treino é a alternativa de prática; criar/entrar em sala deve permanecer direto e reconhecível.
- **Personalidade:** esportiva, enérgica, acolhedora e competitiva sem parecer agressiva.
- **Idioma:** português do Brasil. Câmera e interação continuam próprias de jogo, com leitura em tela cheia; evitar composição de landing page ou dashboard.

## Regras visuais

### Forma e material

- Preservar a linguagem cartunesca 3D dos personagens. Menus usam imagens de fundo originais no estilo do rebrand; modelos 3D em tempo real ficam nas cenas de treino e partida.
- Bean base: corpo arredondado azul/vermelho, faixa branca de tecido envolvendo a cabeça e tênis esportivos brancos com sola e listras verdes. Faixa e tênis compõem o uniforme base, não opções selecionáveis.
- Usar quadra de saibro, linhas claras, rede, mascotes coloridos, público e vegetação como elementos recorrentes da arena.
- Rede compartilhada entre treino, lobby e partida: grade quadrada fina em verde-carvão com transparência, fita superior marfim e postes claros, evitando a malha triangular escura que competia com a bola.
- Priorizar silhuetas legíveis, formas arredondadas e detalhes em escala coerente. Geometria decorativa não pode competir com bola, jogador, linhas ou HUD.
- Criar assets próprios ou proceduralmente. As referências do usuário são guias de direção e não devem ser incorporadas como conteúdo do produto.

### Cor

| Token de trabalho | Valor | Uso |
|---|---|---|
| `forest` | `#003D25` | Texto, contornos, painéis escuros e estruturas da arena |
| `lime` | `#CAFA12` | Ação primária, bola/energia e estados ativos |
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

- **Home:** uma imagem de fundo original da arena e dos Beans; marca esportiva e navegação com "Jogar online" como ação primária e "Treino" como secundária. Estrutura de menu de jogo, sem seção de marketing ou formulário longo.
- **Criar partida:** imagem de fundo de duelo e configurações; seletores segmentados; convite só aparece após criar a sala.
- **Entrar por convite:** imagem de fundo de encontro amistoso; foco em nick, estado da sala e prontidão do convidado; não mostrar configuração de anfitrião.
- **Lobby:** usar arte contextual estática no palco visual, configuração e escolha de personagem integradas à interface, estado de prontidão bilateral e convite evidente.
- **Treino/partida:** quadra ocupa o palco. Câmera fixa, elevada e central atrás do jogador local; personagem no terço inferior, rede perto do meio, adversário e as duas metades da quadra visíveis. No lado oposto, inverter a câmera para conservar essa leitura. HUD e painéis flutuam sobre a cena com fundo opaco o suficiente para leitura; placar/estatísticas no topo, stamina e controles nos cantos, ajustes em painel lateral recolhível.
- **Preset atual da câmera:** posição `[0, 7.8, 25.5]`, alvo `[0, 0.9, 2.4]`, campo de visão de 34°. O sinal do eixo longitudinal se inverte para o lado oposto. É um ponto de partida visual; revisar cortes em 16:9 e telas estreitas antes de fixar o aceite.

## Movimento e transições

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
| Stamina | Medidor próprio e diferente da energia especial; drena com corrida, golpes potentes, salto e mergulho, regenera segundo as regras atuais e sinaliza stamina baixa sem cobrir a bola. O estado baixo também deve ser legível no personagem. O limite visual provisório de 25% não altera a mecânica. | Verde-limão do sistema de recursos; âmbar/vermelho suave em stamina baixa | Apresentação incluída na versão aceita; ajustes visuais podem ser planejados depois |
| Energia especial | Medidor separado de stamina; parte vazio, enche por rebatidas bem-sucedidas e permanece entre pontos conforme RES-004 a RES-008. Indicar carga suficiente, gasto e cooldown individual sem expor cooldown do adversário. | Ciano/azul com forma de medidor distinta da barra de stamina | Integrado na versão aceita |
| Golpe carregado / smash | Manter o anel de carga perto do personagem; diferenciar golpe normal e smash pela pose da raquete, brilho/ritmo do anel e feedback `Perfect`, `Good` ou `Miss`. O custo de 40% de stamina do smash em rebatida bem-sucedida permanece igual. | Gradiente azul-claro a vermelho já aprovado para carga; pulso âmbar ao carregar smash | Apresentação incluída na versão aceita |
| Saque potente / atributo de saque | Uma preparação ou efeito dedicado só pode representar uma regra de saque definida no gameplay e no servidor. Poderes permitidos no saque continuam obedecendo ABL-013. | A definir caso uma mecânica futura seja aprovada | Não faz parte da versão atual; ideia futura sem regra de gameplay aprovada |
| Curve Shot | Rastro curvo contínuo e uma pequena resposta na raquete no momento do contato; a curva visual acompanha a trajetória autoritativa. | Ciano `#32C9F4` | Integrado na versão aceita |
| Time Slow | Entrada com distorção/ripple temporal e dessaturação de toda a tela, inclusive interface, mantendo o jogador que ativou em velocidade normal; saída rápida ao rebater ou no limite aprovado. | Lavanda `#9A8FD7` antes da dessaturação | Integrado na versão aceita |
| Recovery | Pulso verde-limão que percorre o personagem e aponta para o medidor de stamina enquanto a recuperação acontece. Não confundir stamina com a barra de energia especial. | Verde-limão `#B9E63A` | Integrado na versão aceita |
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

- **ART-024:** partidas não usam música. Efeitos de golpe, bola, poder e sons ambientais permanecem permitidos.
- **ART-025:** a ambientação corresponde à cena ativa. Treino e partida online usam o som ambiente da arena compartilhada, iniciado após interação do jogador e encerrado ao sair da cena.
- A versão atual usa efeitos e reação da torcida sem acrescentar trilha musical. Os níveis, transições e arquivos aceitos estão documentados em [e2e-validation.md](../08-planning/e2e-validation.md). Esta seção registra o comportamento da versão concluída e não autoriza alterar jogo, regras, mixagem ou stack.
