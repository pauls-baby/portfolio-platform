// Animated diagram of the Portfolio Platform: a page view's path through the system.
export default function Architecture() {
  return (
    <svg className="arch" viewBox="0 0 540 250" role="img" aria-label="Portfolio Platform architecture">
      <defs>
        <linearGradient id="flowGrad" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="540" y2="0">
          <stop offset="0" stopColor="#7c5cff" />
          <stop offset="0.5" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#f472b6" />
        </linearGradient>
      </defs>

      {/* flows: Portfolio → Tyk → pageview-ingest → Kafka → pageview-writer → PostgreSQL → pageview-stats */}
      <path className="flow" d="M110 50 H140" />
      <path className="flow" d="M240 50 H270" />
      <path className="flow" d="M370 50 H400" />
      <path className="flow" d="M455 75 V150" />
      <path className="flow" d="M400 175 H370" />
      <path className="flow" d="M270 175 H240" />

      {/* telemetry: every component reports traces and metrics (dotted, not part of the data flow) */}
      <path
        d="M165 75 C165 112 60 112 60 150"
        style={{ fill: 'none', stroke: 'var(--muted)', strokeOpacity: 0.7, strokeWidth: 1.2, strokeDasharray: '2 4' }}
      />

      <g className="node">
        <rect x="10" y="25" width="100" height="50" rx="10" />
        <text x="60" y="48">Portfolio</text>
        <text className="sub" x="60" y="64">Cloudflare Pages</text>
      </g>
      <g className="node">
        <rect x="140" y="25" width="100" height="50" rx="10" />
        <text x="190" y="48">Tyk</text>
        <text className="sub" x="190" y="64">rate limits</text>
      </g>
      <g className="node">
        <rect x="270" y="25" width="100" height="50" rx="10" />
        <text x="320" y="48">Ingest</text>
        <text className="sub" x="320" y="64">pageview-ingest</text>
      </g>
      <g className="node kafka">
        <rect x="400" y="25" width="110" height="50" rx="10" />
        <text x="455" y="48">Kafka</text>
        <text className="sub" x="455" y="64">Strimzi · KRaft</text>
      </g>
      <g className="node">
        <rect x="400" y="150" width="110" height="50" rx="10" />
        <text x="455" y="173">Writer</text>
        <text className="sub" x="455" y="189">pageview-writer</text>
      </g>
      <g className="node">
        <rect x="270" y="150" width="100" height="50" rx="10" />
        <text x="320" y="173">PostgreSQL</text>
        <text className="sub" x="320" y="189">CloudNativePG</text>
      </g>
      <g className="node">
        <rect x="140" y="150" width="100" height="50" rx="10" />
        <text x="190" y="173">Stats API</text>
        <text className="sub" x="190" y="189">pageview-stats</text>
      </g>

      <g className="node">
        <rect x="10" y="150" width="100" height="50" rx="10" style={{ strokeDasharray: '3 3' }} />
        <text x="60" y="173">Grafana</text>
        <text className="sub" x="60" y="189">OpenTelemetry</text>
      </g>

      <text className="arch-note" x="270" y="235">
        Spring Boot · Kubernetes · Helm · GitHub Actions · Terraform · Ansible
      </text>
    </svg>
  );
}
