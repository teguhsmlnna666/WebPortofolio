// Diadaptasi dari komponen "Motion Button" ke JSX.
// Perubahan: bisa menjadi <Link> (prop `to`) atau <a> (prop `href`) selain <button>,
// lebar menyesuaikan label lewat `classes`, dan font mengikuti situs.

import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { cn } from "../../lib/utils";

export default function MotionButton({ label, to, href, classes, className, ...rest }) {
  const shared = cn(
    "group relative inline-block h-auto w-44 shrink-0 cursor-pointer rounded-full border-none bg-background p-1 outline-none",
    "focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    classes,
    className,
  );

  const content = (
    <>
      <span
        className="m-0 block h-9 w-9 overflow-hidden rounded-full bg-primary duration-500 group-hover:w-full group-focus-visible:w-full"
        aria-hidden="true"
      />
      <span
        className="absolute left-3 top-1/2 -translate-y-1/2 translate-x-0 duration-500 group-hover:translate-x-[0.3rem] group-focus-visible:translate-x-[0.3rem]"
        aria-hidden="true"
      >
        <ArrowRight className="size-[18px] text-background" />
      </span>
      <span className="absolute left-1/2 top-1/2 ml-4 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-center text-sm font-semibold tracking-tight text-foreground duration-500 group-hover:text-background group-focus-visible:text-background">
        {label}
      </span>
    </>
  );

  if (to) {
    return (
      <Link to={to} className={shared} {...rest}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={shared} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" className={shared} {...rest}>
      {content}
    </button>
  );
}
