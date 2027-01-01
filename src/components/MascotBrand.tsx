import { useState } from 'react';
import { useMascots } from '../context/MascotContext';
import { playBoingSound } from '../lib/soundFx';

interface MascotBrandProps {
  appName?: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  onClick?: () => void;
}

/**
 * Official PESULING 3D glossy brand mark.
 * Displays the Admin-uploaded custom site icon photo if configured,
 * otherwise displays the dual Male & Female mascot portraits (custom or default).
 */
export function MascotBrand({
  appName = 'PESULING',
  subtitle,
  size = 'md',
  className = '',
  onClick,
}: MascotBrandProps) {
  const { femaleUrl, maleUrl, iconUrl, femaleName, maleName } = useMascots();
  const [squish, setSquish] = useState(false);

  const imgSize =
    size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  const singleIconSize =
    size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-12 h-12' : 'w-10 h-10';
  const overlap = size === 'sm' ? '-ml-2.5' : '-ml-3';
  const titleSize =
    size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  function triggerSquish() {
    setSquish(true);
    playBoingSound('female');
    window.setTimeout(() => setSquish(false), 560);
    onClick?.();
  }

  const content = (
    <span className={`inline-flex items-center gap-2.5 min-w-0 ${className}`}>
      {iconUrl ? (
        <span
          className={`inline-flex items-center justify-center shrink-0 p-1 rounded-2xl bg-gradient-to-br from-[#FFFFFF] via-[#E0F2FE] to-[#FFE4E6] sticker-3d border-2 border-white ${
            squish ? 'animate-squish-3d' : ''
          }`}
        >
          <img
            src={iconUrl}
            alt={`Ikon ${appName}`}
            referrerPolicy="no-referrer"
            className={`${singleIconSize} rounded-xl object-cover`}
          />
        </span>
      ) : (
        <span
          className={`inline-flex items-center shrink-0 p-1 rounded-full bg-gradient-to-r from-[#FB7185] via-[#FBBF24] to-[#38BDF8] shadow-[0_4px_0_rgba(124,58,237,0.28),0_10px_18px_-8px_rgba(236,72,153,0.45)] border-2 border-white ${
            squish ? 'animate-squish-3d' : ''
          }`}
        >
          <img
            src={femaleUrl}
            alt={`Maskot Perempuan ${femaleName}`}
            referrerPolicy="no-referrer"
            className={`${imgSize} rounded-full object-cover object-top border-2 border-white shadow-xs`}
          />
          <img
            src={maleUrl}
            alt={`Maskot Laki-laki ${maleName}`}
            referrerPolicy="no-referrer"
            className={`${imgSize} ${overlap} rounded-full object-cover object-top border-2 border-white shadow-xs`}
          />
        </span>
      )}
      {appName && (
        <span className="flex flex-col min-w-0 text-left">
          <span
            className={`font-display ${titleSize} font-extrabold tracking-tight leading-none bg-gradient-to-r from-[#0284C7] via-[#7C3AED] to-[#EC4899] bg-clip-text text-transparent truncate drop-shadow-xs`}
          >
            {appName}
          </span>
          {subtitle && (
            <span className="text-[11px] font-medium text-[#526174] truncate mt-0.5 leading-tight">
              {subtitle}
            </span>
          )}
        </span>
      )}
    </span>
  );

  return (
    <button
      type="button"
      data-sfx="custom"
      onClick={triggerSquish}
      className="inline-flex items-center min-w-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#EC4899] rounded-2xl transition-transform hover:scale-[1.03]"
    >
      {content}
    </button>
  );
}
