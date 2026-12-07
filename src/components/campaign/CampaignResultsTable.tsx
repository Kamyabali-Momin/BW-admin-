import {
  AlertCircleIcon,
  ArrowDownIcon,
  ArrowUpDownIcon,
  ArrowUpIcon,
  InboxIcon,
  RefreshCwIcon,
  SearchXIcon,
} from "lucide-react";
import { SelectField, type SelectOption } from "../ui/SelectField";
import type {
  ApprovalStageKey,
  ApprovalStatus,
  CampaignResultRecord,
  CampaignSortKey,
  CampaignSortRule,
} from "../../types/campaignResults";
import { formatMaskedMobile, formatPostalCode } from "../../utils/campaignResults";

interface CampaignResultsTableProps {
  records: CampaignResultRecord[];
  loading: boolean;
  error: string | null;
  hasActiveFilters: boolean;
  canEdit: boolean;
  savingCells: Record<string, boolean>;
  sort: CampaignSortRule | null;
  onSort: (key: CampaignSortKey) => void;
  onApprovalChange: (id: string, stage: ApprovalStageKey, status: ApprovalStatus) => void;
  onResetFilters: () => void;
  onRetry: () => void;
}

interface ColumnConfig {
  key: CampaignSortKey;
  label: string;
  secondaryLabel?: string;
  minWidth?: string;
}

const COLUMNS: ColumnConfig[] = [
  { key: "painterName", label: "Painter Name", minWidth: "min-w-[150px]" },
  { key: "mobile", label: "Mobile", minWidth: "min-w-[125px]" },
  { key: "address", label: "Address", minWidth: "min-w-[190px]" },
  { key: "city", label: "City", minWidth: "min-w-[115px]" },
  { key: "pinCode", label: "PIN / ZIP Code", minWidth: "min-w-[115px]" },
  { key: "approvedByCase", label: "Approved By CASE", minWidth: "min-w-[148px]" },
  { key: "approvedByFinance", label: "Approved By Finance", minWidth: "min-w-[152px]" },
  {
    key: "approvedByHoCommercial",
    label: "Approved By",
    secondaryLabel: "HO Commercial",
    minWidth: "min-w-[148px]",
  },
  { key: "finalApproved", label: "Final Approved", minWidth: "min-w-[148px]" },
];

const APPROVAL_OPTIONS: SelectOption[] = [
  { value: "Approved", label: "Approved" },
  { value: "Not Approved", label: "Not Approved" },
];

export function CampaignResultsTable({
  records,
  loading,
  error,
  hasActiveFilters,
  canEdit,
  savingCells,
  sort,
  onSort,
  onApprovalChange,
  onResetFilters,
  onRetry,
}: CampaignResultsTableProps) {
  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-center justify-center rounded-md border border-[#F8C8D2] bg-[#FDECEF]/50 px-4 py-10 text-center"
      >
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FDECEF] text-[#D62849]">
          <AlertCircleIcon className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="mt-3 text-sm font-semibold text-ink">
          Unable to load campaign results. Please try again.
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-brand-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
        >
          <RefreshCwIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Retry</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className="table-scroll w-full max-w-full overflow-x-auto overscroll-x-contain rounded-sm border border-line"
      tabIndex={0}
      role="region"
      aria-label="Campaign results table, scroll horizontally to view all columns"
      aria-busy={loading}
    >
      <table className="w-full min-w-[1220px] border-collapse text-left">
        <thead className="bg-thead">
          <tr>
            {COLUMNS.map((col) => (
              <SortableColumnHeader
                key={col.key}
                label={col.label}
                secondaryLabel={col.secondaryLabel}
                sortKey={col.key}
                minWidth={col.minWidth}
                sort={sort}
                onSort={onSort}
              />
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <LoadingSkeletonRows />
          ) : records.length === 0 ? (
            <tr>
              <td colSpan={COLUMNS.length} className="bg-[#FAFAFA] px-4 py-10 text-center">
                <div className="mx-auto flex max-w-sm flex-col items-center">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-field text-ink-muted">
                    {hasActiveFilters ? (
                      <SearchXIcon className="h-5 w-5" aria-hidden="true" />
                    ) : (
                      <InboxIcon className="h-5 w-5" aria-hidden="true" />
                    )}
                  </span>
                  <p className="mt-3 text-sm font-semibold text-ink">
                    {hasActiveFilters
                      ? "No records found for the selected filters."
                      : "No campaign results available."}
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={onResetFilters}
                      className="mt-3 h-9 rounded-full bg-[#EEEEF0] px-4 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-[#E2E2E6] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              </td>
            </tr>
          ) : (
            records.map((record) => {
              const allStagesApproved =
                record.approvedByCase === "Approved" &&
                record.approvedByFinance === "Approved" &&
                record.approvedByHoCommercial === "Approved";

              const finalOptions: SelectOption[] = APPROVAL_OPTIONS.map((opt) => ({
                ...opt,
                disabled: opt.value === "Approved" && !allStagesApproved,
              }));

              return (
                <tr
                  key={record.id}
                  className="border-t border-line transition-colors duration-150 hover:bg-[#FAFAFC]"
                >
                  <td className="max-w-[180px] px-3 py-2.5 text-sm font-medium text-ink">
                    <TruncatedValue value={record.painterName} fallback="—" />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-sm tabular-nums text-ink-soft">
                    {formatMaskedMobile(record.mobile)}
                  </td>
                  <td className="max-w-[220px] px-3 py-2.5 text-sm text-ink-soft">
                    <TruncatedValue value={record.address} fallback="—" />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-sm text-ink">
                    {record.city?.trim() || "—"}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-sm tabular-nums text-ink-soft">
                    {formatPostalCode(record.pinCode)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <SelectField
                      id={`${record.id}-case`}
                      ariaLabel={`Approved By CASE for ${record.painterName}`}
                      value={record.approvedByCase}
                      options={APPROVAL_OPTIONS}
                      size="sm"
                      className="w-[136px]"
                      disabled={!canEdit || Boolean(savingCells[`${record.id}:approvedByCase`])}
                      onChange={(status) =>
                        onApprovalChange(record.id, "approvedByCase", status as ApprovalStatus)
                      }
                    />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <SelectField
                      id={`${record.id}-finance`}
                      ariaLabel={`Approved By Finance for ${record.painterName}`}
                      value={record.approvedByFinance}
                      options={APPROVAL_OPTIONS}
                      size="sm"
                      className="w-[136px]"
                      disabled={!canEdit || Boolean(savingCells[`${record.id}:approvedByFinance`])}
                      onChange={(status) =>
                        onApprovalChange(record.id, "approvedByFinance", status as ApprovalStatus)
                      }
                    />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <SelectField
                      id={`${record.id}-ho`}
                      ariaLabel={`Approved By HO Commercial for ${record.painterName}`}
                      value={record.approvedByHoCommercial}
                      options={APPROVAL_OPTIONS}
                      size="sm"
                      className="w-[136px]"
                      disabled={
                        !canEdit || Boolean(savingCells[`${record.id}:approvedByHoCommercial`])
                      }
                      onChange={(status) =>
                        onApprovalChange(
                          record.id,
                          "approvedByHoCommercial",
                          status as ApprovalStatus
                        )
                      }
                    />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    <SelectField
                      id={`${record.id}-final`}
                      ariaLabel={`Final Approved for ${record.painterName}`}
                      value={record.finalApproved}
                      options={finalOptions}
                      size="sm"
                      className="w-[136px]"
                      disabled={!canEdit || Boolean(savingCells[`${record.id}:finalApproved`])}
                      title={
                        !allStagesApproved
                          ? "CASE, Finance, and HO Commercial must all be Approved first"
                          : undefined
                      }
                      onChange={(status) =>
                        onApprovalChange(record.id, "finalApproved", status as ApprovalStatus)
                      }
                    />
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

function TruncatedValue({
  value,
  fallback,
}: {
  value: string | null | undefined;
  fallback: string;
}) {
  const text = value?.trim();
  if (!text) {
    return <span className="text-ink-faint">{fallback}</span>;
  }

  const isLong = text.length > 26;
  if (!isLong) {
    return <span className="block truncate">{text}</span>;
  }

  return (
    <span className="group relative block">
      <span
        tabIndex={0}
        title={text}
        aria-label={text}
        className="block truncate rounded outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
      >
        {text}
      </span>
      <span
        role="tooltip"
        className="pointer-events-none invisible absolute bottom-full left-0 z-30 mb-1.5 w-64 whitespace-normal break-words rounded-md bg-ink px-2.5 py-1.5 text-xs font-normal leading-relaxed text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-within:visible group-focus-within:opacity-100"
      >
        {text}
      </span>
    </span>
  );
}

function SortableColumnHeader({
  label,
  secondaryLabel,
  sortKey,
  minWidth = "",
  sort,
  onSort,
}: {
  label: string;
  secondaryLabel?: string;
  sortKey: CampaignSortKey;
  minWidth?: string;
  sort: CampaignSortRule | null;
  onSort: (key: CampaignSortKey) => void;
}) {
  const active = sort?.key === sortKey ? sort : null;
  const ariaSort = active ? (active.dir === "asc" ? "ascending" : "descending") : "none";
  const Icon = !active ? ArrowUpDownIcon : active.dir === "asc" ? ArrowUpIcon : ArrowDownIcon;

  return (
    <th scope="col" aria-sort={ariaSort} className={`px-1.5 py-1.5 align-middle ${minWidth}`}>
      <button
        type="button"
        onClick={() => onSort(sortKey)}
        className="flex w-full items-center gap-1.5 rounded px-1.5 py-1.5 text-left text-sm font-semibold leading-tight text-ink transition-colors duration-150 hover:bg-[#E6E6E9] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
      >
        <Icon
          className={`h-3.5 w-3.5 shrink-0 ${active ? "text-brand" : "text-ink-faint"}`}
          aria-hidden="true"
        />
        <span className={secondaryLabel ? "whitespace-normal" : "whitespace-nowrap"}>
          {label}
          {secondaryLabel && (
            <>
              <br />
              {secondaryLabel}
            </>
          )}
        </span>
      </button>
    </th>
  );
}

function LoadingSkeletonRows() {
  return (
    <>
      {Array.from({ length: 5 }, (_, idx) => (
        <tr key={`skeleton-${idx}`} className="border-t border-line">
          {COLUMNS.map((col, colIdx) => (
            <td key={`${idx}-${col.key}`} className="px-3 py-3">
              <div
                className={`animate-pulse rounded bg-field ${
                  colIdx >= 5 ? "h-9 w-[136px] rounded-md" : colIdx === 2 ? "h-4 w-40" : "h-4 w-24"
                }`}
              />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
