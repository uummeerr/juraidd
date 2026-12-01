import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import Navbar from "./components/Navbar";
import { Offer, Profile } from "./components/Intro";
import Booking from "./components/Booking";
import Alexxa from "./components/Alexxa";
import { company } from "./config";

export default function App() {
  const [serviceId, setServiceId] = useState(null);
  const [bookings, setBookings] = useState([]); // lives in memory only — no backend
  const [activeBooking, setActiveBooking] = useState(null);
  const [open, setOpen] = useState(false);
  // overflow stays hidden while the panel animates, then is released so the services dropdown isn't clipped
  const [settled, setSettled] = useState(false);

  // Lenis smooth scrolling for the whole page
  const lenis = useRef(null);
  useEffect(() => {
    lenis.current = new Lenis({ autoRaf: true, anchors: true, lerp: 0.09 });
    return () => {
      lenis.current?.destroy();
      lenis.current = null;
    };
  }, []);

  // pause page scrolling while the Alexxa box is open
  useEffect(() => {
    if (activeBooking) lenis.current?.stop();
    else lenis.current?.start();
  }, [activeBooking]);

  const toggle = () => {
    setSettled(false);
    // when opening, glide the form into view (matters most on phones)
    if (!open) setTimeout(() => lenis.current?.scrollTo("#book", { offset: -84, duration: 1 }), 120);
    setOpen((o) => !o);
  };

  const confirm = (booking) => {
    setBookings((b) => [booking, ...b]);
    setActiveBooking(booking);
  };

  const closeBot = useCallback(() => setActiveBooking(null), []);

  // after the celebration: close the bot box, fold the form away, and glide back to the top
  const finish = useCallback(() => {
    setActiveBooking(null);
    setSettled(false);
    setOpen(false);
    setTimeout(() => lenis.current?.scrollTo(0, { duration: 1.2 }), 150);
  }, []);

  return (
    <div className="isolate flex min-h-dvh flex-col">
      {/* moving gradient behind the whole page */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="bg-flow" />
      </div>
      <Navbar />
      <main className="flex-1">
        <Profile open={open} onToggle={toggle} />

        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="booking"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.5, ease: [0.21, 0.6, 0.35, 1] }}
              onAnimationComplete={() => setSettled(true)}
              style={{ overflow: settled ? "visible" : "hidden" }}
            >
              <Booking
                serviceId={serviceId}
                setServiceId={setServiceId}
                onConfirm={confirm}
                bookings={bookings}
                onReplay={setActiveBooking}
              />
            </motion.div>
          )}
        </AnimatePresence>

      </main>

      <footer className="pt-16 text-center text-sm text-white/45">
        <Offer />
        <p className="px-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 text-xs">{company.copyright}</p>
      </footer>

      <AnimatePresence>
        {activeBooking && <Alexxa key={activeBooking.id} booking={activeBooking} onClose={closeBot} onFinished={finish} />}
      </AnimatePresence>
    </div>
  );
}
