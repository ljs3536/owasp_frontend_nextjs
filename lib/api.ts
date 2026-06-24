/**
 * API Client for Security Scanner
 */

// API base URL used by all frontend components.
// If NEXT_PUBLIC_API_URL is empty, browser calls stay same-origin so Next.js
// rewrites proxy to the backend. This avoids LAN clients calling their own
// 127.0.0.1 instead of the scanner host.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== "undefined"
    ? ""
    : process.env.SECURITYSCANNER_BACKEND_URL || "http://127.0.0.1:8010");

// Token storage. Keep tokens primarily in-memory; persist only to
// sessionStorage so they are cleared when the tab closes and are not
// shared across windows/origins. This narrows the window of exposure
// from a successful XSS (vs localStorage which persists indefinitely).
// Server-side support for httpOnly cookies is tracked separately —
// once rolled out, the client should drop storage entirely.
const TOKEN_STORAGE: Storage | null =
  typeof window !== "undefined" && typeof window.sessionStorage !== "undefined"
    ? window.sessionStorage
    : null;

const LEGACY_TOKEN_STORAGE: Storage | null =
  typeof window !== "undefined" && typeof window.localStorage !== "undefined"
    ? window.localStorage
    : null;

let accessToken: string | null = null;
let refreshToken: string | null = null;

// Initialize tokens from sessionStorage (client-side only). Migrate any
// legacy tokens previously written to localStorage into sessionStorage on
// first load and scrub the legacy copy. Once migrated, only sessionStorage
// is read/written.
if (typeof window !== "undefined") {
  accessToken = TOKEN_STORAGE?.getItem("access_token") ?? null;
  refreshToken = TOKEN_STORAGE?.getItem("refresh_token") ?? null;

  if (LEGACY_TOKEN_STORAGE) {
    const legacyAccess = LEGACY_TOKEN_STORAGE.getItem("access_token");
    const legacyRefresh = LEGACY_TOKEN_STORAGE.getItem("refresh_token");
    if (legacyAccess || legacyRefresh) {
      if (!accessToken && legacyAccess) accessToken = legacyAccess;
      if (!refreshToken && legacyRefresh) refreshToken = legacyRefresh;
      if (TOKEN_STORAGE) {
        if (accessToken) TOKEN_STORAGE.setItem("access_token", accessToken);
        if (refreshToken) TOKEN_STORAGE.setItem("refresh_token", refreshToken);
      }
      LEGACY_TOKEN_STORAGE.removeItem("access_token");
      LEGACY_TOKEN_STORAGE.removeItem("refresh_token");
    }
  }
}

/**
 * Set authentication tokens
 */
export function setTokens(access: string, refresh: string) {
  accessToken = access;
  refreshToken = refresh;
  if (TOKEN_STORAGE) {
    TOKEN_STORAGE.setItem("access_token", access);
    TOKEN_STORAGE.setItem("refresh_token", refresh);
  }
}

/**
 * Clear authentication tokens
 */
export function clearTokens() {
  accessToken = null;
  refreshToken = null;
  if (TOKEN_STORAGE) {
    TOKEN_STORAGE.removeItem("access_token");
    TOKEN_STORAGE.removeItem("refresh_token");
  }
  if (LEGACY_TOKEN_STORAGE) {
    LEGACY_TOKEN_STORAGE.removeItem("access_token");
    LEGACY_TOKEN_STORAGE.removeItem("refresh_token");
  }
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(): boolean {
  return !!accessToken;
}

/**
 * Make authenticated API request
 */
export async function fetchWithAuth(
  endpoint: string,
  options: RequestInit = {},
): Promise<Response> {
  const headers = new Headers(options.headers || {});

  // 토큰을 스토리지에서 직접 가져옴
  const currentToken = localStorage.getItem("token");

  if (currentToken) {
    // set을 사용하여 헤더 명시적 설정
    headers.set("Authorization", `Bearer ${currentToken}`);
  }

  // Content-Type 설정
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: headers, // 객체 대신 Headers 객체 사용 권장
  });

  // Handle token refresh on 401
  if (response.status === 401 && refreshToken) {
    const refreshResponse = await fetch(`${API_URL}/api/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: refreshToken }),
    });

    if (refreshResponse.ok) {
      const data = await refreshResponse.json();
      setTokens(data.access_token, data.refresh_token);

      // Retry original request
      headers.set("Authorization", `Bearer ${data.access_token}`);
      return fetch(`${API_URL}${endpoint}`, { ...options, headers });
    } else {
      clearTokens();
    }
  }

  return response;
}

async function readErrorMessage(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const payload = await response.clone().json();
    if (payload && typeof payload.detail === "string") {
      return payload.detail;
    }
    if (payload && typeof payload.message === "string") {
      return payload.message;
    }
    if (payload && typeof payload.error === "string") {
      return payload.error;
    }
  } catch {
    // Ignore JSON parse failure.
  }

  try {
    const text = await response.text();
    if (text.trim()) {
      return text;
    }
  } catch {
    // Ignore text parse failure.
  }

  return fallback;
}

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

export async function downloadAuthenticatedFile(
  endpoint: string,
  filename: string,
): Promise<void> {
  const response = await fetchWithAuth(endpoint);
  if (!response.ok) {
    throw new Error(
      await readErrorMessage(response, "파일 다운로드에 실패했습니다"),
    );
  }
  const blob = await response.blob();
  triggerBlobDownload(blob, filename);
}

export async function openAuthenticatedDocument(
  endpoint: string,
): Promise<void> {
  const popup =
    typeof window !== "undefined" ? window.open("about:blank", "_blank") : null;

  try {
    const response = await fetchWithAuth(endpoint);
    if (!response.ok) {
      throw new Error(
        await readErrorMessage(response, "문서를 여는 데 실패했습니다"),
      );
    }
    const html = await response.text();
    if (popup && !popup.closed) {
      popup.document.open();
      popup.document.write(html);
      popup.document.close();
      popup.focus();
      return;
    }

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const opened = window.open(url, "_blank");
    if (!opened) {
      triggerBlobDownload(blob, "scan-report.html");
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (error) {
    if (popup) popup.close();
    throw error;
  }
}

export async function downloadSbomCycloneDx(
  sbomId: string,
  filename?: string,
): Promise<void> {
  await downloadAuthenticatedFile(
    `/api/v1/sbom/${encodeURIComponent(sbomId)}?format=cyclonedx-json`,
    filename || `sbom-${sbomId}.cdx.json`,
  );
}

// ============ Auth API ============

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  company?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface UserInfo {
  id: string;
  email: string;
  name: string;
  company?: string;
  plan: string;
  created_at: string;
  scan_quota: number;
  scans_used: number;
  role: "admin" | "developer" | "viewer";
  tenant_id: string;
}

export interface TenantUserRecord {
  id: string;
  tenant_id: string;
  email: string;
  name: string;
  company?: string | null;
  plan: string;
  created_at: string;
  scan_quota: number;
  scans_used: number;
  role: "admin" | "developer" | "viewer";
}

export interface UserInvitationRecord {
  invitation_id: string;
  tenant_id: string;
  email: string;
  role: "admin" | "developer" | "viewer";
  invited_by_user_id?: string | null;
  created_at: string;
  expires_at?: string | null;
  accepted_at?: string | null;
  accepted_user_id?: string | null;
  revoked?: boolean | number;
}

export async function register(data: RegisterRequest): Promise<TokenResponse> {
  const response = await fetch(`${API_URL}/api/v1/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Registration failed");
  }

  const result = await response.json();
  setTokens(result.access_token, result.refresh_token);
  return result;
}

export async function login(data: LoginRequest): Promise<TokenResponse> {
  const response = await fetch(`${API_URL}/api/v1/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Login failed");
  }

  const result = await response.json();
  setTokens(result.access_token, result.refresh_token);
  return result;
}

export async function logout(): Promise<void> {
  await fetchWithAuth("/api/auth/logout", { method: "POST" });
  //clearTokens()
}

export async function getCurrentUser(): Promise<UserInfo> {
  const response = await fetchWithAuth("/api/v1/auth/me");

  if (!response.ok) {
    throw new Error("Failed to get user info");
  }

  return response.json();
}

export async function forgotPassword(
  email: string,
): Promise<{ message: string }> {
  const response = await fetch(`${API_URL}/api/v1/auth/forgot-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to send reset email");
  }

  return response.json();
}

export async function resetPassword(
  token: string,
  newPassword: string,
): Promise<{ message: string }> {
  const response = await fetch(`${API_URL}/api/v1/auth/reset-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, new_password: newPassword }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to reset password");
  }

  return response.json();
}

export async function updateProfile(data: {
  name?: string;
  company?: string;
}): Promise<UserInfo> {
  const response = await fetchWithAuth("/api/v1/auth/profile", {
    method: "PATCH",
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to update profile");
  }

  return response.json();
}

export async function changePassword(
  currentPassword: string,
  newPassword: string,
): Promise<{ message: string }> {
  const response = await fetchWithAuth("/api/v1/auth/change-password", {
    method: "POST",
    body: JSON.stringify({
      current_password: currentPassword,
      new_password: newPassword,
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to change password");
  }

  return response.json();
}

// ============ Scan API ============

export interface ScanRequest {
  code: string;
  filename?: string;
  analyzers?: string[];
  min_severity?: string;
  min_confidence?: number;
}

export interface ScanIssue {
  id: string;
  type: string;
  severity: string;
  confidence: number;
  file: string;
  line: number;
  column: number;
  message: string;
  rule_id?: string;
  cwe?: string;
  owasp?: string;
  evidence?: Record<string, any>;
}

export interface ScanResult {
  scan_id: string;
  status: string;
  timestamp: string;
  duration_ms: number;
  files_scanned: number;
  issues_count: number;
  issues: ScanIssue[];
  summary: Record<string, number>;
  framework_detected?: string;
  sbom_id?: string | null;
  sbom_cyclonedx_json?: string | null;
  sbom_summary?: SbomSummary | null;
  sbom_status?: "generated" | "skipped" | "failed" | null;
  sbom_error?: string | null;
}

export interface SbomSummary {
  sbom_id: string;
  scan_id?: string | null;
  ecosystems: string[];
  component_count: number;
  dependency_edges?: number;
  license_count?: number;
  vulnerability_count: number;
  format?: string;
  spec_version?: string;
}

export interface SbomIndex {
  sbom_id: string;
  scan_id?: string | null;
  owner_key?: string | null;
  tenant_id?: string | null;
  project_slug?: string | null;
  branch?: string | null;
  commit_sha?: string | null;
  source_kind?: string | null;
  ecosystems: string[];
  component_count?: number;
  vulnerability_count?: number;
  created_at: string;
  cyclonedx_json: string;
}

export interface SbomThreatFinding {
  id: string;
  type: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INFO";
  component_ref: string;
  component_name: string;
  component_version?: string | null;
  ecosystem: string;
  message: string;
  recommendation?: string;
  evidence?: Record<string, unknown>;
}

export interface SbomThreatSummary {
  finding_count: number;
  risk_score: number;
  severity_totals: Record<string, number>;
  category_totals: Record<string, number>;
  vulnerable_components: string[];
  highlights: string[];
}

export interface SbomThreatResponse {
  sbom_id: string;
  scan_id?: string | null;
  summary: SbomThreatSummary;
  findings: SbomThreatFinding[];
}

export interface GenerateSbomRequest {
  path: string;
  scan_id?: string | null;
  formats?: string[];
  include_vulnerabilities?: boolean;
  online_enrichment?: boolean;
  project_slug?: string;
  branch?: string;
  commit_sha?: string;
  source_kind?: string;
}

export interface GenerateSbomResponse {
  sbom_id: string;
  scan_id?: string | null;
  formats: {
    cyclonedx_json: string;
  };
  summary: SbomSummary;
}

export async function scanCode(request: ScanRequest): Promise<ScanResult> {
  const response = await fetchWithAuth("/api/v1/scan/code", {
    method: "POST",
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Scan failed");
  }

  return response.json();
}

// ============ Payments API ============

export interface PlanInfo {
  id: string;
  name: string;
  description: string;
  price_monthly: number;
  price_yearly: number;
  currency: string;
  features: string[];
  limits: Record<string, number>;
}

export interface SubscriptionInfo {
  id: string;
  plan_id: string;
  plan_name: string;
  status: string;
  billing_cycle: string;
  current_period_start: string;
  current_period_end: string;
  cancel_at_period_end: boolean;
  usage: {
    lines_scanned: number;
    lines_limit: number;
  };
}

export interface CheckoutSession {
  session_id: string;
  checkout_url: string;
}

export async function getPlans(): Promise<PlanInfo[]> {
  const response = await fetch(`${API_URL}/api/v1/payments/plans`);

  if (!response.ok) {
    throw new Error("Failed to get plans");
  }

  return response.json();
}

export async function getSubscription(): Promise<SubscriptionInfo | null> {
  const response = await fetchWithAuth("/api/v1/payments/subscription");

  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error("Failed to get subscription");
  }

  return response.json();
}

export async function createCheckoutSession(
  planId: string,
  billingCycle: "monthly" | "yearly",
): Promise<CheckoutSession> {
  const response = await fetchWithAuth(
    "/api/v1/payments/create-checkout-session",
    {
      method: "POST",
      body: JSON.stringify({
        plan_id: planId,
        billing_cycle: billingCycle,
      }),
    },
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to create checkout session");
  }

  return response.json();
}

export async function cancelSubscription(): Promise<void> {
  const response = await fetchWithAuth("/api/v1/payments/cancel", {
    method: "POST",
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to cancel subscription");
  }
}

export async function createPortalSession(): Promise<{ portal_url: string }> {
  const response = await fetchWithAuth(
    "/api/v1/payments/create-portal-session",
    {
      method: "POST",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to create portal session");
  }

  return response.json();
}

// ============ Health API ============

export async function getHealth(): Promise<{
  status: string;
  version: string;
  analyzers_count: number;
  uptime_seconds: number;
}> {
  const response = await fetch(`${API_URL}/health`);

  if (!response.ok) {
    throw new Error("Health check failed");
  }

  return response.json();
}

export async function generateSbom(
  request: GenerateSbomRequest,
): Promise<GenerateSbomResponse> {
  const response = await fetchWithAuth("/api/v1/sbom/generate", {
    method: "POST",
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to generate SBOM");
  }

  return response.json();
}

export async function getSbom(
  sbomId: string,
): Promise<Record<string, unknown>> {
  const response = await fetchWithAuth(
    `/api/v1/sbom/${sbomId}?format=cyclonedx-json`,
  );
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to fetch SBOM");
  }
  return response.json();
}

export async function getSbomSummary(sbomId: string): Promise<SbomSummary> {
  const response = await fetchWithAuth(`/api/v1/sbom/${sbomId}/summary`);
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to fetch SBOM summary");
  }
  return response.json();
}

export async function getSbomThreats(
  sbomId: string,
): Promise<SbomThreatResponse> {
  const response = await fetchWithAuth(`/api/v1/sbom/${sbomId}/threats`);
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to fetch SBOM threats");
  }
  return response.json();
}

export async function listSboms(
  filters: {
    scanId?: string;
    projectSlug?: string;
    branch?: string;
    sourceKind?: string;
    limit?: number;
    offset?: number;
  } = {},
): Promise<{ items: SbomIndex[]; count: number }> {
  const params = new URLSearchParams();
  if (filters.scanId) params.set("scan_id", filters.scanId);
  if (filters.projectSlug) params.set("project_slug", filters.projectSlug);
  if (filters.branch) params.set("branch", filters.branch);
  if (filters.sourceKind) params.set("source_kind", filters.sourceKind);
  if (filters.limit) params.set("limit", String(filters.limit));
  if (filters.offset) params.set("offset", String(filters.offset));

  const response = await fetchWithAuth(`/api/v1/sbom?${params.toString()}`);
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to list SBOMs");
  }
  return response.json();
}

export async function listTenantUsers(): Promise<{
  items: TenantUserRecord[];
  count: number;
}> {
  const response = await fetchWithAuth("/api/v1/auth/users");

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to list users");
  }

  return response.json();
}

export async function updateTenantUserRole(
  userId: string,
  role: "admin" | "developer" | "viewer",
): Promise<{
  user_id: string;
  role: "admin" | "developer" | "viewer";
  tenant_id: string;
}> {
  const response = await fetchWithAuth(
    `/api/v1/auth/users/${encodeURIComponent(userId)}/role`,
    {
      method: "PATCH",
      body: JSON.stringify({ role }),
    },
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to update user role");
  }

  return response.json();
}

export async function createUserInvitation(payload: {
  email: string;
  role: "admin" | "developer" | "viewer";
  expires_at?: string | null;
}): Promise<UserInvitationRecord & { invitation_token: string }> {
  const response = await fetchWithAuth("/api/v1/auth/invitations", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to create invitation");
  }

  return response.json();
}

export async function listUserInvitations(): Promise<{
  items: UserInvitationRecord[];
  count: number;
}> {
  const response = await fetchWithAuth("/api/v1/auth/invitations");

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to list invitations");
  }

  return response.json();
}

export async function revokeUserInvitation(
  invitationId: string,
): Promise<{ revoked: boolean; invitation_id: string }> {
  const response = await fetchWithAuth(
    `/api/v1/auth/invitations/${encodeURIComponent(invitationId)}`,
    {
      method: "DELETE",
    },
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to revoke invitation");
  }

  return response.json();
}

export async function acceptInvitation(payload: {
  invitation_token: string;
  password: string;
  name: string;
  company?: string;
}): Promise<TokenResponse> {
  const response = await fetch(`${API_URL}/api/v1/auth/invitations/accept`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to accept invitation");
  }

  const result = await response.json();
  setTokens(result.access_token, result.refresh_token);
  return result;
}

// ============ Agent API ============

export interface AgentPolicy {
  tenant_id: string;
  default_profile: string;
  result_policy: string;
  hash_paths: boolean;
  include_snippets: boolean;
  min_severity: string;
  min_confidence: number;
  fail_on_severity: string;
  max_findings_per_scan: number;
}

export interface AgentApiKeyRecord {
  key_id: string;
  owner_key?: string;
  name: string;
  created_at: string;
  last_used_at?: string | null;
  expires_at?: string | null;
  scopes: string[];
  role: string;
  revoked?: boolean;
}

export interface AgentEnrollmentRecord {
  enrollment_id: string;
  owner_key?: string;
  name: string;
  allowed_project_slug?: string | null;
  created_at: string;
  expires_at?: string | null;
  used_at?: string | null;
  revoked: boolean;
  registered_agent_id?: string | null;
}

export interface AgentRegistrationRecord {
  agent_id: string;
  owner_key?: string;
  enrollment_id: string;
  key_id: string;
  agent_name: string;
  host_fingerprint: string;
  project_slug?: string | null;
  source_kind: string;
  created_at: string;
  last_seen_at?: string | null;
  revoked?: boolean;
}

export interface AgentTeamRecord {
  team_id: string;
  owner_key?: string;
  tenant_id: string;
  name: string;
  description?: string | null;
  created_at: string;
  updated_at: string;
}

export interface AgentTeamMemberRecord {
  team_id: string;
  user_id: string;
  role: "admin" | "developer" | "viewer";
  joined_at: string;
}

export interface AgentWebhookRecord {
  webhook_id: string;
  owner_key?: string;
  name: string;
  target_url: string;
  events: string[];
  created_at: string;
  last_used_at?: string | null;
  enabled: boolean;
  revoked: boolean;
}

export interface AgentWebhookDeliveryRecord {
  delivery_id: string;
  webhook_id: string;
  owner_key?: string;
  event_type: string;
  created_at: string;
  delivered_at?: string | null;
  status: string;
  response_status?: number | null;
  error_message?: string | null;
  payload?: Record<string, unknown>;
}

export interface AgentScanIndex {
  scan_id: string;
  owner_key?: string;
  tenant_id?: string;
  team_id?: string | null;
  source_kind: string;
  project_slug?: string;
  repository_url?: string;
  branch?: string;
  commit_sha?: string;
  ref_kind?: string;
  ref_id?: string;
  pipeline_id?: string;
  agent_name?: string;
  host_fingerprint?: string;
  result_policy: string;
  created_at: string;
  report_html: string;
  report_json: string;
  report_summary: string;
  sbom_id?: string;
  sbom_cyclonedx_json?: string;
}

export interface AgentScanListResponse {
  items: AgentScanIndex[];
  count: number;
}

export interface AgentScanStats {
  total_scans: number;
  total_issues: number;
  project_count: number;
  latest_scan_at: string | null;
  source_breakdown: Record<string, number>;
  severity_totals: Record<string, number>;
  category_totals: Record<string, number>;
  type_totals: Record<string, number>;
}

export interface AgentScanDetail {
  index: AgentScanIndex;
  result: ScanResult | null;
  report_html: string;
  report_json: string;
  report_summary: string;
  sbom_id?: string;
  sbom_cyclonedx_json?: string;
}

export async function getAgentPolicy(): Promise<AgentPolicy> {
  const response = await fetchWithAuth("/api/v1/agent/policy");
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to get agent policy");
  }
  return response.json();
}

export async function updateAgentPolicy(
  payload: Omit<AgentPolicy, "tenant_id">,
): Promise<AgentPolicy> {
  const response = await fetchWithAuth("/api/v1/agent/policy", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to update agent policy");
  }
  return response.json();
}

export async function listAgentApiKeys(): Promise<{
  items: AgentApiKeyRecord[];
  count: number;
}> {
  const response = await fetchWithAuth("/api/v1/agent/keys");
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to list agent API keys");
  }
  return response.json();
}

export async function createAgentApiKey(payload: {
  name: string;
  role?: string;
  expires_at?: string | null;
}): Promise<AgentApiKeyRecord & { api_key: string }> {
  const response = await fetchWithAuth("/api/v1/agent/keys", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to create agent API key");
  }
  return response.json();
}

export async function revokeAgentApiKey(
  keyId: string,
): Promise<{ revoked: boolean; key_id: string }> {
  const response = await fetchWithAuth(`/api/v1/agent/keys/${keyId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to revoke agent API key");
  }
  return response.json();
}

export async function listAgentEnrollments(): Promise<{
  items: AgentEnrollmentRecord[];
  count: number;
}> {
  const response = await fetchWithAuth("/api/v1/agent/enrollments");
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to list agent enrollments");
  }
  return response.json();
}

export async function createAgentEnrollment(payload: {
  name: string;
  allowed_project_slug?: string | null;
  expires_at?: string | null;
}): Promise<AgentEnrollmentRecord & { enrollment_token: string }> {
  const response = await fetchWithAuth("/api/v1/agent/enrollments", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to create agent enrollment");
  }
  return response.json();
}

export async function revokeAgentEnrollment(
  enrollmentId: string,
): Promise<{ revoked: boolean; enrollment_id: string }> {
  const response = await fetchWithAuth(
    `/api/v1/agent/enrollments/${enrollmentId}`,
    {
      method: "DELETE",
    },
  );
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to revoke agent enrollment");
  }
  return response.json();
}

export async function listAgentRegistrations(): Promise<{
  items: AgentRegistrationRecord[];
  count: number;
}> {
  const response = await fetchWithAuth("/api/v1/agent/registrations");
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to list agent registrations");
  }
  return response.json();
}

export async function listAgentTeams(): Promise<{
  items: AgentTeamRecord[];
  count: number;
}> {
  const response = await fetchWithAuth("/api/v1/agent/teams");
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to list teams");
  }
  return response.json();
}

export async function createAgentTeam(payload: {
  name: string;
  description?: string | null;
}): Promise<AgentTeamRecord> {
  const response = await fetchWithAuth("/api/v1/agent/teams", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to create team");
  }
  return response.json();
}

export async function updateAgentTeam(
  teamId: string,
  payload: { name?: string; description?: string | null },
): Promise<AgentTeamRecord> {
  const response = await fetchWithAuth(`/api/v1/agent/teams/${teamId}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to update team");
  }
  return response.json();
}

export async function deleteAgentTeam(
  teamId: string,
): Promise<{ deleted: boolean; team_id: string }> {
  const response = await fetchWithAuth(`/api/v1/agent/teams/${teamId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to delete team");
  }
  return response.json();
}

export async function listAgentTeamMembers(
  teamId: string,
): Promise<{ items: AgentTeamMemberRecord[]; count: number }> {
  const response = await fetchWithAuth(`/api/v1/agent/teams/${teamId}/members`);
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to list team members");
  }
  return response.json();
}

export async function upsertAgentTeamMember(
  teamId: string,
  userId: string,
  payload: { role: "admin" | "developer" | "viewer" },
): Promise<AgentTeamMemberRecord> {
  const response = await fetchWithAuth(
    `/api/v1/agent/teams/${teamId}/members/${encodeURIComponent(userId)}`,
    {
      method: "PUT",
      body: JSON.stringify(payload),
    },
  );
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to save team member");
  }
  return response.json();
}

export async function removeAgentTeamMember(
  teamId: string,
  userId: string,
): Promise<{ deleted: boolean; team_id: string; user_id: string }> {
  const response = await fetchWithAuth(
    `/api/v1/agent/teams/${teamId}/members/${encodeURIComponent(userId)}`,
    {
      method: "DELETE",
    },
  );
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to remove team member");
  }
  return response.json();
}

export async function listAgentWebhooks(): Promise<{
  items: AgentWebhookRecord[];
  count: number;
}> {
  const response = await fetchWithAuth("/api/v1/agent/webhooks");
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to list webhooks");
  }
  return response.json();
}

export async function createAgentWebhook(payload: {
  name: string;
  target_url: string;
  events: string[];
  enabled?: boolean;
}): Promise<AgentWebhookRecord & { webhook_secret: string }> {
  const response = await fetchWithAuth("/api/v1/agent/webhooks", {
    method: "POST",
    body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to create webhook");
  }
  return response.json();
}

export async function revokeAgentWebhook(
  webhookId: string,
): Promise<{ revoked: boolean; webhook_id: string }> {
  const response = await fetchWithAuth(`/api/v1/agent/webhooks/${webhookId}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to revoke webhook");
  }
  return response.json();
}

export async function listAgentWebhookDeliveries(
  filters: {
    webhookId?: string;
    limit?: number;
  } = {},
): Promise<{ items: AgentWebhookDeliveryRecord[]; count: number }> {
  const params = new URLSearchParams();
  if (filters.webhookId) params.set("webhook_id", filters.webhookId);
  if (typeof filters.limit === "number")
    params.set("limit", String(filters.limit));
  const query = params.toString();
  const response = await fetchWithAuth(
    `/api/v1/agent/webhooks/deliveries${query ? `?${query}` : ""}`,
  );
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to list webhook deliveries");
  }
  return response.json();
}

export async function rotateAgentRegistrationKey(agentId: string): Promise<{
  agent_id: string;
  key_id: string;
  api_key: string;
  rotated_at: string;
}> {
  const response = await fetchWithAuth(
    `/api/v1/agent/registrations/${agentId}/rotate-key`,
    {
      method: "POST",
    },
  );
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to rotate agent registration key");
  }
  return response.json();
}

export async function getAgentScans(
  filters: {
    projectSlug?: string;
    teamId?: string;
    branch?: string;
    commitSha?: string;
    sourceKind?: string;
    limit?: number;
    offset?: number;
  } = {},
): Promise<AgentScanListResponse> {
  const params = new URLSearchParams();
  if (filters.projectSlug) params.set("project_slug", filters.projectSlug);
  if (filters.teamId) params.set("team_id", filters.teamId);
  if (filters.branch) params.set("branch", filters.branch);
  if (filters.commitSha) params.set("commit_sha", filters.commitSha);
  if (filters.sourceKind) params.set("source_kind", filters.sourceKind);
  if (typeof filters.limit === "number")
    params.set("limit", String(filters.limit));
  if (typeof filters.offset === "number")
    params.set("offset", String(filters.offset));

  const query = params.toString();
  const response = await fetchWithAuth(
    `/api/v1/agent/scans${query ? `?${query}` : ""}`,
  );
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to get agent scans");
  }
  return response.json();
}

export async function getAgentScanStats(
  filters: {
    projectSlug?: string;
    teamId?: string;
    branch?: string;
    commitSha?: string;
    sourceKind?: string;
  } = {},
): Promise<AgentScanStats> {
  const params = new URLSearchParams();
  if (filters.projectSlug) params.set("project_slug", filters.projectSlug);
  if (filters.teamId) params.set("team_id", filters.teamId);
  if (filters.branch) params.set("branch", filters.branch);
  if (filters.commitSha) params.set("commit_sha", filters.commitSha);
  if (filters.sourceKind) params.set("source_kind", filters.sourceKind);
  const query = params.toString();
  const response = await fetchWithAuth(
    `/api/v1/agent/scans/stats${query ? `?${query}` : ""}`,
  );
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to get agent scan stats");
  }
  return response.json();
}

export async function getAgentScanDetail(
  scanId: string,
): Promise<AgentScanDetail> {
  const response = await fetchWithAuth(`/api/v1/agent/scans/${scanId}`);
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to get agent scan detail");
  }
  return response.json();
}
