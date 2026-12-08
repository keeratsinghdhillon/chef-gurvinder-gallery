import { CONTENT } from "../content";

export default function Hero() {
  return (
    <section aria-labelledby="top" className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-16 pt-28 md:grid-cols-[1.1fr_.9fr] md:gap-16 md:px-8 md:pb-24 md:pt-32">
      <div>
        <p className="mb-5 text-base text-muted-foreground">{CONTENT.role} · {CONTENT.city}</p>
        <h1 id="top" className="font-serif text-[clamp(3.5rem,9vw,7.5rem)] font-light leading-[.9] tracking-[-.03em]">{CONTENT.name}</h1>
        <hr className="menu-rule my-8 max-w-xs" />
        <p className="max-w-md text-lg leading-relaxed text-foreground/85">{CONTENT.lead}</p>
        <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-4">
          <a href="#enquiry" className="inline-block bg-primary px-7 py-3.5 text-base font-medium text-primary-foreground transition-opacity hover:opacity-90">Place an enquiry</a>
          <a href="#gallery" className="inline-flex min-h-11 items-center text-base underline underline-offset-4 hover:text-primary">See the dishes</a>
        </div>
      </div>
      <img src="/brand/chef.webp" alt="Chef Gurvinder in his black chef’s jacket, arms crossed" width={1086} height={1448} fetchPriority="high" className="mx-auto aspect-[3/4] w-full max-w-md object-cover object-top md:max-w-none" />
    </section>
  );
}
