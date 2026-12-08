import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FileText, Plus } from "lucide-react";

import Toast from "../../components/ui/Toast";
import AdminLayout from "../../components/admin/AdminLayout";
import { btnOutline, btnPrimary, card, ErrorNote, inputBox, inputPill } from "../../components/admin/ui";
import { CoverField, EditorTopBar, Field, SectionCard, StatusSegment, titleInput } from "../../components/admin/editor";
import { REPORT_CATEGORIES } from "../../components/admin/admin-data";

const API_URL = import.meta.env.VITE_API_URL;

export default function AdminReportCreate() {
  const navigate = useNavigate();

  const token = localStorage.getItem("admin_token");

  const [form, setForm] = useState({
    title: "",
    slug: "",
    category: "",
    week: "",
    description: "",
    cover_image: "",
    status: "draft",
  });

  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState("");

  const [loading, setLoading] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [error, setError] = useState("");

  const [toast, setToast] = useState(null);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const closeToast = useCallback(() => setToast(null), []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    setCoverFile(file);

    const previewUrl = URL.createObjectURL(file);
    setCoverPreview(previewUrl);

    setForm((current) => ({
      ...current,
      cover_image: "",
    }));

    setError("");
  };

  const handleUploadCover = async () => {
    if (!coverFile) {
      setError("Pilih gambar cover terlebih dahulu.");
      showToast("Pilih gambar cover terlebih dahulu.", "error");
      return;
    }

    setError("");
    setUploadingCover(true);

    try {
      const formData = new FormData();

      formData.append("image", coverFile);

      const response = await fetch(`${API_URL}/upload/cover`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengupload cover.");
      }

      setForm((current) => ({
        ...current,
        cover_image: data.data.path,
      }));

      setCoverPreview(data.data.url);
      setCoverFile(null);

      showToast("Cover berhasil diupload.", "success");
    } catch (err) {
      setError(err.message || "Gagal mengupload cover.");
      showToast(err.message || "Gagal mengupload cover.", "error");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleRemoveCover = () => {
    setCoverFile(null);
    setCoverPreview("");

    setForm((current) => ({
      ...current,
      cover_image: "",
    }));

    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (coverFile && !form.cover_image) {
      const message = 'Cover sudah dipilih tetapi belum diupload. Klik "Upload Cover" terlebih dahulu.';

      setError(message);
      showToast("Upload cover terlebih dahulu.", "error");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/reports`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          ...form,
          blocks: [],
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal membuat laporan.");
      }

      showToast("Laporan berhasil dibuat.", "success");

      navigate(`/admin/reports/${data.data.id}/edit`);
    } catch (err) {
      setError(err.message || "Gagal membuat laporan.");
      showToast(err.message || "Gagal membuat laporan.", "error");
    } finally {
      setLoading(false);
    }
  };

  const setField = (name, value) => handleChange({ target: { name, value } });

  return (
    <AdminLayout active="reports" breadcrumb="Tambah laporan">
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />

      <EditorTopBar backTo="/admin/reports" backLabel="Kembali ke Reports" crumb="Reports / Baru" title={form.title || "Laporan baru"}>
        <Link to="/admin/reports" className={`${btnOutline} h-10 px-4`}>
          Batal
        </Link>
        <button type="submit" form="report-create-form" disabled={loading || uploadingCover} className={`${btnPrimary} h-10`}>
          <Plus size={16} />
          {loading ? "Menyimpan..." : "Buat laporan"}
        </button>
      </EditorTopBar>

      {error && <ErrorNote>{error}</ErrorNote>}

      <form id="report-create-form" onSubmit={handleSubmit} className="flex flex-col gap-6 xl:flex-row xl:items-start">
        {/* Kolom utama */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <SectionCard>
            <Field label="Judul" htmlFor="report-title">
              <input
                id="report-title"
                type="text"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="Contoh: Praktikum Deep Learning"
                required
                className={titleInput}
              />
            </Field>
            <Field label="Deskripsi singkat" htmlFor="report-description">
              <textarea
                id="report-description"
                name="description"
                rows={3}
                value={form.description}
                onChange={handleChange}
                placeholder="Ringkasan 1–2 kalimat yang tampil di kartu laporan"
                className={`${inputBox} resize-y leading-6`}
              />
            </Field>
          </SectionCard>

          <section className={`${card} flex flex-col gap-3 p-5 sm:p-6`} aria-label="Konten laporan">
            <h2 className="text-[17px] font-bold">Konten</h2>
            <div className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border border-dashed border-border/40 bg-card px-6 py-10 text-center">
              <FileText size={24} className="text-border dark:text-muted-foreground" />
              <p className="mt-1 text-sm font-semibold">Blok konten ditambahkan setelah laporan dibuat.</p>
              <p className="text-[13px] text-muted-foreground">Klik “Buat laporan”, lalu kamu langsung diarahkan ke editor.</p>
            </div>
          </section>
        </div>

        {/* Kolom samping */}
        <aside className="flex w-full flex-col gap-4 xl:sticky xl:top-[84px] xl:w-[340px] xl:shrink-0">
          <StatusSegment value={form.status} onChange={(value) => setField("status", value)} />

          <SectionCard title="Detail">
            <Field label="Slug" htmlFor="report-slug" hint="Kosongkan jika ingin dibuat otomatis.">
              <input
                id="report-slug"
                type="text"
                name="slug"
                value={form.slug}
                onChange={handleChange}
                placeholder="praktikum-deep-learning"
                className={`${inputPill} font-mono text-[13px]`}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Kategori" htmlFor="report-category">
                <input
                  id="report-category"
                  type="text"
                  name="category"
                  list="report-categories"
                  value={form.category}
                  onChange={handleChange}
                  placeholder="Mobile"
                  required
                  className={inputPill}
                />
              </Field>
              <Field label="Pekan" htmlFor="report-week">
                <input
                  id="report-week"
                  type="text"
                  name="week"
                  value={form.week}
                  onChange={handleChange}
                  placeholder="Pekan 1"
                  className={inputPill}
                />
              </Field>
            </div>
            <datalist id="report-categories">
              {REPORT_CATEGORIES.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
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
