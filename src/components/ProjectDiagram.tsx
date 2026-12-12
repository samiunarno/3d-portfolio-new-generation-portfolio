interface ProjectDiagramProps {
  type: 'ebpf' | 'crdt';
}

export function ProjectDiagram({ type }: ProjectDiagramProps) {
  if (type === 'ebpf') {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-950 p-5 text-slate-200">
        <svg
          viewBox="0 0 400 260"
          role="img"
          aria-label="PulseTrace eBPF kernel uprobe and ring-buffer architecture diagram"
          className="h-full w-full max-h-56"
        >
          <rect x="16" y="20" width="368" height="62" rx="8" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
          <text x="32" y="45" fill="#94a3b8" fontSize="10" fontFamily="monospace">USER SPACE</text>
          <text x="32" y="66" fill="#f8fafc" fontSize="13" fontWeight="600">gRPC / OpenSSL Services (uprobes)</text>

          <line x1="120" y1="82" x2="120" y2="112" stroke="#06b6d4" strokeWidth="1.5" strokeDasharray="3 3" />
          <line x1="280" y1="82" x2="280" y2="112" stroke="#f59e0b" strokeWidth="1.5" />

          <rect x="16" y="112" width="368" height="68" rx="8" fill="#0b1325" stroke="#0891b2" strokeWidth="1.5" />
          <text x="32" y="137" fill="#38bdf8" fontSize="10" fontFamily="monospace">LINUX KERNEL · eBPF</text>
          <text x="32" y="160" fill="#e2e8f0" fontSize="12" fontWeight="600">sockops + SSL_read/write -&gt; Per-CPU RingBuffer</text>

          <line x1="200" y1="180" x2="200" y2="204" stroke="#06b6d4" strokeWidth="1.5" />

          <rect x="52" y="204" width="296" height="40" rx="8" fill="#0f172a" stroke="#334155" strokeWidth="1.5" />
          <text x="200" y="229" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">
            Rust Collector &amp; Tail-Latency Flamegraph UI
          </text>
        </svg>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full items-center justify-center bg-slate-950 p-5 text-slate-200">
      <svg
        viewBox="0 0 400 260"
        role="img"
        aria-label="OrbitGraph CRDT peer synchronization and Three.js spatial renderer diagram"
        className="h-full w-full max-h-56"
      >
        <line x1="90" y1="74" x2="200" y2="132" stroke="#38bdf8" strokeWidth="1.5" strokeOpacity="0.65" />
        <line x1="310" y1="74" x2="200" y2="132" stroke="#38bdf8" strokeWidth="1.5" strokeOpacity="0.65" />
        <line x1="90" y1="74" x2="310" y2="74" stroke="#64748b" strokeWidth="1.2" strokeDasharray="4 4" />
        <line x1="200" y1="132" x2="200" y2="196" stroke="#f59e0b" strokeWidth="1.5" />

        <rect x="26" y="34" width="128" height="54" rx="8" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
        <text x="90" y="57" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">PEER A</text>
        <text x="90" y="75" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">Rust Wasm CRDT</text>

        <rect x="246" y="34" width="128" height="54" rx="8" fill="#0f172a" stroke="#1e293b" strokeWidth="1.5" />
        <text x="310" y="57" textAnchor="middle" fill="#38bdf8" fontSize="10" fontFamily="monospace">PEER B</text>
        <text x="310" y="75" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">Offline Delta Log</text>

        <rect x="115" y="106" width="170" height="50" rx="8" fill="#0b1325" stroke="#0891b2" strokeWidth="1.5" />
        <text x="200" y="128" textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="monospace">STATE MERGE · 3.4ms</text>
        <text x="200" y="145" textAnchor="middle" fill="#f8fafc" fontSize="12" fontWeight="600">Conflict-Free Graph Store</text>

        <rect x="75" y="196" width="250" height="44" rx="8" fill="#0f172a" stroke="#f59e0b" strokeWidth="1.2" />
        <text x="200" y="222" textAnchor="middle" fill="#fef3c7" fontSize="12" fontWeight="600">
          Three.js Instanced Spatial Canvas (60 fps)
        </text>
      </svg>
    </div>
  );
}
