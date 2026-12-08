// Data & helper bersama halaman admin (dipisah dari ui.jsx demi fast refresh).

// Kategori laporan & project (urutan tetap)
export const REPORT_CATEGORIES = ["Mobile", "Web", "Big Data", "Deep Learning"];
export const PROJECT_CATEGORIES = ["Web", "Java", "Mobile"];

// Biru untuk Web, netral untuk lainnya (sesuai mockup Reports)
export const categoryTone = (category) => (category === "Web" ? "blue" : "neutral");

// "3", "Pekan 3", "Week 3" -> "3"
export const weekNumber = (week) => String(week ?? "").match(/\d+/)?.[0] ?? (week || "–");
