import {useId} from 'react';
import type {Team} from '../types';

interface TeamCrestProps {
  team: Pick<
    Team,
    'name' | 'shortName' | 'abbreviation' | 'primaryColor' | 'secondaryColor' | 'accentColor' | 'crestPattern'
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

export function TeamCrest({team, size = 'md', className = ''}: TeamCrestProps) {
  const px = SIZE_MAP[size];
  const uid = useId().replace(/:/g, '');
  const clipId = `crest-clip-${uid}`;

  const shieldPath =
    'M50 6L88 18V50C88 73.5 71 88.5 50 95C29 88.5 12 73.5 12 50V18L50 6Z';

  return (
    <div
      className={`shrink-0 inline-flex items-center justify-center ${className}`}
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
          {/* Base primary fill */}
          <rect x="0" y="0" width="100" height="100" fill={team.primaryColor} />

          {/* Crest pattern */}
          {team.crestPattern === 'stripes' && (
            <>
              <rect x="24" y="0" width="14" height="100" fill={team.secondaryColor} opacity="0.92" />
              <rect x="62" y="0" width="14" height="100" fill={team.secondaryColor} opacity="0.92" />
            </>
          )}

          {team.crestPattern === 'sash' && (
            <polygon points="0,84 18,98 100,18 82,4" fill={team.secondaryColor} opacity="0.92" />
          )}

          {team.crestPattern === 'halves' && (
            <rect x="50" y="0" width="50" height="100" fill={team.secondaryColor} opacity="0.92" />
          )}

          {team.crestPattern === 'chevron' && (
            <polygon points="0,48 50,24 100,48 100,66 50,42 0,66" fill={team.secondaryColor} opacity="0.92" />
          )}

          {team.crestPattern === 'cross' && (
            <>
              <rect x="41" y="0" width="18" height="100" fill={team.secondaryColor} opacity="0.92" />
              <rect x="0" y="38" width="100" height="16" fill={team.secondaryColor} opacity="0.92" />
            </>
          )}

          {team.crestPattern === 'solid' && (
            <rect x="0" y="0" width="100" height="32" fill={team.secondaryColor} opacity="0.18" />
          )}

          {/* Subtle center ribbon for high-contrast initials */}
          <rect
            x="16"
            y="40"
            width="68"
            height="26"
            rx="4"
            fill="#0A1411"
            opacity="0.72"
          />
          <rect
            x="16"
            y="40"
            width="68"
            height="2"
            fill={team.accentColor}
          />
          <rect
            x="16"
            y="64"
            width="68"
            height="2"
            fill={team.accentColor}
          />
        </g>

        {/* Outer metallic trim */}
        <path
          d={shieldPath}
          fill="none"
          stroke={team.accentColor}
          strokeWidth="5"
          strokeLinejoin="round"
        />

        {/* Top star */}
        <path
          d="M50 18L52.2 22.8L57.5 23.3L53.5 26.8L54.7 32L50 29.2L45.3 32L46.5 26.8L42.5 23.3L47.8 22.8L50 18Z"
          fill={team.accentColor}
          stroke="#0A1411"
          strokeWidth="1.2"
        />

        {/* Abbreviation */}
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
          {team.abbreviation.slice(0, 3)}
        </text>
      </svg>
    </div>
  );
}
