import { useEffect, useLayoutEffect, useState } from "react";
import { Menu, X, Sun, Moon } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { TubelightLamp } from "../ui/tubelight-navbar";
import BrandLogo from "../ui/BrandLogo";
import { NAVBAR_OFFSET, scrollToY } from "../../lib/smooth-scroll";

const SECTIONS = ["about", "projects", "reports", "gallery", "contact"];

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [darkMode, setDarkMode] = useState(document.documentElement.classList.contains("dark"));

  // =====================================================
  // DAFTAR SECTION
  // =====================================================
  const sections = SECTIONS;

  // =====================================================
  // DARK MODE
  // =====================================================
  const toggleDarkMode = () => {
    const html = document.documentElement;

    if (html.classList.contains("dark")) {
      html.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setDarkMode(false);
    } else {
      html.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setDarkMode(true);
    }
  };

  // =====================================================
  // SCROLL EFFECT NAVBAR
  // =====================================================
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll);

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // =====================================================
  // DETEKSI SECTION AKTIF
  // =====================================================
  useEffect(() => {
    // Hanya mendeteksi section ketika berada di Home
    // (status aktif hanya dipakai saat pathname === "/", jadi tidak perlu direset)
    if (location.pathname !== "/") return;

    const handleScroll = () => {
      const scrollPosition = window.scrollY + 160;

      let currentSection = "home";

      for (const section of SECTIONS) {
        const element = document.getElementById(section);

        if (!element) continue;

        if (scrollPosition >= element.offsetTop) {
          currentSection = section;
        }
      }

      setActiveSection(currentSection);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [location.pathname]);

  // =====================================================
  // HANDLE NAVIGASI KE SECTION
  // =====================================================
  const goToSection = (section) => {
    setMobileOpen(false);
    setActiveSection(section);

    // Jika sedang di halaman selain Home
    if (location.pathname !== "/") {
      navigate(`/#${section}`);
      return;
    }

    // Jika sudah berada di Home
    const element = document.getElementById(section);

    if (!element) return;

    window.history.replaceState(null, "", `/#${section}`);

    scrollToY(element.offsetTop - NAVBAR_OFFSET);
  };

  // =====================================================
  // KEMBALI KE HOME
  // =====================================================
  const goHome = () => {
    setMobileOpen(false);
    setActiveSection("home");

    if (location.pathname !== "/") {
      navigate("/");
      return;
    }

    window.history.replaceState(null, "", "/");

    scrollToY(0);
  };

  // =====================================================
  // STYLE NAV ITEM
  // =====================================================
  const getNavClass = (section) => {
    const isActive = location.pathname === "/" && activeSection === section;

    return `
      relative text-sm font-medium transition-colors
      ${isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"}
    `;
  };

  // =====================================================
  // HANDLE HASH / PINDAH HALAMAN
  // =====================================================
  useLayoutEffect(() => {
    if (location.pathname !== "/") return;

    const hash = window.location.hash;

    if (!hash) return;

    const section = hash.replace("#", "");
    const element = document.getElementById(section);

    if (!element) return;

    // Konten Home (projects, reports, gambar) dimuat setelah halaman tampil
    // sehingga posisi section bergeser. Selaraskan ulang setiap kali tinggi
    // halaman berubah, sampai halaman stabil atau pengguna mulai menggulir.
    let done = false;
    const align = () => {
      if (done) return;
      const top = element.getBoundingClientRect().top + window.scrollY - NAVBAR_OFFSET;
      scrollToY(Math.max(top, 0), { immediate: true });
    };
    const resizeObserver = new ResizeObserver(align);
    const stop = () => {
      done = true;
      resizeObserver.disconnect();
      window.clearTimeout(timer);
      ["wheel", "touchstart", "keydown"].forEach((type) => window.removeEventListener(type, stop));
    };
    const timer = window.setTimeout(stop, 2500);

    align();
    requestAnimationFrame(() => setActiveSection(section));
    resizeObserver.observe(document.body);
    ["wheel", "touchstart", "keydown"].forEach((type) => window.addEventListener(type, stop, { passive: true }));

    return stop;
  }, [location.pathname, location.hash]);

  return (
    <>
      {/* =====================================================
          NAVBAR
      ====================================================== */}
      <header
        className={`
          fixed left-0 right-0 top-0 z-50
          transition-all duration-300
          ${scrolled ? "border-b border-border bg-background/80 backdrop-blur-xl" : "bg-transparent"}
        `}
      >
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
          {/* =================================================
              LOGO
          ================================================== */}
          <button onClick={() => navigate("/admin")} className="group flex items-center gap-2">
            <BrandLogo markClassName="h-6 w-6" textClassName="text-lg" />
          </button>

          {/* =================================================
              DESKTOP NAVIGATION
          ================================================== */}
          <nav className="hidden items-center gap-8 md:flex">
            <button
              onClick={goHome}
              className={`
                relative text-sm font-medium transition-colors
                ${
                  location.pathname === "/" && activeSection === "home"
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }
              `}
            >
              Home
              {location.pathname === "/" && activeSection === "home" && (
                <TubelightLamp layoutId="navbar-lamp" />
              )}
            </button>

            {sections.map((section) => (
              <button key={section} onClick={() => goToSection(section)} className={getNavClass(section)}>
                {section.charAt(0).toUpperCase() + section.slice(1)}

                {location.pathname === "/" && activeSection === section && (
                  <TubelightLamp layoutId="navbar-lamp" />
                )}
              </button>
            ))}

            {/* ===============================================
                DARK MODE
            ================================================ */}
            <button
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="ml-2 rounded-full border border-border p-2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </nav>

          {/* =================================================
              MOBILE ACTIONS
          ================================================== */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {darkMode ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle navigation menu"
              className="rounded-full border border-border p-2 text-muted-foreground transition-colors hover:text-foreground"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* =====================================================
            MOBILE MENU
        ====================================================== */}
        {mobileOpen && (
          <div className="border-t border-border bg-background/95 backdrop-blur-xl md:hidden">
            <nav className="mx-auto flex max-w-7xl flex-col px-6 py-6">
              {/* Home */}
              <button
                onClick={goHome}
                className={`
                  border-b border-border py-4 text-left text-sm font-medium
                  ${activeSection === "home" && location.pathname === "/" ? "text-foreground" : "text-muted-foreground"}
                `}
              >
                Home
              </button>

              {/* Sections */}
              {sections.map((section) => (
                <button
                  key={section}
                  onClick={() => goToSection(section)}
                  className={`
                    border-b border-border py-4 text-left text-sm font-medium
                    ${
                      activeSection === section && location.pathname === "/"
                        ? "text-foreground"
                        : "text-muted-foreground"
                    }
                  `}
                >
                  {section.charAt(0).toUpperCase() + section.slice(1)}
                </button>
              ))}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
