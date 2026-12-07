import { format, isValid, parseISO } from "date-fns";
import type {
  ApprovalStageKey,
  ApprovalStatus,
  ApprovedByFilter,
  CampaignNameOption,
  CampaignResultRecord,
  CampaignResultsFilterValues,
} from "../types/campaignResults";

export const CAMPAIGN_NAME_OPTIONS: { value: CampaignNameOption; label: string }[] = [
  { value: "", label: "Not Selected" },
  { value: "Jodi Campaign", label: "Jodi Campaign" },
  { value: "Lakshaya", label: "Lakshaya" },
  { value: "Lakshaya 2.0", label: "Lakshaya 2.0" },
  { value: "Seep Guard", label: "Seep Guard" },
];

export const APPROVED_BY_OPTIONS: { value: ApprovedByFilter; label: string }[] = [
  { value: "", label: "Not Selected" },
  { value: "CASC", label: "CASC" },
  { value: "Finance", label: "Finance" },
  { value: "HO Commercial", label: "HO Commercial" },
];

export const APPROVAL_STATUS_OPTIONS: { value: ApprovalStatus; label: string }[] = [
  { value: "Approved", label: "Approved" },
  { value: "Pending", label: "Pending" },
  { value: "Rejected", label: "Rejected" },
];

export const DEFAULT_CAMPAIGN_FILTERS: CampaignResultsFilterValues = {
  campaignName: "",
  slabId: "",
  approvedBy: "",
};

/**
 * Formats an ISO date string (YYYY-MM-DD) using the application display format (dd MMM yyyy).
 */
export function formatCampaignDate(isoDate: string | null | undefined): string {
  if (!isoDate) return "-";
  const parsed = parseISO(isoDate);
  return isValid(parsed) ? format(parsed, "dd MMM yyyy") : "-";
}

/**
 * Formats mobile numbers cleanly, preserving leading digits and country codes.
 */
export function formatMobileNumber(mobile: string | null | undefined): string {
  if (!mobile || !mobile.trim()) return "-";
  return mobile.trim();
}

/**
 * Formats postal/PIN codes as text, preserving leading zeros.
 */
export function formatPostalCode(pinCode: string | number | null | undefined): string {
  if (pinCode === null || pinCode === undefined) return "-";
  const text = String(pinCode).trim();
  return text.length > 0 ? text : "-";
}

/**
 * Formats slab name/value for display; returns "-" when unavailable.
 */
export function formatSlabValue(slabName: string | null | undefined): string {
  if (!slabName) return "-";
  const trimmed = slabName.trim();
  if (!trimmed || trimmed.toLowerCase() === "n/a" || trimmed.toLowerCase() === "null") {
    return "-";
  }
  return trimmed;
}

/**
 * Normalizes raw approval values into "Approved" | "Pending" | "Rejected".
 * Defaults missing/incomplete values to "Pending".
 */
export function normalizeApprovalStatus(value: unknown): ApprovalStatus {
  if (typeof value !== "string") return "Pending";
  const normalized = value.trim().toLowerCase();
  if (normalized === "approved") return "Approved";
  if (normalized === "rejected") return "Rejected";
  return "Pending";
}

/**
 * Automatically calculates Final Approved status from CASC, Finance, and HO Commercial:
 * - Rejected: if any stage is Rejected
 * - Approved: if all three stages are Approved
 * - Pending: otherwise (one or more Pending/missing and none Rejected)
 */
export function resolveFinalApprovalStatus(record: {
  approvedByCasc: ApprovalStatus;
  approvedByFinance: ApprovalStatus;
  approvedByHoCommercial: ApprovalStatus;
}): ApprovalStatus {
  const stages = [
    record.approvedByCasc,
    record.approvedByFinance,
    record.approvedByHoCommercial,
  ];

  if (stages.some((s) => s === "Rejected")) {
    return "Rejected";
  }

  if (stages.every((s) => s === "Approved")) {
    return "Approved";
  }

  return "Pending";
}

/**
 * Applies an approval dropdown change for CASC, Finance, or HO Commercial and
 * automatically recalculates Final Approved.
 */
export function applyStageApprovalUpdate(
  record: CampaignResultRecord,
  stage: ApprovalStageKey,
  status: ApprovalStatus
): CampaignResultRecord {
  const updated: CampaignResultRecord = {
    ...record,
    [stage]: status,
  };

  return {
    ...updated,
    finalApproved: resolveFinalApprovalStatus(updated),
  };
}

export function normalizeCampaignRecord(raw: CampaignResultRecord): CampaignResultRecord {
  const approvedByCasc = normalizeApprovalStatus(raw.approvedByCasc);
  const approvedByFinance = normalizeApprovalStatus(raw.approvedByFinance);
  const approvedByHoCommercial = normalizeApprovalStatus(raw.approvedByHoCommercial);

  return {
    ...raw,
    slabName: formatSlabValue(raw.slabName) === "-" ? null : raw.slabName?.trim() ?? null,
    approvedByCasc,
    approvedByFinance,
    approvedByHoCommercial,
    finalApproved: resolveFinalApprovalStatus({
      approvedByCasc,
      approvedByFinance,
      approvedByHoCommercial,
    }),
  };
}

export function hasActiveCampaignFilters(filters: CampaignResultsFilterValues): boolean {
  return Boolean(filters.campaignName || filters.slabId || filters.approvedBy);
}

export function countActiveCampaignFilters(filters: CampaignResultsFilterValues): number {
  let count = 0;
  if (filters.campaignName) count += 1;
  if (filters.slabId) count += 1;
  if (filters.approvedBy) count += 1;
  return count;
}
