import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";

import Toast from "../../components/ui/Toast";
import { ErrorNote } from "../../components/admin/ui";
import {
  DescriptionField,
  EditorDivider,
  FocusEditorShell,
  SaveButton,
  SettingsAdvanced,
  SettingsCover,
  SettingsField,
  SettingsStatus,
  TitleField,
  settingsInput,
} from "../../components/admin/editor";
import { REPORT_CATEGORIES } from "../../components/admin/admin-data";

const API_URL = import.meta.env.VITE_API_URL;

// Desain: design-ref/admin/ReportEditor.dc.html (versi 2). Blok isi ditambahkan setelah laporan dibuat.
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

  const settings = (
    <>
      <SettingsStatus value={form.status} onChange={(value) => setField("status", value)} />

      <div className="grid grid-cols-2 gap-3">
        <SettingsField label="Kategori" htmlFor="report-category">
          <input
            id="report-category"
            name="category"
            type="text"
            list="report-categories"
            value={form.category}
            onChange={handleChange}
            placeholder="Mobile"
            className={settingsInput}
          />
        </SettingsField>
        <SettingsField label="Pekan" htmlFor="report-week">
          <input
            id="report-week"
            name="week"
            type="text"
            inputMode="numeric"
            value={form.week}
            onChange={handleChange}
            placeholder="1"
            className={settingsInput}
          />
        </SettingsField>
      </div>
      <datalist id="report-categories">
        {REPORT_CATEGORIES.map((category) => (
          <option key={category} value={category} />
        ))}
      </datalist>

      <SettingsCover
        preview={coverPreview}
        pendingFile={coverFile}
        uploading={uploadingCover}
        onPick={handleCoverChange}
        onUpload={handleUploadCover}
        onRemove={handleRemoveCover}
      />

      <SettingsAdvanced slug={form.slug} onSlugChange={(value) => setField("slug", value)} />
    </>
  );

  return (
    <>
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />

      <FocusEditorShell
        backTo="/admin/reports"
        backLabel="Reports"
        status={loading ? "Menyimpan…" : "Belum disimpan"}
        saveButton={
          <SaveButton type="submit" form="report-create-form" saving={loading} disabled={uploadingCover} />
        }
        settings={settings}
      >
        {error && <ErrorNote>{error}</ErrorNote>}

        <form id="report-create-form" onSubmit={handleSubmit} className="flex flex-col gap-[22px]">
          <TitleField
            value={form.title}
            onChange={(value) => setField("title", value)}
            required
            autoFocus
            onKeyDown={(event) => {
              // Enter di judul langsung pindah ke deskripsi, bukan baris baru.
              if (event.key === "Enter") event.preventDefault();
            }}
          />
          <DescriptionField value={form.description} onChange={(value) => setField("description", value)} />
        </form>
        <EditorDivider />

        <p className="text-[17px] leading-[1.75] text-[#9aa0a6]">
          Simpan laporan dulu, lalu isi laporan (teks, gambar, kode, dan lainnya) bisa ditambahkan di sini.
        </p>
      </FocusEditorShell>
    </>
  );
}
