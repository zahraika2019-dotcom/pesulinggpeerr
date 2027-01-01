import { useState } from 'react';
import { User } from 'lucide-react';
import { safeMediaUrl } from '../constants/assets';
import { useMascots } from '../context/MascotContext';
import type { GenderAvatar } from '../types/pesuling';

interface AvatarProps {
  src?: string;
  gender?: GenderAvatar;
  alt: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AvatarProps['size']>, string> = {
  xs: 'h-7 w-7',
  sm: 'h-9 w-9',
  md: 'h-11 w-11',
  lg: 'h-16 w-16',
  xl: 'h-24 w-24',
};

export function Avatar({ src, gender = 'female', alt, size = 'md', className = '' }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const { getMascot } = useMascots();
  const resolved = safeMediaUrl(src) || getMascot(gender);

  if (failed) {
    return (
      <div
        className={`${SIZE_CLASSES[size]} rounded-full bg-[#E6F4F3] text-[#0F766E] flex items-center justify-center shrink-0 border border-[#CFE7E5] ${className}`}
        aria-label={alt}
      >
        <User className="h-1/2 w-1/2" />
      </div>
    );
  }

  return (
    <img
      src={resolved}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${SIZE_CLASSES[size]} rounded-full object-cover object-top shrink-0 border border-[#E4EAF2] bg-[#F0F5F9] ${className}`}
    />
  );
}
