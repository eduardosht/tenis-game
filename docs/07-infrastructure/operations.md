# Operação — RECOMMENDED

Hostinger frontend estático e VPS Docker com Node/Colyseus, proxy reverso TLS (Transport Layer Security), WSS e health check. Ambientes local e produção. Pipeline: lint, typecheck, testes, build, aprovação manual, publicação. Segredos fora do repositório. Logs estruturados sem credenciais; Sentry para erros; métricas de salas, memória e tick. Rate limiting por sessão e origem, validação de nomes e mensagens. Encerramento controlado: bloquear novas salas e aguardar partidas antes de reiniciar. Sessões em memória são perdidas em falha de processo. Custos e região não verificados; VPS normalmente paga, orçamento gratuito é preferência, não garantia.

## Diagnóstico de lentidão no jogo online (21/12/2026)

O [guia de produção](production-and-migration-guide.md) identifica o serviço atual como `tennis-duel` em Linux com systemd.

### Coleta contínua na VPS

O serviço `tennis-duel-monitor.service` executa `scripts/monitor-vps.sh --continuous` com usuário dinâmico e prioridade baixa, independentemente do jogo. O systemd abre a saída e reinicia o coletor em caso de falha ou reinicialização da VPS. A cada segundo, ele registra em `/var/log/tennis-duel/monitor.csv` os campos abaixo, sem cabeçalho. O logrotate mantém até 14 arquivos diários comprimidos além do atual. Na cópia seguida de truncamento pode se perder uma amostra. Os registros do Node seguem a retenção do journal.

```text
utc,cpu_busy_pct,iowait_pct,steal_pct,available_mib,tcp_retrans,game_cpu_pct,game_mib
```

Para inspecionar a coleta e os picos sem instalar ferramentas adicionais, execute na VPS

```sh
systemctl is-active tennis-duel-monitor
sudo tail -n 10 /var/log/tennis-duel/monitor.csv
sudo tail -n 3600 /var/log/tennis-duel/monitor.csv | sort -t, -k7,7nr | head
sudo journalctl -u tennis-duel --utc --since '1 hour ago' -o short-iso --no-pager | grep '"event":"match_performance"'
```

A ordenação usa a CPU do serviço nas últimas 3.600 amostras disponíveis no arquivo atual. Para ver as retransmissões use `-k6,6nr`. Após uma rotação, consulte também `sudo zcat /var/log/tennis-duel/monitor.csv.1.gz`. Os horários são UTC. Não há agente de terceiros, painel público ou envio de alertas.

Para instalar em uma nova máquina com systemd, cgroup v2 e logrotate, use a raiz do checkout do jogo. Preserve o arquivo de histórico caso já exista.

```sh
sudo install -D -m 0755 scripts/monitor-vps.sh /usr/local/lib/tennis-duel/monitor-vps.sh
sudo install -m 0644 deploy/tennis-duel-monitor.service /etc/systemd/system/
sudo install -m 0644 deploy/tennis-duel-monitor.logrotate /etc/logrotate.d/tennis-duel-monitor
sudo install -d -m 0750 -o root -g adm /var/log/tennis-duel
sudo touch /var/log/tennis-duel/monitor.csv
sudo chown root:adm /var/log/tennis-duel/monitor.csv
sudo chmod 0640 /var/log/tennis-duel/monitor.csv
sudo systemctl daemon-reload
sudo systemctl enable --now tennis-duel-monitor.service
```

Para interromper a coleta sem tocar nas partidas, use `sudo systemctl disable --now tennis-duel-monitor`. Os dados anteriores ficam preservados.

### Medir durante uma partida

1. Antes de começar, registre a hora em UTC. Se quiser também um CSV separado com cabeçalho, na raiz do projeto use o destino SSH já configurado para a VPS. O exemplo coleta cerca de dez minutos, uma linha por segundo. O CSV fica no computador de quem executou o comando. Não há instalação, alteração do servidor ou porta adicional.

   ```sh
   ssh "$VPS_SSH" 'bash -s -- 600' < scripts/monitor-vps.sh > partida.csv
   ```

2. Cada jogador pode acrescentar `?stats` à URL inicial ou `&stats` ao convite antes de entrar. Anote os dois pings e o segundo do travamento. O painel de cada navegador mostra FPS, chamadas de desenho, triângulos, quadro mais demorado e maior intervalo observado entre estados em cerca de um segundo. Os dados do painel ficam no navegador. O tempo entre estados inclui atrasos da thread principal.
3. Após atualizar o serviço, consulte o journal com o período UTC da partida. Um exemplo para os últimos dez minutos é

   ```sh
   journalctl -u tennis-duel --utc --since '10 minutes ago' --no-pager -o short-iso | grep '"event":"match_performance"'
   ```

   A cada 15 segundos com medições ou atraso máximo do loop de pelo menos 50 ms, o processo grava uma linha agregada. `cpuPct` usa 100% por núcleo, `rssMiB` é a memória residente do processo, `load1` representa a carga média de um minuto do host e `loopBusyPct` mede ocupação do loop do Node. `loopP99Ms` e `loopMaxMs` incluem a resolução de amostragem de 10 ms. `ping` contém total de respostas, máximo, contagens de 100–199 ms, de 200 ms ou mais e sondas expiradas. Não há identificadores de sala, apelidos, IPs ou tokens. Os registros incluem conexões em lobby. A retenção segue o journal da máquina.

### Interpretar um pico

| Sinal observado no mesmo intervalo | O que investigar |
| --- | --- |
| Ping de um jogador sobe, outro fica estável, loop normal | Wi-Fi, tráfego concorrente e rota desse jogador. Conferir também variação entre leituras. |
| Ping baixo, quadro acima de 50 ms, FPS cai localmente | Custo de desenho, compilação de shaders ou bloqueio da thread principal. Comparar com outro navegador e verificar aceleração gráfica. |
| Intervalo entre estados cresce nos dois lados, loop alto e `game_cpu_pct` perto de 100 | Um núcleo do Node pode estar saturado mesmo com CPU total moderada. Repetir o cenário em teste e analisar o perfil de CPU. |
| `steal_pct` alto | O hipervisor reteve tempo de vCPU. Correlacionar com atrasos nos dois clientes e registrar horários para o provedor. |
| `iowait_pct` alto, pouca memória disponível ou aumento de `tcp_retrans` | Conferir pressão de disco, memória e rede do host. As retransmissões abrangem toda a VPS. |

O CSV inclui CPU ocupada total do host, espera de I/O e steal em porcentagem, memória disponível em MiB, retransmissões TCP por intervalo e CPU/memória do cgroup de `tennis-duel.service`. `-1` nas últimas colunas indica cgroup ausente ou reiniciado. A coleta avulsa via SSH termina sozinha. A coleta do systemd continua ativa.
