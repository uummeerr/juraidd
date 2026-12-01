import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { ArrowRight, CalendarDays, ChevronDown, Mail } from "lucide-react";
import { manager, offer, services } from "../config";
import { Reveal } from "./ui";

/** Photo, name, description, connect, and the Book-a-call button. */
export function Profile({ open, onToggle }) {
  const [photoOk, setPhotoOk] = useState(true);
  const [flipped, setFlipped] = useState(false);
  const initials = manager.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <section id="top" className="mx-auto max-w-2xl px-5 pt-28 text-center sm:pt-32">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.21, 0.6, 0.35, 1] }}
        className="mx-auto grid h-40 w-40 place-items-center sm:h-44 sm:w-44 overflow-hidden rounded-full border border-white/15 bg-white/[0.05]"
      >
        {photoOk ? (
          <img
            src={manager.photo}
            alt={manager.name}
            onError={() => setPhotoOk(false)}
            className="h-full w-full object-cover object-top"
          />
        ) : (
          <span className="font-display text-5xl font-semibold text-white/80">{initials}</span>
        )}
      </motion.div>

      <Reveal delay={0.1}>
        <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{manager.name}</h1>
        <p className="mx-auto mt-3 max-w-md text-pretty leading-relaxed text-mist">
          {manager.title}. {manager.about}
        </p>
      </Reveal>

      <Reveal delay={0.2} className="mt-7 flex justify-center">
        {/* Hover flips the row over to reveal the email; touch and keyboard toggle it instead.
            Both faces share one grid cell, so nothing resizes. */}
        <button
          type="button"
          onPointerEnter={(e) => e.pointerType === "mouse" && setFlipped(true)}
          onPointerLeave={(e) => e.pointerType === "mouse" && setFlipped(false)}
          onClick={(e) => e.nativeEvent.pointerType !== "mouse" && setFlipped((f) => !f)}
          aria-label={flipped ? `Email: ${manager.email}. Hide email` : "Connect with me. Show email"}
          className="group rounded-full [perspective:800px]"
        >
          <motion.span
            animate={{ rotateX: flipped ? 180 : 0 }}
            transition={{ duration: 0.55, ease: [0.21, 0.6, 0.35, 1] }}
            className="grid [transform-style:preserve-3d]"
          >
            <span
              aria-hidden="true"
              className="col-start-1 row-start-1 flex items-center justify-center gap-3 [backface-visibility:hidden]"
            >
              <span className="text-sm text-white/55">Connect with me</span>
              <span className="grid h-11 w-11 place-items-center rounded-full border border-white/12 bg-white/[0.04] transition-colors group-hover:border-white/30">
                <Mail className="h-5 w-5 text-white/80" />
              </span>
            </span>
            <span
              aria-hidden="true"
              className="col-start-1 row-start-1 flex h-11 items-center justify-center gap-2.5 whitespace-nowrap rounded-full border border-white/12 bg-white/[0.04] px-4 text-sm text-white transition-colors [backface-visibility:hidden] [transform:rotateX(180deg)] group-hover:border-white/30"
            >
              <Mail className="h-5 w-5 shrink-0 text-white/80" />
              {manager.email}
            </span>
          </motion.span>
        </button>
      </Reveal>

      <Reveal delay={0.3} className="mt-6">
        <motion.button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls="book"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          transition={{ type: "spring", stiffness: 400, damping: 22 }}
          className="group inline-flex w-full max-w-xs items-center justify-between gap-3 rounded-full bg-white py-2 pl-6 pr-2 font-display text-base font-semibold text-ink sm:w-auto sm:justify-start"
        >
          <span className="flex items-center gap-3">
            <CalendarDays className="h-5 w-5" />
            Book a call
          </span>
          <span className="grid h-10 w-10 place-items-center rounded-full bg-ink text-white transition-transform duration-300 group-hover:translate-x-0.5">
            {open ? <ChevronDown className="h-4 w-4 rotate-180" /> : <ArrowRight className="h-4 w-4" />}
          </span>
        </motion.button>
      </Reveal>
    </section>
  );
}

function FlipWords() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % services.length), 4000);
    return () => clearInterval(t);
  }, []);
  const s = services[i];
  return (
    <AnimatePresence mode="wait">
      <motion.span
        key={s.id}
        initial={{ opacity: 0, y: 8, filter: "blur(6px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
        transition={{ duration: 0.6 }}
        className="flex items-center gap-1.5"
      >
        <s.icon className="h-3.5 w-3.5" />
        {s.title}
      </motion.span>
    </AnimatePresence>
  );
}

/** "What we offer" — a small badge with a light travelling round its border. */
export function Offer() {
  return (
    <section className="mx-auto flex max-w-3xl flex-col items-center gap-3 px-5 pt-6">
      <span className="text-[11px] font-medium uppercase tracking-wider text-white/50 sm:hidden">What we offer</span>
      <div className="relative inline-flex overflow-hidden rounded-full p-px">
        <span
          aria-hidden="true"
          className="absolute inset-[-1000%] animate-[spin_10s_linear_infinite] bg-[conic-gradient(from_90deg_at_50%_50%,rgba(255,255,255,.12)_0%,rgba(255,255,255,.12)_70%,#7070ff_88%,#ffffff_100%)]"
        />
        <div className="relative flex items-center gap-2.5 rounded-full bg-panel py-1.5 pl-4 pr-4 sm:pl-1.5">
          <span className="hidden rounded-full sm:inline bg-white/10 px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-white/80">
            What we offer
          </span>
          <h2 className="text-left text-sm font-medium text-white/90">{offer.headline}</h2>
        </div>
      </div>

      {/* cycles through the services */}
      <p className="flex h-6 items-center gap-1.5 text-sm text-white/45">
        <FlipWords />
      </p>
    </section>
  );
}
