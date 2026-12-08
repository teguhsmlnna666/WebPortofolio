import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronDown, Eye, FileText, Pencil, Plus, Search, Trash2 } from "lucide-react";

import Toast from "../../components/ui/Toast";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  CategoryChip,
  ErrorNote,
  FilterTabs,
  PageHeader,
  StatusBadge,
  btnPrimary,
  iconBtn,
  iconBtnDanger,
  iconBtnMuted,
} from "../../components/admin/ui";
import { REPORT_CATEGORIES, categoryTone, weekNumber } from "../../components/admin/admin-data";

const API_URL = import.meta.env.VITE_API_URL;
const PAGE_SIZE = 8;

const SORTS = {
  week_desc: { label: "Pekan terbaru", fn: (a, b) => Number(weekNumber(b.week)) - Number(weekNumber(a.week)) },
  week_asc: { label: "Pekan terlama", fn: (a, b) => Number(weekNumber(a.week)) - Number(weekNumber(b.week)) },
  newest: { label: "Terakhir dibuat", fn: (a, b) => new Date(b.created_at) - new Date(a.created_at) },
  title: { label: "Judul A–Z", fn: (a, b) => a.title.localeCompare(b.title, "id") },
};

// Dropdown berbentuk pil (select bawaan supaya tetap aksesibel)
function PillSelect({ label, value, onChange, options }) {
  return (
    <label className="relative flex h-10 items-center rounded-full border border-border/35 bg-background pl-3.5 pr-9 text-sm focus-within:border-sidebar-primary">
      <span className="whitespace-nowrap text-muted-foreground">{label}:</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 cursor-pointer appearance-none rounded-full opacity-0"
        aria-label={label}
      >
        {options.map(([key, text]) => (
          <option key={key} value={key}>
            {text}
          </option>
        ))}
      </select>
      <span className="pointer-events-none ml-1 whitespace-nowrap font-medium text-foreground">
        {options.find(([key]) => key === value)?.[1]}
      </span>
      <ChevronDown size={14} className="pointer-events-none absolute right-3.5 text-muted-foreground" />
    </label>
  );
}

export default function AdminReports() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });

  const [category, setCategory] = useState("all");
  const [query, setQuery] = useState(() => searchParams.get("q") || "");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("week_desc");
  const [page, setPage] = useState(1);

  const token = localStorage.getItem("admin_token");

  const showToast = (message, type = "success") => setToast({ message, type });
  const closeToast = () => setToast(null);

  /*
   * ============================================
   * FETCH REPORTS
   * ============================================
   */

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/reports`, {
        headers: {
          Accept: "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengambil data laporan.");
      }

      setReports(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  // Cek login & ambil data
  useEffect(() => {
    if (!token) {
      navigate("/admin/login");
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- memuat data dari API saat halaman dibuka
    fetchReports();
  }, [token, navigate, fetchReports]);

  /*
   * ============================================
   * DELETE REPORT
   * ============================================
   */

  const handleDelete = (id) => setConfirmDelete({ open: true, id });

  const confirmDeleteReport = async () => {
    const id = confirmDelete.id;

    if (!id) return;

    setConfirmDelete({ open: false, id: null });

    try {
      const response = await fetch(`${API_URL}/reports/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal menghapus laporan.");
      }

      setReports((currentReports) => currentReports.filter((report) => report.id !== id));

      showToast("Laporan berhasil dihapus.", "success");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  /*
   * ============================================
   * FILTER, CARI, URUTKAN, HALAMAN (sisi klien)
   * ============================================
   */

  const tabs = useMemo(
    () => [
      { value: "all", label: "Semua", count: reports.length },
      ...REPORT_CATEGORIES.map((name) => ({
        value: name,
        label: name,
        count: reports.filter((report) => report.category === name).length,
      })),
    ],
    [reports],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reports
      .filter((report) => category === "all" || report.category === category)
      .filter((report) => status === "all" || report.status === status)
      .filter((report) => !q || `${report.title} ${report.slug}`.toLowerCase().includes(q))
      .sort(SORTS[sort].fn);
  }, [reports, category, status, query, sort]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Kembali ke halaman 1 setiap filter berubah
  const withReset = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const drafts = reports.filter((report) => report.status !== "published").length;
  const subtitle = loading
    ? "Memuat laporan…"
    : `${reports.length} laporan praktikum · ${
        drafts ? `${drafts} masih draft` : "semuanya sudah dipublikasikan"
      }`;

  return (
    <AdminLayout active="reports" breadcrumb="Reports">
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Hapus Laporan?"
        message="Yakin ingin menghapus laporan ini? Tindakan ini tidak dapat dibatalkan."
        onConfirm={confirmDeleteReport}
        onCancel={() => setConfirmDelete({ open: false, id: null })}
      />

      <PageHeader
        title="Reports"
        subtitle={subtitle}
        actions={
          <Link to="/admin/reports/new" className={btnPrimary}>
            <Plus size={16} />
            Tambah laporan
          </Link>
        }
      />

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="max-w-full overflow-x-auto">
          <FilterTabs items={tabs} value={category} onChange={withReset(setCategory)} label="Filter kategori" />
        </div>
        <div className="flex w-full flex-wrap gap-2.5 sm:w-auto">
          <label className="flex h-10 w-full items-center gap-2 rounded-full border border-border/35 bg-background px-3.5 text-muted-foreground focus-within:border-sidebar-primary sm:w-[260px]">
            <Search size={16} />
            <input
              type="search"
              aria-label="Cari laporan"
              placeholder="Cari judul atau slug…"
              value={query}
              onChange={(event) => withReset(setQuery)(event.target.value)}
              className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
          </label>
          <PillSelect
            label="Status"
            value={status}
            onChange={withReset(setStatus)}
            options={[
              ["all", "Semua"],
              ["published", "Published"],
              ["draft", "Draft"],
            ]}
          />
          <PillSelect
            label="Urutkan"
            value={sort}
            onChange={withReset(setSort)}
            options={Object.entries(SORTS).map(([key, { label }]) => [key, label])}
          />
        </div>
      </div>

      {error && <ErrorNote>{error}</ErrorNote>}

      {/* Tabel */}
      <section aria-label="Daftar laporan" className="overflow-hidden rounded-[20px] border border-border/25 bg-background">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-sm">
            <thead>
              <tr className="bg-[#dcefff] text-left text-[#1f3a47] dark:bg-sidebar-accent dark:text-sidebar-accent-foreground">
                <th className="w-[44%] px-5 py-3.5 text-xs font-bold tracking-[0.06em]">JUDUL</th>
                <th className="px-3 py-3.5 text-xs font-bold tracking-[0.06em]">KATEGORI</th>
                <th className="px-3 py-3.5 text-xs font-bold tracking-[0.06em]">PEKAN</th>
                <th className="px-3 py-3.5 text-xs font-bold tracking-[0.06em]">STATUS</th>
                <th className="px-5 py-3.5 text-right text-xs font-bold tracking-[0.06em]">AKSI</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center text-muted-foreground">
                    Memuat laporan…
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-14 text-center">
                    <div className="flex flex-col items-center gap-3 text-muted-foreground">
                      <FileText size={28} strokeWidth={1.5} />
                      <span>{reports.length ? "Tidak ada laporan yang cocok dengan filter." : "Belum ada laporan."}</span>
                    </div>
                  </td>
                </tr>
              ) : (
                rows.map((report) => (
                  <tr key={report.id} className="border-t border-sidebar-border/70 transition-colors hover:bg-sidebar/60">
                    <td className="px-5 py-3.5">
                      <div className="flex min-w-0 flex-col gap-1">
                        <span className="font-semibold">{report.title}</span>
                        <span className="truncate font-mono text-xs text-muted-foreground">/{report.slug}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      {report.category ? (
                        <CategoryChip tone={categoryTone(report.category)}>{report.category}</CategoryChip>
                      ) : (
                        <span className="text-muted-foreground">–</span>
                      )}
                    </td>
                    <td className="px-3 py-3.5 font-semibold text-sidebar-foreground">{weekNumber(report.week)}</td>
                    <td className="px-3 py-3.5">
                      <StatusBadge status={report.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1.5">
                        <a
                          href={`/reports/${report.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Lihat ${report.title} di situs`}
                          title="Lihat di situs"
                          className={iconBtnMuted}
                        >
                          <Eye size={15} />
                        </a>
                        <Link
                          to={`/admin/reports/${report.id}/edit`}
                          aria-label={`Edit ${report.title}`}
                          title="Edit"
                          className={iconBtn}
                        >
                          <Pencil size={15} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDelete(report.id)}
                          aria-label={`Hapus ${report.title}`}
                          title="Hapus"
                          className={iconBtnDanger}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sidebar-border px-5 py-3.5 text-[13px] text-muted-foreground">
            <span>
              Menampilkan {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} dari{" "}
              {filtered.length} laporan
            </span>
            {pageCount > 1 && (
              <div className="flex gap-1.5">
                {currentPage > 1 && (
                  <button
                    type="button"
                    onClick={() => setPage(currentPage - 1)}
                    className="h-[34px] rounded-full border border-sidebar-border bg-background px-3.5 text-foreground transition hover:border-sidebar-primary/60"
                  >
                    Sebelumnya
                  </button>
                )}
                {Array.from({ length: pageCount }, (_, index) => index + 1).map((number) => (
                  <button
                    key={number}
                    type="button"
                    onClick={() => setPage(number)}
                    aria-current={number === currentPage ? "page" : undefined}
                    className={`h-[34px] min-w-[34px] rounded-full px-2 transition ${
                      number === currentPage
                        ? "bg-foreground font-semibold text-background"
                        : "border border-sidebar-border bg-background text-foreground hover:border-sidebar-primary/60"
                    }`}
                  >
                    {number}
                  </button>
                ))}
                {currentPage < pageCount && (
                  <button
                    type="button"
                    onClick={() => setPage(currentPage + 1)}
                    className="h-[34px] rounded-full border border-sidebar-border bg-background px-3.5 text-foreground transition hover:border-sidebar-primary/60"
                  >
                    Berikutnya
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </section>
    </AdminLayout>
  );
}
