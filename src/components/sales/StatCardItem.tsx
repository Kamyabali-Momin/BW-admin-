import React from "react";
import { ActivityIcon, AlertTriangleIcon, ChevronRightIcon, PrinterIcon, ScanLineIcon, TrophyIcon, UserRoundIcon, UsersIcon, BoxIcon } from "lucide-react";
import { StatCard, StatIconKey, StatTone } from "../../data/salesDashboard";
const icons: Record<StatIconKey, BoxIcon> = {
  stockists: PrinterIcon,
  users: UsersIcon,
  scan: ScanLineIcon,
  activity: ActivityIcon,
  alert: AlertTriangleIcon,
  trophy: UserRoundIcon
};
const tones: Record<StatTone, string> = {
  purple: "bg-[#EFEBFA] text-[#6D5BC4]",
  amber: "bg-[#FDF1DC] text-[#D98A0B]",
  blue: "bg-[#E6EEFD] text-[#3B6FE0]",
  sky: "bg-[#E4F4FB] text-[#1F8FC2]",
  warning: "bg-[#FDF4D6] text-[#D9A406]",
  green: "bg-[#E3F6EC] text-[#1F9D5C]"
};
export function StatCardItem({
  card


}: {card: StatCard;}) {
  const Icon = icons[card.icon];
  const border = card.highlight === "warning" ? "border-[#F5D77A]" : card.highlight === "trophy" ? "border-[#BFE8D1]" : "border-line";
  return <article className={`relative flex flex-col rounded-lg border bg-white p-4 shadow-card ${border}`}>
      {card.highlight === "warning" && <AlertTriangleIcon className="absolute right-4 top-4 h-4 w-4 text-[#E0A800]" aria-hidden="true" />}
      {card.highlight === "trophy" && <TrophyIcon className="absolute right-4 top-4 h-5 w-5 text-[#C98A00]" aria-hidden="true" />}
      <span className={`flex h-8 w-8 items-center justify-center rounded-md ${tones[card.tone]}`}>
        <Icon className="h-4 w-4" aria-hidden="true" />
      </span>
      <p className="mt-3 text-[22px] font-semibold leading-tight text-ink">{card.value}</p>
      <p className="mt-1 text-sm text-ink-soft">{card.label}</p>
      <p className="text-xs text-ink-faint">{card.sub}</p>
      <div className="mt-auto pt-4">
        {card.highlight === "trophy" ? <span className="flex items-center gap-1.5 text-xs text-ink-muted">
            <TrophyIcon className="h-3.5 w-3.5 text-[#C98A00]" aria-hidden="true" />
            {card.footer}
          </span> : <button type="button" className="flex items-center gap-1 text-xs text-ink-muted transition-colors duration-150 hover:text-brand">
            {card.footer}
            <ChevronRightIcon className="h-3.5 w-3.5" aria-hidden="true" />
          </button>}
      </div>
    </article>;
}