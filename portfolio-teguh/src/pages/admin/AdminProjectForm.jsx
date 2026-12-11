import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ErrorNote } from "../../components/admin/ui";
import {
  DescriptionField,
  EditorDivider,
  FocusEditorPlaceholder,
  FocusEditorShell,
  SaveButton,
  SettingsCover,
  SettingsField,
  SettingsSelect,
  SettingsStatus,
  TitleField,
  settingsInput,
} from "../../components/admin/editor";
import { PROJECT_CATEGORIES } from "../../components/admin/admin-data";

const API_URL = import.meta.env.VITE_API_URL;
const STORAGE_URL = import.meta.env.VITE_STORAGE_URL;

// Form project versi 2: pola editor laporan (kolom utama + panel Pengaturan), tanpa sidebar.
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
  const [dirty, setDirty] = useState(false);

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

  // Tanda "belum disimpan" untuk status di top bar (logika simpan tidak berubah).
  const change = (event) => {
    setDirty(true);
    handleChange(event);
  };
  const changeField = (name, value) => {
    setDirty(true);
    setField(name, value);
  };

  const techList = form.tech_stack
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  if (loading || (isEdit && error && !form.title)) {
    return (
      <FocusEditorPlaceholder backTo="/admin/projects" backLabel="Projects" error={loading ? "" : error} label="Memuat project" />
    );
  }

  const status = saving
    ? "Menyimpan…"
    : success
      ? success
      : dirty
        ? "Perubahan belum disimpan"
        : isEdit
          ? "Semua perubahan tersimpan"
          : "Belum disimpan";

  const settings = (
    <>
      <SettingsStatus value={form.status} onChange={(value) => changeField("status", value)} />

      <SettingsField label="Kategori" htmlFor="category">
        <SettingsSelect id="category" name="category" value={form.category} onChange={change}>
          {PROJECT_CATEGORIES.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </SettingsSelect>
      </SettingsField>

      <SettingsCover
        preview={coverPreview}
        pendingFile={coverFile}
        uploading={uploadingCover}
        onPick={(event) => {
          setDirty(true);
          handleCoverChange(event);
        }}
        onUpload={handleUploadCover}
        onRemove={() => {
          setDirty(true);
          handleRemoveCover();
        }}
      />
    </>
  );

  return (
    <FocusEditorShell
      backTo="/admin/projects"
      backLabel="Projects"
      status={status}
      saveButton={
        <SaveButton
          type="submit"
          form="project-form"
          saving={saving}
          disabled={uploadingCover}
          label={isEdit ? "Simpan" : "Tambah project"}
        />
      }
      settings={settings}
    >
      {error && <ErrorNote>{error}</ErrorNote>}

      <form id="project-form" onSubmit={handleSubmit} className="flex flex-col gap-[22px]">
        <TitleField
          name="title"
          value={form.title}
          onChange={(value) => changeField("title", value)}
          placeholder="Nama project"
          autoFocus={!isEdit}
          onKeyDown={(event) => {
            if (event.key === "Enter") event.preventDefault();
          }}
        />
        <DescriptionField
          value={form.description}
          onChange={(value) => changeField("description", value)}
          placeholder="Jelaskan project secara singkat…"
        />
        <EditorDivider />

        <section aria-labelledby="project-tech" className="flex flex-col gap-5">
          <h2 id="project-tech" className="text-[15px] font-semibold">
            Teknologi & tautan
          </h2>

          <SettingsField label="Tech stack" htmlFor="tech_stack">
            <input
              id="tech_stack"
              name="tech_stack"
              type="text"
              value={form.tech_stack}
              onChange={change}
              placeholder="React, Laravel, Tailwind CSS"
              aria-describedby="tech_stack-hint"
              className={settingsInput}
            />
            <span id="tech_stack-hint" className="text-xs text-[#9aa0a6]">
              Pisahkan setiap teknologi dengan koma.
            </span>
          </SettingsField>
          {techList.length > 0 && (
            <ul className="-mt-2 flex flex-wrap gap-1.5" aria-label="Pratinjau tech stack">
              {techList.map((tech, index) => (
                <li
                  key={`${tech}-${index}`}
                  className="rounded-full bg-[#f1f3f4] px-3 py-1 text-[13px] text-sidebar-foreground dark:bg-white/[0.08]"
                >
                  {tech}
                </li>
              ))}
            </ul>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <SettingsField label="GitHub URL" htmlFor="github_url">
              <input
                id="github_url"
                name="github_url"
                type="url"
                value={form.github_url}
                onChange={change}
                placeholder="https://github.com/username/project"
                className={settingsInput}
              />
            </SettingsField>
            <SettingsField label="Demo URL" htmlFor="demo_url">
              <input
                id="demo_url"
                name="demo_url"
                type="url"
                value={form.demo_url}
                onChange={change}
                placeholder="https://example.com"
                className={settingsInput}
              />
            </SettingsField>
          </div>
        </section>
      </form>
    </FocusEditorShell>
  );
}

export default AdminProjectForm;
