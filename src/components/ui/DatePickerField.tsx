import React, { useEffect, useId, useRef, useState } from "react";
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
  isValid,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { CalendarIcon, ChevronLeftIcon, ChevronRightIcon, XIcon } from "lucide-react";
import { formatDisplayDate, parseManualDateInput } from "../../utils/campaignResults";

interface DatePickerFieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string; // YYYY-MM-DD or ""
  onChange: (value: string) => void;
  minDate?: string;
  maxDate?: string;
  error?: string;
  onInvalidManualInput?: (message: string | undefined) => void;
}

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const toIso = (d: Date) => format(d, "yyyy-MM-dd");

export function DatePickerField({
  id,
  label,
  placeholder,
  value,
  onChange,
  minDate,
  maxDate,
  error,
  onInvalidManualInput,
}: DatePickerFieldProps) {
  const min = minDate && isValid(parseISO(minDate)) ? parseISO(minDate) : null;
  const max = maxDate && isValid(parseISO(maxDate)) ? parseISO(maxDate) : null;
  const parsedValue = value && isValid(parseISO(value)) ? parseISO(value) : null;

  const [open, setOpen] = useState(false);
  const [text, setText] = useState(() => formatDisplayDate(value));
  const [view, setView] = useState<Date>(() => startOfMonth(parsedValue ?? new Date()));
  const ref = useRef<HTMLDivElement>(null);
  const errorId = useId();

  useEffect(() => {
    setText(formatDisplayDate(value));
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const anchor = parsedValue ?? max ?? new Date();
    setView(startOfMonth(anchor));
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

  function commitManualText(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) {
      onInvalidManualInput?.(undefined);
      if (value !== "") onChange("");
      return;
    }

    const iso = parseManualDateInput(trimmed);
    if (!iso) {
      onInvalidManualInput?.("Enter a valid date in DD/MM/YYYY format.");
      return;
    }

    onInvalidManualInput?.(undefined);
    onChange(iso);
    setText(formatDisplayDate(iso));
  }

  function handleTextChange(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.value;
    setText(next);
    if (!next.trim()) {
      onInvalidManualInput?.(undefined);
      onChange("");
      return;
    }
    const iso = parseManualDateInput(next);
    if (iso) {
      onInvalidManualInput?.(undefined);
      onChange(iso);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      commitManualText(text);
      setOpen(false);
    } else if (e.key === "ArrowDown") {
      setOpen(true);
    }
  }

  function pickDay(day: Date) {
    const iso = toIso(day);
    onInvalidManualInput?.(undefined);
    onChange(iso);
    setText(formatDisplayDate(iso));
    setOpen(false);
  }

  function clearDate() {
    onInvalidManualInput?.(undefined);
    onChange("");
    setText("");
    setOpen(false);
  }

  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(view), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(view), { weekStartsOn: 1 }),
  });

  const canGoNext = !max || isBefore(endOfMonth(view), max);
  const canGoPrev = !min || isAfter(startOfMonth(view), min);

  return (
    <div ref={ref} className="relative">
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-ink">
        {label}
      </label>
      <div
        className={`flex h-11 w-full items-center rounded-md border bg-white transition-colors duration-150 ${
          error
            ? "border-alert focus-within:border-alert focus-within:ring-2 focus-within:ring-alert/15"
            : open
              ? "border-brand ring-2 ring-brand/15"
              : "border-line hover:border-ink-faint focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15"
        }`}
      >
        <input
          id={id}
          type="text"
          inputMode="numeric"
          value={text}
          onClick={() => setOpen(true)}
          onChange={handleTextChange}
          onBlur={() => commitManualText(text)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="h-full min-w-0 flex-1 cursor-pointer bg-transparent pl-3 pr-1 text-sm text-ink outline-none placeholder:text-ink-faint focus:cursor-text"
        />
        {text && (
          <button
            type="button"
            onClick={clearDate}
            aria-label={`Clear ${label}`}
            className="mr-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-faint transition-colors hover:bg-field hover:text-ink"
          >
            <XIcon className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label={`Open ${label} calendar`}
          aria-haspopup="dialog"
          aria-expanded={open}
          className="flex h-full shrink-0 items-center justify-center px-3 text-ink-muted transition-colors hover:text-ink focus:outline-none focus-visible:text-brand"
        >
          <CalendarIcon className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-alert">
          {error}
        </p>
      )}

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label={`Choose ${label}`}
            initial={{ opacity: 0, scale: 0.98, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -4 }}
            transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
            style={{ transformOrigin: "top left" }}
            className="absolute left-0 top-16 z-40 mt-1 w-[min(calc(100vw-2rem),304px)] overflow-hidden rounded-lg border border-line bg-white shadow-lg"
          >
            <div className="p-3">
              <div className="mb-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setView((v) => subMonths(v, 1))}
                  disabled={!canGoPrev}
                  aria-label="Previous month"
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-field disabled:opacity-30 disabled:hover:bg-transparent"
                >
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
                  className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors duration-150 hover:bg-field disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <ChevronRightIcon className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 text-center">
                {WEEKDAYS.map((d) => (
                  <span key={d} className="pb-1 text-[11px] font-medium text-ink-faint">
                    {d}
                  </span>
                ))}
                {days.map((day) => {
                  const outside = !isSameMonth(day, view);
                  const disabled =
                    (min !== null && isBefore(day, min)) || (max !== null && isAfter(day, max));
                  const selected = parsedValue !== null && isSameDay(day, parsedValue);

                  return (
                    <div key={toIso(day)} className="py-0.5">
                      <button
                        type="button"
                        disabled={disabled}
                        onClick={() => pickDay(day)}
                        aria-label={format(day, "EEEE, d MMMM yyyy")}
                        aria-pressed={selected}
                        className={`mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[13px] tabular-nums transition-colors duration-100 disabled:cursor-not-allowed disabled:text-ink-faint/40 ${
                          selected
                            ? "bg-brand font-medium text-white"
                            : outside
                              ? "text-ink-faint hover:bg-field"
                              : "text-ink hover:bg-field"
                        }`}
                      >
                        {format(day, "d")}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-line px-3 py-2">
              <span className="text-[11px] text-ink-muted">DD/MM/YYYY</span>
              <button
                type="button"
                onClick={clearDate}
                className="h-7 rounded-full bg-[#EEEEF0] px-3 text-xs font-medium text-ink transition-colors duration-150 hover:bg-[#E2E2E6]"
              >
                Clear
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
