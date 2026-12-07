import { useEffect, useRef, useState } from "react";
import {
  fetchAllMatchingCampaignResultsForExport,
  fetchCampaignResultById,
  fetchCampaignResults,
  fetchSlabsForCampaign,
  updateCampaignApproval,
} from "../../services/campaignResultsService";
import {
  type ApprovalStageKey,
  type ApprovalStatus,
  type ApprovedByFilter,
  type CampaignNameOption,
  type CampaignResultRecord,
  type CampaignResultsFilterValues,
  CampaignResultsServiceError,
  type CampaignSlabOption,
  type CampaignSortKey,
  type CampaignSortRule,
} from "../../types/campaignResults";
import { getAuthSession, hasPermission } from "../../utils/auth";
import {
  applyStageApprovalUpdate,
  countActiveCampaignFilters,
  DEFAULT_CAMPAIGN_FILTERS,
  hasActiveCampaignFilters,
  validateMobileSearch,
} from "../../utils/campaignResults";
import { downloadCampaignResultsXlsx } from "../../utils/xlsxExport";

export function useCampaignResults() {
  const session = getAuthSession();
  const canView = hasPermission("campaign_results:view", session);
  const canEdit = hasPermission("campaign_results:edit", session);
  const canExport = hasPermission("campaign_results:export", session);

  const [draft, setDraft] = useState<CampaignResultsFilterValues>(DEFAULT_CAMPAIGN_FILTERS);
  const [applied, setApplied] = useState<CampaignResultsFilterValues>(DEFAULT_CAMPAIGN_FILTERS);
  const [submittedValidation, setSubmittedValidation] = useState(false);
  const [slabs, setSlabs] = useState<CampaignSlabOption[]>([]);
  const [slabsLoading, setSlabsLoading] = useState(false);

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
  const [actionError, setActionError] = useState<string | null>(null);

  const [exporting, setExporting] = useState(false);
  const exportingRef = useRef(false);

  const [detailsOpen, setDetailsOpen] = useState(false);
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [detailsRecord, setDetailsRecord] = useState<CampaignResultRecord | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState<string | null>(null);

  const requestIdRef = useRef(0);
  const slabsRequestIdRef = useRef(0);
  const detailsRequestIdRef = useRef(0);

  const rawMobileError = validateMobileSearch(draft.mobileNumber);
  const mobileError = submittedValidation ? rawMobileError : undefined;

  useEffect(() => {
    const reqId = ++slabsRequestIdRef.current;
    const controller = new AbortController();

    if (!canView || !draft.campaignName) {
      setSlabs([]);
      setSlabsLoading(false);
      return () => controller.abort();
    }

    setSlabsLoading(true);
    fetchSlabsForCampaign(draft.campaignName, { signal: controller.signal })
      .then((list) => {
        if (reqId !== slabsRequestIdRef.current) return;
        setSlabs(list);
        setSlabsLoading(false);
      })
      .catch((err) => {
        if (reqId !== slabsRequestIdRef.current) return;
        if (err instanceof DOMException && err.name === "AbortError") return;
        setSlabs([]);
        setSlabsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [canView, draft.campaignName]);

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
        campaignName: applied.campaignName || undefined,
        slabId: applied.slabId || undefined,
        mobileNumber: applied.mobileNumber.trim() || undefined,
        approvedBy: applied.approvedBy || undefined,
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

  function changeCampaignName(campaignName: CampaignNameOption) {
    setDraft((prev) => ({
      ...prev,
      campaignName,
      slabId: "",
    }));
  }

  function changeSlab(slabId: string) {
    setDraft((prev) => ({ ...prev, slabId }));
  }

  function changeMobileNumber(mobileNumber: string) {
    setDraft((prev) => ({ ...prev, mobileNumber }));
  }

  function changeApprovedBy(approvedBy: ApprovedByFilter) {
    setDraft((prev) => ({ ...prev, approvedBy }));
  }

  function search() {
    setSubmittedValidation(true);
    if (validateMobileSearch(draft.mobileNumber)) {
      return;
    }
    setActionError(null);
    setPage(1);
    setApplied({ ...draft });
    setRefreshTick((t) => t + 1);
  }

  function reset() {
    setDraft(DEFAULT_CAMPAIGN_FILTERS);
    setApplied(DEFAULT_CAMPAIGN_FILTERS);
    setSubmittedValidation(false);
    setSlabs([]);
    setActionError(null);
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

    setActionError(null);
    setSavingCells((prev) => ({ ...prev, [cellKey]: true }));

    setRecords((prev) =>
      prev.map((r) => (r.id === id ? applyStageApprovalUpdate(r, stage, status) : r))
    );

    try {
      const saved = await updateCampaignApproval({ id, stage, status });
      setRecords((prev) => prev.map((r) => (r.id === id ? saved : r)));
      if (detailsId === id) {
        setDetailsRecord(saved);
      }
    } catch (err) {
      setRecords((prev) => prev.map((r) => (r.id === id ? previousRecord : r)));
      const message =
        err instanceof CampaignResultsServiceError
          ? err.message
          : "Unable to save approval status. Please try again.";
      setActionError(message);
    } finally {
      setSavingCells((prev) => {
        const next = { ...prev };
        delete next[cellKey];
        return next;
      });
    }
  }

  async function loadDetailsById(id: string) {
    const reqId = ++detailsRequestIdRef.current;
    setDetailsLoading(true);
    setDetailsError(null);

    try {
      const data = await fetchCampaignResultById(id);
      if (reqId !== detailsRequestIdRef.current) return;
      setDetailsRecord(data);
      setDetailsLoading(false);
    } catch (err) {
      if (reqId !== detailsRequestIdRef.current) return;
      const message =
        err instanceof CampaignResultsServiceError
          ? err.message
          : "Unable to load campaign result details. Please try again.";
      setDetailsError(message);
      setDetailsLoading(false);
    }
  }

  function openDetails(record: CampaignResultRecord) {
    setDetailsId(record.id);
    setDetailsRecord(record);
    setDetailsOpen(true);
    void loadDetailsById(record.id);
  }

  function closeDetails() {
    setDetailsOpen(false);
  }

  function retryDetails() {
    if (detailsId) {
      void loadDetailsById(detailsId);
    }
  }

  async function exportResults() {
    if (!canExport || exportingRef.current || total === 0) return;

    exportingRef.current = true;
    setExporting(true);
    setActionError(null);

    try {
      const allRecords = await fetchAllMatchingCampaignResultsForExport({
        campaignName: applied.campaignName || undefined,
        slabId: applied.slabId || undefined,
        mobileNumber: applied.mobileNumber.trim() || undefined,
        approvedBy: applied.approvedBy || undefined,
        sort,
      });

      if (allRecords.length === 0) {
        setActionError("No matching records available to export.");
        return;
      }

      downloadCampaignResultsXlsx(allRecords);
    } catch (err) {
      const message =
        err instanceof CampaignResultsServiceError
          ? err.message
          : "Unable to export campaign results. Please try again.";
      setActionError(message);
    } finally {
      exportingRef.current = false;
      setExporting(false);
    }
  }

  const isUnauthorized =
    !canView || error?.code === "UNAUTHORIZED" || error?.code === "FORBIDDEN";

  return {
    canView,
    canEdit,
    canExport,
    isUnauthorized,
    draft,
    applied,
    slabs,
    slabsLoading,
    mobileError,
    changeCampaignName,
    changeSlab,
    changeMobileNumber,
    changeApprovedBy,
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
    actionError,
    dismissActionError: () => setActionError(null),
    savingCells,
    updateApproval,
    exporting,
    exportResults,
    detailsOpen,
    detailsRecord,
    detailsLoading,
    detailsError,
    openDetails,
    closeDetails,
    retryDetails,
    source,
    hasActiveFilters: hasActiveCampaignFilters(applied),
    activeFilterCount: countActiveCampaignFilters(applied),
  };
}
