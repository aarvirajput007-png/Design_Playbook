import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Platform } from '../types';

export const PLATFORMS: { id: Platform; label: string }[] = [
  { id: 'web', label: 'Web' },
  { id: 'ios', label: 'iOS' },
  { id: 'android', label: 'Android' },
];

export const PLATFORM_FONT: Record<Platform, string> = {
  web: "'Inter', ui-sans-serif, system-ui, sans-serif",
  ios: "-apple-system, 'SF Pro Text', 'SF Pro Display', system-ui, sans-serif",
  android: "'Roboto', 'Google Sans', system-ui, sans-serif",
};

const Ctx = createContext<{ platform: Platform; setPlatform: (p: Platform) => void } | null>(null);

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [platform, setPlatform] = useState<Platform>(
    () => (localStorage.getItem('platform') as Platform | null) ?? 'web',
  );
  useEffect(() => {
    localStorage.setItem('platform', platform);
  }, [platform]);
  return <Ctx.Provider value={{ platform, setPlatform }}>{children}</Ctx.Provider>;
}

export function usePlatform() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('usePlatform must be used inside PlatformProvider');
  return ctx;
}
