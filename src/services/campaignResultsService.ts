import { CAMPAIGN_RESULTS_MOCK_DATA } from "../data/campaignResultsMock";
import {
  type CampaignResultRecord,
  type CampaignResultsQuery,
  type CampaignResultsResponse,
  CampaignResultsServiceError,
  type UpdateCampaignApprovalPayload,
} from "../types/campaignResults";
import { getAuthSession, hasPermission } from "../utils/auth";
import {
  applyStageApprovalUpdate,
  normalizeApprovalStatus,
  normalizeCampaignRecord,
} from "../utils/campaignResults";

const REQUEST_TIMEOUT_MS = 10_000;
const MOCK_LATENCY_MS = 180;

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() || "";
const CAMPAIGN_RESULTS_ENDPOINT =
  (import.meta.env.VITE_CAMPAIGN_RESULTS_ENDPOINT as string | undefined)?.trim() ||
  "/api/campaign-results";

export const isCampaignResultsMockMode = !API_BASE_URL;

interface FetchOptions {
  signal?: AbortSignal;
}

/** Isolated in-memory development store so approval dropdown changes persist across queries. */
let mockRecordsStore: CampaignResultRecord[] =
  CAMPAIGN_RESULTS_MOCK_DATA.map(normalizeCampaignRecord);

export function resetCampaignResultsMockStore() {
  mockRecordsStore = CAMPAIGN_RESULTS_MOCK_DATA.map(normalizeCampaignRecord);
}

function mapApiRecord(raw: unknown): CampaignResultRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const id = typeof r.id === "string" || typeof r.id === "number" ? String(r.id) : "";
  const painterName = typeof r.painterName === "string" ? r.painterName.trim() : "";
  if (!id || !painterName) return null;

  return normalizeCampaignRecord({
    id,
    painterName,
    mobile: typeof r.mobile === "string" ? r.mobile : null,
    address: typeof r.address === "string" ? r.address : null,
    city: typeof r.city === "string" ? r.city : null,
    pinCode: r.pinCode !== undefined && r.pinCode !== null ? String(r.pinCode) : null,
    approvedByCase: normalizeApprovalStatus(r.approvedByCase),
    approvedByFinance: normalizeApprovalStatus(r.approvedByFinance),
    approvedByHoCommercial: normalizeApprovalStatus(r.approvedByHoCommercial),
    finalApproved: normalizeApprovalStatus(r.finalApproved),
    campaignDate: typeof r.campaignDate === "string" ? r.campaignDate : "",
  });
}

function matchesApprovedBy(
  record: CampaignResultRecord,
  approvedBy: CampaignResultsQuery["approvedBy"]
): boolean {
  switch (approvedBy) {
    case "All":
      return true;
    case "CASE":
      return record.approvedByCase === "Approved";
    case "Finance":
      return record.approvedByFinance === "Approved";
    case "HO Commercial":
      return record.approvedByHoCommercial === "Approved";
    case "Final Approved":
      return record.finalApproved === "Approved";
  }
}

function matchesDateRange(
  record: CampaignResultRecord,
  fromDate?: string,
  toDate?: string
): boolean {
  if (fromDate && record.campaignDate < fromDate) return false;
  if (toDate && record.campaignDate > toDate) return false;
  return true;
}

function sortRecords(
  records: CampaignResultRecord[],
  sort: CampaignResultsQuery["sort"]
): CampaignResultRecord[] {
  if (!sort) return records;
  const { key, dir } = sort;
  return [...records].sort((a, b) => {
    const av = a[key] ?? "";
    const bv = b[key] ?? "";
    const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
    return dir === "asc" ? cmp : -cmp;
  });
}

function waitWithSignal(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const timer = window.setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

/**
 * Fetches Campaign Results from the configured backend API, or falls back to the
 * isolated development mock layer when VITE_API_BASE_URL is not configured.
 */
export async function fetchCampaignResults(
  query: CampaignResultsQuery,
  options: FetchOptions = {}
): Promise<CampaignResultsResponse> {
  const session = getAuthSession();
  if (!hasPermission("campaign_results:view", session)) {
    throw new CampaignResultsServiceError(
      "You do not have permission to view campaign results.",
      "FORBIDDEN",
      403
    );
  }

  if (isCampaignResultsMockMode) {
    await waitWithSignal(MOCK_LATENCY_MS, options.signal);

    const filtered = mockRecordsStore.filter(
      (record) =>
        matchesDateRange(record, query.fromDate, query.toDate) &&
        matchesApprovedBy(record, query.approvedBy)
    );
    const sorted = sortRecords(filtered, query.sort);

    const total = sorted.length;
    const pageSize = Math.max(1, query.pageSize);
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(Math.max(1, query.page), totalPages);
    const start = (page - 1) * pageSize;

    return {
      records: sorted.slice(start, start + pageSize),
      total,
      page,
      pageSize,
      totalPages,
      source: "mock",
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const onParentAbort = () => controller.abort();
  options.signal?.addEventListener("abort", onParentAbort, { once: true });

  try {
    const url = new URL(CAMPAIGN_RESULTS_ENDPOINT, API_BASE_URL);
    if (query.fromDate) url.searchParams.set("fromDate", query.fromDate);
    if (query.toDate) url.searchParams.set("toDate", query.toDate);
    url.searchParams.set("approvedBy", query.approvedBy);
    url.searchParams.set("page", String(query.page));
    url.searchParams.set("pageSize", String(query.pageSize));
    if (query.sort) {
      url.searchParams.set("sortBy", query.sort.key);
      url.searchParams.set("sortDir", query.sort.dir);
    }

    const headers: HeadersInit = {
      Accept: "application/json",
    };
    if (session.token) {
      headers.Authorization = `Bearer ${session.token}`;
    }

    const res = await fetch(url.toString(), {
      method: "GET",
      headers,
      signal: controller.signal,
    });

    if (res.status === 401) {
      throw new CampaignResultsServiceError("Authentication required.", "UNAUTHORIZED", 401);
    }
    if (res.status === 403) {
      throw new CampaignResultsServiceError(
        "You do not have permission to view campaign results.",
        "FORBIDDEN",
        403
      );
    }
    if (!res.ok) {
      throw new CampaignResultsServiceError(
        "Unable to load campaign results. Please try again.",
        "SERVER_ERROR",
        res.status
      );
    }

    const payload = (await res.json()) as Record<string, unknown>;
    if (!payload || !Array.isArray(payload.records)) {
      throw new CampaignResultsServiceError(
        "Unable to load campaign results. Please try again.",
        "INVALID_RESPONSE"
      );
    }

    const records = payload.records
      .map(mapApiRecord)
      .filter((r): r is CampaignResultRecord => r !== null);
    const total = typeof payload.total === "number" ? payload.total : records.length;
    const pageSize = Math.max(1, typeof payload.pageSize === "number" ? payload.pageSize : query.pageSize);
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const page = Math.min(Math.max(1, typeof payload.page === "number" ? payload.page : query.page), totalPages);

    return {
      records,
      total,
      page,
      pageSize,
      totalPages,
      source: "api",
    };
  } catch (err) {
    if (err instanceof CampaignResultsServiceError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === "AbortError") {
      if (options.signal?.aborted) {
        throw err;
      }
      throw new CampaignResultsServiceError(
        "Request timed out. Please try again.",
        "TIMEOUT"
      );
    }
    throw new CampaignResultsServiceError(
      "Unable to load campaign results. Please try again.",
      "NETWORK_ERROR"
    );
  } finally {
    window.clearTimeout(timeoutId);
    options.signal?.removeEventListener("abort", onParentAbort);
  }
}

/**
 * Persists an approval stage status change ("Approved" | "Not Approved") immediately.
 */
export async function updateCampaignApproval(
  payload: UpdateCampaignApprovalPayload
): Promise<CampaignResultRecord> {
  const session = getAuthSession();
  if (!hasPermission("campaign_results:edit", session)) {
    throw new CampaignResultsServiceError(
      "You do not have permission to update campaign approvals.",
      "FORBIDDEN",
      403
    );
  }

  if (isCampaignResultsMockMode) {
    await waitWithSignal(100);
    const idx = mockRecordsStore.findIndex((r) => r.id === payload.id);
    if (idx === -1) {
      throw new CampaignResultsServiceError(
        "Unable to update campaign approval. Record not found.",
        "SERVER_ERROR",
        404
      );
    }
    const updated = applyStageApprovalUpdate(mockRecordsStore[idx], payload.stage, payload.status);
    mockRecordsStore[idx] = updated;
    return updated;
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const url = new URL(`${CAMPAIGN_RESULTS_ENDPOINT}/${encodeURIComponent(payload.id)}`, API_BASE_URL);
    const headers: HeadersInit = {
      Accept: "application/json",
      "Content-Type": "application/json",
    };
    if (session.token) {
      headers.Authorization = `Bearer ${session.token}`;
    }

    const res = await fetch(url.toString(), {
      method: "PATCH",
      headers,
      body: JSON.stringify({ stage: payload.stage, status: payload.status }),
      signal: controller.signal,
    });

    if (res.status === 401) {
      throw new CampaignResultsServiceError("Authentication required.", "UNAUTHORIZED", 401);
    }
    if (res.status === 403) {
      throw new CampaignResultsServiceError(
        "You do not have permission to update campaign approvals.",
        "FORBIDDEN",
        403
      );
    }
    if (!res.ok) {
      throw new CampaignResultsServiceError(
        "Unable to save approval status. Please try again.",
        "SERVER_ERROR",
        res.status
      );
    }

    const json = (await res.json()) as unknown;
    const mapped = mapApiRecord(json);
    if (!mapped) {
      throw new CampaignResultsServiceError(
        "Unable to save approval status. Please try again.",
        "INVALID_RESPONSE"
      );
    }
    return mapped;
  } catch (err) {
    if (err instanceof CampaignResultsServiceError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new CampaignResultsServiceError("Request timed out. Please try again.", "TIMEOUT");
    }
    throw new CampaignResultsServiceError(
      "Unable to save approval status. Please try again.",
      "NETWORK_ERROR"
    );
  } finally {
    window.clearTimeout(timeoutId);
  }
}
