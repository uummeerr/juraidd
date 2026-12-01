import { AnimatePresence, motion } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bot,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Globe,
  LoaderCircle,
  Send,
} from "lucide-react";
import { company, manager, services, timeSlots } from "../config";
import { fmtDate, fmtTime } from "./ui";
import { submitBooking } from "../lib/booking";

const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const sameDay = (a, b) => a && b && a.getTime() === b.getTime();

const field =
  "w-full rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-white placeholder:text-white/35 transition focus:border-brand-soft/70 focus:bg-white/[0.06] focus:outline-none";

function Label({ n, children }) {
  return (
    <p className="mb-2 flex items-center gap-2 text-sm font-medium text-white/80">
      <span className="grid h-5 w-5 place-items-center rounded-full bg-brand/30 text-[11px] font-semibold text-brand-soft">
        {n}
      </span>
      {children}
    </p>
  );
}

function ServiceDropdown({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const selected = services.find((s) => s.id === value);

  useEffect(() => {
    if (!open) return;
    const close = (e) => {
      if (e.type === "keydown" ? e.key === "Escape" : !ref.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`${field} flex items-center gap-3 text-left ${open ? "border-brand-soft/70" : ""}`}
      >
        {selected ? (
          <>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand/30">
              <selected.icon className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1 truncate">{selected.title}</span>
          </>
        ) : (
          <span className="flex-1 text-white/40">Choose a service…</span>
        )}
        <ChevronDown className={`h-4 w-4 shrink-0 text-white/60 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            data-lenis-prevent
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="thin-scroll absolute z-20 mt-2 max-h-80 w-full origin-top overflow-auto rounded-2xl border border-white/12 bg-panel/95 p-1.5 shadow-2xl backdrop-blur-xl"
          >
            {services.map((s, i) => (
              <motion.li
                key={s.id}
                role="option"
                aria-selected={s.id === value}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.03 * i }}
              >
                <button
                  type="button"
                  onClick={() => {
                    onChange(s.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    s.id === value ? "bg-brand/30" : "hover:bg-white/[0.06]"
                  }`}
                >
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/[0.07]">
                    <s.icon className="h-4 w-4 text-brand-soft" />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium">
                    {s.title}
                  </span>
                  {s.id === value && <Check className="h-4 w-4 shrink-0 text-brand-soft" />}
                </button>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

function Calendar({ date, onPick }) {
  const today = useMemo(() => startOfDay(new Date()), []);
  const [view, setView] = useState(() => new Date(today.getFullYear(), today.getMonth(), 1));
  const [dir, setDir] = useState(1);
  const y = view.getFullYear();
  const m = view.getMonth();
  const cells = [
    ...Array(new Date(y, m, 1).getDay()).fill(null),
    ...Array.from({ length: new Date(y, m + 1, 0).getDate() }, (_, i) => new Date(y, m, i + 1)),
  ];
  const atCurrentMonth = y === today.getFullYear() && m === today.getMonth();
  const go = (d) => {
    setDir(d);
    setView(new Date(y, m + d, 1));
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="font-display text-lg font-semibold">
          {fmtDate(view, { month: "long", year: "numeric" })}
        </p>
        <div className="flex gap-1.5">
          <button
            type="button"
            aria-label="Previous month"
            disabled={atCurrentMonth}
            onClick={() => go(-1)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 transition hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            aria-label="Next month"
            onClick={() => go(1)}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 transition hover:bg-white/10"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 text-center text-xs text-white/40">
        {WEEKDAYS.map((d) => (
          <span key={d} className="py-1.5">
            {d}
          </span>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={`${y}-${m}`}
          initial={{ opacity: 0, x: 24 * dir }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -24 * dir }}
          transition={{ duration: 0.18 }}
          className="grid grid-cols-7 gap-1"
        >
          {cells.map((d, i) => {
            if (!d) return <span key={`e${i}`} />;
            const disabled = d < today || d.getDay() === 0; // past days + Sundays
            const selected = sameDay(d, date);
            const isToday = sameDay(d, today);
            return (
              <button
                key={d.getDate()}
                type="button"
                disabled={disabled}
                aria-pressed={selected}
                aria-label={fmtDate(d)}
                onClick={() => onPick(d)}
                className={`relative mx-auto grid aspect-square w-full max-w-11 place-items-center rounded-full text-sm transition ${
                  selected
                    ? "bg-brand font-semibold text-on-brand"
                    : disabled
                    ? "text-white/20"
                    : "text-white/85 hover:bg-white/10"
                }`}
              >
                {d.getDate()}
                {isToday && !selected && <span className="absolute bottom-1 h-1 w-1 rounded-full bg-brand-soft" />}
              </button>
            );
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function Booking({ serviceId, setServiceId, onConfirm, bookings, onReplay }) {
  const [callType, setCallType] = useState("follow-up");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(null);
  const [time, setTime] = useState(null);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);

  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const emailOk = /^\S+@\S+\.\S+$/.test(email.trim());
  const service = services.find((s) => s.id === serviceId);

  const slotPassed = (slot) => {
    if (!date) return false;
    const at = new Date(date);
    at.setHours(slot[0], slot[1], 0, 0);
    return at <= new Date();
  };

  const missing = !name.trim()
    ? "Add your name"
    : !emailOk
    ? "Add a valid email"
    : !service
    ? "Choose a service"
    : !date
    ? "Pick a date"
    : !time
    ? "Pick a time"
    : null;

  const submit = async (e) => {
    e.preventDefault();
    if (missing || sending) return;
    const honeypot = e.currentTarget.elements.website?.value ?? "";
    const booking = {
      id: Date.now(),
      callType,
      name: name.trim(),
      email: email.trim(),
      note: note.trim(),
      service,
      date,
      time,
    };
    setError(null);
    setSending(true);
    try {
      const result = await submitBooking(booking, honeypot);
      onConfirm({ ...booking, ...result });
      setTime(null);
      setDate(null);
      setNote("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section id="book" className="mx-auto max-w-6xl px-3 pt-8 sm:px-5 sm:pt-10">
      <div>
        <form onSubmit={submit} className="rounded-[1.75rem] border border-line bg-panel-2 p-1.5 sm:rounded-[2rem] sm:p-2">
          <div className="grid gap-2 lg:grid-cols-2">
            {/* left — details */}
            <div className="space-y-6 rounded-[1.4rem] bg-ink p-4 sm:rounded-[1.6rem] sm:p-8">
              <div>
                <Label n={1}>What kind of call is this?</Label>
                <div className="relative grid grid-cols-2 rounded-2xl border border-white/10 bg-white/[0.04] p-1">
                  {[
                    ["follow-up", "Follow-up call"],
                    ["new", "New enquiry"],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={callType === id}
                      onClick={() => setCallType(id)}
                      className="relative rounded-xl py-2.5 text-sm font-medium"
                    >
                      {callType === id && (
                        <motion.span
                          layoutId="calltype"
                          className="absolute inset-0 rounded-xl bg-brand"
                          transition={{ type: "spring", stiffness: 400, damping: 32 }}
                        />
                      )}
                      <span className={`relative ${callType === id ? "text-on-brand" : ""}`}>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <Label n={2}>Service you'd like to discuss</Label>
                <ServiceDropdown value={serviceId} onChange={setServiceId} />
              </div>

              <div>
                <Label n={3}>Your details</Label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    className={field}
                    placeholder="Your name"
                    aria-label="Your name"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                  <input
                    className={field}
                    type="email"
                    placeholder="Email"
                    aria-label="Email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <p className="mt-1.5 text-xs text-white/45">{manager.name} will use this to reach out and confirm your call.</p>
                <textarea
                  className={`${field} mt-3 resize-none`}
                  rows={3}
                  placeholder={
                    callType === "follow-up"
                      ? "Anything you've been thinking about since our call? (optional)"
                      : "Tell me a little about your business (optional)"
                  }
                  aria-label="Notes"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-3 text-sm text-white/70">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand/30">
                  <Bot className="h-4 w-4 text-brand-soft" />
                </span>
                <span>
                  Your details go straight to <span className="font-medium text-white">{manager.name}</span>, who'll be
                  in touch to confirm the time.
                </span>
              </div>
            </div>

            {/* right — calendar */}
            <div className="space-y-6 rounded-[1.4rem] bg-ink p-4 sm:rounded-[1.6rem] sm:p-8">
              <div>
                <Label n={4}>Pick a date</Label>
                <Calendar
                  date={date}
                  onPick={(d) => {
                    setDate(d);
                    setTime(null);
                  }}
                />
              </div>

              <div>
                <Label n={5}>Pick a time</Label>
                <AnimatePresence mode="wait" initial={false}>
                  {date ? (
                    <motion.div
                      key={date.getTime()}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="grid grid-cols-3 gap-2 min-[420px]:grid-cols-4"
                    >
                      {timeSlots.map((slot, i) => {
                        const passed = slotPassed(slot);
                        const sel = time === slot;
                        return (
                          <motion.button
                            key={i}
                            type="button"
                            disabled={passed}
                            aria-pressed={sel}
                            onClick={() => setTime(slot)}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.02 * i }}
                            whileTap={{ scale: 0.94 }}
                            className={`min-h-11 rounded-xl border py-2.5 text-sm tabular-nums transition ${
                              sel
                                ? "border-brand bg-brand font-semibold text-on-brand"
                                : passed
                                ? "border-white/5 text-white/20 line-through"
                                : "border-white/10 text-white/85 hover:border-brand-soft/60 hover:bg-white/[0.06]"
                            }`}
                          >
                            {fmtTime(slot)}
                          </motion.button>
                        );
                      })}
                    </motion.div>
                  ) : (
                    <motion.p
                      key="empty"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="rounded-2xl border border-dashed border-white/12 py-8 text-center text-sm text-white/45"
                    >
                      Choose a date first to see open slots
                    </motion.p>
                  )}
                </AnimatePresence>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-white/45">
                  <Globe className="h-3.5 w-3.5" />
                  Times shown in your timezone · {tz}
                </p>
              </div>
            </div>
          </div>

          {/* bots fill this hidden field; people never see it */}
          <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

          {error && (
            <p role="alert" className="mt-2 rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200">
              {error}
            </p>
          )}

          {/* summary + confirm */}
          <div className="sticky bottom-3 z-10 mt-2 flex flex-col gap-3 rounded-[1.4rem] bg-ink p-3 max-sm:border max-sm:border-line max-sm:shadow-[0_-10px_40px_rgba(0,0,0,.55)] sm:static sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:rounded-[1.6rem] sm:p-5 sm:px-8">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 px-1 text-xs text-white/75 sm:gap-x-5 sm:gap-y-2 sm:px-0 sm:text-sm">
              <span className="flex items-center gap-2">
                <CalendarDays className="h-4 w-4 text-brand-soft" />
                {date ? fmtDate(date) : "No date yet"}
              </span>
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-soft" />
                {time ? `${fmtTime(time)} · 30 min` : "No time yet"}
              </span>
              {service && (
                <span className="hidden items-center gap-2 sm:flex">
                  <service.icon className="h-4 w-4 text-brand-soft" />
                  {service.title}
                </span>
              )}
            </div>
            <motion.button
              type="submit"
              disabled={!!missing || sending}
              aria-busy={sending}
              whileHover={missing || sending ? {} : { scale: 1.03 }}
              whileTap={missing || sending ? {} : { scale: 0.97 }}
              className={`inline-flex min-h-12 w-full shrink-0 items-center justify-center gap-2 rounded-full px-7 py-3.5 font-medium transition sm:w-auto ${
                missing
                  ? "cursor-not-allowed bg-white/[0.07] text-white/45"
                  : "bg-brand text-on-brand"
              }`}
            >
              {missing ? (
                missing
              ) : sending ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" /> Booking…
                </>
              ) : (
                <>
                  Confirm booking <Send className="h-4 w-4" />
                </>
              )}
            </motion.button>
          </div>
        </form>
      </div>

      {/* booked calls (this session only) */}
      <AnimatePresence>
        {bookings.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
            <p className="mb-3 text-sm font-medium text-white/70">Your booked calls</p>
            <div className="grid gap-3 md:grid-cols-2">
              {bookings.map((b) => (
                <motion.div
                  key={b.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.035] p-4"
                >
                  <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand/25 text-center leading-none">
                    <span>
                      <span className="block text-[10px] uppercase tracking-wider text-brand-soft">
                        {fmtDate(b.date, { month: "short" })}
                      </span>
                      <span className="font-display text-xl font-semibold">{b.date.getDate()}</span>
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {b.service.title} · {b.callType === "follow-up" ? "Follow-up" : "New enquiry"}
                    </p>
                    <p className="truncate text-sm text-white/55">
                      {fmtDate(b.date, { weekday: "short" })} at {fmtTime(b.time)} with {manager.name}
                    </p>
                  </div>
                  <button
                    onClick={() => onReplay(b)}
                    className="flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/75 transition hover:bg-white/10"
                  >
                    <Bot className="h-3.5 w-3.5 text-brand-soft" />
                    {company.bot}
                  </button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
