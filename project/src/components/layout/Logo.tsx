interface LogoProps {
  className?: string;
  goldClassName?: string;
}

export function Logo({ className = '', goldClassName = 'text-gold-400' }: LogoProps) {
  return (
    <span className={`font-display text-2xl font-bold tracking-tight ${className}`}>
      Len<span className={goldClassName}>o</span>ra
    </span>
  );
}
