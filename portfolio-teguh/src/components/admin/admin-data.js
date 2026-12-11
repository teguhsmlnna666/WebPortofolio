// Data & helper bersama halaman admin (dipisah dari ui.jsx demi fast refresh).

// Kategori laporan & project (urutan tetap)
export const REPORT_CATEGORIES = ["Mobile", "Web", "Big Data", "Deep Learning"];
export const PROJECT_CATEGORIES = ["Web", "Java", "Mobile"];

// Biru untuk Web, netral untuk lainnya (sesuai mockup Reports)
export const categoryTone = (category) => (category === "Web" ? "blue" : "neutral");

// "3", "Pekan 3", "Week 3" -> "3"
export const weekNumber = (week) => String(week ?? "").match(/\d+/)?.[0] ?? (week || "–");

// Judul laporan untuk daftar admin: "Pekan N — Judul" (awalan "Laporan Praktikum Pekan N - " dibuang).
export const reportListTitle = (report) => {
  const title = String(report?.title ?? "");
  const clean = title.replace(/^laporan\s+praktikum\s+pekan\s+\d+\s*[-–—:]\s*/i, "") || title;
  const week = String(report?.week ?? "").match(/\d+/)?.[0];
  return week ? `Pekan ${week} — ${clean}` : clean;
};

// "published" -> "Published", "draft" -> "Draft"
export const statusLabel = (status) => (status === "published" ? "Published" : "Draft");
