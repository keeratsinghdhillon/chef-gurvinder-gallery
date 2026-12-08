import type { PointerEvent } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

export default function Hero({ onEnter }: { onEnter: () => void }) {
  const reduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const smoothX = useSpring(pointerX, { stiffness: 80, damping: 22, mass: 0.6 });
  const smoothY = useSpring(pointerY, { stiffness: 80, damping: 22, mass: 0.6 });
  const portraitX = useTransform(smoothX, (v) => v * 0.8);
  const portraitY = useTransform(smoothY, (v) => v * 0.8);
  const ringX = useTransform(smoothX, (v) => v * -0.35);
  const ringY = useTransform(smoothY, (v) => v * -0.35);
  const orbitX = useTransform(smoothX, (v) => v * 0.35);
  const orbitY = useTransform(smoothY, (v) => v * 0.35);

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const b = e.currentTarget.getBoundingClientRect();
    pointerX.set(((e.clientX - b.left) / b.width - 0.5) * 28);
    pointerY.set(((e.clientY - b.top) / b.height - 0.5) * 22);
  };
  const reset = () => {
    pointerX.set(0);
    pointerY.set(0);
  };

  const ease = [0.22, 1, 0.36, 1] as const;

  return (
    <div className="hero-entrance relative flex min-h-[100dvh] w-full items-center overflow-hidden px-6 py-10 md:px-12 lg:px-20" onPointerMove={onMove} onPointerLeave={reset}>
      <div className="absolute left-6 top-7 z-10 flex items-center gap-3 md:left-12 md:top-10">
        <span className="h-px w-8 bg-[hsl(var(--hero-copper))]" />
        <span className="hidden font-mono text-[10px] uppercase tracking-[0.28em] text-[hsl(var(--hero-paper)/.6)] sm:inline md:text-xs">A culinary portfolio</span>
      </div>
      <p className="absolute right-6 top-7 z-10 font-mono text-[10px] uppercase tracking-[0.2em] text-[hsl(var(--hero-paper)/.46)] md:right-12 md:top-10">Mumbai</p>

      <motion.div
        aria-hidden="true"
        className="hero-orbit absolute left-[8%] top-[18%] h-[19rem] w-[29rem] md:left-[15%] md:top-[13%] md:h-[30rem] md:w-[46rem]"
        style={reduceMotion ? undefined : { x: orbitX, y: orbitY }}
        animate={reduceMotion ? undefined : { rotate: [-24, -20, -24] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute bottom-[14%] right-[6%] h-24 w-24 rounded-full border border-[hsl(var(--hero-rust)/.35)] md:bottom-[18%] md:right-[15%] md:h-40 md:w-40"
        style={reduceMotion ? undefined : { x: ringX, y: ringY }}
        animate={reduceMotion ? undefined : { y: [0, -12, 0] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="hero-content relative z-10 mx-auto grid w-full max-w-7xl items-center gap-12 pt-10 md:grid-cols-[1.02fr_.98fr] md:gap-6 md:pt-0">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.15, ease }} className="max-w-2xl">
          <div className="mb-6 flex items-center gap-4">
            <img src="/brand/logo.webp" alt="" width={56} height={56} className="h-14 w-14 rounded-full ring-1 ring-[hsl(var(--hero-copper)/.5)]" />
            <p className="font-mono text-[10px] uppercase tracking-[0.32em] text-[hsl(var(--hero-copper))] md:text-xs">Passion, Experience &amp; Artistry</p>
          </div>
          <h1 className="max-w-[10ch] font-serif text-[clamp(4.5rem,11vw,9.7rem)] font-light leading-[.76] tracking-[-.055em] text-[hsl(var(--hero-paper))]">
            Cooked
            <em className="block pl-[.7em] text-[hsl(var(--hero-copper))]">with purpose.</em>
          </h1>
          <p className="mt-8 max-w-md text-sm font-light leading-7 text-[hsl(var(--hero-paper)/.66)] md:mt-10 md:text-base">
            Twenty years of fire, precision, and plant-forward imagination — served from Chef Gurvinder&apos;s kitchen to your table.
          </p>
          <motion.button
            type="button"
            onClick={onEnter}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.65 }}
            whileHover={reduceMotion ? undefined : { y: -3 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            className="hero-enter-button group relative mt-9 inline-flex min-h-14 items-center gap-6 rounded-full border border-[hsl(var(--hero-copper)/.7)] px-6 py-3 text-left transition-colors hover:bg-[hsl(var(--hero-paper))] md:mt-11"
          >
            <span>
              <span className="block font-mono text-[9px] uppercase tracking-[0.22em] opacity-70">Enter the gallery</span>
              <span className="mt-0.5 block font-serif text-xl leading-none">See the craft</span>
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[hsl(var(--hero-ink)/.22)] transition-transform duration-300 group-hover:rotate-45">
              <ArrowUpRight size={17} strokeWidth={1.5} />
            </span>
          </motion.button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1.1, delay: 0.25, ease }}
          className="relative mx-auto h-[21rem] w-[min(78vw,22rem)] md:h-[34rem] md:w-[min(36vw,27rem)]"
          style={reduceMotion ? undefined : { x: portraitX, y: portraitY }}
        >
          <div className="absolute -inset-5 border border-[hsl(var(--hero-paper)/.12)] md:-inset-8" />
          <div className="absolute -bottom-5 -left-5 h-28 w-28 border-b border-l border-[hsl(var(--hero-copper)/.7)] md:-bottom-8 md:-left-8 md:h-40 md:w-40" />
          <img src="/brand/chef.webp" alt="Chef Gurvinder in his kitchen" className="hero-portrait relative h-full w-full object-cover object-top saturate-[.78]" />
          <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3 border-t border-[hsl(var(--hero-paper)/.28)] pt-3 md:inset-x-6 md:bottom-6">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-[hsl(var(--hero-paper)/.8)]">Chef Gurvinder</p>
            <p className="text-right font-mono text-[9px] uppercase tracking-[0.2em] text-[hsl(var(--hero-copper))]">Executive Chef &amp; Nutritionist</p>
          </div>
        </motion.div>
      </div>

      <div className="hero-footer-left absolute bottom-7 left-6 z-10 flex items-center gap-3 md:bottom-10 md:left-12">
        <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[hsl(var(--hero-paper)/.45)]">Move to explore</span>
        <span className="h-px w-12 bg-[hsl(var(--hero-paper)/.32)]" />
      </div>
      <p className="hero-footer-right absolute bottom-7 right-6 z-10 font-mono text-[9px] uppercase tracking-[0.2em] text-[hsl(var(--hero-paper)/.4)] md:bottom-10 md:right-12">Scroll / discover</p>
    </div>
  );
}
