type LogoProps = { className?: string };

/** Marca própria do projeto: um projetor/lanterna mágica estilizado. */
export function Logo({ className }: LogoProps) {
  return (
    <span className={`logo ${className ?? ""}`}>
      <svg className="logo__mark" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill="var(--accent)" />
        <path d="M12 9.5v13l10-6.5z" fill="var(--accent-ink)" />
        <path d="M8 7.5a12 12 0 0 0 0 17" fill="none" stroke="var(--accent-ink)" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <span className="logo__word">lanterna</span>
    </span>
  );
}
