/*
 * Potongan UI bersama untuk halaman admin (design-ref/admin/*.dc.html).
 * Semua warna lewat token index.css supaya mode gelap tetap jalan;
 * hijau status dan biru header tabel mengikuti BRIEF.md.
 */

// Tombol & input berbentuk pil
export const btnPrimary =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50";
export const btnOutline =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-border/35 bg-background px-5 text-sm font-semibold text-foreground transition hover:border-sidebar-primary/60 hover:text-sidebar-primary disabled:cursor-not-allowed disabled:opacity-50";
export const btnDanger =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-destructive/30 bg-background px-5 text-sm font-semibold text-destructive transition hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50";
export const iconBtn =
  "inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border border-border/35 bg-background text-foreground transition hover:border-sidebar-primary/60 hover:text-sidebar-primary";
export const iconBtnMuted =
  "inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border border-sidebar-border bg-background text-muted-foreground transition hover:text-sidebar-primary";
export const iconBtnDanger =
  "inline-flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full border border-destructive/30 bg-background text-destructive transition hover:bg-destructive/10";
export const inputPill =
  "h-11 w-full rounded-full border border-border/35 bg-background px-4 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-sidebar-primary focus:ring-2 focus:ring-sidebar-primary/20";
export const inputBox =
  "w-full rounded-2xl border border-border/35 bg-background px-4 py-3 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-sidebar-primary focus:ring-2 focus:ring-sidebar-primary/20";
export const labelText = "mb-2 block text-[13px] font-semibold text-foreground";

// Kartu
export const card = "rounded-[20px] border border-sidebar-border bg-background";
export const cardTint = "rounded-[20px] border border-border/25 bg-card";


export function PageHeader({ eyebrow, title, subtitle, actions }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1.5">
        {eyebrow && <span className="text-xs font-bold tracking-[0.14em] text-sidebar-primary">{eyebrow}</span>}
        <h1 className="text-[32px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[40px]">{title}</h1>
        {subtitle && <p className="text-[15px] text-muted-foreground">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </header>
  );
}

export function StatusBadge({ status }) {
  const published = status === "published";
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
        published
          ? "bg-[#e6f4ea] text-[#137333] dark:bg-[#81c995]/15 dark:text-[#81c995]"
          : "bg-black/[0.05] text-muted-foreground dark:bg-white/10"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${published ? "bg-[#1e8e3e] dark:bg-[#81c995]" : "bg-muted-foreground"}`} />
      {published ? "Published" : "Draft"}
    </span>
  );
}

export function CategoryChip({ children, tone = "neutral" }) {
  const tones = {
    neutral: "bg-black/[0.05] text-foreground dark:bg-white/10",
    blue: "bg-sidebar-accent text-sidebar-accent-foreground",
    outline: "border border-border/30 text-border dark:text-muted-foreground",
    surface: "border border-border/25 bg-background text-foreground",
  };
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${tones[tone]}`}>
      {children}
    </span>
  );
}


// Tab/filter pil dengan jumlah
export function FilterTabs({ items, value, onChange, label }) {
  return (
    <div role="tablist" aria-label={label} className={`inline-flex w-fit max-w-full flex-wrap gap-1.5 self-start rounded-full p-1 ${card}`}>
      {items.map((item) => {
        const on = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(item.value)}
            className={`flex h-9 items-center gap-2 rounded-full px-3.5 text-[13px] transition ${
              on
                ? "bg-foreground font-semibold text-background"
                : `font-medium hover:bg-sidebar-accent ${item.count === 0 ? "text-muted-foreground/70" : "text-sidebar-foreground"}`
            }`}
          >
            {item.label}
            {item.count !== undefined && <span className="text-xs opacity-70">{item.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function Spinner({ label = "Memuat…" }) {
  return (
    <div className="flex min-h-[40vh] items-center justify-center" role="status">
      <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
        <span className="h-8 w-8 animate-spin rounded-full border-2 border-sidebar-border border-t-sidebar-primary" />
        {label}
      </div>
    </div>
  );
}

export function ErrorNote({ children }) {
  return (
    <div role="alert" className="rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">
      {children}
    </div>
  );
}

