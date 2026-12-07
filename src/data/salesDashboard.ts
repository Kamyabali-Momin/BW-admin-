export type StatTone = "purple" | "amber" | "blue" | "sky" | "warning" | "green";
export type StatIconKey = "stockists" | "users" | "scan" | "activity" | "alert" | "trophy";

export interface StatCard {
  value: string;
  label: string;
  sub: string;
  tone: StatTone;
  icon: StatIconKey;
  footer: string;
  highlight?: "warning" | "trophy";
}

export const statCards: StatCard[] = [
{ value: "6", label: "Total Stockists", sub: "Stockists", tone: "purple", icon: "stockists", footer: "View details" },
{ value: "22", label: "Registered Users", sub: "Users", tone: "amber", icon: "users", footer: "View details" },
{ value: "54", label: "Unique Scanners", sub: "Scanned ≥1 time", tone: "blue", icon: "scan", footer: "View details" },
{ value: "56", label: "Monthly Active Users", sub: "Active this period", tone: "sky", icon: "activity", footer: "View details" },
{ value: "1,198", label: "Dormant Users", sub: "Inactive > 30 days", tone: "warning", icon: "alert", footer: "View details", highlight: "warning" },
{ value: "20", label: "Top Influencers", sub: "Top 20 users per area", tone: "green", icon: "trophy", footer: "Leaderboard below", highlight: "trophy" }];


export interface LeaderboardRow {
  mobile: string;
  name: string;
  code: string;
  userType: "Contractor" | "Painter";
  painterCount: string;
}

export const leaderboardRows: LeaderboardRow[] = [
{ mobile: "7307202534", name: "Akshay Shukla", code: "I1131824", userType: "Contractor", painterCount: "5" },
{ mobile: "8543844234", name: "Vinay", code: "I0959484", userType: "Painter", painterCount: "" },
{ mobile: "7310420895", name: "sagar prajapati", code: "I1205862", userType: "Painter", painterCount: "" },
{ mobile: "9389661161", name: "Rahmat Siddiqui", code: "I1316348", userType: "Painter", painterCount: "" },
{ mobile: "8299561793", name: "Ramesh Chandra Rastogi", code: "I1244428", userType: "Contractor", painterCount: "8" },
{ mobile: "8317077787", name: "Neeraj Gupta", code: "I0495220", userType: "Painter", painterCount: "0" },
{ mobile: "9044721206", name: "Dinesh Chandra Katiyar", code: "I1210633", userType: "Contractor", painterCount: "8" },
{ mobile: "9140419137", name: "Vikas Kumar", code: "I1167941", userType: "Painter", painterCount: "" },
{ mobile: "8960335299", name: "Shivkumar", code: "I0792812", userType: "Painter", painterCount: "0" },
{ mobile: "9559737019", name: "Dileep Kumar", code: "I1582327", userType: "Painter", painterCount: "" }];