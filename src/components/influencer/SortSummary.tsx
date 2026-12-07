import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDownIcon, ArrowUpIcon, ChevronDownIcon, XIcon } from "lucide-react";
import { identityColumns, monthColumns } from "../../data/influencerOverview";
import type { SortKey, SortRule } from "../../types/influencer";

const labels: Record<string, string> = Object.fromEntries(
  [...identityColumns, ...monthColumns.map((m) => ({ key: m.key, label: `${m.label} scans` }))].map((c) => [c.key, c.label])
);

interface SortSummaryProps {
  rules: SortRule[];
  onRemove: (key: SortKey) => void;
  onClear: () => void;
}

export function SortSummary({ rules, onRemove, onClear }: SortSummaryProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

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

  return (
    <div ref={ref} className="relative inline-flex items-center gap-1">
      <span className="text-sm text-ink">Multiple sort is active</span>
      {rules.length > 0 &&
      <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">
          {rules.length}
        </span>
      }
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label="Show sort order"
        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F4F4F6] text-ink transition-colors duration-150 hover:bg-[#E9E9EC]">
        
        <ChevronDownIcon className={`h-4 w-4 transition-transform duration-150 ${open ? "rotate-180" : ""}`} />
      </button>
      <AnimatePresence>
        {open &&
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: -4 }}
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
          style={{ transformOrigin: "top left" }}
          className="absolute left-0 top-10 z-30 w-72 rounded-lg border border-line bg-white p-3 shadow-lg">
          
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[13px] font-semibold text-ink">Sort order</p>
              {rules.length > 0 &&
            <button type="button" onClick={onClear} className="text-xs font-medium text-brand hover:underline">
                  Clear all
                </button>
            }
            </div>
            {rules.length === 0 ?
          <p className="text-xs leading-relaxed text-ink-muted">
                Click column headers to sort. Each column you click is added as the next sort level.
              </p> :

          <ol className="space-y-1.5">
                {rules.map((r, i) =>
            <li key={r.key} className="flex items-center gap-2 rounded-md bg-field px-2.5 py-1.5 text-[13px] text-ink">
                    <span className="w-4 text-xs font-semibold text-ink-muted">{i + 1}</span>
                    <span className="flex-1 truncate">{labels[r.key]}</span>
                    {r.dir === "asc" ?
              <ArrowUpIcon className="h-3.5 w-3.5 text-brand" aria-label="ascending" /> :

              <ArrowDownIcon className="h-3.5 w-3.5 text-brand" aria-label="descending" />
              }
                    <button
                type="button"
                onClick={() => onRemove(r.key)}
                aria-label={`Remove sort on ${labels[r.key]}`}
                className="flex h-5 w-5 items-center justify-center rounded text-ink-muted hover:bg-white hover:text-ink">
                
                      <XIcon className="h-3.5 w-3.5" />
                    </button>
                  </li>
            )}
              </ol>
          }
          </motion.div>
        }
      </AnimatePresence>
    </div>);

}