import type {Sponsor} from '../types';

interface SponsorsFooterProps {
  sponsors: Sponsor[];
  dataSource: 'mock' | 'sheets';
}

export function SponsorsFooter({sponsors, dataSource}: SponsorsFooterProps) {
  return (
    <footer className="mt-10 border-t border-slate-200 pt-6 pb-24 lg:pb-8">
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <h3 className="font-display text-lg font-bold text-[#0C142A] tracking-tight">
            Patrocinadores Locais
          </h3>
          <span className="text-xs text-slate-500">
            Espaço reservado para apoiadores do futebol regional
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {sponsors.map((sponsor) => (
            <div
              key={sponsor.id}
              className="rounded-xl bg-white border border-slate-200/80 px-4 py-3 text-center flex flex-col justify-center min-h-[62px]"
            >
              <span className="text-sm font-semibold text-slate-800 leading-snug">
                {sponsor.name}
              </span>
              <span className="text-[11px] text-slate-500 mt-0.5">{sponsor.category}</span>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 text-xs text-slate-500 border-t border-slate-200/60">
          <span>Central Ibiapaba Esportes TV · Futebol amador e regional</span>
          <span>
            {dataSource === 'sheets'
              ? 'Dados sincronizados ao vivo via Google Planilhas'
              : 'Exibindo dados de demonstração (configure em src/config/sheets.ts)'}
          </span>
        </div>
      </div>
    </footer>
  );
}
