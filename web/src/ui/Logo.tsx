// Logo TerangaCycle AI : un repère de carte (je signale ici) dont la tête porte une boucle de
// recyclage (la matière repart dans le cycle). Version émeraude, jetons --color-logo-* de
// theme.css (fixes, distincts du thème de l'appli) ; source : docs/brand/make_logo.py. Décoratif par défaut ; `title` le
// rend lisible.

export function Logo({ className = 'size-8', title }: { className?: string; title?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      className={className}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <rect width="512" height="512" rx="112" fill="var(--color-logo-bg)" />
      <path d="M256 468 L134.9 302.6 A150 150 0 1 1 377.1 302.6 Z" fill="var(--color-logo-mark)" />
      <circle cx="256" cy="214" r="112" fill="var(--color-logo-disc)" />
      <path d="M195.9 192.1 A64 64 0 0 1 288.1 158.6" fill="none" stroke="var(--color-logo-accent)" strokeWidth="32" strokeLinecap="round" />
      <path d="M340.7 189.1 L306.5 126.8 L269.6 190.5 Z" fill="var(--color-logo-accent)" stroke="var(--color-logo-accent)" strokeWidth="8.0" strokeLinejoin="round" />
      <path d="M316.1 235.9 A64 64 0 0 1 223.9 269.4" fill="none" stroke="var(--color-logo-mark)" strokeWidth="32" strokeLinecap="round" />
      <path d="M171.3 238.9 L205.5 301.2 L242.4 237.5 Z" fill="var(--color-logo-mark)" stroke="var(--color-logo-mark)" strokeWidth="8.0" strokeLinejoin="round" />
    </svg>
  )
}
