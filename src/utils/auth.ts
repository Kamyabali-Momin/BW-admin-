export type AdminRole =
  | "super_admin"
  | "campaign_viewer"
  | "casc_approver"
  | "finance_approver"
  | "ho_commercial"
  | "guest";

export type Permission =
  | "sales_dashboard:view"
  | "influencer_overview:view"
  | "campaign_results:view"
  | "campaign_results:edit"
  | "campaign_results:export";

export interface AuthSession {
  userId: string;
  displayName: string;
  initial: string;
  role: AdminRole;
  permissions: Permission[];
  token: string | null;
}

const ROLE_PERMISSIONS: Record<AdminRole, Permission[]> = {
  super_admin: [
    "sales_dashboard:view",
    "influencer_overview:view",
    "campaign_results:view",
    "campaign_results:edit",
    "campaign_results:export",
  ],
  campaign_viewer: [
    "sales_dashboard:view",
    "influencer_overview:view",
    "campaign_results:view",
    "campaign_results:export",
  ],
  casc_approver: ["campaign_results:view", "campaign_results:edit", "campaign_results:export"],
  finance_approver: ["campaign_results:view", "campaign_results:edit", "campaign_results:export"],
  ho_commercial: ["campaign_results:view", "campaign_results:edit", "campaign_results:export"],
  guest: [],
};

const STORAGE_ROLE_KEY = "bw_admin_role";
const STORAGE_TOKEN_KEY = "bw_admin_token";

function readRoleFromStorage(): AdminRole {
  try {
    if (typeof window === "undefined") return "super_admin";
    const stored = window.localStorage.getItem(STORAGE_ROLE_KEY) as AdminRole | null;
    if (stored && stored in ROLE_PERMISSIONS) return stored;
  } catch {
    // Ignore storage access errors in restricted contexts
  }
  return "super_admin";
}

function readTokenFromStorage(): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(STORAGE_TOKEN_KEY);
  } catch {
    return null;
  }
}

/**
 * Returns the current admin session.
 * When integrated with SSO/JWT auth, replace the fallback role lookup with the active auth provider.
 */
export function getAuthSession(): AuthSession {
  const role = readRoleFromStorage();
  return {
    userId: "admin-m",
    displayName: "Admin User",
    initial: "M",
    role,
    permissions: ROLE_PERMISSIONS[role],
    token: readTokenFromStorage(),
  };
}

export function hasPermission(permission: Permission, session: AuthSession = getAuthSession()): boolean {
  return session.permissions.includes(permission);
}
