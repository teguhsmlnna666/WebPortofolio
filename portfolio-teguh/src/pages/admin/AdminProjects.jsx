import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
import { PROJECT_CATEGORIES, sortItems, useStoredView } from "../../components/admin/admin-data";

const API_URL = import.meta.env.VITE_API_URL;
const PAGE_SIZE = 12;

// Desain: design-ref/admin/Projects.dc.html (versi 2) + filter dropdown, urutan, dan tampilan grid/list
// (sama seperti halaman Reports).

const categoryOrder = (name) => {
  const index = PROJECT_CATEGORIES.indexOf(name);
  return index === -1 ? PROJECT_CATEGORIES.length : index;
};

export default function AdminProjects() {
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState({ open: false, id: null });
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");
  const [query, setQuery] = useState("");
  const [view, setView] = useStoredView("admin_projects_view");
  const [visible, setVisible] = useState(PAGE_SIZE);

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

  const categories = useMemo(() => {
    const names = [...new Set(projects.map((project) => project.category).filter(Boolean))];
    return names.sort((a, b) => categoryOrder(a) - categoryOrder(b) || a.localeCompare(b, "id"));
  }, [projects]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const matches = projects
      .filter((project) => category === "all" || project.category === category)
      .filter((project) => {
        if (!q) return true;
        const tech = (project.tech_stack || []).join(" ");
        return `${project.title} ${project.description ?? ""} ${tech}`.toLowerCase().includes(q);
      });
    return sortItems(matches, sort);
  }, [projects, category, query, sort]);

  const rows = filtered.slice(0, visible);

  // Kembali ke halaman pertama setiap filter berubah.
  const withReset = (setter) => (value) => {
    setter(value);
    setVisible(PAGE_SIZE);
  };

  return (
    <AdminLayout active="projects">
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Hapus project?"
        message="Yakin ingin menghapus project ini? Tindakan ini tidak dapat dibatalkan."
        onConfirm={confirmDeleteProject}
        onCancel={() => setConfirmDelete({ open: false, id: null })}
      />

      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-6">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-[32px] font-bold leading-[1.1] tracking-[-0.03em] sm:text-[40px]">Projects</h1>
          <Link to="/admin/projects/create" className={`${btnPrimary} h-[44px] px-5 text-[15px]`}>
            <Plus size={16} aria-hidden="true" />
            Tambah project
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
          searchLabel="Cari project"
          view={view}
          onView={setView}
        />

        {error && <ErrorNote>{error}</ErrorNote>}

        <section aria-label="Daftar project">
          {loading ? (
            view === "grid" ? <GridSkeleton items={3} /> : <ListSkeleton rows={4} thumb />
          ) : rows.length === 0 ? (
            <p className="py-10 text-center text-[15px] text-muted-foreground">
              {projects.length ? "Tidak ada project yang cocok." : "Belum ada project."}
            </p>
          ) : view === "grid" ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {rows.map((project) => (
                <AdminGridCard
                  key={project.id}
                  name={project.title}
                  title={project.title}
                  eyebrow={(project.tech_stack || []).slice(0, 3).join(" · ") || "Tanpa tech stack"}
                  description={project.description}
                  cover={project.cover_image}
                  category={project.category}
                  status={project.status}
                  editTo={`/admin/projects/${project.id}/edit`}
                  onDelete={() => handleDelete(project.id)}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col">
              {rows.map((project) => {
                const tech = (project.tech_stack || []).join(", ");
                return (
                  <AdminListRow
                    key={project.id}
                    strong
                    name={project.title}
                    title={project.title}
                    thumb={<ListThumb path={project.cover_image} />}
                    meta={
                      <>
                        {[project.category || "Tanpa kategori", tech].filter(Boolean).join(" · ")}
                        {project.status !== "published" && (
                          <>
                            {" · "}
                            <span aria-hidden="true" className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-sidebar-primary align-middle" />
                            Draft
                          </>
                        )}
                      </>
                    }
                    editTo={`/admin/projects/${project.id}/edit`}
                    onDelete={() => handleDelete(project.id)}
                  />
                );
              })}
            </div>
          )}
        </section>

        {!loading && filtered.length > visible && <ShowMoreButton onClick={() => setVisible((n) => n + PAGE_SIZE)} />}
      </div>
    </AdminLayout>
  );
}
