import { useEffect } from "react";

export const SITE_NAME = "teguhsmlnna";

/** Judul tab: "teguhsmlnna - Halaman". Tanpa argumen: nama situs saja. */
export function setPageTitle(title) {
  document.title = title ? `${SITE_NAME} - ${title}` : SITE_NAME;
}

/** Pasang judul tab dari dalam halaman (mis. judul laporan setelah data dimuat). */
export function usePageTitle(title) {
  useEffect(() => {
    if (title) setPageTitle(title);
  }, [title]);
}
