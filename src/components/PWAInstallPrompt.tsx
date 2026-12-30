import {useState} from 'react';
import {Download, Share, Smartphone, WifiOff, X} from 'lucide-react';
import {useOnlineStatus, usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PWAInstallModal({isOpen, onClose}: PWAInstallModalProps) {
  const {isInstallable, isIOS, install} = usePWAInstall();
  const [tab, setTab] = useState<'android' | 'ios'>(isIOS ? 'ios' : 'android');
  const [installing, setInstalling] = useState(false);

  if (!isOpen) return null;

  const handleNativeInstall = async () => {
    setInstalling(true);
    try {
      const accepted = await install();
      if (accepted) onClose();
    } finally {
      setInstalling(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-xs p-0 sm:p-4 animate-fade-fast"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="pwa-install-title"
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden animate-sheet-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center pt-3 pb-1">
          <div className="w-10 h-1.5 rounded-full bg-slate-300" />
        </div>

        <div className="flex items-start justify-between gap-4 px-5 pt-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-[#0C142A] overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
              <img
                src="/assets/aistudio/logo_ibetv_e0150aaf.png"
                alt="Ícone da Central Ibiapaba Esportes TV"
                className="w-full h-full object-contain scale-[1.5]"
              />
            </div>
            <div>
              <h2 id="pwa-install-title" className="text-xl font-bold leading-tight text-[#0C142A]">
                Instalar App no Celular
              </h2>
              <p className="text-xs text-[#505E70] mt-0.5">
                Acesso rápido pela tela inicial, mesmo com sinal fraco.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 flex items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
            aria-label="Fechar instruções de instalação"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {isInstallable && (
            <button
              type="button"
              onClick={handleNativeInstall}
              disabled={installing}
              className="w-full min-h-[48px] px-4 py-3 rounded-xl bg-[#0C142A] hover:bg-[#182945] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4 text-[#14BE61]" />
              {installing ? 'Abrindo instalador...' : 'Instalar agora no dispositivo'}
            </button>
          )}

          {/* Platform selector */}
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setTab('android')}
              className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                tab === 'android'
                  ? 'bg-white text-[#0C142A] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Android (Chrome)
            </button>
            <button
              type="button"
              onClick={() => setTab('ios')}
              className={`min-h-[40px] rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                tab === 'ios'
                  ? 'bg-white text-[#0C142A] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              iPhone (Safari)
            </button>
          </div>

          {tab === 'android' ? (
            <ol className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Abra o site pelo <strong>Google Chrome</strong> no seu celular Android.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span>
                  Toque no menu de <strong>três pontinhos</strong> no canto superior direito.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  Toque em <strong>Instalar aplicativo</strong> ou <strong>Adicionar à tela inicial</strong> e confirme.
                </span>
              </li>
            </ol>
          ) : (
            <ol className="space-y-3 text-sm text-slate-700">
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  1
                </span>
                <span>
                  Abra este link no navegador <strong>Safari</strong> do seu iPhone ou iPad.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  2
                </span>
                <span className="inline-flex items-center gap-1 flex-wrap">
                  Toque no botão <strong>Compartilhar</strong>{' '}
                  <Share className="w-4 h-4 inline text-emerald-800" /> na barra inferior.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 font-mono text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                  3
                </span>
                <span>
                  Role para baixo, escolha <strong>Adicionar à Tela de Início</strong> e toque em <strong>Adicionar</strong>.
                </span>
              </li>
            </ol>
          )}

          <button
            type="button"
            onClick={onClose}
            className="w-full min-h-[44px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-medium text-sm transition-colors cursor-pointer"
          >
            Entendi
          </button>
        </div>
      </div>
    </div>
  );
}

interface PWAInstallBannerProps {
  onOpenModal: () => void;
}

export function PWAInstallBanner({onOpenModal}: PWAInstallBannerProps) {
  const {isInstalled, isInstallable, install} = usePWAInstall();
  const [dismissed, setDismissed] = useState(false);

  if (isInstalled || dismissed) return null;

  const handleClick = async () => {
    if (isInstallable) {
      const ok = await install();
      if (!ok) onOpenModal();
    } else {
      onOpenModal();
    }
  };

  return (
    <div className="bg-[#0C142A]/5 border border-[#0C142A]/12 rounded-2xl px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-[#0C142A] text-[#14BE61] flex items-center justify-center shrink-0">
          <Smartphone className="w-4 h-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#0C142A] truncate">
            Instalar App no Celular
          </p>
          <p className="text-xs text-[#505E70] truncate">
            Leve a tabela e os jogos direto na tela inicial
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={handleClick}
          className="min-h-[40px] px-3.5 py-2 rounded-lg bg-[#0C142A] hover:bg-[#182945] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
        >
          Instalar
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="min-w-[36px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 transition-colors cursor-pointer"
          aria-label="Dispensar aviso de instalação"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 lg:bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-full bg-amber-600 px-4 py-2 text-xs font-semibold text-white shadow-lg whitespace-nowrap"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      Sem internet — exibindo dados salvos
    </div>
  );
}
