import type { DateRangeKey, FilterFieldKey, MonthKey, SortKey } from "../types/influencer";

export const REFERENCE_DATE = "2026-09-28";

export const dateRangeOptions: {value: DateRangeKey;label: string;}[] = [
{ value: "this_month", label: "This Month" },
{ value: "last_month", label: "Last Month" },
{ value: "last_3_months", label: "Last 3 Months" },
{ value: "last_6_months", label: "Last 6 Months" }];


export const filterFields: {key: FilterFieldKey;label: string;placeholder: string;}[] = [
{ key: "zone", label: "Zone", placeholder: "All Zones" },
{ key: "logicalState", label: "Logical State", placeholder: "All Logical States" },
{ key: "salesArea", label: "Sales Area", placeholder: "All Sales Areas" },
{ key: "scanCity", label: "Scan code city", placeholder: "All Cities" },
{ key: "category", label: "Category", placeholder: "All Categories" },
{ key: "product", label: "Product", placeholder: "All Products" },
{ key: "skuSize", label: "SKU Size", placeholder: "All SKU Sizes" },
{ key: "codeType", label: "Code Type", placeholder: "All Code Types" }];


export const identityColumns: {key: SortKey;label: string;}[] = [
{ key: "zone", label: "Zone" },
{ key: "state", label: "State" },
{ key: "influencerCode", label: "Influencer Code" },
{ key: "influencerName", label: "Influencer Name" },
{ key: "mobile", label: "Mobile No" }];


export const monthColumns: {key: MonthKey;label: string;}[] = [
{ key: "mar", label: "Mar" },
{ key: "apr", label: "Apr" },
{ key: "may", label: "May" },
{ key: "jun", label: "June" },
{ key: "jul", label: "July" },
{ key: "aug", label: "Aug" }];


export const pageSizeOptions = [10, 25, 50];