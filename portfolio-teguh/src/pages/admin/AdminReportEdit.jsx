import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

import ReportBlockEditor from "../../components/admin/ReportBlockEditor";
import Toast from "../../components/ui/Toast";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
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
const STORAGE_URL = import.meta.env.VITE_STORAGE_URL;

const toCoverUrl = (path) => (path ? (path.startsWith("http") ? path : `${STORAGE_URL}/${path}`) : "");

const timeLabel = (date) => date.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

// Desain: design-ref/admin/ReportEditor.dc.html (versi 2), mode fokus tanpa sidebar.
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

  // Status simpan di top bar.
  const [dirty, setDirty] = useState(false);
  const [savingAll, setSavingAll] = useState(false);
  const [savedAt, setSavedAt] = useState(null);
  const blockEditorRef = useRef(null);

  const token = localStorage.getItem("admin_token");

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const closeToast = useCallback(() => setToast(null), []);
  const markDirty = useCallback(() => setDirty(true), []);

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
  };

  const handleChange = (field, value) => {
    setDirty(true);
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

  const handleSave = async ({ silent = false } = {}) => {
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

      if (!silent) showToast("Laporan berhasil disimpan.", "success");

      return true;
    } catch (err) {
      setError(err.message);
      showToast(err.message || "Gagal menyimpan perubahan laporan.", "error");

      return false;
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

  /*
   * Satu tombol "Simpan": detail laporan (PUT /reports/{id}) lalu isi blok
   * (alur simpan blok yang sama seperti tombol "Simpan konten" sebelumnya).
   */
  const handleSaveAll = async () => {
    if (savingAll) return;
    setSavingAll(true);

    const detailSaved = await handleSave({ silent: true });
    const blocksSaved = detailSaved ? await blockEditorRef.current?.save() : false;

    if (detailSaved && blocksSaved !== false) {
      setDirty(false);
      setSavedAt(new Date());
    }

    setSavingAll(false);
  };

  // Ctrl/⌘ + S untuk menyimpan; peringatan saat menutup tab dengan perubahan belum disimpan.
  const saveRef = useRef(handleSaveAll);
  useEffect(() => {
    saveRef.current = handleSaveAll;
  });

  useEffect(() => {
    const onKey = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
        event.preventDefault();
        saveRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!dirty) return undefined;
    const onBeforeUnload = (event) => event.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  const busy = saving || savingAll;
  const status = busy
    ? "Menyimpan…"
    : dirty
      ? "Perubahan belum disimpan"
      : savedAt
        ? `Tersimpan · ${timeLabel(savedAt)}`
        : "Semua perubahan tersimpan";

  if ((loading && !report) || (error && !report)) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <header className="flex h-[68px] items-center border-b border-[#f1f3f4] px-4 dark:border-sidebar-border sm:px-7">
          <Link to="/admin/reports" className="flex items-center gap-2.5 text-sm text-muted-foreground hover:text-foreground">
            <ArrowLeft size={18} aria-hidden="true" />
            Laporan
          </Link>
        </header>
        <main className="mx-auto flex w-full max-w-[680px] flex-1 flex-col gap-4 px-5 pt-16">
          {error ? (
            <ErrorNote>{error}</ErrorNote>
          ) : (
            <div role="status" aria-label="Memuat laporan" className="flex flex-col gap-4">
              <span className="h-10 w-3/4 animate-pulse rounded-xl bg-[#f1f3f4] dark:bg-white/[0.06]" />
              <span className="h-5 w-1/2 animate-pulse rounded-full bg-[#f1f3f4] dark:bg-white/[0.06]" />
            </div>
          )}
        </main>
      </div>
    );
  }

  const settings = (
    <>
      <SettingsStatus value={report.status} onChange={(value) => handleChange("status", value)} />

      <div className="grid grid-cols-2 gap-3">
        <SettingsField label="Kategori" htmlFor="report-category">
          <input
            id="report-category"
            type="text"
            list="report-categories"
            value={report.category || ""}
            onChange={(e) => handleChange("category", e.target.value)}
            placeholder="Mobile"
            className={settingsInput}
          />
        </SettingsField>
        <SettingsField label="Pekan" htmlFor="report-week">
          <input
            id="report-week"
            type="text"
            inputMode="numeric"
            value={report.week || ""}
            onChange={(e) => handleChange("week", e.target.value)}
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

      <SettingsAdvanced slug={report.slug} onSlugChange={(value) => handleChange("slug", value)} />

      <div className="flex-1" />

      <button
        type="button"
        onClick={() => setConfirmDelete(true)}
        className="self-start text-sm text-destructive transition-colors hover:underline"
      >
        Hapus laporan
      </button>
    </>
  );

  return (
    <>
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />

      <ConfirmDialog
        open={confirmDelete}
        title="Hapus laporan?"
        message="Yakin ingin menghapus laporan ini? Tindakan ini tidak dapat dibatalkan."
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
      />

      <FocusEditorShell
        backTo="/admin/reports"
        backLabel="Laporan"
        status={status}
        previewHref={report.slug && report.status === "published" ? `/reports/${report.slug}` : undefined}
        saveButton={<SaveButton onClick={handleSaveAll} saving={busy} disabled={uploadingCover} />}
        settings={settings}
      >
        {error && <ErrorNote>{error}</ErrorNote>}

        <TitleField value={report.title || ""} onChange={(value) => handleChange("title", value)} />
        <DescriptionField value={report.description || ""} onChange={(value) => handleChange("description", value)} />
        <EditorDivider />

        <ReportBlockEditor
          key={revision}
          ref={blockEditorRef}
          reportId={report.id}
          initialBlocks={report.blocks}
          onSaved={refreshReport}
          onDirty={markDirty}
          hideSaveBar
        />
      </FocusEditorShell>
    </>
  );
}
