/*
 * Potongan bersama untuk layar editor (design-ref/admin/ReportEditor.dc.html):
 * bar atas lengket, segmen status, kolom cover, dan kartu bagian.
 */
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Check, Image as ImageIcon, Upload, X } from "lucide-react";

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
