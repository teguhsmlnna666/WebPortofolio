/*
 * Logo situs: tanda "T" (public/logo.svg) + tulisan "teguhsmlnna".
 * Batang tengah memakai currentColor supaya terlihat di tema terang
 * (gelap) maupun tema gelap (putih); dua aksen tetap ungu & cyan.
 */
export function LogoMark({ className = "h-7 w-7" }) {
  return (
    <svg viewBox="8 11 48 42" fill="none" aria-hidden="true" className={className}>
      <rect x="10" y="13" width="13" height="9" rx="4.5" fill="#8900ff" />
      <rect x="27" y="13" width="10" height="38" rx="5" fill="currentColor" />
      <rect x="41" y="13" width="13" height="9" rx="4.5" fill="#00c2ff" />
    </svg>
  );
}

export default function BrandLogo({ className = "", markClassName = "h-7 w-7", textClassName = "text-lg" }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark className={markClassName} />
      <span className={`font-bold tracking-tight ${textClassName}`}>teguhsmlnna</span>
    </span>
  );
}
