import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { scrollToY } from "../../lib/smooth-scroll";

export default function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    // Jangan jalankan untuk navigasi hash seperti /#reports
    if (window.location.hash) {
      return;
    }

    scrollToY(0, { immediate: true });
  }, [pathname]);

  return null;
}