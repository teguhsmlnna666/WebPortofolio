import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, FileText, Folder, PenLine } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import { CategoryTag, CoverImage, StatusTag } from "../../components/admin/list";
import { REPORT_CATEGORIES, reportListTitle } from "../../components/admin/admin-data";

const API_URL = import.meta.env.VITE_API_URL;

// Dashboard admin: ringkasan tampilan saja (tanpa tombol aksi), warna mengikuti halaman utama.
const time = (item) => new Date(item.updated_at || item.created_at || 0).getTime() || 0;

const todayLabel = () => {
  const text = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  return text.charAt(0).toUpperCase() + text.slice(1);
};

// Kartu statistik berwarna (tint biru / biru muda / hijau / abu) dengan padanan gelap.
const TONES = {
  blue: { card: "bg-[#e8f0fe] dark:bg-sidebar-accent", icon: "text-[#1967d2] dark:text-sidebar-primary" },
  sky: { card: "bg-card", icon: "text-[#4e7a8c] dark:text-[#73b9ff]" },
  green: { card: "bg-[#e6f4ea] dark:bg-[#81c995]/10", icon: "text-[#137333] dark:text-[#81c995]" },
  gray: { card: "bg-[#f6f8f9] dark:bg-card", icon: "text-[#5f6368] dark:text-[#9aa0a6]" },
};

function StatCard({ icon: Icon, label, value, hint, tone, to }) {
  const colors = TONES[tone];
  const body = (
    <>
      <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-background/80 dark:bg-white/[0.06] ${colors.icon}`}>
        <Icon size={20} strokeWidth={1.8} aria-hidden="true" />
      </span>
      <span className="flex flex-col gap-0.5">
        <span className="text-[32px] font-bold leading-tight tracking-[-0.02em] tabular-nums">{value}</span>
        <span className="text-sm font-medium">{label}</span>
        <span className="text-[13px] text-muted-foreground">{hint}</span>
      </span>
    </>
  );
  const base = `flex flex-col gap-4 rounded-[22px] p-5 ${colors.card}`;
  if (!to) return <div className={base}>{body}</div>;
  return (
    <Link to={to} className={`${base} transition-transform duration-300 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-sidebar-primary`}>
      {body}
    </Link>
  );
}

function Panel({ title, to, linkLabel, className = "", children }) {
  return (
    <section className={`flex flex-col gap-4 rounded-[22px] bg-[#f6f8f9] p-5 dark:bg-card ${className}`}>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-[17px] font-semibold">{title}</h2>
        {to && (
          <Link to={to} className="inline-flex items-center gap-1 text-sm font-medium text-[#1967d2] transition-colors hover:text-[#1a73e8] dark:text-sidebar-primary">
            {linkLabel}
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function Skeleton({ className }) {
  return <span className={`block animate-pulse rounded-full bg-[#eceef1] dark:bg-white/[0.06] ${className}`} />;
}

export default function AdminDashboard() {
  const [reports, setReports] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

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
    const all = [...reports, ...projects];
    const published = all.filter((item) => item.status === "published").length;
    return {
      published,
      drafts: all.length - published,
      percent: all.length ? Math.round((published / all.length) * 100) : 0,
    };
  }, [reports, projects]);

  const recentReports = useMemo(() => [...reports].sort((a, b) => time(b) - time(a)).slice(0, 5), [reports]);
  const recentProjects = useMemo(() => [...projects].sort((a, b) => time(b) - time(a)).slice(0, 4), [projects]);

  // Jumlah laporan per kategori (urutan REPORT_CATEGORIES, lalu sisanya).
  const byCategory = useMemo(() => {
    const counts = new Map();
    reports.forEach((report) => {
      const name = report.category || "Tanpa kategori";
      counts.set(name, (counts.get(name) || 0) + 1);
    });
    const order = (name) => (REPORT_CATEGORIES.includes(name) ? REPORT_CATEGORIES.indexOf(name) : REPORT_CATEGORIES.length);
    return [...counts.entries()].sort((a, b) => order(a[0]) - order(b[0]) || b[1] - a[1]);
  }, [reports]);
  const maxCount = Math.max(1, ...byCategory.map(([, count]) => count));

  const show = (value) => (loading ? "–" : value);

  return (
    <AdminLayout active="dashboard">
      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-6">
        <header className="flex flex-col gap-1.5">
          <span className="text-sm text-[#80868b]">{todayLabel()}</span>
          <h1 className="text-[32px] font-bold leading-[1.1] tracking-[-0.03em] sm:text-[40px]">
            Dashboard
          </h1>
          <p className="text-[15px] text-muted-foreground">
            Halo, Teguh. Ringkasan isi portfolio <span className="text-[#1967d2] dark:text-sidebar-primary">teguhsmlnna</span>.
          </p>
        </header>

        <section aria-label="Ringkasan" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          <StatCard icon={FileText} tone="blue" label="Reports" value={show(reports.length)} hint="Laporan praktikum" to="/admin/reports" />
          <StatCard icon={Folder} tone="sky" label="Projects" value={show(projects.length)} hint="Project portfolio" to="/admin/projects" />
          <StatCard icon={CheckCircle2} tone="green" label="Published" value={show(stats.published)} hint="Tampil di situs" />
          <StatCard icon={PenLine} tone="gray" label="Draft" value={show(stats.drafts)} hint="Belum dipublikasikan" />
        </section>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Panel title="Reports terbaru" to="/admin/reports" linkLabel="Semua reports">
            {loading ? (
              <div role="status" aria-label="Memuat laporan" className="flex flex-col gap-4">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="h-[45px] w-[72px] shrink-0 animate-pulse rounded-[10px] bg-[#eceef1] dark:bg-white/[0.06]" />
                    <span className="flex flex-1 flex-col gap-2">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                    </span>
                  </div>
                ))}
              </div>
            ) : recentReports.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Belum ada laporan.</p>
            ) : (
              <ul className="-mx-2 flex flex-col">
                {recentReports.map((report) => (
                  <li key={report.id}>
                    <Link
                      to={`/admin/reports/${report.id}/edit`}
                      className="group flex items-center gap-3 rounded-[14px] p-2 transition-colors hover:bg-background dark:hover:bg-white/[0.04]"
                    >
                      <span className="h-[45px] w-[72px] shrink-0 overflow-hidden rounded-[10px]">
                        <CoverImage path={report.cover_image} iconSize={16} />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col gap-1">
                        <span className="truncate text-[15px] font-medium transition-colors group-hover:text-[#1967d2] dark:group-hover:text-sidebar-primary">
                          {reportListTitle(report)}
                        </span>
                        <span className="flex flex-wrap items-center gap-1.5">
                          {report.category && <CategoryTag>{report.category}</CategoryTag>}
                          <StatusTag status={report.status} />
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <div className="flex flex-col gap-4">
            <Panel title="Reports per kategori">
              {loading ? (
                <div className="flex flex-col gap-3">
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-4/5" />
                </div>
              ) : byCategory.length === 0 ? (
                <p className="text-sm text-muted-foreground">Belum ada data.</p>
              ) : (
                <ul className="flex flex-col gap-3.5">
                  {byCategory.map(([name, count]) => (
                    <li key={name} className="flex flex-col gap-1.5">
                      <span className="flex items-center justify-between text-sm">
                        <span className="font-medium">{name}</span>
                        <span className="tabular-nums text-muted-foreground">{count}</span>
                      </span>
                      <span className="h-2 overflow-hidden rounded-full bg-background dark:bg-white/[0.06]">
                        <span
                          className="block h-full rounded-full bg-gradient-to-r from-[#73b9ff] to-[#1a73e8]"
                          style={{ width: `${(count / maxCount) * 100}%` }}
                        />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>

            <Panel title="Status publikasi">
              <div className="flex flex-col gap-2.5">
                <span className="flex items-baseline justify-between">
                  <span className="text-[28px] font-bold tabular-nums tracking-[-0.02em]">{show(`${stats.percent}%`)}</span>
                  <span className="text-[13px] text-muted-foreground">sudah tampil di situs</span>
                </span>
                <span className="flex h-2 overflow-hidden rounded-full bg-background dark:bg-white/[0.06]">
                  <span className="h-full rounded-full bg-[#34a853] dark:bg-[#81c995]" style={{ width: `${loading ? 0 : stats.percent}%` }} />
                </span>
              </div>
            </Panel>
          </div>
        </div>

        <Panel title="Projects" to="/admin/projects" linkLabel="Semua projects">
          {loading ? (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <span key={i} className="aspect-[16/10] animate-pulse rounded-[14px] bg-[#eceef1] dark:bg-white/[0.06]" />
              ))}
            </div>
          ) : recentProjects.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Belum ada project.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {recentProjects.map((project) => (
                <li key={project.id}>
                  <Link to={`/admin/projects/${project.id}/edit`} className="group flex flex-col gap-2 rounded-[16px] bg-background p-2 pb-3 transition-shadow hover:shadow-[0_6px_20px_rgba(0,0,0,0.06)] dark:bg-white/[0.03]">
                    <span className="aspect-[16/10] overflow-hidden rounded-[12px]">
                      <CoverImage path={project.cover_image} iconSize={20} />
                    </span>
                    <span className="flex flex-col gap-1.5 px-1.5">
                      <span className="truncate text-sm font-semibold transition-colors group-hover:text-[#1967d2] dark:group-hover:text-sidebar-primary">
                        {project.title}
                      </span>
                      <span className="flex flex-wrap gap-1.5">
                        {project.category && <CategoryTag>{project.category}</CategoryTag>}
                        <StatusTag status={project.status} />
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </AdminLayout>
  );
}
