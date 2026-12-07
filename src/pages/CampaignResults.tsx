import { useEffect } from "react";
import { AlertCircleIcon, ShieldAlertIcon, XIcon } from "lucide-react";
import { PageHeaderCard } from "../components/ui/PageHeaderCard";
import { TablePagination } from "../components/ui/TablePagination";
import { CampaignResultsFilters } from "../components/campaign/CampaignResultsFilters";
import { CampaignResultsTable } from "../components/campaign/CampaignResultsTable";
import { CampaignResultDetailsModal } from "../components/campaign/CampaignResultDetailsModal";
import { useCampaignResults } from "../components/campaign/useCampaignResults";

export function CampaignResults() {
  const vm = useCampaignResults();

  useEffect(() => {
    document.title = "Campaign Results | Birla White Admin";
  }, []);

  if (vm.isUnauthorized) {
    return (
      <div className="min-w-0 max-w-full space-y-5">
        <PageHeaderCard
          title="Campaign Results"
          description="Review painter campaign entries, rewards, and approval statuses across Finance and CASC."
        />
        <section
          role="alert"
          className="flex flex-col items-center justify-center rounded-lg bg-white px-6 py-12 text-center shadow-card"
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FDECEF] text-[#D62849]">
            <ShieldAlertIcon className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-base font-semibold text-ink">Access Denied</h2>
          <p className="mt-1 max-w-md text-sm text-ink-muted">
            You do not have permission to access Campaign Results. Contact your administrator if you
            believe this is an error.
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="min-w-0 max-w-full space-y-5">
      <PageHeaderCard
        title="Campaign Results"
        description="Review painter campaign entries, rewards, and approval statuses across Finance and CASC."
      />

      <section className="rounded-lg bg-white px-4 py-5 shadow-card sm:px-6">
        <CampaignResultsFilters
          values={vm.draft}
          slabs={vm.slabs}
          slabsLoading={vm.slabsLoading}
          mobileError={vm.mobileError}
          loading={vm.loading}
          exporting={vm.exporting}
          canExport={vm.canExport}
          hasRecordsToExport={vm.total > 0}
          onCampaignChange={vm.changeCampaignName}
          onSlabChange={vm.changeSlab}
          onMobileChange={vm.changeMobileNumber}
          onApprovedByChange={vm.changeApprovedBy}
          onSearch={vm.search}
          onReset={vm.reset}
          onExport={vm.exportResults}
        />
      </section>

      <section
        className="min-w-0 rounded-lg bg-white px-4 py-5 shadow-card sm:px-6"
        aria-labelledby="campaign-results-table-title"
      >
        <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-baseline gap-2">
            <h2 id="campaign-results-table-title" className="text-base font-semibold text-ink">
              Campaign Results
            </h2>
            <span className="text-xs text-ink-muted" aria-live="polite">
              {vm.total} {vm.total === 1 ? "record" : "records"}
              {vm.activeFilterCount > 0 &&
                ` · ${vm.activeFilterCount} ${vm.activeFilterCount === 1 ? "filter" : "filters"} applied`}
            </span>
          </div>
          {vm.source === "mock" && (
            <span className="text-[11px] font-medium text-ink-muted">
              Sample development data (backend API not configured)
            </span>
          )}
        </div>

        {vm.actionError && (
          <div
            role="alert"
            className="mb-4 flex items-center justify-between gap-3 rounded-md border border-[#F8C8D2] bg-[#FDECEF] px-3 py-2 text-xs font-medium text-[#D62849]"
          >
            <span className="flex items-center gap-2">
              <AlertCircleIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{vm.actionError}</span>
            </span>
            <button
              type="button"
              onClick={vm.dismissActionError}
              aria-label="Dismiss error"
              className="rounded p-0.5 hover:bg-white/60"
            >
              <XIcon className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        <CampaignResultsTable
          records={vm.records}
          loading={vm.loading}
          error={vm.error && !vm.isUnauthorized ? vm.error.message : null}
          hasActiveFilters={vm.hasActiveFilters}
          canEdit={vm.canEdit}
          savingCells={vm.savingCells}
          sort={vm.sort}
          onSort={vm.toggleSort}
          onApprovalChange={vm.updateApproval}
          onViewDetails={vm.openDetails}
          onResetFilters={vm.reset}
          onRetry={vm.retry}
        />

        {!vm.error && (
          <TablePagination
            page={vm.page}
            totalPages={vm.totalPages}
            pageSize={vm.pageSize}
            total={vm.total}
            onPageChange={vm.setPage}
            onPageSizeChange={vm.changePageSize}
            summaryVariant="detailed"
          />
        )}
      </section>

      <CampaignResultDetailsModal
        open={vm.detailsOpen}
        record={vm.detailsRecord}
        loading={vm.detailsLoading}
        error={vm.detailsError}
        onRetry={vm.retryDetails}
        onClose={vm.closeDetails}
      />
    </div>
  );
}
