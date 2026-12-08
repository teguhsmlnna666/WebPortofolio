import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";
import AdminSidebar from "./AdminSidebar";

const API_URL = import.meta.env.VITE_API_URL;

// Jumlah untuk badge sidebar, disimpan antar halaman supaya tidak berkedip.
let cachedCounts = {};

async function fetchCount(url, token) {
  const response = await fetch(url, {
    headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
  });
  if (!response.ok) return undefined;
  const json = await response.json();
  const list = Array.isArray(json) ? json : json.data;
  return Array.isArray(list) ? list.length : undefined;
}

/*
 * Kerangka semua halaman admin: sidebar 264px di kiri (≥1024px), top bar +
 * drawer di layar kecil, dan area konten dengan breadcrumb "Admin / <Halaman>".
 * Tema dan logout diurus di sini (sebelumnya diulang di tiap halaman).
 *
 * props:
 *  - active: "dashboard" | "reports" | "projects"
 *  - breadcrumb: label halaman, mis. "Reports" atau "Edit laporan"
 *  - actions: elemen opsional di kanan breadcrumb
 */
export default function AdminLayout({ active, breadcrumb, actions, children }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [counts, setCounts] = useState(cachedCounts);
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));

  // Muat ulang jumlah laporan/project tiap pindah halaman (setelah tambah/hapus).
  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    if (!token) return undefined;
    let cancelled = false;

    Promise.allSettled([
      fetchCount(`${API_URL}/reports?summary=1`, token),
      fetchCount(`${API_URL}/admin/projects`, token),
    ]).then(([reports, projects]) => {
      if (cancelled) return;
      cachedCounts = {
        reports: reports.value ?? cachedCounts.reports,
        projects: projects.value ?? cachedCounts.projects,
      };
      setCounts(cachedCounts);
    });

    return () => {
      cancelled = true;
    };
  }, [pathname]);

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

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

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
      cachedCounts = {};

      navigate("/");
    }
  };

  const sidebarProps = {
    active,
    counts,
    isDark,
    onToggleTheme: toggleTheme,
    onLogout: handleLogout,
  };

  return (
    <div className="min-h-screen bg-sidebar text-foreground lg:flex">
      {/* Sidebar tetap (desktop) */}
      <AdminSidebar {...sidebarProps} className="sticky top-0 hidden h-screen shrink-0 overflow-y-auto lg:flex" />

      {/* Top bar (mobile/tablet) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-sidebar-border bg-background/90 px-5 py-3 backdrop-blur-md lg:hidden">
        <Link to="/admin" className="text-xl font-extrabold tracking-[-0.04em]">
          teguh<span className="text-sidebar-primary">.</span>
        </Link>
        <button
          type="button"
          aria-label="Buka menu"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border/35 bg-background transition-colors hover:bg-sidebar-accent"
        >
          <Menu size={18} />
        </button>
      </header>

      {/* Drawer (mobile/tablet) */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity duration-300 lg:hidden ${
          drawerOpen ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />
      <AdminSidebar
        {...sidebarProps}
        onClose={() => setDrawerOpen(false)}
        inert={!drawerOpen}
        aria-label="Menu admin"
        className={`fixed inset-y-0 left-0 z-50 max-w-[85vw] overflow-y-auto shadow-xl transition-transform duration-300 lg:hidden ${
          drawerOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      />

      {/* Konten */}
      <main className="flex min-w-0 flex-1 flex-col gap-7 px-5 pb-10 pt-6 sm:px-8 lg:px-10 lg:pt-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav aria-label="Breadcrumb" className="text-[13px] text-muted-foreground">
            <Link to="/admin" className="transition-colors hover:text-sidebar-primary">
              Admin
            </Link>{" "}
            <span className="text-sidebar-border">/</span>{" "}
            <span className="font-semibold text-foreground">{breadcrumb}</span>
          </nav>
          {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
        </div>
        {children}
      </main>
    </div>
  );
}
