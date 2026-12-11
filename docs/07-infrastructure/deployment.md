# Deployment

Status: APPROVED — requisitos da entrevista v1.0.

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

### Tarefa solicitada: VPS HostGator

Em 2026-12-10 foi solicitada a inclusão do provisionamento/configuração automatizados e publicação do jogo na [área de servidores da HostGator](https://cliente.hostgator.com.br/servidores), informando o IP público `143.95.217.57`. Esta é uma tarefa de planejamento; nenhuma conta foi acessada nem servidor alterado.

O backlog `US-INF-013` detalha a execução. O fluxo pretendido cobre configuração idempotente da VPS (cloud-init ou Ansible), instalação de runtime, firewall, serviço Node.js/Colyseus, proxy reverso com WebSocket, DNS/TLS, build web com `VITE_GAME_SERVER_URL`, health check, logs, proteção de secrets e rollback. Antes de implementar, resolver em `open-questions.md` a divergência com INF-002, que hoje aprova Hostinger, e confirmar alocação/estabilidade do IP. A publicação em produção continua sujeita à aprovação manual de INF-006.

### Estado atual desta implementação

- O lobby cliente-servidor passou pelo smoke test Node de dois clientes em processo local: criar sala, entrar por ID, ambos ficarem prontos e o anfitrião iniciar.
- Acesso público, DNS, TLS, proxy reverso, firewall e conexão de dois dispositivos externos ainda não foram configurados nem validados.
- `VITE_GAME_SERVER_URL` tem fallback local para a porta 2567. No acesso pela internet, publique o servidor e configure explicitamente essa variável antes do build da interface.


### Inspecao do painel HostGator - 2026-12-10

- A sessao entrou no portal HostGator apos autenticacao multifator por codigo de uso unico, que nao foi salvo no repositorio. A lista de servidores mostra `VPS OCI NVMe 4` com o IP `143.95.217.57`, confirmando que a VPS esperada existe na conta.
- O botao `Gerenciar` aparece desabilitado. O painel informa que existem uma ou mais faturas vencidas e que o funcionamento do servico pode ter sido interrompido. Nenhuma mudanca de VPS, pagamento, firewall ou servidor foi feita.
- Bloqueio atual da publicacao: o proprio usuario precisa regularizar/verificar a situacao financeira no painel e confirmar quando `Gerenciar` estiver habilitado. Depois disso, ainda sera necessario acesso administrativo/SSH e um dominio apontado para configurar TLS/WSS. A aba do painel permanece aberta para continuidade.

### Inventario confirmado da VPS HostGator - 2026-12-10

- O painel agora abre o gerenciamento e mostra estado `Online`: Ubuntu 22.04, 2 vCPUs, 4 GB RAM, 100 GB, Sao Paulo, IP `143.95.217.57` e SSH na porta 22022 com usuario `root`.
- O console remoto abre, mas para no prompt de login `tty1`; nao foi digitada nem redefinida senha root. Ha uma chave publica ativa chamada `fujisys-vps-admin`, mas nao encontrei chave privada SSH correspondente no perfil local. Nao consigo autenticar no terminal nem fazer deploy sem um metodo de acesso autorizado.
- O painel nao exibe dominio conectado na tela da VPS. HTTPS/WSS de producao requer um dominio que o usuario controle e cujo DNS possa apontar para este IP; a lista de dominios nao foi verificada por falha de navegação do menu.
- Proximo passo seguro: usuario autorizar, no momento da acao, a criacao/registro de uma chave de deploy dedicada (e definir onde a chave privada sera guardada para o pipeline) e informar/selecionar o dominio. Alternativamente, o usuario pode inserir a senha root diretamente no console VNC; nao compartilhar a senha no chat nem usar a acao `Alterar senha root` sem transferencia manual.

### Tentativa de instalacao da chave de deploy - 2026-12-10

- Criado localmente um par Ed25519 exclusivo para deploy no diretorio temporario do usuario, fora do repositorio e com ACL restrita. A chave privada nao foi compartilhada nem enviada ao GitHub.
- A tentativa autorizada de cadastrar a chave publica `tennis-game-deploy` pelo painel HostGator falhou com a mensagem generica `Nao foi possivel adicionar a chave. Tente novamente mais tarde`; a contagem de chaves ativas permaneceu 1/5. Nao repetir a submissao sem diagnostico.
- O console VNC esta no prompt Linux. Proximo caminho: o usuario autentica diretamente no VNC sem enviar senha no chat; em seguida instalar a chave publica no servidor e conectar por SSH na porta 22022. A chave privada permanece no diretorio temporario deste computador.
