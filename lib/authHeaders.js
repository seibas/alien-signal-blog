/**
 * Headers for admin API calls (browser only).
 * Adds the login token saved by the admin login page, so the server
 * can check that the request comes from a logged-in admin.
 * @param {Object} extra - other headers to include (e.g. Content-Type)
 * @returns {Object} headers object
 */
export function authHeaders(extra = {}) {
  if (typeof window === 'undefined') return extra;
  const token = sessionStorage.getItem('admin_token');
  return token ? { ...extra, Authorization: `Bearer ${token}` } : extra;
}
