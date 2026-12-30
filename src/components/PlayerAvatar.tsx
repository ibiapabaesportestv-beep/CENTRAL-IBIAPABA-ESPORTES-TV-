import {getPlayerInitials} from '../utils/standings';

interface PlayerAvatarProps {
  name: string;
  shirtNumber?: number;
  tone?: string;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = {
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
};

export function PlayerAvatar({
  name,
  shirtNumber,
  tone = '#064E3B',
  size = 'md',
}: PlayerAvatarProps) {
  return (
    <div className="relative shrink-0 inline-flex">
      <div
        className={`${SIZE_CLASSES[size]} rounded-full flex items-center justify-center font-bold text-white tracking-tight ring-2 ring-white shadow-xs`}
        style={{backgroundColor: tone}}
        aria-hidden="true"
      >
        {getPlayerInitials(name)}
      </div>
      {shirtNumber !== undefined && shirtNumber > 0 && (
        <span className="absolute -bottom-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#0C142A] text-[#14BE61] text-[10px] font-mono font-semibold flex items-center justify-center ring-2 ring-white tabular-nums">
          {shirtNumber}
        </span>
      )}
    </div>
  );
}
