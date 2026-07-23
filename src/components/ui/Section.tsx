import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";

type SectionProps = {
  id?: string;
  eyebrow?: string;
  title?: string;
  intro?: string;
  children?: ReactNode;
  className?: string;
  align?: "left" | "center";
};

/** Standard section shell: consistent spacing, eyebrow, heading and intro. */
export function Section({
  id,
  eyebrow,
  title,
  intro,
  children,
  className,
  align = "left",
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn("relative scroll-mt-24 py-24 md:py-32", className)}
    >
      <div className="container-page">
        {(eyebrow || title || intro) && (
          <div
            className={cn(
              "mb-14 max-w-3xl",
              align === "center" && "mx-auto text-center"
            )}
          >
            {eyebrow && (
              <Reveal>
                <span className="eyebrow">
                  <span className="h-px w-8 bg-pulse/60" />
                  {eyebrow}
                </span>
              </Reveal>
            )}
            {title && (
              <Reveal delay={0.05}>
                <h2 className="mt-5 text-4xl font-semibold leading-[1.05] md:text-5xl">
                  {title}
                </h2>
              </Reveal>
            )}
            {intro && (
              <Reveal delay={0.1}>
                <p className="mt-5 text-lg leading-relaxed text-white/60">
                  {intro}
                </p>
              </Reveal>
            )}
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
