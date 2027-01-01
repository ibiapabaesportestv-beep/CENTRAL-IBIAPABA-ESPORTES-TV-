import {CalendarDays, Camera, Shield, ShieldAlert, Table2, Trophy, UserPlus} from 'lucide-react';
import type {TabId} from '../types';

export const NAV_ITEMS: {id: TabId; label: string; shortLabel: string; icon: typeof CalendarDays}[] = [
  {id: 'jogos', label: 'Jogos', shortLabel: 'Jogos', icon: CalendarDays},
  {id: 'classificacao', label: 'Classificação', shortLabel: 'Tabela', icon: Table2},
  {id: 'destaques', label: 'Destaques', shortLabel: 'Top', icon: Trophy},
  {id: 'cartoes', label: 'Cartões e Disciplina', shortLabel: 'Cartões', icon: ShieldAlert},
  {id: 'times', label: 'Times da Região', shortLabel: 'Times', icon: Shield},
  {id: 'galeria', label: 'Galeria', shortLabel: 'Galeria', icon: Camera},
  {id: 'cadastro', label: 'Cadastre-se', shortLabel: 'Cadastro', icon: UserPlus},
];

interface BottomNavProps {
  activeTab: TabId;
  onChangeTab: (tab: TabId) => void;
}

export function BottomNav({activeTab, onChangeTab}: BottomNavProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
    >
      <div className="grid grid-cols-7 items-center h-[60px] max-w-2xl mx-auto px-0.5">
        {NAV_ITEMS.map(({id, shortLabel, icon: Icon}) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[48px] min-w-0 flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active ? 'text-[#0C142A]' : 'text-[#505E70] hover:text-[#0C142A]'
              }`}
            >
              <div
                className={`flex items-center justify-center w-7 h-6 rounded-full transition-colors ${
                  active ? 'bg-[#14BE61]/20 text-[#0B8040]' : ''
                }`}
              >
                <Icon className="w-[17px] h-[17px]" strokeWidth={active ? 2.4 : 1.9} />
              </div>
              <span
                className={`text-[9.5px] leading-tight whitespace-nowrap truncate max-w-full ${
                  active ? 'font-bold text-[#0C142A]' : 'font-medium text-[#505E70]'
                }`}
              >
                {shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
