export type MonthKey = "mar" | "apr" | "may" | "jun" | "jul" | "aug";

export type DateRangeKey = "this_month" | "last_month" | "last_3_months" | "last_6_months";

export interface InfluencerRecord {
  id: string;
  zone: string;
  state: string;
  logicalState: string;
  salesArea: string;
  scanCity: string;
  category: string;
  product: string;
  skuSize: string;
  codeType: string;
  influencerCode: string;
  influencerName: string;
  mobile: string;
  lastScanDate: string;
  scans: Record<MonthKey, number>;
}

export type FilterFieldKey =
"zone" |
"logicalState" |
"salesArea" |
"scanCity" |
"category" |
"product" |
"skuSize" |
"codeType";

export interface DateRangeValue {
  from: string;
  to: string;
}

export type InfluencerFilterValues = {dateRange: DateRangeValue | null;} & Record<FilterFieldKey, string[]>;

export type SortKey = "zone" | "state" | "influencerCode" | "influencerName" | "mobile" | MonthKey;

export interface SortRule {
  key: SortKey;
  dir: "asc" | "desc";
}