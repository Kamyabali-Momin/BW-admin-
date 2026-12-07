import { CheckCircle2Icon, ClockIcon, MinusIcon, XCircleIcon } from "lucide-react";
import type { ApprovalStatus, PopupFieldsStatus } from "../../types/campaignResults";

export type ChipStatusValue = ApprovalStatus | PopupFieldsStatus;

interface StatusBadgeProps {
  status: ChipStatusValue;
  stageLabel?: string;
}

const STATUS_STYLES: Record<
  ChipStatusValue,
  {
    wrapper: string;
    icon: typeof CheckCircle2Icon;
  }
> = {
  Approved: {
    wrapper: "border-[#BFE8D1] bg-[#E3F6EC] text-[#1F9D5C]",
    icon: CheckCircle2Icon,
  },
  Pending: {
    wrapper: "border-[#F5D77A] bg-[#FDF1DC] text-[#D98A0B]",
    icon: ClockIcon,
  },
  Rejected: {
    wrapper: "border-[#F8C8D2] bg-[#FDECEF] text-[#D62849]",
    icon: XCircleIcon,
  },
  Yes: {
    wrapper: "border-[#BFE8D1] bg-[#E3F6EC] text-[#1F9D5C]",
    icon: CheckCircle2Icon,
  },
  No: {
    wrapper: "border-line bg-field text-ink-soft",
    icon: MinusIcon,
  },
};

export function StatusBadge({ status, stageLabel }: StatusBadgeProps) {
  const config = STATUS_STYLES[status];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${config.wrapper}`}
      aria-label={stageLabel ? `${stageLabel}: ${status}` : status}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{status}</span>
    </span>
  );
}
