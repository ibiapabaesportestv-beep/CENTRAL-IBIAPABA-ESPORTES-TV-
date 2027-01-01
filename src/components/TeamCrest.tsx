import {useEffect, useId, useState} from 'react';
import type {Team} from '../types';

interface TeamCrestProps {
  team: Pick<
    Team,
    | 'name'
    | 'shortName'
    | 'abbreviation'
    | 'crestUrl'
    | 'primaryColor'
    | 'secondaryColor'
    | 'accentColor'
    | 'crestPattern'
  >;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP = {
  sm: 28,
  md: 40,
  lg: 54,
  xl: 76,
};

function getSafeInitials(team: TeamCrestProps['team']): string {
  const raw = (team.abbreviation || team.shortName || team.name || 'TM').trim();
  if (raw.length <= 3 && !raw.includes(' ')) return raw.toUpperCase();
  const words = raw.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return words
      .slice(0, 3)
      .map((w) => w[0])
      .join('')
      .toUpperCase();
  }
  return raw.slice(0, 3).toUpperCase();
}

export function TeamCrest({team, size = 'md', className = ''}: TeamCrestProps) {
  const px = SIZE_MAP[size];
  const uid = useId().replace(/:/g, '');
  const clipId = `crest-clip-${uid}`;
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [team.crestUrl]);

  const validUrl = team.crestUrl?.trim();
  if (validUrl && !imgFailed) {
    return (
      <div
        className={`shrink-0 inline-flex items-center justify-center rounded-lg overflow-hidden transition-all duration-300 ease-out hover:scale-105 active:scale-105 group-hover:scale-105 hover:drop-shadow-md ${className}`}
        style={{width: px, height: px}}
        aria-label={`Escudo do ${team.shortName}`}
      >
        <img
          src={validUrl}
          alt={`Escudo do ${team.shortName}`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain"
        />
      </div>
    );
  }

  const initials = getSafeInitials(team);
  const shieldPath =
    'M50 6L88 18V50C88 73.5 71 88.5 50 95C29 88.5 12 73.5 12 50V18L50 6Z';

  return (
    <div
      className={`shrink-0 inline-flex items-center justify-center transition-all duration-300 ease-out hover:scale-105 active:scale-105 group-hover:scale-105 hover:drop-shadow-md ${className}`}
      style={{width: px, height: px}}
      aria-label={`Escudo do ${team.shortName}`}
      role="img"
    >
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_1px_2px_rgba(0,0,0,0.16)]">
        <defs>
          <clipPath id={clipId}>
            <path d={shieldPath} />
          </clipPath>
        </defs>

        <g clipPath={`url(#${clipId})`}>
          <rect x="0" y="0" width="100" height="100" fill={team.primaryColor || '#0C142A'} />

          {team.crestPattern === 'stripes' && (
            <>
              <rect x="24" y="0" width="14" height="100" fill={team.secondaryColor || '#FFFFFF'} opacity="0.9" />
              <rect x="62" y="0" width="14" height="100" fill={team.secondaryColor || '#FFFFFF'} opacity="0.9" />
            </>
          )}

          {team.crestPattern === 'sash' && (
            <polygon points="0,84 18,98 100,18 82,4" fill={team.secondaryColor || '#FFFFFF'} opacity="0.9" />
          )}

          {team.crestPattern === 'halves' && (
            <rect x="50" y="0" width="50" height="100" fill={team.secondaryColor || '#FFFFFF'} opacity="0.9" />
          )}

          {team.crestPattern === 'chevron' && (
            <polygon points="0,48 50,24 100,48 100,66 50,42 0,66" fill={team.secondaryColor || '#FFFFFF'} opacity="0.9" />
          )}

          {team.crestPattern === 'cross' && (
            <>
              <rect x="41" y="0" width="18" height="100" fill={team.secondaryColor || '#FFFFFF'} opacity="0.9" />
              <rect x="0" y="38" width="100" height="16" fill={team.secondaryColor || '#FFFFFF'} opacity="0.9" />
            </>
          )}

          {team.crestPattern === 'solid' && (
            <rect x="0" y="0" width="100" height="32" fill={team.secondaryColor || '#FFFFFF'} opacity="0.16" />
          )}

          <rect x="16" y="40" width="68" height="26" rx="4" fill="#0C142A" opacity="0.82" />
          <rect x="16" y="40" width="68" height="2" fill={team.accentColor || '#14BE61'} />
          <rect x="16" y="64" width="68" height="2" fill={team.accentColor || '#14BE61'} />
        </g>

        <path
          d={shieldPath}
          fill="none"
          stroke={team.accentColor || '#14BE61'}
          strokeWidth="5"
          strokeLinejoin="round"
        />

        <path
          d="M50 18L52.2 22.8L57.5 23.3L53.5 26.8L54.7 32L50 29.2L45.3 32L46.5 26.8L42.5 23.3L47.8 22.8L50 18Z"
          fill={team.accentColor || '#14BE61'}
          stroke="#0C142A"
          strokeWidth="1.2"
        />

        <text
          x="50"
          y="58.5"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="20"
          fontWeight="800"
          fontFamily="'Barlow Condensed', system-ui, sans-serif"
          letterSpacing="0.8"
        >
          {initials}
        </text>
      </svg>
    </div>
  );
}
