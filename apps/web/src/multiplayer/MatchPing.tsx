export function pingLevel(ms: number) {
  if (!Number.isFinite(ms) || ms < 0) return "pending";
  return ms < 100 ? "good" : ms < 200 ? "elevated" : "high";
}

const quality = { pending: "aguardando medição", good: "bom", elevated: "moderado", high: "alto" };

export function MatchPing({ ms = -1 }: { ms?: number }) {
  const level = pingLevel(ms);
  const label = level === "pending" ? "—" : ms > 999 ? "999+" : ms;
  return (
    <span className={"match-ping is-" + level} aria-label={`Ping ${quality[level]}, ${label} ms`}>
      <svg width="13" height="12" viewBox="0 0 13 12" aria-hidden="true" fill="currentColor">
        <rect x="0" y="8" width="3" height="4" rx="0.8" />
        <rect x="5" y="4" width="3" height="8" rx="0.8" opacity={level === "high" ? 0.25 : 1} />
        <rect x="10" y="0" width="3" height="12" rx="0.8" opacity={level === "good" ? 1 : 0.25} />
      </svg>
      {label} ms
    </span>
  );
}
