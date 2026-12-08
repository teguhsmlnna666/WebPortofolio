import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Eye, Save, Trash2 } from "lucide-react";

import ReportBlockEditor from "../../components/admin/ReportBlockEditor";
import Toast from "../../components/ui/Toast";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import AdminLayout from "../../components/admin/AdminLayout";
import { btnDanger, btnOutline, btnPrimary, card, ErrorNote, inputBox, inputPill, Spinner } from "../../components/admin/ui";
import { CoverField, EditorTopBar, Field, SectionCard, StatusSegment, titleInput } from "../../components/admin/editor";
import { REPORT_CATEGORIES } from "../../components/admin/admin-data";

const API_URL = import.meta.env.VITE_API_URL;
const STORAGE_URL = import.meta.env.VITE_STORAGE_URL;

const toCoverUrl = (path) => (path ? (path.startsWith("http") ? path : `${STORAGE_URL}/${path}`) : "");

export default function AdminReportEdit() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [error, setError] = useState("");

  const [coverFile, setCoverFile] = useState(null);
  const [coverPreview, setCoverPreview] = useState("");

  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  // Naik setiap data dimuat ulang, supaya editor blok memakai blok terbaru (ID dari server).
  const [revision, setRevision] = useState(0);

  const token = localStorage.getItem("admin_token");

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const closeToast = useCallback(() => setToast(null), []);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/reports`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengambil data laporan.");
      }

      const foundReport = data.data.find((item) => item.id === Number(id));

      if (!foundReport) {
        throw new Error("Laporan tidak ditemukan.");
      }

      setReport({
        ...foundReport,
        blocks: foundReport.blocks || [],
      });
      setRevision((current) => current + 1);

      setCoverPreview(toCoverUrl(foundReport.cover_image));
      setCoverFile(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, token]);

  useEffect(() => {
    if (!token) {
      navigate("/admin/login", { replace: true });
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect -- memuat data dari API saat halaman dibuka
    fetchReport();
  }, [token, navigate, fetchReport]);

  const refreshReport = async () => {
    await fetchReport();
    showToast("Isi laporan berhasil disimpan.", "success");
  };

  const handleChange = (field, value) => {
    setReport((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleCoverChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) {
      return;
    }

    setCoverFile(file);
    setCoverPreview(URL.createObjectURL(file));
  };

  const handleUploadCover = async () => {
    if (!coverFile) {
      setError("Pilih gambar cover terlebih dahulu.");
      showToast("Pilih gambar cover terlebih dahulu.", "error");
      return;
    }

    setUploadingCover(true);
    setError("");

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

      setCoverPreview(data.data.url);

      setReport((current) => ({
        ...current,
        cover_image: data.data.path,
      }));

      setCoverFile(null);

      showToast("Cover berhasil diupload.", "success");
    } catch (err) {
      setError(err.message);
      showToast(err.message || "Gagal mengupload cover.", "error");
    } finally {
      setUploadingCover(false);
    }
  };

  const handleRemoveCover = () => {
    setCoverFile(null);
    setCoverPreview("");

    setReport((current) => ({
      ...current,
      cover_image: null,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");

    try {
      const requestData = {
        title: report.title,
        slug: report.slug,
        category: report.category,
        week: report.week,
        description: report.description,
        cover_image: report.cover_image || null,
        status: report.status,
      };

      const response = await fetch(`${API_URL}/reports/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(requestData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal menyimpan perubahan laporan.");
      }

      setReport({
        ...data.data,
        blocks: data.data.blocks || [],
      });

      setCoverPreview(toCoverUrl(data.data.cover_image));

      showToast("Laporan berhasil disimpan.", "success");
    } catch (err) {
      setError(err.message);
      showToast(err.message || "Gagal menyimpan perubahan laporan.", "error");
    } finally {
      setSaving(false);
    }
  };

  // Sama dengan hapus di daftar Reports (DELETE /reports/{id}).
  const handleDelete = async () => {
    setConfirmDelete(false);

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

      navigate("/admin/reports", { replace: true });
    } catch (err) {
      showToast(err.message, "error");
    }
  };

  if (loading && !report) {
    return (
      <AdminLayout active="reports" breadcrumb="Edit laporan">
        <Spinner label="Memuat laporan…" />
      </AdminLayout>
    );
  }

  if (error && !report) {
    return (
      <AdminLayout active="reports" breadcrumb="Edit laporan">
        <div className={`${card} mx-auto flex w-full max-w-md flex-col items-center gap-4 p-8 text-center`}>
          <ErrorNote>{error}</ErrorNote>
          <Link to="/admin/reports" className={btnPrimary}>
            <ArrowLeft size={16} />
            Kembali ke Reports
          </Link>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout active="reports" breadcrumb="Edit laporan">
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />

      <ConfirmDialog
        open={confirmDelete}
        title="Hapus Laporan?"
        message="Yakin ingin menghapus laporan ini? Tindakan ini tidak dapat dibatalkan."
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />

      <EditorTopBar backTo="/admin/reports" backLabel="Kembali ke Reports" crumb="Reports / Edit" title={report.title || "Tanpa judul"}>
        {report.slug && (
          <a href={`/reports/${report.slug}`} target="_blank" rel="noreferrer" className={`${btnOutline} h-10 px-4`}>
            <Eye size={16} />
            Pratinjau
          </a>
        )}
        <button type="button" onClick={handleSave} disabled={saving || uploadingCover} className={`${btnPrimary} h-10`}>
          <Save size={16} />
          {saving ? "Menyimpan..." : "Simpan perubahan"}
        </button>
      </EditorTopBar>

      {error && <ErrorNote>{error}</ErrorNote>}

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        {/* Kolom utama */}
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <SectionCard>
            <Field label="Judul" htmlFor="report-title">
              <input
                id="report-title"
                type="text"
                value={report.title || ""}
                onChange={(e) => handleChange("title", e.target.value)}
                placeholder="Judul laporan"
                className={titleInput}
              />
            </Field>
            <Field label="Deskripsi singkat" htmlFor="report-description">
              <textarea
                id="report-description"
                rows={3}
                value={report.description || ""}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Ringkasan 1–2 kalimat yang tampil di kartu laporan"
                className={`${inputBox} resize-y leading-6`}
              />
            </Field>
          </SectionCard>

          <section className={`${card} p-5 sm:p-6`} aria-label="Konten laporan">
            <ReportBlockEditor key={revision} reportId={report.id} initialBlocks={report.blocks} onSaved={refreshReport} />
          </section>
        </div>

        {/* Kolom samping */}
        <aside className="flex w-full flex-col gap-4 xl:sticky xl:top-[84px] xl:w-[340px] xl:shrink-0">
          <StatusSegment value={report.status} onChange={(value) => handleChange("status", value)} />

          <SectionCard title="Detail">
            <Field label="Slug" htmlFor="report-slug">
              <input
                id="report-slug"
                type="text"
                value={report.slug || ""}
                onChange={(e) => handleChange("slug", e.target.value)}
                placeholder="praktikum-pekan-1"
                className={`${inputPill} font-mono text-[13px]`}
              />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Kategori" htmlFor="report-category">
                <input
                  id="report-category"
                  type="text"
                  list="report-categories"
                  value={report.category || ""}
                  onChange={(e) => handleChange("category", e.target.value)}
                  placeholder="Mobile"
                  className={inputPill}
                />
              </Field>
              <Field label="Pekan" htmlFor="report-week">
                <input
                  id="report-week"
                  type="text"
                  value={report.week || ""}
                  onChange={(e) => handleChange("week", e.target.value)}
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
            saved={Boolean(report.cover_image)}
            uploading={uploadingCover}
            onPick={handleCoverChange}
            onUpload={handleUploadCover}
            onRemove={handleRemoveCover}
          />

          <button type="button" onClick={() => setConfirmDelete(true)} className={`${btnDanger} w-full`}>
            <Trash2 size={16} />
            Hapus laporan
          </button>
        </aside>
      </div>
    </AdminLayout>
  );
}
