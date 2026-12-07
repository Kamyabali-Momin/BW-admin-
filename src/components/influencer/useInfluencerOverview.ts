import { useMemo, useState } from "react";
import { influencers } from "../../data/influencers";
import { REFERENCE_DATE } from "../../data/influencerOverview";
import {
  EMPTY_FILTERS,
  FILTER_ORDER,
  applyFilters,
  countActiveFilters,
  getFieldOptions,
  sanitizeFilters,
  sortRecords } from
"../../utils/influencerFilters";
import type {
  DateRangeValue,
  FilterFieldKey,
  InfluencerFilterValues,
  SortKey,
  SortRule } from
"../../types/influencer";

export function useInfluencerOverview() {
  const [draft, setDraft] = useState<InfluencerFilterValues>(EMPTY_FILTERS);
  const [applied, setApplied] = useState<InfluencerFilterValues>(EMPTY_FILTERS);
  const [sortRules, setSortRules] = useState<SortRule[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const options = useMemo(() => {
    const result = {} as Record<FilterFieldKey, string[]>;
    FILTER_ORDER.forEach((field) => {
      result[field] = getFieldOptions(influencers, draft, field, REFERENCE_DATE);
    });
    return result;
  }, [draft]);

  const filtered = useMemo(() => applyFilters(influencers, applied, REFERENCE_DATE), [applied]);
  const sorted = useMemo(() => sortRecords(filtered, sortRules), [filtered, sortRules]);

  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, totalPages);
  const rows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const hasPendingChanges =
  FILTER_ORDER.some((f) => [...draft[f]].sort().join("|") !== [...applied[f]].sort().join("|")) ||
  JSON.stringify(draft.dateRange) !== JSON.stringify(applied.dateRange);

  function updateFilter(key: keyof InfluencerFilterValues, value: string[] | DateRangeValue | null) {
    setDraft((prev) => sanitizeFilters(influencers, { ...prev, [key]: value } as InfluencerFilterValues, REFERENCE_DATE));
  }

  function submit() {
    setApplied(draft);
    setPage(1);
  }

  function reset() {
    setDraft(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
    setPage(1);
  }

  function toggleSort(key: SortKey) {
    setSortRules((prev) => {
      const existing = prev.find((r) => r.key === key);
      if (!existing) return [...prev, { key, dir: "asc" }];
      if (existing.dir === "asc") return prev.map((r) => r.key === key ? { ...r, dir: "desc" } : r);
      return prev.filter((r) => r.key !== key);
    });
    setPage(1);
  }

  function removeSort(key: SortKey) {
    setSortRules((prev) => prev.filter((r) => r.key !== key));
  }

  function changePageSize(size: number) {
    setPageSize(size);
    setPage(1);
  }

  return {
    draft,
    options,
    updateFilter,
    submit,
    reset,
    hasPendingChanges,
    appliedCount: countActiveFilters(applied),
    rows,
    total,
    page: currentPage,
    totalPages,
    pageSize,
    setPage,
    changePageSize,
    sortRules,
    toggleSort,
    removeSort,
    clearSorts: () => setSortRules([])
  };
}