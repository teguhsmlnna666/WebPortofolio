import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Image as ImageIcon, LayoutGrid, List, Search } from "lucide-react";
import { motion } from "motion/react";

import Footer from "../components/ui/Footer";

const API_URL = import.meta.env.VITE_API_URL;
const STORAGE_URL = import.meta.env.VITE_STORAGE_URL;

// Desain: design-ref/public/Reports.dc.html (list) dan ReportsGrid.dc.html (grid).
const VIEW_KEY = "reports_view";

const time = (report) => new Date(report.created_at || 0).getTime() || 0;

// Judul tampilan tanpa awalan "Laporan Praktikum Pekan N - " (sudah ada label "Pekan N").
const displayTitle = (title = "") => title.replace(/^laporan\s+praktikum\s+pekan\s+\d+\s*[-–—:]\s*/i, "") || title;

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
});

function readInitialView(searchParams) {
  const fromQuery = searchParams.get("view");
  if (fromQuery === "grid" || fromQuery === "list") return fromQuery;
  try {
    return localStorage.getItem(VIEW_KEY) === "grid" ? "grid" : "list";
  } catch {
    return "list";
  }
}

// Cover laporan, atau placeholder bila kosong / gagal dimuat.
function Thumb({ report, iconSize = 22 }) {
  const [failed, setFailed] = useState(false);
  const src = getImageUrl(report.cover_image);

  if (!src || failed) {
    return (
      <span className="flex h-full w-full items-center justify-center bg-card text-[#4e7a8c] dark:text-muted-foreground">
        <ImageIcon size={iconSize} strokeWidth={1.5} aria-hidden="true" />
      </span>
    );
  }

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
    />
  );
}

function NewBadge() {
  return (
    <span className="shrink-0 rounded-full bg-[#e8f0fe] px-2.5 py-[3px] text-xs font-semibold text-[#1967d2] dark:bg-sidebar-accent dark:text-sidebar-primary">
      Baru
    </span>
  );
}

function ReportRow({ report, isNew }) {
  return (
    <Link
      to={`/reports/${report.slug}`}
      className="group grid grid-cols-[88px_minmax(0,1fr)_18px] items-center gap-4 border-t border-[#eceef1] py-4 first:border-t-0 dark:border-sidebar-border md:grid-cols-[64px_128px_minmax(0,1fr)_24px] md:gap-5 md:py-5 md:first:border-t"
    >
      <span className="hidden text-sm tabular-nums text-[#80868b] md:block">Pekan {report.week}</span>
      <span className="aspect-[16/10] w-[88px] overflow-hidden rounded-xl md:w-32 md:rounded-[14px]">
        <Thumb report={report} />
      </span>
      <span className="flex min-w-0 flex-col gap-1">
        <span className="flex items-center gap-2 text-[13px] tabular-nums text-[#80868b] md:hidden">
          Pekan {report.week}
          {isNew && <NewBadge />}
        </span>
        <span className="flex items-center gap-2.5 text-base font-semibold leading-snug transition-colors group-hover:text-sidebar-primary md:text-lg">
          <span className="line-clamp-2 md:line-clamp-1">{displayTitle(report.title)}</span>
          {isNew && (
            <span className="hidden md:inline-flex">
              <NewBadge />
            </span>
          )}
        </span>
        {report.description && (
          <span className="line-clamp-1 text-sm text-muted-foreground md:text-[15px]">{report.description}</span>
        )}
      </span>
      <ArrowUpRight
        size={18}
        aria-hidden="true"
        className="text-[#9aa0a6] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sidebar-primary"
      />
    </Link>
  );
}

function ReportCard({ report, isNew }) {
  return (
    <Link
      to={`/reports/${report.slug}`}
      className="group flex min-h-[200px] flex-col gap-3 rounded-[22px] bg-[#f6f8f9] p-3 pb-6 transition-colors hover:bg-[#eef1f3] dark:bg-card dark:hover:bg-[#252628]"
    >
      <span className="mb-1 aspect-[16/10] overflow-hidden rounded-[14px]">
        <Thumb report={report} iconSize={26} />
      </span>
      <span className="flex flex-1 flex-col gap-3 px-3">
        <span className="flex items-center gap-2.5 text-sm tabular-nums text-[#80868b]">
          Pekan {report.week}
          {isNew && <NewBadge />}
        </span>
        <span className="text-[19px] font-semibold leading-[1.3] tracking-[-0.01em] transition-colors group-hover:text-sidebar-primary">
          {displayTitle(report.title)}
        </span>
        {report.description && (
          <span className="line-clamp-3 text-[15px] leading-normal text-muted-foreground">{report.description}</span>
        )}
        <ArrowUpRight
          size={18}
          aria-hidden="true"
          className="mt-auto self-end text-[#9aa0a6] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-sidebar-primary"
        />
      </span>
    </Link>
  );
}

export default function Reports() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [view, setView] = useState(() => readInitialView(searchParams));

  /* =========================================================
     DATA DARI LARAVEL
  ========================================================== */

  const [apiReports, setApiReports] = useState([]);

  const [loadingApiReports, setLoadingApiReports] = useState(true);

  /* =========================================================
     AMBIL REPORT DARI LARAVEL
  ========================================================== */

  useEffect(() => {
    let cancelled = false;

    const fetchReports = async () => {
      try {
        setLoadingApiReports(true);

        const response = await fetch(`${API_URL}/reports?summary=1`, {
          headers: {
            Accept: "application/json",
          },
        });

        if (!response.ok) {
          throw new Error("Gagal mengambil laporan dari API.");
        }

        const data = await response.json();

        if (data.success && Array.isArray(data.data) && !cancelled) {
          /*
           * Hanya laporan published yang
           * ditampilkan ke halaman publik.
           */
          const publishedReports = data.data.filter((report) => report.status === "published");

          setApiReports(publishedReports);
        }
      } catch (error) {
        /*
         * Jika Laravel sedang tidak aktif,
         * halaman tidak menampilkan data laporan.
         */
        console.error("Gagal mengambil laporan Laravel:", error);

        if (!cancelled) {
          setApiReports([]);
        }
      } finally {
        if (!cancelled) {
          setLoadingApiReports(false);
        }
      }
    };

    fetchReports();

    return () => {
      cancelled = true;
    };
  }, []);

  /* =========================================================
     KELOMPOK, TAB, FILTER
  ========================================================== */

  // Laporan terbaru (paling baru dibuat) mendapat label "Baru".
  const newestId = useMemo(
    () => apiReports.reduce((best, report) => (!best || time(report) > time(best) ? report : best), null)?.id,
    [apiReports],
  );

  // Kategori diurutkan dari yang punya laporan paling baru; kategori kosong tidak muncul.
  const categories = useMemo(() => {
    const latest = new Map();
    apiReports.forEach((report) => {
      if (!report.category) return;
      latest.set(report.category, Math.max(latest.get(report.category) ?? 0, time(report)));
    });
    return [...latest.entries()].sort((a, b) => b[1] - a[1]).map(([name]) => name);
  }, [apiReports]);

  const groups = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return categories
      .filter((category) => activeCategory === "All" || category === activeCategory)
      .map((category) => {
        const items = apiReports
          .filter((report) => report.category === category)
          .filter((report) => !query || [report.title, report.description].join(" ").toLowerCase().includes(query))
          .sort((a, b) => (Number(b.week) || 0) - (Number(a.week) || 0) || time(b) - time(a));
        const total = apiReports.filter((report) => report.category === category).length;
        return { name: category, items, total };
      })
      .filter((group) => group.items.length > 0);
  }, [apiReports, categories, activeCategory, searchQuery]);

  const resultCount = groups.reduce((sum, group) => sum + group.items.length, 0);

  const changeView = useCallback(
    (next) => {
      setView(next);
      try {
        localStorage.setItem(VIEW_KEY, next);
      } catch {
        // localStorage tidak tersedia (mode privat): pilihan tetap berlaku di query.
      }
      const params = new URLSearchParams(searchParams);
      if (next === "grid") params.set("view", "grid");
      else params.delete("view");
      setSearchParams(params, { replace: true });
    },
    [searchParams, setSearchParams],
  );

  const resetFilters = () => {
    setActiveCategory("All");
    setSearchQuery("");
  };

  /* =========================================================
     RENDER
  ========================================================== */

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* =========================================================
          BACK BUTTON
      ========================================================== */}

      <Link
        to="/#reports"
        className="
          group
          fixed
          left-6
          top-6
          z-50
          inline-flex
          items-center
          gap-2
          rounded-full
          border
          border-border/70
          bg-background/70
          px-4
          py-2.5
          text-sm
          font-medium
          text-muted-foreground
          shadow-lg
          backdrop-blur-xl
          transition-all
          duration-300
          hover:-translate-y-0.5
          hover:bg-secondary
          hover:text-foreground
        "
      >
        <ArrowLeft
          size={16}
          className="
            transition-transform
            duration-300
            group-hover:-translate-x-1
          "
        />

        <span>Back to Reports</span>
      </Link>

      <div className="mx-auto flex max-w-[1120px] flex-col gap-12 px-6 pb-28 pt-28 sm:px-8 lg:gap-20 lg:pb-[140px] lg:pt-[152px]">
        {/* Header */}
        <motion.header {...fadeUp()} className="flex flex-col gap-4 lg:gap-5">
          <span className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#4e7a8c] dark:text-[#8fb3c2]">
            Reports
          </span>
          <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.04em] sm:text-5xl lg:text-[60px]">
            My learning process <span className="text-[#9aa0a6]">&amp; documentation.</span>
          </h1>
          <p className="max-w-[560px] text-base leading-relaxed text-muted-foreground sm:text-lg">
            Laporan praktikum per pekan, ditulis sebagai dokumentasi belajar.
          </p>
        </motion.header>

        {/* Tab kategori + pencarian + toggle tampilan */}
        <motion.div
          {...fadeUp(0.08)}
          className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-end md:justify-between md:border-b md:border-[#eceef1] md:dark:border-sidebar-border"
        >
          <nav
            role="tablist"
            aria-label="Filter kategori"
            className="order-2 -mb-px flex gap-7 overflow-x-auto overflow-y-hidden border-b border-[#eceef1] dark:border-sidebar-border md:order-none md:gap-8 md:border-0"
          >
            {["All", ...categories].map((category) => {
              const isActive = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCategory(category)}
                  className={`whitespace-nowrap border-b-2 pb-3.5 text-[15px] transition-colors ${
                    isActive
                      ? "border-foreground font-semibold text-foreground"
                      : "border-transparent text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </nav>

          <div className="order-1 flex items-center gap-5 md:order-none md:pb-2.5">
            <label className="flex min-w-0 flex-1 items-center gap-2.5 text-[#80868b] md:w-60 md:flex-none">
              <Search size={16} aria-hidden="true" className="shrink-0" />
              <input
                type="search"
                aria-label="Cari laporan"
                placeholder="Cari laporan"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="h-10 min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-[#80868b]"
              />
            </label>

            <div role="group" aria-label="Tampilan" className="flex shrink-0 gap-0.5 rounded-full bg-[#f1f3f4] p-[3px] dark:bg-card">
              {[
                ["list", "Tampilan list", List],
                ["grid", "Tampilan grid", LayoutGrid],
              ].map(([value, label, Icon]) => {
                const on = view === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-label={label}
                    aria-pressed={on}
                    onClick={() => changeView(value)}
                    className={`flex h-10 w-10 items-center justify-center rounded-full transition ${
                      on
                        ? "bg-background text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.12)] dark:bg-[#3c4043]"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon size={18} aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>

        {/* Daftar */}
        {loadingApiReports ? (
          <div className="flex min-h-[320px] items-center justify-center" role="status" aria-label="Memuat laporan">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-sidebar-border border-t-foreground" />
          </div>
        ) : groups.length === 0 ? (
          <div className="flex min-h-[280px] flex-col items-center justify-center gap-2 text-center">
            <h2 className="text-xl font-semibold">Laporan tidak ditemukan</h2>
            <p className="max-w-md text-[15px] leading-relaxed text-muted-foreground">
              {apiReports.length === 0
                ? "Belum ada laporan untuk ditampilkan."
                : "Tidak ada laporan yang sesuai dengan pencarian atau kategori yang dipilih."}
            </p>
            {apiReports.length > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="mt-3 text-[15px] font-semibold underline-offset-4 transition-colors hover:text-sidebar-primary hover:underline"
              >
                Tampilkan semua laporan
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-14 lg:gap-20">
            <p className="sr-only" aria-live="polite">
              {resultCount} laporan ditampilkan
            </p>
            {groups.map((group, groupIndex) =>
              view === "grid" ? (
                <motion.section
                  key={`grid-${group.name}`}
                  {...fadeUp(0.12 + groupIndex * 0.06)}
                  aria-label={group.name}
                  className="flex flex-col gap-6 lg:gap-7"
                >
                  <div className="flex items-baseline gap-3.5">
                    <h2 className="text-[26px] font-bold tracking-[-0.02em]">{group.name}</h2>
                    <span className="text-sm text-[#80868b]">{group.total} laporan</span>
                  </div>
                  <div className="grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5">
                    {group.items.map((report) => (
                      <ReportCard key={report.id} report={report} isNew={report.id === newestId} />
                    ))}
                  </div>
                </motion.section>
              ) : (
                <motion.section
                  key={`list-${group.name}`}
                  {...fadeUp(0.12 + groupIndex * 0.06)}
                  aria-label={group.name}
                  className="grid gap-3 md:grid-cols-[180px_minmax(0,1fr)] md:gap-10 lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12"
                >
                  <div className="flex items-baseline gap-3.5 md:flex-col md:gap-1.5">
                    <h2 className="text-[26px] font-bold tracking-[-0.02em]">{group.name}</h2>
                    <span className="text-sm text-[#80868b]">{group.total} laporan</span>
                  </div>
                  <div className="flex flex-col">
                    {group.items.map((report) => (
                      <ReportRow key={report.id} report={report} isNew={report.id === newestId} />
                    ))}
                  </div>
                </motion.section>
              ),
            )}
          </div>
        )}
      </div>

      <div className="border-t border-border" />

      {/* =====================================================
          FOOTER
      ====================================================== */}

      <Footer />
    </main>
  );
}

/* =========================================================
   IMAGE URL HELPER
========================================================== */

function getImageUrl(path) {
  if (!path) {
    return "";
  }

  if (path.startsWith("http://") || path.startsWith("https://")) {
    return path;
  }

  return `${STORAGE_URL}/${path}`;
}
