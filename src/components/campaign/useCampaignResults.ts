import { useEffect, useRef, useState } from "react";
import {
  fetchCampaignResults,
  updateCampaignApproval,
} from "../../services/campaignResultsService";
import {
  type ApprovalStageKey,
  type ApprovalStatus,
  type CampaignResultRecord,
  type CampaignResultsFilterValues,
  CampaignResultsServiceError,
  type CampaignSortKey,
  type CampaignSortRule,
} from "../../types/campaignResults";
import { getAuthSession, hasPermission } from "../../utils/auth";
import {
  applyStageApprovalUpdate,
  countActiveCampaignFilters,
  DEFAULT_CAMPAIGN_FILTERS,
  hasActiveCampaignFilters,
  validateDateRange,
} from "../../utils/campaignResults";

export function useCampaignResults() {
  const session = getAuthSession();
  const canView = hasPermission("campaign_results:view", session);
  const canEdit = hasPermission("campaign_results:edit", session);

  const [draft, setDraft] = useState<CampaignResultsFilterValues>(DEFAULT_CAMPAIGN_FILTERS);
  const [applied, setApplied] = useState<CampaignResultsFilterValues>(DEFAULT_CAMPAIGN_FILTERS);
  const [manualErrors, setManualErrors] = useState<{ fromDate?: string; toDate?: string }>({});
  const [submittedValidation, setSubmittedValidation] = useState(false);

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sort, setSort] = useState<CampaignSortRule | null>(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const [records, setRecords] = useState<CampaignResultRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [source, setSource] = useState<"api" | "mock">("mock");
  const [loading, setLoading] = useState<boolean>(canView);
  const [error, setError] = useState<CampaignResultsServiceError | null>(null);
  const [savingCells, setSavingCells] = useState<Record<string, boolean>>({});
  const [saveError, setSaveError] = useState<string | null>(null);

  const requestIdRef = useRef(0);

  const rangeErrors = validateDateRange(draft.fromDate, draft.toDate);
  const fromDateError =
    manualErrors.fromDate ?? (submittedValidation ? rangeErrors.fromError : undefined);
  const toDateError = manualErrors.toDate ?? rangeErrors.toError;

  useEffect(() => {
    const requestId = ++requestIdRef.current;
    const controller = new AbortController();

    if (!canView) {
      setLoading(false);
      return () => controller.abort();
    }

    setLoading(true);
    setError(null);

    fetchCampaignResults(
      {
        fromDate: applied.fromDate || undefined,
        toDate: applied.toDate || undefined,
        approvedBy: applied.approvedBy,
        page,
        pageSize,
        sort,
      },
      { signal: controller.signal }
    )
      .then((response) => {
        if (requestId !== requestIdRef.current) return;
        setRecords(response.records);
        setTotal(response.total);
        setTotalPages(response.totalPages);
        setSource(response.source);
        if (response.page !== page) {
          setPage(response.page);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (requestId !== requestIdRef.current) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        const serviceError =
          err instanceof CampaignResultsServiceError
            ? err
            : new CampaignResultsServiceError(
                "Unable to load campaign results. Please try again.",
                "NETWORK_ERROR"
              );
        setError(serviceError);
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [applied, canView, page, pageSize, sort, refreshTick]);

  function updateFilter<K extends keyof CampaignResultsFilterValues>(
    key: K,
    value: CampaignResultsFilterValues[K]
  ) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  function setFieldManualError(field: "fromDate" | "toDate", message: string | undefined) {
    setManualErrors((prev) => {
      if (prev[field] === message) return prev;
      return { ...prev, [field]: message };
    });
  }

  function search() {
    setSubmittedValidation(true);
    const currentRangeErrors = validateDateRange(draft.fromDate, draft.toDate);
    if (
      manualErrors.fromDate ||
      manualErrors.toDate ||
      currentRangeErrors.fromError ||
      currentRangeErrors.toError
    ) {
      return;
    }

    setPage(1);
    setApplied({ ...draft });
    setRefreshTick((t) => t + 1);
  }

  function reset() {
    setDraft(DEFAULT_CAMPAIGN_FILTERS);
    setApplied(DEFAULT_CAMPAIGN_FILTERS);
    setManualErrors({});
    setSubmittedValidation(false);
    setSaveError(null);
    setPage(1);
    setRefreshTick((t) => t + 1);
  }

  function retry() {
    setRefreshTick((t) => t + 1);
  }

  function changePageSize(size: number) {
    setPageSize(size);
    setPage(1);
  }

  function toggleSort(key: CampaignSortKey) {
    setSort((prev) => {
      if (!prev || prev.key !== key) return { key, dir: "asc" };
      if (prev.dir === "asc") return { key, dir: "desc" };
      return null;
    });
    setPage(1);
  }

  async function updateApproval(id: string, stage: ApprovalStageKey, status: ApprovalStatus) {
    if (!canEdit) return;

    const cellKey = `${id}:${stage}`;
    const previousRecord = records.find((r) => r.id === id);
    if (!previousRecord) return;

    setSaveError(null);
    setSavingCells((prev) => ({ ...prev, [cellKey]: true }));

    // Optimistic update so the dropdown reflects the new status immediately
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? applyStageApprovalUpdate(r, stage, status) : r))
    );

    try {
      const saved = await updateCampaignApproval({ id, stage, status });
      setRecords((prev) => prev.map((r) => (r.id === id ? saved : r)));
    } catch (err) {
      // Roll back optimistic state on failure
      setRecords((prev) => prev.map((r) => (r.id === id ? previousRecord : r)));
      const message =
        err instanceof CampaignResultsServiceError
          ? err.message
          : "Unable to save approval status. Please try again.";
      setSaveError(message);
    } finally {
      setSavingCells((prev) => {
        const next = { ...prev };
        delete next[cellKey];
        return next;
      });
    }
  }

  const isUnauthorized =
    !canView || error?.code === "UNAUTHORIZED" || error?.code === "FORBIDDEN";

  return {
    canView,
    canEdit,
    isUnauthorized,
    draft,
    applied,
    fromDateError,
    toDateError,
    updateFilter,
    setFieldManualError,
    search,
    reset,
    retry,
    records,
    total,
    page,
    totalPages,
    pageSize,
    setPage,
    changePageSize,
    sort,
    toggleSort,
    loading,
    error,
    saveError,
    dismissSaveError: () => setSaveError(null),
    savingCells,
    updateApproval,
    source,
    hasActiveFilters: hasActiveCampaignFilters(applied),
    activeFilterCount: countActiveCampaignFilters(applied),
  };
}
