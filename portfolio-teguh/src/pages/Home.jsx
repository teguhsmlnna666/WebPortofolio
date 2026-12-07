import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  ArrowUpRight,
  Braces,
  ChartPie,
  Code2,
  Mail,
  MapPin,
  Smartphone,
} from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { Link } from "react-router-dom";
import Footer from "../components/ui/Footer";
import Toast from "../components/ui/Toast";
import VinylProfileCard from "../components/ui/VinylProfileCard";
import { VariableFontCursorProximity } from "../components/ui/variable-font-cursor-proximity";
import { gallery } from "../data/gallery";
import { setPageTitle } from "../lib/page-title";

gsap.registerPlugin(ScrollTrigger);

// Judul tab mengikuti section yang sedang dibaca ("teguhsmlnna - About", dst.).
// Capabilities & Learning Journey termasuk bagian About.
const SECTION_TITLES = [
  ["home", "Home"],
  ["about", "About"],
  ["skills", "About"],
  ["learning", "About"],
  ["portfolio", "Projects"],
  ["reports", "Reports"],
  ["gallery", "Gallery"],
  ["contact", "Contact"],
];

const API_URL = import.meta.env.VITE_API_URL;
const STORAGE_URL = import.meta.env.VITE_STORAGE_URL;

// Figma 5:351 / 10:420 — kontak.
const contactLinks = [
  { label: "Email", value: "teguhesamaulanna665@gmail.com", href: "mailto:teguhesamaulanna665@gmail.com", icon: Mail },
  { label: "GitHub", value: "github.com/teguhsmlnna666", href: "https://github.com/teguhsmlnna666", icon: FaGithub },
  {
    label: "LinkedIn",
    value: "linkedin.com/in/teguh-esa-maulanna",
    href: "https://www.linkedin.com/in/teguh-esa-maulanna-83820531b/",
    icon: FaLinkedin,
  },
];

// Figma 5:300 / 10:384 — bento 5 foto + petak "+N foto".
// Mobile: grid 6 kolom (1 besar, 2 sedang, 3 kecil). Desktop: 4 kolom x 3 baris.
const GALLERY_PREVIEW = 5;
const galleryPreview = gallery.slice(0, GALLERY_PREVIEW);
const extraPhotos = gallery.length - GALLERY_PREVIEW;
const galleryTileClasses = [
  "col-span-6 h-[clamp(170px,calc(100svh-594px),250px)] rounded-[22px] md:h-[380px] lg:col-[1] lg:row-[1/4] lg:h-auto lg:rounded-3xl",
  "col-span-3 h-[150px] rounded-[18px] md:h-[240px] lg:col-[2] lg:row-[1] lg:h-auto lg:rounded-3xl",
  "col-span-3 h-[150px] rounded-[18px] md:h-[240px] lg:col-[2] lg:row-[2/4] lg:h-auto lg:rounded-3xl",
  "col-span-2 h-[100px] rounded-2xl md:h-[160px] lg:col-[3/5] lg:row-[1/3] lg:h-auto lg:rounded-3xl",
  "col-span-2 h-[100px] rounded-2xl md:h-[160px] lg:col-[3] lg:row-[3] lg:h-auto lg:rounded-[20px]",
  "col-span-2 h-[100px] rounded-2xl md:h-[160px] lg:col-[4] lg:row-[3] lg:h-auto lg:rounded-[20px]",
];

// Figma 4:101 (desktop) / 9:291 (mobile). `short*` = teks versi mobile.
const skills = [
  {
    icon: Code2,
    tone: "text-[#1a73e8] bg-[#1a73e8]/14",
    title: "Web Development",
    shortTitle: "Web Dev",
    tags: ["HTML", "CSS", "JavaScript", "React", "Laravel"],
    shortTags: ["React", "Laravel"],
  },
  {
    icon: Braces,
    tone: "text-[#73b9ff] bg-[#73b9ff]/14",
    title: "Programming",
    shortTitle: "Programming",
    tags: ["Java", "Python", "Kotlin"],
    shortTags: ["Java", "Kotlin"],
  },
  {
    icon: Smartphone,
    tone: "text-[#00c2ff] bg-[#00c2ff]/14",
    title: "Mobile Development",
    shortTitle: "Mobile Dev",
    tags: ["Flutter", "Dart", "Android"],
    shortTags: ["Flutter", "Dart"],
  },
  {
    icon: ChartPie,
    tone: "text-[#73b9ff] bg-[#73b9ff]/14",
    title: "Data & AI",
    shortTitle: "Data & AI",
    tags: ["Python", "PyTorch", "Pandas", "PySpark"],
    shortTags: ["PyTorch", "Spark"],
  },
];

// Figma 4:191 (desktop) / 9:354 (mobile). `short*` = teks versi mobile.
const journey = [
  {
    year: "2024",
    title: "Memulai Perjalanan Informatika",
    description: "Mulai kuliah Informatika di Universitas Andalas dan membangun fondasi pemrograman.",
    shortDescription: "Mulai kuliah di Universitas Andalas dan membangun fondasi pemrograman.",
  },
  {
    year: "2025",
    title: "Web & Mobile Development",
    description: "Mengembangkan proyek web dan mulai mempelajari pengembangan aplikasi mobile dengan Flutter.",
    shortDescription: "Proyek web dan mulai belajar aplikasi mobile dengan Flutter.",
  },
  {
    year: "2026",
    title: "Data, AI & Software Development",
    shortTitle: "Data, AI & Software Dev",
    description: "Memperluas ke data, machine learning, deep learning, big data, dan pengembangan software.",
    shortDescription: "Data, machine learning, deep learning, big data, dan software.",
    current: true,
  },
];

// Figma component SectionLabel (2:23): "01 —— ABOUT ME"
function SectionLabel({ number, title }) {
  return (
    <p className="flex items-center gap-3 text-[13px] uppercase">
      <span className="font-bold tracking-[0.1em] text-secondary dark:text-primary">{number}</span>
      <span aria-hidden="true" data-label-bar className="h-0.5 w-7 origin-left bg-secondary dark:bg-primary" />
      <span className="font-semibold tracking-[0.18em] text-muted-foreground">{title}</span>
    </p>
  );
}

// Figma component Chip (2:27)
function Chip({ label }) {
  return (
    <span className="inline-flex rounded-full border border-border bg-card px-2 py-1 text-[13px] font-medium leading-normal md:px-3 md:py-1.5">
      {label}
    </span>
  );
}

export default function Home() {
  const heroRef = useRef(null);
  const mainRef = useRef(null);

  // Motion halus berbasis scroll (GSAP + ScrollTrigger, tersinkron dengan Lenis).
  // Hanya transform/opacity, sekali jalan (kecuali parallax hero), dan mati saat "kurangi gerakan".
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const hero = heroRef.current;
        const heroScroll = { trigger: hero, start: "top top", end: "bottom top", scrub: true };

        // Hero: konten naik pelan dan memudar saat di-scroll, vinyl sedikit lebih cepat.
        gsap.to("[data-hero-inner]", { yPercent: -8, opacity: 0.35, ease: "none", scrollTrigger: heroScroll });
        gsap.to(".js-hero-vinyl", { y: -48, ease: "none", scrollTrigger: { ...heroScroll } });

        // Garis aksen pada label section tumbuh dari kiri.
        gsap.utils.toArray("[data-label-bar]").forEach((bar) => {
          gsap.from(bar, {
            scaleX: 0,
            duration: 0.9,
            ease: "power3.out",
            scrollTrigger: { trigger: bar, start: "top 92%", once: true },
          });
        });

        // Elemen yang belum punya animasi masuk: naik sedikit sambil muncul.
        gsap.utils.toArray("[data-reveal]").forEach((el) => {
          gsap.from(el, {
            y: 24,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        });

        // Gallery: petak muncul bergantian.
        const grid = mainRef.current?.querySelector("[data-gallery-grid]");
        if (grid) {
          gsap.from(grid.querySelectorAll("[data-gallery-tile]"), {
            y: 28,
            scale: 0.97,
            opacity: 0,
            duration: 0.8,
            stagger: 0.07,
            ease: "power3.out",
            clearProps: "transform,opacity",
            scrollTrigger: { trigger: grid, start: "top 82%", once: true },
          });
        }
      });
    }, mainRef);

    return () => ctx.revert();
  }, []);
  const [projectFilter, setProjectFilter] = useState("All");

  const [projects, setProjects] = useState([]);
  // Semua laporan published, terurut dari pekan terbaru.
  const [reports, setReports] = useState([]);
  const [reportsLoading, setReportsLoading] = useState(true);

  const reportCount = reports.length;
  const latestReports = reports.slice(0, 5);
  const reportCategories = [...new Set(reports.map((report) => report.category).filter(Boolean))];
  const latestWeek = reports.reduce((max, report) => Math.max(max, Number(report.week) || 0), 0);

  const [projectsLoading, setProjectsLoading] = useState(true);
  const [activeSlide, setActiveSlide] = useState(0);
  const carouselRef = useRef(null);

  // Tab filter mengikuti kategori yang benar-benar ada di data (admin: Web/Java/Mobile).
  const projectCategories = ["All", ...new Set(projects.map((project) => project.category).filter(Boolean))];

  const filteredProjects =
    projectFilter === "All" ? projects : projects.filter((project) => project.category === projectFilter);

  // Home hanya menampilkan 3 proyek terbaru; sisanya di /projects.
  const featuredProjects = filteredProjects.slice(0, 3);

  const changeProjectFilter = (category) => {
    setProjectFilter(category);
    setActiveSlide(0);
    carouselRef.current?.scrollTo({ left: 0 });
  };

  const handleCarouselScroll = (event) => {
    const track = event.currentTarget;
    const card = track.firstElementChild;
    if (!card) return;
    const step = card.offsetWidth + 14;
    setActiveSlide(Math.min(featuredProjects.length - 1, Math.round(track.scrollLeft / step)));
  };

  const goToSlide = (index) => {
    const track = carouselRef.current;
    const card = track?.children[index];
    if (!card) return;
    track.scrollTo({ left: card.offsetLeft - track.offsetLeft, behavior: "smooth" });
  };

  const [contactSending, setContactSending] = useState(false);
  const [contactToast, setContactToast] = useState(null);

  const handleContactSubmit = async (e) => {
    e.preventDefault();

    if (contactSending) return;

    const form = e.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: formData.get("name"),
      email: formData.get("email"),
      subject: formData.get("subject"),
      message: formData.get("message"),
    };

    setContactSending(true);
    setContactToast(null);

    try {
      const response = await fetch(`${API_URL}/contact`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        const validationMessage = data.errors ? Object.values(data.errors).flat()[0] : data.message;

        throw new Error(validationMessage || "Gagal mengirim pesan.");
      }

      form.reset();

      setContactToast({
        message: "Pesan berhasil dikirim.",
        type: "success",
      });
    } catch (error) {
      setContactToast({
        message: error.message || "Terjadi kesalahan saat mengirim pesan.",
        type: "error",
      });
    } finally {
      setContactSending(false);
    }
  };

  useEffect(() => {
    let current = "";
    let frame = 0;

    const update = () => {
      frame = 0;
      // Section aktif = section terakhir yang bagian atasnya sudah lewat ~1/3 layar.
      const line = window.scrollY + window.innerHeight / 3;
      let title = SECTION_TITLES[0][1];

      for (const [id, label] of SECTION_TITLES) {
        const element = document.getElementById(id);
        if (element && element.offsetTop <= line) title = label;
      }

      if (title !== current) {
        current = title;
        setPageTitle(title);
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch(`${API_URL}/projects`);

        if (!response.ok) {
          throw new Error("Gagal mengambil data project.");
        }

        const data = await response.json();

        const projectData = Array.isArray(data) ? data : data.data || [];

        setProjects(projectData);
      } catch (error) {
        console.error("Gagal mengambil project:", error);
        setProjects([]);
      } finally {
        setProjectsLoading(false);
      }
    };

    fetchProjects();
  }, []);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await fetch(`${API_URL}/reports?summary=1`);

        if (!response.ok) {
          throw new Error("Gagal mengambil data laporan.");
        }

        const data = await response.json();

        const reportData = Array.isArray(data) ? data : data.data || [];

        const publishedReports = reportData
          .filter((report) => report.status === "published")
          .sort((a, b) => Number(b.week) - Number(a.week) || Number(b.id) - Number(a.id));

        setReports(publishedReports);
      } catch (error) {
        console.error("Gagal mengambil laporan:", error);
        setReports([]);
      } finally {
        setReportsLoading(false);
      }
    };

    fetchReports();
  }, []);

  // Tinggi section bisa berubah setelah data API masuk: hitung ulang posisi ScrollTrigger.
  useEffect(() => {
    if (!projectsLoading && !reportsLoading) ScrollTrigger.refresh();
  }, [projectsLoading, reportsLoading]);

  return (
    <main ref={mainRef} className="overflow-hidden">
      <Toast
        message={contactToast?.message}
        type={contactToast?.type || "success"}
        onClose={() => setContactToast(null)}
      />
      {/* =====================================================
          HERO
      ====================================================== */}
      {/* Hero: hero-handoff/hero-reference.html (token di index.css: --hero-*) */}
      <section
        id="home"
        ref={heroRef}
        className="relative flex min-h-[100svh] items-center overflow-x-clip bg-hero-bg px-6 pb-8 pt-[6.5rem] font-hero-sans text-hero-ink lg:px-8 lg:pb-14 lg:pt-[8.5rem]"
      >
        <div data-hero-inner className="mx-auto flex w-full max-w-7xl flex-col gap-7 lg:flex-row lg:items-center lg:gap-14">
          {/* Kiri: label, nama, intro, aksi */}
          <motion.div
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="flex min-w-0 flex-1 flex-col gap-5 lg:gap-8"
          >
            <p className="font-hero-mono text-[13px] font-medium tracking-[0.04em] text-hero-muted">
              Informatics &apos;24 — Universitas Andalas
            </p>

            <h1 className="text-[clamp(56px,7.2vw,108px)] font-semibold leading-[0.96] tracking-[-0.045em]">
              {/* Satu font (Inter Tight variable): huruf menebal saat kursor mendekat (desktop). */}
              {["Teguh Esa", "Maulanna"].map((line, i) => (
                <span key={line}>
                  {i > 0 && <br />}
                  <VariableFontCursorProximity
                    containerRef={heroRef}
                    falloff="gaussian"
                    radius={160}
                    fromFontVariationSettings="'wght' 600"
                    toFontVariationSettings="'wght' 900"
                  >
                    {line}
                  </VariableFontCursorProximity>
                </span>
              ))}
              <span className="text-hero-accent">.</span>
            </h1>

            <p className="max-w-[440px] text-base leading-[1.6] text-hero-muted sm:text-[19px]">
              Informatics student learning by building — mobile apps, data dashboards, and the web.
            </p>

            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-0 lg:pt-2">
              <a
                href="#portfolio"
                className="group inline-flex h-14 items-center gap-4 rounded-full bg-hero-ink pl-[26px] pr-2 text-base font-medium text-hero-bg transition-colors hover:bg-black dark:hover:bg-white"
              >
                View Portfolio
                <span
                  aria-hidden="true"
                  className="grid size-10 place-items-center rounded-full bg-hero-accent text-[#111318] transition-transform duration-300 group-hover:rotate-45"
                >
                  <ArrowUpRight size={18} strokeWidth={2.25} />
                </span>
              </a>

              <a
                href="#reports"
                className="group relative inline-flex min-h-11 items-center gap-2.5 text-base font-medium after:absolute after:inset-x-0 after:bottom-2 after:h-[1.5px] after:origin-left after:scale-x-[0.35] after:bg-hero-ink after:transition-transform after:duration-300 hover:after:scale-x-100"
              >
                Explore Reports
                <ArrowRight size={18} aria-hidden="true" />
              </a>
            </div>
          </motion.div>

          {/* Kanan: kartu vinyl (hover di desktop / ketuk di HP untuk membuka) */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.15 }}
            className="flex min-w-0 flex-1 flex-col items-center gap-5 [--hero-vinyl:clamp(10rem,min(calc((100vw-3rem)/1.45),calc(100svh-38rem)),18rem)] md:[--hero-vinyl:clamp(14rem,min(40vw,calc(100svh-38rem)),22rem)] lg:gap-7 lg:[--hero-vinyl:clamp(16rem,min(32vw,calc(100svh-17rem)),28rem)]"
          >
            <VinylProfileCard
              className="js-hero-vinyl"
              size="var(--hero-vinyl)"
              coverImage="/images/profil.jpg"
              title="Teguh Esa Maulanna"
              showCaption={false}
            />

            <p className="m-0 flex items-center gap-2.5 font-hero-mono text-xs font-medium tracking-[0.06em] text-hero-muted">
              <span aria-hidden="true" className="inline-flex h-3 items-end gap-0.5">
                <i className="h-[7px] w-[3px] rounded-sm bg-hero-ink" />
                <i className="h-3 w-[3px] rounded-sm bg-hero-ink" />
                <i className="h-[5px] w-[3px] rounded-sm bg-hero-ink" />
              </span>
              NOW PLAYING — VISUAL STUDIO CODE
            </p>
          </motion.div>
        </div>
      </section>

      {/* =====================================================
          ABOUT
      ====================================================== */}
      {/* Fit-to-screen: Figma 4:56 (desktop) / 9:261 (mobile) */}
      <section
        id="about"
        className="flex min-h-[calc(100svh-5rem)] items-center border-t border-sidebar-border px-6 pb-8 pt-6 short:pb-6 short:pt-4 lg:px-8 lg:py-14 lg:short:py-8"
      >
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-4 short:gap-3 lg:flex-row lg:items-center lg:gap-20 lg:max-xl:gap-12">
          {/* Photo */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
            className="group relative h-[clamp(150px,calc(100svh-38rem),230px)] w-full shrink-0 overflow-hidden rounded-3xl bg-gradient-to-br from-[#edf7ff] to-[#dbe0e8] sm:h-[320px] lg:h-[min(660px,calc(100svh-5rem-7rem))] lg:w-[min(480px,40%)] lg:rounded-[28px]"
          >
            <img
              src="/images/profil2.jpg"
              alt="Teguh Esa Maulanna"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
          </motion.div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="flex min-w-0 flex-1 flex-col items-start gap-4 short:gap-3 lg:gap-6 lg:short:gap-4"
          >
            <SectionLabel number="01" title="About Me" />

            <h2 className="max-w-[700px] text-[30px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[44px] lg:text-[clamp(2.5rem,3.6vw,3.25rem)] lg:leading-[1.08]">
              Learning technology by <span className="text-primary">actually building things.</span>
            </h2>

            <p className="max-w-[660px] text-[15px] leading-[1.55] text-muted-foreground lg:text-lg lg:short:text-base">
              <span className="md:hidden">
                Mahasiswa Informatika Universitas Andalas yang belajar lewat perkuliahan, praktikum, proyek, dan
                eksplorasi mandiri.
              </span>
              <span className="hidden md:inline">
                Saya mahasiswa Informatika Universitas Andalas yang terus mengembangkan kemampuan melalui perkuliahan,
                praktikum, proyek, dan eksplorasi mandiri.
              </span>
            </p>

            {/* Personal note */}
            <div className="flex w-full flex-col gap-1.5 rounded-2xl border border-border/20 bg-card p-4 short:p-3.5 lg:gap-2.5 lg:rounded-[20px] lg:p-6 lg:short:p-5">
              <h3 className="text-[15px] font-bold lg:text-lg">A student with curiosity for technology.</h3>
              <p className="text-[13px] leading-normal text-muted-foreground lg:max-w-[600px] lg:text-[15px] lg:leading-[1.55]">
                <span className="md:hidden">
                  Music keeps me going through every deadline — I want to build impactful tech and explore the world.
                </span>
                <span className="hidden md:inline">
                  I enjoy listening to music — it keeps me going through every deadline. My vision is to build
                  impactful technology and explore the world, combining coding with discovering new places and ideas.
                </span>
              </p>
            </div>

            {/* Stats */}
            <div className="grid w-full grid-cols-3 gap-2.5 lg:gap-4">
              {[
                { value: "2024", short: "Started", long: "Started journey" },
                { value: reportCount ? `${reportCount}+` : "—", short: "Reports", long: "Reports published" },
                { value: "∞", short: "To learn", long: "Things to learn" },
              ].map((stat) => (
                <div
                  key={stat.long}
                  className="flex min-w-0 flex-col gap-0.5 rounded-[14px] border border-sidebar-border bg-background px-3.5 py-3 short:py-2.5 lg:gap-1 lg:rounded-2xl lg:px-5 lg:py-4 lg:short:py-3"
                >
                  <p className="text-[22px] font-bold lg:text-[28px]">{stat.value}</p>
                  <p className="truncate text-xs font-medium text-muted-foreground lg:text-[13px]">
                    <span className="md:hidden">{stat.short}</span>
                    <span className="hidden md:inline">{stat.long}</span>
                  </p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* =====================================================
          SKILLS
      ====================================================== */}
      {/* Fit-to-screen: Figma 4:101 (desktop) / 9:291 (mobile) */}
      <section
        id="skills"
        className="flex min-h-[calc(100svh-5rem)] items-center border-t border-sidebar-border px-6 pb-8 pt-6 short:pb-6 short:pt-4 lg:px-8 lg:py-14 lg:short:py-8"
      >
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 short:gap-4 lg:gap-12 lg:short:gap-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
            className="flex flex-col gap-3.5 lg:flex-row lg:items-end lg:gap-20"
          >
            <div className="flex min-w-0 flex-1 flex-col items-start gap-3.5 lg:gap-5">
              <SectionLabel number="02" title="Capabilities" />
              <h2 className="text-[32px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[44px] lg:text-5xl lg:leading-[1.08]">
                Things I learn <span className="text-primary">and work with.</span>
              </h2>
            </div>
            <p className="text-sm leading-normal text-muted-foreground md:text-base lg:w-[420px] lg:shrink-0 lg:text-[17px] lg:leading-[1.55]">
              <span className="md:hidden">Teknologi yang terus saya kembangkan lewat kuliah, praktikum, dan proyek.</span>
              <span className="hidden md:inline">
                Teknologi yang saya gunakan dan terus saya kembangkan melalui perkuliahan, praktikum, dan proyek.
              </span>
            </p>
          </motion.div>

          {/* Cards: 2x2 di mobile/tablet, 4 kolom di desktop */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
            {skills.map((skill, index) => {
              const Icon = skill.icon;

              return (
                <motion.div
                  key={skill.title}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  className="flex min-h-[200px] min-w-0 flex-col gap-2.5 rounded-[18px] border border-border/20 bg-card p-4 transition duration-300 hover:-translate-y-1 hover:shadow-lg md:gap-4 md:p-6 lg:h-[min(420px,calc(100svh-5rem-17rem))] lg:min-h-[260px] lg:rounded-3xl lg:p-7 lg:max-xl:gap-3 lg:max-xl:p-5"
                >
                  <div
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl lg:size-[52px] lg:rounded-[14px] ${skill.tone}`}
                  >
                    <Icon className="size-[18px] lg:size-[22px]" strokeWidth={2.25} />
                  </div>

                  <h3 className="text-base font-bold md:text-xl lg:text-[22px] lg:max-xl:text-lg">
                    <span className="md:hidden">{skill.shortTitle}</span>
                    <span className="hidden md:inline">{skill.title}</span>
                  </h3>

                  <p className="text-xs leading-[1.45] text-muted-foreground md:text-[15px] md:leading-normal lg:max-xl:text-sm">
                    <span className="md:hidden">{skill.shortDescription}</span>
                    <span className="hidden md:inline">{skill.description}</span>
                  </p>

                  <div className="mt-auto flex flex-wrap gap-1 pt-1 md:hidden">
                    {skill.shortTags.map((tag) => (
                      <Chip key={tag} label={tag} />
                    ))}
                  </div>
                  <div className="mt-auto hidden flex-wrap gap-1.5 pt-1 md:flex">
                    {skill.tags.map((tag) => (
                      <Chip key={tag} label={tag} />
                    ))}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =====================================================
          LEARNING JOURNEY
      ====================================================== */}
      {/* Fit-to-screen: Figma 4:191 (desktop) / 9:354 (mobile) */}
      <section
        id="learning"
        className="flex min-h-[calc(100svh-5rem)] items-center border-t border-sidebar-border px-6 pb-8 pt-6 short:pb-6 short:pt-4 lg:px-8 lg:py-14 lg:short:py-8"
      >
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 short:gap-4 lg:gap-16 lg:short:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
            className="flex flex-col items-start gap-3.5 lg:gap-5"
          >
            <SectionLabel number="03" title="Learning Journey" />
            <h2 className="text-[32px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[44px] lg:text-[52px] lg:leading-[1.08]">
              From learning <span className="text-primary">to building.</span>
            </h2>
          </motion.div>

          {/* Timeline: rel vertikal di kiri (mobile/tablet), horizontal di atas kartu (desktop) */}
          <ol className="flex flex-col lg:h-[min(377px,calc(100svh-5rem-19rem))] lg:min-h-[320px] lg:flex-row lg:gap-6">
            {journey.map((item, index) => {
              const isLast = index === journey.length - 1;

              return (
                <motion.li
                  key={item.year}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className={`flex min-w-0 gap-4 lg:flex-1 lg:flex-col lg:gap-5 ${isLast ? "" : "pb-3.5 lg:pb-0"}`}
                >
                  {/* Rail: titik + garis */}
                  <div aria-hidden="true" className="flex shrink-0 flex-col items-center lg:flex-row lg:gap-3">
                    <span
                      className={`size-3.5 shrink-0 rounded-full border-2 ${
                        item.current
                          ? "border-secondary bg-secondary dark:border-primary dark:bg-primary"
                          : "border-border/20 bg-background dark:border-border"
                      }`}
                    />
                    <span
                      className={`w-0.5 flex-1 lg:h-0.5 lg:w-auto lg:bg-sidebar-border ${
                        isLast ? "bg-transparent" : "bg-sidebar-border"
                      }`}
                    />
                  </div>

                  {/* Card */}
                  <div
                    className={`flex min-w-0 flex-1 flex-col items-start gap-1.5 rounded-[18px] border p-[18px] short:p-4 lg:gap-3.5 lg:rounded-3xl lg:p-8 ${
                      item.current ? "border-border/20 bg-card" : "border-sidebar-border bg-background"
                    }`}
                  >
                    <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-start lg:gap-3.5">
                      <p
                        className={`text-[30px] font-black tracking-[-0.02em] lg:text-[64px] lg:leading-none lg:tracking-[-0.03em] ${
                          item.current ? "text-secondary dark:text-primary" : "text-primary"
                        }`}
                      >
                        {item.year}
                      </p>
                      {item.current && <Chip label="Sekarang" />}
                    </div>

                    <h3 className="text-base font-bold md:text-lg lg:text-[22px]">
                      {item.shortTitle ? (
                        <>
                          <span className="md:hidden">{item.shortTitle}</span>
                          <span className="hidden md:inline">{item.title}</span>
                        </>
                      ) : (
                        item.title
                      )}
                    </h3>

                    <p className="text-[13px] leading-normal text-muted-foreground md:text-[15px] md:leading-[1.55]">
                      <span className="md:hidden">{item.shortDescription}</span>
                      <span className="hidden md:inline">{item.description}</span>
                    </p>
                  </div>
                </motion.li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* =====================================================
          PORTFOLIO
      ====================================================== */}
      {/* Fit-to-screen: Figma 5:107 (desktop) / 10:262 (mobile) */}
      <section
        id="portfolio"
        className="flex min-h-[calc(100svh-5rem)] items-center border-t border-sidebar-border px-6 pb-8 pt-6 short:pb-6 short:pt-4 lg:px-8 lg:py-14 lg:short:py-8"
      >
        <div className="mx-auto flex w-full min-w-0 max-w-[1200px] flex-col gap-5 lg:gap-10">
          {/* Header + filter */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
            className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between lg:gap-10"
          >
            <div className="flex flex-col items-start gap-3.5 lg:gap-5">
              <SectionLabel number="04" title="Selected Work" />
              <h2 className="text-[32px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[44px] lg:text-5xl lg:leading-[1.08]">
                Projects I&apos;ve <span className="text-primary">worked on.</span>
              </h2>
            </div>

            {projectCategories.length > 1 && (
              <div
                role="tablist"
                aria-label="Filter kategori proyek"
                className="-mx-6 overflow-x-auto px-6 [scrollbar-width:none] lg:mx-0 lg:px-0 [&::-webkit-scrollbar]:hidden"
              >
                <div className="inline-flex gap-1 rounded-full border border-sidebar-border bg-sidebar p-1">
                  {projectCategories.map((category) => {
                    const active = projectFilter === category;

                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => changeProjectFilter(category)}
                        className={`shrink-0 rounded-full px-4 py-[7px] text-[13px] transition-colors lg:px-[18px] lg:py-2 lg:text-sm ${
                          active
                            ? "bg-foreground font-semibold text-background"
                            : "font-medium text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>

          {/* Cards: carousel scroll-snap di mobile/tablet, 3 kolom di desktop */}
          {featuredProjects.length > 0 ? (
            <div
              ref={carouselRef}
              onScroll={handleCarouselScroll}
              className="-mx-6 flex snap-x snap-mandatory gap-3.5 overflow-x-auto scroll-px-6 px-6 [scrollbar-width:none] lg:mx-0 lg:grid lg:snap-none lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
            >
              {featuredProjects.map((project, index) => (
                <motion.article
                  key={project.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.5, delay: index * 0.08 }}
                  className="group w-[300px] max-w-[calc(100vw-5.5rem)] shrink-0 snap-start overflow-hidden rounded-[22px] border border-sidebar-border bg-background transition duration-300 hover:-translate-y-1 hover:shadow-lg md:w-[340px] lg:w-auto lg:max-w-none lg:rounded-3xl"
                >
                  <Link to={`/projects/${project.slug}`} className="flex h-full flex-col">
                    {/* Cover */}
                    <div className="relative h-[170px] shrink-0 overflow-hidden bg-gradient-to-br from-[#edf7ff] to-[#dbe0e8] dark:from-[#1e2a33] dark:to-[#1e1f20] lg:h-[clamp(100px,calc(100svh-5rem-33rem),240px)]">
                      {project.cover_image ? (
                        <img
                          src={`${STORAGE_URL}/${project.cover_image}`}
                          alt={project.title}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center px-6 text-center text-xl font-bold tracking-tight text-muted-foreground/70">
                          {project.title}
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex flex-1 flex-col items-start gap-2 p-[18px] lg:gap-3 lg:p-6">
                      {project.category && (
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-secondary dark:text-primary lg:text-[11px]">
                          {project.category}
                        </p>
                      )}

                      <div className="flex w-full items-center justify-between gap-3">
                        <h3 className="truncate text-[19px] font-bold lg:text-[22px]">{project.title}</h3>
                        <ArrowRight
                          aria-hidden="true"
                          className="size-[18px] shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 lg:size-5"
                        />
                      </div>

                      <p className="line-clamp-3 text-[13px] leading-normal text-muted-foreground lg:line-clamp-2 lg:text-[15px]">
                        {project.description}
                      </p>

                      {project.tech_stack?.length > 0 && (
                        <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
                          {project.tech_stack.slice(0, 3).map((tech, techIndex) => (
                            <span key={tech} className={techIndex === 2 ? "hidden lg:inline-flex" : "inline-flex"}>
                              <Chip label={tech} />
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </Link>
                </motion.article>
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-sidebar-border px-6 py-14 text-center">
              <p className="font-semibold">{projectsLoading ? "Memuat proyek…" : "Belum ada proyek untuk ditampilkan."}</p>
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between gap-4">
            {/* Pager (mobile/tablet) */}
            <div className="flex items-center gap-1.5 lg:hidden">
              {featuredProjects.length > 1 &&
                featuredProjects.map((project, index) => (
                  <button
                    key={project.id}
                    type="button"
                    aria-label={`Tampilkan proyek ${index + 1}`}
                    onClick={() => goToSlide(index)}
                    className={`h-1.5 rounded-full transition-all ${
                      index === activeSlide ? "w-5 bg-secondary dark:bg-primary" : "w-1.5 bg-sidebar-border"
                    }`}
                  />
                ))}
            </div>

            <p className="hidden text-sm text-muted-foreground lg:block">
              {filteredProjects.length > 0 &&
                `Menampilkan ${featuredProjects.length} dari ${filteredProjects.length} proyek`}
            </p>

            <Link
              to="/projects"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold lg:gap-2 lg:text-[15px]"
            >
              <span className="lg:hidden">View all</span>
              <span className="hidden lg:inline">View all projects</span>
              <ArrowRight
                aria-hidden="true"
                className="size-4 text-secondary transition-transform dark:text-primary group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* =====================================================
          REPORTS
      ====================================================== */}
      {/* Fit-to-screen: Figma 5:201 (desktop) / 10:323 (mobile) */}
      <section
        id="reports"
        className="flex min-h-[calc(100svh-5rem)] items-center border-t border-sidebar-border px-6 pb-8 pt-6 short:pb-6 short:pt-4 lg:px-8 lg:py-14 lg:short:py-8"
      >
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-[18px] lg:flex-row lg:items-center lg:gap-[72px]">
          {/* Intro */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.7 }}
            className="flex flex-col items-start gap-[18px] lg:w-[420px] lg:shrink-0 lg:gap-6"
          >
            <div className="flex flex-col items-start gap-3.5 lg:gap-6">
              <span className="md:hidden">
                <SectionLabel number="05" title="Reports" />
              </span>
              <span className="hidden md:block">
                <SectionLabel number="05" title="Reports & Documentation" />
              </span>
              <h2 className="text-[32px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[44px] lg:text-5xl lg:leading-[1.08]">
                Documenting the <span className="text-primary">learning process.</span>
              </h2>
            </div>

            <p className="hidden max-w-[400px] text-[17px] leading-[1.55] text-muted-foreground md:block">
              Kumpulan laporan dan dokumentasi praktikum dari setiap mata kuliah.
            </p>

            {/* Statistik: kartu di mobile, angka besar di desktop */}
            <dl className="grid w-full grid-cols-3 gap-2.5 md:flex md:w-auto md:gap-8">
              {[
                { value: reportCount, label: "Laporan", short: "Laporan" },
                { value: reportCategories.length, label: "Kategori", short: "Kategori" },
                { value: latestWeek, label: "Pekan terakhir", short: "Pekan" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="flex min-w-0 flex-col-reverse rounded-[14px] border border-sidebar-border px-3.5 py-2.5 md:gap-0.5 md:rounded-none md:border-0 md:p-0"
                >
                  <dt className="truncate text-xs font-medium text-muted-foreground md:text-[13px]">
                    <span className="md:hidden">{stat.short}</span>
                    <span className="hidden md:inline">{stat.label}</span>
                  </dt>
                  <dd className="text-[22px] font-black md:text-4xl">{reportsLoading || !stat.value ? "—" : stat.value}</dd>
                </div>
              ))}
            </dl>

            {reportCategories.length > 0 && (
              <div className="hidden flex-wrap gap-1.5 md:flex">
                {reportCategories.map((category) => (
                  <Chip key={category} label={category} />
                ))}
              </div>
            )}

            <Link
              to="/reports"
              className="group hidden items-center gap-2.5 rounded-xl bg-foreground px-[22px] py-[13px] text-[15px] font-semibold text-background transition hover:-translate-y-0.5 hover:shadow-lg lg:inline-flex"
            >
              View All Reports
              <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>

          {/* Laporan terbaru */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="flex min-w-0 flex-1 flex-col gap-2.5 lg:gap-3"
          >
            <p className="hidden text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground lg:block">
              Terbaru
            </p>

            {latestReports.length > 0 ? (
              <ol className="flex flex-col gap-2.5 lg:gap-3 lg:[@media(max-height:820px)]:gap-2.5">
                {latestReports.map((report, index) => {
                  const isNewest = index === 0;
                  // Judul di database berawalan "Laporan Praktikum Pekan N - "; pekan sudah ditampilkan terpisah.
                  const title = report.title?.replace(/^Laporan Praktikum Pekan \d+\s*[-–:]\s*/i, "") || report.title;

                  return (
                    <li key={report.id || report.slug} className={index === 4 ? "hidden lg:block lg:[@media(max-height:740px)]:hidden" : ""}>
                      <Link
                        to={`/reports/${report.slug}`}
                        className={`group flex items-center gap-3 rounded-2xl border px-4 py-3.5 short:py-2.5 transition duration-300 hover:-translate-y-0.5 hover:shadow-md lg:gap-5 lg:rounded-[18px] lg:px-6 lg:py-5 lg:[@media(max-height:820px)]:py-3.5 ${
                          isNewest ? "border-border/20 bg-card" : "border-sidebar-border bg-background"
                        }`}
                      >
                        <span className="hidden w-5 shrink-0 text-[15px] font-bold text-primary lg:block">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                          <div className="flex items-center gap-2">
                            {report.category && <Chip label={report.category} />}
                            {report.week && (
                              <span className="text-xs font-medium text-muted-foreground lg:text-[13px]">
                                Pekan {report.week}
                              </span>
                            )}
                          </div>
                          <h3 className="text-[15px] font-semibold leading-snug lg:truncate lg:text-lg lg:leading-normal">
                            {title}
                          </h3>
                        </div>

                        <span
                          className={`flex shrink-0 items-center gap-2 text-sm font-semibold ${
                            isNewest ? "text-secondary dark:text-primary" : "text-muted-foreground"
                          }`}
                        >
                          <span className="hidden lg:inline">Baca</span>
                          <ArrowRight
                            aria-hidden="true"
                            className="size-4 transition-transform group-hover:translate-x-1"
                          />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ol>
            ) : (
              <div className="rounded-2xl border border-dashed border-sidebar-border px-6 py-12 text-center font-semibold">
                {reportsLoading ? "Memuat laporan…" : "Belum ada laporan untuk ditampilkan."}
              </div>
            )}

            <Link
              to="/reports"
              className="group mt-2 flex w-full items-center justify-center gap-2.5 rounded-xl bg-foreground px-[22px] py-3 text-[15px] font-semibold text-background lg:hidden"
            >
              View All Reports
              <ArrowRight aria-hidden="true" className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* =====================================================
    GALLERY
====================================================== */}
      {/* Figma 5:300 (desktop) / 10:384 (mobile) */}
      <section
        id="gallery"
        className="flex min-h-[calc(100svh-5rem)] items-center border-t border-sidebar-border px-6 pb-8 pt-6 short:pb-6 short:pt-4 lg:px-8 lg:py-14 lg:short:py-8"
      >
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 lg:gap-9 lg:[@media(max-height:820px)]:gap-6">
          <div data-reveal className="flex items-end justify-between gap-6">
            <div className="flex flex-col gap-3.5 lg:gap-5">
              <SectionLabel number="06" title="Gallery" />
              <h2 className="text-[32px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[44px] lg:text-5xl lg:leading-[1.08]">
                Moments from <span className="text-primary">the journey.</span>
              </h2>
            </div>
            <Link
              to="/gallery"
              className="group hidden shrink-0 items-center gap-2 text-[15px] font-semibold lg:inline-flex"
            >
              View all gallery
              <ArrowRight
                size={16}
                className="text-secondary transition-transform group-hover:translate-x-1 dark:text-primary"
              />
            </Link>
          </div>

          <div data-gallery-grid className="grid grid-cols-6 gap-2.5 md:gap-3.5 lg:h-[min(470px,calc(100svh-5rem-16rem))] lg:grid-cols-[520fr_324fr_154fr_154fr] lg:grid-rows-[227fr_57fr_154fr] lg:gap-4">
            {galleryPreview.map((item, index) => (
              <Link
                key={item.id}
                to="/gallery"
                data-gallery-tile
                className={`group relative min-h-0 overflow-hidden bg-card ${galleryTileClasses[index]}`}
              >
                <img
                  src={item.image}
                  alt={item.title || `Gallery ${index + 1}`}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                {index === 0 && (
                  <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-xl border border-border/20 bg-background/95 px-3 py-[7px] text-xs font-semibold lg:bottom-5 lg:left-5 lg:rounded-[14px] lg:px-3.5 lg:py-2.5 lg:text-[13px]">
                    <MapPin size={14} className="text-secondary dark:text-primary" />
                    Padang, Sumatera Barat
                  </span>
                )}
              </Link>
            ))}

            {extraPhotos > 0 && (
              <Link
                to="/gallery"
                aria-label={`Lihat ${extraPhotos} foto lainnya`}
                data-gallery-tile
                className={`group relative min-h-0 overflow-hidden bg-card ${galleryTileClasses[5]}`}
              >
                <img
                  src={gallery[5].image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-sm font-semibold text-white transition-colors group-hover:bg-black/45 lg:text-base">
                  +{extraPhotos} foto
                </span>
              </Link>
            )}
          </div>

          <Link
            to="/gallery"
            className="group inline-flex items-center gap-1.5 self-end text-sm font-semibold lg:hidden"
          >
            View all gallery
            <ArrowRight
              size={15}
              className="text-secondary transition-transform group-hover:translate-x-1 dark:text-primary"
            />
          </Link>
        </div>
      </section>

      {/* Figma 5:351 (desktop) / 10:420 (mobile) */}
      <section
        id="contact"
        className="flex min-h-[calc(100svh-5rem)] items-center border-t border-sidebar-border px-6 pb-8 pt-6 lg:px-8 lg:pb-10 lg:pt-14 lg:[@media(max-height:820px)]:py-8"
      >
        <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-[18px] lg:flex-row lg:items-center lg:gap-20">
          <div data-reveal className="flex min-w-0 flex-1 flex-col gap-3.5 lg:gap-7 lg:[@media(max-height:820px)]:gap-5">
            <SectionLabel number="07" title="Contact" />
            <h2 className="text-[32px] font-bold leading-[1.1] tracking-[-0.02em] md:text-[44px] lg:max-w-[520px] lg:text-[64px] lg:leading-[1.08] lg:[@media(max-height:820px)]:text-[56px]">
              Let&apos;s work <span className="text-primary">together.</span>
            </h2>
            <p className="hidden max-w-[480px] text-[17px] leading-[1.55] text-muted-foreground md:block">
              Punya pertanyaan, ide project, atau ingin berdiskusi? Saya terbuka untuk kolaborasi dan kesempatan
              belajar bersama.
            </p>

            {/* Mobile/tablet: 3 tombol sejajar */}
            <div className="flex gap-2 lg:hidden">
              {contactLinks.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[14px] border border-sidebar-border bg-background px-1.5 py-3 text-[13px] font-semibold transition-colors hover:bg-card"
                >
                  <Icon size={14} className="shrink-0 text-[#1a73e8] dark:text-primary" />
                  {label}
                </a>
              ))}
            </div>

            {/* Desktop: kartu kontak lengkap */}
            <div className="hidden flex-col gap-3 lg:flex">
              {contactLinks.map(({ label, value, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  {...(href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="group flex items-center gap-4 rounded-2xl border border-sidebar-border bg-background px-[18px] py-3.5 transition-colors hover:bg-card lg:[@media(max-height:820px)]:py-3"
                >
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-[#1a73e8] dark:text-primary">
                    <Icon size={17} />
                  </span>
                  <span className="min-w-0 flex-1 font-semibold">
                    <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-foreground">{label}</span>
                    <span className="mt-0.5 block truncate text-[15px]">{value}</span>
                  </span>
                  <ArrowRight
                    size={16}
                    className="shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground"
                  />
                </a>
              ))}
            </div>
          </div>

          <form
            data-reveal
            onSubmit={handleContactSubmit}
            className="flex w-full flex-col gap-3 rounded-[22px] border border-border/20 bg-card p-[18px] md:grid md:grid-cols-2 md:gap-4 md:p-7 lg:flex lg:w-[560px] lg:shrink-0 lg:rounded-[28px] lg:p-9 lg:[@media(max-height:820px)]:gap-3 lg:[@media(max-height:820px)]:p-7"
          >
            <p className="hidden text-[22px] font-bold md:col-span-2 md:block">Send a message</p>

            <div className="flex flex-col gap-3 md:contents lg:flex lg:flex-row lg:gap-4">
              <div className="min-w-0 flex-1">
                <label htmlFor="name" className="mb-1.5 block text-xs font-semibold lg:mb-2 lg:text-[13px]">
                  Name
                </label>
                <input id="name" name="name" type="text" required placeholder="Nama kamu" className="h-11 lg:h-12 w-full rounded-xl border border-sidebar-border bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-secondary focus:ring-2 focus:ring-secondary/30 dark:focus:border-primary dark:focus:ring-primary/30 lg:px-4 lg:text-[15px]" />
              </div>
              <div className="min-w-0 flex-1">
                <label htmlFor="email" className="mb-1.5 block text-xs font-semibold lg:mb-2 lg:text-[13px]">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  placeholder="nama@email.com"
                  className="h-11 lg:h-12 w-full rounded-xl border border-sidebar-border bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-secondary focus:ring-2 focus:ring-secondary/30 dark:focus:border-primary dark:focus:ring-primary/30 lg:px-4 lg:text-[15px]"
                />
              </div>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="subject" className="mb-1.5 block text-xs font-semibold lg:mb-2 lg:text-[13px]">
                Subject
              </label>
              <input id="subject" name="subject" type="text" required placeholder="Tentang apa?" className="h-11 lg:h-12 w-full rounded-xl border border-sidebar-border bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-secondary focus:ring-2 focus:ring-secondary/30 dark:focus:border-primary dark:focus:ring-primary/30 lg:px-4 lg:text-[15px]" />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="message" className="mb-1.5 block text-xs font-semibold lg:mb-2 lg:text-[13px]">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                required
                placeholder="Tulis pesanmu di sini..."
                className="block h-24 resize-none py-3 leading-6 md:h-[130px] lg:py-3.5 lg:[@media(max-height:820px)]:h-24 w-full rounded-xl border border-sidebar-border bg-background px-3.5 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-secondary focus:ring-2 focus:ring-secondary/30 dark:focus:border-primary dark:focus:ring-primary/30 lg:px-4 lg:text-[15px]"
              />
            </div>

            <button
              type="submit"
              disabled={contactSending}
              className="group inline-flex w-full items-center justify-center gap-2.5 rounded-xl bg-foreground px-[22px] py-3 text-[15px] font-semibold text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 md:col-span-2 lg:py-[13px]"
            >
              {contactSending ? "Sending..." : "Send Message"}
              {!contactSending && (
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              )}
            </button>
          </form>
        </div>
      </section>

      <div className="border-t border-border" />
      <Footer />
    </main>
  );
}
