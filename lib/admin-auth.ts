// Browser side of the admin sign-in. The session lives in an httpOnly cookie
// that scripts cannot read; nothing secret is kept in the page or in storage.

export const ADMIN_AUTH_EVENT = "admin_auth_change";

/** Tells every mounted admin screen to re-check the session. */
export function announceAdminAuthChange(): void {
  window.dispatchEvent(new Event(ADMIN_AUTH_EVENT));
}

/** Earlier versions kept the admin password in these places. Remove it. */
export function purgeLegacyAdminSecrets(): void {
  try {
    localStorage.removeItem("admin_auth_token");
    sessionStorage.removeItem("analytics_auth_token");
    document.cookie = "admin_auth_session=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT; SameSite=Lax";
  } catch {
    /* storage can be blocked; nothing to clean up then */
  }
}

export async function checkAdminSession(): Promise<boolean> {
  try {
    const res = await fetch("/api/admin/verify", { cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

/** fetch for admin APIs: a 401 sends the visitor back to the sign-in gate. */
export async function adminFetch(input: string, init?: RequestInit): Promise<Response> {
  const res = await fetch(input, { cache: "no-store", ...init });
  if (res.status === 401) announceAdminAuthChange();
  return res;
}

export async function signInAdmin(
  credentials: { email: string; password: string } | { token: string }
): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch("/api/admin/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(credentials),
    });
    const data = (await res.json().catch(() => ({}))) as { success?: boolean; error?: string };
    if (res.ok && data.success) {
      announceAdminAuthChange();
      return { success: true };
    }
    return { success: false, error: data.error || "Sign-in failed. Please try again." };
  } catch {
    return { success: false, error: "Network error while connecting to the server." };
  }
}

export async function signOutAdmin(): Promise<void> {
  await fetch("/api/admin/verify", { method: "DELETE" }).catch(() => {});
  announceAdminAuthChange();
}
