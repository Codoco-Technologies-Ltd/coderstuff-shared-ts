/** A tenant slug becomes a subdomain and part of a database name, so it is strict. */
export function isTenantSlug(value: string): boolean {
  return /^[a-z][a-z0-9-]{1,38}[a-z0-9]$/.test(value);
}
