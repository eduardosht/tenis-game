# Arquitetura — RECOMMENDED

```mermaid
flowchart TD
 A[React e Three.js] --> B[Colyseus]
 B --> C[Game Core]
 C --> D[Rapier]
 C --> E[Habilidades e regras]
 F[Treinamento local] --> C
```

Monólito modular autoritativo; apps/web e apps/game-server dependem de packages/game-core, game-physics, game-abilities, game-config, game-protocol e game-input. Núcleo sem dependências de navegador ou React. Rapier é a única autoridade de integração física; modificadores aplicam forças e impulsos, não uma segunda integração. Zustand recebe projeções de baixa frequência; transforms gráficos são atualizados fora da árvore React.

## Ciclo
Servidor 60 Hz, duas etapas físicas de 1/120 s por tick, publicação a 30 Hz, renderização meta 30 FPS. Usar acumulador de passo fixo e limite de recuperação de atraso (TBD). CCD para bola e varredura da raquete animada; testar colisões rápidas. Não reduzir frequência de rede durante Time Slow.

## Contrato de módulos
Game Core recebe comandos e produz eventos; física expõe consultas e aplicação de forças; habilidades recebem contexto restrito e emitem modificadores; regras consomem eventos de contato, quique e saque; configuração é versionada e imutável durante partida. Evitar ciclos de dependência. Treino usa adaptador local, multiplayer adaptador remoto.
