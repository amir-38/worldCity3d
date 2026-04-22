import { panelStyle } from '../globeData';
import { Capital } from '../types';

interface StatusPanelProps {
  capitalsCount: number;
  markersCount: number;
  activeCityName: string | null;
}

export function StatusPanel({ capitalsCount, markersCount, activeCityName }: StatusPanelProps) {
  return (
    <div
      className="w-72 rounded-lg border border-cyan-400/20 bg-gradient-to-b from-cyan-950/20 to-blue-950/20 p-6 backdrop-blur-md"
      style={{ boxShadow: '0 0 40px rgba(0, 212, 255, 0.1)' }}
    >
      <div
        className="mb-4 text-xs tracking-widest text-cyan-400/80"
        style={{ ...panelStyle, fontWeight: 300 }}
      >
        CAPITAL STATUS
      </div>
      <div className="space-y-3">
        <StatusRow label="Active Capitals" value={String(capitalsCount)} />
        <StatusRow label="Search Markers" value={String(markersCount)} />
        <StatusRow label="Active City" value={activeCityName ?? 'None'} />
      </div>
    </div>
  );
}

function StatusRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-xs text-cyan-400/60" style={{ ...panelStyle, fontWeight: 300 }}>
        {label}
      </span>
      <span className="text-sm text-cyan-400" style={{ ...panelStyle, fontWeight: 400 }}>
        {value}
      </span>
    </div>
  );
}

export function CityInfoPanel({ capital }: { capital: Capital }) {
  const fields = capital.metrics.slice(0, 7);
  return (
    <div
      className="w-96 rounded-lg border border-cyan-400/20 bg-gradient-to-b from-cyan-950/20 to-blue-950/20 p-6 backdrop-blur-md"
      style={{ boxShadow: '0 0 40px rgba(0, 212, 255, 0.1)' }}
    >
      <div className="mb-4 text-xs tracking-widest text-cyan-400/80" style={{ ...panelStyle, fontWeight: 300 }}>
        CITY INFO
      </div>
      <div className="space-y-3">
        {fields.map((m) => (
          <div key={m.label} className="flex items-center justify-between">
            <span className="text-xs text-cyan-400/60" style={{ ...panelStyle, fontWeight: 300 }}>{m.label}</span>
            <span className="text-sm text-cyan-400" style={{ ...panelStyle, fontWeight: 400 }}>{m.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
