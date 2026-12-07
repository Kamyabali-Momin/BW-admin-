import React from "react";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";
import { identityColumns, monthColumns } from "../../data/influencerOverview";
import type { InfluencerRecord, SortKey, SortRule } from "../../types/influencer";

interface InfluencerTableProps {
  rows: InfluencerRecord[];
  sortRules: SortRule[];
  onSort: (key: SortKey) => void;
}

export function InfluencerTable({ rows, sortRules, onSort }: InfluencerTableProps) {
  const totalCols = identityColumns.length + monthColumns.length;

  return (
    <div
      className="table-scroll w-full max-w-full overflow-x-auto overscroll-x-contain rounded-sm border border-line"
      tabIndex={0}
      role="region"
      aria-label="Influencer table, scroll horizontally to see all columns">
      
      <table className="w-full min-w-[1080px] border-collapse text-left">
        <thead className="bg-thead">
          <tr>
            {identityColumns.map((col) =>
            <SortableHeader
              key={col.key}
              label={col.label}
              sortKey={col.key}
              rules={sortRules}
              onSort={onSort}
              rowSpan={2} />

            )}
            <th
              colSpan={monthColumns.length}
              scope="colgroup"
              className="border-b border-l border-line px-3 py-2.5 text-center text-sm font-semibold text-ink">
              
              Last 6 Month Scan
            </th>
          </tr>
          <tr>
            {monthColumns.map((col, i) =>
            <SortableHeader
              key={col.key}
              label={col.label}
              sortKey={col.key}
              rules={sortRules}
              onSort={onSort}
              align="right"
              withDivider={i === 0} />

            )}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ?
          <tr className="bg-[#FAFAFA]">
              <td colSpan={totalCols} className="px-3 py-2.5 text-sm font-semibold text-ink">
                No records found
              </td>
            </tr> :

          rows.map((r) =>
          <tr key={r.id} className="border-t border-line transition-colors duration-150 hover:bg-[#FAFAFC]">
                <td className="whitespace-nowrap px-3 py-3 text-sm text-ink">{r.zone}</td>
                <td className="whitespace-nowrap px-3 py-3 text-sm text-ink">{r.state}</td>
                <td className="whitespace-nowrap px-3 py-3 text-sm text-ink-soft">{r.influencerCode}</td>
                <td className="whitespace-nowrap px-3 py-3 text-sm font-medium text-ink">{r.influencerName}</td>
                <td className="whitespace-nowrap px-3 py-3 text-sm tabular-nums text-ink-soft">{r.mobile}</td>
                {monthColumns.map((m, i) =>
            <td
              key={m.key}
              className={`whitespace-nowrap px-3 py-3 text-right text-sm tabular-nums ${
              r.scans[m.key] === 0 ? "text-ink-faint" : "text-ink"} ${
              i === 0 ? "border-l border-line" : ""}`}>
              
                    {r.scans[m.key]}
                  </td>
            )}
              </tr>
          )
          }
        </tbody>
      </table>
    </div>);

}

interface SortableHeaderProps {
  label: string;
  sortKey: SortKey;
  rules: SortRule[];
  onSort: (key: SortKey) => void;
  rowSpan?: number;
  align?: "left" | "right";
  withDivider?: boolean;
}

function SortableHeader({ label, sortKey, rules, onSort, rowSpan, align = "left", withDivider }: SortableHeaderProps) {
  const index = rules.findIndex((r) => r.key === sortKey);
  const rule = index >= 0 ? rules[index] : undefined;
  const ariaSort = rule ? rule.dir === "asc" ? "ascending" : "descending" : "none";
  const Icon = !rule ? ArrowUpDownIcon : rule.dir === "asc" ? ArrowUpIcon : ArrowDownIcon;

  return (
    <th
      scope="col"
      rowSpan={rowSpan}
      aria-sort={ariaSort}
      className={`whitespace-nowrap px-1.5 py-1.5 align-middle ${withDivider ? "border-l border-line" : ""}`}>
      
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className={`flex w-full items-center gap-1 rounded px-1.5 py-1.5 text-sm font-semibold text-ink transition-colors duration-150 hover:bg-[#E6E6E9] ${
        align === "right" ? "justify-end" : ""}`
        }>
        
        <Icon className={`h-3.5 w-3.5 shrink-0 ${rule ? "text-brand" : "text-ink-faint"}`} aria-hidden="true" />
        <span>{label}</span>
        {rule && rules.length > 1 &&
        <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand px-1 text-[10px] font-semibold text-white">
            {index + 1}
          </span>
        }
      </button>
    </th>);

}