import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertCircleIcon, Loader2Icon, RefreshCwIcon, XIcon } from "lucide-react";
import { StatusBadge } from "../ui/StatusBadge";
import type { AddressInfo, CampaignResultRecord } from "../../types/campaignResults";
import {
  formatCampaignDate,
  formatDisplayText,
  formatGiftValue,
  formatMobileNumber,
  formatPostalCode,
  formatSlabValue,
} from "../../utils/campaignResults";

interface CampaignResultDetailsModalProps {
  open: boolean;
  record: CampaignResultRecord | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onClose: () => void;
}

export function CampaignResultDetailsModal({
  open,
  record,
  loading,
  error,
  onRetry,
  onClose,
}: CampaignResultDetailsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="campaign-result-details-title"
        >
          <motion.div
            className="absolute inset-0 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 8 }}
            transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
            className="relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-lg border border-line bg-white shadow-lg"
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4 sm:px-6">
              <h2
                id="campaign-result-details-title"
                className="text-lg font-semibold text-ink"
              >
                Campaign Result Details
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Campaign Result Details"
                className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-field hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                <XIcon className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-14 text-ink-muted">
                  <Loader2Icon className="h-6 w-6 animate-spin text-brand" aria-hidden="true" />
                  <p className="mt-3 text-sm font-medium">Loading campaign result details...</p>
                </div>
              ) : error ? (
                <div
                  role="alert"
                  className="flex flex-col items-center justify-center rounded-md border border-[#F8C8D2] bg-[#FDECEF]/50 px-4 py-10 text-center"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FDECEF] text-[#D62849]">
                    <AlertCircleIcon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-3 text-sm font-semibold text-ink">{error}</p>
                  <button
                    type="button"
                    onClick={onRetry}
                    className="mt-4 inline-flex h-9 items-center gap-1.5 rounded-full bg-brand px-5 text-sm font-medium text-white transition-colors hover:bg-brand-hover"
                  >
                    <RefreshCwIcon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Retry</span>
                  </button>
                </div>
              ) : record ? (
                <div className="space-y-5">
                  <DetailSection title="Campaign Information">
                    <DetailField label="Campaign Name" value={record.campaignName} />
                    <DetailField
                      label="Campaign Start Date"
                      value={formatCampaignDate(record.campaignStartDate)}
                    />
                    <DetailField
                      label="Campaign End Date"
                      value={formatCampaignDate(record.campaignEndDate)}
                    />
                  </DetailSection>

                  <DetailSection title="Painter Information">
                    <DetailField label="Painter Name" value={record.painterName} />
                    <DetailField label="INFL Code" value={record.inflCode || "-"} />
                    <DetailField
                      label="Mobile Number"
                      value={formatMobileNumber(record.mobile)}
                    />
                  </DetailSection>

                  <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <AddressSection title="Registered Address" info={record.registeredAddress} />
                    <AddressSection title="Popup Address" info={record.popupAddress} />
                  </div>

                  <DetailSection title="Reward Information">
                    <DetailField
                      label="Points Earned"
                      value={
                        record.pointsEarned !== null && record.pointsEarned !== undefined
                          ? record.pointsEarned.toLocaleString("en-IN")
                          : "-"
                      }
                    />
                    <DetailField label="Slab" value={formatSlabValue(record.slabName)} />
                    <DetailField label="Popup Address" value={formatGiftValue(record.giftChoose)} />
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-ink-muted">Popup Fields</p>
                      <StatusBadge status={record.popupFields} stageLabel="Popup Fields" />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <p className="text-xs font-medium text-ink-muted">Slab Details</p>
                      <SlabDetailsView record={record} />
                    </div>
                  </DetailSection>

                  <DetailSection title="Approval Information">
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-ink-muted">
                        Approved By Finance
                      </p>
                      <StatusBadge
                        status={record.approvedByFinance}
                        stageLabel="Approved By Finance"
                      />
                    </div>
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-ink-muted">
                        Approved By CASC
                      </p>
                      <StatusBadge
                        status={record.approvedByCasc}
                        stageLabel="Approved By CASC"
                      />
                    </div>
                    <div>
                      <p className="mb-1.5 text-xs font-medium text-ink-muted">Final Approved</p>
                      <StatusBadge status={record.finalApproved} stageLabel="Final Approved" />
                    </div>
                  </DetailSection>
                </div>
              ) : null}
            </div>

            <div className="flex items-center justify-end border-t border-line px-5 py-3.5 sm:px-6">
              <button
                type="button"
                onClick={onClose}
                className="h-9 rounded-full bg-[#EEEEF0] px-5 text-sm font-medium text-ink transition-colors duration-150 hover:bg-[#E2E2E6] focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-md border border-line bg-field/40 p-4">
      <h3 className="mb-3 text-sm font-semibold text-ink">{title}</h3>
      <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </div>
    </section>
  );
}

function AddressSection({ title, info }: { title: string; info: AddressInfo | null }) {
  return (
    <section className="rounded-md border border-line bg-field/40 p-4">
      <h3 className="mb-3 text-sm font-semibold text-ink">{title}</h3>
      <div className="grid grid-cols-1 gap-x-4 gap-y-3 sm:grid-cols-2">
        <DetailField
          label="Address"
          value={formatDisplayText(info?.address)}
          className="sm:col-span-2"
        />
        <DetailField label="City" value={formatDisplayText(info?.city)} />
        <DetailField label="State" value={formatDisplayText(info?.state)} />
        <DetailField label="PIN / ZIP Code" value={formatPostalCode(info?.pinCode)} />
      </div>
    </section>
  );
}

function DetailField({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className={className}>
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      <p className="mt-0.5 break-words text-sm font-medium text-ink">{value}</p>
    </div>
  );
}

function SlabDetailsView({ record }: { record: CampaignResultRecord }) {
  if (!record.slabDetails) {
    return <p className="mt-1 text-sm font-medium text-ink">-</p>;
  }

  if (typeof record.slabDetails === "string") {
    const trimmed = record.slabDetails.trim();
    return <p className="mt-1 text-sm font-medium text-ink">{trimmed || "-"}</p>;
  }

  if (record.slabDetails.length === 0) {
    return <p className="mt-1 text-sm font-medium text-ink">-</p>;
  }

  return (
    <div className="mt-1.5 overflow-x-auto rounded-sm border border-line bg-white">
      <table className="w-full border-collapse text-left text-xs">
        <thead className="bg-thead">
          <tr>
            <th className="px-3 py-2 font-semibold text-ink">Slab Name</th>
            <th className="px-3 py-2 font-semibold text-ink">Range</th>
            <th className="px-3 py-2 text-right font-semibold text-ink">Points</th>
          </tr>
        </thead>
        <tbody>
          {record.slabDetails.map((item, idx) => (
            <tr key={`${item.slabName}-${idx}`} className="border-t border-line">
              <td className="px-3 py-2 font-medium text-ink">{item.slabName}</td>
              <td className="px-3 py-2 text-ink-soft">{item.targetRange || "-"}</td>
              <td className="px-3 py-2 text-right tabular-nums text-ink">
                {item.rewardPoints !== undefined ? item.rewardPoints.toLocaleString("en-IN") : "-"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
