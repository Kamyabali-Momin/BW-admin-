import { format, isValid, parseISO } from "date-fns";
import type {
  AddressInfo,
  ApprovalStageKey,
  ApprovalStatus,
  ApprovedByFilter,
  CampaignNameOption,
  CampaignResultRecord,
  CampaignResultsFilterValues,
  PopupFieldsStatus,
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
  { value: "Finance", label: "Finance" },
  { value: "CASC", label: "CASC" },
];

export const APPROVAL_STATUS_OPTIONS: { value: ApprovalStatus; label: string }[] = [
  { value: "Approved", label: "Approved" },
  { value: "Rejected", label: "Rejected" },
];

export const DEFAULT_CAMPAIGN_FILTERS: CampaignResultsFilterValues = {
  campaignName: "",
  slabId: "",
  mobileNumber: "",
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
 * Validates the Mobile Number search filter.
 * Supports partial or exact numeric searches (with optional leading + and spaces/hyphens).
 */
export function validateMobileSearch(input: string): string | undefined {
  const trimmed = input.trim();
  if (!trimmed) return undefined;

  if (!/^\+?[\d\s-]+$/.test(trimmed)) {
    return "Enter a valid mobile number (digits only).";
  }

  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 0) {
    return "Enter at least one digit to search.";
  }
  if (digits.length > 15) {
    return "Mobile number cannot exceed 15 digits.";
  }

  return undefined;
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
 * Formats text values (Slab, Gift Choose, Address fields); returns "-" when unavailable.
 */
export function formatDisplayText(value: string | null | undefined): string {
  if (!value) return "-";
  const trimmed = value.trim();
  if (!trimmed || trimmed.toLowerCase() === "n/a" || trimmed.toLowerCase() === "null") {
    return "-";
  }
  return trimmed;
}

export function formatSlabValue(slabName: string | null | undefined): string {
  return formatDisplayText(slabName);
}

export function formatGiftValue(giftChoose: string | null | undefined): string {
  return formatDisplayText(giftChoose);
}

export function hasAddressValues(addr: AddressInfo | null | undefined): boolean {
  if (!addr) return false;
  return Boolean(
    addr.address?.trim() || addr.city?.trim() || addr.state?.trim() || addr.pinCode?.trim()
  );
}

export function resolvePopupFieldsStatus(popupAddress: AddressInfo | null | undefined): PopupFieldsStatus {
  return hasAddressValues(popupAddress) ? "Yes" : "No";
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
 * Automatically calculates Final Approved status from Finance and CASC approvals only:
 * - Rejected: if either Finance or CASC is Rejected
 * - Approved: if both Finance and CASC are Approved
 * - Pending: otherwise (one or both Pending/incomplete and neither Rejected)
 */
export function resolveFinalApprovalStatus(record: {
  approvedByFinance: ApprovalStatus;
  approvedByCasc: ApprovalStatus;
}): ApprovalStatus {
  if (record.approvedByFinance === "Rejected" || record.approvedByCasc === "Rejected") {
    return "Rejected";
  }

  if (record.approvedByFinance === "Approved" && record.approvedByCasc === "Approved") {
    return "Approved";
  }

  return "Pending";
}

/**
 * Applies an approval dropdown change for Finance or CASC and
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
  const approvedByFinance = normalizeApprovalStatus(raw.approvedByFinance);
  const approvedByCasc = normalizeApprovalStatus(raw.approvedByCasc);
  const popupFields = resolvePopupFieldsStatus(raw.popupAddress);

  return {
    ...raw,
    slabName: formatDisplayText(raw.slabName) === "-" ? null : raw.slabName?.trim() ?? null,
    giftChoose: formatDisplayText(raw.giftChoose) === "-" ? null : raw.giftChoose?.trim() ?? null,
    popupFields,
    approvedByFinance,
    approvedByCasc,
    finalApproved: resolveFinalApprovalStatus({
      approvedByFinance,
      approvedByCasc,
    }),
  };
}

export function hasActiveCampaignFilters(filters: CampaignResultsFilterValues): boolean {
  return Boolean(
    filters.campaignName ||
      filters.slabId ||
      filters.mobileNumber.trim() ||
      filters.approvedBy
  );
}

export function countActiveCampaignFilters(filters: CampaignResultsFilterValues): number {
  let count = 0;
  if (filters.campaignName) count += 1;
  if (filters.slabId) count += 1;
  if (filters.mobileNumber.trim()) count += 1;
  if (filters.approvedBy) count += 1;
  return count;
}
