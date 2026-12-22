# Infraestrutura de produção e guia de migração

**Última atualização:** 22/12/2026
**Estado em produção.** Frontend [`20261222211804`](../08-planning/e2e-validation.md#publicação-20261222211804), servidor `9fabe81` e monitor `bcaccc6` na HostGator.
**Escopo:** hospedagem do frontend e do servidor de partidas do Tennis Duel.

Este documento registra a infraestrutura atualmente em uso, os caminhos e comandos operacionais e o procedimento para reconstruí-la ou migrá-la. Ele descreve o que foi efetivamente configurado e separa os itens ainda não implantados.

Consulte o [estado da versão atual](../00-governance/current-release.md) para conferir o CI e as verificações públicas.

## 1. Estado atual

| Componente | Configuração em produção |
| --- | --- |
| Provedor | HostGator, VPS OCI NVMe 4 |
| Endereço público | `143.95.217.57` |
| Região e sistema | São Paulo, Ubuntu 22.04.5 LTS |
| Recursos observados | 2 vCPUs, 4 GB de RAM, 100 GB de disco |
| Repositório | `https://github.com/eduardosht/tenis-game.git`, branch `main` |
| Diretório do clone | `/home/tennis-game-vps-deploy/tenis-game` |
| Usuário de implantação | `tennis-game-vps-deploy` (UID 1001, grupo `sudo`) |
| Acesso remoto | SSH na porta `22022`, autenticação por chave Ed25519 |
| Frontend | `https://tennis.wezoa.com.br` |
| Release ativo | `20261222211804` (frontend estático de `b78661e`) |
| API de salas e WebSocket | `https://matches.wezoa.com.br` e `wss://matches.wezoa.com.br` |
| Proxy e arquivos estáticos | Nginx; frontend em `/var/www/tennis-duel/current` |
| Processo do jogo | Node.js/Colyseus gerenciado por `systemd`, porta `2567` apenas em loopback |
| Certificados | Let's Encrypt via Certbot, renovação automática habilitada |

O apex `wezoa.com.br` e os demais serviços/domínios existentes foram mantidos fora da publicação do jogo. A configuração do Tennis Duel usa somente os dois subdomínios acima. O Nginx do projeto foi instalado como site separado para preservar o serviço preexistente `api.fujisys.com.br`.

### Evidência funcional

O [release de 21/12/2026](../08-planning/e2e-validation.md#publicação-20261221230844) atualizou o servidor, o pacote de física e o frontend. Ao migrar, instalar também o [monitor do host e a rotação dos arquivos](operations.md#coleta-contínua-na-vps).

Em 20/12/2026 os releases estáticos `20261221002704` e `20261221005046` foram ativados por troca atômica de `current`, sem reiniciar o processo de partidas. O segundo manteve o primeiro disponível para reversão. [Registro da última publicação](../08-planning/e2e-validation.md#publicação-20261221005046).

A [PR #9](https://github.com/eduardosht/tenis-game/pull/9) foi integrada à `main` como `fb3c35fe672a77705886866ce01ddd98cded9e87` e publicada em 20/12/2026 na HostGator como release `20261220140841`. O [site](https://tennis.wezoa.com.br/) e a [API de partidas](https://matches.wezoa.com.br/health) responderam HTTP 200. Os quatro cenários no Chrome em produção passaram. Foram verificados a abertura com transição para o menu, os avisos de nick e convite, os cinco vídeos de habilidades e uma partida privada com dois clientes, incluindo cores, movimento, salto, gasto de Stamina, poderes, reconexão e saída.

Em 11/12/2026, o smoke público da primeira versão comprovou, em duas sessões, criação da sala, entrada pelo convite, prontidão e início da partida. Esse registro é histórico e não se refere à revisão atual.

Em 17/12/2026, o release `20261217011459` foi publicado a partir da `main`, SHA `b3a02549b35b0e819cbdf5982a2c6a8067ed7d7b`. O checkout remoto ficou limpo no SHA publicado, `tennis-duel` ficou `active` e o health local respondeu `{"status":"ok"}`. Pela Internet, a página principal respondeu HTTP 200 e `https://matches.wezoa.com.br/health` respondeu `{"status":"ok"}`.

O teste funcional em duas sessões Chrome criou uma sala com convite, entrou pela segunda sessão, confirmou os dois jogadores e iniciou a partida em ambos os clientes. Isso verificou o fluxo real de matchmaking, WebSocket seguro e início de partida. As sessões foram encerradas após o teste. A primeira chamada de health local durante o restart recebeu `Connection refused`; o retry automático do script recuperou e o script concluiu com `Publicado release 20261217011459`.

Uma sondagem de leitura `GET /matchmake/available/match` respondeu 404. O cliente do jogo usa `create("match")` e `joinById`; esse fluxo real passou. Na limpeza manual do smoke, a saída da segunda sessão antes da primeira fez a sessão remanescente receber `invalid_phase` enquanto também encerrava. Esse aviso foi observado no encerramento, depois de criação, convite e início concluídos, e não foi tratado como falha do deploy.

Em 17/12/2026, a revisão `35c7a0b8e9037bb4f657ab88de766d0598d37c2f` foi publicada como release `20261218001545` (timestamp UTC). CI #38 da PR e CI #39 da `main` passaram. O smoke público confirmou HTTP 200, health OK e E2E em dois clientes para criar sala, entrar por convite, iniciar, movimentar e sair. A sondagem local de health foi recusada durante o restart inicial e passou no retry automático.

Em 18/12/2026, a revisão `ad6bba82b1bc0e48ea64adec7e98ba350b206f01` foi publicada como release `20261218114241` (timestamp UTC). CI #41 da PR e CI #42 da `main` passaram. O smoke público confirmou HTTP 200, health OK e E2E em dois clientes para criar sala, entrar por convite, iniciar, movimentar e sair; o teste direcionado de movimento remoto sob atraso de snapshots também passou.

Em 19/12/2026, a PR #7 foi integrada como `bc3e968f5193b184a82db0b76b1d5e8e7ccaff67`; CI #54 da PR e CI #55 da `main` passaram instalação, testes, typecheck, build, health e E2E Chromium. O release `20261219152839` foi publicado; o checkout remoto ficou na `main` nesse SHA, o serviço `tennis-duel` está ativo e o health de loopback respondeu `{"status":"ok"}`. Após a publicação, o frontend respondeu HTTP 200 e `https://matches.wezoa.com.br/health` respondeu `{"status":"ok"}`. O playtest da movimentação em partida online real permanece aguardando validação manual do responsável.


## 2. Arquitetura e fluxo de tráfego

```mermaid
flowchart LR
  B["Navegador"] -->|"HTTPS :443"| N["Nginx"]
  N -->|"tennis.wezoa.com.br: arquivos"| W["/var/www/tennis-duel/current"]
  N -->|"matches.wezoa.com.br: HTTP e WebSocket"| C["127.0.0.1:2567"]
  C --> S["Node.js + Colyseus"]
```

- O navegador baixa o frontend estático por HTTPS no host `tennis.wezoa.com.br`.
- O bundle frontend aponta para `https://matches.wezoa.com.br`. O cliente Colyseus negocia a conexão WebSocket segura (`wss://`) nesse mesmo host.
- O Nginx atende as portas públicas 80 e 443. A porta 80 é usada para redirecionamento/validação do certificado; o Certbot mantém os blocos TLS.
- O Nginx encaminha as requisições de matchmaking e a conexão persistente de jogo ao processo Node.js em `127.0.0.1:2567`.
- O serviço escuta em loopback, por isso a porta `2567` não precisa ficar exposta à Internet.
- As salas e o estado de partida ficam na memória do processo. Uma reinicialização do serviço encerra as salas ativas; não existe banco de dados nem persistência de partidas nesta versão.

## 3. DNS, domínio e TLS

### Registros DNS necessários

No gerenciador de DNS autoritativo de `wezoa.com.br`, os registros usados pelo jogo são:

| Tipo | Nome/host | Valor | Uso |
| --- | --- | --- | --- |
| A | `tennis` | `143.95.217.57` | Frontend |
| A | `matches` | `143.95.217.57` | API Colyseus e WebSocket |

Os registros do domínio raiz, e-mail, MX, SPF, DKIM e demais subdomínios não fazem parte deste deploy. Não os remova ao migrar o jogo. Antes de emitir o certificado em outro servidor, confirme que os dois nomes resolvem para o novo IP e que a porta 80 está acessível para a validação HTTP do Certbot.

### Certificados

Foi emitido um certificado Let's Encrypt cobrindo os nomes `tennis.wezoa.com.br` e `matches.wezoa.com.br` pelo plugin Nginx do Certbot. Na emissão, o e-mail autorizado para notificações de validade foi `eduardoshoitifujiwara@gmail.com`. O certificado observado expira em 11/03/2027; a renovação automática do Certbot está habilitada.

Verificações administrativas úteis:

```bash
sudo certbot certificates
systemctl list-timers certbot.timer
sudo certbot renew --dry-run
```

Não copie certificados privados para o repositório. Em migração, emita um novo certificado no host de destino depois de apontar o DNS e validar as portas.

## 4. Acesso SSH e permissões

O acesso de implantação é feito pelo usuário Linux dedicado `tennis-game-vps-deploy`; login root direto não é o fluxo usado. No Windows PowerShell, a conexão utilizada é:

```powershell
ssh -o IdentitiesOnly=yes -i "$env:USERPROFILE\.ssh\tennis-game-vps-deploy" -p 22022 tennis-game-vps-deploy@143.95.217.57
```

O arquivo sem extensão é a chave privada local. O arquivo `.pub` correspondente contém a chave pública instalada no `authorized_keys` do usuário do VPS. A chave privada não deve ser copiada para a VPS, commitada, anexada a tickets ou compartilhada. A passphrase, se definida ao criar a chave, protege o arquivo privado no computador.

O usuário pertence ao grupo `sudo`. Comandos administrativos são executados com `sudo` e podem pedir a senha interativamente no terminal. Não use `sudo -n` para tarefas que exigem senha e não salve a senha no script, no histórico, em variável permanente ou no GitHub. A conta não precisa de `sudo` para compilar o código; o script de publicação usa `sudo` somente para instalar arquivos no web root e controlar o serviço.

Ao migrar ou substituir o computador, gere ou localize um novo par de chaves, instale apenas a chave pública no servidor de destino e teste a conexão antes de remover a chave antiga. Restringir a origem da porta SSH no firewall é recomendável quando o IP de saída é estável, mas essa restrição não foi configurada como parte deste deploy.

## 5. Software instalado e caminhos

### Node.js e pnpm

O VPS usa Node.js 24 e pnpm 10.32.1. Node e ferramentas Corepack são instalados no diretório do usuário de deploy, sem substituir o Node do sistema:

```text
/home/tennis-game-vps-deploy/.local/node/current/bin/node
/home/tennis-game-vps-deploy/.local/bin/pnpm
```

O link `current` aponta para a instalação versionada. O script `deploy/install-node24.sh` consulta o índice oficial do Node.js, baixa o arquivo da arquitetura detectada e valida o hash SHA-256 publicado antes de instalar. Para reconstruir a instalação do runtime, conecte-se como o usuário de deploy e execute:

```bash
cd ~/tenis-game
bash deploy/install-node24.sh
```

Confira as versões:

```bash
~/.local/node/current/bin/node --version
~/.local/bin/pnpm --version
```

O script mantém o runtime dentro de `~/.local`; o serviço `systemd` também recebe esse caminho explicitamente no `PATH` e no `ExecStart`.

### Caminhos importantes

| Caminho | Função |
| --- | --- |
| `~/tenis-game` | Clone de trabalho do repositório público |
| `~/tenis-game/deploy/deploy-vps.sh` | Build e publicação repetíveis |
| `~/tenis-game/deploy/install-node24.sh` | Instalação/atualização local do Node.js e pnpm |
| `/etc/systemd/system/tennis-duel.service` | Definição do processo do jogo |
| `/etc/nginx/sites-available/tennis-duel` | Configuração Nginx do frontend e multiplayer |
| `/etc/nginx/sites-enabled/tennis-duel` | Ativação do site Nginx |
| `/var/www/tennis-duel/releases/<id>` | Versões publicadas do frontend |
| `/var/www/tennis-duel/current` | Link simbólico para o release estático ativo |
| `/etc/letsencrypt` | Certificados e metadados Certbot (não versionar/copiar sem proteção) |

## 6. Serviço Node.js e Colyseus

A unidade `tennis-duel.service` é executada por `systemd` com o usuário de deploy e configuração de produção. Propriedades principais:

- `NODE_ENV=production` e `PORT=2567`.
- Diretório de trabalho: `~/tenis-game/apps/game-server`.
- Comando: Node.js 24 executando `apps/game-server/dist/index.js`.
- Reinício automático em falha (`Restart=on-failure`, espera de cinco segundos).
- `NoNewPrivileges=true`, `PrivateTmp=true` e umask restritiva.
- Inicialização vinculada à rede e habilitação no boot.
- Endpoint de saúde HTTP: `http://127.0.0.1:2567/health`.

Comandos de operação:

```bash
sudo systemctl status tennis-duel --no-pager
sudo systemctl restart tennis-duel
sudo systemctl stop tennis-duel
sudo systemctl enable tennis-duel
sudo journalctl -u tennis-duel -n 100 --no-pager
sudo journalctl -u tennis-duel -f
curl --fail --show-error http://127.0.0.1:2567/health
```

O log da aplicação segue para o journal do sistema; não há agente de logs externo configurado. Não foi configurado Sentry nem painel de métricas nesta implantação.

### Instalação inicial ou reconstrução dos arquivos de serviço

Os modelos versionados assumem o mesmo usuário e caminhos observados na VPS. Revise-os antes de usar em outro host, principalmente o usuário, `WorkingDirectory`, `ExecStart`, `root` web e nomes de domínio.

```bash
sudo install -D -m 0644 deploy/tennis-duel.service /etc/systemd/system/tennis-duel.service
sudo install -D -m 0644 deploy/tennis-duel.nginx.conf /etc/nginx/sites-available/tennis-duel
sudo ln -sfn /etc/nginx/sites-available/tennis-duel /etc/nginx/sites-enabled/tennis-duel
sudo nginx -t
sudo systemctl daemon-reload
sudo systemctl enable --now tennis-duel
sudo systemctl reload nginx
```

O modelo Nginx no Git é o esqueleto HTTP para validação e proxy. Depois que os registros DNS estiverem resolvendo para o VPS, o Certbot pode instalar/ajustar as diretivas HTTPS:

```bash
sudo certbot --nginx -d tennis.wezoa.com.br -d matches.wezoa.com.br
```

O operador deve conferir o resultado do Certbot no próprio terminal e seguir as instruções de emissão. Não sobrescreva o site de outro produto para instalar o jogo.

## 7. Nginx: frontend, proxy e WebSocket

O site Nginx serve o build do Vite a partir de `/var/www/tennis-duel/current`, usando fallback para `index.html` para suportar rotas do frontend. O site de multiplayer encaminha HTTP ao processo local. A rota `/matchmake/` atende matchmaking HTTP; as demais rotas também encaminham os cabeçalhos `Upgrade` e `Connection` necessários para WebSocket, com timeouts de leitura e envio de uma hora.

Ao reinstalar o site, a configuração de referência versionada é `deploy/tennis-duel.nginx.conf`. Ela é a configuração HTTP de base; o Certbot acrescenta/gerencia as diretivas TLS no servidor. Preserve os blocos e arquivos Nginx do serviço preexistente.

Comandos para conferir e recarregar:

```bash
sudo nginx -t
sudo systemctl reload nginx
sudo systemctl status nginx --no-pager
```

Recarregue Nginx somente após `nginx -t` retornar sucesso. Não publique `2567` diretamente só para contornar o proxy: além de expor o processo, isso pode fazer o frontend HTTPS tentar conectar a uma origem insegura e bloquear o WebSocket no navegador.

### Cache de arquivos da quadra — configuração local de 13/12/2026

A configuração de referência do frontend inclui gzip para JavaScript e CSS e permite um ano de cache apenas para arquivos desses tipos com hash do Vite em /assets/. O HTML deve ser revalidado. A biblioteca de física e a cena usam arquivos distintos para que uma mudança só na cena possa reaproveitar a física.

A alteração não foi publicada. Antes de aplicar, preservar as diretivas TLS do site ativo e validar a configuração com `sudo nginx -t`. Conferir com uma requisição GET com Accept-Encoding gzip ao arquivo rapier com hash da versão publicada. Esperar Content-Encoding gzip e Cache-Control immutable. Verificar também que /index.html exige revalidação e que um arquivo com hash inexistente retorna 404.

### Verificação local de 15/12/2026

A configuração versionada passou em `nginx -t` dentro de um container Nginx temporário, usando a imagem que já estava armazenada e o build local. Uma requisição GET para `/index.html` retornou `200` e `Cache-Control: no-cache`. Um bundle JavaScript com hash retornou `200`, `Content-Encoding: gzip` e `Cache-Control: public, max-age=31536000, immutable`. Essa verificação cobre o modelo local, sem TLS nem acesso à HostGator. Não confirma os cabeçalhos do site publicado.

Os scripts `deploy/deploy-vps.sh` e `deploy/install-node24.sh` passaram em `bash -n`. O smoke integrado local fez quarenta requisições a `/health`, com p50 de 2,13 ms, p95 de 6,59 ms e máximo de 17,11 ms. Um teste separado encerrou e reiniciou o processo Colyseus em loopback e confirmou `/health` antes e depois. A rodada também executou dez salas e vinte clientes. Nenhuma dessas medições representa carga máxima ou recuperação da VPS.

O rollback não foi executado em produção. A restauração completa continua dependendo de uma reversão versionada seguida da publicação manual. Apontar apenas `current` a um bundle antigo reverte somente o frontend e pode deixá-lo incompatível com o servidor.

## 8. Build e publicação

**Atenção.** O frontend em produção contém alterações locais que ainda não estão na `main`. Um deploy completo a partir da versão anterior no Git substituiria as melhorias. Integrar as alterações antes de usar o script para atualizar esta instalação.

O script `deploy/deploy-vps.sh` é o mecanismo atual de publicação. Ele deve ser executado na VPS como `tennis-game-vps-deploy`, a partir do clone `~/tenis-game`:

```bash
cd ~/tenis-game
bash deploy/deploy-vps.sh
```

O script executa, em ordem:

1. Define o `PATH` para o Node.js 24 e ferramentas locais.
2. Atualiza o clone com `git pull --ff-only origin main`.
3. Instala dependências com `pnpm install --frozen-lockfile`.
4. Compila os workspaces com `VITE_GAME_SERVER_URL=https://matches.wezoa.com.br pnpm build` (ou o endpoint definido por `VITE_GAME_SERVER_URL`). Essa variável é incorporada ao bundle web no build, não é lida do VPS pelo navegador em tempo de execução.
5. Cria um diretório de release com ID UTC em `/var/www/tennis-duel/releases/` e copia `apps/web/dist`.
6. Atualiza `/var/www/tennis-duel/current` para o novo release.
7. Habilita e reinicia `tennis-duel.service`.
8. Tenta o health check por até 30 segundos e falha se o servidor não responder.

O primeiro `curl` do health check pode aparecer como `Connection refused` durante a inicialização. O script repete a verificação por até 30 segundos; considere a publicação concluída apenas quando aparecer `{"status":"ok"}` e `Publicado release <id>` e o processo retornar ao prompt sem erro.

**Limite importante:** build e publicação estão automatizados em um script, mas o pipeline ainda é iniciado manualmente por SSH. Não há workflow de CI/CD (integração e entrega contínuas) publicado para implantação automática, nem aprovação de produção automatizada pelo GitHub. O requisito aprovado de aprovação manual para produção continua atendido pelo acionamento humano do processo; mudanças na branch `main` não se publicam sozinhas.

Uma reinicialização desconecta clientes ativos e apaga as salas em memória. Programe a publicação quando não houver partida em andamento.

## 9. Verificação após deploy ou migração

Execute as verificações abaixo; substitua os hosts e o IP se estiver migrando:

```bash
curl -I https://tennis.wezoa.com.br/
curl --fail --show-error https://matches.wezoa.com.br/health
sudo systemctl is-active tennis-duel
sudo nginx -t
sudo certbot certificates
```

Depois, abra o jogo em dois navegadores/dispositivos e confira: criar uma sala, copiar/abrir o convite em uma segunda sessão, confirmar os dois jogadores e iniciar a partida. Um health check HTTP, isoladamente, não comprova que o upgrade WebSocket e o fluxo de sala funcionam.

Se algo falhar:

```bash
sudo journalctl -u tennis-duel -n 200 --no-pager
sudo tail -n 100 /var/log/nginx/error.log
sudo tail -n 100 /var/log/nginx/access.log
sudo ss -ltnp
sudo systemctl status tennis-duel nginx --no-pager
```

O bundle web pode manter-se em cache no navegador ou em proxy. Após atualizar, faça uma recarga completa e confirme no DevTools que o bundle foi carregado do novo release. Não inclua dados sensíveis ao compartilhar logs.

## 10. Rollback

Os diretórios `releases/<id>` são mantidos para referência; o script não remove releases antigos automaticamente. Para voltar a versão integral do jogo, prefira reverter o commit de aplicação em uma mudança versionada, publicar a reversão na branch `main` e executar novamente `deploy-vps.sh`. Isso mantém frontend e servidor na mesma versão.

O `current` pode ser apontado manualmente a um release estático anterior, mas isso reverte apenas o frontend e pode deixá-lo incompatível com o servidor atual. Não use essa medida como rollback completo sem confirmar compatibilidade. Como o processo mantém salas em memória, qualquer reinício durante rollback também encerra as sessões ativas.

## 11. Procedimento para migrar a outra hospedagem

Escolha um destino que suporte processo Node.js persistente, conexões WebSocket duradouras, proxy reverso com `Upgrade`/`Connection`, TLS, acesso SSH ou mecanismo de deploy equivalente e uma forma de reinício supervisionado (`systemd`, container ou serviço gerenciado). Hospedagem apenas estática não executa as salas Colyseus.

### Sequência de migração

1. **Inventariar e preparar o destino:** confirmar arquitetura Linux, versão suportada do Node.js, memória/disco, acesso administrativo, suporte a WebSocket e portas de entrada. A VPS atual observada tem 2 vCPUs e 4 GB de RAM; isso é uma referência de capacidade, não uma garantia de carga.
2. **Preparar acesso:** criar usuário de deploy sem login root cotidiano, instalar uma nova chave pública SSH e proteger a chave privada fora do repositório. Manter uma sessão administrativa de recuperação até validar SSH.
3. **Instalar runtime e código:** clonar `https://github.com/eduardosht/tenis-game.git`, instalar Node.js 24/pnpm 10.32.1 e instalar dependências usando o lockfile.
4. **Configurar o serviço do jogo:** compilar os pacotes, configurar o processo Colyseus na porta local 2567, endpoint `/health`, reinício automático e logs. Evitar expor a porta do jogo diretamente se o proxy TLS puder encaminhá-la localmente.
5. **Configurar o proxy:** hospedar o frontend estático e rotear `matches.<domínio>` até o processo de jogo, incluindo suporte WebSocket e timeouts longos. Validar a configuração antes de recarregar.
6. **Apontar DNS:** alterar somente os registros A/AAAA dos subdomínios do jogo. Preservar e-mail, apex e outros serviços. Aguarde a propagação e confira a resolução nos resolvedores públicos.
7. **Emitir TLS:** emitir certificados para o host web e o host de matchmaking, configurar renovação automática e verificar a renovação de teste.
8. **Publicar o frontend:** compilar com `VITE_GAME_SERVER_URL=https://matches.<domínio>`; publique os arquivos estáticos resultantes no host web. O endpoint embutido precisa usar HTTPS para que o Colyseus abra WSS.
9. **Validar externamente:** testar HTTPS, `/health`, criação/junção e uma partida completa entre dois dispositivos em redes diferentes.
10. **Cortar o tráfego e encerrar o antigo:** manter o VPS antigo ativo até DNS e sessões estarem confirmados no destino. Depois do período de segurança definido pelo responsável, desligar ou remover a infraestrutura antiga e revogar chaves/certificados que não serão mais usados.

### Conceitos que não migram automaticamente

- **Salas ativas:** estão na memória do processo antigo e não podem ser transferidas; migre em janela sem partidas ou avise que as salas serão encerradas.
- **DNS e TLS:** os registros e certificados precisam ser refeitos no novo host; não copie uma chave privada de certificado sem proteção adequada.
- **Porta SSH e firewall:** regras do provedor atual não são portáveis. Configure apenas portas necessárias: normalmente SSH restrito, HTTP 80 e HTTPS 443; a porta interna 2567 deve permanecer inacessível externamente.
- **Configuração Nginx/systemd:** arquivos do VPS atual são referências; nomes de usuários, caminhos, endereços e políticas da nova hospedagem precisam ser ajustados.
- **Recursos do provedor:** snapshots, firewall de painel, métricas, backups e endereços IP devem ser refeitos e validados no novo provedor.

## 12. Segurança, continuidade e limites conhecidos da implantação

Os itens desta seção descrevem a operação existente e possíveis melhorias futuras. Eles não alteram o estado aceito do jogo.
- O repositório do projeto é público; não coloque segredos ou dados de acesso em arquivos do projeto.
- A chave privada SSH, a senha de `sudo` e o token MFA do painel não pertencem ao repositório. O código de MFA usado durante o provisionamento não foi armazenado.
- O Certbot e o health check do deploy foram configurados; `systemd` mantém o serviço ativo após falhas e no boot.
- Logs locais do jogo ficam no journal e logs Nginx em `/var/log/nginx`. O CSV do monitor da VPS tem rotação diária local com 14 arquivos. Sem alertas externos ou Sentry.
- Não há snapshot/backup automatizado documentado para o disco da VPS. O código está no GitHub, mas isso não protege configurações do servidor, certificados ou artefatos de outros serviços.
- Não há banco de dados, Redis, balanceador, autoscaling ou múltiplos processos Colyseus. A escalabilidade horizontal requer uma estratégia compartilhada de presence/driver e coordenação de salas; não basta aumentar a quantidade de processos.
- O requisito `INF-002` mantém Hostinger VPS como escolha do planejamento original. A implantação operacional é na HostGator; o release atual e sua evidência estão em [current-release.md](../00-governance/current-release.md).
- O pipeline continua manual via SSH. Configurar deploy automático exige uma identidade de CI com acesso limitado, armazenamento protegido da chave e aprovação explícita no ambiente de produção.
- O firewall e o estado de `ufw` não foram alterados nesta publicação; audite as regras atuais do painel e do Ubuntu antes de uma migração ou endurecimento.

## 13. Arquivos de referência no repositório

- `deploy/README.md`: instalação inicial resumida da VPS e requisitos de DNS.
- `deploy/deploy-vps.sh`: publicação da versão web e reinício do serviço.
- `deploy/install-node24.sh`: instalação verificada do Node.js 24 e pnpm.
- `deploy/tennis-duel.service`: definição versionada de `systemd`.
- `deploy/tennis-duel.nginx.conf`: configuração base de Nginx e proxy WebSocket.
- `docs/07-infrastructure/deployment.md`: requisitos aprovados e histórico da infraestrutura.
- `docs/07-infrastructure/operations.md`: proposta de operação e requisitos ainda não implantados.
