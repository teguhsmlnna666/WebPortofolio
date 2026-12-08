import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ImageIcon, LayoutGrid, List, Pencil, Plus, Trash2 } from "lucide-react";

import Toast from "../../components/ui/Toast";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import AdminLayout from "../../components/admin/AdminLayout";
import {
  CategoryChip,
  ErrorNote,
  FilterTabs,
  PageHeader,
  Spinner,
  StatusBadge,
  btnPrimary,
  card,
  iconBtnDanger,
} from "../../components/admin/ui";
import { PROJECT_CATEGORIES } from "../../components/admin/admin-data";

const API_URL = import.meta.env.VITE_API_URL;
const STORAGE_URL = import.meta.env.VITE_STORAGE_URL;

function Cover({ project }) {
  const [failed, setFailed] = useState(false);

  if (project.cover_image && !failed) {
    return (
      <img
        src={`${STORAGE_URL}/${project.cover_image}`}
        alt=""
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    );
  }

  return (
    <span className="flex h-full w-full items-center justify-center text-border dark:text-muted-foreground">
      <ImageIcon size={34} strokeWidth={1.5} />
    </span>
  );
}

export default function AdminProjects() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });
  const [category, setCategory] = useState("all");
  const [view, setView] = useState("grid");

  const token = localStorage.getItem("admin_token");

  const showToast = (message, type = "success") => setToast({ message, type });
  const closeToast = () => setToast(null);

  /*
   * ============================================
   * FETCH PROJECTS
   * ============================================
   */

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/admin/projects`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengambil data project.");
      }

      setProjects(data.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Cek login & ambil data
  useEffect(() => {
    if (!token) {
      navigate("/admin/login");
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- memuat data dari API saat halaman dibuka
    fetchProjects();
  }, [token, navigate, fetchProjects]);

  /*
   * ============================================
   * DELETE PROJECT
   * ============================================
   */

  const handleDelete = (id) => setConfirmDelete({ open: true, id });

  const confirmDeleteProject = async () => {
    const id = confirmDelete.id;

    if (!id) return;

    setConfirmDelete({ open: false, id: null });

    try {
      const response = await fetch(`${API_URL}/projects/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal menghapus project.");
      }

      setProjects((currentProjects) => currentProjects.filter((project) => project.id !== id));

      showToast("Project berhasil dihapus.", "success");
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  // Tab: Semua + kategori yang dipakai
  const tabs = useMemo(() => {
    const used = [...new Set([...PROJECT_CATEGORIES, ...projects.map((project) => project.category).filter(Boolean)])];
    return [
      { value: "all", label: "Semua", count: projects.length },
      ...used
        .map((name) => ({ value: name, label: name, count: projects.filter((project) => project.category === name).length }))
        .filter((tab) => tab.count > 0),
    ];
  }, [projects]);

  const visible = projects.filter((project) => category === "all" || project.category === category);
  const published = projects.filter((project) => project.status === "published").length;

  const viewToggle = (
    <div className={`flex gap-1 rounded-full p-1 ${card}`} role="group" aria-label="Tampilan">
      {[
        ["grid", LayoutGrid, "Tampilan grid"],
        ["list", List, "Tampilan daftar"],
      ].map(([key, Icon, label]) => (
        <button
          key={key}
          type="button"
          aria-label={label}
          aria-pressed={view === key}
          onClick={() => setView(key)}
          className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
            view === key ? "bg-foreground text-background" : "text-muted-foreground hover:bg-sidebar-accent"
          }`}
        >
          <Icon size={16} />
        </button>
      ))}
    </div>
  );

  const actions = (project, wide = false) => (
    <div className="flex gap-2">
      <Link
        to={`/admin/projects/${project.id}/edit`}
        className={`inline-flex h-[38px] items-center justify-center gap-2 rounded-full border border-border/35 px-4 text-[13px] font-semibold transition hover:border-sidebar-primary/60 hover:text-sidebar-primary ${
          wide ? "flex-1" : ""
        }`}
      >
        <Pencil size={14} />
        Edit
      </Link>
      <button
        type="button"
        aria-label={`Hapus ${project.title}`}
        onClick={() => handleDelete(project.id)}
        className={`${iconBtnDanger} h-[38px] w-[38px]`}
      >
        <Trash2 size={15} />
      </button>
    </div>
  );

  return (
    <AdminLayout active="projects" breadcrumb="Projects">
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Hapus Project?"
        message="Yakin ingin menghapus project ini? Tindakan ini tidak dapat dibatalkan."
        onConfirm={confirmDeleteProject}
        onCancel={() => setConfirmDelete({ open: false, id: null })}
      />

      <PageHeader
        title="Projects"
        subtitle={
          loading ? "Memuat project…" : `${projects.length} project · ${published} tampil di bagian Selected Work`
        }
        actions={
          <>
            {viewToggle}
            <Link to="/admin/projects/create" className={btnPrimary}>
              <Plus size={16} />
              Tambah project
            </Link>
          </>
        }
      />

      {!loading && projects.length > 0 && (
        <FilterTabs items={tabs} value={category} onChange={setCategory} label="Filter kategori" />
      )}

      {error && <ErrorNote>{error}</ErrorNote>}

      {loading ? (
        <Spinner label="Memuat project…" />
      ) : view === "grid" ? (
        <section aria-label="Daftar project" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {visible.map((project) => (
            <article key={project.id} className={`flex flex-col overflow-hidden rounded-[22px] ${card}`}>
              <div className="relative aspect-video border-b border-border/15 bg-card">
                <Cover project={project} />
                <span className="absolute left-3.5 top-3.5">
                  <CategoryChip tone="surface">{project.category || "–"}</CategoryChip>
                </span>
                <span className="absolute right-3.5 top-3.5">
                  <StatusBadge status={project.status} />
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-3 px-5 pb-5 pt-[18px]">
                <div className="flex min-w-0 flex-col gap-1">
                  <h2 className="truncate text-[19px] font-bold tracking-[-0.01em]">{project.title}</h2>
                  <span className="truncate font-mono text-xs text-muted-foreground">/{project.slug}</span>
                </div>
                <div className="mt-auto">{actions(project, true)}</div>
              </div>
            </article>
          ))}

          <Link
            to="/admin/projects/create"
            className="flex min-h-[300px] flex-col items-center justify-center gap-2.5 rounded-[22px] border-[1.5px] border-dashed border-border/40 bg-background/50 text-border transition hover:border-sidebar-primary/60 dark:text-muted-foreground"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-card">
              <Plus size={20} />
            </span>
            <span className="text-[15px] font-bold text-foreground">Tambah project baru</span>
            <span className="text-[13px]">Cover, deskripsi, tech stack, link</span>
          </Link>
        </section>
      ) : (
        <section aria-label="Daftar project" className={`overflow-hidden ${card}`}>
          {visible.length === 0 && (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">Belum ada project.</p>
          )}
          {visible.map((project) => (
            <div
              key={project.id}
              className="flex flex-wrap items-center gap-4 border-b border-sidebar-border/70 px-5 py-4 last:border-b-0 sm:flex-nowrap"
            >
              <div className="h-14 w-24 shrink-0 overflow-hidden rounded-xl bg-card">
                <Cover project={project} />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="truncate font-semibold">{project.title}</span>
                <span className="truncate font-mono text-xs text-muted-foreground">/{project.slug}</span>
              </div>
              <CategoryChip tone="surface">{project.category || "–"}</CategoryChip>
              <StatusBadge status={project.status} />
              {actions(project)}
            </div>
          ))}
        </section>
      )}
    </AdminLayout>
  );
}
