import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Check, Save } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import { btnOutline, btnPrimary, card, CategoryChip, ErrorNote, inputBox, inputPill, Spinner } from "../../components/admin/ui";
import { CoverField, EditorTopBar, Field, SectionCard, StatusSegment, titleInput } from "../../components/admin/editor";
import { PROJECT_CATEGORIES } from "../../components/admin/admin-data";
import MorphSelect, {
  MorphSelectContent,
  MorphSelectItem,
  MorphSelectTrigger,
  MorphSelectValue,
} from "../../components/ui/select-morph";

const API_URL = import.meta.env.VITE_API_URL;
const STORAGE_URL = import.meta.env.VITE_STORAGE_URL;

function AdminProjectForm() {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEdit = Boolean(id);

  const token = localStorage.getItem("admin_token");

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [coverPreview, setCoverPreview] = useState("");
  const [coverFile, setCoverFile] = useState(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "Web",
    status: "draft",
    tech_stack: "",
    github_url: "",
    demo_url: "",
    cover_image: "",
  });

  /*
  |--------------------------------------------------------------------------
  | Authentication
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!token) {
      navigate("/admin/login");
    }
  }, [token, navigate]);

  /*
  |--------------------------------------------------------------------------
  | Fetch Project Untuk Edit
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!isEdit || !token) {
      return;
    }

    const fetchProject = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/admin/projects/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Gagal mengambil data project.");
        }

        const project = result.data;

        setForm({
          title: project.title || "",
          description: project.description || "",
          category: project.category || "Web",
          status: project.status || "draft",
          tech_stack: Array.isArray(project.tech_stack) ? project.tech_stack.join(", ") : "",
          github_url: project.github_url || "",
          demo_url: project.demo_url || "",
          cover_image: project.cover_image || "",
        });

        if (project.cover_image) {
          setCoverPreview(`${STORAGE_URL}/${project.cover_image}`);
        }
      } catch (err) {
        console.error("Gagal mengambil project:", err);
        setError(err.message || "Gagal mengambil data project.");
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id, isEdit, token]);

  /*
  |--------------------------------------------------------------------------
  | Theme
  |--------------------------------------------------------------------------
  */

  /*
  |--------------------------------------------------------------------------
  | Logout
  |--------------------------------------------------------------------------
  */

  /*
  |--------------------------------------------------------------------------
  | Form Input
  |--------------------------------------------------------------------------
  */

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  /*
  |--------------------------------------------------------------------------
  | Cover Image
  |--------------------------------------------------------------------------
  */

  const handleCoverChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) {
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Format gambar harus JPG, JPEG, PNG, atau WEBP.");

      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Ukuran gambar maksimal 5 MB.");

      event.target.value = "";
      return;
    }

    setError("");
    setSuccess("");

    setCoverFile(file);

    const previewUrl = URL.createObjectURL(file);

    setCoverPreview(previewUrl);

    /*
     * Karena gambar baru belum diupload,
     * path cover_image dikosongkan terlebih dahulu.
     */
    setForm((prev) => ({
      ...prev,
      cover_image: "",
    }));
  };

  /*
  |--------------------------------------------------------------------------
  | Upload Cover
  |--------------------------------------------------------------------------
  */

  const handleUploadCover = async () => {
    if (!coverFile) {
      setError("Silakan pilih gambar terlebih dahulu.");
      return;
    }

    try {
      setUploadingCover(true);
      setError("");
      setSuccess("");

      const uploadData = new FormData();

      uploadData.append("image", coverFile);

      const response = await fetch(`${API_URL}/upload/cover`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: uploadData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gagal mengupload cover.");
      }

      /*
       * Menyesuaikan kemungkinan response:
       *
       * {
       *   success: true,
       *   data: {
       *      path: "projects/covers/..."
       *   }
       * }
       *
       * atau:
       *
       * {
       *   success: true,
       *   data: "projects/covers/..."
       * }
       */

      const uploadedPath = result?.data?.path || result?.data?.cover_image || result?.data?.url || result?.data;

      if (!uploadedPath) {
        throw new Error("Path gambar tidak ditemukan dari response upload.");
      }

      setForm((prev) => ({
        ...prev,
        cover_image: uploadedPath,
      }));

      setCoverFile(null);
      setSuccess("Cover berhasil diupload.");
    } catch (err) {
      console.error("Upload cover error:", err);
      setError(err.message || "Gagal mengupload cover.");
    } finally {
      setUploadingCover(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Remove Cover
  |--------------------------------------------------------------------------
  */

  const handleRemoveCover = () => {
    setCoverPreview("");
    setCoverFile(null);

    setForm((prev) => ({
      ...prev,
      cover_image: "",
    }));

    setSuccess("");
    setError("");
  };

  /*
  |--------------------------------------------------------------------------
  | Submit
  |--------------------------------------------------------------------------
  */

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Judul project wajib diisi.");
      return;
    }

    /*
     * Jika ada gambar baru yang sudah dipilih tetapi belum
     * diupload melalui tombol Upload Cover, upload dahulu.
     */
    if (coverFile && !form.cover_image) {
      setError("Silakan klik tombol Upload Cover terlebih dahulu.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const formData = new FormData();

      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("category", form.category);
      formData.append("status", form.status);

      /*
       * tech_stack dikirim sebagai array.
       */
      const techStack = form.tech_stack
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      techStack.forEach((tech) => {
        formData.append("tech_stack[]", tech);
      });

      if (form.github_url.trim()) {
        formData.append("github_url", form.github_url.trim());
      }

      if (form.demo_url.trim()) {
        formData.append("demo_url", form.demo_url.trim());
      }

      /*
       * Jika cover sudah melalui endpoint upload/cover,
       * kirim path hasil upload.
       */
      if (form.cover_image) {
        formData.append("cover_image", form.cover_image);
      }

      let url = `${API_URL}/projects`;
      let method = "POST";

      if (isEdit) {
        url = `${API_URL}/projects/${id}`;

        /*
         * Laravel menerima PUT melalui method spoofing
         * ketika menggunakan multipart/form-data.
         */
        formData.append("_method", "PUT");
      }

      const response = await fetch(url, {
        method,
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        /*
         * Laravel validation error
         */
        if (result.errors) {
          const firstError = Object.values(result.errors)?.[0]?.[0];

          throw new Error(firstError || "Data project tidak valid.");
        }

        throw new Error(result.message || "Gagal menyimpan project.");
      }

      setSuccess(isEdit ? "Project berhasil diperbarui." : "Project berhasil ditambahkan.");

      setTimeout(() => {
        navigate("/admin/projects");
      }, 700);
    } catch (err) {
      console.error("Submit project error:", err);

      setError(err.message || "Gagal menyimpan project.");
    } finally {
      setSaving(false);
    }
  };

  const setField = (name, value) => handleChange({ target: { name, value } });

  const techList = form.tech_stack
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  const breadcrumb = isEdit ? "Edit project" : "Tambah project";

  if (loading) {
    return (
      <AdminLayout active="projects" breadcrumb={breadcrumb}>
        <Spinner label="Memuat project…" />
      </AdminLayout>
    );
  }

  if (isEdit && error && !form.title) {
    return (
      <AdminLayout active="projects" breadcrumb={breadcrumb}>
        <div className={`${card} mx-auto flex w-full max-w-md flex-col items-center gap-4 p-8 text-center`}>
          <ErrorNote>{error}</ErrorNote>
          <Link to="/admin/projects" className={btnPrimary}>
            <ArrowLeft size={16} />
            Kembali ke Projects
          </Link>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout active="projects" breadcrumb={breadcrumb}>
      <EditorTopBar
        backTo="/admin/projects"
        backLabel="Kembali ke Projects"
        crumb={isEdit ? "Projects / Edit" : "Projects / Baru"}
        title={form.title || (isEdit ? "Tanpa judul" : "Project baru")}
      >
        <Link to="/admin/projects" className={`${btnOutline} h-10 px-4`}>
          Batal
        </Link>
        <button type="submit" form="project-form" disabled={saving || uploadingCover} className={`${btnPrimary} h-10`}>
          <Save size={16} />
          {saving ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Tambah project"}
        </button>
      </EditorTopBar>

      {error && <ErrorNote>{error}</ErrorNote>}

      {success && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-2xl bg-[#e6f4ea] px-4 py-3 text-sm font-medium text-[#137333] dark:bg-[#81c995]/15 dark:text-[#81c995]"
        >
          <Check size={16} />
          {success}
        </div>
      )}

      <form id="project-form" onSubmit={handleSubmit} className="flex flex-col gap-6 xl:flex-row xl:items-start">
        {/* Kolom utama */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <SectionCard>
            <Field label="Judul" htmlFor="title">
              <input
                id="title"
                name="title"
                type="text"
                value={form.title}
                onChange={handleChange}
                placeholder="Contoh: Expense Tracker"
                className={titleInput}
              />
            </Field>
            <Field label="Deskripsi" htmlFor="description">
              <textarea
                id="description"
                name="description"
                rows={5}
                value={form.description}
                onChange={handleChange}
                placeholder="Jelaskan project secara singkat..."
                className={`${inputBox} resize-y leading-6`}
              />
            </Field>
          </SectionCard>

          <SectionCard title="Teknologi & tautan">
            <Field label="Tech stack" htmlFor="tech_stack" hint="Pisahkan setiap teknologi menggunakan koma.">
              <input
                id="tech_stack"
                name="tech_stack"
                type="text"
                value={form.tech_stack}
                onChange={handleChange}
                placeholder="React, Laravel, Tailwind CSS"
                className={inputPill}
              />
            </Field>
            {techList.length > 0 && (
              <div className="flex flex-wrap gap-1.5" aria-label="Pratinjau tech stack">
                {techList.map((tech, index) => (
                  <CategoryChip key={`${tech}-${index}`} tone="surface">
                    {tech}
                  </CategoryChip>
                ))}
              </div>
            )}
            <div className="grid gap-3.5 md:grid-cols-2">
              <Field label="GitHub URL" htmlFor="github_url">
                <input
                  id="github_url"
                  name="github_url"
                  type="url"
                  value={form.github_url}
                  onChange={handleChange}
                  placeholder="https://github.com/username/project"
                  className={inputPill}
                />
              </Field>
              <Field label="Demo URL" htmlFor="demo_url">
                <input
                  id="demo_url"
                  name="demo_url"
                  type="url"
                  value={form.demo_url}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  className={inputPill}
                />
              </Field>
            </div>
          </SectionCard>
        </div>

        {/* Kolom samping */}
        <aside className="flex w-full flex-col gap-4 xl:sticky xl:top-[84px] xl:w-[340px] xl:shrink-0">
          <StatusSegment value={form.status} onChange={(value) => setField("status", value)} />

          <SectionCard title="Detail">
            <Field label="Kategori" htmlFor="category">
              <MorphSelect
                id="category"
                value={form.category}
                onValueChange={(value) => setField("category", value)}
                triggerRadius={22}
                panelRadius={18}
                className="w-full"
              >
                <MorphSelectTrigger className="h-11 py-0 px-4">
                  <MorphSelectValue placeholder="Pilih kategori" />
                </MorphSelectTrigger>
                <MorphSelectContent>
                  {PROJECT_CATEGORIES.map((category) => (
                    <MorphSelectItem key={category} value={category}>
                      {category}
                    </MorphSelectItem>
                  ))}
                </MorphSelectContent>
              </MorphSelect>
            </Field>
          </SectionCard>

          <CoverField
            preview={coverPreview}
            pendingFile={coverFile}
            saved={Boolean(form.cover_image)}
            uploading={uploadingCover}
            onPick={handleCoverChange}
            onUpload={handleUploadCover}
            onRemove={handleRemoveCover}
          />
        </aside>
      </form>
    </AdminLayout>
  );
}

export default AdminProjectForm;
