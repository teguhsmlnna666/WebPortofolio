import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";

import Toast from "../../components/ui/Toast";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import AdminLayout from "../../components/admin/AdminLayout";
import { ErrorNote, btnPrimary } from "../../components/admin/ui";
import {
  AdminGridCard,
  AdminListRow,
  CollectionToolbar,
  GridSkeleton,
  ListSkeleton,
  ListThumb,
  ShowMoreButton,
} from "../../components/admin/list";
import { REPORT_CATEGORIES, reportCleanTitle, reportListTitle, sortItems, statusLabel, useStoredView, weekNumber } from "../../components/admin/admin-data";

const API_URL = import.meta.env.VITE_API_URL;
const PAGE_SIZE = 12;

// Desain: design-ref/admin/Reports.dc.html (versi 2) + filter dropdown, urutan, dan tampilan grid/list.

// Kategori yang punya data, urutan mengikuti REPORT_CATEGORIES lalu sisanya.
const categoryOrder = (name) => {
  const index = REPORT_CATEGORIES.indexOf(name);
  return index === -1 ? REPORT_CATEGORIES.length : index;
};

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
  const [sort, setSort] = useState("newest");
  const [view, setView] = useStoredView("admin_reports_view");
  const [visible, setVisible] = useState(PAGE_SIZE);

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
   * FILTER & CARI (sisi klien)
   * ============================================
   */

  const categories = useMemo(() => {
    const names = [...new Set(reports.map((report) => report.category).filter(Boolean))];
    return names.sort((a, b) => categoryOrder(a) - categoryOrder(b) || a.localeCompare(b, "id"));
  }, [reports]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = reports
      .filter((report) => category === "all" || report.category === category)
      .filter((report) => !q || `${report.title} ${report.slug} ${report.description ?? ""}`.toLowerCase().includes(q));
    return sortItems(matches, sort, reportCleanTitle);
  }, [reports, category, query, sort]);

  const rows = filtered.slice(0, visible);

  // Kembali ke 8 item pertama setiap filter berubah.
  const withReset = (setter) => (value) => {
    setter(value);
    setVisible(PAGE_SIZE);
  };

  return (
    <AdminLayout active="reports">
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Hapus laporan?"
        message="Yakin ingin menghapus laporan ini? Tindakan ini tidak dapat dibatalkan."
        onConfirm={confirmDeleteReport}
        onCancel={() => setConfirmDelete({ open: false, id: null })}
      />

      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[32px] font-bold leading-[1.1] tracking-[-0.03em] sm:text-[40px]">Reports</h1>
          <Link to="/admin/reports/new" className={`${btnPrimary} h-[44px] px-5 text-[15px]`}>
            <Plus size={16} aria-hidden="true" />
            Tulis laporan
          </Link>
        </header>

        <CollectionToolbar
          categories={categories}
          category={category}
          onCategory={withReset(setCategory)}
          sort={sort}
          onSort={withReset(setSort)}
          query={query}
          onQuery={withReset(setQuery)}
          searchLabel="Cari laporan"
          view={view}
          onView={setView}
        />

        {error && <ErrorNote>{error}</ErrorNote>}

        <section aria-label="Daftar laporan">
          {loading ? (
            view === "grid" ? <GridSkeleton /> : <ListSkeleton rows={6} thumb />
          ) : rows.length === 0 ? (
            <p className="py-10 text-center text-[15px] text-muted-foreground">
              {reports.length ? "Tidak ada laporan yang cocok." : "Belum ada laporan."}
            </p>
          ) : view === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {rows.map((report) => (
                <AdminGridCard
                  key={report.id}
                  name={report.title}
                  title={reportCleanTitle(report)}
                  eyebrow={report.week ? `Pekan ${weekNumber(report.week)}` : "Tanpa pekan"}
                  description={report.description}
                  cover={report.cover_image}
                  category={report.category}
                  status={report.status}
                  editTo={`/admin/reports/${report.id}/edit`}
                  viewHref={report.status === "published" ? `/reports/${report.slug}` : undefined}
                  onDelete={() => handleDelete(report.id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col">
              {rows.map((report) => (
                <AdminListRow
                  key={report.id}
                  name={report.title}
                  title={reportListTitle(report)}
                  thumb={<ListThumb path={report.cover_image} />}
                  meta={
                    <>
                      {report.category || "Tanpa kategori"} ·{" "}
                      {report.status !== "published" && (
                        <span aria-hidden="true" className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-sidebar-primary align-middle" />
                      )}
                      {statusLabel(report.status)}
                    </>
                  }
                  editTo={`/admin/reports/${report.id}/edit`}
                  viewHref={report.status === "published" ? `/reports/${report.slug}` : undefined}
                  onDelete={() => handleDelete(report.id)}
                />
              ))}
            </div>
          )}
        </section>

        {!loading && filtered.length > visible && <ShowMoreButton onClick={() => setVisible((n) => n + PAGE_SIZE)} />}
      </div>
    </AdminLayout>
  );
}
