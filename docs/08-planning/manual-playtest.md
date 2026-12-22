# Roteiro manual e histórico de validação

O responsável declarou a versão atual concluída em 2026-12-14. Este roteiro preserva cenários usados e pode apoiar uma futura etapa de melhorias. Itens formulados como verificações não constituem pendências da versão atual.

As observações históricas abaixo refletem os recursos disponíveis em cada data. A DEC-RES-002 de 18/12/2026 removeu o saldo separado de energia especial e definiu Stamina única; a validação dessa revisão está registrada em apêndice próprio.

## Corrida local e remota

1. Abra a mesma sala com `?stats` na página inicial e `&stats` no convite. Antes do saque, faça o recebedor correr de um lado para o outro com Shift. Grave as duas telas simultaneamente.
2. Repita trocando o computador que controla o recebedor. Compare trechos de direção constante sem encostar nos limites. Verifique recuos na etiqueta do jogador e na passada mesmo com FPS estável.
3. Ao testar uma correção, confira resposta imediata ao inverter e soltar a tecla, parada nas linhas, contato com a bola, bloqueio do sacador, teletransporte, troca de lado e reconexão. Registre o maior intervalo entre estados e o quadro mais demorado.
4. No ambiente de teste, varie a entrega ao recebedor entre 15 e 95 ms e retenha as atualizações por 650 ms durante o voo do saque. Meça o intervalo efetivo entre estados. Compare o mesmo lance na câmera normal de cada jogador e confira o aviso de sincronização após 180 ms.
5. Repita em bola baixa perto da rede, com curva, Time Slow e uma interrupção maior que 650 ms. Verifique se a bola aguarda confirmação do contato e se o cliente retoma o jogo sem inventar quique, devolução ou ponto. Registre eventuais saltos na retomada.

## Posição atrás da linha de fundo

1. No online, observar de ambos os clientes os dois tênis entre as extensões da linha central e da lateral de simples. Nenhuma sola deve tocar a linha de fundo, inclusive durante o quique e a preparação. Repetir na segunda tentativa e após trocar a metade e a extremidade da quadra.
2. Sacar na diagonal e conferir o contato, a passagem pela rede e o primeiro quique. Avançar para o centro ao terminar o saque e devolver a bola. Verificar se a barra de poderes deixa os pés visíveis.
3. Em Treino → Saque, tentar avançar até a linha e recuar até o limite. Sacar de ambas as metades e observar a troca entre elas. No treino com robô, acompanhar a posição dele antes de cada lançamento.

## Saque e rede online

1. Abrir uma sala com dois clientes. Conferir o nome do sacador e a tentativa em ambas as câmeras. Verificar que o quique acompanha a mão livre, o sacador pode mirar e o recebedor pode andar e saltar. Tentar correr e saltar com o sacador, inclusive após falta, mudança de lado e reconexão.
2. Conferir o anel sem sobrepor a raquete, a porcentagem do saque e a indicação de contato. Tentar diferentes cargas e miras. Uma primeira falta deve aparecer em vermelho sem anunciar ponto ao recebedor. Testar a segunda tentativa e conferir intervalo, ponto, acerto e erro.
3. Após o saque, voltar ao centro e trocar bolas. Usar Time Slow perto de um quique. Comparar os dois clientes com atraso variável e uma pausa de entrega de 500 ms. Observar piso, aviso de sincronização, recuperação e placar. Repetir em duas redes físicas quando disponíveis.
4. Recarregar uma aba durante o ponto, testar reconexão e saída voluntária separadamente. Confirmar os modais de pausa, interrupção e encerramento, a retomada e o retorno pelo botão. Repetir com a conexão ausente por mais de 30 s.

## Ajustes finais da arena e da abertura

1. Reproduzir a abertura nas duas orientações. Verificar a flexão antes da impulsão, o afastamento dos pés, o zoom no contato e o retorno da raquete abaixo do rosto. Conferir áudio e transição para o menu, depois testar Pular.
2. Em treino, verificar o estado da simulação sem o título, a marca gráfica nas placas e a troca de zona em pausa. Conferir a leitura de custos e das teclas sobre saibro e linhas claras, com a Stamina acima dos ícones. Repetir em janela estreita com o painel recolhido.
3. Em partida privada, verificar o espaçamento dos cinco poderes, recargas e indicação de pouca Stamina. A marca das placas permanece completa no online.
4. Com a torcida completa, observar o repouso sem batida coletiva e conversas discretas. Comparar um susto e aplausos breves com os de fim de set. Testar som silenciado, movimento reduzido e retorno da aba após uma pausa.

## Movimento das salas · 20/12/2026

1. Entre em **Jogar online** e mova o mouse entre os cantos. Confira o giro e a trajetória da bola à frente do Bean azul e da quadra. Observe o contato dos tênis com o saibro e a transparência das cordas. O formulário deve permanecer fixo.
2. Preencha o nick, alterne entre **Criar sala** e **Entrar com convite** e confirme que o nick se mantém. Confira o cumprimento dos jogadores com as raquetes unidas e a bola rolando com sua sombra. Verifique em janela estreita que o botão continua acessível por rolagem.
3. Crie uma sala e abra o link em outra sessão. Deve aparecer a cena de cumprimento com um único campo de nick. Teste entrar, copiar o convite, confirmar prontidão, voltar e navegar com Tab. Observe relevo, elevação ao passar o ponteiro, pressão, seta e foco. Ações desabilitadas ficam imóveis.
4. Repita com **Reduzir animações** nas opções e depois com a preferência do sistema. Verifique a ausência de paralaxe e de deslocamento ao passar o mouse. Simule a indisponibilidade da imagem de quadra e confira se os controles e a arte original permanecem disponíveis.

## Movimento do menu · 20/12/2026

1. Assista ao fim da abertura e recarregue para testar **Pular** durante a espera. Observe a chegada do Bean, o sublinhado do título e a entrada das ações. Confirme que é possível navegar pelo teclado.
2. Leve o mouse aos cantos opostos. A bola deve girar e se deslocar mais que o personagem, e o personagem mais que a quadra. Verifique o encordoamento, a sombra e os limites da tela. Ao tirar o ponteiro da janela, espere o retorno suave ao centro.
3. Passe por **Jogar online** e **Treino** com o mouse e com Tab. As setas e os ícones devem reagir. Abra as opções, marque **Reduzir animações** e volte. A cena deve permanecer imóvel. Repita com a preferência do sistema. Reative o movimento e confira o retorno.
4. Verifique a pausa ao ocultar a aba e o enquadramento em retrato e paisagem. Em telas de toque, verifique a animação em repouso e se as ações continuam disponíveis sem arrastar.

## Quadra e torcida · 20/12/2026

1. No treino e nos dois lados de uma partida, conferir a leitura da bola, das linhas e dos Beans na câmera normal. Observar o desgaste do saibro, os corredores, as escadas e as fileiras. Comparar a fluidez em uma GPU de entrada.
2. Ouvir o ambiente em estéreo entre os lances. Procurar gestos de conversa em pequenos grupos. Zerar o ambiente e confirmar que cessam os movimentos ligados ao murmúrio.
3. Executar um mergulho ou contato com poder. Conferir se a expressão de espanto e as mãos sobem junto com o som, com poses diferentes. No treino não há comemoração de placar.
4. Na partida, comparar um ponto curto, uma troca longa, o fim de game, o fim de set e o fim da partida. Verificar o crescimento e o fim das palmas e o retorno ao repouso, inclusive quando o ponto interrompe o espanto.
5. Silenciar tudo e repetir um lance. Esperar gestos sem áudio. Ativar a redução de movimento no jogo ou no sistema e confirmar que a torcida fica parada. Sair durante os aplausos e conferir o lobby e o próximo treino.

A prévia técnica de 12 segundos repete o enquadramento anterior e o novo, depois aproxima a torcida com reações acionadas em momentos controlados. O [registro dos testes executados](e2e-validation.md#quadra-e-torcida--20122026) separa a demonstração das verificações em partida.

## Movimento dos Beans em quadra (ART-007, proposta de 20/12/2026)

### Etapa 5 · Partida pela internet

**Verificação parcial em um Mac** — Abra `etapa-5-partida-contato-internet/comparar.html`. Os dois navegadores usaram a mesma conexão com o servidor público. A comparação mostra os mesmos dados por câmera nas versões anterior e atual, com a câmera normal e sem o placar ou o áudio.

1. Em **1 · Oito golpes**, avance para o 7º golpe na câmera de Teo e o 8º na câmera de Lia. Alterne a perspectiva e compare em 1× e 0,25×. A câmera do adversário ajuda a ver a bola quando o corpo do jogador a encobre.
2. Em **2 · Pausa na câmera de Lia**, observe a falta de quadros no 5º golpe na câmera de Lia e compare com a visão de Teo. O 6º golpe foi uma tentativa perdida. O vídeo completo tem a primeira partida em 0 e 9 s, a segunda em 18 e 27 s.
3. Compare as marcas com a menor distância em cada versão. As câmeras têm tempos de chegada próprios. A posição da bola usa a amostra desenhada naquele cliente.

**Teste em duas redes ainda pendente**

1. Nos dois computadores autorizados, abrir a mesma cópia local de `teste-duas-redes.html` no Chrome com WebGL 2. Usar duas conexões independentes, por exemplo banda larga em um e acesso móvel compartilhado no outro. Confirmar essa condição separadamente. O arquivo não coleta o IP para comprová-la.
2. No primeiro, selecionar **Criar sala**. No segundo, informar o código em até três minutos e escolher **Entrar na sala**. O arquivo usa o servidor público do jogo e a animação corrigida. Manter as abas visíveis, sem interagir com os controles, até a sequência programada terminar.
3. Em cada computador, clicar em **Salvar registro**. Usar o par `partida-Lia.json` e `partida-Teo.json` da mesma execução. Os arquivos contêm a cena e a resposta aos comandos na respectiva tela. O script não os envia automaticamente.
4. Reproduzir os registros nos dois modelos, conferir a câmera normal e comparar o saque e cada devolução aceita. Separar erros do servidor, pausas de renderização e divergências de animação. Registrar a condição de rede e os resultados em [validações](e2e-validation.md) sem incluir o código de convite nem dados de sessão.

### Etapa 5 · Correção do contato com atraso alto

Abra `etapa-5-partida-contato-rede-ajuste/comparar.html`. O lado esquerdo reproduz a primeira sincronização online, o direito mostra o ajuste. Selecione **3 · Atraso alto** e alterne **Lia** e **Teo**. O MP4 mostra o terceiro ponto a partir de 30 s e 37,5 s, respectivamente.

1. Assista em 1×. Confira se a raquete alcança a bola no lançamento, se o cotovelo acompanha a devolução e se a mão volta à guarda sem interromper o gesto.
2. Use **Próxima correção** para saltar entre os golpes aceitos que antes ficavam sem contato. No terceiro ponto, confira o saque, o 4º e o 5º golpes e o backhand de Teo no 6º. Repita a 0,25× ou avance quadro a quadro. Verifique a mão e o aro acima do saibro.
3. Observe a 7ª tentativa do terceiro ponto e a 6ª do primeiro. O servidor registrou erro em ambas. A raquete deve passar sem buscar a bola. O botão de correções fica desativado quando todos os golpes aceitos já tinham contato na versão anterior.
4. As marcas indicam a menor distância na versão corrigida. As folgas comparam os mínimos ao longo da mesma janela em cada versão. Os tempos medem a confirmação de comandos. As câmeras têm relógios de recepção independentes. Consulte o [registro da reprodução e dos testes online](e2e-validation.md#contato-com-atraso-alto--20122026).
5. Como verificação complementar em computadores distintos, repetir com saque de vantagem, smash, salto, troca de ponto e reconexão. Verificar que a recuperação de um golpe anterior não impede iniciar o próximo.

### Etapa 5 · Partida com latência variável

Abra `etapa-5-partida-contato-rede/comparar.html`. Escolha o ponto e alterne entre **Lia** e **Teo**. Cada perspectiva mantém o tempo observado no respectivo cliente. O comando **Próxima falha visual** salta para um golpe aceito sem contato visível. As marcas cinza indicam tentativas que o servidor classificou como erro e ficam fora da contagem. O vídeo apresenta as duas câmeras de cada ponto, começando pela de Lia.

| Ponto | Lia / Teo no MP4 | Verificação |
| --- | --- | --- |
| 1 · Variação gradual | 0 / 7,5 s | Veja quando a bola aparece no saque e o retorno da raquete no 5º golpe. |
| 2 · Picos curtos | 15 / 22,5 s | Compare o saque nas duas perspectivas. Confira a aproximação no 6º golpe e repita a 0,25×. |
| 3 · Atraso alto | 30 / 37,5 s | Selecione o 6º golpe. Avance até a inversão da trajetória. Observe que o braço já voltou à guarda. Compare com a 7ª tentativa, marcada como erro pelo servidor. |

Os tempos em ms incluem a espera pela confirmação do comando no cliente. A distância é a menor folga observada durante a animação de cada versão. A câmera e o instante de cada par são iguais. A reprodução usa os dados recebidos por dois clientes no mesmo Mac com atraso artificial nos dois sentidos. Para a validação externa, repetir em máquinas e redes diferentes.

### Etapa 5 · Sincronização da raquete

Abra `etapa-5-partida-contato/comparar.html`. À esquerda está a partida da etapa 5 com os membros articulados, antes de corrigir a sincronização. À direita está o mesmo ponto com a correção. O MP4 repete o ponto de nove segundos nas câmeras de Lia e Teo.

1. Em 1×, observe a chegada da raquete, a inversão da trajetória da bola e o retorno à guarda. Verifique se o braço termina o gesto sem acompanhar a bola para longe do corpo.
2. Em **Ir ao contato**, confira o 2º e o 6º golpes pela câmera de Lia e o 9º pela câmera de Teo. Veja o jogador de frente para evitar que o tronco esconda a bola. Alterne o ângulo no mesmo quadro e use as setas para inspecionar a aproximação e a saída a 0,25×. Confira a mão e o aro sobre o saibro.
3. Cada marca corresponde ao contato visual corrigido. As distâncias de antes e depois são medidas no mesmo quadro, entre a superfície da bola e a malha das cordas. Zero indica que a esfera alcança a malha. A menor distância ao longo de cada golpe é uma medição separada, descrita em [validações](e2e-validation.md).
4. Em partida ao vivo, repetir com variações de latência, saque dos dois lados, chegada atrasada, salto, smash e golpe no vazio. Conferir se a animação termina mesmo após um erro. Manter a decisão de acerto no servidor.

### Etapa 5 · Ponto com bola na câmera da partida

Abra `etapa-5-partida/comparar.html`. Veja o ponto completo a 1× em **Lado a lado**. Alterne **Lia** e **Teo** para observar o mesmo instante dos dois fundos de quadra. **Antes** e **Depois** ampliam uma versão por vez, mantendo o enquadramento do jogo. O MP4 mostra primeiro a vista de Lia e, aos 9 s, a de Teo.

1. Confira o saque, a chegada à bola, os apoios de cada jogador e a recuperação para a próxima troca. Observe em especial a transição entre o forehand de Lia (5º golpe) e o backhand de Teo (6º).
2. Em **Ir ao golpe**, escolha uma das nove marcações do servidor. Recue alguns quadros, escolha 0,5× ou 0,25× e observe o instante em que a bola muda de direção em relação à raquete. Quando o corpo encobrir a bola, alterne a câmera com a reprodução pausada. O marcador do servidor e o contato aparente podem diferir pela interpolação do cliente.
3. Registre a fluidez a 1× separadamente da leitura do contato quadro a quadro. A reprodução local usa comandos programados, sem latência de rede, placar ou áudio.

### Etapa 5 · Partida, robô e lobby

Abra `etapa-5/comparar.html` e escolha uma das nove cenas. À esquerda está a versão local imediatamente anterior à integração, com a revisão do backhand alto já feita no treino. À direita está a montagem compartilhada. Cada par usa a mesma câmera e os mesmos comandos. São sequências controladas com os modelos do jogo, sem bola visível. A marca de contato é uma referência da animação. O teste com dois clientes é separado.

Use **Reproduzir** a 1× para julgar o ritmo. Em 0,25×, avance com as setas ou arraste a barra para conferir cada apoio. Em `etapa-5/movimentos.mp4`, cada trecho começa a 1× e se repete a 0,25×. A prévia `previa.gif` reúne os dois golpes do adversário.

| Cena e início no vídeo | O que observar |
| --- | --- |
| 1 e 2 · 00:00 e 00:09 | Compare o forehand em corrida do adversário vermelho e do jogador azul. Observe o joelho da frente, o cotovelo, o pé que impulsiona e o braço livre. |
| 3 · 00:18 | Pause na subida do backhand alto. Confira o espaço entre o aro e os olhos, o giro e o retorno. |
| 4 · 00:27 | Compare com a cena 2. No forehand parado, os pés mantêm a base enquanto o tronco gira. |
| 5 e 6 · 00:36 e 00:45 | Veja a aterrissagem do adversário e a leitura dos dois jogadores pela câmera de jogo. |
| 7 · 00:54 | Acompanhe o braço do robô desde a preparação até a volta à guarda, com a mão junto ao cabo. |
| 8 e 9 · 01:03 e 01:12 | Compare a guarda, a munhequeira e o perfil da pegada nas duas cores durante o giro do lobby. |

Em jogo, repetir os itens 5 e 6 abaixo. Conferir a leitura com bola, troca de lado, reconexão e Time Slow. No lobby, ativar a redução de movimento e verificar se o giro para. Registrar separadamente a avaliação da postura e da fluidez nos [resultados](e2e-validation.md).

### Etapa 4 · Revisão do backhand alto

Em `etapa-4-backhand/comparar.html`, compare o jogador do treino antes e depois da correção. Use 1× para conferir o ritmo e 0,25× para acompanhar a passagem do aro. Use as setas para avançar ou voltar um quadro. A marca **Contato** indica o quadro mais próximo do contato ideal. As sequências usam alvos controlados sem bola.

| Início no MP4 | Vista | Observar |
| --- | --- | --- |
| 00:00 | Detalhe do rosto | Alterne entre **Preparo** e **Subida**. O aro e as cordas devem deixar livres a máscara e os olhos. |
| 00:09 | Câmera original da comparação | Verifique o peso na perna de apoio, o punho abaixo do aro e a abertura do tronco na finalização. |
| 00:18 | Frontal | Confira a borda da máscara e a continuidade do cotovelo nos quadros 60 a 65. |
| 00:27 | Base parada | Confira o giro sem passada adicional e a estabilidade dos pés. |
| 00:36 | Alvo a 1,65 m | Compare com o alvo a 1,45 m e observe a distância entre aro e rosto. |
| 00:45 | Recorte da câmera do treino | Observe o braço da raquete e a volta à guarda pelo lado do jogador. |

Repita no treino com bola, variando a carga do botão esquerdo. Observe se a mão permanece no cabo e o golpe acompanha a bola sem saltos. Registre altura, movimento e instante de qualquer falha. Consulte o [registro da revisão](e2e-validation.md).

### Etapa 4 · Mão livre

Abra `etapa-4/comparar.html` da [comparação local](e2e-validation.md). À esquerda está a etapa 3 e à direita, a etapa 4. Reproduza em 1× e 0,25×. Use as setas para percorrer cada quadro. Os detalhes acompanham o punho e as vistas de corpo inteiro seguem o jogador. Em `etapa-4/movimentos.mp4`, cada cena dura nove segundos.

| Início | Cena | Observar |
| --- | --- | --- |
| 00:00 | Corrida em detalhe | Compare **Impulso** e **Avanço**. O mínimo inicia a flexão e o polegar se acomoda por último. Confira a transição entre punho e munhequeira. |
| 00:09 | Corrida de corpo inteiro | Braço em oposição à passada. A mão relaxa na freada. |
| 00:18 | Forehand em corrida, detalhe | Ao recuar, a mão fecha sem esconder os nós dos dedos. Confira **Preparo**, **Contato** e **Retorno**. |
| 00:27 | Forehand em corrida, corpo inteiro | Contrapeso do braço esquerdo, apoio da perna e retorno à guarda. |
| 00:36 | Backhand alto, detalhe | Abertura dos dedos durante o giro e relaxamento na recuperação. |
| 00:45 | Backhand alto, corpo inteiro | Braço livre afastado do tronco enquanto a raquete cruza o corpo. |
| 00:54 | Forehand parado | Mão livre ativa com os pés estáveis. Confira a mão direita no cabo e a distância ao piso. |
| 01:03 | Saque em detalhe | Bola apoiada na palma, dedos abertos na soltura e mão relaxada no retorno. |

Os golpes usam alvos de teste sem bola. No saque, a câmera segue a mão após a soltura. Repita no treino ao vivo com bola e alterne a duração da carga. Verifique também a pegada direita no salto e no mergulho. Registre a cena, o quadro e a vista de qualquer descontinuidade.

### Etapa 3 · Passada e recuperação

Para rever a base do [plano de movimentação](../superpowers/plans/2026-12-20-movimento-bean.md), abra `etapa-3/comparar.html` e use o seletor de cenas. Compare o mesmo quadro nas duas versões. Reproduza em 1× e 0,25×. As setas percorrem a sequência a 60 quadros/s. No vídeo `etapa-3/movimentos.mp4`, cada cena dura nove segundos.

| Início | Cena | Observar |
| --- | --- | --- |
| 00:00 | Forehand em corrida | Guarda, extensão das pernas, braço livre em oposição, apoio e retomada da passada. |
| 00:09 | Diagonal e inversão | Troca de apoio entre A e D, recuo, parada e retorno à guarda. |
| 00:18 | Backhand alto | Ombro à frente, mão fora do tronco e espaço para o antebraço cruzar o peito. |
| 00:27 | Forehand parado | Pés e joelhos estáveis durante o giro. |
| 00:36 | Salto | Recolhimento dos pés, absorção da queda e retorno. |
| 00:45 | Mergulho sem bola | Raquete à frente, mão acima da quadra e recuperação. Em treino ao vivo, repetir com bola e verificar a passagem para a pose de contato. |
| 00:54 | Saque | Soltura pela mão esquerda, contato e recuperação. |
| 01:03 | Câmera elevada | Legibilidade dos apoios do forehand em corrida no recorte da câmera de jogo. |

Para conferir a pegada aceita, abra `revisao-5/comparar.html`. Em **Ângulos da mão**, alterne entre **Palma**, **Polegar**, **Dedos** e **Dorso**.

Em **Empunhadura**, compare **Guarda**, **Descida** e **Contato**. Confira o encaixe no cabo e a transição da mão para a munhequeira. Em **Corpo inteiro**, reveja o gesto em tempo real. Em `revisao-5/forehand.mp4`, o detalhe vem primeiro e a vista de corpo inteiro começa em 9,44 s.

Para rever a postura de perfil ou o golpe parado, use a terceira comparação nos itens 1 e 2. Os itens 3 e 4 também se aplicam às etapas 3 e 4. Os itens 5 e 6 orientam a revisão da etapa 5.

Abra `comparar.html` da pasta `revisao-3`. Alterne entre **Perfil**, **Empunhadura**, **Três quartos** e **Parado** sem mudar o instante. As setas avançam ou recuam 10 ms. Use **Repetir** em 0,25× ou 1×. Em `forehand.mp4`, as quatro vistas começam em 0 s, 9,44 s, 18,88 s e 28,32 s. As três primeiras mostram a corrida.

1. Em **Perfil**, compare a descida, o contato (160 ms) e a continuação. Verifique a curva entre a coxa e o tênis, o calcanhar traseiro, o antebraço subindo até a munhequeira e o apoio sobre a linha da quadra. Repita em tempo real e em **Três quartos** para avaliar a transição de volta à corrida.
2. Em **Empunhadura**, compare a guarda, a descida (90 ms) e o contato. Observe a palma atrás do mínimo, a ponta do cabo, o polegar cruzando os dedos e a junção com a munhequeira. Confira **Parado** para ver se a mão fica acima do piso e os pés mantêm a base durante o giro.
3. Alterne A/D, avance na diagonal com Shift, recue e pare. Compare a extensão da imagem 1 e o retorno à guarda da imagem 3. Confira a oposição entre os braços, a sola do pé livre e o apoio sem patinação. Refaça com carga curta e longa durante o deslocamento.
4. Repita forehand e backhand em bola baixa, média e alta. Confira em perfil e de costas se o cotovelo muda de lado de repente, se a mão atravessa o tronco ou se o cabo escapa. Observe os dedos livres durante a corrida e o lançamento do saque. Inclua smash, salto, mergulho e recuperação no treino.
5. Confira o robô e as duas cores no lobby. Em dois clientes, observe a mesma passada e o mesmo golpe de cada lado, inclusive após troca de lado e reconexão. Verifique ambos os joelhos, o cotovelo esquerdo, a direita no cabo, o salto e Time Slow. Preserve a leitura da bola, da raquete e do adversário.
6. Em renderização normal, com dois Beans, repita a mesma sequência no mesmo equipamento e navegador, com o mesmo DPR e sombras. Registre mediana e percentil 95 do tempo por quadro, chamadas de desenho e geometrias ativas antes e depois, inclusive ao sair e voltar. Investigue regressões reproduzíveis antes de ampliar a adoção.

Para cada cenário, anote revisão, modo, navegador, clipe ou quadro, resultado e pendências em [validações](e2e-validation.md). Registre separadamente a aprovação da silhueta congelada e da fluidez em velocidade real.

## Comparação entre Firefox e Chrome no desktop (ARC-028)

1. Abra o site em um perfil novo do Firefox com reprodução automática de áudio bloqueada. Ative a preferência por movimento reduzido para acessar o menu sem clicar. Confira se a música aguarda o primeiro clique, começa ao abrir as opções e retorna ao início quando a faixa termina.
2. Com movimento normal, confira a abertura e a transição para o menu. Tente criar sala sem nick e confirme que o aviso e o botão **OK** estão legíveis. Feche, informe um nome e abra os vídeos dos cinco poderes.
3. Compartilhe o convite com uma sessão do Chrome. Escolha vermelho no Firefox e azul no Chrome. Confirme a prontidão de ambos e inicie pelo anfitrião. Compare placar, Stamina, cores e atalhos nas duas perspectivas.
4. Alterne os clientes. Mova cada jogador e salte com Espaço. Observe as duas telas em cada ação. Ative Time Slow e confira a indicação nos dois navegadores. Saia da partida e verifique se houve erros. Os resultados estão no [registro de validação](e2e-validation.md).

## Sons dos botões e avisos de erro

1. Clique no ícone e no texto de **Jogar online** em tentativas separadas. Confira um toque por ação. Compare com **Voltar**, **Menu** no treino e **Sair da partida**. Repita com Enter e com os efeitos em 0%. Confira também **Silenciar tudo**.
2. Tente criar uma sala com o nick vazio. Confira o painel creme sobre a tela levemente desfocada. Em janela larga e estreita, o título, a orientação e o botão único **OK** devem ficar legíveis, sem cortes nem rolagem horizontal. Confirme que o clique, Enter ou Esc fecham o aviso e deixam o nick pronto para digitar. Repita com um nome válido e o convite vazio. O nome deve ser preservado.
3. Tente entrar em uma sala inexistente. Feche o aviso e confira se pode tentar novamente. Bloqueie o vídeo de uma habilidade, abra a demonstração e confirme que é possível abrir outra após **OK**.
4. Verifique que um erro de rebatida ou poder em recarga não abre um diálogo e que sair de uma partida normalmente não exibe erro de conexão.

## Modelo do Bean (ART-004 e ART-005)

1. Compare o modelo com as [ilustrações de referência](../03-art-direction/art-bible.md#forma-e-material). Observe o topo arredondado, o rosto oval, os olhos próximos e a inclinação da faixa. Na abertura horizontal e vertical, confira o saque, o close do Bean vermelho em Time Slow e o fim do smash. Os olhos devem permanecer à frente do rosto quando o tronco gira.
2. Abra uma sala e alterne as cores. Acompanhe uma volta completa da miniatura. Observe os dedos em volta do cabo, o polegar cruzado, a mão livre, o encaixe das munhequeiras e as cordas dentro do aro. Confira a cor das pernas, os cadarços, o acabamento da sola e as duas listras verdes de cada lado do tênis.
3. No treino, carregue e solte forehand, backhand e smash. Salte e mergulhe. Observe se a mão acompanha o cabo até o fim do movimento. No modo robô, confira o olhar do adversário durante a troca de bola.
4. Com dois clientes, observe o mesmo personagem de cada lado da rede. Compare a cor, a empunhadura e o olhar. Quando a bola sair de jogo, os olhos devem voltar ao centro.
5. Confira os lados pela perspectiva do Bean. De frente, a raquete deve aparecer à esquerda da tela e a mão livre à direita. De costas, a raquete aparece à direita. Confira também os planos do Bean vermelho na abertura, em especial o close de Time Slow.
6. Com a mão esquerda abaixada e a palma voltada para a frente, confirme que o polegar aponta para fora, ao lado do indicador. Compare o comprimento do médio e do mínimo, a espessura das pontas e a continuidade entre palma e punho. Na direita, confira se o indicador fica mais próximo das cordas e o polegar cruza os dedos sobre o cabo.

## Abertura do site (UX-036)

Com o vídeo em cache, recarregue a página e confirme que a bola completa um ciclo de 1,3 s sobre o fundo verde, sem antecipar o primeiro quadro do filme. Ative o som durante a espera. Repita usando **Pular** antes de completar o ciclo e verifique se a saída começa de imediato.

1. Recarregue a página inicial com a rede limitada. Confira a bola animada e o percentual transferido quando o tamanho for conhecido. Sem tamanho, a barra deve continuar animada. O menu deve ficar inacessível até o fim da transição. Teste **Pular** e Esc durante a espera e durante a animação. Recarregue após pular e confirme que o vídeo aparece novamente.
2. Use **Ativar som** ainda no carregamento. Confira a preparação do saque diante da torcida e os dois cortes de 9,6 s a 60 fps. Observe os contatos a 1,6 s, 2,8 s, 4 s, 5,6 s, 6,8 s, 7,6 s e 8,8 s. Confira a curva do saque, a corrida elétrica, o rastro violeta, o relógio e a recuperação verde. Compare os gestos da torcida com a trilha e os sons da arena. Confira se a música do menu aguarda o fim da abertura ou o pulo.
3. No smash final, confira se a bola preenche a tela e o fade revela diretamente o título do menu, sem cartela intermediária. Entre no treino e volte. A abertura não deve se repetir. Verifique o acesso direto por convite e repita com movimento reduzido nas opções ou no sistema.
4. Bloqueie o arquivo de vídeo ou a reprodução automática. Confira se o menu continua acessível e se o som do filme termina ao sair.

## Música do menu e lobby (ART-024, ART-025 e UX-031)

1. Confira se a música espera o término da abertura ou o botão **Pular**. Com reprodução automática bloqueada, interaja com o menu. Abra as opções e confira o volume inicial de 24%.
2. Ouça uma volta completa da faixa, cerca de 68 segundos. Passe do menu à criação de sala e entre por convite em outro navegador. Confira se a trilha mantém a continuidade e se há apenas uma faixa tocando por página. Alterne entre abas para conferir a pausa e a retomada.
3. Inicie o treino e uma partida online em duas páginas. Confira se a música desaparece ao entrar na quadra e permanece pausada durante os pontos e a reconexão. Saia para o menu ou a sala e confira a retomada da faixa.
4. Ajuste apenas **Música do menu e lobby**, confira o silêncio em 0% e selecione outro nível. Marque **Silenciar tudo** e recarregue a página. Desmarque e confira a retomada no volume salvo.

## Escuta da arena e dos poderes (AUD-012)

1. Recarregue a página e abra o treino com o som ligado. Ao longo dos 24 segundos da faixa, confira se várias pessoas parecem conversar ao mesmo tempo ao fundo, sem que se destaque uma voz isolada ou se identifique o idioma. Verifique se a brisa é sutil e se há zumbido, cortes ou estalos na repetição. Repita na partida online. Volte ao menu e confirme que o som da arena termina e a música retorna se estiver habilitada.
2. Compare saque, golpe comum, smash, quique e erro. Em um **Perfeito**, procure o impacto da raquete seguido de um brilho curto. No treino com robô e no online, confira se a rebatida do outro lado soa mais distante.
3. Ative **Time Slow**. Confira o relógio e o ambiente abafado. Rebata antes dos cinco segundos e confira o retorno da velocidade normal e o fim do relógio. Repita deixando o efeito expirar e saindo durante o efeito.
4. Em **Curve Shot**, diferencie a ativação do som de curva em voo. Confira a subida de tons em **Recovery**, o deslocamento elétrico e a batida em **Flash Dash**, as bolhas ao armar **Poison Shot** e o efeito de transferência na devolução válida. Uma tentativa bloqueada pela recarga não deve disparar o efeito.
5. Jogue com dois clientes. Compare primeira falta, ponto curto, rally de ao menos cinco quiques e encerramentos de game, set e partida. Cada ponto deve ter um apito seguido de aplausos. A primeira falta não pontua. Confira se a torcida cresce nos encerramentos e se é possível ouvir a bola com clareza na troca seguinte.
6. Nas opções, zere um canal de cada vez e volte à quadra. **Ambiente da arena** controla o fundo contínuo, **Torcida** controla aplausos e **Efeitos sonoros** controla ações e apito. Verifique também **Silenciar tudo** após recarregar a página.
7. Confira o “ohh” discreto da torcida logo após uma bola com curva, veneno, Flash Dash ou rebatida de quem ativou Time Slow. Repita com **F** no treino, acertando a devolução em mergulho. Confira se armar o poder, usar Recovery, errar a bola ou dar uma rebatida comum deixa a torcida quieta. Zere **Torcida** e confirme que o “ohh” desaparece e a brisa permanece.

## Demonstrações de habilidades na sala (UX-013)

1. Crie ou entre em uma sala. Confira os cinco ícones em uma linha abaixo da descrição de **Habilidades**. Abra um poder e use as keycaps numeradas no rodapé do modal para alternar entre nome, custo, recarga, descrição e vídeo sem fechar.
2. Confira a desaceleração até a rebatida em Time Slow, a curva em S, a recuperação de 50% para 55% de Stamina, o teleporte com devolução reta e a passagem do veneno da bola para o adversário.
3. Pause e retome o vídeo. Feche por Escape, pelo × e pelo fundo. Verifique o retorno do foco ao atalho. Com movimento reduzido, confirme que o vídeo espera o comando de reprodução.
4. Antes de confirmar prontidão, reordene duas teclas arrastando os keycaps ou focando uma tecla e usando seta esquerda/direita; confira o HUD ao iniciar. Depois de confirmar prontidão, abra uma demonstração, alterne pelos keycaps e confira que a prontidão é preservada e a ordem não pode ser editada.

## Verificação local — layout da cor, prontidão e cinco poderes (19/12/2026)

Abra uma sala em `http://localhost:5173` com duas sessões. O bloco de escolha de cor deve preencher a largura do cartão; a miniatura 3D fica à esquerda e as duas amostras aparecem em coluna à direita. Alterar a cor deve manter a seleção sincronizada nos dois clientes. O convidado entra ainda como **Aguardando** e vê somente **Estou pronto** como ação da sala; após confirmar, não deve aparecer uma ação de cancelar. Só o anfitrião inicia a partida. A frase genérica “A partida começa quando os dois confirmarem.” não deve aparecer.

No seletor **Habilidades**, confirme cinco atalhos equipados e reordenáveis. Ao iniciar, o HUD e a ajuda devem mostrar as teclas 1–5. Cada jogador pode ativar os cinco poderes, sujeitos aos custos de Stamina, cooldowns e regras já definidos em `packages/game-config/src/training.ts`; poderes não podem ser desligados nas opções da sala. Esta alteração incrementa o protocolo para versão 2.

## Verificação solicitada — salto, cor online e áudio (19/12/2026)

Em uma sala local com dois clientes, confira a miniatura 3D do Bean girando no seletor de cor. Alterne azul/vermelho e confirme que só a cor do corpo do personagem muda; verifique também que a mesma cor é usada pelo avatar nos dois lados. Com movimento reduzido ativo, confirme que a miniatura fica parada. Durante o ponto, pressione Espaço: ambos devem ver o salto e a Stamina do jogador deve diminuir pelo custo configurado; no intervalo, o servidor não deve aceitar um novo salto. Mergulho continua disponível somente no treino.

Após um gesto que libere áudio, escute a ambiência de arena durante o rally, aplausos em pontos e encerramentos, o impacto mais destacado em `Perfect` e o apito ao fechar um ponto. Verifique os controles independentes de volume e mute. O responsável aceitou a mixagem publicada em 20/12/2026. Os testes automatizados não medem a qualidade da mixagem ou a naturalidade do timbre.

## Escopo original do roteiro

O roteiro foi criado para experimentar uma sessão individual na quadra 3D. Ele reutiliza o Game Core e a física Rapier para movimento, colisões e golpes. Os defaults ficam centralizados em `packages/game-config/src/training.ts`. Embora tenham sido provisórios durante os primeiros testes, são os valores finais da versão atual.

Requisitos diretamente exercitados nesta etapa: PRD-004, PRD-005, PRD-010; MOV-001 a MOV-005, MOV-007 a MOV-010, MOV-012 e MOV-014 a MOV-016; SHT-001, SHT-003 a SHT-010; PHY-002, PHY-004 e PHY-005; TRN-001 a TRN-004, TRN-006 e TRN-008; CHR-011; ART-004, ART-007, ART-009, ART-012, ART-015, ART-017 e ART-018; UX-005 e UX-016.

## Iniciar

Na raiz do repositório:

```sh
pnpm install
pnpm dev
```

Abra `http://localhost:5173`, entre no treino e aguarde a contagem inicial. Para finalizar a sessão, use **Menu** no topo da tela.

O Vite usa o carregador nativo de configuração do Node.js 24 e mantém o cache em `.vite/web`, fora de `node_modules`. O servidor Colyseus registra a sala privada `match`; a interface ainda não se conecta a ela. A física usa `@dimforge/rapier3d-compat` 0.21.0 e aguarda sua inicialização WebAssembly antes de criar o mundo.

## Roteiro

1. Na tela inicial, confirme que o acesso disponível é o treino local.
2. Entre no treino. A contagem deve começar em 3 e o lançador deve iniciar sozinho. Confirme que o personagem aparece inteiro na quadra antes e depois da contagem; repita a verificação após movimento, golpe, salto, mergulho e recuperação.
3. Deixe o foco no controle de velocidade e use `W`, `A`, `S`, `D` para se deslocar; confirme que as diagonais funcionam, que as setas ainda ajustam o controle e que soltar WASD interrompe o movimento. Corra com `Shift` e verifique os limites da quadra. Observe se as pernas alternam com o passo e se o tronco acompanha a direção sem parecer rígido.
4. Mova o mouse sobre a quadra para alterar a mira. A mira é mantida somente no lado adversário.
5. Observe o marcador no saibro do seu lado: ele deve indicar a queda estimada da bola e acompanhar a trajetória; compare-o com a sombra que fica diretamente sob a bola.
6. Segure o botão esquerdo: confirme que a raquete prepara o golpe enquanto carrega. Solte e observe o deslocamento lateral, a elevação para bolas mais altas, o contato, a continuação e o retorno à posição inicial. Observe também a rotação do tronco e a transferência de peso; tente clicar novamente durante a animação, que não deve reiniciar. Varie o instante da soltura para observar `Perfeito`, `Bom` e erros no contato. Registre se a sequência parece natural em forehand, bolas altas e smash; essa avaliação manual continua aberta.
7. Em um golpe `Perfeito` ou `Bom`, mire perto da rede e confirme que a assistência ajusta a queda para dentro da quadra adversária e que a trajetória passa acima da rede. Repita mirando para as laterais e o fundo.
8. Use o botao direito quando a bola estiver proxima: confirme a preparacao do corpo e da raquete acima da postura normal, a varredura lateral, o contato e uma devolucao mais potente. Confira se a bola continua cruzando a rede e respeita o teto de velocidade.
9. Recolha e reabra o painel. Ajuste a velocidade do lançador entre os extremos do controle e confirme que a bola continua sendo lançada.
10. Desative **Stamina infinita**, corra com movimento, deixe a barra regenerar e faça um golpe carregado para perceber o efeito provisório da stamina na potência.
11. Confirme que o resumo de bolas, rebatidas, erros e percentual muda. Saia ao menu e entre novamente para verificar que a sessão reinicia.
12. Observe a bola em voo contra o saibro, linhas e fundo. Confirme se o tamanho e o amarelo facilitam acompanhar sua trajetória sem fazer o contato parecer ocorrer antes da sobreposição visual com a raquete.
13. Desative **Stamina infinita** e pressione `Espaço` em pé. Confirme a elevação do personagem e a redução da barra; aguarde aterrissar antes de continuar.
14. Espere a bola vir baixa, quase tocando o chão. Segure `W` em direção à bola e pressione `F`: confirme o mergulho com extensão da raquete, a tentativa automática de devolução sem clique e o consumo de stamina. A rebatida só deve contar se o sensor físico alcançar a bola abaixo do limite provisório. Confirme o bloqueio do movimento durante a recuperação e que ele volta após levantar.
15. Repita o mergulho sem tecla direcional e com stamina abaixo do custo configurado. Observe o direcionamento padrão e confirme que, sem stamina suficiente, nem o mergulho nem a tentativa de golpe começam. A direção, o alcance, a altura máxima de contato e a força da devolução são defaults ainda sujeitos ao playtest.

### Checagem adicional do deslocamento e do mascote

- Pressione D e depois A por cerca de um segundo. O jogador deve correr de lado mantendo o rosto voltado para a quadra; as pernas e os joelhos alternam o passo sem virar as costas.
- Pressione `S` primeiro em repouso e depois logo apos correr com `W`. O jogador deve recuar em marcha a re enquanto preserva o angulo de frente atual; confira o passo invertido, a inclinacao para tras e que ele nao gire para o sentido do deslocamento.
- Observe tronco, braco livre, cotovelos, pernas e joelhos durante caminhada e corrida com Shift. A passada lateral deve ter movimento proprio e retornar suavemente a postura de espera.
- Confirme que a mao azul tem palma, dedos e polegar ao redor do cabo e que permanece presa a empunhadura ao parar, carregar, golpear e mergulhar.
- Confira a silhueta arredondada e mais alongada, o aro suave do painel facial e os dois olhos; compare de frente e de costas com a referencia. O personagem nao deve desaparecer nem sair da tela nas poses testadas.
- No smash com botao do meio, compare preparacao do corpo e elevacao da raquete com o golpe normal. Observe o ponto de contato, a potencia da bola, o cruzamento da rede e se a bola cai dentro da quadra adversaria.
- Repita com Shift e em diagonal. Registre passos cruzados, deslizamento aparente, mao separada do grip ou oscilacao excessiva; os valores atuais continuam provisionais.
- Na raquete (ART-018), confira aro oval, cordas, ponte, grip e continuidade visual durante carga, contato e mergulho. A escala visual `0.90` e o sensor `0.34 x 0.32 x 0.19 m` devem manter contato previsivel sem ampliar o alcance configurado.
## Testes automatizados relacionados

### Menu e partida online (2026-12-11, fluxo anterior)

- Home: conferir wallpaper da arena e ações no centro inferior; abrir em desktop e viewport estreito.
- Criação: o anfitrião informa nick e formato, cria uma sala e copia o convite.
- Convite: abrir o link diretamente em nova sessão; conferir que a tela pede apenas nick e mostra **Entrar e ficar pronto**, sem configurações/criação.
- Sala: confirmar a prontidão automática que existia naquela versão, a prontidão manual do anfitrião e lados opostos já no lobby e após iniciar. O fluxo atual é manual para ambos e está descrito no roteiro de 19/12 acima.
- Movimento: mover cada lado individualmente, conferir atualização nos dois clientes, diagonais, soltura das teclas, atraso e ausência de saltos.
- Saída: convidado sai normalmente; confirmar que não aparece alerta técnico de código `4000` e que o anfitrião recebe o estado de partida interrompida.
- O E2E local passou para menu e rota de convite. O fluxo de sala conectada em duas sessões continua aguardando um ambiente local com os pacotes de workspace instalados; acompanhar em [validação E2E online](e2e-validation.md).

### Profundidade por carga do golpe

- Mire na mesma região horizontal e compare um toque, uma carga parcial e a carga completa, mantendo stamina e timing semelhantes. A bola deve aterrissar progressivamente mais longe da rede conforme a barra carrega, sem ultrapassar os limites da quadra.
- Confira o medidor durante a carga: o preenchimento deve ficar restrito ao anel externo e usar cores intensas e brilho progressivo ao lado do personagem.
- Faça uma devolução com pouca força e confirme que a bola toca a rede, perde o movimento horizontal e cai junto a ela.
- Repita com força suficiente e confirme que a bola cruza a rede.

- `packages/game-config/src/training.test.ts`: defaults provisórios e limite do controle de velocidade.
- `apps/web/src/game/racket-animation.test.ts`: pose em repouso, preparação carregada, movimento lateral, contato na altura estimada, continuação, retorno, elevação do smash e limites da animação.
- `apps/web/src/game/character-animation.test.ts` e `apps/web/src/game/racket-model.test.ts`: direção e suavidade da rotação, passada alternada com flexão de joelhos, parâmetros provisórios e ponto de pegada dentro do grip.
- `apps/web/src/game/mascot-model.test.ts`: limites e proporcoes do corpo bean, painel facial, olhos, palma e dedos da mao.
- `packages/game-core/src/training.test.ts`: normalização, limites da quadra, movimento, stamina, mira, timing, potência, limite de velocidade, previsão de queda e assistência de trajetória com margem sobre a rede.
- `packages/game-physics/src/ccd.test.ts`: passo de física e prevenção de atravessamento por objeto rápido.
- `packages/game-physics/src/initialization.test.ts`: inicialização concorrente do WebAssembly antes do primeiro passo de física.
- `packages/game-physics/src/training-world.test.ts`: passo de 120 atualizações por segundo e contato do sensor de raquete com a bola.
- `apps/web/src/game/training-setup.test.ts`: alcance do alvo do lançador nas velocidades mínima e máxima.
- `apps/web/src/game/training-store.test.ts`: estatísticas e controles do treino.
- `apps/web/e2e/training.spec.ts`: contagem, personagem com malhas visíveis e dimensão mínima dentro da câmera em repouso, carga, golpe, movimento, salto, mergulho e recuperação; rotação gradual ao correr para ambos os lados, articulação de cotovelos/joelhos, mão ancorada ao grip, movimento da raquete, marcador de queda, posição 3D do jogador, lançamento automático, devolução que cruza a rede, contato Rapier, custo de stamina, bloqueio durante a recuperação e ausência de erros no navegador.
- `docs/08-planning/testing-strategy.md`: camadas, comandos e critérios de aceite de testes.

### Registro da alteração de carga e medidor - 2026-12-09

- `pnpm test`: passou, 75 testes em 15 arquivos.
- `pnpm typecheck`: passou, 9 tarefas.
- `pnpm build`: passou, 6 tarefas. O Vite reportou o aviso existente de chunk maior que 500 kB.
- Teste E2E e validação visual/manual: pendentes; não foram executados nesta alteração.

### Registro das cores do medidor e colisão na rede - 2026-12-09

- `pnpm test`: passou, 77 testes em 15 arquivos.
- `pnpm typecheck`: passou, 9 tarefas.
- `pnpm build`: passou, 6 tarefas. O Vite manteve o aviso de chunk maior que 500 kB.
- Teste E2E e validação visual/manual: pendentes; a colisão da bola com a rede foi verificada no teste automatizado do mundo Rapier.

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
- Os testes direcionados e os limites da validação após a correção estão registrados na seção **Revalidação da correção** abaixo.

### Revalidação da correção - 2026-12-04

- `pnpm test -- packages/game-physics/src/initialization.test.ts packages/game-physics/src/ccd.test.ts packages/game-physics/src/training-world.test.ts` foi executado, mas quatro casos que criam mundo falharam porque `@dimforge/rapier3d-compat` não está instalado neste ambiente; um caso de validação de entrada passou.
- `pnpm --filter @tennis-duel/game-physics typecheck` também foi executado e bloqueado pela mesma dependência ausente.
- `pnpm install --lockfile-only --ignore-scripts` foi tentado, mas o sandbox bloqueou a criação de um link simbólico do pnpm com `EPERM`. `pnpm-lock.yaml` permanece sem a nova resolução; o lockfile, já não versionado antes desta correção, precisa ser regenerado em um ambiente que permita ao pnpm concluir.
- A validação manual no navegador após a correção continua pendente. Depois de instalar as dependências, rode `pnpm install`, `pnpm test`, `pnpm typecheck`, `pnpm build` e `pnpm dev`.

### Nova falha no navegador - 2026-12-04

- Após a contagem terminar, a captura mostra `Cannot read properties of undefined (reading '__wbindgen_export')` no painel e o jogador não responde. A troca anterior do pacote, portanto, não passou no aceite de navegador.
- O carregador agora usa o import padrão documentado pelo Rapier. A suíte Playwright valida posição real do jogador, primeiro lançamento, erro do painel e erros de console; resultado depende de instalar e executar a dependência correta no navegador.
- A origem interna exata da referência `__wbindgen_export` permanece pendente até coletar o rastreamento completo com a versão do pacote confirmada.

### Execução da camada de testes - 2026-12-04

- Testes de unidade de Game Core, configuração e estado: 17 passaram em 4 arquivos.
- Build e verificação de tipos de `game-core` e `game-config`: passaram; os pacotes agora emitem declarações `.d.ts` para os consumidores TypeScript.
- Testes e verificação de tipos de `game-physics`: bloqueados porque `@dimforge/rapier3d-compat` não está instalado neste ambiente.
- Verificação de tipos de `apps/web`: bloqueada porque `game-physics` não pôde gerar suas declarações sem a dependência anterior.
- `pnpm test:e2e`: não executado; o executável Playwright ainda não está instalado. A tentativa de atualizar o lockfile segue bloqueada por `EPERM` ao criar link simbólico do pnpm.
- Não foi feita nova validação visual após a troca para importação padrão do Rapier. O aceite permanece pendente até instalar dependências, executar o teste no navegador e repetir o roteiro manual.

### Revalidação após atualizar o lockfile - 2026-12-04

- `pnpm-lock.yaml` agora registra `@dimforge/rapier3d-compat@0.21.0` e `@playwright/test@1.65.2`, com os pacotes transitivos correspondentes. As licenças diretas verificadas são Apache-2.0; a auditoria de dependências transitivas continua pendente.
- `pnpm install --lockfile-only --frozen-lockfile --ignore-scripts --offline --store-dir .pnpm-store`: passou. Valida que manifestos e lockfile são consistentes, mas não baixa nem instala dependências.
- `pnpm install --lockfile-only --ignore-scripts`: bloqueado por `EPERM` ao criar o link simbólico do registro de projetos do pnpm. Uma tentativa com o armazenamento dentro do projeto evitou esse bloqueio, mas a resolução online parou em `ENOTFOUND registry.npmjs.org`.
- `pnpm test`: 23 testes passaram em 7 arquivos; 3 suítes de física não iniciaram porque `@dimforge/rapier3d-compat` não está instalado.
- `pnpm --filter @tennis-duel/game-config typecheck` e `pnpm --filter @tennis-duel/game-core typecheck`: passaram.
- `git diff --check`: passou; mostrou apenas avisos de conversão de finais de linha em dois documentos existentes.
- A integração física e a verificação de tipos de `apps/web` seguem bloqueadas pela dependência ausente. Playwright e navegador também não foram instalados, então o teste E2E e a validação visual continuam pendentes.

### Revalidação no VSCode - 2026-12-06

- O repositório correto abriu no VSCode. O terminal Git Bash integrado apresentou erros de sincronização (`get_proc_lock`) e não executou o comando de instalação de forma confiável.
- No terminal do projeto, `pnpm dev` foi executado, mas falhou porque `turbo` não está instalado/ligado em `node_modules`.
- `pnpm test` foi executado, mas falhou porque `vitest` não está instalado/ligado em `node_modules`.
- `pnpm install --offline --store-dir .pnpm-store` foi bloqueado porque falta o tarball `playwright@1.65.2` no cache local. A tentativa filtrada para `@tennis-duel/web` também foi bloqueada pela ausência de `@react-three/fiber@9.8.2`. A tentativa online anterior falhou com `ENOTFOUND registry.npmjs.org`.
- Revisão do fluxo encontrou que o listener de teclado descartava WASD quando um controle não textual do painel tinha foco. O treino agora aceita movimento com foco no controle deslizante de velocidade, e o teste E2E cobre esse caso sem remover o foco.
- O teste E2E, a física Rapier e a execução visual continuam pendentes: as dependências ausentes impedem iniciar o app e reproduzir a origem completa de `__wbindgen_export` nesta rodada.
- `git -c core.whitespace=cr-at-eol diff --check`: passou.

### Revalidação da raquete e da bola visível - 2026-12-07

- Foram adicionados keyframes provisórios para repouso, preparação, contato e continuação. A animação gráfica e o corpo cinemático da raquete recebem a mesma posição e orientação; o braço direito acompanha a empunhadura. Um golpe ativo não é substituído por uma nova entrada e continua até completar sua animação.
- A esfera visível usa raio provisório de 0,045 m; o collider Rapier mantém 0,034 m. Material e sombra continuam amarelo e sombra no chão.
- `pnpm test`: 34 testes passaram em 11 arquivos. `pnpm typecheck`: 9 tarefas passaram. `pnpm build`: 6 tarefas passaram; o bundle principal permanece acima do aviso de 500 kB.
- `pnpm exec playwright test --project=chromium --list`: identificou o cenário E2E. A primeira tentativa sem configuração local não encontrou o Chromium gerenciado. Com `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` apontando para o Chrome instalado, `pnpm test:e2e` passou (1/1), cobrindo animação de carga, golpe não cancelável, retorno ao repouso, movimento, lançador e ausência de erros de runtime, rede e console.
- Na tela local em `http://localhost:5173`, a cena voltou a mostrar `Simulação ativa`, a bola lançada e nenhum erro de simulação no painel. A tecla `W` moveu a quadra sob a câmera de acompanhamento. A validação visual não substitui o teste E2E nem o playtest de contato, smash e timing.
- A tela inicialmente carregou uma otimização Vite antiga de `game-config` e mostrou `animation.rest` indefinido. Parar o Vite, limpar o cache gerado `.vite/web/deps` e reiniciar resolveu a falha. O servidor de desenvolvimento permanece ativo para validação local.
- O E2E identificou um pedido de `favicon.ico` sem recurso (404); foi adicionado `apps/web/public/favicon.svg` e a verificação final de respostas HTTP passou.
- `pnpm install --offline --frozen-lockfile --ignore-scripts --store-dir .pnpm-store` permaneceu bloqueado por `EPERM` na criação de link simbólico do workspace. Para completar a checagem de tipos neste ambiente, a cópia local ignorada de `game-config/dist` em `node_modules` foi atualizada manualmente; isso não altera os fontes versionados.

### Revalidação local e no navegador - 2026-12-07

- O workspace aberto no VSCode aponta para `C:\Users\Pichau\Projetos\tenis-game`; a aplicação local está disponível em `http://localhost:5173` e o servidor de jogo inicia na porta `2567`.
- `pnpm test`: 28 testes passaram em 10 arquivos.
- `pnpm typecheck`: 9 tarefas passaram em 6 pacotes.
- `pnpm build`: 6 tarefas passaram. O bundle principal do navegador tem 5.500,93 kB após minificação, acima do aviso padrão de 500 kB; a compilação terminou sem falha.
- `pnpm test:e2e` no Chromium: 1 teste passou. A contagem termina, WASD move o jogador mesmo com o slider focado, soltar W interrompe o movimento, o lançador dispara e a página não apresenta erro de runtime, painel ou console.
- Conferência do treino local: estado `Simulação ativa`, sem mensagem de falha no painel. A contagem de bolas e erros aumentou enquanto a cena ficou sem comandos de rebatida; os acertos permaneceram em zero nesse período ocioso.
- Uma tentativa exploratória de automatizar a rebatida com temporização de mouse no Chromium headless não foi estável e não foi incluída como critério aprovado. Rebatida, timing e smash seguem pendentes de validação manual.
- A validação automatizada confirma inicialização, movimento, parada e lançamento. Ainda falta o roteiro manual de mira, rebatida, smash, stamina e reinício da sessão; o aceite dessas interações não é inferido a partir do teste E2E atual.

### Revalidação das dinâmicas de rebatida e previsão - 2026-12-07

- O Game Core agora procura uma queda assistida no lado adversário e só aceita a trajetória se o ponto de cruzamento superar a rede com uma margem configurável. Um teste E2E executa um golpe cronometrado e confirma que a bola segue para o lado adversário acima do topo da rede.
- A raquete recebe um alvo de contato previsto pela posição e velocidade atuais da bola. A animação amplia o deslocamento lateral e ajusta sua altura no contato dentro de limites provisórios; o teste unitário verifica o alcance alto e o teste E2E verifica o deslocamento lateral e vertical durante a preparação.
- O marcador de queda no lado do jogador usa a previsão de próximo contato com o solo. Continua separado da sombra que acompanha a bola no momento atual.
- `pnpm test`: 38 testes passaram em 11 arquivos.
- `pnpm typecheck`: 9 tarefas passaram em 6 pacotes.
- `pnpm build`: 6 tarefas passaram. O bundle principal ficou em 5.506,59 kB, acima do aviso de 500 kB; a compilação terminou sem falha.
- `pnpm test:e2e`: 2 testes passaram no Chrome instalado. Foram verificados movimento/preparação da raquete, marcador no lado do jogador, inicialização sem erros e uma devolução real que cruza a rede para o lado adversário.
- O primeiro E2E encontrou uma cópia otimizada antiga do Game Core no cache gerado do Vite; limpar esse cache e reiniciar `pnpm dev` resolveu a tela em branco. A aplicação está novamente disponível em `http://localhost:5173`.
- O teste automatizado não substitui a validação manual de alcance em bolas altas e laterais, de smash e de timing. Os limites de alcance, a margem da rede e o marcador permanecem provisórios.

### Revalidação de salto e mergulho - 2026-12-07

- `pnpm test`: passou com 41 testes em 11 arquivos, incluindo estados e custos de stamina no Game Core e integração de salto com o piso Rapier.
- `pnpm typecheck`: passou com 9 tarefas em 6 pacotes.
- `pnpm build`: passou com 6 tarefas. O bundle principal ficou em 5.510,54 kB (1.991,76 kB gzip), acima do aviso padrão de 500 kB; a compilação terminou sem falha.
- `pnpm test:e2e` inicialmente não iniciou os cenários porque o Chromium gerenciado pelo Playwright não está instalado. Reexecutado com `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` apontando para o Chrome local, passou com 3 cenários em 24,9 s: contagem/movimento/lançador, devolução cruzando a rede, e salto/mergulho com custo e bloqueio durante a recuperação.
- O E2E confirma o comportamento mecânico. O usuário validou salto, mergulho e recuperação; os parâmetros permanecem provisórios, e o refinamento visual/naturalidade foi registrado abaixo como pendente de `ART-007`.
- A matriz de navegadores Firefox e Edge não foi executada. O servidor local continua disponível em `http://localhost:5173`.
- Validação manual do usuário: salto, mergulho e recuperação foram aceitos mecanicamente. O movimento das pernas, do corpo e da raquete no golpe ainda não parecia natural; uma primeira camada procedural foi adicionada nesta iteração da fase 3. A aceitação subjetiva dessa camada ainda está pendente; a fase 8 mantém o refinamento esportivo definitivo de `ART-007`.

### Primeira camada procedural de animação - 2026-12-07

- `packages/game-config/src/training.ts` centraliza parâmetros provisórios para cadência dos passos, balanço das pernas, oscilação/inclinação do tronco, rotação de preparação e continuação, e transferência de peso.
- A pose é calculada por função determinística e aplicada ao modelo atual durante deslocamento, corrida, salto, mergulho e golpe. A transformação visual da raquete continua sincronizada com o sensor Rapier; a física e o instante de contato não foram alterados.
- Testes unitários verificam alternância de pernas, inclinação, poses de golpe e presença dos parâmetros. Playwright verifica o movimento renderizado e as poses durante o golpe. Capturas locais confirmam execução da cena; somente o playtest do usuário pode dizer se o resultado parece natural.
- `pnpm test`: 47 testes passaram em 12 arquivos.
- `pnpm typecheck`: 9 tarefas passaram.
- `pnpm build`: 6 tarefas passaram; o bundle principal continua acima do aviso de 500 kB.
- `pnpm test:e2e`: 3 cenários passaram no Chrome instalado, com `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` e `PLAYWRIGHT_BASE_URL=http://127.0.0.1:5174`.
- A validação subjetiva das pernas, do tronco e do golpe segue pendente; Firefox/Edge e a avaliação final com referências esportivas continuam na fase 8.

### Postura lateral e devolução rasteira automática - 2026-12-07

- A postura de espera usa rotação lateral provisória de `-0,48 rad` para deixar o braço e a raquete mais visíveis na câmera atual. O golpe normal por clique permanece inalterado.
- O usuário confirmou que `F` deve rebater automaticamente. O mergulho agora anima a inclinação do corpo, extensão do braço de apoio e varredura baixa da raquete. A tentativa só registra ponto de contato se o sensor Rapier tocar uma bola até `0,66 m` de altura e dentro do alcance horizontal provisório de `1,55 m`; F ainda consome stamina e mantém o bloqueio até levantar.
- A trajetória baixa atualiza o alvo da raquete enquanto a bola permanece rasteira e próxima, evitando que o jogador ultrapasse a bola durante o mergulho. O parâmetro de carga automática é `65%` e permanece provisório.
- `pnpm test`: 51 testes passaram em 12 arquivos; `pnpm typecheck`: 9 tarefas passaram; `pnpm build`: 6 tarefas passaram.
- `pnpm test:e2e`: 3 cenários passaram no Chrome instalado em 24,5 s. O cenário de mergulho observou uma bola baixa, executou `W` + `F` sem clique e confirmou uma rebatida real, custo de stamina e recuperação bloqueando movimento.
- Capturas locais conferiram a postura de espera e o mergulho com a raquete visível. A naturalidade continua sob avaliação do usuário; velocidade de aproximação, altura máxima, alcance e força ainda são parâmetros de protótipo.

### Proteção contra desaparecimento do personagem - 2026-12-07

- A regressão foi reproduzida no servidor antigo em `localhost:5173`: a cena tinha malhas do personagem, mas o ângulo de postura veio indefinido da configuração otimizada em cache. Isso gerou rotação `NaN`, ocultando o boneco; ao usar `F`, a mesma instância também falhava por não conter a pose de mergulho `ready`.
- `calculatePlayerRootRotation` agora mantém a transformação finita quando um valor de postura estiver ausente. A checagem visual E2E conta apenas malhas com limites finitos e valida que ocupem uma área mínima da tela, dentro da câmera.
- O E2E confere o personagem em repouso, carregamento, golpe, movimento, salto, mergulho e recuperação. A previsão de queda é verificada logo após o primeiro lançamento, para não perder o estado transitório durante outras ações.
- Para atualizar a instância de desenvolvimento, parei o `pnpm dev` antigo, removi somente o cache gerado `.vite/web/deps` e reiniciei `pnpm dev` pela raiz no VSCode. A tela voltou sem o erro do painel e com o personagem visível.
- `pnpm test`: 52 testes passaram em 12 arquivos. `pnpm typecheck`: 9 tarefas passaram. `pnpm build`: 6 tarefas passaram; o bundle principal ficou em 5.517,88 kB, acima do aviso padrão de 500 kB.
- `pnpm test:e2e` no Chromium local, contra `http://127.0.0.1:5173`: 3 cenários passaram, incluindo devolução que cruza a rede e salto/mergulho com personagem presente durante todas as etapas.
- A validação automatizada não substitui o playtest subjetivo da naturalidade das animações. Firefox e Edge não foram executados nesta rodada.

## Limites conhecidos

- Não há dois jogadores, salas, placar de tênis, saque, regras de game/set, reconexão ou validação no servidor.
- Não há poderes, energia especial, troca de poderes nem cooldowns.
- Salto e mergulho estão ligados a `Espaço` e `F`; distância, velocidade inicial, custos e recuperação permanecem provisórios e pedem validação manual.
- A stamina infinita se aplica ao treino; energia especial não está disponível porque o sistema de poderes está fora desta fatia.
- O percentual usa sucessos e erros registrados. A definição de uma tentativa — por golpe ou por bola lançada — continua pendente de validação.
- Velocidades, timing, custos e regeneração são valores provisórios. O resultado desta sessão deve orientar a próxima revisão.
- A build precisa ser conferida nos navegadores-alvo e em diferentes proporções de tela. Testes de desempenho não foram executados nesta etapa; o bundle principal continua acima do limite que aciona o aviso de tamanho.

### Validacao da passada lateral e da raquete - 2026-12-07

- pnpm test: 58 testes passaram em 13 arquivos. pnpm typecheck: 9 tarefas passaram. pnpm build: 6 tarefas passaram; o bundle principal ficou em 5,522.15 kB após minificação e segue acima do aviso padrão de 500 kB.
- pnpm test:e2e no Chromium local: 3 cenários passaram em 23.9 s. O primeiro cobre deslocamento A/D nos dois sentidos, alternância lateral das pernas, compensação do tronco/braço, orientação estável, personagem visível e modelo da raquete montado.
- Os testes de geometria confirmam cabeça oval vazada, cordas cruzadas e volumes finitos para garganta, cabo, grip e tampa. A interface de teste verifica ao menos seis malhas, a cama de cordas e dimensões válidas durante a sessao.
- O primeiro E2E encontrou que uma dependência local antiga podia omitir parâmetros novos e produzir rotação NaN. O fallback de animação foi coberto por teste unitário; a aparencia usa a geometria procedural provisória conforme ARC-024.
- pnpm install offline frozen-lockfile nao concluiu neste ambiente: o Windows bloqueou a criação do link simbolico exigido pelo pnpm com EPERM. Para esta validação, o pacote local instalado foi sincronizado manualmente com o build do workspace; a reinstalação normal precisa ser feita em ambiente que permita esse link.

### Corrida articulada e pega da raquete - 2026-12-07

- Requisitos relacionados: `MOV-001`, `MOV-003` a `MOV-005`, `MOV-009`, `MOV-010`, `CHR-011`, `ART-007` e `ART-018`. Nenhum requisito aprovado foi alterado; o giro e os ajustes de animação são provisórios.
- A passada agora alterna pernas e joelhos mantendo o rosto voltado para a quadra nos dois sentidos A/D. Bracos e pernas tem segmentos articulados; o deslocamento para os lados nao gira o personagem de costas.
- A mão de golpe acompanha um ponto fixo na empunhadura do modelo em repouso, carga, golpe, corrida, salto, mergulho e recuperação. O E2E confere distância menor que `0,001` unidade entre a mão e o anchor do grip.
- `pnpm test`: 61 testes passaram em 13 arquivos. `pnpm typecheck`: 9 tarefas passaram. `pnpm build`: 6 tarefas passaram; o bundle principal ficou em 5.526,63 kB, acima do aviso de 500 kB.
- `pnpm test:e2e` no Chrome instalado: 3 cenários passaram em 25,8 s. O fluxo cobriu corrida A/D, orientação, articulação, contato da mão com o grip, golpes, salto, mergulho e visibilidade do personagem.
- A tela local foi inspecionada e carregou com o personagem e a raquete visíveis. A aceitação da naturalidade pelo usuário e a matriz Firefox/Edge permanecem pendentes.

### Smash com retorno mais potente - 2026-12-07

- A assistencia de mira ganhou uma segunda busca para alvos mais profundos no lado adversario quando a velocidade do smash nao permite uma trajetoria curta segura. A busca respeita margem sobre a rede, elevacao maxima e limites da quadra.
- `pnpm test`: 67 testes passaram em 14 arquivos; inclui calculo de trajetoria profunda a 24 m/s. `pnpm typecheck`: 9 tarefas passaram. `pnpm build`: 6 tarefas passaram; o bundle principal ficou em 5.528,19 kB e continua acima do aviso de 500 kB.
- `pnpm test:e2e` passou em Chromium nos 4 cenarios em 31,5 s. O fluxo de smash confirmou preparo alto da raquete, contato real sem erro no painel, potencia superior e cruzamento da rede.
- Validar manualmente a sensacao de potencia, o timing e a naturalidade da sequencia; Firefox e Edge continuam pendentes.

### Bean alongado, raquete proporcional e recuo - 2026-12-07

- Compare a silhueta frontal e lateral com a imagem de referência: corpo um pouco mais alto que largo, ainda arredondado; face clara deslocada com aro; olhos visíveis durante corrida e recuo.
- Confira se a mão permanece no grip, se a raquete parece proporcional ao personagem e se o ajuste de escala não dificulta localizar o ponto de contato.
- Pressione `S` parado e depois de avançar com `W`; confira marcha para trás com orientação preservada, pernas alternadas e tronco compensando o movimento. Repita `S+A` e `S+D` para validar diagonais sem giro em direção à rede.
- Repita o mergulho `F` contra bolas baixas em 16 m/s. Confirme a rebatida automática quando a bola está ao alcance e observe a recuperação antes de voltar a mover.
- A versão usa aproximação procedural da referência 2D. Para reproduzir um modelo 3D exato, ainda é necessário fornecer um arquivo GLB/GLTF com licença de uso definida.
- Resultado automatizado desta rodada: 67 testes unitários, 9 tarefas de typecheck, 6 tarefas de build e 4 cenários E2E Chromium passaram; o teste de mergulho passou também em três repetições. A aceitação visual e a naturalidade continuam pendentes de validação manual.

### Camera elevada, carga do smash, pegada e rastro - 2026-12-07

1. Entre no treino e confirme que a camera elevada acompanha suavemente o jogador; veja as duas metades da quadra, a rede e os quatro cantos das linhas principais.
2. Segure o clique esquerdo e depois o direito: o medidor circular deve aparecer sobre o personagem e encher ate 100%; solte e confirme backhand e forehand, respectivamente. Use o botão do meio para o smash. Compare cargas curtas e longas. A raquete e o corpo devem preparar o smash enquanto o botao estiver pressionado. Ao soltar, o golpe deve varrer de lado e para cima, atingir a bola no contato fisico e continuar o movimento sem salto de pose.
3. Observe a palma na parte baixa do cabo durante repouso, preparacao, contato e continuacao. A mao nao deve atravessar ou se soltar da empunhadura.
4. Acompanhe a bola durante o voo: deve haver um rastro azul-ciano curto, afunilado e com desaparecimento gradual. Confirme que ele nao permanece parado nem encobre a bola ou a quadra.
5. Compare a forca de smash curto e carregado. Registre se a diferenca e perceptivel e se a bola continua dentro do limite de velocidade e da quadra adversaria.

Os valores atuais de camera, carga, potencia e rastro sao defaults provisorios editaveis; este roteiro nao substitui a aprovacao manual desses parametros.

### Revalidação do ambiente local - 2026-12-07

- `pnpm test`: 72 testes passaram em 15 arquivos. `pnpm typecheck`: 9 tarefas passaram. `pnpm build`: 6 tarefas passaram; o bundle principal ficou em 5.534,51 kB e permanece acima do aviso de 500 kB.
- A aba do Chrome em `http://localhost:5173/` abriu em branco. O console registrou que o módulo carregado de `@tennis-duel/game-core` não exportava `calculateSmashPowerMultiplier`, embora `packages/game-core/src/training.ts` e o build atual exportem a função.
- A porta 5173 e o lock de desenvolvimento continuam ocupados por uma instância anterior. O ambiente desta validação não conseguiu encerrar esse processo; o teste E2E falhou ao iniciar/reutilizar o servidor e, portanto, não foi aprovado nem concluído nesta rodada.
- É necessário parar o `pnpm dev` antigo no terminal que o iniciou e executar `pnpm dev` novamente. Depois, repetir `pnpm test:e2e` e confirmar manualmente que a aba não está branca, que o treino inicia e que os controles do roteiro funcionam.

### Recompilação e tentativa de retomada - 2026-12-07

- `pnpm exec turbo run build --force`: 6 tarefas passaram sem cache; o módulo compilado de `@tennis-duel/game-core` contém `calculateSmashPowerMultiplier`. `pnpm test`: 72 testes passaram em 15 arquivos. `pnpm typecheck`: 9 tarefas passaram. `pnpm exec playwright test --list`: 12 casos carregados.
- `pnpm dev` iniciou o Vite em `localhost:5173` e o servidor Colyseus em `2567`, com reotimização das dependências pelo Vite. O navegador conectado a esta sessão não conseguiu alcançar a porta local para confirmar o conteúdo visual; não registrei a correção em runtime como validada.
- O E2E no endereço padrão falhou ao iniciar por causa da instância antiga. A execução isolada em `127.0.0.1:5174`, agora com `--bypass-lock`, ficou aguardando a disponibilidade do servidor sem listar cenários e foi interrompida após 150 s. O teste de navegador continua pendente e não foi aprovado.

### Correção da dependência local desatualizada e recompilação - 2026-12-08

- A tela branca vinha da resolução de `@tennis-duel/game-core` para uma cópia antiga em `node_modules`, sem a exportação `calculateSmashPowerMultiplier`. O Vite agora aponta os três módulos usados pelo treino (`game-config`, `game-core` e `game-physics/training-world`) diretamente para o código-fonte do monorepo e os exclui da otimização de dependências. Isso evita servir cópias antigas desses módulos durante desenvolvimento e build.
- `pnpm exec turbo run build --force`: 6 tarefas passaram sem cache; `vite build` transformou 47 módulos. O aviso de bundle acima de 500 kB permanece (5.534,51 kB).
- `pnpm test`: 72 testes passaram em 15 arquivos. `pnpm typecheck`: 9 tarefas passaram. `pnpm exec playwright test --list`: 12 casos foram carregados.
- Foi tentado `pnpm test:e2e` em `127.0.0.1:5174`, usando o Chrome local e o servidor isolado com `--bypass-lock`; o Playwright não detectou a URL de prontidão e não iniciou nenhum cenário. A tentativa foi interrompida, portanto E2E e confirmação no navegador continuam pendentes, sem serem marcados como aprovados.

### Quadra, câmera fixa, medidor e leitura da bola - 2026-12-08

- A largura da quadra local foi ampliada para 10,5 m; as linhas, rede, limites físicos, colisões e assistência de mira continuam vinculados ao mesmo parâmetro. A medida é provisória do treino arcade e não redefine quadras oficiais.
- A câmera agora fica fixa e enquadra a quadra; o personagem se desloca sem a câmera acompanhar. O medidor de carga foi reduzido, removido o texto visível, posicionado ao lado do jogador e usa um arco circular azul-vermelho.
- A esfera visível foi ampliada para raio de 0,07 m mantendo o collider físico inalterado em 0,034 m. O rastro passou a branco e teve a opacidade e a largura reduzidas para permanecer leve.
- `pnpm test`: 73 testes passaram em 15 arquivos. `pnpm typecheck`: 9 tarefas passaram. `pnpm exec turbo run build --force`: 6 tarefas passaram; o bundle principal ficou em 5.534,05 kB, acima do aviso de 500 kB.
- No Chrome em `localhost:5173`, o treino abriu, mostrou o mascote e enquadrou a quadra inteira com câmera fixa. O personagem se deslocou sem a câmera acompanhar. O shader do rastro agora declara o atributo `color` usado pela geometria; antes dessa correção o console havia registrado erro de compilação do shader.
- `pnpm test:e2e` foi tentado contra o servidor ativo e em porta isolada, mas o processo de teste não conseguiu reutilizar `localhost:5173` e o servidor temporário esbarrou no lock do Vite. Nenhum cenário E2E iniciou; não está aprovado. Falta validar visualmente a carga durante o pressionamento e a leitura do rastro branco em movimento.

### Zoom, anel de carga e custo do smash - 2026-12-08

- A câmera recebeu aproximação leve, mantendo ângulo e campo de visão; conferir no playtest que os quatro cantos seguem visíveis.
- O medidor circular permanece pequeno e sem texto, com centro transparente; a faixa de carga é azul-clara no início e progride até vermelho.
- O smash do botão do meio consome 40% da stamina máxima em cada rebatida bem-sucedida (40 pontos em 100), sem depender do tempo de carga. O custo do golpe normal segue proporcional à carga. O modo de stamina infinita continua sem consumo.
- `pnpm test`: 74 testes passaram em 15 arquivos. `pnpm typecheck`: 9 tarefas passaram. `pnpm build`: 6 tarefas passaram; o bundle principal segue acima do aviso de 500 kB.
- E2E não foi executado nesta rodada; validar visualmente o anel durante a carga e a redução da barra após um smash bem-sucedido.

### Ajuste de leitura da quadra e do medidor - 2026-12-08

- O anel de força foi reduzido de 38 px para 32 px em desktop e de 34 px para 28 px em telas menores; o recorte interno acompanha a redução e preserva apenas o aro preenchido.
- A largura provisória da quadra de treino passou de 10,5 m para 11 m. Colisões, limites e mira continuam usando o parâmetro centralizado de largura; a medida não altera a quadra oficial.
- Próxima validação manual: confirmar se a bola, o jogador e as linhas continuam legíveis com a quadra mais larga, e se o anel permanece visível junto ao personagem sem competir com a ação.

### Motor compartilhado de pontuação - 2026-12-09

- Implementado `packages/game-core/src/match.ts` para pontos, deuce, games, sets, formatos de partida, alternância de saque, troca de lados, intervalos e vencedor.
- `pnpm test`: 85 testes passaram em 16 arquivos, incluindo 8 casos do motor de pontuação.
- `pnpm typecheck`: 9 tarefas passaram.
- `pnpm build`: 6 tarefas passaram; Vite ainda alerta que o pacote JavaScript excede 500 kB.
- E2E não executado. O motor ainda não está conectado à interface de partida nem a uma sala Colyseus; integração segue como próxima fatia.
## Estado da validação multiplayer

- A sala privada e o estado de lobby têm testes automatizados de regras; isso não substitui teste manual de dois navegadores.
- Pendente: validar em dois navegadores criação, compartilhamento de convite, entrada do segundo jogador, prontidão, configurações e início. O cliente web já conversa com a sala usando o SDK Colyseus 0.18.10.
- Pendente: sincronizar movimento, bola, física e placar com autoridade do servidor; o modo treino continua local.
- O bundle de navegador do SDK Colyseus 0.18.10 está em `apps/web/public/vendor/`; sua licença MIT está junto ao bundle. `VITE_GAME_SERVER_URL` permite configurar o endpoint do servidor; o padrão local usa a porta 2567.
- Smoke de integração Node com dois clientes passou: criar, entrar, ambos prontos e iniciar a sala. O E2E da tela inicial passou; o E2E de dois navegadores encontrou e levou à correção de um conflito no fallback HTTP. A repetição ficou bloqueada pelo auto-review ao iniciar o servidor Vite, por tentativa de telemetria externa do Visual Studio; não foi tratada como aprovada.
- `pnpm test`: 90 testes passaram em 17 arquivos; `pnpm typecheck`: 9 tarefas passaram; `pnpm build`: 6 tarefas passaram. O Vite mantém o alerta de bundle acima de 500 kB.
- Smoke test do servidor: a porta padrão 2567 já estava ocupada; em 2568 o processo iniciou, mas a verificação HTTP local expirou sem resposta. Repetir a validação de saúde e da sala em ambiente sem conflito de porta.

### Contrato estrutural de inputs online - 2026-12-10

- Registrada a aprovação `DEC-MP-001` para o baseline do protocolo autoritativo. `Input` agora é discriminado por ação: `move` exige direção e sprint; `chargeStart` exige `shotType` (`regular`/`smash`); `chargeRelease`, `jump`, `dive` e `ability` têm campos permitidos próprios. O evento independente `smash` foi removido do contrato.
- Validador estrutural exige `seq` inteiro seguro positivo, `tick` inteiro seguro não negativo, componentes de direção em `[-1, 1]`, campos por ação e tipo de golpe explícito. Ele não aplica janela temporal, fase ou tamanho bruto da mensagem; esses controles dependem do transporte/estado da sala.
- `InputSessionGuard` verifica sequência crescente por instância; os estados contínuos são coalescidos e amostrados a no máximo 30 vezes/s. O guard já está ligado à sala para os comandos `move`. Janela temporal, taxa de eventos pontuais e limite bruto no transporte continuam pendentes.
- `pnpm exec vitest run packages/game-protocol/src`: 8 testes em 2 arquivos passaram. `pnpm --filter @tennis-duel/game-protocol build` passou. `pnpm typecheck`: 9 tarefas passaram.
- Prova isolada no Node `v24.16.0`: `createTrainingPhysicsWorld` criou o mundo Rapier, executou um passo com `1/120 s` e liberou os recursos. Não mede performance por sala nem taxa sustentada.
- Não foram iniciados o cliente web nem o servidor de jogo. Integração da simulação com a sala e sincronização continuam pendentes.

### Primeira camada de movimento autoritativo - 2026-12-10

- `MatchRoom` agora cria `MatchMovementSession` ao iniciar; o servidor processa entradas `move` em passo nominal de 60 Hz, publica posições canônicas no estado Colyseus a 30 Hz e envia confirmação de sequência/stamina somente ao cliente correspondente. A movimentação reutiliza o `Game Core` e defaults provisórios do treino; não implementa bola, golpes, regras ou placar.
- O segundo jogador usa coordenadas de controle locais e tem posição espelhada no estado canônico. Um teste detectou o primeiro vetor de movimento invertido para esse lado; a transformação foi corrigida.
- `pnpm exec vitest run packages/game-protocol/src apps/game-server/src/match-movement-session.test.ts`: 12 testes em 3 arquivos passaram (8 do protocolo e 4 da sessão de movimento).
- Typecheck isolado do servidor passou com `tsc --noEmit` e um `tsconfig` temporário apontando diretamente para os fontes atuais dos pacotes workspace. A primeira tentativa, usando declarações antigas em `dist`, encontrou divergência de tipos; a verificação foi corrigida para usar a fonte e passou. O arquivo temporário foi removido. O typecheck/build padrão do workspace ainda depende de links locais que não puderam ser criados: `pnpm install --lockfile-only --offline` falhou com `EPERM` no cache pnpm e junctions foram negadas pelo ambiente. Build atual do servidor não foi confirmado.
- Não foram iniciados o cliente web nem o servidor Colyseus. A interface ainda não envia `input` nem mostra as posições autoritativas; teste de dois clientes continua pendente.


### Movimento online conectado no cliente - 2026-12-10

- Quando a sala entra em in_progress, a tela abre a quadra 3D online. WASD/setas controlam o jogador local; Shift solicita corrida. Comandos move saem a 30 Hz com sequência crescente e tick observado do servidor.
- O cliente renderiza as posições públicas recebidas, suaviza a interpolação visual, rotaciona a visão para manter o próprio lado próximo e mostra stamina/ack privados do próprio jogador.
- pnpm --filter @tennis-duel/web typecheck passou; pnpm --filter @tennis-duel/web build passou. Vite reportou o chunk principal com 5,549 kB, acima do aviso de 500 kB.
- pnpm exec vitest run apps/web/src/multiplayer/movement-input.test.ts packages/game-protocol/src apps/game-server/src/match-movement-session.test.ts: 14 testes em 4 arquivos passaram.
- Não foi aberto navegador nem iniciado o cliente/servidor local. A integração online ainda não foi validada ao vivo; bola, golpes, regras e placar seguem pendentes.


### Divisão dos chunks do frontend - 2026-12-10

- TrainingScene, LobbyScreen e a cena de partida carregam sob demanda. A build do frontend passou; o chunk inicial ficou em 230,34 kB (72,80 kB gzip), deixando a cena 3D fora do carregamento inicial.
- A build ainda informa chunks grandes: react-three-fiber 917,29 kB e TrainingScene 4.389,29 kB. O tamanho total transferido e a divisão adicional da cena precisam de trabalho; este registro não representa medição em navegador.
- pnpm --filter @tennis-duel/web typecheck passou após a alteração.

### Build após lazy loading da quadra online - 2026-12-10

- O build final criou chunks próprios para lobby (8,70 kB) e partida (5,53 kB); a tela inicial continuou com 230,34 kB (72,80 kB gzip). A quadra usa react-three-fiber (917,29 kB), e o treino usa um chunk de 4.389,29 kB.
- Typecheck e build do frontend passaram após esta alteração. O aviso de chunks grandes permanece para os módulos 3D. A validação é de build, sem execução em navegador.
### Física, golpes e pontuação online - 2026-12-10

- A sala cria o mundo físico somente depois do comando do anfitrião. A bola avança em dois passos Rapier de 1/120 s por tick nominal de 1/60 s; `chargeStart`/`chargeRelease` medem potência no relógio do servidor. O cliente envia mira e renderiza bola/placar recebidos.
- O servidor usa assistência de trajetória para golpes que passam pela rede; se não houver trajetória de quadra alcançável, tenta uma trajetória de impacto na rede. A zona de rebatida é uma caixa espacial configurada na liberação; não representa ainda colisão com uma raquete animada.
- O primeiro quique dentro do lado adversário mantém a bola ativa; o segundo quique, bola fora ou rede encerra o ponto. Esses eventos são convertidos em pontos pelo motor compartilhado; intervalos, games, sets e vencedor são publicados.
- Typecheck do frontend e typecheck isolado do servidor passaram. Typecheck do pacote de física passou. Build de produção do frontend passou com chunks lazy: entrada 230,34 kB; R3F 917,29 kB; treino 4.389,29 kB.
- Testes focados: 29 testes passaram em 7 arquivos, incluindo movimento, protocolo, trajetórias Rapier, ponto na rede/duplo quique e atribuição de pontuação. O teste de duplo quique também verifica que o primeiro quique não encerra o rally.
- A validação ao vivo com dois clientes não foi feita; não foram iniciados navegador, jogo nem servidor local. Build padrão do servidor continua pendente por links workspace que este ambiente não conseguiu instalar.
- Limitações para a próxima fatia: colisão física da raquete, janela de timing Perfect/Good/Miss, validação completa de saque/troca de lados, integração com dois clientes e fechamento dos limites de rede do protocolo.

### Verificação após integração da sala - 2026-12-10

- Typecheck web, typecheck do pacote de física e typecheck isolado das fontes atuais do servidor passaram. `pnpm exec vitest run` focado em bola, pontuação, movimento, protocolo e motor de partida: 29 testes em 7 arquivos passaram.
- O build padrão do servidor foi tentado após compilar os pacotes workspace; falhou porque os links locais de `@tennis-duel/*` estão ausentes neste checkout, causando resolução de declarações antigas e subpaths inexistentes. A tentativa não iniciou o servidor.
- Não foram abertos navegador nem cliente web. Não há evidência de partida conectada entre dois clientes; aceite online permanece pendente.

### Duas tentativas de saque no servidor - 2026-12-10

- A simulação diferencia falta no saque (rede ou primeiro contato fora do lado adversário) de erro durante o rally. A primeira falta deixa a sala aguardando novo saque; na segunda, o motor atribui o ponto ao recebedor.
- A interface mostra “Falta no saque”. As caixas diagonais oficiais e a alternância do lado de saque por ponto ainda não foram implementadas.
- Testes focados de bola e pontuação: 8 passaram em 2 arquivos. Typecheck do frontend e do Game Core passaram. Sem inicializar cliente ou servidor.

### Caixa diagonal e alternância de saque - 2026-12-10

- A partida guarda `serveSide` no motor de pontuação e alterna Deuce/Ad a cada ponto atribuído. A simulação calcula o saque dentro da caixa diagonal correspondente, considera a margem física da bola e identifica falta no primeiro quique fora da área.
- O estado público inclui sacador e lado do saque; a interface mostra essas informações. Testes também cobrem as duas direções da caixa e alternância por ponto.
- 35 testes em três arquivos (física de bola, movimento/placar compartilhado) passaram; typecheck do Game Core, física e frontend passaram. Sem iniciar jogo, servidor ou navegador.

### Verificação completa após caixa de saque - 2026-12-10

- `pnpm test`: 112 testes em 22 arquivos passaram.
- Typecheck do frontend, Game Core e Game Physics passou; typecheck do servidor passou com aliases temporários para os fontes atuais do monorepo.
- Build do Game Core e build de produção do frontend passaram. Permanecem os avisos de bundle 3D acima de 500 kB (R3F 917 kB, treino 4.389 kB).
- Não foi iniciado o jogo, servidor ou navegador. A partida online entre dois clientes ainda não foi validada.

### Swing autoritativo e qualidade do contato - 2026-12-10

- `chargeRelease` agora inicia um swing no servidor; a bola só é devolvida se houver contato permitido durante a janela configurada. O servidor classifica Perfect/Good/Miss sem aceitar qualidade enviada pelo cliente.
- Perfect preserva potência e mira; Good reduz potência e retenção de mira; Miss não altera a trajetória da bola. Saques são lançados no instante ideal configurado. Devoluções antes do primeiro quique e segundo golpe consecutivo do mesmo jogador são rejeitados.
- O cliente recebe e mostra o resultado localizado como PERFEITO/BOM/ERRO. A zona de contato segue AABB provisória e não usa ainda um collider de raquete animada.
- `pnpm test`: 116 testes em 23 arquivos passaram. Typecheck do frontend e do servidor (com aliases temporários para os pacotes workspace) passou; build de produção web passou. O build ainda alerta para os chunks 3D grandes.
- Nenhum jogo, navegador ou servidor persistente foi iniciado. A partida conectada com dois clientes continua sem validação ao vivo.

### Proteção das entradas multiplayer - 2026-12-10

- `InputSessionGuard` rejeita ticks observados fora da janela de -120/+6 em relação ao tick atual, limita movimento a 60 mensagens/s com burst 60 e ações pontuais a 8/s com burst 10. A sessão continua aplicando movimento a no máximo 30 Hz.
- `MatchRoom` rejeita payload de input acima de 1.024 caracteres JSON e limita avisos de erro/rate limit a um por segundo por sessão, reduzindo amplificação de respostas.
- `pnpm test`: 119 testes em 23 arquivos passaram. Typecheck web, protocolo e servidor por fontes passou. Sem iniciar cliente ou servidor persistente.
- Ainda falta limitar tamanho bruto na camada WebSocket/Colyseus e testar jitter/perda de rede com dois clientes.

### Teto bruto do transporte WebSocket - 2026-12-10

- `WebSocketTransport` agora configura `maxPayload` em 4 KiB para impedir quadros de entrada excessivos antes de chegarem ao handler da sala. O limite de input decodificado de 1.024 caracteres continua em vigor.
- A suíte completa passou: 119 testes/23 arquivos. Typechecks do servidor por fontes, protocolo e frontend passaram. Não foi aberta conexão nem iniciado processo de jogo.
- Ainda é necessário confirmar o tamanho dos frames de handshake/patch do Colyseus e testar dois clientes com latência real; o teto escolhido é provisório até essa validação.

### Build completo do monorepo - 2026-12-10

- `apps/game-server/tsconfig.json` agora resolve tipos a partir das declarações geradas dos pacotes locais, evitando depender dos links workspace ausentes durante a compilação. O `tsconfig` raiz do servidor não altera os imports emitidos: o runtime continua usando os nomes oficiais `@tennis-duel/*`.
- `pnpm build`: 6 tarefas passaram (Game Config, Game Core, Game Physics, Game Protocol, Game Server e Web). `pnpm typecheck`: 10 tarefas passaram. `pnpm test`: 119 testes em 23 arquivos passaram.
- O bundle web ainda alerta para chunks 3D grandes. Nenhum jogo, navegador ou processo de servidor foi iniciado; instalação limpa e conexão de dois clientes continuam pendentes.

### Predição e reconciliação de movimento online - 2026-12-10

- O jogador local aplica movimento e atualiza imediatamente a stamina prevista usando a mesma velocidade, limites, corrida e consumo do motor compartilhado; o ack recebido corrige a stamina e reaplica o gasto dos comandos que continuam pendentes. Estado privado do servidor traz posição canônica, `serverTick`, stamina e `ackSeq`; o cliente corrige a base e reaplica apenas comandos ainda não confirmados. O rival continua interpolado a partir do estado público.
- Foram adicionados testes para resposta local imediata, remoção de movimentos confirmados, replay dos comandos pendentes e rejeição de estado privado antigo por tick/ack.
- `pnpm test`: 124 testes em 24 arquivos passaram. `pnpm typecheck`: 10 tarefas passaram. `pnpm build`: 6 tarefas passaram, incluindo servidor e web; o aviso de chunks 3D acima de 500 kB permanece.
- Nenhum navegador, jogo ou servidor persistente foi iniciado. A simulação com dois clientes, variação real de latência e compatibilidade do teto WebSocket de 4 KiB com handshake/patch Colyseus continuam pendentes.

### Interpolação da bola online - 2026-12-10

- O cliente agora recebe `serverTick` e velocidade junto da posição autoritativa. Um buffer curto interpola entre snapshots e extrapola a trajetória por no máximo 100 ms em lacunas; novo estado do servidor corrige a renderização. Isso não altera física nem regras no cliente.
- Quatro testes cobrem interpolação entre ticks, extrapolação curta com gravidade, ticks duplicados/antigos, troca de atividade e dados inválidos.
- `pnpm test`: 131 testes em 26 arquivos passaram. `pnpm typecheck`: 10 tarefas passaram. `pnpm build`: 6 tarefas passaram; os chunks 3D seguem acima de 500 kB.
- Nenhum jogo, navegador ou servidor foi iniciado. A leitura visual com dois clientes e pacotes atrasados ainda requer validação ao vivo.

### Sombra e indicador de queda da bola online - 2026-12-10

- A bola online agora projeta uma sombra no piso que reduz de tamanho/opacidade conforme sua altura e mostra um anel luminoso na previsão da próxima queda dentro da quadra. Se a previsão sair dos limites ou a física recebida for inválida, o anel some.
- O cálculo reutiliza `predictBallLanding` e defaults compartilhados de gravidade/dimensão. É feedback visual local; placar, faltas, rede e limites permanecem decididos no servidor.
- Foram adicionados três testes para aterrissagem dentro, fora e dados/posição inválidos. `pnpm test`: 131 testes em 26 arquivos; `pnpm typecheck`: 10 tarefas; `pnpm build`: 6 tarefas passaram. O aviso de chunks 3D acima de 500 kB permanece.
- Nenhum jogo, navegador ou servidor foi iniciado. Validação visual e de previsão em rede real seguem pendentes.

### Cancelamento e expiração da carga de golpe - 2026-12-10

- O cliente envia `chargeCancel` se a janela perde foco, fica oculta ou recebe `pointercancel`; somente o botão que iniciou a carga pode liberá-la como golpe. O servidor cancela sem disparar e descarta cargas esquecidas após o tempo máximo de carga mais uma tolerância de 5 s.
- Expiração informa erro e registra `Miss`; a proteção é server-side mesmo que o cliente não consiga enviar o cancelamento.
- Adicionados três testes para limite temporal, expiração e relógio inválido; protocolo também valida `chargeCancel`. Validação ao vivo de perda de foco ainda pendente.
- Verificação final desta alteração: `pnpm test` passou com 134 testes em 27 arquivos; `pnpm typecheck` passou nas 10 tarefas; `pnpm build` passou nas 6. O aviso de chunks 3D acima de 500 kB permanece. Nenhum jogo, cliente ou servidor local foi iniciado.

### Política de fase de comandos online - 2026-12-10

- A sala rejeita início/liberação de golpe fora do ponto em andamento, mantém movimento e cancelamento nos intervalos e rejeita ações sem suporte online.
- Cobertura automatizada da política: permissões de intervalo, ações de golpe em ponto, fase de lobby e ação ainda não implementada.
- Playtest em dois clientes segue pendente; nenhum processo local foi iniciado.
- Verificação automatizada da política de fase: `pnpm test` passou com 137 testes em 28 arquivos; `pnpm typecheck` passou nas 10 tarefas; `pnpm build` passou nas 6 tarefas. O build manteve os avisos de chunks 3D acima de 500 kB; nenhum jogo ou servidor local foi iniciado.
- Verificação desta fatia: `pnpm test` passou com 138 testes em 28 arquivos; `pnpm typecheck` passou nas 10 tarefas; `pnpm build` passou nas 6 tarefas. O aviso de chunks 3D acima de 500 kB permanece; jogo e servidor local não foram iniciados.
- Verificação final deste incremento: `pnpm test` passou com 139 testes em 28 arquivos; `pnpm typecheck` passou nas 10 tarefas; `pnpm build` passou nas 6 tarefas. O aviso dos chunks 3D permanece; não iniciei jogo ou servidor local.
- Verificação desta fatia: `pnpm test` passou com 143 testes em 29 arquivos; `pnpm typecheck` passou nas 10 tarefas; `pnpm build` passou nas 6 tarefas. A mira inválida não consome sequência. Aviso de chunks 3D permanece; jogo e servidor local não foram iniciados.
- Verificação desta implementação: `pnpm test` passou com 146 testes em 30 arquivos; `pnpm typecheck` passou nas 10 tarefas; `pnpm build` passou nas 6 tarefas. O aviso de chunks 3D acima de 500 kB permanece; nenhum jogo ou servidor local foi iniciado.
- Verificação desta implementação: `pnpm test` passou com 148 testes em 30 arquivos; `pnpm typecheck` passou nas 10 tarefas; `pnpm build` passou nas 6 tarefas. Aviso de chunks 3D permanece; nenhum jogo ou servidor local foi iniciado.

### Swing visual replicado na partida online - 2026-12-10

- O servidor publica o tipo e o tick inicial do swing para cada jogador; encerra a pose pela duração configurada e limpa swings ao interromper ou concluir a partida. O cliente renderiza a raquete de ambos e diferencia o arco do golpe comum e do smash.
- `pnpm test`: 150 testes em 31 arquivos passaram. `pnpm typecheck`: 10 tarefas passaram. `pnpm build`: 6 tarefas passaram. O bundle da cena de treino continua grande (4,38 MB sem gzip) e gera aviso do Vite.
- Nenhum jogo, navegador ou processo de servidor foi iniciado. A sincronização visual e o alcance físico devem ser verificados no playtest de dois clientes; a pose da raquete ainda não dirige a colisão autoritativa.
### Alinhamento temporal do swing por tick do servidor - 2026-12-10

- O progresso visual do swing agora parte do tick recebido com o evento, estimando os ticks transcorridos entre patches com o relógio local. Isso reduz a diferença de início percebida entre clientes sem usar o relógio do navegador para decidir colisão ou resultado.
- Dois testes cobrem progresso alinhado, interpolação entre patches, limites e entradas inválidas. `pnpm test`: 152 testes em 32 arquivos; `pnpm typecheck`: 10 tarefas; `pnpm build`: 6 tarefas passaram.
- O bundle da cena de treino permanece em 4,38 MB sem gzip. Não iniciei jogo, navegador ou servidor; resta validar sincronização em dois clientes reais.
### Mascote Bean na quadra online - 2026-12-10

- Os avatares online deixam de usar cápsulas genéricas: reutilizam corpo Bean arredondado, rosto, olhos e proporções aprovadas no treino, com as equipes azul e vermelha e pernas/roupas em tons claros. O estado do servidor e a física não foram alterados.
- Os testes existentes de geometria do mascote continuam cobrindo silhueta, painel facial e proporções. `pnpm test`: 152 testes em 32 arquivos; `pnpm typecheck`: 10 tarefas; `pnpm build`: 6 tarefas passaram.
- Não iniciei o jogo nem fiz revisão visual em navegador. O build separou o módulo de geometrias do mascote num chunk compartilhado de 923 kB; a cena de treino segue em 4,38 MB e o alerta de chunk grande permanece. Revisar escala, orientação do rosto e mãos/raquete no playtest conectado.
### Animação procedural dos jogadores online - 2026-12-10

- A tela multiplayer reutiliza o cálculo de pose do treino e anima braços, pernas e inclinação do tronco a partir do deslocamento já interpolado de cada jogador. A amplitude é limitada pela velocidade de referência; não cria mensagens adicionais nem altera a simulação do servidor.
- Foram adicionados testes da normalização do deslocamento, diagonal limitada, pausa e dados inválidos. `pnpm test`: 154 testes em 33 arquivos; `pnpm typecheck`: 10 tarefas; `pnpm build`: 6 tarefas passaram.
- Não iniciei jogo, navegador ou servidor. A animação visual precisa de revisão em dois clientes para conferir suavidade, leitura de corrida lateral e continuidade entre movimento e swing. O módulo compartilhado de animação/personagem fica em 926,59 kB e o bundle grande continua pendente de otimização.
### Orientação do adversário e pegada na raquete online - 2026-12-10

- O mascote do lado oposto agora gira 180 graus para encarar a rede e o jogador local; o mascote local mantém a orientação original. A mão e os dedos reutilizam as geometrias do treino e aparecem ao redor do cabo da raquete durante a animação do golpe.
- Um teste cobre a orientação dos dois lados. `pnpm test`: 155 testes em 33 arquivos; `pnpm typecheck`: 10 tarefas; `pnpm build`: 6 tarefas passaram.
- A revisão da mão, face, escala e oclusão do cabo depende de playtest visual e não foi feita nesta etapa. O bundle compartilhado de animação/personagem segue em 926,59 kB.
### Raquete detalhada com mão no cabo online - 2026-12-10

- A raquete da partida online agora reutiliza aro vazado, ponte, bed de cordas, cabo com grip, butt cap e acento de cor do time. O modelo é posicionado a partir do ponto de empunhadura e a mão/dedos continuam centrados nesse ponto durante o swing. Smash destaca o aro em vermelho luminoso.
- Um teste garante que o anchor do grip continue coincidindo com o pivô da mão na escala do modelo. `pnpm test`: 156 testes em 33 arquivos; `pnpm typecheck`: 10 tarefas; `pnpm build`: 6 tarefas passaram.
- Revisão visual do contato entre dedos e cabo permanece pendente; nenhum navegador ou jogo foi iniciado. O chunk compartilhado da cena 3D continua acima do limite de aviso do Vite.
### Pose de raquete online compartilhada com o treino - 2026-12-10

- A raquete online agora usa `calculateRacketPose` e os mesmos keyframes de repouso, preparação, contato e acompanhamento do treino. O servidor publica o tipo, tick de início e a razão de carga medida no instante de soltura; o valor é removido quando o swing expira ou a partida é interrompida/concluída.
- O smash usa os parâmetros de elevação e rotação da configuração, em vez de um arco genérico. A colisão online continua no volume autoritativo varrido do servidor e não passou a depender da pose renderizada.
- `pnpm test`: 156 testes em 33 arquivos; `pnpm typecheck`: 10 tarefas; `pnpm build`: 6 tarefas passaram. O teste encontrou e motivou a correção do caso de escala zero no helper do ponto de empunhadura.
- Validação visual em dois clientes permanece pendente; nenhum jogo ou servidor foi iniciado. Pacotes 3D ainda excedem o alerta de tamanho do Vite.
### Anel de força da partida online - 2026-12-10

- O anel de carga online não mostra percentual no centro; usa máscara circular para colorir apenas a borda e deixa a quadra visível pelo miolo. A cor progride do azul ao vermelho e o brilho aumenta com a carga. O valor continua exposto em atributos acessíveis do progressbar.
- `pnpm test`: 156 testes em 33 arquivos; `pnpm typecheck`: 10 tarefas; `pnpm build`: 6 tarefas passaram. Não iniciei jogo ou navegador; contraste e leitura sobre diferentes pontos da quadra ainda precisam de revisão visual.
### Medidor de força acompanhando o personagem online - 2026-12-10

- O anel de carga agora é projetado a partir da posição prevista do jogador local para as coordenadas da tela e o acompanha durante o movimento. Se o ponto projetado sair do campo de visão ou tiver dados inválidos, o indicador fica oculto.
- Adicionados testes para centro/cantos do viewport, dimensões inválidas e ocultação fora da câmera. `pnpm test`: 158 testes em 34 arquivos; `pnpm typecheck`: 10 tarefas; `pnpm build`: 6 tarefas passaram.
- Não iniciei jogo ou navegador; a posição ao lado do Bean e a leitura sobre fundos distintos ainda precisam de revisão visual manual. Avisos de chunks 3D continuam presentes.
### Rastro luminoso da bola na partida online - 2026-12-10

- A quadra online agora desenha um rastro branco cônico usando posições amostradas da bola já interpolada entre snapshots do servidor. O rastro dura o intervalo configurado, é limitado a 18 amostras, fica orientado para a câmera e é limpo quando a bola fica inativa.
- O rastro usa apenas dados visuais do cliente; não altera bola, colisão, pontuação nem trajetória autoritativa. Foram adicionados testes para histórico limitado por vida/capacidade e rejeição de amostras inválidas ou fora de ordem.
- `pnpm test`: 160 testes em 34 arquivos; `pnpm typecheck`: 10 tarefas; `pnpm build`: 6 tarefas passaram. Não iniciei jogo ou navegador; conferir brilho e leitura visual em playtest segue pendente. Aviso de chunks 3D permanece.
## Revisão auditiva futura, adiada em 15/12/2026

Os testes automatizados no Chrome verificam o mapeamento de eventos, a decodificação das amostras, o gesto inicial, os volumes, o silêncio persistente e o encerramento dos loops ao sair da arena. Eles não avaliam qualidade sonora percebida.

A captura de áudio do ambiente não está disponível nesta sessão. Ficaram adiados a distinção auditiva de Perfect/Good/Miss e quique/rede/falta/fora/dois quiques, o nível durante rallies e a emenda/repetição do loop. Edge e Firefox também não foram validados. Não há alteração de mixagem autorizada nesta versão.

O áudio ambiente por cenário já está implementado. E2E confirma início após gesto no treino e no multiplayer, além de encerramento ao sair. A música fica restrita ao menu e ao lobby.

### Tentativa de validação visual do rastro - 2026-12-12

- Com o lançador ajustado ao mínimo provisório (12,5 m/s), o HUD registrou lançamentos/erros e a câmera/rede permaneceram legíveis.
- A carga do golpe apareceu e chegou a 100%, confirmando a resposta do medidor ao botão esquerdo. Nesta tentativa não houve rebatida; a janela de contato, o feedback de acerto/erro e o rastro durante o voo continuam sem aceite visual.
- Resultado inconclusivo sobre a lógica de contato: revisar a sincronização do instante de soltura em uma sessão manual orientada, sem alterar alcance ou física com base apenas nessa observação.

### Continuidade do movimento em duas sessões locais — 15/12/2026

- Ambiente: Chrome instalado, duas abas locais na mesma máquina, Vite em `127.0.0.1:5196` e Colyseus em `127.0.0.1:2583`, sobre o código de jogo `6621d86` e testes locais da branch `codex/backlog-closure`.
- Com o anfitrião pressionando W, quatro amostras de posição Z, separadas por cerca de 300 ms, foram `8,86`, `7,48`, `5,95` e `4,57`. Com o convidado pressionando W, as amostras foram `−8,17`, `−6,79`, `−5,26` e `−3,88`.
- Em cada amostra, as duas abas mostraram a mesma posição dos jogadores. O movimento pareceu contínuo, sem salto ou teleporte visível. A saída voluntária do convidado mostrou ao anfitrião a interrupção esperada da partida. Não houve erro de console.
- O resultado não reproduz a falta de fluidez neste ambiente. Uma máquina com duas abas não comprova experiência em dispositivos diferentes ou pela Internet. Sem avaliação de Edge e Firefox nesta sessão.

### Resposta e fluidez da movimentação online — 17/12/2026

- A investigação encontrou a predição local avançando somente a 30 Hz junto aos pacotes, seguida por uma perseguição visual com constante `14`, enquanto snapshots do rival chegavam a cada 30 Hz. Isso adicionava atraso visual à resposta do jogador local e ao movimento remoto.
- A predição local agora avança por frame de renderização e os comandos de movimento são enviados ao pressionar/soltar ou mudar direção/corrida, mantendo o envio periódico de 30 Hz e o teto existente de 60 mensagens/s. O jogador remoto usa um buffer curto de snapshots com interpolação e extrapolação limitada a 100 ms. Servidor continua autoridade; velocidades, regras, física e poderes não mudaram.
- Em Chrome local, duas sessões na partida e o jogador se movendo, o contador de renderização marcou `60 fps / 227 calls / 80740 triangles`. Isso aponta para atraso na atualização da posição, não queda de FPS neste ambiente; não é benchmark de produção nem de outros dispositivos.
- Validação final: `pnpm test` — 194 testes em 40 arquivos passaram; `pnpm typecheck` — 10/10 tarefas; `pnpm build` — 6/6 tarefas. E2E Chromium: 19 passaram e 9 probes foram ignorados porque exigem `LOCAL_MATCH_PROBE=http://127.0.0.1:2583`; o fluxo de dois jogadores/movimento passou em 1/1 também após o último ajuste. Diagnóstico temporário de FPS passou em 1/1 e foi removido.
- A primeira tentativa sem permissão de loopback foi bloqueada pelo sandbox (`EPERM`); as execuções com serviços restritos a `127.0.0.1` passaram. A PR #4 foi integrada como `35c7a0b8e9037bb4f657ab88de766d0598d37c2f`; CI #38 e CI `main` #39 passaram com 194/194 testes, typecheck 10/10, build 6/6, health e 28/28 E2E. Health do runner: 40 requisições, p50 5,35 ms, p95 23,68 ms, máximo 47,69 ms.
- A revisão foi publicada na HostGator como release `20261218001545`. O serviço ficou ativo, o health local e público respondeu OK, e a página retornou HTTP 200. O E2E Chromium contra produção passou em 1/1 para criar sala, entrar pelo convite, iniciar, mover e sair sem falso erro. Durante o restart, a primeira tentativa local de health foi recusada e o retry do script passou. O código está publicado e pronto para revisão em dispositivos/redes diferentes; sons ficam para a próxima etapa.

### Correção da continuidade visual do oponente online — 18/12/2026

- Relato: após a melhoria da movimentação local em 17/12, o personagem adversário ainda parecia travar durante a partida online. A investigação confirmou que os snapshots remotos chegam a 30 Hz e que o interpolador recalculava o tick de renderização usando sempre o snapshot mais recente. Quando um snapshot atrasava, o tick-alvo podia recuar e a posição renderizada voltava para trás.
- Correção: `apps/web/src/multiplayer/online-player-interpolation.ts` agora mantém um cursor local monotônico de reprodução a 60 Hz entre snapshots, limita o delta de um frame e só ressincroniza quando o cursor fica para trás dos snapshots retidos. O teste em `apps/web/src/multiplayer/online-player-interpolation.test.ts` reproduz uma amostra atrasada em 50 ms e confirma que a posição não recua no mesmo instante, avançando suavemente no frame seguinte. O servidor continua autoritativo; velocidade, movimento, física, regras, poderes e cooldowns não foram alterados.
- Validação local: o teste de regressão falhou antes da correção como esperado e passou depois. `pnpm test`: 195/195 em 40 arquivos; `pnpm typecheck`: 10/10 tarefas; `pnpm build`: 6/6 tarefas; conjunto focado em interpolação/animação/predição: 13 testes; interpolação: 4 testes. E2E local com dois clientes passou em 1/1. O build mantém o aviso já existente de chunks acima de 500 kB.
- Validação remota: CI #41 da PR #6 e CI #42 da `main` passaram com 195/195 testes, typecheck 10/10, build 6/6, health e 28/28 E2E Chromium. Health do runner: 40 requisições, p50 7,17 ms, p95 19,21 ms e máximo 55,66 ms. A PR foi integrada na revisão `ad6bba82b1bc0e48ea64adec7e98ba350b206f01`.
- Implantação: HostGator release `20261218114241`; serviço ativo, frontend público HTTP 200 e health público OK. E2E Chromium de dois clientes em produção passou em 1/1 para criar sala, entrar por convite, iniciar, mover e sair. O mesmo teste direcionado de partida confirmou o movimento remoto após a publicação.
- Tentativas de ambiente: uma execução inicial sem permissão de loopback foi bloqueada por `EPERM`; tentativas locais de E2E também encontraram o Chromium empacotado ausente e um conflito temporário de `TMPDIR`/Vite. A execução final usou o Chrome instalado e `TMPDIR=/private/tmp` e passou. Nenhuma dessas falhas ocorreu nos gates de CI ou na produção.
- Pendências: avaliação subjetiva em dispositivos distintos e com latência real de internet, além de Edge e Firefox, segue para planejamento futuro. Não foi feita alteração de áudio.

### Recurso único e controles — 18/12/2026

- Chrome desktop, viewport 1366×768: inspecionei o modal CONTROLES aberto sobre a quadra. O painel verde escuro, keycaps claros, separadores e fechamento `×` seguem a referência enviada. O ícone `?` fica no canto inferior direito; a barra de Stamina fica centralizada acima dos poderes.
- O E2E direcionado também validou o conteúdo por modo: a opção Saque mostra “Segure e solte para sacar” e não anuncia os golpes de rally.
- A primeira captura mostrou ícones de botão esquerdo/direito do mouse pouco distintos. Os glifos foram refeitos; a captura seguinte mostrou áreas diferentes realçadas para os três botões. A imagem da revisão ficou em `/private/tmp/tennis-controls-help.png` e não foi adicionada ao repositório.
- O E2E Chromium passou em treino, online com dois jogadores e reconexão. A suavização da passada remota também passou nos testes unitários de troca de direção e parada. Não foi feita avaliação manual da passada em máquinas distintas ou com latência de Internet; essa experiência permanece pendente para confirmação em jogo.

### Publicação da Stamina única, controles e animação remota — 19/12/2026

- A PR #7 foi integrada na `main` como `bc3e968f5193b184a82db0b76b1d5e8e7ccaff67`. CI #54 da PR e CI #55 da `main` passaram. O CI #55 confirmou 201/201 testes, typecheck 10/10, build 6/6, health e E2E Chromium 29/29.
- A revisão foi publicada na HostGator como release `20261219152839`. O checkout da VPS ficou no SHA do merge, `tennis-duel` ficou ativo e o health de loopback respondeu `{"status":"ok"}`. A verificação pública retornou HTTP 200 em `https://tennis.wezoa.com.br/` e `{"status":"ok"}` em `https://matches.wezoa.com.br/health`.
- O deploy foi executado pela conexão SSH `fujisys-vps`, usando a conta dedicada para atualizar dependências e compilar; o usuário SSH `deploy` fez a instalação dos arquivos, troca do symlink e restart do serviço com `sudo`.
- Este registro confirma publicação e health, mas não inclui partida criada contra produção após o release. A validação da movimentação do adversário fica pendente para playtest manual do responsável; avaliação em dispositivos/redes diferentes e navegadores Firefox/Edge também não foi realizada nesta sessão.

### Publicação do lobby, salto, personagens, abertura e áudio — 20/12/2026

- A [PR #9](https://github.com/eduardosht/tenis-game/pull/9) foi integrada à `main` como `fb3c35fe672a77705886866ce01ddd98cded9e87` e publicada em 20/12/2026 na HostGator como release `20261220140841`. O [CI #59 da PR](https://github.com/eduardosht/tenis-game/actions/runs/50633170068) e o [CI #60 da main](https://github.com/eduardosht/tenis-game/actions/runs/50634300206) passaram nos 213 testes, nas dez tarefas de verificação de tipos, nas seis de build, na verificação de saúde e nos 40 cenários do Chromium.
- O CI #58 falhou na leitura de Stamina após o salto. A correção ficou restrita ao teste e ao registro, conforme o [histórico de validação](e2e-validation.md).
- O checkout da conta dedicada na VPS foi atualizado por avanço direto para o commit validado. O build usou o endereço HTTPS da API. As três verificações de conexões na porta interna indicaram zero clientes. A instalação preservou o release anterior e reiniciou somente `tennis-duel`. A primeira tentativa de conexão local foi recusada durante o reinício. Na repetição, o serviço estava ativo e a resposta foi `{"status":"ok"}`.
- O [site](https://tennis.wezoa.com.br/) e a [API de partidas](https://matches.wezoa.com.br/health) responderam HTTP 200. Os quatro cenários no Chrome em produção passaram. Foram verificados a abertura com transição para o menu, os avisos de nick e convite, os cinco vídeos de habilidades e uma partida privada com dois clientes, incluindo cores, movimento, salto, gasto de Stamina, poderes, reconexão e saída. O HTML público coincidiu com o instalado. Os dois cortes da abertura, a música do menu e o ambiente da arena foram comparados por SHA-256 com os arquivos locais.
- A partida foi automatizada em dois contextos do Chrome no mesmo computador. O teste não avalia a percepção de fluidez e de volume em dispositivos e redes diferentes. Firefox, Edge e rollback integral não foram exercitados.
- Registro atualizado em `README.md`, `docs/00-governance/current-release.md`, `docs/07-infrastructure/production-and-migration-guide.md`, `docs/08-planning/backlog.md` e neste roteiro.

## Saque, marca e desempenho online (21/12/2026)

- Abrir dois clientes. Conferir a mão esquerda aberta acima da bola na descida e no retorno, com a palma para o solo. Observar a transição para o lançamento e a ausência de bola duplicada no início do ponto.
- Observar saques abertos e profundos e uma troca com Curve Shot, Time Slow e Flash Dash. Conferir se o anel fica fixo no saibro e some no primeiro quique. A sombra deve se mover. Confirmar que a passagem pela lateral ou fundo após o primeiro quique não pontua no ar. Em bola rápida, o próximo toque pode ficar fora da câmera.
- Comparar os pings nas duas telas pela identidade do jogador. Verificar verde abaixo de 100 ms, amarelo em 100–199 ms, vermelho a partir de 200 ms e traço se não houver amostra. Interromper e retomar a conexão. O valor deve voltar com uma nova sonda.
- Para um problema de fluidez, executar o [roteiro de diagnóstico](../07-infrastructure/operations.md#diagnóstico-de-lentidão-no-jogo-online-21122026) nos dois lados. Comparar os picos por horário. Repetir em duas redes independentes e no dispositivo que apresentou o problema quando disponível.
