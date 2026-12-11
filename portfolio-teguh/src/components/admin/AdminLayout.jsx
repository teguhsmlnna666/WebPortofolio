import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";
import AdminSidebar from "./AdminSidebar";
import BrandLogo from "../ui/BrandLogo";

const API_URL = import.meta.env.VITE_API_URL;

/*
 * Kerangka halaman admin versi 2 (design-ref/admin/Sidebar.dc.html):
 * sidebar 240px di kiri (≥1024px), top bar + drawer di layar kecil, area konten putih.
 * Tema diurus ThemeToggle di kaki sidebar; logout diurus di sini.
 *
 * props:
 *  - active: "dashboard" | "reports" | "projects"
 *  - actions: elemen opsional di kanan atas konten (sementara, sampai halaman memakai desain versi 2)
 */
export default function AdminLayout({ active, actions, children }) {
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Drawer: tutup dengan Escape dan kunci scroll halaman saat terbuka.
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKey = (event) => event.key === "Escape" && setDrawerOpen(false);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [drawerOpen]);

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("admin_token");

      await fetch(`${API_URL}/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");

      navigate("/");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground lg:flex">
      {/* Sidebar tetap (desktop) */}
      <AdminSidebar active={active} onLogout={handleLogout} className="sticky top-0 hidden h-screen shrink-0 overflow-y-auto lg:flex" />

      {/* Top bar (mobile/tablet) */}
      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#f1f3f4] bg-background/90 px-5 backdrop-blur-md dark:border-sidebar-border lg:hidden">
        <Link to="/admin" aria-label="teguhsmlnna — Dashboard admin">
          <BrandLogo markClassName="h-6 w-6" textClassName="text-lg" />
        </Link>
        <button
          type="button"
          aria-label="Buka menu"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-[#f1f3f4] hover:text-foreground dark:hover:bg-white/[0.08]"
        >
          <Menu size={20} />
        </button>
      </header>

      {/* Drawer (mobile/tablet) */}
      <div
        className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 lg:hidden ${
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />
      <AdminSidebar
        active={active}
        onLogout={handleLogout}
        onClose={() => setDrawerOpen(false)}
        themeKey={drawerOpen ? "open" : "closed"}
        inert={!drawerOpen}
        className={`fixed inset-y-0 left-0 z-50 max-w-[85vw] overflow-y-auto shadow-[0_8px_40px_rgba(0,0,0,0.12)] transition-transform duration-300 lg:hidden ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      />

      {/* Konten */}
      <main className="flex min-w-0 flex-1 flex-col gap-7 px-5 pb-16 pt-6 sm:px-8 lg:px-12 lg:pb-16 lg:pt-10">
        {actions && <div className="flex flex-wrap items-center justify-end gap-2.5">{actions}</div>}
        {children}
      </main>
    </div>
  );
}
