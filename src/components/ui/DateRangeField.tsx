import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isAfter,
  isBefore,
  isSameDay,
  isSameMonth,
  isWithinInterval,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths } from
"date-fns";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import type { DateRangeValue } from "../../types/influencer";

interface DateRangeFieldProps {
  id: string;
  label: string;
  value: DateRangeValue | null;
  onChange: (value: DateRangeValue | null) => void;
  maxDate: string;
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const iso = (d: Date) => format(d, "yyyy-MM-dd");
const pretty = (s: string) => format(parseISO(s), "dd MMM yyyy");

export function DateRangeField({ id, label, value, onChange, maxDate }: DateRangeFieldProps) {
  const max = parseISO(maxDate);
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState<Date | null>(null);
  const [to, setTo] = useState<Date | null>(null);
  const [hover, setHover] = useState<Date | null>(null);
  const [view, setView] = useState<Date>(startOfMonth(max));
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const f = value ? parseISO(value.from) : null;
    setFrom(f);
    setTo(value ? parseISO(value.to) : null);
    setHover(null);
    setView(startOfMonth(f ?? max));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  function pick(day: Date) {
    if (!from || to) {
      setFrom(day);
      setTo(null);
    } else if (isBefore(day, from)) {
      setFrom(day);
    } else {
      setTo(day);
    }
  }

  function commit() {
    if (!from) onChange(null);else
    onChange({ from: iso(from), to: iso(to ?? from) });
    setOpen(false);
  }

  function clear() {
    onChange(null);
    setOpen(false);
  }

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(view), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(view), { weekStartsOn: 1 })
  });
  const rangeEnd = to ?? (from && hover && isAfter(hover, from) ? hover : null);
  const canGoNext = isBefore(endOfMonth(view), max);

  const summary = value ?
  value.from === value.to ?
  pretty(value.from) :
  `${pretty(value.from)} – ${pretty(value.to)}` :
  "All Dates";

  return (
    <div ref={ref} className="relative">
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-ink">
        {label}
      </label>
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`flex h-11 w-full items-center gap-2 rounded-md border bg-white px-3 text-left text-sm outline-none transition-colors duration-150 hover:border-ink-faint focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/15 ${
        open ? "border-brand ring-2 ring-brand/15" : "border-line"}`
        }>
        
        <span className={`min-w-0 flex-1 truncate ${value ? "text-ink" : "text-ink-faint"}`}>{summary}</span>
        <CalendarIcon className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open &&
        <motion.div
          role="dialog"
          aria-label="Choose date range"
          initial={{ opacity: 0, scale: 0.98, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: -4 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          style={{ transformOrigin: "top left" }}
          className="absolute left-0 top-full z-40 mt-1 w-[min(calc(100vw-2rem),312px)] overflow-hidden rounded-lg border border-line bg-white shadow-lg">
          
            <div>
              <div className="p-3">
                <div className="mb-2 flex items-center justify-between">
                  <button
                  type="button"
                  onClick={() => setView((v) => subMonths(v, 1))}
                  aria-label="Previous month"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-field">
                  
                    <ChevronLeftIcon className="h-4 w-4" />
                  </button>
                  <p className="text-sm font-semibold text-ink" aria-live="polite">
                    {format(view, "MMMM yyyy")}
                  </p>
                  <button
                  type="button"
                  onClick={() => setView((v) => addMonths(v, 1))}
                  disabled={!canGoNext}
                  aria-label="Next month"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-field disabled:opacity-30 disabled:hover:bg-transparent">
                  
                    <ChevronRightIcon className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-7 text-center">
                  {WEEKDAYS.map((d) =>
                <span key={d} className="pb-1 text-[11px] font-medium text-ink-faint">
                      {d}
                    </span>
                )}
                  {days.map((day) => {
                  const outside = !isSameMonth(day, view);
                  const disabled = isAfter(day, max);
                  const isStart = !!from && isSameDay(day, from);
                  const isEnd = !!rangeEnd && isSameDay(day, rangeEnd);
                  const inRange =
                  !!from && !!rangeEnd && isWithinInterval(day, { start: from, end: rangeEnd });
                  const band =
                  inRange && !(isStart && isEnd) ?
                  `bg-brand-soft ${isStart ? "rounded-l-full" : ""} ${isEnd ? "rounded-r-full" : ""}` :
                  "";
                  return (
                    <div key={iso(day)} className={`py-0.5 ${band}`}>
                        <button
                        type="button"
                        disabled={disabled}
                        onClick={() => pick(day)}
                        onMouseEnter={() => setHover(day)}
                        aria-label={format(day, "EEEE, d MMMM yyyy")}
                        aria-pressed={isStart || isEnd}
                        className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[13px] tabular-nums transition-colors duration-100 disabled:cursor-not-allowed disabled:text-ink-faint/50 ${
                        isStart || isEnd ?
                        "bg-brand font-medium text-white" :
                        inRange ?
                        "text-brand" :
                        outside ?
                        "text-ink-faint hover:bg-field" :
                        "text-ink hover:bg-field"} ${
                        isSameDay(day, max) && !isStart && !isEnd ? "ring-1 ring-inset ring-brand/40" : ""}`}>
                        
                          {format(day, "d")}
                        </button>
                      </div>);

                })}
                </div>

                <p className="mt-2 min-h-[18px] text-xs text-ink-muted">
                  {from ?
                to ?
                `${pretty(iso(from))} – ${pretty(iso(to))}` :
                `${pretty(iso(from))} – select end date` :
                "Select a start date"}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-line px-3 py-2.5">
              <button
              type="button"
              onClick={clear}
              className="h-8 rounded-full bg-[#EEEEF0] px-4 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-[#E2E2E6]">
              
                Clear
              </button>
              <button
              type="button"
              onClick={commit}
              className="h-8 rounded-full bg-brand px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-brand-hover">
              
                Apply
              </button>
            </div>
          </motion.div>
        }
      </AnimatePresence>
    </div>);

}