# Deployment

Status: APPROVED — requisitos da entrevista v1.0.

Esta especificação registra o plano original. A primeira versão foi implantada na VPS HostGator e ainda não recebeu o código atual de `main`. O estado operacional está descrito em [current-release.md](../00-governance/current-release.md) e no [guia de produção](production-and-migration-guide.md).

## INF-001
Frontend Hostinger

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## INF-002
Servidor Hostinger VPS

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## INF-003
Região Brasil ou América do Sul

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## INF-004
Docker para servidor e desenvolvimento

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## INF-005
Ambientes local e produção

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## INF-006
Deploy automatizado com aprovação manual para produção

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## INF-007
Orçamento preferencialmente gratuito

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## INF-008
Meta 10 partidas simultâneas

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## INF-009
Testes unitários, integração e ponta a ponta

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## INF-010
Vitest Playwright Artillery

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## INF-011
Logs, health checks e Sentry

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## INF-012
Servidor autoritativo, validação de mensagens e rate limiting

**Aceite:** demonstrar que o comportamento acima é respeitado no cenário aplicável; verificar também o cenário contrário quando pertinente. Registrar evidência em teste ou revisão.

## Requisitos práticos para acesso online

O modo local usa a interface Vite e o servidor Colyseus em processos separados. `localhost` sempre aponta para o próprio dispositivo que abriu a página; para convidar alguém pela internet, ambos os processos precisam de endereços alcançáveis externamente.

### Desenvolvimento na mesma rede

- Iniciar a interface e o servidor no computador anfitrião.
- Configurar `VITE_GAME_SERVER_URL` no processo de build/dev do Vite para usar o IP local do computador e a porta do servidor, por exemplo `http://192.168.1.20:2567`.
- Permitir a porta do servidor no firewall da rede privada. Cada dispositivo abre a interface pelo IP/nome da máquina anfitriã e se conecta diretamente ao endereço do servidor.
- Não usar `localhost` no endereço compartilhado: no computador convidado, isso apontaria para o próprio convidado.

### Produção na internet

- Publicar a interface web e manter o processo Node.js do servidor Colyseus em um Hostinger VPS (Virtual Private Server, servidor virtual privado) ou hospedagem equivalente que aceite conexões WebSocket persistentes. Hospedagem estática sozinha não executa o servidor de salas.
- Criar um host público para o servidor, apontar DNS (Domain Name System, sistema de nomes de domínio) e terminar TLS (Transport Layer Security, segurança da camada de transporte) em HTTPS.
- Configurar proxy reverso para encaminhar HTTP e WebSocket, preservar os cabeçalhos `Upgrade`/`Connection` e manter timeouts longos. A interface HTTPS precisa usar endpoint HTTPS; o SDK atualiza a conexão para WSS (WebSocket Secure, WebSocket seguro) automaticamente. Consulte o guia oficial de [deploy do Colyseus](https://docs.colyseus.io/deployment).
- Definir `VITE_GAME_SERVER_URL` antes de compilar a interface, com o host público do servidor, por exemplo `https://jogo.exemplo.com`. O valor vira parte do bundle web.
- Executar o servidor compilado com `node`, configurar reinício de processo, health check `GET /health`, logs e certificado TLS válido. A documentação do Colyseus recomenda compilar para produção, usar HTTPS com proxy e health check. Consulte o guia oficial de [deploy do Colyseus](https://docs.colyseus.io/deployment).
- A primeira versão usa sessões em memória e um processo de jogo. Reiniciar o processo apaga salas; escalar para múltiplos processos exige configurar `presence` e `driver` compartilhados antes.

### Implantação HostGator e estado atualizado

O Tennis Duel foi publicado no VPS HostGator `143.95.217.57`. A documentação detalhada de produção, acesso, DNS, TLS, serviço `systemd`, Nginx, publicação, verificações e migração está em [Infraestrutura de produção e migração](production-and-migration-guide.md); esse guia é a fonte de verdade operacional.

Em 11/12/2026, foram validados os dois subdomínios HTTPS, o endpoint público de health, a criação e entrada por convite e o início de uma partida com dois clientes externos. A chave SSH dedicada do usuário `tennis-game-vps-deploy` está instalada no servidor e a publicação é feita pelo script versionado `deploy/deploy-vps.sh`.

O deploy da primeira versão foi iniciado manualmente por SSH; ainda não há pipeline de CI/CD (integração e entrega contínuas) conectado ao GitHub. O processo Node/Colyseus e o proxy Nginx estão ativos na HostGator, embora INF-002 mantenha Hostinger como requisito do planejamento original. A diferença está registrada em [DEC-REL-001](../00-governance/decision-log.md#dec-rel-001) e no [estado da versão atual](../00-governance/current-release.md). Sessões de jogo são mantidas em memória e se encerram quando o serviço reinicia.
