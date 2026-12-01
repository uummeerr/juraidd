import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { company } from "../config";

function Mark({ className = "h-[18px]" }) {
  // same technique as blumargins.com: the PNG is a mask, the colour is set here
  return (
    <span
      aria-hidden="true"
      className={`${className} block aspect-[288/122] flex-none bg-white`}
      style={{
        WebkitMask: "url(/logo-mark.png) center / contain no-repeat",
        mask: "url(/logo-mark.png) center / contain no-repeat",
      }}
    />
  );
}

const linkClass =
  "flex h-10 items-center rounded-full px-4 text-sm font-medium text-white transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-white/10";

/** Floating pill, always open with its two links. Hovering gives it a slight lift. */
export default function Navbar() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-40 flex justify-center px-4">
      <motion.nav
        aria-label={company.full}
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        whileHover={{ y: -2, scale: 1.02 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        style={{ borderRadius: 999 }}
        className="glass pointer-events-auto p-1.5 transition-shadow duration-300 hover:shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)]"
      >
        <div className="flex items-center gap-1">
          <a
            href={company.site}
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkClass} gap-2.5`}
          >
            <Mark />
            {company.siteLabel}
          </a>
          <span className="h-5 w-px bg-white/15" />
          <a
            href={company.portfolio}
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkClass} gap-1.5`}
          >
            Portfolio
            <ArrowUpRight className="h-4 w-4 text-white/60" />
          </a>
        </div>
      </motion.nav>
    </header>
  );
}
