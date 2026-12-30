interface LogoProps {
  className?: string;
  goldClassName?: string;
  taglineClassName?: string;
  showTagline?: boolean;
  compact?: boolean;
}

/**
 * Digital architectural logo mark for Lenora Company with animated rising-building towers.
 */
export function Logo({
  className = '',
  goldClassName = 'text-gold-400',
  taglineClassName = 'text-gold-300',
  showTagline = true,
  compact = false,
}: LogoProps) {
  return (
    <span className={`group inline-flex items-center gap-2 sm:gap-2.5 select-none min-w-0 ${className}`}>
      {/* Animated rising buildings emblem */}
      <span
        aria-hidden="true"
        className="relative flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-end justify-center overflow-hidden rounded-xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-950 p-1.5 ring-1 ring-gold-400/45 shadow-md shadow-navy-950/20"
      >
        {/* Subtle blueprint grid glow */}
        <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_70%_20%,rgba(212,168,47,0.28),transparent_65%)]" />
        <svg viewBox="0 0 32 28" className="relative h-full w-full" fill="none">
          {/* Left tower */}
          <rect
            x="2"
            y="12"
            width="7"
            height="14"
            rx="1"
            className="fill-white/85 animate-building-rise transition-transform duration-300 group-hover:scale-y-105"
            style={{ animationDelay: '0ms', transformOrigin: 'bottom' }}
          />
          <rect x="4" y="15" width="1.5" height="1.5" rx="0.3" className="fill-navy-950/70" />
          <rect x="4" y="18.5" width="1.5" height="1.5" rx="0.3" className="fill-navy-950/70" />
          <rect x="6.5" y="15" width="1.5" height="1.5" rx="0.3" className="fill-navy-950/70" />
          <rect x="6.5" y="18.5" width="1.5" height="1.5" rx="0.3" className="fill-navy-950/70" />

          {/* Center signature high-rise (gold accent) */}
          <rect
            x="11"
            y="3"
            width="10"
            height="23"
            rx="1.2"
            className="fill-gold-400 animate-building-rise transition-transform duration-300 group-hover:scale-y-[1.03]"
            style={{ animationDelay: '120ms', transformOrigin: 'bottom' }}
          />
          <rect x="13" y="6.5" width="2" height="2" rx="0.4" className="fill-navy-950/80" />
          <rect x="17" y="6.5" width="2" height="2" rx="0.4" className="fill-navy-950/80" />
          <rect x="13" y="10.5" width="2" height="2" rx="0.4" className="fill-navy-950/80" />
          <rect x="17" y="10.5" width="2" height="2" rx="0.4" className="fill-navy-950/80" />
          <rect x="13" y="14.5" width="2" height="2" rx="0.4" className="fill-navy-950/80" />
          <rect x="17" y="14.5" width="2" height="2" rx="0.4" className="fill-navy-950/80" />
          <rect x="14.5" y="20" width="3" height="6" rx="0.5" className="fill-navy-950/90" />

          {/* Right tower */}
          <rect
            x="23"
            y="9"
            width="7"
            height="17"
            rx="1"
            className="fill-white/95 animate-building-rise transition-transform duration-300 group-hover:scale-y-105"
            style={{ animationDelay: '220ms', transformOrigin: 'bottom' }}
          />
          <rect x="25" y="12" width="1.5" height="1.5" rx="0.3" className="fill-navy-950/70" />
          <rect x="25" y="15.5" width="1.5" height="1.5" rx="0.3" className="fill-navy-950/70" />
          <rect x="25" y="19" width="1.5" height="1.5" rx="0.3" className="fill-navy-950/70" />

          {/* Road / foundation base line */}
          <rect x="1" y="25.5" width="30" height="2" rx="1" className="fill-gold-300" />
        </svg>
      </span>

      {/* Wordmark + tagline */}
      <span className="flex flex-col leading-none min-w-0">
        <span
          className={`font-display font-bold tracking-tight whitespace-nowrap ${
            compact ? 'text-lg sm:text-xl' : 'text-[15px] sm:text-[20px]'
          }`}
        >
          Len<span className={goldClassName}>o</span>ra
          {!compact && <span className="font-semibold opacity-95"> Company</span>}
        </span>
        {showTagline && (
          <span
            className={`mt-1 text-[9.5px] sm:text-[10.5px] font-bold uppercase tracking-[0.05em] sm:tracking-[0.09em] leading-tight whitespace-nowrap ${taglineClassName}`}
          >
            Building &amp; Road Contractor
          </span>
        )}
      </span>
    </span>
  );
}
