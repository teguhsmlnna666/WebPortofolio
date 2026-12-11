import { Link } from "react-router-dom";
import { FileText, Folder, Home, Image, LogOut, X } from "lucide-react";
import ThemeToggle from "../layout/ThemeToggle";
import BrandLogo from "../ui/BrandLogo";

/*
 * Sidebar admin versi 2 (referensi: design-ref/admin/Sidebar.dc.html).
 * Lebar 240px, latar putih, garis kanan tipis; tanpa badge jumlah.
 * Warna lewat token index.css / warna yang disebut di BRIEF, dengan padanan .dark.
 */
const MENU = [
  { key: "dashboard", label: "Beranda", to: "/admin", icon: Home },
  { key: "reports", label: "Laporan", to: "/admin/reports", icon: FileText },
  { key: "projects", label: "Project", to: "/admin/projects", icon: Folder },
  { key: "gallery", label: "Gallery", icon: Image, soon: true },
];

const iconButton =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-[#f1f3f4] hover:text-foreground dark:hover:bg-white/[0.08]";

// ThemeToggle bawaan berposisi fixed di pojok kanan atas (dipakai halaman publik).
// Di kaki sidebar posisinya dikembalikan ke alur biasa dan disamakan dengan tombol ikon lain.
const themeToggleSlot =
  "flex [&>button]:static [&>button]:flex [&>button]:h-9 [&>button]:w-9 [&>button]:items-center [&>button]:justify-center [&>button]:border-0 [&>button]:bg-transparent [&>button]:p-0 [&>button]:backdrop-blur-none [&>button]:hover:bg-[#f1f3f4] dark:[&>button]:hover:bg-white/[0.08]";

export default function AdminSidebar({ active, onLogout, onClose, themeKey, className = "", ...rest }) {
  return (
    <aside
      {...rest}
      className={`flex w-60 flex-col gap-10 border-r border-[#f1f3f4] bg-background px-5 pb-6 pt-8 text-foreground dark:border-sidebar-border ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <Link to="/admin" onClick={onClose} aria-label="teguhsmlnna — Beranda admin" className="px-3">
          <BrandLogo markClassName="h-6 w-6" textClassName="text-lg" />
        </Link>
        {onClose && (
          <button type="button" aria-label="Tutup menu" onClick={onClose} className={`${iconButton} lg:hidden`}>
            <X size={18} />
          </button>
        )}
      </div>

      <nav aria-label="Menu admin" className="flex flex-col gap-0.5">
        {MENU.map((item) => {
          const Icon = item.icon;
          const on = item.key === active;
          const base = "flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-colors";
          const icon = <Icon size={19} strokeWidth={1.7} aria-hidden="true" className="shrink-0" />;

          if (item.soon) {
            return (
              <span key={item.key} aria-disabled="true" className={`${base} cursor-not-allowed font-medium text-[#9aa0a6] dark:text-[#5f6368]`}>
                {icon}
                <span className="flex-1">{item.label}</span>
                <span className="text-xs">Segera</span>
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
                  ? "bg-[#f1f3f4] font-semibold text-foreground dark:bg-white/[0.08]"
                  : "font-medium text-muted-foreground hover:bg-[#f8f9fa] hover:text-foreground dark:hover:bg-white/[0.04]"
              }`}
            >
              {icon}
              <span className="flex-1">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex-1" />

      <div className="flex items-center gap-3 pl-3 pr-1">
        <span
          aria-hidden="true"
          className="flex h-[34px] w-[34px] shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-[13px] font-bold text-sidebar-accent-foreground"
        >
          TE
        </span>
        <span className="min-w-0 flex-1 truncate text-sm font-semibold">Teguh</span>
        <div className={themeToggleSlot}>
          {/* themeKey: drawer memasang ulang tombol saat dibuka agar ikonnya sesuai tema terkini. */}
          <ThemeToggle key={themeKey} />
        </div>
        <button type="button" aria-label="Logout" title="Logout" onClick={onLogout} className={iconButton}>
          <LogOut size={18} strokeWidth={1.7} />
        </button>
      </div>
    </aside>
  );
}
