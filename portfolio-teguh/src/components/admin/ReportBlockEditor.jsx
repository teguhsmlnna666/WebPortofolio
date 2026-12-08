import { useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Code2,
  Image as ImageIcon,
  Link as LinkIcon,
  List,
  ListOrdered,
  Minus,
  MoreHorizontal,
  Plus,
  Quote,
  Save,
  Table2,
  Trash2,
  Type,
  Upload,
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

// ID sementara untuk blok baru (belum tersimpan di server).
let tempIdCounter = 0;
const createTempId = () => `new-${Date.now()}-${(tempIdCounter += 1)}`;

const blockToolBtn =
  "inline-flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-background hover:text-foreground disabled:cursor-not-allowed disabled:opacity-30";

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

const BLOCK_TYPES = [
  {
    type: "paragraph",
    label: "Paragraf",
    icon: Type,
  },
  {
    type: "heading",
    label: "Heading",
    icon: Type,
  },
  {
    type: "code",
    label: "Kode",
    icon: Code2,
  },
  {
    type: "image",
    label: "Gambar",
    icon: ImageIcon,
  },
  {
    type: "bullet_list",
    label: "Daftar poin",
    icon: List,
  },
  {
    type: "numbered_list",
    label: "Daftar nomor",
    icon: ListOrdered,
  },
  {
    type: "quote",
    label: "Kutipan",
    icon: Quote,
  },
  {
    type: "link",
    label: "Tautan",
    icon: LinkIcon,
  },
  {
    type: "table",
    label: "Tabel",
    icon: Table2,
  },
  {
    type: "divider",
    label: "Pemisah",
    icon: Minus,
  },
];

export default function ReportBlockEditor({ reportId, initialBlocks = [], onSaved }) {
  const [blocks, setBlocks] = useState(
    initialBlocks.map((block) => ({
      ...block,
      metadata: block.metadata || {},
    })),
  );

  const [saving, setSaving] = useState(false);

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
    } catch (error) {
      showToast(error.message, "error");
    } finally {
      setSaving(false);
    }
  };

  /*
   * ============================================
   * RENDER BLOCK CONTENT
   * ============================================
   */

  const renderBlockContent = (block, index) => {
    /*
     * DIVIDER
     */

    if (block.type === "divider") {
      return (
        <div className="py-5">
          <hr className="border-border/30" />
        </div>
      );
    }

    /*
     * HEADING
     */

    if (block.type === "heading") {
      return (
        <input
          type="text"
          value={block.content || ""}
          onChange={(e) => updateBlock(index, "content", e.target.value)}
          placeholder="Tulis heading..."
          className="
            w-full
            border-none
            bg-transparent
            text-2xl
            font-bold
            text-foreground
            outline-none
            placeholder:text-muted-foreground
          "
        />
      );
    }

    /*
     * CODE
     */

    if (block.type === "code") {
      return (
        <div className="space-y-3">
          <MorphSelect
            value={block.metadata?.language || "text"}
            onValueChange={(value) => updateMetadata(index, "language", value)}
            triggerRadius={18}
            panelRadius={16}
            className="w-44"
          >
            <MorphSelectTrigger aria-label="Bahasa kode" className="h-9 py-0">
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

          <textarea
            rows="8"
            value={block.content || ""}
            onChange={(e) => updateBlock(index, "content", e.target.value)}
            placeholder="Tulis kode..."
            className="
              w-full
              resize-y
              rounded-xl
              border
              border-transparent
              bg-[#131314]
              p-4
              font-mono
              text-[13px]
              leading-6
              text-[#e3e3e3]
              placeholder:text-[#9aa0a6]
              outline-none
              focus:border-sidebar-primary
              focus:ring-2
              focus:ring-sidebar-primary/20
            "
          />
        </div>
      );
    }

    /*
     * IMAGE
     */

    if (block.type === "image") {
      const imageUrl = block.metadata?.url || (block.content ? `${STORAGE_URL}/${block.content}` : "");

      return (
        <ImageBlock
          block={block}
          index={index}
          imageUrl={imageUrl}
          uploadImage={uploadImage}
          updateMetadata={updateMetadata}
        />
      );
    }

    /*
     * BULLET LIST
     */

    if (block.type === "bullet_list") {
      return <ListBlock block={block} index={index} updateBlock={updateBlock} ordered={false} />;
    }

    /*
     * NUMBERED LIST
     */

    if (block.type === "numbered_list") {
      return <ListBlock block={block} index={index} updateBlock={updateBlock} ordered />;
    }

    /*
     * QUOTE
     */

    if (block.type === "quote") {
      return (
        <textarea
          rows="4"
          value={block.content || ""}
          onChange={(e) => updateBlock(index, "content", e.target.value)}
          placeholder="Tulis kutipan..."
          className="
            w-full
            resize-y
            border-l-4
            border-sidebar-primary
            bg-transparent
            pl-5
            leading-7
            text-foreground
            outline-none
            placeholder:text-muted-foreground
          "
        />
      );
    }

    /*
     * LINK
     */

    if (block.type === "link") {
      return (
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium">Teks Link</label>

            <input
              type="text"
              value={block.metadata?.label || ""}
              onChange={(e) => updateMetadata(index, "label", e.target.value)}
              placeholder="Contoh: Lihat Source Code di GitHub"
              className="
            w-full
            rounded-xl
            border
            border-border/30
            bg-background
            px-4
            py-3
            text-sm
            text-foreground
            outline-none
            transition
            placeholder:text-muted-foreground
            focus:border-sidebar-primary
            focus:ring-2
            focus:ring-sidebar-primary/20
          "
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">URL</label>

            <input
              type="url"
              value={block.metadata?.url || ""}
              onChange={(e) => updateMetadata(index, "url", e.target.value)}
              placeholder="https://github.com/username/repository"
              className="
            w-full
            rounded-xl
            border
            border-border/30
            bg-background
            px-4
            py-3
            text-sm
            text-foreground
            outline-none
            transition
            placeholder:text-muted-foreground
            focus:border-sidebar-primary
            focus:ring-2
            focus:ring-sidebar-primary/20
          "
            />
          </div>

          {(block.metadata?.label || block.metadata?.url) && (
            <div className="rounded-2xl border border-border/30 bg-sidebar p-4">
              <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Preview</p>

              <span className="text-sm font-medium text-sidebar-primary underline underline-offset-4">
                {block.metadata?.label || "Teks Link"}
              </span>
            </div>
          )}
        </div>
      );
    }

    /*
     * TABLE
     */

    if (block.type === "table") {
      return <TableBlock block={block} index={index} updateMetadata={updateMetadata} />;
    }

    /*
     * PARAGRAPH
     */

    return (
      <textarea
        rows="4"
        value={block.content || ""}
        onChange={(e) => updateBlock(index, "content", e.target.value)}
        placeholder="Tulis isi paragraf..."
        className="
          w-full
          resize-y
          bg-transparent
          leading-7
          text-foreground
          outline-none
          placeholder:text-muted-foreground
        "
      />
    );
  };

  const blockLabel = (block) => {
    const label = BLOCK_TYPES.find((item) => item.type === block.type)?.label || block.type;

    return block.type === "code" && block.metadata?.language && block.metadata.language !== "text"
      ? `${label} · ${block.metadata.language}`
      : label;
  };

  return (
    <>
      {/* TOAST */}

      <Toast message={toast?.message} type={toast?.type} onClose={closeToast} />

      {/* CONFIRM DELETE */}

      <ConfirmDialog
        open={confirmDelete.open}
        title="Hapus Block?"
        message="Yakin ingin menghapus block ini? Tindakan ini tidak dapat dibatalkan."
        onConfirm={confirmDeleteBlock}
        onCancel={() =>
          setConfirmDelete({
            open: false,
            index: null,
          })
        }
      />

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[17px] font-bold">Konten</h2>
          <span className="text-[13px] text-muted-foreground">{blocks.length} blok</span>
        </div>

        {/* BLOCK LIST */}

        {blocks.map((block, index) => (
          <div key={block.id} className="group relative">
            {/* ADD BETWEEN BLOCKS */}

            <div className="absolute -top-[18px] left-1/2 z-20 -translate-x-1/2 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
              <BlockAddMenu compact onSelect={(type) => addBlock(type, index)} />
            </div>

            {/* BLOCK */}

            <div className="flex gap-2.5 rounded-2xl border border-sidebar-border bg-background p-3.5 transition-colors focus-within:border-sidebar-primary/40 focus-within:bg-sidebar-accent/60">
              <span className="mt-0.5 w-5 shrink-0 text-center font-mono text-[11px] text-muted-foreground/70">
                {String(index + 1).padStart(2, "0")}
              </span>

              <div className="flex min-w-0 flex-1 flex-col gap-2">
                {/* TOOLBAR */}

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-muted-foreground transition-colors group-focus-within:text-sidebar-primary">
                    {blockLabel(block)}
                  </span>

                  <div className="flex items-center gap-0.5 opacity-70 transition-opacity focus-within:opacity-100 group-hover:opacity-100">
                    <button
                      type="button"
                      onClick={() => moveUp(index)}
                      disabled={index === 0}
                      className={blockToolBtn}
                      title="Pindah ke atas"
                      aria-label="Pindah ke atas"
                    >
                      <ArrowUp size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => moveDown(index)}
                      disabled={index === blocks.length - 1}
                      className={blockToolBtn}
                      title="Pindah ke bawah"
                      aria-label="Pindah ke bawah"
                    >
                      <ArrowDown size={14} />
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteBlock(index)}
                      className={`${blockToolBtn} text-destructive hover:bg-destructive/10 hover:text-destructive`}
                      title="Hapus block"
                      aria-label="Hapus block"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                {/* CONTENT */}

                <div>{renderBlockContent(block, index)}</div>
              </div>
            </div>
          </div>
        ))}

        {/* EMPTY */}

        {blocks.length === 0 && (
          <div className="flex flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-border/40 bg-card px-6 py-10 text-center">
            <MoreHorizontal size={22} className="text-border" />
            <p className="mt-2 text-sm font-semibold">Belum ada blok.</p>
            <p className="text-[13px] text-muted-foreground">Pilih jenis blok di bawah untuk mulai menyusun isi laporan.</p>
          </div>
        )}

        {/* ADD (CHIPS) */}

        <div className="flex flex-wrap items-center gap-2 pt-1.5">
          <span className="mr-1 flex items-center gap-1.5 text-[13px] font-semibold">
            <Plus size={14} />
            Tambah blok
          </span>

          {BLOCK_TYPES.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.type}
                type="button"
                onClick={() => addBlock(item.type)}
                className="inline-flex h-8 items-center gap-1.5 rounded-full border border-border/25 bg-card px-3 text-[13px] text-[#1f3a47] transition hover:border-sidebar-primary/60 hover:text-sidebar-primary dark:text-foreground"
              >
                <Icon size={13} />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* SAVE */}

        <div className="mt-2 flex flex-col gap-3 border-t border-sidebar-border pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[13px] text-muted-foreground">Isi konten disimpan terpisah dari detail laporan.</p>

          <button type="button" onClick={saveBlocks} disabled={saving} className={btnPrimary}>
            <Save size={16} />
            {saving ? "Menyimpan..." : "Simpan konten"}
          </button>
        </div>
      </div>
    </>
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
    <div className="space-y-1">
      {items.map((item, itemIndex) => (
        <div key={itemIndex} className="group/item flex items-start gap-3">
          <div
            className="
              w-6
              shrink-0
              pt-2
              text-right
              text-sm
              font-medium
              text-muted-foreground
            "
          >
            {ordered ? `${itemIndex + 1}.` : "•"}
          </div>

          <input
            ref={(element) => {
              inputRefs.current[itemIndex] = element;
            }}
            type="text"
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
            placeholder="Tulis item..."
            className="
              flex-1
              border-none
              bg-transparent
              py-2
              text-sm
              text-foreground
              outline-none
              placeholder:text-muted-foreground
            "
          />

          <button
            type="button"
            onClick={() => removeItem(itemIndex)}
            className="
              rounded-full
              p-1.5
              text-muted-foreground
              opacity-0
              transition-all
              hover:bg-destructive/10
              hover:text-destructive
              group-hover/item:opacity-100
            "
            title="Hapus item"
          >
            <X size={14} />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={() => addItem(items.length - 1)}
        className="
          ml-9
          inline-flex
          items-center
          gap-1.5
          rounded-full
          px-3
          py-1.5
          text-sm
          text-muted-foreground
          transition-colors
          hover:bg-sidebar-accent
          hover:text-foreground
        "
      >
        <Plus size={14} />
        Tambah item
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

  return (
    <div className="space-y-4">
      {/* TABLE */}

      <div className="overflow-x-auto rounded-2xl border border-border/30">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-[#dcefff] text-[#1f3a47] dark:bg-sidebar-accent dark:text-foreground">
              {headers.map((header, columnIndex) => (
                <th
                  key={columnIndex}
                  className="
                      min-w-[150px]
                      border-b
                      border-r
                      border-border/30
                      p-3
                    "
                >
                  <input
                    type="text"
                    value={header}
                    onChange={(e) => updateHeader(columnIndex, e.target.value)}
                    className="
                        w-full
                        bg-transparent
                        text-sm
                        font-semibold
                        text-foreground
                        outline-none
                        placeholder:text-muted-foreground
                      "
                    placeholder="Header"
                  />
                </th>
              ))}

              <th className="w-10 border-b border-border/30">
                <span className="text-xs text-muted-foreground">×</span>
              </th>
            </tr>
          </thead>

          <tbody>
            {rows.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="
                    transition-colors
                    hover:bg-sidebar-accent/40
                  "
              >
                {headers.map((_, columnIndex) => (
                  <td
                    key={columnIndex}
                    className="
                          border-b
                          border-r
                          border-border/30
                          p-3
                        "
                  >
                    <input
                      type="text"
                      value={row[columnIndex] || ""}
                      onChange={(e) => updateCell(rowIndex, columnIndex, e.target.value)}
                      className="
                            w-full
                            bg-transparent
                            text-sm
                            text-foreground
                            outline-none
                            placeholder:text-muted-foreground
                          "
                      placeholder="Isi cell..."
                    />
                  </td>
                ))}

                <td className="border-b border-border/30 text-center">
                  <button
                    type="button"
                    onClick={() => removeRow(rowIndex)}
                    disabled={rows.length <= 1}
                    className="
                        rounded-full
                        p-1.5
                        text-destructive
                        transition-colors
                        hover:bg-destructive/10
                        disabled:opacity-30
                      "
                    title="Hapus baris"
                  >
                    <X size={14} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* CONTROLS */}

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={addRow}
          className="
            inline-flex
            items-center
            gap-1.5
            rounded-full
            border
            border-border/30
            px-3
            py-2
            text-sm
            font-medium
            text-muted-foreground
            transition-colors
            hover:bg-sidebar-accent
            hover:text-foreground
          "
        >
          <Plus size={14} />
          Tambah Baris
        </button>

        <button
          type="button"
          onClick={addColumn}
          className="
            inline-flex
            items-center
            gap-1.5
            rounded-full
            border
            border-border/30
            px-3
            py-2
            text-sm
            font-medium
            text-muted-foreground
            transition-colors
            hover:bg-sidebar-accent
            hover:text-foreground
          "
        >
          <Plus size={14} />
          Tambah Kolom
        </button>

        <div className="mx-1 h-6 w-px bg-border/30" />

        {headers.map((_, columnIndex) => (
          <button
            key={columnIndex}
            type="button"
            onClick={() => removeColumn(columnIndex)}
            disabled={headers.length <= 1}
            className="
                rounded-full
                border
                border-red-500/20
                px-3
                py-1.5
                text-xs
                font-medium
                text-destructive
                transition-colors
                hover:bg-destructive/10
                disabled:opacity-30
              "
            title={`Hapus kolom ${columnIndex + 1}`}
          >
            × Kolom {columnIndex + 1}
          </button>
        ))}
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

  const alignment = block.metadata?.alignment || "center";

  return (
    <div className="space-y-5">
      {!imageUrl && (
        <div
          className="
            rounded-2xl
            border
            border-dashed
            border-border/30
            bg-background
            p-10
            text-center
          "
        >
          <div
            className="
              mx-auto
              flex
              h-14
              w-14
              items-center
              justify-center
              rounded-full
              border
              border-border/30
              bg-card
            "
          >
            <ImageIcon size={24} className="text-muted-foreground" />
          </div>

          <p className="mt-4 text-sm font-medium">Upload Gambar</p>

          <p className="mt-1 text-xs text-muted-foreground">JPG, PNG, atau WEBP — maksimal 5 MB</p>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) => uploadImage(e.target.files?.[0], index)}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={block.metadata?.uploading}
            className="
              mt-5
              inline-flex
              items-center
              gap-2
              rounded-full
              bg-foreground
              px-4
              py-2.5
              text-sm
              font-medium
              text-background
              transition-all
              hover:-translate-y-0.5
              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            <Upload size={16} />

            {block.metadata?.uploading ? "Mengupload..." : "Pilih Gambar"}
          </button>
        </div>
      )}

      {imageUrl && (
        <div>
          <div
            className={`flex ${
              alignment === "left" ? "justify-start" : alignment === "right" ? "justify-end" : "justify-center"
            }`}
          >
            <img
              src={imageUrl}
              alt={block.metadata?.caption || "Report image"}
              className="
                max-h-[600px]
                max-w-full
                rounded-2xl
                border
                border-border/30
                object-contain
              "
            />
          </div>

          <div className="mt-4 flex justify-center">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) => uploadImage(e.target.files?.[0], index)}
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={block.metadata?.uploading}
              className="
                inline-flex
                items-center
                gap-2
                rounded-full
                border
                border-border/30
                px-4
                py-2.5
                text-sm
                font-medium
                text-muted-foreground
                transition-colors
                hover:bg-sidebar-accent
                hover:text-foreground
                disabled:opacity-50
              "
            >
              <ImageIcon size={16} />

              {block.metadata?.uploading ? "Mengupload..." : "Ganti Gambar"}
            </button>
          </div>
        </div>
      )}

      {imageUrl && (
        <div>
          <label className="mb-2 block text-sm font-medium">Caption</label>

          <input
            type="text"
            value={block.metadata?.caption || ""}
            onChange={(e) => updateMetadata(index, "caption", e.target.value)}
            placeholder="Contoh: Screenshot hasil praktikum"
            className="
              w-full
              rounded-xl
              border
              border-border/30
              bg-background
              px-4
              py-3
              text-sm
              text-foreground
              outline-none
              transition
              placeholder:text-muted-foreground
              focus:border-sidebar-primary
              focus:ring-2
              focus:ring-sidebar-primary/20
            "
          />
        </div>
      )}

      {imageUrl && (
        <div>
          <label className="mb-2 block text-sm font-medium">Posisi Gambar</label>

          <div className="flex flex-wrap gap-2">
            {[
              ["left", "Kiri"],
              ["center", "Tengah"],
              ["right", "Kanan"],
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => updateMetadata(index, "alignment", value)}
                className={`
                    rounded-full
                    border
                    px-4
                    py-2
                    text-sm
                    font-medium
                    transition-all
                    ${
                      alignment === value
                        ? "border-sidebar-primary bg-foreground text-background"
                        : "border-border/30 text-muted-foreground hover:bg-sidebar-accent hover:text-foreground"
                    }
                  `}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/*
 * =============================================
 * BLOCK ADD MENU
 * =============================================
 */

function BlockAddMenu({ onSelect }) {
  const [open, setOpen] = useState(false);

  const handleSelect = (type) => {
    onSelect(type);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        title="Sisipkan blok di sini"
        className="inline-flex h-7 items-center gap-1 rounded-full bg-foreground px-2.5 text-xs font-semibold text-background shadow-sm transition hover:opacity-90"
      >
        <Plus size={13} />
        Sisipkan
        <ChevronDown size={12} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          className="
            absolute
            bottom-full
            left-1/2
            z-50
            mb-2
            w-60
            -translate-x-1/2
            overflow-hidden
            rounded-2xl
            border
            border-sidebar-border
            bg-background
            p-2
            shadow-xl
          "
        >
          {BLOCK_TYPES.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.type}
                type="button"
                onClick={() => handleSelect(item.type)}
                className="
                  flex
                  w-full
                  items-center
                  gap-3
                  rounded-xl
                  px-3
                  py-2.5
                  text-left
                  text-sm
                  transition-colors
                  hover:bg-sidebar-accent
                "
              >
                <span
                  className="
                    flex
                    h-8
                    w-8
                    shrink-0
                    items-center
                    justify-center
                    rounded-lg
                    border
                    border-border/30
                    bg-background
                    text-muted-foreground
                  "
                >
                  <Icon size={16} />
                </span>

                <span className="font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
