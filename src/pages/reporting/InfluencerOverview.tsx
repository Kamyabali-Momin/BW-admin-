import React from "react";
import { PageHeaderCard } from "../../components/ui/PageHeaderCard";
import { InfluencerFilters } from "../../components/influencer/InfluencerFilters";
import { InfluencerTable } from "../../components/influencer/InfluencerTable";
import { SortSummary } from "../../components/influencer/SortSummary";
import { TablePagination } from "../../components/influencer/TablePagination";
import { useInfluencerOverview } from "../../components/influencer/useInfluencerOverview";

export function InfluencerOverview() {
  const vm = useInfluencerOverview();

  return (
    <div className="min-w-0 max-w-full space-y-5">
      <PageHeaderCard
        title="Influencer-wise Overview"
        description="Review monthly scan activity of influencers across zones, territories and products." />
      

      <section className="rounded-lg bg-white px-4 py-5 shadow-card sm:px-6">
        <InfluencerFilters
          values={vm.draft}
          options={vm.options}
          onChange={vm.updateFilter}
          onSubmit={vm.submit}
          onReset={vm.reset}
          hasPendingChanges={vm.hasPendingChanges} />
        
      </section>

      <section className="min-w-0 rounded-lg bg-white px-4 py-5 shadow-card sm:px-6" aria-labelledby="influencer-table-title">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-baseline gap-2">
            <h2 id="influencer-table-title" className="text-base font-semibold text-ink">
              Influencer-wise Overview
            </h2>
            <span className="text-xs text-ink-muted" aria-live="polite">
              {vm.total} {vm.total === 1 ? "record" : "records"}
              {vm.appliedCount > 0 && ` · ${vm.appliedCount} ${vm.appliedCount === 1 ? "filter" : "filters"} applied`}
            </span>
          </div>
          <SortSummary rules={vm.sortRules} onRemove={vm.removeSort} onClear={vm.clearSorts} />
        </div>

        <InfluencerTable rows={vm.rows} sortRules={vm.sortRules} onSort={vm.toggleSort} />

        <TablePagination
          page={vm.page}
          totalPages={vm.totalPages}
          pageSize={vm.pageSize}
          total={vm.total}
          onPageChange={vm.setPage}
          onPageSizeChange={vm.changePageSize} />
        
      </section>
    </div>);

}