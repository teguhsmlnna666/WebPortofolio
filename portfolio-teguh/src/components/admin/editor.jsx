/*
 * Potongan bersama untuk layar editor (design-ref/admin/ReportEditor.dc.html):
 * bar atas lengket, segmen status, kolom cover, dan kartu bagian.
 */
import { useEffect, useState, useSyncExternalStore } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, ChevronDown, Image as ImageIcon, SlidersHorizontal, Upload, X } from "lucide-react";

import { card, cardTint, labelText } from "./ui";

export function EditorTopBar({ backTo, backLabel, crumb, title, children }) {
  return (
    <div className="sticky top-[65px] z-20 -mx-5 -mt-3 flex flex-wrap items-center justify-between gap-3 border-b border-sidebar-border bg-sidebar/90 px-5 py-3 backdrop-blur-md sm:-mx-8 sm:px-8 lg:top-0 lg:-mx-10 lg:px-10">
      <div className="flex min-w-0 items-center gap-3.5">
        <Link
          to={backTo}
          aria-label={backLabel}
          className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-border/35 bg-background transition hover:border-sidebar-primary/60 hover:text-sidebar-primary"
        >
          <ArrowLeft size={16} />
        </Link>
        <div className="flex min-w-0 flex-col">
          <span className="text-xs text-muted-foreground">{crumb}</span>
          <span className="truncate text-base font-bold">{title}</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2.5">{children}</div>
    </div>
  );
}

export function SectionCard({ title, aside, className = "", children }) {
  return (
    <section className={`${card} flex flex-col gap-3.5 p-5 sm:p-6 ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[15px] font-bold">{title}</h2>
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

export function StatusSegment({ value, onChange }) {
  const options = [
    { value: "published", label: "Published" },
    { value: "draft", label: "Draft" },
  ];

  return (
    <section className={`${cardTint} flex flex-col gap-3 p-5`}>
      <h2 className="text-[15px] font-bold">Publikasi</h2>
      <div role="radiogroup" aria-label="Status" className="flex gap-1 rounded-full border border-border/20 bg-background p-1">
        {options.map((option) => {
          const on = (value || "draft") === option.value;
          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(option.value)}
              className={`h-[34px] flex-1 rounded-full text-[13px] font-semibold transition ${
                on ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      <p className="text-[13px] leading-5 text-muted-foreground">
        {(value || "draft") === "published"
          ? "Tampil di halaman publik setelah disimpan."
          : "Hanya terlihat di admin sampai dipublikasikan."}
      </p>
    </section>
  );
}

export function CoverField({ preview, pendingFile, saved, uploading, onPick, onUpload, onRemove }) {
  // Cover yang filenya tidak ada di server tampil sebagai placeholder, bukan ikon gambar rusak.
  const [brokenSrc, setBrokenSrc] = useState("");

  const picker = (label, className) => (
    <label className={className}>
      <ImageIcon size={15} />
      {label}
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPick} className="sr-only" />
    </label>
  );

  return (
    <SectionCard title="Cover">
      {!preview ? (
        <label className="flex aspect-video cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-border/40 bg-card px-4 text-center text-[13px] text-border transition hover:border-sidebar-primary/60 dark:text-muted-foreground">
          <ImageIcon size={26} />
          <span className="font-semibold text-foreground">Pilih gambar cover</span>
          <span>JPG, PNG, atau WEBP · maks. 5 MB</span>
          <input type="file" accept="image/jpeg,image/png,image/webp" onChange={onPick} className="sr-only" />
        </label>
      ) : (
        <>
          <div className="aspect-video overflow-hidden rounded-xl border border-sidebar-border bg-sidebar">
            {brokenSrc === preview ? (
              <div className="flex h-full w-full flex-col items-center justify-center gap-1 text-xs text-muted-foreground">
                <ImageIcon size={22} />
                Gambar tidak ditemukan
              </div>
            ) : (
              <img src={preview} alt="Pratinjau cover" onError={() => setBrokenSrc(preview)} className="h-full w-full object-cover" />
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            {pendingFile && (
              <button
                type="button"
                onClick={onUpload}
                disabled={uploading}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-foreground px-3.5 text-[13px] font-semibold text-background transition hover:opacity-90 disabled:opacity-50"
              >
                <Upload size={15} />
                {uploading ? "Mengupload..." : "Upload cover"}
              </button>
            )}
            {picker(
              "Ganti",
              "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-border/35 bg-background px-3.5 text-[13px] font-semibold transition hover:border-sidebar-primary/60 hover:text-sidebar-primary",
            )}
            <button
              type="button"
              onClick={onRemove}
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-destructive/30 bg-background px-3.5 text-[13px] font-semibold text-destructive transition hover:bg-destructive/10"
            >
              <X size={15} />
              Hapus
            </button>
          </div>
          {pendingFile && <p className="text-xs text-[#b06000] dark:text-[#fdd663]">Gambar baru belum diupload.</p>}
          {!pendingFile && saved && (
            <p className="inline-flex items-center gap-1.5 text-xs text-[#137333] dark:text-[#81c995]">
              <Check size={14} />
              Cover tersimpan.
            </p>
          )}
        </>
      )}
    </SectionCard>
  );
}

export function Field({ label, htmlFor, hint, children }) {
  return (
    <div className="flex flex-col">
      <label htmlFor={htmlFor} className={labelText}>
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

// Input judul besar dengan garis bawah (ReportEditor.dc.html)
export const titleInput =
  "w-full border-0 border-b border-sidebar-border bg-transparent pb-3 pt-1 text-[22px] font-extrabold tracking-[-0.02em] text-foreground outline-none transition placeholder:text-muted-foreground/60 focus:border-sidebar-primary sm:text-[26px]";

/*
 * =============================================================
 * Editor versi 2 (design-ref/admin/ReportEditor.dc.html): mode fokus tanpa sidebar.
 * Komponen lama di atas masih dipakai AdminProjectForm sampai form project diganti.
 * =============================================================
 */

const settingsInput =
  "h-[42px] w-full rounded-xl bg-[#f8f9fa] px-3.5 text-sm text-foreground outline-none transition placeholder:text-[#9aa0a6] focus:ring-2 focus:ring-sidebar-primary/30 dark:bg-white/[0.04]";

export { settingsInput };

/*
 * Kerangka editor: top bar 68px (← kembali, status simpan, Pratinjau + Simpan),
 * kolom tulis max 680px, panel Pengaturan 320px di kanan (≥1024px) atau sheet di layar kecil.
 */
// Panel Pengaturan dirender sekali saja: di kolom kanan (≥1024px) atau di sheet (layar kecil).
const DESKTOP_QUERY = "(min-width: 1024px)";
const subscribeDesktop = (callback) => {
  const media = window.matchMedia(DESKTOP_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
};
const getDesktop = () => window.matchMedia(DESKTOP_QUERY).matches;

export function FocusEditorShell({ backTo, backLabel, status, previewHref, saveButton, settings, children }) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const isDesktop = useSyncExternalStore(subscribeDesktop, getDesktop, () => true);

  useEffect(() => {
    if (!sheetOpen || isDesktop) return undefined;
    const onKey = (event) => event.key === "Escape" && setSheetOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sheetOpen, isDesktop]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-30 flex h-[68px] items-center justify-between gap-3 border-b border-[#f1f3f4] bg-background/90 px-4 backdrop-blur-md dark:border-sidebar-border sm:px-7">
        <Link
          to={backTo}
          className="flex min-w-0 items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft size={18} aria-hidden="true" className="shrink-0" />
          <span className="truncate">{backLabel}</span>
        </Link>

        <span role="status" aria-live="polite" className="hidden truncate text-[13px] text-[#9aa0a6] md:block">
          {status}
        </span>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {previewHref && (
            <a
              href={previewHref}
              target="_blank"
              rel="noreferrer"
              className="hidden h-10 items-center rounded-full px-4 text-sm text-sidebar-foreground transition-colors hover:bg-[#f1f3f4] dark:hover:bg-white/[0.06] sm:flex"
            >
              Pratinjau
            </a>
          )}
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-expanded={sheetOpen}
            className="flex h-10 items-center gap-2 rounded-full px-3.5 text-sm text-sidebar-foreground transition-colors hover:bg-[#f1f3f4] dark:hover:bg-white/[0.06] lg:hidden"
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            Pengaturan
          </button>
          {saveButton}
        </div>
      </header>

      <div className="flex">
        <main className="min-w-0 flex-1 px-5 pb-72 pt-10 sm:px-8 md:px-16 lg:px-12 lg:pt-[72px]">
          <article className="mx-auto flex w-full max-w-[680px] flex-col gap-[22px]">{children}</article>
        </main>

        {isDesktop && (
          <aside
            aria-label="Pengaturan laporan"
            className="sticky top-[68px] flex h-[calc(100vh-68px)] w-80 shrink-0 flex-col gap-7 overflow-y-auto border-l border-[#f1f3f4] px-7 py-10 dark:border-sidebar-border"
          >
            <h2 className="text-[15px] font-semibold">Pengaturan</h2>
            {settings}
          </aside>
        )}
      </div>

      {!isDesktop && (
        <>
        {/* Sheet Pengaturan (layar < 1024px) */}
        <div
          aria-hidden="true"
          onClick={() => setSheetOpen(false)}
          className={`fixed inset-0 z-40 bg-black/30 transition-opacity duration-300 ${
            sheetOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
        />
        <aside
          aria-label="Pengaturan laporan"
          inert={!sheetOpen}
          className={`fixed inset-y-0 right-0 z-50 flex w-[min(360px,92vw)] flex-col gap-7 overflow-y-auto bg-background px-6 pb-8 pt-6 shadow-[0_8px_40px_rgba(0,0,0,0.12)] transition-transform duration-300 ${
            sheetOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold">Pengaturan</h2>
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              aria-label="Tutup pengaturan"
              className="flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-[#f1f3f4] hover:text-foreground dark:hover:bg-white/[0.08]"
            >
              <X size={18} />
            </button>
          </div>
          {settings}
        </aside>
        </>
      )}
    </div>
  );
}

// Tombol utama "Simpan" di top bar.
export function SaveButton({ saving, disabled, label = "Simpan", ...rest }) {
  return (
    <button
      type="button"
      disabled={saving || disabled}
      className="h-10 rounded-full bg-foreground px-5 text-sm font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      {...rest}
    >
      {saving ? "Menyimpan…" : label}
    </button>
  );
}

// Judul langsung diketik: 40px/700 tanpa bingkai, tinggi mengikuti isi.
export function TitleField({ value, onChange, placeholder = "Judul laporan", ...rest }) {
  return (
    <label className="flex flex-col">
      <span className="sr-only">Judul</span>
      <textarea
        rows={1}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="field-sizing-content overflow-hidden min-h-[1.15em] resize-none bg-transparent p-0 text-[32px] font-bold leading-[1.15] tracking-[-0.03em] text-foreground outline-none placeholder:text-[#bdc1c6] dark:placeholder:text-[#5f6368] sm:text-[40px]"
        {...rest}
      />
    </label>
  );
}

export function DescriptionField({ value, onChange, placeholder = "Tambahkan deskripsi singkat…" }) {
  return (
    <label className="flex flex-col">
      <span className="sr-only">Deskripsi singkat</span>
      <textarea
        rows={1}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="field-sizing-content overflow-hidden resize-none bg-transparent p-0 text-lg leading-normal text-muted-foreground outline-none placeholder:text-[#bdc1c6] dark:placeholder:text-[#5f6368]"
      />
    </label>
  );
}

export function EditorDivider() {
  return <div aria-hidden="true" className="my-3 h-px bg-[#f1f3f4] dark:bg-sidebar-border" />;
}

export function SettingsField({ label, htmlFor, children }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={htmlFor} className="text-[13px] text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

// Segmented Published / Draft.
export function SettingsStatus({ value, onChange }) {
  const current = value || "draft";
  return (
    <div className="flex flex-col gap-2">
      <span id="settings-status" className="text-[13px] text-muted-foreground">
        Status
      </span>
      <div role="radiogroup" aria-labelledby="settings-status" className="flex rounded-full bg-[#f1f3f4] p-[3px] dark:bg-white/[0.06]">
        {[
          ["published", "Published"],
          ["draft", "Draft"],
        ].map(([key, label]) => {
          const on = current === key;
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChange(key)}
              className={`h-[34px] flex-1 rounded-full text-[13px] transition ${
                on
                  ? "bg-background font-semibold text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.12)] dark:bg-[#3c4043]"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// Cover di panel Pengaturan: pilih gambar, lalu upload (alur upload tetap seperti sebelumnya).
export function SettingsCover({ preview, pendingFile, uploading, onPick, onUpload, onRemove }) {
  const [brokenSrc, setBrokenSrc] = useState("");
  const accept = "image/jpeg,image/png,image/webp";
  const textButton = "text-[13px] font-medium transition-colors disabled:opacity-50";

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] text-muted-foreground">Cover</span>
      {!preview ? (
        <label className="flex aspect-video cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-[#f8f9fa] text-[13px] text-[#80868b] transition-colors hover:bg-[#f1f3f4] focus-within:ring-2 focus-within:ring-sidebar-primary/40 dark:bg-white/[0.04] dark:hover:bg-white/[0.06]">
          <ImageIcon size={18} aria-hidden="true" />
          Upload
          <input type="file" accept={accept} onChange={onPick} className="sr-only" />
        </label>
      ) : (
        <>
          <div className="aspect-video overflow-hidden rounded-[14px] bg-[#f8f9fa] dark:bg-white/[0.04]">
            {brokenSrc === preview ? (
              <div className="flex h-full w-full items-center justify-center gap-2 text-xs text-[#80868b]">
                <ImageIcon size={18} aria-hidden="true" />
                Gambar tidak ditemukan
              </div>
            ) : (
              <img src={preview} alt="Pratinjau cover" onError={() => setBrokenSrc(preview)} className="h-full w-full object-cover" />
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {pendingFile && (
              <button type="button" onClick={onUpload} disabled={uploading} className={`${textButton} inline-flex items-center gap-1.5 text-sidebar-primary hover:underline`}>
                <Upload size={14} aria-hidden="true" />
                {uploading ? "Mengupload…" : "Upload cover"}
              </button>
            )}
            <label className={`${textButton} cursor-pointer text-sidebar-foreground hover:text-foreground`}>
              Ganti
              <input type="file" accept={accept} onChange={onPick} className="sr-only" />
            </label>
            <button type="button" onClick={onRemove} className={`${textButton} text-destructive hover:underline`}>
              Hapus
            </button>
          </div>
          {pendingFile && <p className="text-xs text-muted-foreground">Gambar baru belum diupload.</p>}
        </>
      )}
    </div>
  );
}

// "Lanjutan": slug URL, tertutup secara default.
export function SettingsAdvanced({ slug, onSlugChange, placeholder = "praktikum-pekan-1" }) {
  return (
    <details className="group text-[13px] text-muted-foreground">
      <summary className="flex cursor-pointer list-none items-center gap-1.5 hover:text-foreground [&::-webkit-details-marker]:hidden">
        <ChevronDown size={14} aria-hidden="true" className="-rotate-90 transition-transform group-open:rotate-0" />
        Lanjutan (slug URL)
      </summary>
      <div className="mt-3">
        <SettingsField label="Slug" htmlFor="settings-slug">
          <input
            id="settings-slug"
            type="text"
            value={slug || ""}
            onChange={(event) => onSlugChange(event.target.value)}
            placeholder={placeholder}
            className={`${settingsInput} font-mono text-[13px]`}
          />
        </SettingsField>
      </div>
    </details>
  );
}
