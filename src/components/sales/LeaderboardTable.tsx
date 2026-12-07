import React, { useMemo, useState } from "react";
import { CheckCircle2Icon, ChevronDownIcon, EyeIcon, PlusCircleIcon, SaveIcon, TrophyIcon } from "lucide-react";
import { leaderboardRows } from "../../data/salesDashboard";

const headers = [
"Mobile Number",
"Painter/Contractor",
"Use in Month (40 KG)",
"BW Use (40 KG)",
"Competitor Use (40 KG)",
"Genuine User",
"User Type",
"Painter Count",
"Remark",
"Save",
"Action"];


const inputCls =
"h-8 w-full rounded border border-line bg-white px-2 text-xs text-ink outline-none placeholder:text-ink-faint focus:border-brand";

export function LeaderboardTable() {
  const [query, setQuery] = useState("");
  const [applied, setApplied] = useState("");

  const rows = useMemo(() => {
    const q = applied.trim().toLowerCase();
    if (!q) return leaderboardRows;
    return leaderboardRows.filter(
      (r) => r.mobile.includes(q) || r.code.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)
    );
  }, [applied]);

  return (
    <section className="overflow-hidden rounded-lg border border-line bg-white shadow-card">
      <div className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <TrophyIcon className="h-4 w-4 text-[#D9A406]" aria-hidden="true" />
          <h2 className="text-base font-semibold text-ink">Top Influencers Leaderboard</h2>
          <span className="text-[11px] text-ink-muted">Top 20 users per area</span>
        </div>
        <form
          className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setApplied(query);
          }}>
          
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by mobile or code..."
            aria-label="Search by mobile or code"
            className="h-9 w-52 rounded-md border border-line px-3 text-[13px] outline-none placeholder:text-ink-faint focus:border-brand" />
          
          <button
            type="submit"
            className="h-9 rounded-full bg-brand px-4 text-xs font-medium text-white transition-colors duration-150 hover:bg-brand-hover">
            
            Search
          </button>
          <span className="flex h-9 items-center gap-1.5 rounded-md border border-[#BFE8D1] bg-[#EFFAF4] px-3 text-xs font-semibold text-[#1F9D5C]">
            <CheckCircle2Icon className="h-3.5 w-3.5" aria-hidden="true" />
            Actions: 9
          </span>
        </form>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1480px] text-left">
          <thead className="bg-[#F7F8FA]">
            <tr>
              {headers.map((h) =>
              <th key={h} className="whitespace-nowrap px-2 py-2 text-[11px] font-semibold uppercase text-ink-soft first:pl-2">
                  {h}
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 &&
            <tr>
                <td colSpan={headers.length} className="px-3 py-3 text-sm font-semibold text-ink">
                  No records found
                </td>
              </tr>
            }
            {rows.map((r) =>
            <tr key={r.mobile} className="border-t border-line">
                <td className="px-2 py-1.5 text-[13px] text-ink-soft">{r.mobile}</td>
                <td className="px-2 py-1.5">
                  <p className="text-[13px] text-ink">{r.name}</p>
                  <p className="text-[10px] text-ink-faint">{r.code}</p>
                </td>
                <td className="w-[130px] px-2 py-1.5"><input className={inputCls} placeholder="No Of Bag" aria-label="Use in month" /></td>
                <td className="w-[100px] px-2 py-1.5"><input className={inputCls} placeholder="No Of Bag" aria-label="BW use" /></td>
                <td className="px-2 py-1.5">
                  <button type="button" className="flex h-8 items-center gap-1.5 rounded border border-[#C9D6F5] bg-[#EEF3FD] px-4 text-xs font-semibold text-[#3B5BA9]">
                    <PlusCircleIcon className="h-3.5 w-3.5" aria-hidden="true" /> Add Competitor
                  </button>
                </td>
                <td className="w-[140px] px-2 py-1.5"><MiniSelect label="Genuine user" options={["Genuine User", "Not Genuine"]} /></td>
                <td className="w-[120px] px-2 py-1.5"><MiniSelect label="User type" options={[r.userType, r.userType === "Painter" ? "Contractor" : "Painter"]} /></td>
                <td className="w-[90px] px-2 py-1.5">
                  <input
                  defaultValue={r.painterCount}
                  placeholder="-"
                  disabled={r.userType === "Painter"}
                  className={`${inputCls} disabled:bg-field`}
                  aria-label="Painter count" />
                
                </td>
                <td className="w-[110px] px-2 py-1.5"><input className={inputCls} placeholder="Remarks" aria-label="Remark" /></td>
                <td className="px-2 py-1.5">
                  <button type="button" aria-label="Save" className="flex h-7 w-9 items-center justify-center rounded-full border border-ink text-alert">
                    <SaveIcon className="h-3 w-3" />
                  </button>
                </td>
                <td className="px-2 py-1.5">
                  <button type="button" aria-label="View" className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E0A800] text-[#E0A800]">
                    <EyeIcon className="h-3 w-3" />
                  </button>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>);

}

function MiniSelect({ label, options }: {label: string;options: string[];}) {
  return (
    <div className="relative">
      <select aria-label={label} className="h-8 w-full appearance-none rounded border border-line bg-white pl-2 pr-7 text-xs text-ink outline-none focus:border-brand">
        {options.map((o) =>
        <option key={o}>{o}</option>
        )}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" aria-hidden="true" />
    </div>);

}