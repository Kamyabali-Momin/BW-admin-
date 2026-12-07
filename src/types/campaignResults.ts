export type ApprovalStatus = "Approved" | "Not Approved";

export type ApprovalStageKey =
  | "approvedByCase"
  | "approvedByFinance"
  | "approvedByHoCommercial"
  | "finalApproved";

export type ApprovedByFilter =
  | "All"
  | "CASE"
  | "Finance"
  | "HO Commercial"
  | "Final Approved";

export interface CampaignResultRecord {
  id: string;
  painterName: string;
  mobile: string | null;
  address: string | null;
  city: string | null;
  pinCode: string | null;
  approvedByCase: ApprovalStatus;
  approvedByFinance: ApprovalStatus;
  approvedByHoCommercial: ApprovalStatus;
  finalApproved: ApprovalStatus;
  /** ISO date string (YYYY-MM-DD) used for campaign/approval date range filtering */
  campaignDate: string;
}

export interface UpdateCampaignApprovalPayload {
  id: string;
  stage: ApprovalStageKey;
  status: ApprovalStatus;
}

export interface CampaignResultsFilterValues {
  fromDate: string; // YYYY-MM-DD or ""
  toDate: string; // YYYY-MM-DD or ""
  approvedBy: ApprovedByFilter;
}

export type CampaignSortKey =
  | "painterName"
  | "mobile"
  | "address"
  | "city"
  | "pinCode"
  | "approvedByCase"
  | "approvedByFinance"
  | "approvedByHoCommercial"
  | "finalApproved";

export interface CampaignSortRule {
  key: CampaignSortKey;
  dir: "asc" | "desc";
}

export interface CampaignResultsQuery {
  fromDate?: string;
  toDate?: string;
  approvedBy: ApprovedByFilter;
  page: number;
  pageSize: number;
  sort?: CampaignSortRule | null;
}

export interface CampaignResultsResponse {
  records: CampaignResultRecord[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  /** Distinguishes live backend data from the isolated development mock layer */
  source: "api" | "mock";
}

export type CampaignResultsErrorCode =
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "INVALID_RESPONSE"
  | "SERVER_ERROR";

export class CampaignResultsServiceError extends Error {
  readonly code: CampaignResultsErrorCode;
  readonly status?: number;

  constructor(message: string, code: CampaignResultsErrorCode, status?: number) {
    super(message);
    this.name = "CampaignResultsServiceError";
    this.code = code;
    this.status = status;
  }
}
