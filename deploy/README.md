# Publicação na VPS HostGator

Esta configuração usa os serviços que já existem na VPS: Nginx termina HTTPS e encaminha WebSocket; o servidor Colyseus roda como serviço systemd, limitado a `127.0.0.1:2567`. O domínio raiz `wezoa.com.br` permanece fora da configuração do jogo.

## Nomes DNS previstos

| Nome | Uso | Registro |
| --- | --- | --- |
| `tennis.wezoa.com.br` | Frontend estático | A → `143.95.217.57` |
| `matches.wezoa.com.br` | API de salas e WebSocket seguro | A → `143.95.217.57` |

Os registros atuais de `wezoa.com.br` incluem o apex apontando para `162.240.81.81` e registros de e-mail. Preserve esses registros; adicione somente os dois subdomínios acima. O jogo usa HTTPS/WSS nas portas 443, então `2567` não deve ser exposta à internet.

## Requisitos observados

- Ubuntu 22.04.5 LTS, Nginx e Certbot já instalados.
- As portas 80, 443 e 22022 estão em escuta. O servidor atual de outro produto escuta em `127.0.0.1:3000`; não altere seu serviço nem os arquivos de `api.fujisys.com.br`.
- A conta `tennis-game-vps-deploy` pertence a `sudo`, mas comandos administrativos exigem senha interativa.
- Node.js e pnpm não estão disponíveis no PATH dessa conta. `install-node24.sh` instala Node.js 24 do site oficial em `~/.local` e verifica o SHA-256 oficial do arquivo antes de extrair.

## Instalação inicial

1. Faça clone do repositório público em `~/tenis-game`.
2. Rode `bash deploy/install-node24.sh` como `tennis-game-vps-deploy`.
3. Instale dependências e gere os artefatos com `corepack pnpm install --frozen-lockfile` e `VITE_GAME_SERVER_URL=https://matches.wezoa.com.br corepack pnpm build`.
4. Instale `tennis-duel.service` em `/etc/systemd/system/tennis-duel.service` e `tennis-duel.nginx.conf` em `/etc/nginx/sites-available/tennis-duel`, usando `sudo` digitado no terminal. Ative o site com um link em `/etc/nginx/sites-enabled/tennis-duel`, valide com `sudo nginx -t` e recarregue Nginx.
5. Copie `apps/web/dist/` para `/var/www/tennis-duel/releases/<id>/`, crie `/var/www/tennis-duel/current` apontando ao release e habilite/inicie `tennis-duel.service`.
6. Depois de criar e propagar os dois registros DNS, emita os certificados com `sudo certbot --nginx -d tennis.wezoa.com.br -d matches.wezoa.com.br`. O Certbot perguntará um e-mail e apresentará os termos; o responsável deve preencher e aceitar diretamente no terminal.
7. Valide `https://tennis.wezoa.com.br`, `https://matches.wezoa.com.br/health` e uma sala entre dois dispositivos externos.

Depois da instalação inicial, use `bash deploy/deploy-vps.sh` em `~/tenis-game` para atualizar o código, reconstruir, publicar um novo release estático e reiniciar o servidor. O script mantém releases anteriores para rollback manual.

## Segredos e acesso

Não coloque chaves privadas, senhas ou tokens no repositório. A senha de `sudo` deve ser digitada diretamente no terminal remoto. A porta 2567 permanece privada; somente Nginx recebe tráfego externo nas portas 80/443.
