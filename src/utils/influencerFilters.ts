import { endOfMonth, format, parseISO, startOfMonth, subMonths } from "date-fns";
import type {
  DateRangeKey,
  DateRangeValue,
  FilterFieldKey,
  InfluencerFilterValues,
  InfluencerRecord,
  SortRule } from
"../types/influencer";

export const FILTER_ORDER: FilterFieldKey[] = [
"zone",
"logicalState",
"salesArea",
"scanCity",
"category",
"product",
"skuSize",
"codeType"];


export const EMPTY_FILTERS: InfluencerFilterValues = {
  dateRange: null,
  zone: [],
  logicalState: [],
  salesArea: [],
  scanCity: [],
  category: [],
  product: [],
  skuSize: [],
  codeType: []
};

const iso = (d: Date) => format(d, "yyyy-MM-dd");

export function getDateBounds(range: DateRangeKey, reference: string): [string, string] {
  const ref = parseISO(reference);
  switch (range) {
    case "this_month":
      return [iso(startOfMonth(ref)), reference];
    case "last_month":{
        const prev = subMonths(ref, 1);
        return [iso(startOfMonth(prev)), iso(endOfMonth(prev))];
      }
    case "last_3_months":
      return [iso(startOfMonth(subMonths(ref, 2))), reference];
    case "last_6_months":
      return [iso(startOfMonth(subMonths(ref, 5))), reference];
  }
}

export function getPresetRange(range: DateRangeKey, reference: string): DateRangeValue {
  const [from, to] = getDateBounds(range, reference);
  return { from, to };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function matchesDate(record: InfluencerRecord, range: DateRangeValue | null, _reference: string) {
  if (!range) return true;
  return record.lastScanDate >= range.from && record.lastScanDate <= range.to;
}

function matchesFields(record: InfluencerRecord, filters: InfluencerFilterValues, fields: FilterFieldKey[]) {
  return fields.every((f) => filters[f].length === 0 || filters[f].includes(record[f]));
}

/** AND-combines every selected filter. */
export function applyFilters(records: InfluencerRecord[], filters: InfluencerFilterValues, reference: string) {
  return records.filter(
    (r) => matchesDate(r, filters.dateRange, reference) && matchesFields(r, filters, FILTER_ORDER)
  );
}

/** Options for a field, narrowed by the date range and every filter above it. */
export function getFieldOptions(
records: InfluencerRecord[],
filters: InfluencerFilterValues,
field: FilterFieldKey,
reference: string)
{
  const upstream = FILTER_ORDER.slice(0, FILTER_ORDER.indexOf(field));
  const values = new Set<string>();
  records.forEach((r) => {
    if (matchesDate(r, filters.dateRange, reference) && matchesFields(r, filters, upstream)) {
      values.add(r[field]);
    }
  });
  return Array.from(values).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
}

/** Clears downstream selections that no longer exist after an upstream change. */
export function sanitizeFilters(
records: InfluencerRecord[],
filters: InfluencerFilterValues,
reference: string)
: InfluencerFilterValues {
  const next = { ...filters };
  FILTER_ORDER.forEach((field) => {
    if (next[field].length > 0) {
      const available = getFieldOptions(records, next, field, reference);
      next[field] = next[field].filter((v) => available.includes(v));
    }
  });
  return next;
}

export function sortRecords(records: InfluencerRecord[], rules: SortRule[]) {
  if (rules.length === 0) return records;
  return [...records].sort((a, b) => {
    for (const { key, dir } of rules) {
      const av = key in a.scans ? a.scans[key as keyof typeof a.scans] : a[key as keyof InfluencerRecord];
      const bv = key in b.scans ? b.scans[key as keyof typeof b.scans] : b[key as keyof InfluencerRecord];
      let cmp = 0;
      if (typeof av === "number" && typeof bv === "number") cmp = av - bv;else
      cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      if (cmp !== 0) return dir === "asc" ? cmp : -cmp;
    }
    return 0;
  });
}

export function countActiveFilters(filters: InfluencerFilterValues) {
  return (filters.dateRange ? 1 : 0) + FILTER_ORDER.filter((f) => filters[f].length > 0).length;
}