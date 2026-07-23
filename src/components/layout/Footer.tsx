import { brand } from "@/lib/content";
import { LogoMark, Wordmark } from "@/components/ui/Logo";

/** Minimal footer per the redesign: lockup left, one line right. */
export function Footer() {
  return (
    <footer className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 border-t border-white/[.06] px-6 py-10 sm:flex-row md:px-10">
      <div className="flex items-center gap-2.5 text-white">
        <LogoMark gradient className="h-5" />
        <Wordmark className="h-[15px]" />
      </div>
      <span className="text-[13px] text-white/40">
        © {new Date().getFullYear()} {brand.full} · {brand.tagline}
      </span>
    </footer>
  );
}
