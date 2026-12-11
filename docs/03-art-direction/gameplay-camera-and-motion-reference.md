# Referência de câmera e movimento de jogo

## Intenção

Usar a imagem de *Mario Tennis Aces* enviada em 2026-12-07 como referência de leitura da quadra e de ritmo esportivo. A meta é obter uma partida arcade de tênis com câmera elevada atrás do jogador, deslocamento lateral legível, golpes de corpo inteiro e trajetória da bola fácil de acompanhar. Personagens, quadras e poderes do Tennis Duel continuam originais.

A referência orienta enquadramento e legibilidade; não autoriza copiar modelos, texturas, interface, marcas, efeitos ou outros recursos do jogo citado.

## Alvos para a fase de gameplay local

- Manter a câmera em terceira pessoa, elevada e atrás do jogador, conforme `MOV-003`.
- Enquadrar as duas metades da quadra e a rede. Manter o jogador perto da faixa inferior da imagem e a bola, a rede e o ponto de queda fáceis de localizar.
- Manter a câmera fixa durante o deslocamento do jogador; somente o personagem se move pelo enquadramento. Preservar a orientação de prontidão para a rede.
- Animar o golpe como uma sequência contínua: preparação, varredura lateral e vertical, contato físico e continuação. A mão deve segurar a parte baixa do grip; o sensor e a bola continuam determinando o contato.
- Exibir uma faixa branca curta, leve e afunilada atrás da bola durante o voo. Ela deve desaparecer rapidamente e permanecer discreta no golpe comum, conforme `ART-016`.
- Tratar os valores atuais de ângulo, distância da câmera, duração e espessura do rastro, poses e força do smash como parâmetros provisórios editáveis.

## Limites de escopo

Esta referência apoia ajustes funcionais da fase 3. Não inclui placar completo, multiplayer, poderes, seleção de personagens, novas quadras, personagens jogáveis finais, animações capturadas ou arte definitiva. Esses itens continuam nas fases correspondentes do roadmap.

Não é necessário modelar cada elemento da quadra ou do personagem à mão. Para a versão local, reutilizar geometria procedural simples nos elementos que precisam de leitura e interação imediatas. Quando um modelo final se tornar necessário, procurar um asset apropriado com licença explícita ou converter uma referência original em malha, revisar topologia e articulações, e exportar um arquivo GLB/GLTF. A conversão por imagem é uma base para iteração, não garantia de malha pronta para animação.

## Ferramentas e fluxo de asset

| Uso | Opção | Limite conhecido |
|---|---|---|
| Rastro em tempo real | `THREE.BufferGeometry` com atributos pré-alocados, alpha e `drawRange` | O buffer tem tamanho máximo; os atributos precisam ser atualizados e os limites da geometria recalculados quando necessário. |
| Conceito para malha 3D | Meshy Image-to-3D, com topologia para tempo real e imagens de múltiplas vistas | A geometria gerada requer inspeção; multi-view e tipo de licença dependem do plano. Confirmar créditos, licença e privacidade antes de gerar ou adotar qualquer asset. |
| Ajuste e exportação | Blender e exportação glTF/GLB | Revisar pivôs, escala, materiais, malha, rig e animações no arquivo exportado. |
| Modelos prontos | Bibliotecas de modelos, por exemplo Sketchfab | Verificar licença, permissão de uso comercial e atribuição para cada modelo individual. |

Referências consultadas:

- [Three.js: atualização de geometria e atributos](https://threejs.org/manual/pages/how-to-update-things.html)
- [Meshy Docs: Image to 3D](https://docs.meshy.ai/en/webapp/image-to-3d)
- [Blender Manual: exportação glTF 2.0](https://docs.blender.org/manual/en/latest/addons/import_export/scene_gltf2.html)
- [Sketchfab: licenças](https://sketchfab.com/licenses)
- [Sketchfab: diretrizes de download e uso](https://sketchfab.com/developers/download-api/guidelines)

Figma/Weave não é necessário para esta geometria ou para a animação procedural. A conversão de modelo é um passo externo opcional e não foi executada nesta alteração.

## Verificação

Os testes de unidade devem proteger o rastro finito, afunilado e limitado no tempo; a carga progressiva do smash; a continuidade da pose ao soltar o botão; o contato na posição física prevista; e a pegada na base do cabo. O teste E2E deve confirmar a câmera com os quatro cantos internos da quadra visíveis, o personagem dentro da tela, o crescimento do rastro em voo e a sequência apertar-carregar-soltar do smash. A naturalidade, legibilidade e potência percebida ainda exigem validação manual.
