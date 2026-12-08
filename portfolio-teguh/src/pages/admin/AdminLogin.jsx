import { useState } from "react";
import { ArrowLeft, LockKeyhole, LogIn, Mail, Moon, Sun } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import Toast from "../../components/ui/Toast";

const API_URL = import.meta.env.VITE_API_URL;

export default function AdminLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains("dark"));

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setLoading(true);
    setToast(null);

    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Email atau password tidak valid.");
      }

      localStorage.setItem("admin_token", data.token);

      if (data.user) {
        localStorage.setItem("admin_user", JSON.stringify(data.user));
      }

      navigate("/admin");
    } catch (error) {
      setToast({
        message: error.message || "Gagal masuk ke halaman admin.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const fieldWrap =
    "flex h-[46px] items-center gap-2.5 rounded-[14px] border border-border/35 bg-background px-3.5 text-muted-foreground transition focus-within:border-sidebar-primary focus-within:ring-2 focus-within:ring-sidebar-primary/20";
  const fieldInput = "h-full min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground/70";

  return (
    <div className="flex min-h-[100svh] bg-sidebar text-foreground">
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />

      {/* Panel kiri (desktop) */}
      <section className="hidden flex-1 flex-col justify-between gap-10 bg-[#131314] px-14 py-12 text-[#e3e3e3] lg:flex">
        <span className="text-2xl font-extrabold tracking-[-0.04em] text-white">
          teguh<span className="text-[#73b9ff]">.</span>
        </span>
        <div className="flex max-w-[520px] flex-col gap-5">
          <span className="text-xs font-bold tracking-[0.14em] text-[#73b9ff]">ADMIN PANEL</span>
          <h1 className="text-[48px] font-extrabold leading-[1.02] tracking-[-0.04em] text-white xl:text-[56px]">
            Kelola portfolio
            <br />
            <span className="text-[#80868b]">dari satu tempat.</span>
          </h1>
          <p className="text-base leading-relaxed text-[#bdc1c6]">
            Tulis laporan praktikum, atur project, dan siapkan gallery untuk teguhsmln.ifportofolio.com.
          </p>
          <div className="flex flex-wrap gap-2 pt-2 text-[13px]">
            <span className="rounded-full border border-white/20 px-3.5 py-1.5">Laporan praktikum</span>
            <span className="rounded-full border border-white/20 px-3.5 py-1.5">Project</span>
            <span className="rounded-full border border-white/20 px-3.5 py-1.5 text-[#9aa0a6]">Gallery · segera</span>
          </div>
        </div>
        <span className="text-[13px] text-[#80868b]">© {new Date().getFullYear()} Teguh Esa Maulanna</span>
      </section>

      {/* Form */}
      <section className="flex flex-1 flex-col gap-6 px-5 py-6 sm:px-10 sm:py-10 lg:px-14 lg:py-12">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex h-[38px] items-center gap-2 rounded-full border border-border/35 bg-background px-3.5 text-[13px] font-semibold transition hover:border-sidebar-primary/60 hover:text-sidebar-primary"
          >
            <ArrowLeft size={15} />
            Kembali ke situs
          </Link>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Mode terang" : "Mode gelap"}
            className="flex h-[38px] w-[38px] items-center justify-center rounded-full border border-border/35 bg-background transition hover:border-sidebar-primary/60 hover:text-sidebar-primary"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>

        <div className="flex flex-1 items-center justify-center">
          <form
            onSubmit={handleSubmit}
            className="flex w-full max-w-[420px] flex-col gap-[18px] rounded-[28px] border border-border/25 bg-card p-7 sm:p-9"
          >
            <span className="flex h-[52px] w-[52px] items-center justify-center rounded-full bg-[#73b9ff] text-white">
              <LockKeyhole size={22} />
            </span>
            <div className="flex flex-col gap-1.5">
              <h2 className="text-[28px] font-extrabold tracking-[-0.02em]">Masuk ke Admin</h2>
              <p className="text-sm text-muted-foreground">Gunakan akun admin untuk mengelola konten.</p>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-[13px] font-semibold">
                Email
              </label>
              <div className={fieldWrap}>
                <Mail size={16} aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="admin@example.com"
                  required
                  autoComplete="email"
                  className={fieldInput}
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-[13px] font-semibold">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-controls="password"
                  aria-pressed={showPassword}
                  className="text-[13px] font-medium text-muted-foreground transition hover:text-sidebar-primary"
                >
                  {showPassword ? "Sembunyikan" : "Tampilkan"}
                </button>
              </div>
              <div className={fieldWrap}>
                <LockKeyhole size={16} aria-hidden="true" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                  autoComplete="current-password"
                  className={fieldInput}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-1 flex h-12 items-center justify-center gap-2 rounded-full bg-foreground text-[15px] font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Memproses..." : "Sign In"}
              {!loading && <LogIn size={16} />}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
