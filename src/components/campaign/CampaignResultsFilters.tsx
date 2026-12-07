import { useId } from "react";
import { DownloadIcon, Loader2Icon, RotateCcwIcon, SearchIcon } from "lucide-react";
import { SelectField, type SelectOption } from "../ui/SelectField";
import type {
  ApprovedByFilter,
  CampaignNameOption,
  CampaignResultsFilterValues,
  CampaignSlabOption,
} from "../../types/campaignResults";
import { APPROVED_BY_OPTIONS, CAMPAIGN_NAME_OPTIONS } from "../../utils/campaignResults";

interface CampaignResultsFiltersProps {
  values: CampaignResultsFilterValues;
  slabs: CampaignSlabOption[];
  slabsLoading: boolean;
  mobileError?: string;
  loading: boolean;
  exporting: boolean;
  canExport: boolean;
  hasRecordsToExport: boolean;
  onCampaignChange: (campaignName: CampaignNameOption) => void;
  onSlabChange: (slabId: string) => void;
  onMobileChange: (mobileNumber: string) => void;
  onApprovedByChange: (approvedBy: ApprovedByFilter) => void;
  onSearch: () => void;
  onReset: () => void;
  onExport: () => void;
}

export function CampaignResultsFilters({
  values,
  slabs,
  slabsLoading,
  mobileError,
  loading,
  exporting,
  canExport,
  hasRecordsToExport,
  onCampaignChange,
  onSlabChange,
  onMobileChange,
  onApprovedByChange,
  onSearch,
  onReset,
  onExport,
}: CampaignResultsFiltersProps) {
  const mobileErrorId = useId();
  const slabDisabled = !values.campaignName || slabsLoading || slabs.length === 0;
  const slabOptions: SelectOption[] = [
    { value: "", label: "Not Selected" },
    ...slabs.map((s) => ({ value: s.id, label: s.name })),
  ];

  const slabTitle = !values.campaignName
    ? "Select a Campaign Name first"
    : slabs.length === 0 && !slabsLoading
      ? "Selected campaign has no slabs"
      : undefined;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSearch();
      }}
      noValidate
      aria-label="Campaign results filters"
    >
      <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SelectField
          id="campaign-name-filter"
          label="Campaign Name"
          value={values.campaignName}
          options={CAMPAIGN_NAME_OPTIONS}
          onChange={(v) => onCampaignChange(v as CampaignNameOption)}
        />

        <SelectField
          id="campaign-slab-filter"
          label="Slab"
          value={values.slabId}
          options={slabOptions}
          disabled={slabDisabled}
          title={slabTitle}
          onChange={onSlabChange}
        />

        <div>
          <label
            htmlFor="campaign-mobile-filter"
            className="mb-1.5 block text-[13px] font-semibold text-ink"
          >
            Mobile Number
          </label>
          <input
            id="campaign-mobile-filter"
            type="text"
            inputMode="tel"
            value={values.mobileNumber}
            onChange={(e) => onMobileChange(e.target.value)}
            placeholder="Enter Mobile Number"
            aria-invalid={Boolean(mobileError)}
            aria-describedby={mobileError ? mobileErrorId : undefined}
            className={`h-11 w-full rounded-md border bg-white px-3 text-sm text-ink outline-none transition-colors duration-150 placeholder:text-ink-faint ${
              mobileError
                ? "border-alert focus:border-alert focus:ring-2 focus:ring-alert/15"
                : "border-line hover:border-ink-faint focus:border-brand focus:ring-2 focus:ring-brand/15"
            }`}
          />
          {mobileError && (
            <p id={mobileErrorId} role="alert" className="mt-1.5 text-xs font-medium text-alert">
              {mobileError}
            </p>
          )}
        </div>

        <SelectField
          id="campaign-approved-by"
          label="Approved By"
          value={values.approvedBy}
          options={APPROVED_BY_OPTIONS}
          onChange={(v) => onApprovedByChange(v as ApprovedByFilter)}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-brand px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-brand-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-65"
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
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#EEEEF0] px-4 text-sm font-medium text-ink transition-colors duration-150 hover:bg-[#E2E2E6] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-65"
          >
            <RotateCcwIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {canExport && (
          <button
            type="button"
            onClick={onExport}
            disabled={loading || exporting || !hasRecordsToExport}
            title={
              !hasRecordsToExport
                ? "No matching records available to export"
                : "Export matching campaign results to Excel"
            }
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-line bg-white px-4 text-sm font-medium text-ink transition-colors duration-150 hover:border-brand hover:bg-brand-soft/40 hover:text-brand focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {exporting ? (
              <Loader2Icon className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <DownloadIcon className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{exporting ? "Exporting..." : "Export"}</span>
          </button>
        )}
      </div>
    </form>
  );
}
