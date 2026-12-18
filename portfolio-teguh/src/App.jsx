import { Suspense, useLayoutEffect } from "react";
import { BrowserRouter, Routes, Route, matchPath, useLocation } from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import PageErrorBoundary from "./components/layout/PageErrorBoundary";
import ScrollToTop from "./components/layout/ScrollToTop";
import SmoothScroll from "./components/layout/SmoothScroll";
import ThemeToggle from "./components/layout/ThemeToggle";

import { lazyPage } from "./lib/lazy-page";
import { setPageTitle } from "./lib/page-title";

import Home from "./pages/Home";
import ProtectedRoute from "./pages/admin/ProtectedRoute";

/*
 * Halaman selain Home dimuat terpisah (code splitting) supaya
 * pemuatan awal hanya mengunduh kode yang benar-benar dipakai.
 */
const Projects = lazyPage(() => import("./pages/Projects"));
const ProjectDetail = lazyPage(() => import("./pages/ProjectDetail"));
const Reports = lazyPage(() => import("./pages/Reports"));
const ReportDetail = lazyPage(() => import("./pages/ReportDetail"));
const Gallery = lazyPage(() => import("./pages/Gallery"));

const AdminLogin = lazyPage(() => import("./pages/admin/AdminLogin"));
const AdminReports = lazyPage(() => import("./pages/admin/AdminReports"));
const AdminReportCreate = lazyPage(() => import("./pages/admin/AdminReportCreate"));
const AdminReportEdit = lazyPage(() => import("./pages/admin/AdminReportEdit"));
const AdminDashboard = lazyPage(() => import("./pages/admin/AdminDashboard"));
const AdminProjects = lazyPage(() => import("./pages/admin/AdminProjects"));
const AdminProjectForm = lazyPage(() => import("./pages/admin/AdminProjectForm"));

function PageFallback() {
  return (
    <div className="flex min-h-[100svh] items-center justify-center" role="status" aria-label="Memuat halaman">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-secondary/30 border-t-secondary dark:border-primary/30 dark:border-t-primary" />
    </div>
  );
}

/*
 * Judul tab per halaman ("teguhsmlnna - ..."). Halaman detail dan section
 * Home memperbarui judulnya sendiri setelah ini (lihat lib/page-title.js).
 */
const ROUTE_TITLES = [
  ["/", "Home"],
  ["/projects", "Projects"],
  ["/projects/:slug", "Project"],
  ["/reports", "Reports"],
  ["/reports/:slug", "Report"],
  ["/gallery", "Gallery"],
  ["/admin/login", "Admin Login"],
  ["/admin", "Admin Dashboard"],
  ["/admin/reports", "Admin Reports"],
  ["/admin/reports/new", "Admin New Report"],
  ["/admin/reports/:id/edit", "Admin Edit Report"],
  ["/admin/projects", "Admin Projects"],
  ["/admin/projects/create", "Admin New Project"],
  ["/admin/projects/:id/edit", "Admin Edit Project"],
];

function getRouteTitle(pathname) {
  const match = ROUTE_TITLES.find(([pattern]) => matchPath(pattern, pathname));
  return match ? match[1] : "";
}

function AppLayout() {
  const location = useLocation();

  // useLayoutEffect berjalan sebelum useEffect milik halaman, jadi judul
  // yang lebih spesifik dari halaman (mis. judul laporan) tidak tertimpa.
  useLayoutEffect(() => {
    setPageTitle(getRouteTitle(location.pathname));
  }, [location.pathname]);

  const isReportsPage = location.pathname === "/reports";

  const isReportDetail = location.pathname.startsWith("/reports/");

  const isProjectsPage = location.pathname === "/projects";

  const isProjectDetail = location.pathname.startsWith("/projects/");

  const isGalleryPage = location.pathname === "/gallery";

  /*
   * Semua halaman admin tidak menggunakan Navbar
   * maupun ThemeToggle global.
   */
  const isAdminPage = location.pathname.startsWith("/admin");

  const hideNavbar =
    isReportsPage || isReportDetail || isProjectsPage || isProjectDetail || isGalleryPage || isAdminPage;

  return (
    <>
      <ScrollToTop />

      {/* Lenis + garis progres scroll, hanya di halaman publik */}
      {!isAdminPage && <SmoothScroll />}

      {/* Navbar hanya tampil di halaman public tertentu */}
      {!hideNavbar && <Navbar />}

      {/* ThemeToggle global hanya tampil di halaman public
          yang memang tidak menggunakan Navbar */}
      {hideNavbar && !isAdminPage && <ThemeToggle />}

      <PageErrorBoundary pathname={location.pathname}>
      <Suspense fallback={<PageFallback />}>
      <Routes>
        {/* ==============================
            PUBLIC PAGES
        =============================== */}

        <Route path="/" element={<Home />} />

        <Route path="/projects" element={<Projects />} />

        <Route path="/projects/:slug" element={<ProjectDetail />} />

        <Route path="/reports" element={<Reports />} />

        <Route path="/reports/:slug" element={<ReportDetail />} />

        <Route path="/gallery" element={<Gallery />} />

        {/* ==============================
            ADMIN
        =============================== */}

        <Route path="/admin/login" element={<AdminLogin />} />

        <Route element={<ProtectedRoute />}>
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/reports/new" element={<AdminReportCreate />} />
          <Route path="/admin/reports/:id/edit" element={<AdminReportEdit />} />
          <Route path="/admin/projects" element={<AdminProjects />} />
          <Route path="/admin/projects/create" element={<AdminProjectForm />} />
          <Route path="/admin/projects/:id/edit" element={<AdminProjectForm />} />
        </Route>
      </Routes>
      </Suspense>
      </PageErrorBoundary>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppLayout />
    </BrowserRouter>
  );
}

export default App;
