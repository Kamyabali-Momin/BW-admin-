import { format, isValid, parse, parseISO } from "date-fns";
import type {
  ApprovalStageKey,
  ApprovalStatus,
  ApprovedByFilter,
  CampaignResultRecord,
  CampaignResultsFilterValues,
} from "../types/campaignResults";

export const APPROVED_BY_OPTIONS: { value: ApprovedByFilter; label: string }[] = [
  { value: "All", label: "All" },
  { value: "CASE", label: "CASE" },
  { value: "Finance", label: "Finance" },
  { value: "HO Commercial", label: "HO Commercial" },
  { value: "Final Approved", label: "Final Approved" },
];

export const DEFAULT_CAMPAIGN_FILTERS: CampaignResultsFilterValues = {
  fromDate: "",
  toDate: "",
  approvedBy: "All",
};

/**
 * Formats ISO date (YYYY-MM-DD) for display as DD/MM/YYYY.
 */
export function formatDisplayDate(isoDate: string): string {
  if (!isoDate) return "";
  const parsed = parseISO(isoDate);
  return isValid(parsed) ? format(parsed, "dd/MM/yyyy") : "";
}

/**
 * Parses user-entered date strings in DD/MM/YYYY or YYYY-MM-DD format into ISO YYYY-MM-DD.
 * Returns null if the string cannot be parsed into a valid calendar date.
 */
export function parseManualDateInput(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return "";

  const dmyMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  if (dmyMatch) {
    const parsed = parse(trimmed, "dd/MM/yyyy", new Date());
    if (isValid(parsed) && format(parsed, "dd/MM/yyyy") === trimmed) {
      return format(parsed, "yyyy-MM-dd");
    }
    return null;
  }

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (isoMatch) {
    const parsed = parse(trimmed, "yyyy-MM-dd", new Date());
    if (isValid(parsed) && format(parsed, "yyyy-MM-dd") === trimmed) {
      return trimmed;
    }
    return null;
  }

  return null;
}

/**
 * Validates From Date and To Date filters.
 * Ensures To Date is not earlier than From Date.
 */
export function validateDateRange(
  fromDate: string,
  toDate: string
): { fromError?: string; toError?: string } {
  const errors: { fromError?: string; toError?: string } = {};

  if (fromDate && !isValid(parseISO(fromDate))) {
    errors.fromError = "Please select a valid From Date.";
  }
  if (toDate && !isValid(parseISO(toDate))) {
    errors.toError = "Please select a valid To Date.";
  }

  if (!errors.fromError && !errors.toError && fromDate && toDate && toDate < fromDate) {
    errors.toError = "To Date must not be earlier than From Date.";
  }

  return errors;
}

/**
 * Formats a mobile number for display while preserving country codes and fallback for missing values.
 */
export function formatMaskedMobile(mobile: string | null | undefined): string {
  if (!mobile || !mobile.trim()) return "—";
  return mobile.trim();
}

/**
 * Formats postal/PIN codes as strings, preserving leading zeros.
 */
export function formatPostalCode(pinCode: string | number | null | undefined): string {
  if (pinCode === null || pinCode === undefined) return "—";
  const text = String(pinCode).trim();
  return text.length > 0 ? text : "—";
}

/**
 * Normalizes raw approval values into the two supported dropdown states:
 * "Approved" | "Not Approved".
 */
export function normalizeApprovalStatus(value: unknown): ApprovalStatus {
  if (typeof value === "string" && value.trim().toLowerCase() === "approved") {
    return "Approved";
  }
  return "Not Approved";
}

/**
 * Validates and resolves Final Approval status against the sequential approval workflow:
 * Painter Campaign Entry -> CASE -> Finance -> HO Commercial -> Final Approved.
 * Guarantees a record with any unapproved stage is never displayed as finally approved.
 */
export function resolveFinalApprovalStatus(record: {
  approvedByCase: ApprovalStatus;
  approvedByFinance: ApprovalStatus;
  approvedByHoCommercial: ApprovalStatus;
  finalApproved: ApprovalStatus;
}): ApprovalStatus {
  const allStagesApproved =
    record.approvedByCase === "Approved" &&
    record.approvedByFinance === "Approved" &&
    record.approvedByHoCommercial === "Approved";

  if (!allStagesApproved) {
    return "Not Approved";
  }

  return record.finalApproved === "Approved" ? "Approved" : "Not Approved";
}

/**
 * Applies an approval dropdown change for a stage and keeps Final Approved consistent
 * with CASE, Finance, and HO Commercial approvals.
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

  if (stage !== "finalApproved") {
    const allStagesApproved =
      updated.approvedByCase === "Approved" &&
      updated.approvedByFinance === "Approved" &&
      updated.approvedByHoCommercial === "Approved";
    updated.finalApproved = allStagesApproved ? "Approved" : "Not Approved";
  } else {
    updated.finalApproved = resolveFinalApprovalStatus(updated);
  }

  return updated;
}

export function hasActiveCampaignFilters(filters: CampaignResultsFilterValues): boolean {
  return Boolean(filters.fromDate || filters.toDate || filters.approvedBy !== "All");
}

export function countActiveCampaignFilters(filters: CampaignResultsFilterValues): number {
  let count = 0;
  if (filters.fromDate || filters.toDate) count += 1;
  if (filters.approvedBy !== "All") count += 1;
  return count;
}

export function normalizeCampaignRecord(raw: CampaignResultRecord): CampaignResultRecord {
  const normalized: CampaignResultRecord = {
    ...raw,
    approvedByCase: normalizeApprovalStatus(raw.approvedByCase),
    approvedByFinance: normalizeApprovalStatus(raw.approvedByFinance),
    approvedByHoCommercial: normalizeApprovalStatus(raw.approvedByHoCommercial),
    finalApproved: normalizeApprovalStatus(raw.finalApproved),
  };

  return {
    ...normalized,
    finalApproved: resolveFinalApprovalStatus(normalized),
  };
}
