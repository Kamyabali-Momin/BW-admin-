import React from "react";
import { MultiSelectField } from "../ui/MultiSelectField";
import { DateRangeField } from "../ui/DateRangeField";
import { REFERENCE_DATE, filterFields } from "../../data/influencerOverview";
import type { DateRangeValue, FilterFieldKey, InfluencerFilterValues } from "../../types/influencer";

interface InfluencerFiltersProps {
  values: InfluencerFilterValues;
  options: Record<FilterFieldKey, string[]>;
  onChange: (key: keyof InfluencerFilterValues, value: string[] | DateRangeValue | null) => void;
  onSubmit: () => void;
  onReset: () => void;
  hasPendingChanges: boolean;
}

export function InfluencerFilters({
  values,
  options,
  onChange,
  onSubmit,
  onReset,
  hasPendingChanges
}: InfluencerFiltersProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      aria-label="Influencer filters">
      
      <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <DateRangeField
          id="filter-dateRange"
          label="Date Range"
          value={values.dateRange}
          onChange={(v) => onChange("dateRange", v)}
          maxDate={REFERENCE_DATE} />
        
        {filterFields.map((field) =>
        <MultiSelectField
          key={field.key}
          id={`filter-${field.key}`}
          label={field.label}
          allLabel={field.placeholder}
          values={values[field.key]}
          options={options[field.key]}
          onChange={(v) => onChange(field.key, v)} />

        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="submit"
          className="h-9 rounded-full bg-brand px-5 text-sm font-medium text-white transition-colors duration-150 hover:bg-brand-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40">
          
          Submit
        </button>
        <button
          type="button"
          onClick={onReset}
          className="h-9 rounded-full bg-[#EEEEF0] px-4 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-[#E2E2E6] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40">
          
          Reset Filters
        </button>
        {hasPendingChanges &&
        <span className="ml-1 text-xs text-ink-muted" role="status">
            Filters changed — click Submit to apply
          </span>
        }
      </div>
    </form>);

}