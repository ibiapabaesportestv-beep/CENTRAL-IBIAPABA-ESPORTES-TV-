import {useMemo, useState} from 'react';
import {
  Award,
  ExternalLink,
  Globe,
  Handshake,
  Instagram,
  Lock,
  MessageCircle,
  Radio,
} from 'lucide-react';
import type {ContactCallout, DataSourceStatus, Sponsor} from '../types';

interface SponsorsFooterProps {
  sponsors: Sponsor[];
  contactCallouts: ContactCallout[];
  selectedChampionship: string;
  dataSource: DataSourceStatus;
  lastUpdated?: string;
  onOpenAdmin?: () => void;
}

function formatPortalTimestamp(iso?: string): string {
  const date = iso ? new Date(iso) : new Date();
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  const day = pad(date.getDate());
  const month = pad(date.getMonth() + 1);
  const year = date.getFullYear();
  const hours = pad(date.getHours());
  const minutes = pad(date.getMinutes());
  return `${day}/${month}/${year} às ${hours}:${minutes}`;
}

const RESERVED_SLOTS = [1, 2, 3, 4];

function getCompanyInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'PT';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function isMasterCategory(category: string): boolean {
  return category.trim().toLowerCase().includes('master');
}

function SponsorLogo({
  name,
  logoUrl,
  isMaster,
}: {
  name: string;
  logoUrl?: string;
  isMaster: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (logoUrl && !failed) {
    return (
      <div
        className={`shrink-0 rounded-xl overflow-hidden flex items-center justify-center p-1.5 ${
          isMaster
            ? 'w-16 h-16 sm:w-20 sm:h-20 bg-white border border-[#14BE61]/40'
            : 'w-14 h-14 bg-slate-50 border border-slate-200/80'
        }`}
      >
        <img
          src={logoUrl}
          alt={`Logo ${name}`}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  return (
    <div
      className={`shrink-0 rounded-xl flex items-center justify-center font-display font-extrabold tracking-tight ${
        isMaster
          ? 'w-16 h-16 sm:w-20 sm:h-20 bg-[#182945] border border-[#14BE61]/50 text-[#14BE61] text-2xl'
          : 'w-14 h-14 bg-[#EFF3F7] border border-slate-200 text-[#0C142A] text-lg'
      }`}
      aria-hidden="true"
    >
      {getCompanyInitials(name)}
    </div>
  );
}

export function SponsorsFooter({
  sponsors,
  contactCallouts,
  selectedChampionship,
  dataSource,
  lastUpdated,
  onOpenAdmin,
}: SponsorsFooterProps) {
  const [pausedGroup, setPausedGroup] = useState<string | null>(null);

  const activeSponsors = useMemo(() => {
    return sponsors.filter((s) => {
      if (selectedChampionship === 'todos' || !s.championshipId) return true;
      return s.championshipId === selectedChampionship;
    });
  }, [sponsors, selectedChampionship]);

  const sponsorGroups = useMemo(() => {
    const map = new Map<string, Sponsor[]>();
    activeSponsors.forEach((sponsor) => {
      const cat = sponsor.category.trim() || 'Apoiador';
      const list = map.get(cat) ?? [];
      list.push(sponsor);
      map.set(cat, list);
    });

    const categories = Array.from(map.keys()).sort((a, b) => {
      const aMaster = isMasterCategory(a) ? 0 : 1;
      const bMaster = isMasterCategory(b) ? 0 : 1;
      if (aMaster !== bMaster) return aMaster - bMaster;
      return a.localeCompare(b, 'pt-BR');
    });

    return categories.map((category) => ({
      category,
      isMaster: isMasterCategory(category),
      items: map.get(category) ?? [],
    }));
  }, [activeSponsors]);

  return (
    <footer className="mt-10 border-t border-slate-200 pt-7 pb-24 lg:pb-8 space-y-8">
      {/* 1. Vitrine de Patrocinadores */}
      <section className="space-y-5">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h3 className="font-display text-2xl font-bold text-[#0C142A] tracking-tight leading-tight">
              Patrocinadores &amp; Apoiadores
            </h3>
            <p className="text-xs text-[#505E70] mt-0.5">
              Empresas que fortalecem o esporte regional e as transmissões ao vivo.
            </p>
          </div>
        </div>

        {sponsorGroups.length === 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {RESERVED_SLOTS.map((slot) => (
              <div
                key={slot}
                className="rounded-xl bg-white/80 border border-dashed border-slate-300 px-4 py-3 text-center flex flex-col justify-center min-h-[68px]"
              >
                <span className="text-xs font-semibold text-slate-600">
                  Patrocinador {slot}
                </span>
                <span className="text-[11px] text-slate-400 mt-0.5">Espaço disponível</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            {sponsorGroups.map((group) => {
              const shouldMarquee = !group.isMaster && group.items.length >= 2;
              // Garante preenchimento contínuo mesmo com poucos patrocinadores no desktop
              const repeatPerHalf = shouldMarquee
                ? Math.max(1, Math.ceil(4 / group.items.length))
                : 1;
              const marqueeHalf = shouldMarquee
                ? Array.from({length: repeatPerHalf}).flatMap((_, rIdx) =>
                    group.items.map((sponsor) => ({
                      key: `${sponsor.id}-r${rIdx}`,
                      sponsor,
                    }))
                  )
                : [];

              const renderSponsorCard = (
                sponsor: Sponsor,
                key: string,
                extraClass = '',
                ariaHidden = false
              ) => (
                <div
                  key={key}
                  aria-hidden={ariaHidden || undefined}
                  className={`rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-all duration-300 ${
                    group.isMaster
                      ? 'card-master-shimmer bg-[#0C142A] text-white border border-[#14BE61]/45 shadow-md hover:-translate-y-0.5 hover:shadow-xl hover:border-[#14BE61]/80'
                      : 'bg-white text-[#0C142A] border border-slate-200/80 hover:border-[#14BE61]/60 hover:shadow-md hover:-translate-y-0.5'
                  } ${extraClass}`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <SponsorLogo
                      name={sponsor.name}
                      logoUrl={sponsor.logoUrl}
                      isMaster={group.isMaster}
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-[11px] font-bold uppercase tracking-wider ${
                          group.isMaster ? 'text-[#14BE61]' : 'text-[#0B8040]'
                        }`}
                      >
                        {sponsor.category}
                      </p>
                      <p
                        className={`font-display text-xl sm:text-2xl font-extrabold leading-tight mt-0.5 truncate ${
                          group.isMaster ? 'text-white' : 'text-[#0C142A]'
                        }`}
                      >
                        {sponsor.name}
                      </p>
                    </div>
                  </div>

                  {(sponsor.whatsappUrl || sponsor.instagramUrl || sponsor.websiteUrl) && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {sponsor.whatsappUrl && (
                        <a
                          href={sponsor.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={ariaHidden ? -1 : undefined}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-colors ${
                            group.isMaster
                              ? 'bg-[#14BE61] hover:bg-[#19d16c] text-[#0C142A]'
                              : 'bg-[#0B8040] hover:bg-[#096b35] text-white'
                          }`}
                        >
                          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                          WhatsApp
                        </a>
                      )}
                      {sponsor.instagramUrl && (
                        <a
                          href={sponsor.instagramUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={ariaHidden ? -1 : undefined}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            group.isMaster
                              ? 'bg-[#182945] hover:bg-[#24395c] text-white border border-white/10'
                              : 'bg-[#EFF3F7] hover:bg-slate-200 text-[#0C142A]'
                          }`}
                        >
                          <Instagram className="w-3.5 h-3.5 shrink-0" />
                          Instagram
                        </a>
                      )}
                      {sponsor.websiteUrl && (
                        <a
                          href={sponsor.websiteUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={ariaHidden ? -1 : undefined}
                          className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            group.isMaster
                              ? 'bg-white/10 hover:bg-white/20 text-white'
                              : 'bg-white border border-slate-200 hover:bg-slate-50 text-[#182945]'
                          }`}
                        >
                          <Globe className="w-3.5 h-3.5 shrink-0" />
                          Site
                          <ExternalLink className="w-3 h-3 opacity-75" />
                        </a>
                      )}
                    </div>
                  )}
                </div>
              );

              return (
                <div key={group.category} className="space-y-3">
                  <div className="flex items-center gap-2">
                    {group.isMaster && (
                      <Award className="w-4 h-4 text-[#0B8040] shrink-0" aria-hidden="true" />
                    )}
                    <h4
                      className={`font-display text-lg font-bold tracking-tight ${
                        group.isMaster ? 'text-[#0B8040]' : 'text-[#182945]'
                      }`}
                    >
                      {group.category}
                    </h4>
                    <span className="h-px flex-1 bg-slate-200" aria-hidden="true" />
                  </div>

                  {shouldMarquee ? (
                    <div
                      className="sponsor-marquee-viewport py-1"
                      onTouchStart={() => setPausedGroup(group.category)}
                      onTouchEnd={() => setPausedGroup(null)}
                      onTouchCancel={() => setPausedGroup(null)}
                    >
                      <div
                        className={`sponsor-marquee-track ${
                          pausedGroup === group.category ? 'is-paused' : ''
                        }`}
                      >
                        {marqueeHalf.map(({key, sponsor}) =>
                          renderSponsorCard(
                            sponsor,
                            `a-${key}`,
                            'w-[268px] sm:w-[300px] shrink-0 mr-3.5'
                          )
                        )}
                        {marqueeHalf.map(({key, sponsor}) =>
                          renderSponsorCard(
                            sponsor,
                            `b-${key}`,
                            'w-[268px] sm:w-[300px] shrink-0 mr-3.5',
                            true
                          )
                        )}
                      </div>
                    </div>
                  ) : (
                    <div
                      className={
                        group.isMaster
                          ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
                          : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5'
                      }
                    >
                      {group.items.map((sponsor) => renderSponsorCard(sponsor, sponsor.id))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 2. Parcerias e Transmissões Ao Vivo */}
      {contactCallouts.length > 0 && (
        <section className="space-y-4">
          <h3 className="font-display text-2xl font-bold text-[#0C142A] tracking-tight leading-tight">
            Parcerias &amp; Transmissões Ao Vivo
          </h3>

          <div
            className={`grid grid-cols-1 gap-4 ${
              contactCallouts.length > 1 ? 'md:grid-cols-2' : ''
            }`}
          >
            {contactCallouts.map((callout) => {
              const isBroadcast = callout.type
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '')
                .includes('transmiss');

              return (
                <div
                  key={callout.id}
                  className={`rounded-2xl overflow-hidden p-5 sm:p-6 flex flex-col justify-between gap-5 transition-all duration-300 hover:-translate-y-0.5 ${
                    isBroadcast
                      ? 'banner-glow-pulse-dark bg-gradient-to-br from-[#0C142A] via-[#13223e] to-[#0C142A] text-white border border-[#14BE61]/40'
                      : 'banner-glow-pulse-light bg-white text-[#0C142A] border border-[#14BE61]/30'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div
                      className={`inline-flex items-center gap-1.5 text-xs font-bold ${
                        isBroadcast ? 'text-[#14BE61]' : 'text-[#0B8040]'
                      }`}
                    >
                      {isBroadcast ? (
                        <Radio className="w-4 h-4 shrink-0" />
                      ) : (
                        <Handshake className="w-4 h-4 shrink-0" />
                      )}
                      <span>{callout.type}</span>
                    </div>

                    <h4 className="font-display text-2xl font-extrabold leading-tight tracking-tight">
                      {callout.title}
                    </h4>

                    {callout.description && (
                      <p
                        className={`text-sm leading-relaxed ${
                          isBroadcast ? 'text-[#E9ECEF]/85' : 'text-[#505E70]'
                        }`}
                      >
                        {callout.description}
                      </p>
                    )}

                    {(callout.responsibleName || callout.whatsappLabel) && (
                      <p
                        className={`text-xs pt-1 ${
                          isBroadcast ? 'text-[#A0ACB5]' : 'text-slate-500'
                        }`}
                      >
                        {[callout.responsibleName, callout.whatsappLabel]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {callout.whatsappUrl && (
                      <a
                        href={callout.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`btn-whatsapp-pulse min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors ${
                          isBroadcast
                            ? 'bg-[#14BE61] hover:bg-[#19d16c] text-[#0C142A]'
                            : 'bg-[#0B8040] hover:bg-[#096b35] text-white'
                        }`}
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        {callout.buttonText}
                      </a>
                    )}
                    {callout.instagramUrl && (
                      <a
                        href={callout.instagramUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                          isBroadcast
                            ? 'bg-[#182945] hover:bg-[#24395c] text-white border border-white/10'
                            : 'bg-[#EFF3F7] hover:bg-slate-200 text-[#0C142A]'
                        }`}
                      >
                        <Instagram className="w-4 h-4 shrink-0" />
                        Instagram
                        <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Bottom attribution */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-4 text-xs text-slate-500 border-t border-slate-200/70">
        <span>Central Ibiapaba Esportes TV · Futebol amador e regional</span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          {dataSource === 'sheets' ? (
            <span className="inline-flex items-center gap-2 text-[#182945] font-medium">
              <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#14BE61] opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#14BE61]" />
              </span>
              <span>
                Portal Oficial • Atualizado em tempo real
                {formatPortalTimestamp(lastUpdated)
                  ? ` • ${formatPortalTimestamp(lastUpdated)}`
                  : ''}
              </span>
            </span>
          ) : dataSource === 'error' ? (
            <span>Atualização temporariamente indisponível</span>
          ) : (
            <span>Portal Oficial • Aguardando dados</span>
          )}
          {onOpenAdmin && (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#505E70] hover:text-[#0C142A] transition-colors cursor-pointer"
            >
              <Lock className="w-3 h-3" />
              Acesso Admin
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
