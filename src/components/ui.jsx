import { motion, useMotionTemplate, useMotionValue } from "motion/react";
import { company } from "../config";

export function Logo({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6ab7ff" />
          <stop offset="1" stopColor="#2f6bff" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="#2f6bff" />
      <path d="M9 6v20M23 6v20" stroke="#fff" strokeOpacity=".45" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="16" cy="18" r="4.2" fill="none" stroke="#fff" strokeWidth="2.4" />
      <path d="M11.8 8v10" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Wordmark({ className = "" }) {
  return (
    <span className={`font-display font-semibold tracking-tight ${className}`}>
      {company.name}
      <span className="text-brand-soft">{company.tld}</span>
    </span>
  );
}

/** Card with a soft light that follows the cursor. */
export function SpotlightCard({ children, className = "", ...rest }) {
  const mx = useMotionValue(-400);
  const my = useMotionValue(-400);
  const bg = useMotionTemplate`radial-gradient(340px circle at ${mx}px ${my}px, rgba(79,134,255,.24), transparent 70%)`;
  return (
    <div
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(e.clientX - r.left);
        my.set(e.clientY - r.top);
      }}
      className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-white/[0.03] ${className}`}
      {...rest}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
        style={{ background: bg }}
      />
      <div className="relative h-full">{children}</div>
    </div>
  );
}

export function Reveal({ children, delay = 0, className = "", y = 28 }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: "blur(10px)" }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay, ease: [0.21, 0.6, 0.35, 1] }}
    >
      {children}
    </motion.div>
  );
}

export function SectionHeading({ eyebrow, title, accent, sub }) {
  return (
    <Reveal className="mx-auto max-w-2xl text-center">
      <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-brand-soft">
        <span className="h-1.5 w-1.5 rounded-full bg-brand-soft" />
        {eyebrow}
      </p>
      <h2 className="font-display text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-5xl">
        {title} <span className="font-serif font-normal italic text-brand-soft">{accent}</span>
      </h2>
      {sub && <p className="mt-4 text-pretty text-mist">{sub}</p>}
    </Reveal>
  );
}

export function Background() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="grid-bg absolute inset-0" />
      <div className="absolute -left-40 -top-40 h-[620px] w-[620px] animate-drift rounded-full bg-brand/30 blur-[140px]" />
      <div className="absolute -right-52 top-1/3 h-[560px] w-[560px] animate-drift-slow rounded-full bg-[#1d3fd1]/30 blur-[150px]" />
      <div className="absolute bottom-[-300px] left-1/3 h-[520px] w-[520px] animate-drift rounded-full bg-[#38bdf8]/15 blur-[150px]" />
    </div>
  );
}

export const fmtDate = (d, opts = { weekday: "long", month: "long", day: "numeric" }) =>
  new Intl.DateTimeFormat(undefined, opts).format(d);

export const fmtTime = ([h, m]) =>
  new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(2000, 0, 1, h, m));
