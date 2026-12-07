import React, { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckIcon, ChevronDownIcon } from "lucide-react";

interface MultiSelectFieldProps {
  id: string;
  label: string;
  allLabel: string;
  values: string[];
  options: string[];
  onChange: (values: string[]) => void;
}

export function MultiSelectField({ id, label, allLabel, values, options, onChange }: MultiSelectFieldProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const listId = useId();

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

  const allSelected = options.length > 0 && options.every((o) => values.includes(o));

  function toggle(option: string) {
    onChange(values.includes(option) ? values.filter((v) => v !== option) : [...values, option]);
  }

  function toggleAll() {
    onChange(allSelected ? [] : [...options]);
  }

  const summary =
  values.length === 0 || allSelected ?
  allLabel :
  values.length === 1 ?
  values[0] :
  `${values[0]} +${values.length - 1}`;

  return (
    <div ref={ref} className="relative">
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-ink">
        {label}
      </label>
      <button
        id={id}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        className={`flex h-11 w-full items-center gap-2 rounded-md border bg-white pl-3 pr-3 text-left text-sm outline-none transition-colors duration-150 hover:border-ink-faint focus-visible:border-brand focus-visible:ring-2 focus-visible:ring-brand/15 ${
        open ? "border-brand ring-2 ring-brand/15" : "border-line"}`
        }>
        
        <span className={`min-w-0 flex-1 truncate ${values.length === 0 ? "text-ink-faint" : "text-ink"}`}>
          {summary}
        </span>
        {values.length > 0 && !allSelected &&
        <span className="shrink-0 rounded-full bg-brand-soft px-1.5 text-[11px] font-semibold text-brand">
            {values.length}
          </span>
        }
        <ChevronDownIcon
          className={`h-4 w-4 shrink-0 text-ink-muted transition-transform duration-150 ${open ? "rotate-180" : ""}`}
          aria-hidden="true" />
        
      </button>

      <AnimatePresence>
        {open &&
        <motion.div
          id={listId}
          role="listbox"
          aria-multiselectable="true"
          aria-label={label}
          initial={{ opacity: 0, scale: 0.98, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: -4 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          style={{ transformOrigin: "top" }}
          className="absolute left-0 right-0 top-full z-30 mt-1 max-h-72 min-w-[220px] overflow-y-auto rounded-lg border border-line bg-white shadow-lg">
          
            {options.length === 0 ?
          <p className="px-4 py-3 text-sm text-ink-muted">No options available</p> :

          <>
                <OptionRow label={allLabel} checked={allSelected} onToggle={toggleAll} strong />
                {options.map((o) =>
            <OptionRow key={o} label={o} checked={values.includes(o)} onToggle={() => toggle(o)} />
            )}
              </>
          }
          </motion.div>
        }
      </AnimatePresence>
    </div>);

}

function OptionRow({
  label,
  checked,
  onToggle,
  strong





}: {label: string;checked: boolean;onToggle: () => void;strong?: boolean;}) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={checked}
      onClick={onToggle}
      className="flex w-full items-center gap-3 border-b border-line px-3 py-2.5 text-left transition-colors duration-150 last:border-b-0 hover:bg-field focus:bg-field focus:outline-none">
      
      <span
        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[5px] border-[1.5px] transition-colors duration-150 ${
        checked ? "border-brand bg-brand text-white" : "border-ink bg-white"}`
        }
        aria-hidden="true">
        
        {checked && <CheckIcon className="h-3 w-3" strokeWidth={3} />}
      </span>
      <span className={`text-sm text-ink ${strong ? "font-medium" : ""}`}>{label}</span>
    </button>);

}