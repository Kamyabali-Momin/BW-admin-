import { Loader2Icon, RotateCcwIcon, SearchIcon } from "lucide-react";
import { DatePickerField } from "../ui/DatePickerField";
import { SelectField } from "../ui/SelectField";
import type { ApprovedByFilter, CampaignResultsFilterValues } from "../../types/campaignResults";
import { APPROVED_BY_OPTIONS } from "../../utils/campaignResults";

interface CampaignResultsFiltersProps {
  values: CampaignResultsFilterValues;
  fromDateError?: string;
  toDateError?: string;
  loading: boolean;
  onChange: <K extends keyof CampaignResultsFilterValues>(
    key: K,
    value: CampaignResultsFilterValues[K]
  ) => void;
  onManualDateError: (field: "fromDate" | "toDate", message: string | undefined) => void;
  onSearch: () => void;
  onReset: () => void;
}

export function CampaignResultsFilters({
  values,
  fromDateError,
  toDateError,
  loading,
  onChange,
  onManualDateError,
  onSearch,
  onReset,
}: CampaignResultsFiltersProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch();
      }}
      noValidate
      aria-label="Campaign results filters"
    >
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-3">
          <DatePickerField
            id="campaign-from-date"
            label="From Date"
            placeholder="Select From Date"
            value={values.fromDate}
            onChange={(v) => onChange("fromDate", v)}
            error={fromDateError}
            onInvalidManualInput={(msg) => onManualDateError("fromDate", msg)}
          />
        </div>

        <div className="lg:col-span-3">
          <DatePickerField
            id="campaign-to-date"
            label="To Date"
            placeholder="Select To Date"
            value={values.toDate}
            onChange={(v) => onChange("toDate", v)}
            minDate={values.fromDate || undefined}
            error={toDateError}
            onInvalidManualInput={(msg) => onManualDateError("toDate", msg)}
          />
        </div>

        <div className="lg:col-span-3">
          <SelectField
            id="campaign-approved-by"
            label="Approved By"
            value={values.approvedBy}
            options={APPROVED_BY_OPTIONS}
            onChange={(v) => onChange("approvedBy", v as ApprovedByFilter)}
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <span aria-hidden="true" className="mb-1.5 hidden h-[19px] lg:block" />
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-brand-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-65 sm:flex-initial"
            >
              {loading ? (
                <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <SearchIcon className="h-4 w-4" aria-hidden="true" />
              )}
              <span>Search</span>
            </button>

            <button
              type="button"
              onClick={onReset}
              disabled={loading}
              className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#EEEEF0] px-5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-[#E2E2E6] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-65 sm:flex-initial"
            >
              <RotateCcwIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
