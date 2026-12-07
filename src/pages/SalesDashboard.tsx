import React, { useState } from "react";
import { RefreshCwIcon } from "lucide-react";
import { PageHeaderCard } from "../components/ui/PageHeaderCard";
import { SelectField } from "../components/ui/SelectField";
import { StatCardItem } from "../components/sales/StatCardItem";
import { LeaderboardTable } from "../components/sales/LeaderboardTable";
import { statCards } from "../data/salesDashboard";

const rangeOptions = [
{ value: "this_month", label: "This Month" },
{ value: "last_month", label: "Last Month" },
{ value: "last_3_months", label: "Last 3 Months" }];


export function SalesDashboard() {
  const [range, setRange] = useState("this_month");

  return (
    <div className="space-y-5">
      <PageHeaderCard
        title="Sales Dashboard"
        description="Track sales performance, stockist activity and user engagement across assigned sales territories."
        actions={
        <>
            <SelectField
            id="sales-range"
            label="Date Range"
            value={range}
            options={rangeOptions}
            onChange={setRange}
            className="w-44" />
          
            <button
            type="button"
            aria-label="Refresh"
            className="flex h-11 w-12 items-center justify-center rounded-full bg-sky-soft text-sky-ink transition-colors duration-150 hover:bg-[#DCE8FB]">
            
              <RefreshCwIcon className="h-4 w-4" />
            </button>
          </>
        } />
      
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        {statCards.map((card) =>
        <StatCardItem key={card.label} card={card} />
        )}
      </div>
      <LeaderboardTable />
    </div>);

}