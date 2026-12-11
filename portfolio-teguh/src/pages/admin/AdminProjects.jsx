import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ImageIcon, Plus } from "lucide-react";

import Toast from "../../components/ui/Toast";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import AdminLayout from "../../components/admin/AdminLayout";
import { ErrorNote, btnPrimary } from "../../components/admin/ui";
import { AdminListRow, ListSkeleton, ShowMoreButton } from "../../components/admin/list";

const API_URL = import.meta.env.VITE_API_URL;
const STORAGE_URL = import.meta.env.VITE_STORAGE_URL;
const PAGE_SIZE = 8;

// Desain: design-ref/admin/Projects.dc.html (versi 2).

// Thumbnail cover 88×60 radius 12; placeholder biru muda bila kosong / gagal dimuat.
function Thumb({ project }) {
  const [failed, setFailed] = useState(false);

  return (
    <span className="flex h-[60px] w-[88px] shrink-0 items-center justify-center overflow-hidden rounded-xl bg-card text-[#4e7a8c] dark:text-muted-foreground">
      {project.cover_image && !failed ? (
        <img
          src={`${STORAGE_URL}/${project.cover_image}`}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <ImageIcon size={20} strokeWidth={1.5} aria-hidden="true" />
      )}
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

  const rows = projects.slice(0, visible);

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

      <div className="mx-auto flex w-full max-w-[860px] flex-col gap-8 lg:gap-10">
        <header className="flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-col gap-2">
            <h1 className="text-[32px] font-bold leading-[1.1] tracking-[-0.03em] sm:text-[40px]">Project</h1>
            <span className="text-[15px] text-[#80868b]">
              {loading ? "Memuat…" : `${projects.length} project · tampil di halaman Projects`}
            </span>
          </div>
          <Link to="/admin/projects/create" className={`${btnPrimary} h-[46px] px-[22px] text-[15px]`}>
            <Plus size={16} aria-hidden="true" />
            Tambah project
          </Link>
        </header>

        {error && <ErrorNote>{error}</ErrorNote>}

        <section aria-label="Daftar project" className="flex flex-col">
          {loading ? (
            <ListSkeleton rows={4} thumb />
          ) : rows.length === 0 ? (
            <p className="py-10 text-center text-[15px] text-muted-foreground">Belum ada project.</p>
          ) : (
            rows.map((project) => {
              const tech = (project.tech_stack || []).join(", ");
              return (
                <AdminListRow
                  key={project.id}
                  strong
                  name={project.title}
                  title={project.title}
                  thumb={<Thumb project={project} />}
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
            })
          )}
        </section>

        {!loading && projects.length > visible && <ShowMoreButton onClick={() => setVisible((n) => n + PAGE_SIZE)} />}
      </div>
    </AdminLayout>
  );
}
