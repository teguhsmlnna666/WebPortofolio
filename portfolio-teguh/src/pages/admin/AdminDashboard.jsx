import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Plus } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import { btnPrimary } from "../../components/admin/ui";
import { reportListTitle, statusLabel } from "../../components/admin/admin-data";

const API_URL = import.meta.env.VITE_API_URL;

// Desain: design-ref/admin/Main.dc.html (versi 2).
const time = (item) => new Date(item.updated_at || item.created_at || 0).getTime() || 0;

const todayLabel = () => {
  const text = new Date().toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" });
  return text.charAt(0).toUpperCase() + text.slice(1);
};

function Stat({ value, label, to }) {
  const body = (
    <>
      <span className="text-[32px] font-bold leading-tight tracking-[-0.02em] text-foreground tabular-nums">{value}</span>
      <span className="text-sm text-muted-foreground">{label}</span>
    </>
  );

  if (!to) return <div className="flex flex-col gap-1">{body}</div>;

  return (
    <Link
      to={to}
      className="group -m-2 flex flex-col gap-1 rounded-xl p-2 transition-colors hover:bg-[#f8f9fa] focus-visible:outline-2 focus-visible:outline-sidebar-primary dark:hover:bg-white/[0.04]"
    >
      {body}
    </Link>
  );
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

  const drafts = useMemo(() => reports.filter((report) => report.status !== "published").length, [reports]);
  const recent = useMemo(() => [...reports].sort((a, b) => time(b) - time(a)).slice(0, 3), [reports]);

  const show = (value) => (loading ? "–" : value);

  return (
    <AdminLayout active="dashboard">
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-12 lg:gap-16">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-2.5">
            <span className="text-[15px] text-[#80868b]">{todayLabel()}</span>
            <h1 className="text-[32px] font-bold leading-[1.1] tracking-[-0.03em] sm:text-[40px]">Halo, Teguh.</h1>
          </div>
          <Link to="/admin/reports/new" className={`${btnPrimary} h-[46px] px-[22px] text-[15px]`}>
            <Plus size={16} aria-hidden="true" />
            Tulis laporan
          </Link>
        </header>

        <section
          aria-label="Ringkasan"
          className="grid grid-cols-3 gap-6 border-y border-[#f1f3f4] py-7 dark:border-sidebar-border"
        >
          <Stat value={show(reports.length)} label="Laporan" to="/admin/reports" />
          <Stat value={show(projects.length)} label="Project" to="/admin/projects" />
          <Stat value={show(drafts)} label="Draft" />
        </section>

        <section aria-labelledby="recent-heading" className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between pb-2">
            <h2 id="recent-heading" className="text-[17px] font-semibold">
              Terakhir diperbarui
            </h2>
            <Link to="/admin/reports" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              Semua laporan
            </Link>
          </div>

          {loading ? (
            <div className="flex flex-col gap-2" role="status" aria-label="Memuat laporan">
              {[0, 1, 2].map((i) => (
                <div key={i} className="flex flex-col gap-2 py-4">
                  <span className="h-4 w-2/3 animate-pulse rounded-full bg-[#f1f3f4] dark:bg-white/[0.06]" />
                  <span className="h-3 w-1/4 animate-pulse rounded-full bg-[#f1f3f4] dark:bg-white/[0.06]" />
                </div>
              ))}
            </div>
          ) : recent.length === 0 ? (
            <p className="py-4 text-[15px] text-muted-foreground">
              Belum ada laporan.{" "}
              <Link to="/admin/reports/new" className="font-medium text-foreground underline-offset-4 hover:underline">
                Tulis yang pertama
              </Link>
            </p>
          ) : (
            recent.map((report) => (
              <Link
                key={report.id}
                to={`/admin/reports/${report.id}/edit`}
                className="group -mx-3 flex items-center gap-4 rounded-[14px] px-3 py-4 transition-colors hover:bg-[#f8f9fa] focus-visible:outline-2 focus-visible:outline-sidebar-primary dark:hover:bg-white/[0.04]"
              >
                <span className="flex min-w-0 flex-1 flex-col gap-[3px]">
                  <span className="truncate text-base font-medium">{reportListTitle(report)}</span>
                  <span className="text-[13px] text-[#80868b]">
                    {report.category || "Tanpa kategori"} · {statusLabel(report.status)}
                  </span>
                </span>
                <ArrowRight
                  size={18}
                  aria-hidden="true"
                  className="shrink-0 text-[#9aa0a6] transition-transform group-hover:translate-x-0.5 group-hover:text-foreground"
                />
              </Link>
            ))
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
