import React from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { SelectField } from "./SelectField";

interface TablePaginationProps {
  page: number;
  totalPages: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  pageSizeOptions?: number[];
  summaryVariant?: "compact" | "detailed";
}

const DEFAULT_PAGE_SIZES = [10, 25, 50];

export function TablePagination({
  page,
  totalPages,
  pageSize,
  total,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = DEFAULT_PAGE_SIZES,
  summaryVariant = "compact",
}: TablePaginationProps) {
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  const pages = getPageList(page, totalPages);

  return (
    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <SelectField
          id="records-per-page"
          value={String(pageSize)}
          options={pageSizeOptions.map((n) => ({ value: String(n), label: String(n) }))}
          onChange={(v) => onPageSizeChange(Number(v))}
          className="w-[78px]"
        />
        <label htmlFor="records-per-page" className="text-xs text-ink-muted">
          Records per page
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <p className="text-xs text-ink-muted" aria-live="polite">
          {summaryVariant === "detailed"
            ? `Showing ${start}–${end} of ${total} ${total === 1 ? "record" : "records"}`
            : `${start}–${end} of ${total}`}
        </p>
        <nav aria-label="Pagination" className="flex items-center gap-1">
          <PageButton label="Previous page" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            <ChevronLeftIcon className="h-4 w-4" />
          </PageButton>
          {pages.map((p, i) =>
            p === "…" ? (
              <span key={`gap-${i}`} className="px-1 text-xs text-ink-faint">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={p === page ? "page" : undefined}
                className={`h-8 min-w-[32px] rounded-full px-2 text-[13px] font-medium transition-colors duration-150 ${
                  p === page ? "bg-brand text-white" : "text-ink hover:bg-[#F0F0F2]"
                }`}
              >
                {p}
              </button>
            )
          )}
          <PageButton label="Next page" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>
            <ChevronRightIcon className="h-4 w-4" />
          </PageButton>
        </nav>
      </div>
    </div>
  );
}

function PageButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex h-8 w-8 items-center justify-center rounded-full border border-line text-ink transition-colors duration-150 hover:bg-[#F0F0F2] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  );
}

function getPageList(page: number, totalPages: number): (number | "…")[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const list: (number | "…")[] = [1];
  const from = Math.max(2, page - 1);
  const to = Math.min(totalPages - 1, page + 1);
  if (from > 2) list.push("…");
  for (let i = from; i <= to; i++) list.push(i);
  if (to < totalPages - 1) list.push("…");
  list.push(totalPages);
  return list;
}
