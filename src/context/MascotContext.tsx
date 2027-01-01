import { createContext, useContext, type ReactNode } from 'react';
import { ASSETS, safeMediaUrl } from '../constants/assets';
import type { GenderAvatar } from '../types/pesuling';

export interface MascotContextValue {
  femaleUrl: string;
  maleUrl: string;
  femaleName: string;
  maleName: string;
  iconUrl?: string;
  homeAnimationUrl?: string;
  homeAnimationType?: 'image' | 'video';
  homeAnimationLabel?: string;
  hasCustomFemale: boolean;
  hasCustomMale: boolean;
  hasCustomIcon: boolean;
  hasCustomHomeAnim: boolean;
  getMascot: (gender?: GenderAvatar) => string;
  getMascotName: (gender?: GenderAvatar) => string;
}

const DEFAULT_VALUE: MascotContextValue = {
  femaleUrl: ASSETS.charFemale,
  maleUrl: ASSETS.charMale,
  femaleName: 'Dinda',
  maleName: 'Raka',
  iconUrl: undefined,
  homeAnimationUrl: undefined,
  homeAnimationType: undefined,
  homeAnimationLabel: undefined,
  hasCustomFemale: false,
  hasCustomMale: false,
  hasCustomIcon: false,
  hasCustomHomeAnim: false,
  getMascot: (gender = 'female') => (gender === 'male' ? ASSETS.charMale : ASSETS.charFemale),
  getMascotName: (gender = 'female') => (gender === 'male' ? 'Raka' : 'Dinda'),
};

const MascotContext = createContext<MascotContextValue>(DEFAULT_VALUE);

interface MascotProviderProps {
  mascotFemaleUrl?: string;
  mascotMaleUrl?: string;
  mascotFemaleName?: string;
  mascotMaleName?: string;
  siteIconUrl?: string;
  homeAnimationUrl?: string;
  homeAnimationType?: 'image' | 'video';
  homeAnimationLabel?: string;
  children: ReactNode;
}

export function MascotProvider({
  mascotFemaleUrl,
  mascotMaleUrl,
  mascotFemaleName,
  mascotMaleName,
  siteIconUrl,
  homeAnimationUrl,
  homeAnimationType,
  homeAnimationLabel,
  children,
}: MascotProviderProps) {
  const safeFemale = safeMediaUrl(mascotFemaleUrl);
  const safeMale = safeMediaUrl(mascotMaleUrl);
  const safeIcon = safeMediaUrl(siteIconUrl);
  const safeHomeAnim = safeMediaUrl(homeAnimationUrl);

  const femaleUrl = safeFemale || ASSETS.charFemale;
  const maleUrl = safeMale || ASSETS.charMale;
  const femaleName = mascotFemaleName?.trim() || 'Dinda';
  const maleName = mascotMaleName?.trim() || 'Raka';

  const value: MascotContextValue = {
    femaleUrl,
    maleUrl,
    femaleName,
    maleName,
    iconUrl: safeIcon,
    homeAnimationUrl: safeHomeAnim,
    homeAnimationType: safeHomeAnim ? (homeAnimationType || 'image') : undefined,
    homeAnimationLabel: homeAnimationLabel?.trim() || undefined,
    hasCustomFemale: Boolean(safeFemale),
    hasCustomMale: Boolean(safeMale),
    hasCustomIcon: Boolean(safeIcon),
    hasCustomHomeAnim: Boolean(safeHomeAnim),
    getMascot: (gender = 'female') => (gender === 'male' ? maleUrl : femaleUrl),
    getMascotName: (gender = 'female') => (gender === 'male' ? maleName : femaleName),
  };

  return <MascotContext.Provider value={value}>{children}</MascotContext.Provider>;
}

export function useMascots(): MascotContextValue {
  return useContext(MascotContext);
}
