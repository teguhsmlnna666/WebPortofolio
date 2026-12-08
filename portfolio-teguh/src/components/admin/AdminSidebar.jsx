import { Link } from "react-router-dom";
import { ExternalLink, FileText, Folder, Image, LayoutGrid, LogOut, Moon, Sun, X } from "lucide-react";

/*
 * Sidebar admin (referensi: design-ref/admin/Sidebar.dc.html).
 * Warna memakai token situs (index.css) supaya mode gelap ikut berjalan.
 */
const SITE_URL = "https://teguhsmln.ifportofolio.com";

const MENU = [
  { key: "dashboard", label: "Dashboard", to: "/admin", icon: LayoutGrid },
  { key: "reports", label: "Reports", to: "/admin/reports", icon: FileText },
  { key: "projects", label: "Projects", to: "/admin/projects", icon: Folder },
  { key: "gallery", label: "Gallery", icon: Image, soon: true },
];

const roundButton =
  "flex shrink-0 items-center justify-center rounded-full border border-border/35 bg-background text-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground";

export default function AdminSidebar({ active, counts = {}, isDark, onToggleTheme, onLogout, onClose, className = "", ...rest }) {
  return (
    <aside
      {...rest}
      className={`flex w-[264px] flex-col gap-7 border-r border-sidebar-border bg-background px-4 py-6 text-foreground ${className}`}
    >
      <div className="flex items-center justify-between gap-3 px-2">
        <Link to="/admin" onClick={onClose} className="text-[22px] font-extrabold tracking-[-0.04em]">
          teguh<span className="text-sidebar-primary">.</span>
        </Link>
        <div className="flex items-center gap-2">
          <span className="rounded-full border border-border/35 px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] text-border dark:text-muted-foreground">
            ADMIN
          </span>
          {onClose && (
            <button type="button" aria-label="Tutup menu" onClick={onClose} className={`${roundButton} h-9 w-9 lg:hidden`}>
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <nav aria-label="Menu admin" className="flex flex-col gap-1">
        <span className="px-3 pb-1.5 text-[11px] font-bold tracking-[0.12em] text-muted-foreground">KELOLA</span>
        {MENU.map((item) => {
          const Icon = item.icon;
          const on = item.key === active;
          const badge = item.soon ? "Soon" : counts[item.key];
          const base = "flex items-center gap-3 rounded-[14px] px-3 py-[11px] text-[15px] transition-colors";
          const badgeEl =
            badge !== undefined && badge !== null ? (
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold leading-[1.4] ${
                  on ? "bg-background/15 text-background" : "bg-black/[0.05] text-muted-foreground dark:bg-white/10"
                }`}
              >
                {badge}
              </span>
            ) : null;

          if (item.soon) {
            return (
              <span key={item.key} aria-disabled="true" className={`${base} cursor-not-allowed font-medium text-muted-foreground/80`}>
                <Icon size={20} strokeWidth={1.8} className="shrink-0" />
                <span className="flex-1">{item.label}</span>
                {badgeEl}
              </span>
            );
          }

          return (
            <Link
              key={item.key}
              to={item.to}
              onClick={onClose}
              aria-current={on ? "page" : undefined}
              className={`${base} ${
                on
                  ? "bg-foreground font-bold text-background"
                  : "font-medium text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
            >
              <Icon
                size={20}
                strokeWidth={1.8}
                className={`shrink-0 ${on ? "text-secondary dark:text-sidebar-primary-foreground" : ""}`}
              />
              <span className="flex-1">{item.label}</span>
              {badgeEl}
            </Link>
          );
        })}
      </nav>

      <div className="flex-1" />

      <a
        href={SITE_URL}
        target="_blank"
        rel="noreferrer"
        className="flex items-center gap-3 rounded-[14px] border border-border/20 bg-card p-3 text-sm font-semibold transition-colors hover:border-sidebar-primary/50"
      >
        <ExternalLink size={18} strokeWidth={1.8} />
        <span className="flex-1">Lihat situs</span>
        <span className="text-xs font-medium text-muted-foreground">live</span>
      </a>

      <div className="flex items-center gap-2.5 border-t border-sidebar-border px-1 pt-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-foreground text-[15px] font-extrabold tracking-[-0.04em] text-background">
          TE
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-bold">Teguh Esa M.</span>
          <span className="text-xs text-muted-foreground">Administrator</span>
        </div>
        <button type="button" aria-label="Ganti tema" title={isDark ? "Mode terang" : "Mode gelap"} onClick={onToggleTheme} className={`${roundButton} h-8 w-8`}>
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button type="button" aria-label="Logout" title="Logout" onClick={onLogout} className={`${roundButton} h-8 w-8`}>
          <LogOut size={16} />
        </button>
      </div>
    </aside>
  );
}
