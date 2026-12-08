import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowUpRight, Pencil, Plus, Search } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  StatusBadge,
  btnOutline,
  btnPrimary,
  card,
  cardTint,
  iconBtn,
} from "../../components/admin/ui";
import { REPORT_CATEGORIES, weekNumber } from "../../components/admin/admin-data";

const API_URL = import.meta.env.VITE_API_URL;

// Warna bar per kategori (Main.dc.html)
const BAR_COLORS = {
  Mobile: "bg-foreground",
  Web: "bg-sidebar-primary",
  "Big Data": "bg-[#73b9ff]",
  "Deep Learning": "bg-border",
};

function StatCard({ title, value, note, tint = false, dashed = false }) {
  return (
    <div
      className={`flex flex-col gap-1.5 p-5 ${
        tint ? cardTint : dashed ? "rounded-[20px] border border-dashed border-border/40 bg-background" : card
      }`}
    >
      <span className="text-[13px] font-semibold text-sidebar-foreground">{title}</span>
      {value}
      <span className="text-[13px] text-muted-foreground">{note}</span>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("admin_token");
    const headers = { Accept: "application/json", Authorization: `Bearer ${token}` };
    let cancelled = false;

    const load = (url) =>
      fetch(url, { headers })
        .then((response) => (response.ok ? response.json() : null))
        .then((json) => json?.data ?? [])
        .catch(() => []);

    Promise.all([load(`${API_URL}/reports?summary=1`), load(`${API_URL}/admin/projects`)]).then(
      ([reportList, projectList]) => {
        if (cancelled) return;
        setReports(reportList);
        setProjects(projectList);
        setLoading(false);
      },
    );

    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const published = reports.filter((report) => report.status === "published").length;
    const byCategory = REPORT_CATEGORIES.map((name) => ({
      name,
      count: reports.filter((report) => report.category === name).length,
    }));
    const projectCats = projects.reduce((acc, project) => {
      const key = project.category || "Lainnya";
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});

    return {
      published,
      draft: reports.length - published,
      byCategory,
      filled: byCategory.filter((cat) => cat.count > 0),
      empty: byCategory.filter((cat) => cat.count === 0),
      projectCats,
    };
  }, [reports, projects]);

  const submitSearch = (event) => {
    event.preventDefault();
    const q = query.trim();
    navigate(q ? `/admin/reports?q=${encodeURIComponent(q)}` : "/admin/reports");
  };

  const dash = loading ? "–" : null;

  return (
    <AdminLayout
      active="dashboard"
      breadcrumb="Dashboard"
      actions={
        <>
          <form onSubmit={submitSearch} role="search" className="w-full sm:w-[280px]">
            <label className="flex h-[42px] items-center gap-2 rounded-full border border-border/35 bg-background px-3.5 text-muted-foreground focus-within:border-sidebar-primary">
              <Search size={16} />
              <span className="sr-only">Cari</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Cari laporan atau project…"
                className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
            </label>
          </form>
          <Link to="/admin/reports/new" className={`${btnPrimary} h-[42px] px-[18px]`}>
            <Plus size={16} />
            Tambah laporan
          </Link>
          <Link to="/admin/projects/create" className={`${btnOutline} h-[42px] px-[18px]`}>
            <Plus size={16} />
            Tambah project
          </Link>
        </>
      }
    >
      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold tracking-[0.14em] text-sidebar-primary">ADMIN · MANAGE PORTFOLIO</span>
        <h1 className="text-[32px] font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-[40px]">
          Selamat datang kembali, Teguh<span className="text-sidebar-primary">.</span>
        </h1>
        <p className="text-[15px] text-muted-foreground">Kelola laporan praktikum dan project yang tampil di portfolio.</p>
      </div>

      {/* Ringkasan */}
      <section aria-label="Ringkasan" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          tint
          title="Total laporan"
          value={<span className="text-4xl font-extrabold tracking-[-0.03em]">{dash ?? reports.length}</span>}
          note={loading ? "Memuat…" : `${stats.published} published · ${stats.draft} draft`}
        />
        <StatCard
          title="Project"
          value={<span className="text-4xl font-extrabold tracking-[-0.03em]">{dash ?? projects.length}</span>}
          note={
            loading
              ? "Memuat…"
              : Object.entries(stats.projectCats)
                  .map(([name, count]) => `${count} ${name}`)
                  .join(" · ") || "Belum ada project"
          }
        />
        <StatCard
          title="Kategori terisi"
          value={
            <span className="text-4xl font-extrabold tracking-[-0.03em]">
              {dash ?? stats.filled.length}
              <span className="text-xl text-muted-foreground">/{REPORT_CATEGORIES.length}</span>
            </span>
          }
          note={
            loading
              ? "Memuat…"
              : stats.empty.length
                ? `${stats.empty.map((cat) => cat.name).join(" & ")} kosong`
                : "Semua kategori terisi"
          }
        />
        <StatCard
          dashed
          title="Gallery"
          value={<span className="py-2 text-[22px] font-extrabold tracking-[-0.02em] text-muted-foreground">Segera hadir</span>}
          note="Kelola foto perjalanan"
        />
      </section>

      <div className="grid items-start gap-4 xl:grid-cols-3">
        {/* Laporan terbaru */}
        <section aria-label="Laporan terbaru" className={`overflow-hidden xl:col-span-2 ${card}`}>
          <div className="flex items-center justify-between border-b border-sidebar-border px-5 py-[18px]">
            <h2 className="text-[17px] font-bold">Laporan terbaru</h2>
            <Link
              to="/admin/reports"
              className="flex items-center gap-1 text-[13px] font-semibold transition-colors hover:text-sidebar-primary"
            >
              Lihat semua <ArrowUpRight size={14} />
            </Link>
          </div>
          {loading ? (
            <p className="px-5 py-8 text-sm text-muted-foreground">Memuat laporan…</p>
          ) : reports.length === 0 ? (
            <p className="px-5 py-8 text-sm text-muted-foreground">Belum ada laporan.</p>
          ) : (
            reports.slice(0, 5).map((report) => (
              <div
                key={report.id}
                className="flex items-center gap-3.5 border-b border-sidebar-border/60 px-5 py-[13px] last:border-b-0"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-card text-[13px] font-bold text-border dark:text-sidebar-primary">
                  {weekNumber(report.week)}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-sm font-semibold">{report.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {report.category || "Tanpa kategori"} · Pekan {weekNumber(report.week)}
                  </span>
                </div>
                <span className="hidden sm:inline-flex">
                  <StatusBadge status={report.status} />
                </span>
                <Link to={`/admin/reports/${report.id}/edit`} aria-label={`Edit ${report.title}`} className={iconBtn}>
                  <Pencil size={15} />
                </Link>
              </div>
            ))
          )}
        </section>

        <div className="flex flex-col gap-4">
          {/* Per kategori */}
          <section aria-label="Laporan per kategori" className={`flex flex-col gap-3.5 px-5 py-[18px] ${card}`}>
            <h2 className="text-[17px] font-bold">Laporan per kategori</h2>
            {stats.byCategory.map((cat) => (
              <div key={cat.name} className="flex flex-col gap-1.5">
                <div className="flex justify-between text-[13px]">
                  <span className="font-semibold">{cat.name}</span>
                  <span className="text-muted-foreground">{cat.count ? `${cat.count} laporan` : "Belum ada"}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-black/[0.05] dark:bg-white/10">
                  <div
                    className={`h-full rounded-full transition-[width] duration-700 ${BAR_COLORS[cat.name]}`}
                    style={{ width: reports.length ? `${(cat.count / reports.length) * 100}%` : 0 }}
                  />
                </div>
              </div>
            ))}
          </section>

          {/* Project */}
          <section aria-label="Project" className={`flex flex-col gap-2.5 px-5 py-[18px] ${card}`}>
            <div className="flex items-center justify-between">
              <h2 className="text-[17px] font-bold">Project</h2>
              <Link to="/admin/projects" className="text-[13px] font-semibold transition-colors hover:text-sidebar-primary">
                Kelola
              </Link>
            </div>
            {!loading && projects.length === 0 && <p className="text-sm text-muted-foreground">Belum ada project.</p>}
            {projects.map((project) => (
              <div key={project.id} className="flex items-center justify-between gap-3 py-1 text-sm">
                <span className="truncate font-medium">{project.title}</span>
                <span className="shrink-0 rounded-full border border-border/25 px-2.5 py-0.5 text-xs text-border dark:text-muted-foreground">
                  {project.category || "–"}
                </span>
              </div>
            ))}
          </section>
        </div>
      </div>
    </AdminLayout>
  );
}
