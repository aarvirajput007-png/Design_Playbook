import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Platform } from '../types';

export const PLATFORMS: { id: Platform; label: string }[] = [
  { id: 'web', label: 'Web' },
  { id: 'ios', label: 'iOS' },
  { id: 'android', label: 'Android' },
];

/** What the user browses by: a single platform, or everything at once. */
export type PlatformChoice = Platform | 'all';

/** A concrete platform for features that need one (code language, layout defaults). */
export const concrete = (p: PlatformChoice): Platform => (p === 'all' ? 'web' : p);

export const PLATFORM_FONT: Record<Platform, string> = {
  web: "'Inter', ui-sans-serif, system-ui, sans-serif",
  ios: "-apple-system, 'SF Pro Text', 'SF Pro Display', system-ui, sans-serif",
  android: "'Roboto', 'Google Sans', system-ui, sans-serif",
};

const Ctx = createContext<{ platform: PlatformChoice; setPlatform: (p: PlatformChoice) => void } | null>(null);

export function PlatformProvider({ children }: { children: ReactNode }) {
  const [platform, setPlatform] = useState<PlatformChoice>(() => {
    const saved = localStorage.getItem('platform');
    return saved === 'all' || saved === 'web' || saved === 'ios' || saved === 'android' ? saved : 'all';
  });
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

/** The toolbar's platform filter: All by default, narrow when you need one platform. */
export function PlatformSelect({ allowAll = true }: { allowAll?: boolean }) {
  const { platform, setPlatform } = usePlatform();
  return (
    <select
      className="field h-9 w-auto text-[13px]"
      aria-label="Platform"
      value={allowAll ? platform : concrete(platform)}
      onChange={(e) => setPlatform(e.target.value as PlatformChoice)}
    >
      {allowAll && <option value="all">All platforms</option>}
      {PLATFORMS.map((p) => (
        <option key={p.id} value={p.id}>
          {p.label}
        </option>
      ))}
    </select>
  );
}
