import { useState } from 'react';
import { useMascots } from '../context/MascotContext';
import type { GenderAvatar } from '../types/pesuling';

export type CharacterReaction = 'idle' | 'typing_user' | 'typing_pass' | 'error' | 'success';

interface AnimatedCharacterProps {
  gender: GenderAvatar;
  reaction?: CharacterReaction;
  name?: string;
  size?: 'sm' | 'md' | 'lg';
  showWave?: boolean;
  className?: string;
}

export function AnimatedCharacter({
  gender,
  reaction = 'idle',
  name,
  size = 'lg',
  showWave = true,
  className = '',
}: AnimatedCharacterProps) {
  const [imgError, setImgError] = useState(false);
  const { getMascot } = useMascots();
  const imageSrc = getMascot(gender);
  const label = name || (gender === 'male' ? 'Raka' : 'Dinda');

  const boxSize =
    size === 'sm'
      ? 'w-24 h-24'
      : size === 'md'
        ? 'w-36 h-36'
        : 'w-52 h-52 sm:w-60 sm:h-60';

  const statusText =
    reaction === 'typing_pass'
      ? 'Menjaga privasi password kamu'
      : reaction === 'typing_user'
        ? 'Halo! Senang bertemu lagi'
        : reaction === 'error'
          ? 'Yuk cek lagi data loginnya'
          : reaction === 'success'
            ? 'Berhasil! Selamat datang'
            : gender === 'male'
              ? 'Halo, aku siap menemani!'
              : 'Hai, selamat datang kembali!';

  return (
    <div className={`relative flex flex-col items-center select-none ${className}`}>
      <div
        className={`relative ${boxSize} rounded-full p-2.5 animate-char-enter transition-transform duration-200 hover:scale-105`}
        style={{
          background:
            gender === 'male'
              ? 'linear-gradient(145deg, #38BDF8 0%, #60A5FA 45%, #34D399 100%)'
              : 'linear-gradient(145deg, #FB7185 0%, #F472B6 48%, #FBBF24 100%)',
          boxShadow:
            gender === 'male'
              ? '0 10px 0 #0284C7, 0 20px 30px -10px rgba(14,165,233,0.48), inset 0 3px 4px rgba(255,255,255,0.65)'
              : '0 10px 0 #E11D48, 0 20px 30px -10px rgba(244,63,94,0.48), inset 0 3px 4px rgba(255,255,255,0.65)',
        }}
      >
        <div
          className={`relative w-full h-full rounded-full overflow-hidden border-4 border-white shadow-[0_12px_24px_-8px_rgba(15,23,42,0.3)] transition-transform duration-300 ${
            reaction === 'typing_user'
              ? 'scale-[1.03] -rotate-2'
              : reaction === 'typing_pass'
                ? 'scale-[0.97] translate-y-1'
                : reaction === 'error'
                  ? 'rotate-3'
                  : reaction === 'success'
                    ? 'scale-[1.08]'
                    : 'animate-char-float'
          }`}
        >
          {!imgError ? (
            <img
              src={imageSrc}
              alt={`Karakter 3D ${gender === 'male' ? 'Laki-laki' : 'Perempuan'} ${label}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover object-top"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-[#E0F2FE] text-[#0F766E] font-display text-3xl font-bold">
              {label.slice(0, 1)}
            </div>
          )}

          {/* Subtle animated eyelid blink overlay matching soft lighting */}
          <div
            className="pointer-events-none absolute inset-x-0 top-[40%] h-[8%] flex justify-center gap-[14%] opacity-0 animate-blink"
            aria-hidden="true"
          >
            <span className="w-[14%] h-full rounded-full bg-[#F5D2BE]/85 blur-[1px]" />
            <span className="w-[14%] h-full rounded-full bg-[#F5D2BE]/85 blur-[1px]" />
          </div>

          {/* Gentle privacy visor when typing password */}
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-x-0 top-[34%] h-[22%] flex items-center justify-center transition-all duration-300 ${
              reaction === 'typing_pass' ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'
            }`}
          >
            <div className="px-4 py-1.5 rounded-full bg-[#0F766E]/85 backdrop-blur-sm text-white text-xs font-medium shadow-sm flex items-center gap-1.5">
              <span>Mode Privasi</span>
            </div>
          </div>
        </div>

        {/* Animated friendly waving hand SVG badge */}
        {showWave && (
          <div
            aria-hidden="true"
            className={`absolute -bottom-1 -right-1 w-11 h-11 rounded-full bg-white border border-[#E4EAF2] shadow-md flex items-center justify-center transition-opacity duration-200 ${
              reaction === 'typing_pass' ? 'opacity-40' : 'opacity-100'
            }`}
          >
            <svg
              viewBox="0 0 32 32"
              className="w-6 h-6 animate-hand-wave"
              fill="none"
            >
              <path
                d="M11 19V9.5a2 2 0 1 1 4 0V15m0 0V7.5a2 2 0 1 1 4 0V15m0 0V9.5a2 2 0 1 1 4 0V17c0 5-3.4 9-8.5 9C10 26 7 22.8 7 18.5V14a2 2 0 1 1 4 0"
                stroke={gender === 'male' ? '#0284C7' : '#0D9488'}
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill={gender === 'male' ? '#E0F2FE' : '#CCFBF1'}
              />
            </svg>
          </div>
        )}
      </div>

      {size !== 'sm' && (
        <div className="mt-4 text-center max-w-[240px]">
          <p className="text-xs text-[#526174] leading-relaxed">{statusText}</p>
        </div>
      )}
    </div>
  );
}
