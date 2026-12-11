import { useState } from "react";

// Data & helper bersama halaman admin (dipisah dari ui.jsx demi fast refresh).

// Kategori laporan & project (urutan tetap)
export const REPORT_CATEGORIES = ["Mobile", "Web", "Big Data", "Deep Learning"];
export const PROJECT_CATEGORIES = ["Web", "Java", "Mobile"];

// Biru untuk Web, netral untuk lainnya (sesuai mockup Reports)
export const categoryTone = (category) => (category === "Web" ? "blue" : "neutral");

// "3", "Pekan 3", "Week 3" -> "3"
export const weekNumber = (week) => String(week ?? "").match(/\d+/)?.[0] ?? (week || "–");

// Judul laporan untuk daftar admin: "Pekan N — Judul" (awalan "Laporan Praktikum Pekan N - " dibuang).
// Judul laporan tanpa awalan "Laporan Praktikum Pekan N - ".
export const reportCleanTitle = (report) => {
  const title = String(report?.title ?? "");
  return title.replace(/^laporan\s+praktikum\s+pekan\s+\d+\s*[-–—:]\s*/i, "") || title;
};

export const reportListTitle = (report) => {
  const clean = reportCleanTitle(report);
  const week = String(report?.week ?? "").match(/\d+/)?.[0];
  return week ? `Pekan ${week} — ${clean}` : clean;
};

// "published" -> "Published", "draft" -> "Draft"
export const statusLabel = (status) => (status === "published" ? "Published" : "Draft");

const STORAGE_URL = import.meta.env.VITE_STORAGE_URL;

// Path cover dari API -> URL gambar ("covers/x.jpg" -> STORAGE_URL/covers/x.jpg).
export const coverUrl = (path) => {
  if (!path) return "";
  return /^https?:\/\//.test(path) ? path : `${STORAGE_URL}/${path}`;
};

// Urutan daftar: terbaru, terlama, A–Z, Z–A.
const created = (item) => new Date(item.created_at || 0).getTime() || Number(item.id) || 0;
export const SORT_OPTIONS = [
  ["newest", "Terbaru"],
  ["oldest", "Terlama"],
  ["az", "Judul A–Z"],
  ["za", "Judul Z–A"],
];
const byTitle = (titleOf) => (a, b) => String(titleOf(a)).localeCompare(String(titleOf(b)), "id", { numeric: true });
// titleOf: judul yang dipakai untuk A–Z (mis. judul laporan tanpa awalan pekan).
export const sortItems = (items, sort, titleOf = (item) => item.title ?? "") => {
  const sorters = {
    newest: (a, b) => created(b) - created(a),
    oldest: (a, b) => created(a) - created(b),
    az: byTitle(titleOf),
    za: (a, b) => byTitle(titleOf)(b, a),
  };
  return [...items].sort(sorters[sort] ?? sorters.newest);
};

// Tampilan grid / list, diingat per halaman di localStorage.
export function useStoredView(key, fallback = "grid") {
  const [view, setView] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved === "grid" || saved === "list" ? saved : fallback;
    } catch {
      return fallback;
    }
  });
  const change = (next) => {
    setView(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      /* penyimpanan tidak tersedia */
    }
  };
  return [view, change];
}

