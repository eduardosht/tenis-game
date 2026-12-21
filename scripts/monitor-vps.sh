#!/usr/bin/env bash
# Run over SSH on the Linux game host. Only aggregate counters are read.
set -euo pipefail
export LC_ALL=C TZ=UTC
samples=${1:-300}
if [[ "$samples" == "--continuous" ]]; then
  samples=0
elif [[ ! "$samples" =~ ^[1-9][0-9]{0,4}$ ]] || (( samples > 86400 )); then
  echo 'Informe entre 1 e 86400 amostras.' >&2
  exit 2
fi

# Linux CPU ticks include guest time within user/nice. Don't add guest twice.
read_counters() {
  awk '
    $1 == "cpu" { for (i=2; i<=9; i++) total+=$i; idle=$5; io=$6; steal=$9 }
    $1 == "MemAvailable:" { available=int($2/1024) }
    $1 == "Tcp:" && $2 == "RtoAlgorithm" {
      for (i=2; i<=NF; i++) if ($i=="RetransSegs") field=i
      next
    }
    $1 == "Tcp:" && field { retrans=$field }
    END { printf "%.0f %.0f %.0f %.0f %d %.0f\n", total, idle, io, steal, available, retrans }
  ' /proc/stat /proc/meminfo /proc/net/snmp
}

if (( samples )); then
  echo 'utc,cpu_busy_pct,iowait_pct,steal_pct,available_mib,tcp_retrans,game_cpu_pct,game_mib'
fi
previous=$(read_counters)
service=/sys/fs/cgroup/system.slice/tennis-duel.service
game_cpu() {
  local name value
  while read -r name value; do
    if [[ $name == usage_usec ]]; then
      usage_now=$value
      return
    fi
  done
  usage_now=-1
}
read_usage() {
  game_cpu 2>/dev/null < "$service/cpu.stat" || usage_now=-1
  read -r uptime_now _ < /proc/uptime
}
read_usage
usage=$usage_now
start=$uptime_now
for ((i=0; samples==0 || i<samples; i++)); do
  sleep 1
  current=$(read_counters)
  read_usage
  next=$usage_now
  now=$uptime_now
  read -r memory 2>/dev/null < "$service/memory.current" || memory=-1
  printf -v stamp '%(%FT%TZ)T' -1
  awk -v stamp="$stamp" -v before="$previous" -v after="$current" \
      -v t0="$start" -v t1="$now" -v a="$usage" -v b="$next" -v mem="$memory" '
    BEGIN {
      split(before,p); split(after,q); ticks=q[1]-p[1]
      if (ticks<=0 || t1<=t0) exit
      io=q[3]-p[3]; steal=q[4]-p[4]
      busy=ticks-(q[2]-p[2])-io-steal
      cpu=(a<0 || b<a) ? -1 : (b-a)/((t1-t0)*10000)
      printf "%s,%.1f,%.1f,%.1f,%d,%d,%.1f,%d\n", stamp,100*busy/ticks,100*io/ticks,100*steal/ticks,q[5],q[6]-p[6],cpu,mem<0 ? -1 : int(mem/1048576)
    }'
  previous=$current
  usage=$next
  start=$now
done
