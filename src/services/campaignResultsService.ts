import {
  CAMPAIGN_OPTIONS_MOCK,
  CAMPAIGN_RESULTS_MOCK_DATA,
} from "../data/campaignResultsMock";
import {
  type CampaignNameOption,
  type CampaignOption,
  type CampaignResultRecord,
  type CampaignResultsQuery,
  type CampaignResultsResponse,
  CampaignResultsServiceError,
  type CampaignSlabOption,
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
const CAMPAIGNS_ENDPOINT =
  (import.meta.env.VITE_CAMPAIGNS_ENDPOINT as string | undefined)?.trim() ||
  "/api/campaigns";

export const isCampaignResultsMockMode = !API_BASE_URL;

interface FetchOptions {
  signal?: AbortSignal;
}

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
  const campaignName =
    typeof r.campaignName === "string" ? (r.campaignName.trim() as CampaignResultRecord["campaignName"]) : null;
  if (!id || !painterName || !campaignName) return null;

  return normalizeCampaignRecord({
    id,
    campaignId: typeof r.campaignId === "string" ? r.campaignId : "",
    campaignName,
    campaignStartDate: typeof r.campaignStartDate === "string" ? r.campaignStartDate : "",
    campaignEndDate: typeof r.campaignEndDate === "string" ? r.campaignEndDate : "",
    painterId: typeof r.painterId === "string" ? r.painterId : "",
    painterName,
    inflCode: typeof r.inflCode === "string" ? r.inflCode : "-",
    mobile: typeof r.mobile === "string" ? r.mobile : null,
    address: typeof r.address === "string" ? r.address : null,
    city: typeof r.city === "string" ? r.city : null,
    pinCode: r.pinCode !== undefined && r.pinCode !== null ? String(r.pinCode) : null,
    pointsEarned: typeof r.pointsEarned === "number" ? r.pointsEarned : null,
    slabId: typeof r.slabId === "string" ? r.slabId : null,
    slabName: typeof r.slabName === "string" ? r.slabName : null,
    slabDetails: Array.isArray(r.slabDetails) || typeof r.slabDetails === "string" ? r.slabDetails : null,
    // Support both approvedByCasc and legacy approvedByCase API keys without breaking contracts
    approvedByCasc: normalizeApprovalStatus(r.approvedByCasc ?? r.approvedByCase),
    approvedByFinance: normalizeApprovalStatus(r.approvedByFinance),
    approvedByHoCommercial: normalizeApprovalStatus(r.approvedByHoCommercial),
    finalApproved: normalizeApprovalStatus(r.finalApproved),
  });
}

function matchesFilters(record: CampaignResultRecord, query: Omit<CampaignResultsQuery, "page" | "pageSize">): boolean {
  if (query.campaignName && record.campaignName !== query.campaignName) {
    return false;
  }
  if (query.slabId && record.slabId !== query.slabId) {
    return false;
  }
  if (query.approvedBy) {
    if (query.approvedBy === "CASC" && record.approvedByCasc !== "Approved") return false;
    if (query.approvedBy === "Finance" && record.approvedByFinance !== "Approved") return false;
    if (query.approvedBy === "HO Commercial" && record.approvedByHoCommercial !== "Approved") {
      return false;
    }
  }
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

async function fetchJsonWithAuth(
  url: string,
  init: RequestInit = {},
  parentSignal?: AbortSignal
): Promise<unknown> {
  const session = getAuthSession();
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const onParentAbort = () => controller.abort();
  parentSignal?.addEventListener("abort", onParentAbort, { once: true });

  try {
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");
    if (session.token) {
      headers.set("Authorization", `Bearer ${session.token}`);
    }

    const res = await fetch(url, {
      ...init,
      headers,
      signal: controller.signal,
    });

    if (res.status === 401) {
      throw new CampaignResultsServiceError("Authentication required.", "UNAUTHORIZED", 401);
    }
    if (res.status === 403) {
      throw new CampaignResultsServiceError(
        "You do not have permission to access campaign results.",
        "FORBIDDEN",
        403
      );
    }
    if (res.status === 404) {
      throw new CampaignResultsServiceError("Campaign result not found.", "NOT_FOUND", 404);
    }
    if (!res.ok) {
      throw new CampaignResultsServiceError(
        "Unable to load campaign results. Please try again.",
        "SERVER_ERROR",
        res.status
      );
    }

    return await res.json();
  } catch (err) {
    if (err instanceof CampaignResultsServiceError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      if (parentSignal?.aborted) throw err;
      throw new CampaignResultsServiceError("Request timed out. Please try again.", "TIMEOUT");
    }
    throw new CampaignResultsServiceError(
      "Unable to load campaign results. Please try again.",
      "NETWORK_ERROR"
    );
  } finally {
    window.clearTimeout(timeoutId);
    parentSignal?.removeEventListener("abort", onParentAbort);
  }
}

export async function fetchCampaignOptions(
  options: FetchOptions = {}
): Promise<CampaignOption[]> {
  const session = getAuthSession();
  if (!hasPermission("campaign_results:view", session)) {
    throw new CampaignResultsServiceError(
      "You do not have permission to view campaign results.",
      "FORBIDDEN",
      403
    );
  }

  if (isCampaignResultsMockMode) {
    await waitWithSignal(60, options.signal);
    return CAMPAIGN_OPTIONS_MOCK;
  }

  const url = new URL(CAMPAIGNS_ENDPOINT, API_BASE_URL).toString();
  const payload = (await fetchJsonWithAuth(url, { method: "GET" }, options.signal)) as {
    campaigns?: CampaignOption[];
  };
  return Array.isArray(payload?.campaigns) ? payload.campaigns : CAMPAIGN_OPTIONS_MOCK;
}

export async function fetchSlabsForCampaign(
  campaignName: CampaignNameOption,
  options: FetchOptions = {}
): Promise<CampaignSlabOption[]> {
  if (!campaignName) return [];
  const campaigns = await fetchCampaignOptions(options);
  return campaigns.find((c) => c.name === campaignName)?.slabs ?? [];
}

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

    const filtered = mockRecordsStore.filter((record) => matchesFilters(record, query));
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

  const url = new URL(CAMPAIGN_RESULTS_ENDPOINT, API_BASE_URL);
  if (query.campaignName) url.searchParams.set("campaignName", query.campaignName);
  if (query.slabId) url.searchParams.set("slabId", query.slabId);
  if (query.approvedBy) url.searchParams.set("approvedBy", query.approvedBy);
  url.searchParams.set("page", String(query.page));
  url.searchParams.set("pageSize", String(query.pageSize));
  if (query.sort) {
    url.searchParams.set("sortBy", query.sort.key);
    url.searchParams.set("sortDir", query.sort.dir);
  }

  const payload = (await fetchJsonWithAuth(url.toString(), { method: "GET" }, options.signal)) as Record<
    string,
    unknown
  >;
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
  const pageSize = Math.max(
    1,
    typeof payload.pageSize === "number" ? payload.pageSize : query.pageSize
  );
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(
    Math.max(1, typeof payload.page === "number" ? payload.page : query.page),
    totalPages
  );

  return {
    records,
    total,
    page,
    pageSize,
    totalPages,
    source: "api",
  };
}

export async function fetchAllMatchingCampaignResultsForExport(
  query: Omit<CampaignResultsQuery, "page" | "pageSize">,
  options: FetchOptions = {}
): Promise<CampaignResultRecord[]> {
  const session = getAuthSession();
  if (!hasPermission("campaign_results:export", session)) {
    throw new CampaignResultsServiceError(
      "You do not have permission to export campaign results.",
      "FORBIDDEN",
      403
    );
  }

  if (isCampaignResultsMockMode) {
    await waitWithSignal(180, options.signal);
    const filtered = mockRecordsStore.filter((record) => matchesFilters(record, query));
    return sortRecords(filtered, query.sort);
  }

  const response = await fetchCampaignResults(
    {
      ...query,
      page: 1,
      pageSize: 10_000,
    },
    options
  );
  return response.records;
}

export async function fetchCampaignResultById(
  id: string,
  options: FetchOptions = {}
): Promise<CampaignResultRecord> {
  const session = getAuthSession();
  if (!hasPermission("campaign_results:view", session)) {
    throw new CampaignResultsServiceError(
      "You do not have permission to view campaign result details.",
      "FORBIDDEN",
      403
    );
  }

  if (isCampaignResultsMockMode) {
    await waitWithSignal(120, options.signal);
    const found = mockRecordsStore.find((r) => r.id === id);
    if (!found) {
      throw new CampaignResultsServiceError("Campaign result not found.", "NOT_FOUND", 404);
    }
    return found;
  }

  const url = new URL(`${CAMPAIGN_RESULTS_ENDPOINT}/${encodeURIComponent(id)}`, API_BASE_URL).toString();
  const json = await fetchJsonWithAuth(url, { method: "GET" }, options.signal);
  const mapped = mapApiRecord(json);
  if (!mapped) {
    throw new CampaignResultsServiceError(
      "Unable to load campaign result details. Please try again.",
      "INVALID_RESPONSE"
    );
  }
  return mapped;
}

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
        "NOT_FOUND",
        404
      );
    }
    const updated = applyStageApprovalUpdate(mockRecordsStore[idx], payload.stage, payload.status);
    mockRecordsStore[idx] = updated;
    return updated;
  }

  const url = new URL(
    `${CAMPAIGN_RESULTS_ENDPOINT}/${encodeURIComponent(payload.id)}`,
    API_BASE_URL
  ).toString();
  const json = await fetchJsonWithAuth(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stage: payload.stage, status: payload.status }),
  });

  const mapped = mapApiRecord(json);
  if (!mapped) {
    throw new CampaignResultsServiceError(
      "Unable to save approval status. Please try again.",
      "INVALID_RESPONSE"
    );
  }
  return mapped;
}
