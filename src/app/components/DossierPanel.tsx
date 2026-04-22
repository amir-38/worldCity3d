import { panelStyle } from '../globeData';
import { Capital, DossierView } from '../types';
import { CityInfoPanel } from './SidePanels';

interface DossierPanelProps {
  dossier: DossierView;
  isSearchedCity: boolean;
  capital: Capital;
}

export function DossierPanel({ dossier, isSearchedCity, capital }: DossierPanelProps) {
  return (
    <div className="absolute left-4 top-24 z-20 w-[calc(100vw-2rem)] max-w-sm md:left-8 md:top-1/2 md:w-96 md:max-w-none md:-translate-y-1/2">
      <div
        className="rounded-2xl border border-cyan-400/20 bg-gradient-to-b from-cyan-950/25 to-blue-950/15 p-5 backdrop-blur-md md:p-6"
        style={{ boxShadow: '0 0 40px rgba(0, 212, 255, 0.12)' }}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div
              className="text-xs tracking-[0.3em] text-cyan-400/70"
              style={{ ...panelStyle, fontWeight: 300 }}
            >
              {isSearchedCity ? 'CITY DOSSIER' : 'CAPITAL DOSSIER'}
            </div>
            <h1
              className="mt-3 text-3xl text-cyan-300 md:text-4xl"
              style={{ ...panelStyle, fontWeight: 300 }}
            >
              {dossier.name}
            </h1>
            <div
              className="mt-2 text-sm uppercase tracking-[0.18em] text-cyan-400/55"
              style={{ ...panelStyle, fontWeight: 300 }}
            >
              {dossier.country} • {dossier.region}
            </div>
          </div>
          <div
            className="shrink-0 rounded-full border border-cyan-400/25 px-3 py-1 text-[10px] uppercase tracking-[0.2em] text-cyan-300"
            style={{ ...panelStyle, fontWeight: 400 }}
          >
            {dossier.signal}
          </div>
        </div>

        <div className="mt-5 rounded-xl border border-cyan-400/15 bg-black/20 p-4">
          <div className="flex flex-col gap-4">
            {dossier.thumbnail && (
              <div className="relative h-32 w-full overflow-hidden rounded-lg">
                <img
                  src={dossier.thumbnail}
                  alt={dossier.name}
                  loading="lazy"
                  className="size-full object-cover opacity-80"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
              </div>
            )}
            <div>
              <div className="flex items-center gap-3">
                <div
                  className="h-2.5 w-2.5 shrink-0 animate-pulse rounded-full"
                  style={{ backgroundColor: dossier.color, boxShadow: `0 0 14px ${dossier.color}` }}
                  aria-hidden="true"
                ></div>
                <div
                  className="line-clamp-1 text-xs uppercase tracking-[0.25em] text-cyan-400/60"
                  style={{ ...panelStyle, fontWeight: 300 }}
                >
                  {dossier.pulse}
                </div>
              </div>
              <p
                className="mt-3 line-clamp-4 text-sm leading-6 text-cyan-100/82"
                style={{ ...panelStyle, fontWeight: 300 }}
              >
                {dossier.summary}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-6 h-px bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent"></div>

        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {dossier.metrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-cyan-400/12 bg-cyan-950/10 px-4 py-3"
            >
              <div
                className="text-[10px] uppercase tracking-[0.22em] text-cyan-400/45"
                style={{ ...panelStyle, fontWeight: 300 }}
              >
                {metric.label}
              </div>
              <div
                className="mt-1 text-sm text-cyan-100/90"
                style={{ ...panelStyle, fontWeight: 400 }}
              >
                {metric.value}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-4">
        <CityInfoPanel capital={capital} />
      </div>
    </div>
  );
}
