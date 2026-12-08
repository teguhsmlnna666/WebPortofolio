import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// Gabungkan class Tailwind; class yang bentrok, yang terakhir menang.
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
