import { useEffect, useImperativeHandle, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  GripVertical,
  Image as ImageIcon,
  MoreHorizontal,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";

import Toast from "../../components/ui/Toast";
import ConfirmDialog from "../../components/ui/ConfirmDialog";
import { btnPrimary } from "./ui";
import MorphSelect, {
  MorphSelectContent,
  MorphSelectItem,
  MorphSelectTrigger,
  MorphSelectValue,
} from "../ui/select-morph";

/*
 * Editor blok laporan versi 2 (design-ref/admin/ReportEditor.dc.html):
 * blok tanpa bingkai, kontrol "+" dan pegangan muncul di kiri saat hover,
 * tambah blok lewat "/" atau "+". Semua tipe blok dan alur simpan tetap sama.
 *
 * props tambahan (opsional):
 *  - ref: { save() } untuk tombol "Simpan" di top bar halaman
 *  - onDirty: dipanggil setiap isi blok berubah
 *  - hideSaveBar: sembunyikan tombol "Simpan konten" bawaan
 */

// ID sementara untuk blok baru (belum tersimpan di server).
let tempIdCounter = 0;
const createTempId = () => `new-${Date.now()}-${(tempIdCounter += 1)}`;

const CODE_LANGUAGES = [
  ["text", "Text"],
  ["javascript", "JavaScript"],
  ["jsx", "JSX"],
  ["php", "PHP"],
  ["kotlin", "Kotlin"],
  ["python", "Python"],
  ["dart", "Dart"],
  ["sql", "SQL"],
  ["html", "HTML"],
  ["css", "CSS"],
];

const API_URL = import.meta.env.VITE_API_URL;
const STORAGE_URL = import.meta.env.VITE_STORAGE_URL;

// Menu blok: lima tipe utama, sisanya di "Lainnya…".
const PRIMARY_BLOCKS = [
  { type: "paragraph", label: "Teks", hint: "", keywords: "paragraf teks" },
  { type: "heading", label: "Heading", hint: "#", keywords: "judul heading" },
  { type: "image", label: "Gambar", hint: "", keywords: "gambar foto image" },
  { type: "code", label: "Kode", hint: "```", keywords: "kode code" },
  { type: "bullet_list", label: "Daftar", hint: "-", keywords: "daftar poin list bullet" },
];
const MORE_BLOCKS = [
  { type: "numbered_list", label: "Daftar nomor", hint: "1.", keywords: "nomor numbered" },
  { type: "quote", label: "Kutipan", hint: ">", keywords: "kutipan quote" },
  { type: "link", label: "Tautan", hint: "", keywords: "tautan link url" },
  { type: "table", label: "Tabel", hint: "", keywords: "tabel table" },
  { type: "divider", label: "Pemisah", hint: "---", keywords: "pemisah garis divider" },
];
const MORE_ITEM = { type: "__more", label: "Lainnya…", hint: "tabel, kutipan, link" };

const menuItems = (query, expanded) => {
  const q = query.trim().toLowerCase();
  if (q) {
    return [...PRIMARY_BLOCKS, ...MORE_BLOCKS].filter((item) => `${item.label} ${item.keywords}`.toLowerCase().includes(q));
  }
  return expanded ? [...PRIMARY_BLOCKS, ...MORE_BLOCKS] : [...PRIMARY_BLOCKS, MORE_ITEM];
};

const ALL_BLOCK_LABELS = Object.fromEntries([...PRIMARY_BLOCKS, ...MORE_BLOCKS].map((item) => [item.type, item.label]));

const plainField =
  "w-full bg-transparent text-foreground outline-none placeholder:text-[#bdc1c6] dark:placeholder:text-[#5f6368]";
const surface = "bg-[#f8f9fa] dark:bg-white/[0.04]";
const gutterButton =
  "flex h-6 w-6 items-center justify-center rounded-md text-[#9aa0a6] transition-colors hover:bg-[#f1f3f4] hover:text-foreground focus-visible:outline-2 focus-visible:outline-sidebar-primary dark:hover:bg-white/[0.08]";
const smallTextButton =
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] text-muted-foreground transition-colors hover:bg-[#f1f3f4] hover:text-foreground disabled:opacity-40 dark:hover:bg-white/[0.06]";
const popover =
  "absolute top-full z-30 mt-2 flex flex-col rounded-2xl bg-background p-2 shadow-[0_12px_32px_rgba(0,0,0,0.09),0_0_0_1px_rgba(0,0,0,0.05)] dark:shadow-[0_12px_32px_rgba(0,0,0,0.5),0_0_0_1px_rgba(255,255,255,0.08)]";

// Tutup popover saat klik di luar atau Escape.
function useDismiss(open, onClose, ref) {
  useEffect(() => {
    if (!open) return undefined;
    const onPointer = (event) => !ref.current?.contains(event.target) && onClose();
    const onKey = (event) => event.key === "Escape" && onClose();
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose, ref]);
}

export default function ReportBlockEditor({ reportId, initialBlocks = [], onSaved, ref, onDirty, hideSaveBar = false }) {
  const [blocks, setBlocks] = useState(
    initialBlocks.map((block) => ({
      ...block,
      metadata: block.metadata || {},
    })),
  );

  const [saving, setSaving] = useState(false);

  // Blok yang baru ditambahkan langsung difokuskan setelah dirender.
  const pendingFocus = useRef(null);
  const listRef = useRef(null);

  const [toast, setToast] = useState(null);

  /*
   * ============================================
   * CONFIRM DELETE
   * ============================================
   */

  const [confirmDelete, setConfirmDelete] = useState({
    open: false,
    index: null,
  });

  const token = localStorage.getItem("admin_token");

  /*
   * ============================================
   * TOAST
   * ============================================
   */

  const showToast = (message, type = "success") => {
    setToast({
      message,
      type,
    });
  };

  const closeToast = () => {
    setToast(null);
  };

  /*
   * ============================================
   * UPDATE BLOCK
   * ============================================
   */

  const updateBlock = (index, field, value) => {
    setBlocks((currentBlocks) =>
      currentBlocks.map((block, i) =>
        i === index
          ? {
              ...block,
              [field]: value,
            }
          : block,
      ),
    );
  };

  /*
   * ============================================
   * UPDATE METADATA
   * ============================================
   */

  const updateMetadata = (index, field, value) => {
    setBlocks((currentBlocks) =>
      currentBlocks.map((block, i) =>
        i === index
          ? {
              ...block,
              metadata: {
                ...(block.metadata || {}),
                [field]: value,
              },
            }
          : block,
      ),
    );
  };

  /*
   * ============================================
   * TAMBAH BLOCK
   * ============================================
   */

  const addBlock = (type, index = blocks.length) => {
    let content = "";
    let metadata = {};

    if (type === "divider") {
      content = null;
    }

    if (type === "bullet_list" || type === "numbered_list") {
      content = "Item pertama";
    }

    if (type === "code") {
      metadata = {
        language: "text",
      };
    }

    if (type === "image") {
      metadata = {
        caption: "",
        alignment: "center",
      };
    }

    if (type === "link") {
      metadata = {
        url: "",
        label: "",
      };
    }

    if (type === "table") {
      content = null;

      metadata = {
        headers: ["Kolom 1", "Kolom 2", "Kolom 3"],
        rows: [
          ["", "", ""],
          ["", "", ""],
        ],
      };
    }

    const newBlock = {
      id: createTempId(),
      type,
      content,
      metadata,
      sort_order: index,
      isNew: true,
    };

    setBlocks((currentBlocks) => {
      const newBlocks = [...currentBlocks];

      newBlocks.splice(index, 0, newBlock);

      return newBlocks.map((block, i) => ({
        ...block,
        sort_order: i,
      }));
    });

    pendingFocus.current = newBlock.id;

    return newBlock.id;
  };

  /*
   * ============================================
   * HAPUS BLOCK
   * ============================================
   */

  const deleteBlock = (index) => {
    setConfirmDelete({
      open: true,
      index,
    });
  };

  /*
   * ============================================
   * KONFIRMASI HAPUS BLOCK
   * ============================================
   */

  const confirmDeleteBlock = async () => {
    const index = confirmDelete.index;

    if (index === null || index === undefined) {
      return;
    }

    const block = blocks[index];

    // Tutup dialog terlebih dahulu
    setConfirmDelete({
      open: false,
      index: null,
    });

    try {
      if (block.id && typeof block.id === "number") {
        const response = await fetch(`${API_URL}/blocks/${block.id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          let errorMessage = "Gagal menghapus block dari server.";

          try {
            const data = await response.json();
            errorMessage = data.message || errorMessage;
          } catch {
            // Gunakan pesan default jika response bukan JSON
          }

          throw new Error(errorMessage);
        }
      }

      setBlocks((currentBlocks) =>
        currentBlocks
          .filter((_, i) => i !== index)
          .map((item, i) => ({
            ...item,
            sort_order: i,
          })),
      );

      showToast("Block berhasil dihapus.", "success");
    } catch (error) {
      showToast(error.message, "error");
    }
  };

  /*
   * ============================================
   * PINDAH KE ATAS
   * ============================================
   */

  const moveUp = (index) => {
    if (index === 0) {
      return;
    }

    setBlocks((currentBlocks) => {
      const newBlocks = [...currentBlocks];

      [newBlocks[index - 1], newBlocks[index]] = [newBlocks[index], newBlocks[index - 1]];

      return newBlocks.map((block, i) => ({
        ...block,
        sort_order: i,
      }));
    });
  };

  /*
   * ============================================
   * PINDAH KE BAWAH
   * ============================================
   */

  const moveDown = (index) => {
    if (index === blocks.length - 1) {
      return;
    }

    setBlocks((currentBlocks) => {
      const newBlocks = [...currentBlocks];

      [newBlocks[index], newBlocks[index + 1]] = [newBlocks[index + 1], newBlocks[index]];

      return newBlocks.map((block, i) => ({
        ...block,
        sort_order: i,
      }));
    });
  };

  /*
   * ============================================
   * UPLOAD IMAGE
   * ============================================
   */

  const uploadImage = async (file, index) => {
    if (!file) {
      return;
    }

    try {
      if (file.size > 5 * 1024 * 1024) {
        showToast("Ukuran gambar maksimal 5 MB.", "error");
        return;
      }

      const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

      if (!allowedTypes.includes(file.type)) {
        showToast("Format gambar harus JPG, PNG, atau WEBP.", "error");
        return;
      }

      updateMetadata(index, "uploading", true);

      const formData = new FormData();

      formData.append("image", file);

      const response = await fetch(`${API_URL}/upload/image`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengupload gambar.");
      }

      updateBlock(index, "content", data.data.path);

      updateMetadata(index, "url", data.data.url);

      updateMetadata(index, "uploading", false);

      showToast("Gambar berhasil diupload.", "success");
    } catch (error) {
      updateMetadata(index, "uploading", false);

      showToast(error.message, "error");
    }
  };

  /*
   * ============================================
   * SIMPAN BLOCK
   * ============================================
   */

  const saveBlocks = async () => {
    try {
      setSaving(true);

      for (const block of blocks) {
        const payload = {
          type: block.type,
          content: block.content,
          metadata: block.metadata || {},
          sort_order: block.sort_order,
        };

        let response;

        if (block.isNew || typeof block.id !== "number") {
          response = await fetch(`${API_URL}/reports/${reportId}/blocks`, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          });
        } else {
          response = await fetch(`${API_URL}/blocks/${block.id}`, {
            method: "PUT",
            headers: {
              Authorization: `Bearer ${token}`,
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
          });
        }

        if (!response.ok) {
          let errorMessage = "Gagal menyimpan block.";

          try {
            const data = await response.json();
            errorMessage = data.message || errorMessage;
          } catch {
            // Gunakan pesan default jika response bukan JSON
          }

          throw new Error(errorMessage);
        }
      }

      showToast("Isi laporan berhasil disimpan.", "success");

      if (onSaved) {
        await onSaved();
      }

      return true;
    } catch (error) {
      showToast(error.message, "error");

      return false;
    } finally {
      setSaving(false);
    }
  };


  /*
   * ============================================
   * TOMBOL SIMPAN DI HALAMAN & STATUS BERUBAH
   * ============================================
   */

  useImperativeHandle(ref, () => ({ save: saveBlocks }));

  // Bandingkan dengan blok awal (aman untuk efek ganda StrictMode).
  const loadedBlocks = useRef(blocks);
  useEffect(() => {
    if (blocks !== loadedBlocks.current) onDirty?.();
  }, [blocks, onDirty]);

  // Fokuskan blok yang baru ditambahkan.
  useEffect(() => {
    if (!pendingFocus.current) return;
    const element = listRef.current?.querySelector(`[data-block-id="${pendingFocus.current}"]`);
    pendingFocus.current = null;
    element?.querySelector("textarea, input:not([type=file])")?.focus();
  });

  /*
   * ============================================
   * RENDER BLOCK CONTENT
   * ============================================
   */

  const renderBlockContent = (block, index) => {
    if (block.type === "divider") {
      return (
        <div className="py-4" role="separator">
          <hr className="border-[#f1f3f4] dark:border-sidebar-border" />
        </div>
      );
    }

    if (block.type === "heading") {
      return (
        <input
          type="text"
          aria-label="Heading"
          value={block.content || ""}
          onChange={(e) => updateBlock(index, "content", e.target.value)}
          placeholder="Heading"
          className={`${plainField} text-2xl font-bold tracking-[-0.02em]`}
        />
      );
    }

    if (block.type === "code") {
      return (
        <div className={`rounded-2xl ${surface}`}>
          <div className="flex justify-end px-3 pt-3">
            <MorphSelect
              value={block.metadata?.language || "text"}
              onValueChange={(value) => updateMetadata(index, "language", value)}
              triggerRadius={16}
              panelRadius={14}
              className="w-36"
            >
              <MorphSelectTrigger aria-label="Bahasa kode" className="h-8 py-0 text-[13px]">
                <MorphSelectValue />
              </MorphSelectTrigger>
              <MorphSelectContent>
                {CODE_LANGUAGES.map(([value, label]) => (
                  <MorphSelectItem key={value} value={value}>
                    {label}
                  </MorphSelectItem>
                ))}
              </MorphSelectContent>
            </MorphSelect>
          </div>
          <textarea
            rows={4}
            aria-label="Kode"
            spellCheck={false}
            value={block.content || ""}
            onChange={(e) => updateBlock(index, "content", e.target.value)}
            placeholder="Tulis kode…"
            className={`${plainField} field-sizing-content overflow-hidden block min-h-24 resize-none px-5 pb-[18px] pt-1 font-mono text-sm leading-[1.6] text-sidebar-foreground`}
          />
        </div>
      );
    }

    if (block.type === "image") {
      const imageUrl = block.metadata?.url || (block.content ? `${STORAGE_URL}/${block.content}` : "");

      return (
        <ImageBlock block={block} index={index} imageUrl={imageUrl} uploadImage={uploadImage} updateMetadata={updateMetadata} />
      );
    }

    if (block.type === "bullet_list") {
      return <ListBlock block={block} index={index} updateBlock={updateBlock} ordered={false} />;
    }

    if (block.type === "numbered_list") {
      return <ListBlock block={block} index={index} updateBlock={updateBlock} ordered />;
    }

    if (block.type === "quote") {
      return (
        <textarea
          rows={2}
          aria-label="Kutipan"
          value={block.content || ""}
          onChange={(e) => updateBlock(index, "content", e.target.value)}
          placeholder="Tulis kutipan…"
          className={`${plainField} field-sizing-content overflow-hidden block resize-none border-l-[3px] border-[#dadce0] pl-5 text-[17px] italic leading-[1.75] text-sidebar-foreground dark:border-sidebar-border`}
        />
      );
    }

    if (block.type === "link") {
      return (
        <div className={`flex flex-col gap-1.5 rounded-2xl px-5 py-4 ${surface}`}>
          <input
            type="text"
            aria-label="Teks link"
            value={block.metadata?.label || ""}
            onChange={(e) => updateMetadata(index, "label", e.target.value)}
            placeholder="Teks link, mis. Lihat source code di GitHub"
            className={`${plainField} text-base font-medium text-sidebar-primary underline-offset-4 [&:not(:placeholder-shown)]:underline`}
          />
          <input
            type="url"
            aria-label="URL"
            value={block.metadata?.url || ""}
            onChange={(e) => updateMetadata(index, "url", e.target.value)}
            placeholder="https://github.com/username/repository"
            className={`${plainField} text-[13px] text-muted-foreground`}
          />
        </div>
      );
    }

    if (block.type === "table") {
      return <TableBlock block={block} index={index} updateMetadata={updateMetadata} />;
    }

    // PARAGRAPH
    return (
      <textarea
        rows={1}
        aria-label="Paragraf"
        value={block.content || ""}
        onChange={(e) => updateBlock(index, "content", e.target.value)}
        placeholder="Tulis paragraf…"
        className={`${plainField} field-sizing-content overflow-hidden block min-h-[1.75em] resize-none text-[17px] leading-[1.75] text-sidebar-foreground`}
      />
    );
  };

  const blockOptions = (index) => ({
    label: ALL_BLOCK_LABELS[blocks[index].type] || blocks[index].type,
    canUp: index > 0,
    canDown: index < blocks.length - 1,
    onUp: () => moveUp(index),
    onDown: () => moveDown(index),
    onDelete: () => deleteBlock(index),
  });

  return (
    <>
      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Hapus blok?"
        message="Yakin ingin menghapus blok ini? Tindakan ini tidak dapat dibatalkan."
        onConfirm={confirmDeleteBlock}
        onCancel={() =>
          setConfirmDelete({
            open: false,
            index: null,
          })
        }
      />

      <div ref={listRef} className="flex flex-col gap-3" aria-label="Isi laporan">
        {blocks.map((block, index) => (
          <div key={block.id} data-block-id={block.id} className="group/block relative">
            {/* Kontrol kiri: tambah blok di bawah + pegangan (pindah/hapus). Muncul saat hover/fokus. */}
            <div className="absolute -left-14 top-1 z-10 hidden items-center gap-0.5 opacity-0 has-[[aria-expanded=true]]:z-40 transition-opacity focus-within:opacity-100 group-hover/block:opacity-100 has-[[aria-expanded=true]]:opacity-100 md:flex">
              <InsertBlockButton onSelect={(type) => addBlock(type, index + 1)} />
              <BlockOptionsMenu {...blockOptions(index)} icon="grip" />
            </div>

            {/* Layar kecil: opsi blok di kanan atas */}
            <div className="absolute -right-2 -top-1 z-10 has-[[aria-expanded=true]]:z-40 md:hidden">
              <BlockOptionsMenu {...blockOptions(index)} icon="more" />
            </div>

            <div className="pr-8 md:pr-0">{renderBlockContent(block, index)}</div>
          </div>
        ))}

        <SlashInput
          onPick={(type) => addBlock(type)}
          onPlainText={(text) => {
            const position = blocks.length;
            addBlock("paragraph", position);
            updateBlock(position, "content", text);
          }}
        />

        {!hideSaveBar && (
          <div className="mt-4 flex justify-end border-t border-[#f1f3f4] pt-4 dark:border-sidebar-border">
            <button type="button" onClick={saveBlocks} disabled={saving} className={btnPrimary}>
              <Save size={16} />
              {saving ? "Menyimpan..." : "Simpan konten"}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

/*
 * =============================================
 * MENU BLOK ("/" dan "+")
 * =============================================
 */

function BlockMenuList({ items, active, onPick, onHover, id, itemRef }) {
  return (
    <div id={id} role="menu" aria-label="Pilih blok" className={`${popover} left-0 w-[260px]`}>
      {items.length === 0 && <span className="px-3 py-2 text-sm text-muted-foreground">Tidak ada blok yang cocok</span>}
      {items.map((item, i) => (
        <button
          key={item.type}
          ref={(element) => itemRef?.(i, element)}
          type="button"
          role="menuitem"
          tabIndex={active === i ? 0 : -1}
          onMouseEnter={() => onHover?.(i)}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onPick(item)}
          className={`flex h-[38px] shrink-0 items-center justify-between rounded-[10px] px-3 text-left text-sm text-foreground outline-none transition-colors ${
            active === i ? "bg-[#f1f3f4] dark:bg-white/[0.08]" : ""
          }`}
        >
          {item.label}
          {item.hint && <span className="text-xs text-[#9aa0a6]">{item.hint}</span>}
        </button>
      ))}
    </div>
  );
}

// Baris terakhir: ketik "/" untuk memilih blok; teks biasa + Enter menjadi paragraf.
function SlashInput({ onPick, onPlainText }) {
  const [text, setText] = useState("");
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  const open = text.startsWith("/");
  const items = open ? menuItems(text.slice(1), expanded) : [];
  const close = () => {
    setText("");
    setExpanded(false);
    setActive(0);
  };

  useDismiss(open, close, wrapRef);

  const pick = (item) => {
    if (item.type === MORE_ITEM.type) {
      setExpanded(true);
      return;
    }
    onPick(item.type);
    close();
  };

  const onKeyDown = (event) => {
    if (open && items.length) {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const step = event.key === "ArrowDown" ? 1 : -1;
        setActive((i) => (i + step + items.length) % items.length);
        return;
      }
      if (event.key === "Enter") {
        event.preventDefault();
        pick(items[Math.min(active, items.length - 1)]);
        return;
      }
    }
    if (event.key === "Escape") {
      close();
      return;
    }
    if (!open && event.key === "Enter" && text.trim()) {
      event.preventDefault();
      onPlainText(text);
      setText("");
    }
  };

  return (
    <div ref={wrapRef} className="group/slash relative">
      <div className="absolute -left-14 top-1 hidden items-center opacity-0 transition-opacity group-hover/slash:opacity-100 md:flex">
        <button
          type="button"
          aria-label="Tambah blok"
          onClick={() => {
            setText("/");
            inputRef.current?.focus();
          }}
          className={gutterButton}
        >
          <Plus size={18} />
        </button>
      </div>
      <input
        ref={inputRef}
        type="text"
        value={text}
        onChange={(event) => {
          setText(event.target.value);
          setActive(0);
        }}
        onKeyDown={onKeyDown}
        aria-label="Tambah blok: ketik / untuk memilih jenis blok"
        aria-expanded={open}
        aria-controls={open ? "slash-menu" : undefined}
        placeholder="Ketik “/” untuk menambah blok…"
        className={`${plainField} text-[17px] leading-[1.75]`}
      />
      {open && <BlockMenuList id="slash-menu" items={items} active={active} onHover={setActive} onPick={pick} />}
    </div>
  );
}

// Tombol "+" di kiri blok: sisipkan blok baru di bawahnya.
function InsertBlockButton({ onSelect }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [active, setActive] = useState(0);
  const wrapRef = useRef(null);
  const itemEls = useRef([]);
  const items = menuItems("", expanded);

  const close = () => {
    setOpen(false);
    setExpanded(false);
  };
  useDismiss(open, close, wrapRef);

  const focusItem = (i) => {
    setActive(i);
    itemEls.current[i]?.focus();
  };

  const pick = (item) => {
    if (item.type === MORE_ITEM.type) {
      setExpanded(true);
      requestAnimationFrame(() => focusItem(PRIMARY_BLOCKS.length));
      return;
    }
    onSelect(item.type);
    close();
  };

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-label="Tambah blok di bawah"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          setOpen((value) => !value);
          setActive(0);
          requestAnimationFrame(() => itemEls.current[0]?.focus());
        }}
        className={gutterButton}
      >
        <Plus size={18} />
      </button>
      {open && (
        <div
          onKeyDown={(event) => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              const step = event.key === "ArrowDown" ? 1 : -1;
              focusItem((active + step + items.length) % items.length);
            }
          }}
        >
          <BlockMenuList
            items={items}
            active={active}
            onHover={setActive}
            onPick={pick}
            itemRef={(i, element) => {
              itemEls.current[i] = element;
            }}
          />
        </div>
      )}
    </div>
  );
}

// Pegangan blok: pindah ke atas/bawah dan hapus.
function BlockOptionsMenu({ label, canUp, canDown, onUp, onDown, onDelete, icon }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const close = () => setOpen(false);
  useDismiss(open, close, wrapRef);

  const run = (fn) => () => {
    fn();
    setOpen(false);
  };
  const item =
    "flex h-[38px] shrink-0 items-center gap-3 rounded-[10px] px-3 text-left text-sm transition-colors hover:bg-[#f1f3f4] disabled:pointer-events-none disabled:opacity-40 dark:hover:bg-white/[0.08]";

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        aria-label={`Opsi blok ${label}`}
        aria-haspopup="menu"
        aria-expanded={open}
        title="Pindahkan atau hapus blok"
        onClick={() => setOpen((value) => !value)}
        className={icon === "grip" ? gutterButton : `${gutterButton} h-8 w-8 rounded-full`}
      >
        {icon === "grip" ? <GripVertical size={16} /> : <MoreHorizontal size={18} />}
      </button>
      {open && (
        <div role="menu" aria-label={`Opsi blok ${label}`} className={`${popover} w-52 ${icon === "grip" ? "left-0" : "right-0"}`}>
          <span className="px-3 pb-1 pt-1.5 text-xs text-[#9aa0a6]">{label}</span>
          <button type="button" role="menuitem" disabled={!canUp} onClick={run(onUp)} className={item}>
            <ArrowUp size={16} className="text-muted-foreground" /> Pindah ke atas
          </button>
          <button type="button" role="menuitem" disabled={!canDown} onClick={run(onDown)} className={item}>
            <ArrowDown size={16} className="text-muted-foreground" /> Pindah ke bawah
          </button>
          <button type="button" role="menuitem" onClick={run(onDelete)} className={`${item} text-destructive`}>
            <Trash2 size={16} /> Hapus blok
          </button>
        </div>
      )}
    </div>
  );
}

/*
 * =============================================
 * LIST BLOCK
 * =============================================
 */

function ListBlock({ block, index, updateBlock, ordered }) {
  const inputRefs = useRef([]);

  const items = block.content === "" ? [""] : (block.content || "").split("\n");

  const updateItem = (itemIndex, value) => {
    const newItems = [...items];

    newItems[itemIndex] = value;

    updateBlock(index, "content", newItems.join("\n"));
  };

  const addItem = (itemIndex) => {
    const newItems = [...items];

    newItems.splice(itemIndex + 1, 0, "");

    updateBlock(index, "content", newItems.join("\n"));

    setTimeout(() => {
      inputRefs.current[itemIndex + 1]?.focus();
    }, 0);
  };

  const removeItem = (itemIndex) => {
    if (items.length === 1) {
      updateBlock(index, "content", "");

      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 0);

      return;
    }

    const newItems = items.filter((_, i) => i !== itemIndex);

    updateBlock(index, "content", newItems.join("\n"));

    setTimeout(() => {
      const targetIndex = Math.max(0, itemIndex - 1);

      inputRefs.current[targetIndex]?.focus();
    }, 0);
  };

  return (
    <div className="flex flex-col">
      {items.map((item, itemIndex) => (
        <div key={itemIndex} className="group/item flex items-start gap-3">
          <span className="w-6 shrink-0 text-right text-[17px] leading-[1.75] text-[#9aa0a6] tabular-nums">
            {ordered ? `${itemIndex + 1}.` : "•"}
          </span>
          <input
            ref={(element) => {
              inputRefs.current[itemIndex] = element;
            }}
            type="text"
            aria-label={`Item ${itemIndex + 1}`}
            value={item}
            onChange={(e) => updateItem(itemIndex, e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addItem(itemIndex);
                return;
              }

              if (e.key === "Backspace" && item === "" && items.length > 1) {
                e.preventDefault();
                removeItem(itemIndex);
                return;
              }
            }}
            placeholder="Tulis item…"
            className={`${plainField} flex-1 text-[17px] leading-[1.75] text-sidebar-foreground`}
          />
          <button
            type="button"
            onClick={() => removeItem(itemIndex)}
            aria-label={`Hapus item ${itemIndex + 1}`}
            className="mt-1 rounded-full p-1.5 text-[#9aa0a6] opacity-0 transition hover:bg-destructive/10 hover:text-destructive focus-visible:opacity-100 group-hover/item:opacity-100"
          >
            <X size={14} />
          </button>
        </div>
      ))}
      <button type="button" onClick={() => addItem(items.length - 1)} className={`${smallTextButton} ml-6 self-start`}>
        <Plus size={14} /> Item
      </button>
    </div>
  );
}

/*
 * =============================================
 * TABLE BLOCK
 * =============================================
 */

function TableBlock({ block, index, updateMetadata }) {
  const headers = block.metadata?.headers || ["Kolom 1", "Kolom 2", "Kolom 3"];

  const rows = block.metadata?.rows || [
    ["", "", ""],
    ["", "", ""],
  ];

  const updateHeader = (columnIndex, value) => {
    const newHeaders = [...headers];

    newHeaders[columnIndex] = value;

    updateMetadata(index, "headers", newHeaders);
  };

  const updateCell = (rowIndex, columnIndex, value) => {
    const newRows = rows.map((row) => [...row]);

    newRows[rowIndex][columnIndex] = value;

    updateMetadata(index, "rows", newRows);
  };

  const addColumn = () => {
    const newHeaders = [...headers, `Kolom ${headers.length + 1}`];

    const newRows = rows.map((row) => [...row, ""]);

    updateMetadata(index, "headers", newHeaders);

    updateMetadata(index, "rows", newRows);
  };

  const removeColumn = (columnIndex) => {
    if (headers.length <= 1) {
      return;
    }

    const newHeaders = headers.filter((_, i) => i !== columnIndex);

    const newRows = rows.map((row) => row.filter((_, i) => i !== columnIndex));

    updateMetadata(index, "headers", newHeaders);

    updateMetadata(index, "rows", newRows);
  };

  const addRow = () => {
    const newRow = headers.map(() => "");

    updateMetadata(index, "rows", [...rows, newRow]);
  };

  const removeRow = (rowIndex) => {
    if (rows.length <= 1) {
      return;
    }

    const newRows = rows.filter((_, i) => i !== rowIndex);

    updateMetadata(index, "rows", newRows);
  };

  const cell = "border-b border-r border-[#f1f3f4] p-0 dark:border-sidebar-border";
  const cellInput = `${plainField} block px-3 py-2.5 text-sm`;
  const line = "border-b border-[#f1f3f4] dark:border-sidebar-border";

  return (
    <div className="flex flex-col gap-2">
      <div className="overflow-x-auto rounded-2xl border border-[#f1f3f4] dark:border-sidebar-border">
        <table className="w-full border-collapse">
          <thead>
            <tr className={surface}>
              {headers.map((header, columnIndex) => (
                <th key={columnIndex} className={`${cell} min-w-[140px] text-left`}>
                  <div className="flex items-center">
                    <input
                      type="text"
                      aria-label={`Header kolom ${columnIndex + 1}`}
                      value={header}
                      onChange={(e) => updateHeader(columnIndex, e.target.value)}
                      placeholder="Header"
                      className={`${cellInput} font-semibold`}
                    />
                    <button
                      type="button"
                      onClick={() => removeColumn(columnIndex)}
                      disabled={headers.length <= 1}
                      aria-label={`Hapus kolom ${columnIndex + 1}`}
                      title="Hapus kolom"
                      className="mr-1.5 shrink-0 rounded-full p-1 text-[#9aa0a6] transition hover:bg-destructive/10 hover:text-destructive disabled:hidden"
                    >
                      <X size={13} />
                    </button>
                  </div>
                </th>
              ))}
              <th className={`${line} w-9`} aria-label="Aksi baris" />
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {headers.map((_, columnIndex) => (
                  <td key={columnIndex} className={cell}>
                    <input
                      type="text"
                      aria-label={`Baris ${rowIndex + 1}, kolom ${columnIndex + 1}`}
                      value={row[columnIndex] || ""}
                      onChange={(e) => updateCell(rowIndex, columnIndex, e.target.value)}
                      placeholder="…"
                      className={cellInput}
                    />
                  </td>
                ))}
                <td className={`${line} text-center`}>
                  <button
                    type="button"
                    onClick={() => removeRow(rowIndex)}
                    disabled={rows.length <= 1}
                    aria-label={`Hapus baris ${rowIndex + 1}`}
                    title="Hapus baris"
                    className="rounded-full p-1 text-[#9aa0a6] transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-30"
                  >
                    <X size={13} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-1">
        <button type="button" onClick={addRow} className={smallTextButton}>
          <Plus size={14} /> Baris
        </button>
        <button type="button" onClick={addColumn} className={smallTextButton}>
          <Plus size={14} /> Kolom
        </button>
      </div>
    </div>
  );
}

/*
 * =============================================
 * IMAGE BLOCK
 * =============================================
 */

function ImageBlock({ block, index, imageUrl, uploadImage, updateMetadata }) {
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const alignment = block.metadata?.alignment || "center";
  const uploading = block.metadata?.uploading;

  const dropProps = {
    onDragOver: (event) => {
      event.preventDefault();
      setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: (event) => {
      event.preventDefault();
      setDragging(false);
      uploadImage(event.dataTransfer.files?.[0], index);
    },
  };

  const fileInput = (
    <input
      ref={fileInputRef}
      type="file"
      accept="image/jpeg,image/png,image/webp"
      className="hidden"
      onChange={(e) => uploadImage(e.target.files?.[0], index)}
    />
  );

  if (!imageUrl) {
    return (
      <figure className="my-2 flex flex-col">
        {fileInput}
        <button
          type="button"
          {...dropProps}
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className={`flex aspect-[16/8] flex-col items-center justify-center gap-2 rounded-[18px] text-sm text-[#80868b] transition-colors ${surface} ${
            dragging ? "ring-2 ring-sidebar-primary/50" : "hover:bg-[#f1f3f4] dark:hover:bg-white/[0.06]"
          }`}
        >
          <ImageIcon size={26} aria-hidden="true" />
          {uploading ? "Mengupload…" : "Klik atau tarik gambar ke sini"}
          <span className="text-xs text-[#9aa0a6]">JPG, PNG, atau WEBP · maks. 5 MB</span>
        </button>
      </figure>
    );
  }

  return (
    <figure className="group/image my-2 flex flex-col gap-2.5" {...dropProps}>
      {fileInput}
      <div className={`relative flex ${alignment === "left" ? "justify-start" : alignment === "right" ? "justify-end" : "justify-center"}`}>
        <img
          src={imageUrl}
          alt={block.metadata?.caption || "Gambar laporan"}
          className={`max-h-[600px] max-w-full rounded-[18px] object-contain ${dragging ? "ring-2 ring-sidebar-primary/50" : ""}`}
        />
        {/* Toolbar gambar: posisi + ganti, muncul saat hover/fokus */}
        <div className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-background/95 p-1 opacity-0 shadow-[0_2px_10px_rgba(0,0,0,0.12)] transition-opacity focus-within:opacity-100 group-hover/image:opacity-100 [@media(hover:none)]:opacity-100">
          {[
            ["left", "Kiri"],
            ["center", "Tengah"],
            ["right", "Kanan"],
          ].map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={alignment === value}
              onClick={() => updateMetadata(index, "alignment", value)}
              className={`rounded-full px-2.5 py-1 text-xs transition-colors ${
                alignment === value ? "bg-[#f1f3f4] font-semibold text-foreground dark:bg-white/[0.1]" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </button>
          ))}
          <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-[#dadce0] dark:bg-sidebar-border" />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="rounded-full px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground disabled:opacity-50"
          >
            {uploading ? "Mengupload…" : "Ganti"}
          </button>
        </div>
      </div>
      <input
        type="text"
        aria-label="Keterangan gambar"
        value={block.metadata?.caption || ""}
        onChange={(e) => updateMetadata(index, "caption", e.target.value)}
        placeholder="Keterangan gambar"
        className={`${plainField} text-center text-sm text-[#9aa0a6]`}
      />
    </figure>
  );
}
