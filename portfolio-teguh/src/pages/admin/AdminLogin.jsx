import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "../../components/layout/ThemeToggle";

const API_URL = import.meta.env.VITE_API_URL;

// Desain: design-ref/admin/Login.dc.html (versi 2): satu form di tengah, tanpa panel samping.
export default function AdminLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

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

  const field =
    "h-12 w-full rounded-[14px] border border-[#e6e8eb] bg-background px-4 text-[15px] text-foreground outline-none transition placeholder:text-[#9aa0a6] focus:border-sidebar-primary focus:ring-2 focus:ring-sidebar-primary/20 dark:border-white/[0.12]";

  return (
    <div className="flex min-h-[100svh] flex-col items-center justify-center bg-background px-6 py-12 text-foreground">
      <ThemeToggle />

      <form onSubmit={handleSubmit} className="flex w-full max-w-[360px] flex-col gap-7">
        <div className="flex flex-col items-center gap-5 text-center">
          <Link to="/" aria-label="teguh. — ke situs" className="text-[28px] font-extrabold tracking-[-0.04em]">
            teguh<span className="text-secondary dark:text-sidebar-primary">.</span>
          </Link>
          <div className="flex flex-col gap-2">
            <h1 className="text-[26px] font-bold tracking-[-0.02em]">Masuk ke admin</h1>
            <p className="text-[15px] text-muted-foreground">Kelola laporan dan project portfolio.</p>
          </div>
        </div>

        <div className="flex flex-col gap-3.5">
          <label htmlFor="email" className="flex flex-col gap-2">
            <span className="text-[13px] text-muted-foreground">Email</span>
            <input
              id="email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="admin@example.com"
              required
              autoComplete="email"
              className={field}
            />
          </label>

          <div className="flex flex-col gap-2">
            <label htmlFor="password" className="text-[13px] text-muted-foreground">
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                autoComplete="current-password"
                className={`${field} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-controls="password"
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                aria-pressed={showPassword}
                className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-[#80868b] transition-colors hover:bg-[#f1f3f4] hover:text-foreground dark:hover:bg-white/[0.08]"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {toast?.message && (
            <p role="alert" className="text-sm text-destructive">
              {toast.message}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="h-[50px] rounded-full bg-foreground text-[15px] font-semibold text-background transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Memproses…" : "Masuk"}
        </button>

        <Link to="/" className="self-center text-sm text-muted-foreground transition-colors hover:text-sidebar-primary">
          ← Kembali ke situs
        </Link>
      </form>
    </div>
  );
}
