import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Image as ImageIcon, Search, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const API_URL = import.meta.env.VITE_API_URL;
const STORAGE_URL = import.meta.env.VITE_STORAGE_URL;

import Footer from "../components/ui/Footer";

// Urutan tab; kategori tanpa project disembunyikan (BRIEF).
const CATEGORY_ORDER = ["Web", "Mobile", "Java"];

const byNewest = (a, b) =>
  new Date(b.created_at || 0) - new Date(a.created_at || 0) || (Number(b.id) || 0) - (Number(a.id) || 0);

const techLine = (project) => (project.tech_stack || []).join(" · ");

const coverUrl = (project) => (project.cover_image ? `${STORAGE_URL}/${project.cover_image}` : "");

// Gambar cover, atau placeholder bila kosong / gagal dimuat.
function Cover({ project, featured = false }) {
  const [failed, setFailed] = useState(false);
  const src = coverUrl(project);

  if (!src || failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center gap-2.5 ${
          featured ? "bg-card text-[#4e7a8c] dark:text-muted-foreground" : "bg-[#f1f3f4] text-[#80868b] dark:bg-card"
        }`}
      >
        <ImageIcon size={featured ? 36 : 28} strokeWidth={1.5} aria-hidden="true" />
        {featured && <span className="px-6 text-center text-sm">{project.title}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={project.title}
      loading={featured ? "eager" : "lazy"}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
    />
  );
}

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] },
});

export default function Projects() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch(`${API_URL}/projects`);
        const result = await response.json();

        if (result.success) {
          setProjects(result.data);
        }
      } catch (error) {
        console.error("Gagal mengambil projects:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return [...projects].sort(byNewest).filter((project) => {
      const matchesCategory = activeCategory === "All" || project.category === activeCategory;

      if (!query) {
        return matchesCategory;
      }

      const searchableText = [project.title, project.description, project.category, ...(project.tech_stack || [])]
        .join(" ")
        .toLowerCase();

      return matchesCategory && searchableText.includes(query);
    });
  }, [projects, activeCategory, searchQuery]);

  // Tab dibuat dari kategori yang punya project.
  const categories = useMemo(() => {
    const present = [...new Set(projects.map((project) => project.category).filter(Boolean))];
    present.sort((a, b) => {
      const ia = CATEGORY_ORDER.indexOf(a);
      const ib = CATEGORY_ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
    });
    return ["All", ...present];
  }, [projects]);

  const [featured, ...others] = filteredProjects;

  const handleSearchToggle = () => {
    if (isSearchOpen) {
      setSearchQuery("");
    }

    setIsSearchOpen((prev) => !prev);
  };

  return (
    <main className="min-h-screen bg-background text-foreground">
      {/* =========================================================
          BACK BUTTON
      ========================================================== */}

      <Link
        to="/#projects"
        className="
          group fixed left-6 top-6 z-50
          inline-flex items-center gap-2
          rounded-full
          border border-border/70
          bg-background/70
          px-4 py-2.5
          text-sm font-medium
          text-muted-foreground
          shadow-lg
          backdrop-blur-xl
          transition-all duration-300
          hover:-translate-y-0.5
          hover:bg-secondary
          hover:text-foreground
        "
      >
        <ArrowLeft
          size={16}
          className="
            transition-transform duration-300
            group-hover:-translate-x-1
          "
        />

        <span>Back to Projects</span>
      </Link>

      {/* =========================================================
          SEARCH BAR
      ========================================================== */}

      <AnimatePresence>
        {isSearchOpen && (
          <motion.div
            initial={{
              opacity: 0,
              scaleX: 0.92,
            }}
            animate={{
              opacity: 1,
              scaleX: 1,
            }}
            exit={{
              opacity: 0,
              scaleX: 0.92,
            }}
            transition={{
              duration: 0.2,
            }}
            style={{
              width: "min(600px, calc(100vw - 8rem))",
              transformOrigin: "right center",
            }}
            className="
              fixed right-32 top-6 z-50
              overflow-hidden
              rounded-full
              border border-border/70
              bg-background/70
              shadow-lg
              backdrop-blur-xl
            "
          >
            <div className="flex h-11 items-center gap-3 px-4">
              <Search size={17} className="shrink-0 text-muted-foreground" />

              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                autoFocus
                placeholder="Cari project..."
                className="
                  h-full
                  w-full
                  bg-transparent
                  text-sm
                  text-foreground
                  outline-none
                  placeholder:text-muted-foreground
                "
              />

              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Hapus pencarian"
                  className="
                    shrink-0
                    rounded-full
                    p-1.5
                    text-muted-foreground
                    transition-colors
                    hover:bg-secondary
                    hover:text-foreground
                  "
                >
                  <X size={15} />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* =========================================================
          SEARCH BUTTON
      ========================================================== */}

      <button
        type="button"
        onClick={handleSearchToggle}
        aria-label={isSearchOpen ? "Tutup pencarian" : "Cari project"}
        className="
          fixed right-20 top-6 z-50
          rounded-full
          border border-border/70
          bg-background/70
          p-2.5
          text-muted-foreground
          shadow-lg
          backdrop-blur-xl
          transition-all duration-300
          hover:-translate-y-0.5
          hover:bg-secondary
          hover:text-foreground
        "
      >
        {isSearchOpen ? <X size={17} /> : <Search size={17} />}
      </button>

      {/* =========================================================
          KONTEN (design-ref/public/Projects.dc.html)
      ========================================================== */}

      <div className="mx-auto flex max-w-[1120px] flex-col gap-14 px-6 pb-28 pt-28 sm:px-8 lg:gap-20 lg:pb-[140px] lg:pt-[152px]">
        {/* Header */}
        <motion.header {...fadeUp()} className="flex flex-col gap-4 lg:gap-5">
          <span className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#4e7a8c] dark:text-[#8fb3c2]">
            Projects
          </span>
          <h1 className="text-[40px] font-bold leading-[1.05] tracking-[-0.04em] sm:text-5xl lg:text-[60px]">
            My projects <span className="text-[#9aa0a6]">&amp; works.</span>
          </h1>
          <p className="max-w-[560px] text-base leading-relaxed text-muted-foreground sm:text-lg">
            Hal-hal yang saya bangun selama kuliah dan eksplorasi mandiri.
          </p>
        </motion.header>

        <div className="flex flex-col gap-10 lg:gap-20">
          {/* Tab kategori + jumlah */}
          <motion.div
            {...fadeUp(0.08)}
            className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 border-b border-[#eceef1] dark:border-sidebar-border"
          >
            <nav role="tablist" aria-label="Filter kategori" className="-mb-px flex gap-7 overflow-x-auto overflow-y-hidden sm:gap-8">
              {categories.map((category) => {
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

            <span className="pb-3.5 text-sm text-[#80868b]">
              {loading ? "Memuat…" : `${filteredProjects.length} project`}
            </span>
          </motion.div>

          {loading ? (
            <div className="flex min-h-[320px] items-center justify-center" role="status" aria-label="Memuat project">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-sidebar-border border-t-foreground" />
            </div>
          ) : featured ? (
            <>
              {/* Project terbaru */}
              <motion.div key={`featured-${featured.slug}`} {...fadeUp(0.12)}>
                <Link to={`/projects/${featured.slug}`} className="group flex flex-col gap-6 lg:gap-7">
                  <div className="aspect-[16/10] overflow-hidden rounded-[22px] sm:aspect-[2/1] sm:rounded-[28px]">
                    <Cover project={featured} featured />
                  </div>

                  <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
                    <div className="flex max-w-[620px] flex-col gap-2.5">
                      <span className="text-sm text-[#80868b]">
                        {featured.category} · Terbaru
                      </span>
                      <h2 className="text-[28px] font-bold leading-[1.1] tracking-[-0.03em] transition-colors group-hover:text-sidebar-primary sm:text-4xl">
                        {featured.title}
                      </h2>
                      {featured.description && (
                        <p className="text-base leading-relaxed text-muted-foreground sm:text-[17px]">{featured.description}</p>
                      )}
                    </div>

                    <span className="flex items-center gap-2.5 text-[15px] font-semibold sm:pt-[30px]">
                      {techLine(featured)}
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                        <ArrowUpRight size={18} aria-hidden="true" />
                      </span>
                    </span>
                  </div>
                </Link>
              </motion.div>

              {/* Project lainnya */}
              {others.length > 0 && (
                <section
                  aria-label="Project lainnya"
                  className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-y-14"
                >
                  {others.map((project, index) => (
                    <motion.div key={project.id || project.slug} {...fadeUp(0.16 + index * 0.06)}>
                      <Link to={`/projects/${project.slug}`} className="group flex flex-col gap-[18px]">
                        <div className="aspect-[4/3] overflow-hidden rounded-[22px]">
                          <Cover project={project} />
                        </div>

                        <div className="flex flex-col gap-1.5">
                          <span className="text-[13px] text-[#80868b]">{project.category}</span>
                          <h3 className="text-[21px] font-bold tracking-[-0.02em] transition-colors group-hover:text-sidebar-primary">
                            {project.title}
                          </h3>
                          {project.description && (
                            <p className="line-clamp-3 text-[15px] leading-[1.55] text-muted-foreground">{project.description}</p>
                          )}
                          {techLine(project) && (
                            <span className="pt-1 text-sm text-[#3c4043] dark:text-[#c4c7c5]">{techLine(project)}</span>
                          )}
                        </div>
                      </Link>
                    </motion.div>
                  ))}
                </section>
              )}
            </>
          ) : (
            /* Kosong */
            <div className="flex min-h-[280px] flex-col items-center justify-center gap-2 text-center">
              <h2 className="text-xl font-semibold">Project tidak ditemukan</h2>
              <p className="max-w-md text-[15px] leading-relaxed text-muted-foreground">
                {projects.length === 0
                  ? "Belum ada project untuk ditampilkan."
                  : "Tidak ada project yang sesuai dengan pencarian atau kategori yang dipilih."}
              </p>
              {projects.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory("All");
                    setSearchQuery("");
                  }}
                  className="mt-3 text-[15px] font-semibold underline-offset-4 transition-colors hover:text-sidebar-primary hover:underline"
                >
                  Tampilkan semua project
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-border" />
      {/* =====================================================
                FOOTER
            ====================================================== */}
      <Footer />
    </main>
  );
}
