import { Link } from "react-router-dom";
import { ArrowUpRight, FileText, Folder, Image, LayoutDashboard, LogOut, X } from "lucide-react";
import ThemeToggle from "../layout/ThemeToggle";
import BrandLogo from "../ui/BrandLogo";

/*
 * Sidebar admin versi 2 (referensi: design-ref/admin/Sidebar.dc.html).
 * Lebar 240px, latar #f8f9fa, menu aktif biru (#e8f0fe / #1967d2) seperti chip halaman utama.
 * Tombol "Lihat situs utama" membuka situs tanpa logout.
 */
const MENU = [
  { key: "dashboard", label: "Dashboard", to: "/admin", icon: LayoutDashboard },
  { key: "reports", label: "Reports", to: "/admin/reports", icon: FileText },
  { key: "projects", label: "Projects", to: "/admin/projects", icon: Folder },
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
      className={`flex w-60 flex-col gap-10 border-r border-[#eceef1] bg-[#f8f9fa] px-5 pb-6 pt-8 text-foreground dark:border-sidebar-border dark:bg-sidebar ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <Link to="/admin" onClick={onClose} aria-label="teguhsmlnna — Dashboard admin" className="px-3">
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
                  ? "bg-[#e8f0fe] font-semibold text-[#1967d2] dark:bg-sidebar-accent dark:text-sidebar-primary"
                  : "font-medium text-muted-foreground hover:bg-[#eef1f3] hover:text-foreground dark:hover:bg-white/[0.06]"
              }`}
            >
              {icon}
              <span className="flex-1">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="flex-1" />

      {/* Kembali ke situs utama tanpa logout (sesi admin tetap tersimpan). */}
      <Link
        to="/"
        onClick={onClose}
        className="group flex items-center gap-3 rounded-xl border border-[#dadce0] bg-background px-3 py-2.5 text-[14px] font-medium text-sidebar-foreground transition-colors hover:border-[#73b9ff] hover:text-[#1967d2] dark:border-sidebar-border dark:hover:border-sidebar-primary dark:hover:text-sidebar-primary"
      >
        <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-card text-[#4e7a8c] transition-colors group-hover:text-[#1967d2] dark:text-sidebar-primary">
          <ArrowUpRight size={16} strokeWidth={2} />
        </span>
        <span className="flex-1">Lihat situs utama</span>
      </Link>

      <div className="-mt-6 flex items-center gap-3 pl-3 pr-1">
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
