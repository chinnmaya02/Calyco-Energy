"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { redesignNav } from "@/lib/redesign";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div
        className={cn(
          "pointer-events-auto mx-auto mt-3 flex max-w-container items-center justify-between rounded-full px-4 py-2.5 transition-all duration-500 md:px-5",
          scrolled
            ? "glass mx-3 shadow-glow md:mx-6"
            : "mx-3 border-transparent bg-transparent md:mx-6"
        )}
      >
        <a href="#top" className="flex items-center pl-1" aria-label="Calyco home">
          <Logo />
        </a>

        <nav className="hidden items-center gap-8 md:flex">
          {redesignNav.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm text-white/60 transition-colors hover:text-white"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <a
            href="#projects"
            className="px-4 py-2.5 text-sm text-white/70 transition-colors hover:text-white"
          >
            Investor deck
          </a>
          <MagneticButton href="#contact" className="px-5 py-2.5 text-[13px]">
            Design your system
          </MagneticButton>
        </div>

        <button
          aria-label="Toggle menu"
          onClick={() => setOpen((o) => !o)}
          className="pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full md:hidden"
        >
          <div className="space-y-1.5">
            <span
              className={cn(
                "block h-px w-5 bg-white transition-transform",
                open && "translate-y-[3px] rotate-45"
              )}
            />
            <span
              className={cn(
                "block h-px w-5 bg-white transition-transform",
                open && "-translate-y-[3px] -rotate-45"
              )}
            />
          </div>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="glass pointer-events-auto mx-3 mt-2 flex flex-col gap-1 rounded-3xl p-4 md:hidden"
          >
            {redesignNav.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-base text-white/80 hover:bg-white/5"
              >
                {l.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={() => setOpen(false)}
              className="mt-2 rounded-xl bg-pulse px-4 py-3 text-center text-base font-medium text-void"
            >
              Design your system
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}


