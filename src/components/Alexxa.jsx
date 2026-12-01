import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Bot, CalendarDays, Check, CheckCheck, Clock, Hash, UserRound, X } from "lucide-react";
import { company, manager } from "../config";
import { fmtDate, fmtTime } from "./ui";
import { LIVE } from "../lib/booking";
import { fireConfetti, playSuccess, playWhoosh, primeAudio } from "../lib/celebrate";

function BotAvatar({ size = "h-9 w-9" }) {
  return (
    <span className={`relative grid ${size} shrink-0 place-items-center rounded-full bg-brand`}>
      <span className="absolute inset-0 animate-spin-slow rounded-full border border-dashed border-on-brand/50" />
      <Bot className="h-1/2 w-1/2 text-on-brand" />
    </span>
  );
}

function ReminderCard({ booking }) {
  return (
    <div className="mt-1 overflow-hidden rounded-2xl border border-brand-soft/30 bg-brand/15">
      <div className="flex items-center gap-2 border-b border-white/10 px-3.5 py-2 text-xs font-medium text-brand-soft">
        <CalendarDays className="h-3.5 w-3.5" />
        Booking details
      </div>
      <div className="space-y-1.5 px-3.5 py-3 text-sm">
        <p className="font-medium text-white">
          {booking.service.title} · {booking.callType === "follow-up" ? "Follow-up call" : "New enquiry"}
        </p>
        <p className="flex items-center gap-2 text-white/75">
          <CalendarDays className="h-3.5 w-3.5 text-brand-soft" />
          {fmtDate(booking.date)}
        </p>
        <p className="flex items-center gap-2 text-white/75">
          <Clock className="h-3.5 w-3.5 text-brand-soft" />
          {fmtTime(booking.time)} · 30 min
        </p>
        <p className="flex items-center gap-2 text-white/75">
          <UserRound className="h-3.5 w-3.5 text-brand-soft" />
          with {manager.name}
        </p>
        {booking.bookingId && (
          <p className="flex items-center gap-2 text-white/75">
            <Hash className="h-3.5 w-3.5 text-brand-soft" />
            Booking ID <span className="font-medium text-white">{booking.bookingId}</span>
          </p>
        )}
      </div>
    </div>
  );
}

/** One scripted conversation: bot types its intro, waits for a tap, then signs off. */
function Thread({ intro, outro, replyLabel, onReply, booking, onReplied, onDone }) {
  const [msgs, setMsgs] = useState([]);
  const [typing, setTyping] = useState(false);
  const [phase, setPhase] = useState("intro"); // intro → await → (sending) → outro → done
  const outroRef = useRef(outro);
  const endRef = useRef(null);

  useEffect(() => {
    if (phase !== "intro" && phase !== "outro") return;
    const list = phase === "intro" ? intro : outroRef.current;
    const timers = [];
    let t = 450;
    list.forEach((m, i) => {
      timers.push(setTimeout(() => setTyping(true), t));
      t += 850 + Math.min((m.text?.length ?? 40) * 11, 1100);
      timers.push(
        setTimeout(() => {
          setTyping(false);
          setMsgs((p) => [...p, { from: "bot", ...m }]);
          if (i === list.length - 1) {
            setPhase(phase === "intro" ? "await" : "done");
            if (phase === "outro") onDone?.();
          }
        }, t)
      );
      t += 320;
    });
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [msgs, typing, phase]);

  const reply = async () => {
    setMsgs((p) => [...p, { from: "me", text: replyLabel }]);
    onReplied?.();
    if (onReply) {
      // e.g. tell n8n the client confirmed; its result decides what the bot says next
      setPhase("sending");
      setTyping(true);
      const next = await onReply().catch(() => null);
      if (next) outroRef.current = next;
    }
    setPhase("outro");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div data-lenis-prevent className="thin-scroll flex-1 space-y-3 overflow-y-auto px-5 py-5">
        <p className="text-center text-[11px] uppercase tracking-[0.18em] text-white/35">Just now</p>
        {msgs.map((m, i) =>
          m.from === "bot" ? (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 28 }}
              className="flex items-end gap-2"
            >
              <BotAvatar size="h-7 w-7" />
              <div className="max-w-[85%]">
                {m.text && (
                  <p className="rounded-2xl rounded-bl-md bg-white/[0.08] px-3.5 py-2.5 text-sm leading-relaxed text-white/90">
                    {m.text}
                  </p>
                )}
                {m.card && <ReminderCard booking={booking} />}
              </div>
            </motion.div>
          ) : (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 12, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 380, damping: 26 }}
              className="flex flex-col items-end"
            >
              <p className="max-w-[85%] rounded-2xl rounded-br-md bg-brand px-3.5 py-2.5 text-sm text-on-brand">{m.text}</p>
              <span className="mt-1 flex items-center gap-1 text-[11px] text-white/40">
                <CheckCheck className="h-3 w-3 text-brand-soft" />
                Seen by {company.bot}
              </span>
            </motion.div>
          )
        )}

        {typing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-end gap-2">
            <BotAvatar size="h-7 w-7" />
            <span className="flex gap-1 rounded-2xl rounded-bl-md bg-white/[0.08] px-4 py-3.5" aria-label={`${company.bot} is typing`}>
              {[0, 1, 2].map((d) => (
                <span key={d} className="h-1.5 w-1.5 animate-blink rounded-full bg-white/70" style={{ animationDelay: `${d * 0.16}s` }} />
              ))}
            </span>
          </motion.div>
        )}
        <div ref={endRef} />
      </div>

      <div className="border-t border-white/10 px-5 py-4">
        <AnimatePresence mode="wait">
          {phase === "await" ? (
            <motion.button
              key="reply"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={reply}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-brand py-3 font-medium text-on-brand"
            >
              <Check className="h-4 w-4" />
              {replyLabel}
            </motion.button>
          ) : phase === "done" ? (
            <motion.p
              key="done"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center gap-2 py-3 text-sm text-emerald-300"
            >
              <CheckCheck className="h-4 w-4" />
              Got it — you're booked in
            </motion.p>
          ) : (
            <motion.p key="wait" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="py-3 text-center text-sm text-white/35">
              {company.bot} is typing…
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function Alexxa({ booking, onClose, onFinished }) {
  const [celebrating, setCelebrating] = useState(false);
  const closeTimer = useRef(null);
  useEffect(() => () => clearTimeout(closeTimer.current), []);

  // Booking fully done: sound + confetti + tick, then close the box (and the form, via onFinished).
  const celebrate = () => {
    setCelebrating(true);
    playSuccess();
    fireConfetti();
    closeTimer.current = setTimeout(() => {
      playWhoosh();
      onFinished();
    }, 2600);
  };

  useEffect(() => {
    const esc = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const when = `${fmtDate(booking.date)} at ${fmtTime(booking.time)}`;
  const first = booking.name.split(" ")[0];
  const mFirst = manager.name.split(" ")[0];

  // Live mode (webhook configured): only say what really happens — the booking is
  // saved to the Sheet and Juraid follows up by hand. No email or Meet link is sent.
  const liveClient = {
    intro: [
      {
        text: `Hey ${first} 👋 I'm ${company.bot}, a bot by ${company.full}. Your call request for ${when} is in.${
          booking.bookingId ? ` Your booking ID is ${booking.bookingId}.` : ""
        }`,
      },
      { text: `${mFirst} has your details and will be in touch to confirm the call.` },
      { card: true },
    ],
    replyLabel: "Sounds good 👍",
    outro: [{ text: `Great — you're on ${mFirst}'s list. Talk soon!` }],
  };

  const script = LIVE
    ? liveClient
    : {
        intro: [
          { text: `Hey ${first} 👋 I'm ${company.bot}, a bot by ${company.full}.` },
          {
            text: `Your call request for ${when} is in. ${mFirst} will be in touch to confirm the details.`,
          },
          { card: true },
        ],
        replyLabel: "Sounds good 👍",
        outro: [{ text: `Great — you're on ${mFirst}'s list. Talk soon!` }],
      };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-ink/80 backdrop-blur-md" onClick={onClose} />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={`${company.bot} notifications`}
        initial={{ y: 60, scale: 0.94, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={celebrating ? { scale: 0.4, opacity: 0, rotate: -6, y: -80 } : { y: 40, scale: 0.96, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 28 }}
        className="relative flex h-[min(680px,92dvh)] w-full max-w-md flex-col rounded-t-[2rem] border border-line bg-panel pb-[env(safe-area-inset-bottom)] sm:rounded-[2rem]"
      >
        {/* sheet grabber (phones) */}
        <span aria-hidden="true" className="mx-auto mt-2.5 h-1 w-10 shrink-0 rounded-full bg-white/20 sm:hidden" />
        {/* header */}
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-3 sm:py-4">
          <BotAvatar />
          <div className="min-w-0 flex-1">
            <p className="font-display font-semibold leading-tight">{company.bot}</p>
            <p className="flex items-center gap-1.5 text-xs text-white/55">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Bot by {company.full}
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-11 w-11 place-items-center rounded-full border border-white/10 text-white/70 transition hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <Thread {...script} booking={booking} onReplied={primeAudio} onDone={celebrate} />

        {!LIVE && <p className="pb-3 text-center text-[10px] text-white/25">UI preview · no real messages are sent</p>}

        {/* finale */}
        <AnimatePresence>
          {celebrating && (
            <motion.div
              role="status"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-5 rounded-[inherit] bg-panel/95 px-6 text-center backdrop-blur-md"
            >
              <div className="relative grid h-28 w-28 place-items-center">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    className="absolute inset-0 rounded-full border-2 border-brand-soft"
                    initial={{ scale: 0.6, opacity: 0.8 }}
                    animate={{ scale: 2.4, opacity: 0 }}
                    transition={{ duration: 1.4, delay: i * 0.25, repeat: Infinity, ease: "easeOut" }}
                  />
                ))}
                <motion.span
                  className="grid h-28 w-28 place-items-center rounded-full bg-brand"
                  initial={{ scale: 0, rotate: -90 }}
                  animate={{ scale: [0, 1.25, 1], rotate: 0 }}
                  transition={{ duration: 0.6, ease: [0.21, 0.6, 0.35, 1] }}
                >
                  <svg viewBox="0 0 24 24" className="h-14 w-14" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                    <motion.path
                      d="M5 12.5l4.5 4.5L19 7.5"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.45, delay: 0.35 }}
                    />
                  </svg>
                </motion.span>
              </div>
              <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}>
                <p className="font-display text-3xl font-semibold tracking-tight">You're all set, {first}!</p>
                <p className="mt-2 text-sm text-white/60">{when}</p>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
