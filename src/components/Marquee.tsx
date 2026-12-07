import { capabilities } from "@/data/site";

export default function Marquee() {
  const items = [...capabilities, ...capabilities];
  return (
    <section aria-label="Capabilities" className="relative -rotate-2 border-y outline outline-1 outline-transparent will-change-transform [backface-visibility:hidden] border-line bg-ink py-5 text-paper">
      <div className="flex overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
        <ul className="marquee-track flex w-max shrink-0 items-center gap-10 pr-10">
          {items.map((c, i) => (
            <li key={i} className="flex items-center gap-10 whitespace-nowrap font-display text-3xl sm:text-4xl">
              {c}
              <span aria-hidden className="font-jp text-base text-shu">結</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
