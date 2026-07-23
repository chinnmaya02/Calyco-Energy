import { Reveal } from "@/components/ui/Reveal";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { contact } from "@/lib/content";

export function Contact() {
  return (
    <section id="contact" className="relative scroll-mt-24 py-28 md:py-36">
      <div className="container-page">
        <Reveal>
          <div className="glass relative overflow-hidden rounded-[2rem] p-10 md:p-16">
            <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-volt/15 blur-3xl" />
            <div className="absolute -bottom-20 -right-20 h-64 w-64 rounded-full bg-ion/15 blur-3xl" />
            <div className="relative max-w-2xl">
              <span className="eyebrow">
                <span className="h-px w-8 bg-pulse/60" />
                {contact.eyebrow}
              </span>
              <h2 className="mt-6 text-4xl font-semibold leading-[1.05] md:text-6xl">
                {contact.title}
              </h2>
              <p className="mt-5 text-lg text-white/60">{contact.body}</p>

              <div className="mt-10 flex flex-wrap gap-4">
                {contact.ctas.map((c) => (
                  <MagneticButton
                    key={c.label}
                    variant={c.primary ? "primary" : "ghost"}
                  >
                    {c.label}
                  </MagneticButton>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
