import { cn } from '@/lib/utils';

const SKIN_FILTERS: Record<string, string> = {
  lime: 'none',
  ember: 'hue-rotate(292deg) saturate(1.35)',
  glacier: 'hue-rotate(128deg) saturate(0.85) brightness(1.08)',
  void: 'hue-rotate(196deg) saturate(1.25)',
  solar: 'hue-rotate(38deg) saturate(1.45) brightness(1.05)',
};

const AURA_COLORS: Record<string, string> = {
  spark: '#3D8BFF',
  emerald: '#B44CFF',
  plasma: '#C084FC',
  aurora: '#22D3EE',
};

export function Avatar({
  config,
  size = 48,
  className,
  ring = true,
  glow = false,
}: {
  config?: { skin?: string; aura?: string } | null;
  size?: number;
  className?: string;
  ring?: boolean;
  glow?: boolean;
}) {
  const skin = config?.skin || 'lime';
  const aura = config?.aura || 'spark';
  const auraColor = AURA_COLORS[aura] || '#3D8BFF';
  return (
    <span
      className={cn('relative inline-flex shrink-0 items-center justify-center rounded-2xl', className)}
      style={{
        width: size,
        height: size,
        boxShadow: glow ? `0 0 26px ${auraColor}55, 0 0 0 1px ${auraColor}44` : undefined,
      }}
    >
      {ring && (
        <span
          className="absolute inset-0 rounded-2xl"
          style={{ background: `conic-gradient(from 140deg, ${auraColor}, rgba(255,255,255,0.08), ${auraColor}88, rgba(255,255,255,0.06), ${auraColor})`, padding: 1.5 }}
        >
          <span className="block h-full w-full rounded-[13px] bg-[#0A0F16]" />
        </span>
      )}
      <span className="relative block overflow-hidden rounded-[12px]" style={{ width: size - 6, height: size - 6 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/brand/dsa-monster-logo-256.webp"
          alt="DSA MONSTER avatar"
          className="h-full w-full scale-[1.08] object-cover"
          style={{ filter: SKIN_FILTERS[skin] || 'none' }}
          draggable={false}
        />
      </span>
    </span>
  );
}
