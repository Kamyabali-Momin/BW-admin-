import {
  BarChart3Icon,
  ClipboardCheckIcon,
  FileTextIcon,
  HistoryIcon,
  MegaphoneIcon,
  PiggyBankIcon,
  ShoppingCartIcon,
  SignpostIcon,
  StarIcon,
  TrendingUpIcon,
  UsersIcon,
  type LucideIcon } from
"lucide-react";
import type { Permission } from "../utils/auth";

export interface NavItem {
  label: string;
  icon: LucideIcon;
  to?: string;
  badge?: string;
  permission?: Permission;
  children?: {label: string;to: string;permission?: Permission;}[];
}

export const navItems: NavItem[] = [
{ label: "Painter/Contractor", icon: UsersIcon },
{ label: "Scan Code History", icon: HistoryIcon },
{ label: "Redemption History", icon: FileTextIcon },
{ label: "Point History", icon: StarIcon },
{ label: "Cash Transfer History", icon: PiggyBankIcon },
{ label: "Campaign Details", icon: MegaphoneIcon, badge: "New" },
{ label: "Campaign Results", icon: ClipboardCheckIcon, to: "/campaign-results", permission: "campaign_results:view" },
{ label: "Sales Dashboard", icon: TrendingUpIcon, to: "/sales-dashboard" },
{ label: "New Token Points", icon: SignpostIcon, badge: "New" },
{ label: "Punch Unavailability", icon: ShoppingCartIcon },
{
  label: "Reporting dashboards",
  icon: BarChart3Icon,
  children: [
  { label: "Influencer-wise Overview", to: "/reporting/influencer-overview" }]

}];


export const breadcrumbs: Record<string, string[]> = {
  "/campaign-results": ["Campaign Results"],
  "/sales-dashboard": ["Sales Dashboard"],
  "/reporting/influencer-overview": ["Reporting dashboards", "Influencer-wise Overview"]
};