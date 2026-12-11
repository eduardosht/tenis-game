# Registro de decisões

A entrevista de dez etapas é a fonte de aprovação. Cada entrada da [matriz](requirements-matrix.md) constitui uma decisão aprovada. Alterações exigem registro do ID, decisão anterior, nova decisão, justificativa, impactos e aprovação do responsável. Recomendações não substituem requisitos.

## DEC-MP-001 - Baseline do protocolo de gameplay autoritativo

- **Data/aprovação:** 2026-12-10; o usuário aprovou a proposta de decisões do protocolo.
- **Decisão anterior:** contrato de gameplay RECOMMENDED, com semântica incompleta para `seq`, `tick`, vetores, mira e carga de golpe.
- **Nova decisão:** adotar como baseline de projeto a proposta em [`protocol-decisions-proposal.md`](../06-multiplayer/protocol-decisions-proposal.md): identidade derivada da sessão; comandos sequenciados; tick de execução definido pelo servidor; direção por eixo limitada a `[-1, 1]` e normalizada; carga calculada pelo tempo observado no servidor; simulação alvo de 60 Hz, física 120 Hz e publicação 30 Hz; estado privado enviado somente ao dono.
- **Valores iniciais aceitos para orientar a implementação:** até 30 atualizações contínuas por segundo e teto de 1 KiB para uma mensagem de entrada. Devem ser medidos e ajustados se a responsividade, o transporte ou o custo por sala exigir; não constituem resultado de teste de carga.
- **Justificativa:** estabelecer uma base server-authoritative antes de integrar gameplay em rede, reduzindo a autoridade concedida ao cliente e evitando cálculo duplicado de física e placar.
- **Impactos:** o protocolo da partida deve distinguir tipo de golpe no `chargeStart`; `smash` deixa de ser ação independente. O servidor mede carga e valida estado/fase; clientes enviam intenções e consomem snapshots.
- **Ainda TBD / gate técnico:** forma de negociação de versão; janela de ticks atrasados/futuros e compensação; limites de taxa para abuso; semântica de liberação sem carga e desconexão durante carga; custo real de Rapier por sala. Confirmar suporte do Rapier no Node antes de ligar a simulação.
- **Escopo:** esta decisão aprova o baseline de contrato, não comprova implementação, performance, estabilidade nem aceite manual.
