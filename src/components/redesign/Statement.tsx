import { Reveal } from "@/components/ui/Reveal";
import { statement } from "@/lib/redesign";

/** Full-width brand statement between hero and product story. */
export function Statement() {
  return (
    <div className="mx-auto max-w-[1440px] px-6 py-28 text-center md:px-10 md:py-36">
      <Reveal>
        <p className="mx-auto max-w-[1080px] font-display text-3xl font-semibold leading-[1.16] tracking-[-0.04em] text-white/35 md:text-4xl xl:text-[56px]">
          {statement.dim1}
          <span className="text-white">{statement.bright1}</span>
          {statement.dim2}
          <span className="text-white">{statement.bright2}</span>
        </p>
      </Reveal>
    </div>
  );
}
