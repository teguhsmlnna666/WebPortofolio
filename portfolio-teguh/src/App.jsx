import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/layout/Navbar";
import ScrollToTop from "./components/layout/ScrollToTop";
import SmoothScroll from "./components/layout/SmoothScroll";
import ThemeToggle from "./components/layout/ThemeToggle";

import Home from "./pages/Home";
import ProtectedRoute from "./pages/admin/ProtectedRoute";

/*
 * Halaman selain Home dimuat terpisah (code splitting) supaya
 * pemuatan awal hanya mengunduh kode yang benar-benar dipakai.
 */
const Projects = lazy(() => import("./pages/Projects"));
const ProjectDetail = lazy(() => import("./pages/ProjectDetail"));
const Reports = lazy(() => import("./pages/Reports"));
const ReportDetail = lazy(() => import("./pages/ReportDetail"));
const Gallery = lazy(() => import("./pages/Gallery"));

const AdminLogin = lazy(() => import("./pages/admin/AdminLogin"));
const AdminReports = lazy(() => import("./pages/admin/AdminReports"));
const AdminReportCreate = lazy(() => import("./pages/admin/AdminReportCreate"));
const AdminReportEdit = lazy(() => import("./pages/admin/AdminReportEdit"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminProjects = lazy(() => import("./pages/admin/AdminProjects"));
const AdminProjectForm = lazy(() => import("./pages/admin/AdminProjectForm"));

function PageFallback() {
  return (
    <div className="flex min-h-[100svh] items-center justify-center" role="status" aria-label="Memuat halaman">
      <span className="h-6 w-6 animate-spin rounded-full border-2 border-secondary/30 border-t-secondary dark:border-primary/30 dark:border-t-primary" />
    </div>
  );
}

function AppLayout() {
  const location = useLocation();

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
