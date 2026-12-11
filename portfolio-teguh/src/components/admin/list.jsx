import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Image as ImageIcon, LayoutGrid, List, MoreHorizontal, Pencil, Search, Trash2 } from "lucide-react";
import { coverUrl, SORT_OPTIONS } from "./admin-data";
import MorphSelect, {
  MorphSelectContent,
  MorphSelectItem,
  MorphSelectTrigger,
  MorphSelectValue,
} from "../ui/select-morph";

/*
 * Potongan daftar admin versi 2 (design-ref/admin/Reports.dc.html, Projects.dc.html).
 * Aksi baris (Lihat, Edit, Hapus) muncul saat hover / fokus keyboard di perangkat ber-mouse;
 * di layar sentuh aksi dibuka lewat menu "⋯".
 */

// Catatan: di Tailwind v4 `group-hover:` hanya berlaku di perangkat yang bisa hover (mouse/trackpad).
// Fokus keyboard dibatasi dengan [@media(hover:hover)] agar ketukan di layar sentuh tidak memunculkan aksi.
// Kelas harus ditulis utuh (bukan disusun dari variabel) supaya terbaca oleh Tailwind.

const actionButton =
  "flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-[#f1f3f4] focus-visible:outline-2 focus-visible:outline-sidebar-primary dark:hover:bg-white/[0.08]";

// Filter kategori berupa pil teks; aktif berlatar #f1f3f4.
export function PillFilter({ items, value, onChange, label }) {
  return (
    <div role="group" aria-label={label} className="-mx-1 flex gap-1.5 overflow-x-auto px-1 [scrollbar-width:none]">
      {items.map((item) => {
        const on = item.value === value;
        return (
          <button
            key={item.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(item.value)}
            className={`h-9 shrink-0 whitespace-nowrap rounded-full px-4 text-sm transition-colors ${
              on
                ? "bg-[#f1f3f4] font-semibold text-foreground dark:bg-white/[0.08]"
                : "text-muted-foreground hover:bg-[#f8f9fa] hover:text-foreground dark:hover:bg-white/[0.04]"
            }`}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

// Pencarian berlatar #f8f9fa tanpa border.
export function SearchField({ value, onChange, label, placeholder }) {
  return (
    <label className="flex h-[42px] w-full items-center gap-2.5 rounded-full bg-[#f8f9fa] px-4 text-[#80868b] focus-within:ring-2 focus-within:ring-sidebar-primary/40 dark:bg-white/[0.04] sm:w-[280px]">
      <Search size={16} aria-hidden="true" className="shrink-0" />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-[#80868b]"
      />
    </label>
  );
}

export function ShowMoreButton({ onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-[42px] self-center rounded-full border border-[#e6e8eb] bg-background px-5 text-sm text-sidebar-foreground transition-colors hover:border-[#dadce0] hover:bg-[#f8f9fa] dark:border-sidebar-border dark:hover:bg-white/[0.04]"
    >
      Tampilkan lebih banyak
    </button>
  );
}

// Menu "⋯" untuk layar sentuh.
function RowMenu({ name, viewHref, editTo, onDelete }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (event) => {
      if (event.type === "keydown" ? event.key === "Escape" : !ref.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  const item =
    "flex w-full items-center gap-3 rounded-[10px] px-3 py-2.5 text-left text-sm transition-colors hover:bg-[#f8f9fa] dark:hover:bg-white/[0.06]";

  return (
    <div ref={ref} className="relative group-hover:hidden [@media(hover:hover)]:group-focus-within:hidden">
      <button
        type="button"
        aria-label={`Opsi untuk ${name}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={`${actionButton} text-[#9aa0a6]`}
      >
        <MoreHorizontal size={18} />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full z-20 mt-1 flex w-48 flex-col rounded-[14px] border border-[#f1f3f4] bg-background p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.10)] dark:border-sidebar-border"
        >
          {viewHref && (
            <a role="menuitem" href={viewHref} target="_blank" rel="noreferrer" className={item} onClick={() => setOpen(false)}>
              <Eye size={16} className="text-muted-foreground" /> Lihat di situs
            </a>
          )}
          <Link role="menuitem" to={editTo} className={item}>
            <Pencil size={16} className="text-muted-foreground" /> Edit
          </Link>
          <button
            role="menuitem"
            type="button"
            className={`${item} text-destructive`}
            onClick={() => {
              setOpen(false);
              onDelete();
            }}
          >
            <Trash2 size={16} /> Hapus
          </button>
        </div>
      )}
    </div>
  );
}

/*
 * Satu baris daftar: judul + meta (opsional thumbnail di kiri), aksi di kanan.
 * props: name, title, meta (node), thumb (node, opsional), editTo, viewHref (opsional), onDelete, strong (judul 600)
 */
export function AdminListRow({ name, title, meta, thumb, editTo, viewHref, onDelete, strong = false }) {
  return (
    <div className="group -mx-4 flex items-center gap-4 rounded-2xl px-4 py-4 transition-colors focus-within:bg-[#f8f9fa] hover:bg-[#f8f9fa] dark:focus-within:bg-white/[0.04] dark:hover:bg-white/[0.04]">
      <Link to={editTo} className="flex min-w-0 flex-1 items-center gap-4 outline-none">
        {thumb}
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span className={`truncate text-base ${strong ? "font-semibold" : "font-medium"}`}>{title}</span>
          <span className="truncate text-[13px] text-[#80868b]">{meta}</span>
        </span>
      </Link>

      {/* Aksi saat hover / fokus (perangkat ber-mouse) */}
      <div className="hidden items-center gap-1 group-hover:flex [@media(hover:hover)]:group-focus-within:flex">
        {viewHref && (
          <a
            href={viewHref}
            target="_blank"
            rel="noreferrer"
            aria-label={`Lihat ${name} di situs`}
            title="Lihat di situs"
            className={`${actionButton} text-muted-foreground`}
          >
            <Eye size={17} />
          </a>
        )}
        <Link to={editTo} aria-label={`Edit ${name}`} title="Edit" className={`${actionButton} text-foreground`}>
          <Pencil size={17} />
        </Link>
        <button type="button" onClick={onDelete} aria-label={`Hapus ${name}`} title="Hapus" className={`${actionButton} text-destructive`}>
          <Trash2 size={17} />
        </button>
      </div>

      <RowMenu name={name} viewHref={viewHref} editTo={editTo} onDelete={onDelete} />
    </div>
  );
}

// Skeleton baris saat memuat.
export function ListSkeleton({ rows = 5, thumb = false }) {
  return (
    <div role="status" aria-label="Memuat" className="flex flex-col">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 py-4">
          {thumb && <span className="h-[60px] w-[88px] shrink-0 animate-pulse rounded-xl bg-[#f1f3f4] dark:bg-white/[0.06]" />}
          <span className="flex flex-1 flex-col gap-2">
            <span className="h-4 w-2/3 animate-pulse rounded-full bg-[#f1f3f4] dark:bg-white/[0.06]" />
            <span className="h-3 w-1/4 animate-pulse rounded-full bg-[#f1f3f4] dark:bg-white/[0.06]" />
          </span>
        </div>
      ))}
    </div>
  );
}

/*
 * =============================================================
 * Koleksi (Reports / Projects): dropdown filter & urutan, tombol grid/list,
 * cover dengan placeholder, dan kartu grid bergaya halaman utama.
 * =============================================================
 */

// Dropdown berlabel ("Kategori: Semua") dengan gaya pil MorphSelect seperti versi sebelumnya.
export function PillSelect({ label, value, onChange, options, className = "" }) {
  const prefix = <span className="mr-1 text-muted-foreground">{label}:</span>;
  return (
    <MorphSelect value={value} onValueChange={onChange} triggerRadius={20} panelRadius={18} className={className}>
      <MorphSelectTrigger aria-label={label} prefix={prefix} className="h-10 py-0">
        <MorphSelectValue className="font-medium" />
      </MorphSelectTrigger>
      <MorphSelectContent prefix={prefix}>
        {options.map(([key, text]) => (
          <MorphSelectItem key={key} value={key}>
            {text}
          </MorphSelectItem>
        ))}
      </MorphSelectContent>
    </MorphSelect>
  );
}

export function ViewToggle({ value, onChange }) {
  return (
    <div role="group" aria-label="Tampilan" className="flex shrink-0 gap-1 rounded-full border border-sidebar-border bg-background p-1">
      {[
        ["grid", LayoutGrid, "Tampilan grid"],
        ["list", List, "Tampilan list"],
      ].map(([key, Icon, label]) => (
        <button
          key={key}
          type="button"
          aria-label={label}
          title={label}
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={`flex h-8 w-8 items-center justify-center rounded-full transition ${
            value === key ? "bg-foreground text-background" : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
          }`}
        >
          <Icon size={16} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}

// Cover: gambar, atau placeholder biru muda bila kosong / gagal dimuat.
export function CoverImage({ path, iconSize = 20, className = "" }) {
  const src = coverUrl(path);
  const [failed, setFailed] = useState("");

  if (!src || failed === src) {
    return (
      <span className={`flex h-full w-full items-center justify-center bg-card text-[#4e7a8c] dark:bg-white/[0.05] dark:text-muted-foreground ${className}`}>
        <ImageIcon size={iconSize} strokeWidth={1.5} aria-hidden="true" />
      </span>
    );
  }
  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(src)}
      className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] ${className}`}
    />
  );
}

// Thumbnail kecil untuk baris list.
export function ListThumb({ path }) {
  return (
    <span className="h-[60px] w-[96px] shrink-0 overflow-hidden rounded-xl">
      <CoverImage path={path} iconSize={18} />
    </span>
  );
}

// Chip kategori biru dan penanda status (gaya halaman utama).
export function CategoryTag({ children }) {
  return (
    <span className="inline-flex shrink-0 rounded-full bg-[#e8f0fe] px-2.5 py-[3px] text-xs font-semibold text-[#1967d2] dark:bg-sidebar-accent dark:text-sidebar-primary">
      {children}
    </span>
  );
}

export function StatusTag({ status }) {
  const published = status === "published";
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-[3px] text-xs font-semibold ${
        published
          ? "bg-[#e6f4ea] text-[#137333] dark:bg-[#81c995]/15 dark:text-[#81c995]"
          : "bg-[#f1f3f4] text-[#5f6368] dark:bg-white/10 dark:text-[#9aa0a6]"
      }`}
    >
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${published ? "bg-[#1e8e3e] dark:bg-[#81c995]" : "bg-[#9aa0a6]"}`} />
      {published ? "Published" : "Draft"}
    </span>
  );
}

/*
 * Kartu grid: cover 16:10 + kategori & status, judul, deskripsi singkat, aksi di bawah.
 * props: name, title, eyebrow (mis. "Pekan 9"), description, cover, category, status, editTo, viewHref, onDelete
 */
export function AdminGridCard({ name, title, eyebrow, description, cover, category, status, editTo, viewHref, onDelete }) {
  return (
    <article className="group flex flex-col gap-3 rounded-[22px] bg-[#f6f8f9] p-3 pb-4 transition-colors hover:bg-[#eef1f3] dark:bg-card dark:hover:bg-[#252628]">
      <Link to={editTo} className="relative block aspect-[16/10] overflow-hidden rounded-[14px] outline-none focus-visible:ring-2 focus-visible:ring-sidebar-primary">
        <CoverImage path={cover} iconSize={26} />
        <span className="absolute left-2.5 top-2.5 flex flex-wrap gap-1.5">
          {category && (
            <span className="rounded-full bg-background/90 px-2.5 py-[3px] text-xs font-semibold text-[#1967d2] backdrop-blur dark:text-sidebar-primary">
              {category}
            </span>
          )}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] tabular-nums text-[#80868b]">{eyebrow}</span>
          <StatusTag status={status} />
        </div>
        <Link to={editTo} className="line-clamp-2 text-[17px] font-semibold leading-snug tracking-[-0.01em] transition-colors hover:text-sidebar-primary">
          {title}
        </Link>
        {description && <p className="line-clamp-2 text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="mt-auto flex items-center gap-1 px-1">
        <Link
          to={editTo}
          className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-[13px] font-semibold text-foreground transition-colors hover:bg-background dark:hover:bg-white/[0.08]"
        >
          <Pencil size={15} aria-hidden="true" /> Edit
        </Link>
        {viewHref && (
          <a
            href={viewHref}
            target="_blank"
            rel="noreferrer"
            aria-label={`Lihat ${name} di situs`}
            title="Lihat di situs"
            className={`${actionButton} text-muted-foreground hover:bg-background`}
          >
            <Eye size={16} />
          </a>
        )}
        <span className="flex-1" />
        <button
          type="button"
          onClick={onDelete}
          aria-label={`Hapus ${name}`}
          title="Hapus"
          className={`${actionButton} text-destructive hover:bg-background`}
        >
          <Trash2 size={16} />
        </button>
      </div>
    </article>
  );
}

export function GridSkeleton({ items = 6 }) {
  return (
    <div role="status" aria-label="Memuat" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: items }, (_, i) => (
        <div key={i} className="flex flex-col gap-3 rounded-[22px] bg-[#f6f8f9] p-3 pb-5 dark:bg-card">
          <span className="aspect-[16/10] animate-pulse rounded-[14px] bg-[#eceef1] dark:bg-white/[0.06]" />
          <span className="mx-2 h-4 w-2/3 animate-pulse rounded-full bg-[#eceef1] dark:bg-white/[0.06]" />
          <span className="mx-2 h-3 w-1/3 animate-pulse rounded-full bg-[#eceef1] dark:bg-white/[0.06]" />
        </div>
      ))}
    </div>
  );
}

/*
 * Toolbar koleksi: dropdown kategori + urutan, pencarian, tombol grid/list.
 */
export function CollectionToolbar({ categories, category, onCategory, sort, onSort, query, onQuery, searchLabel, view, onView }) {
  return (
    <div className="flex flex-col gap-2.5 md:flex-row md:flex-wrap md:items-center">
      <div className="flex gap-2.5">
        <PillSelect
          label="Kategori"
          value={category}
          onChange={onCategory}
          options={[["all", "Semua"], ...categories.map((name) => [name, name])]}
          className="w-[calc(50%-5px)] md:w-[190px]"
        />
        <PillSelect label="Urutkan" value={sort} onChange={onSort} options={SORT_OPTIONS} className="w-[calc(50%-5px)] md:w-[200px]" />
      </div>
      <div className="flex gap-2.5 md:ml-auto">
        <label className="flex h-10 min-w-0 flex-1 items-center gap-2 rounded-full border border-sidebar-border bg-background px-3.5 text-muted-foreground transition-colors focus-within:border-sidebar-primary md:w-[260px] md:flex-none">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            aria-label={searchLabel}
            placeholder={searchLabel}
            value={query}
            onChange={(event) => onQuery(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-[#9aa0a6]"
          />
        </label>
        <ViewToggle value={view} onChange={onView} />
      </div>
    </div>
  );
}
