export type ApprovalStatus = "Approved" | "Pending" | "Rejected";

export type ApprovalStageKey =
  | "approvedByCasc"
  | "approvedByFinance"
  | "approvedByHoCommercial";

export type CampaignNameOption =
  | ""
  | "Jodi Campaign"
  | "Lakshaya"
  | "Lakshaya 2.0"
  | "Seep Guard";

export type ApprovedByFilter = "" | "CASC" | "Finance" | "HO Commercial";

export interface CampaignSlabOption {
  id: string;
  name: string;
}

export interface CampaignOption {
  id: string;
  name: Exclude<CampaignNameOption, "">;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  slabs: CampaignSlabOption[];
}

export interface SlabDetailItem {
  slabName: string;
  targetRange?: string;
  rewardPoints?: number;
}

export interface CampaignResultRecord {
  id: string;
  campaignId: string;
  campaignName: Exclude<CampaignNameOption, "">;
  campaignStartDate: string;
  campaignEndDate: string;
  painterId: string;
  painterName: string;
  inflCode: string;
  mobile: string | null;
  address: string | null;
  city: string | null;
  pinCode: string | null;
  pointsEarned: number | null;
  slabId: string | null;
  slabName: string | null;
  slabDetails: SlabDetailItem[] | string | null;
  approvedByCasc: ApprovalStatus;
  approvedByFinance: ApprovalStatus;
  approvedByHoCommercial: ApprovalStatus;
  /** Automatically calculated read-only status derived from CASC, Finance, and HO Commercial */
  finalApproved: ApprovalStatus;
}

export interface UpdateCampaignApprovalPayload {
  id: string;
  stage: ApprovalStageKey;
  status: ApprovalStatus;
}

export interface CampaignResultsFilterValues {
  campaignName: CampaignNameOption;
  slabId: string; // "" when Not Selected
  approvedBy: ApprovedByFilter;
}

export type CampaignSortKey =
  | "campaignName"
  | "painterName"
  | "mobile"
  | "address"
  | "city"
  | "pinCode"
  | "slabName"
  | "approvedByCasc"
  | "approvedByFinance"
  | "approvedByHoCommercial"
  | "finalApproved";

export interface CampaignSortRule {
  key: CampaignSortKey;
  dir: "asc" | "desc";
}

export interface CampaignResultsQuery {
  campaignName?: Exclude<CampaignNameOption, "">;
  slabId?: string;
  approvedBy?: Exclude<ApprovedByFilter, "">;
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
  | "NOT_FOUND"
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
