// lib/channelPartner.ts
//
// DEC-302026-001 — Channel Partner role helpers.
//
// A Channel Partner may only add/update a restricted set of lead fields.
// These helpers are used by the Add/Edit/Import lead UIs to expose only the
// permitted fields. The backend enforces the same allow-list server-side, so
// these are defence-in-depth only.

export const CHANNEL_PARTNER_ROLE = 'Channel Partner';

/**
 * The only lead fields a Channel Partner may add or update.
 * Maps the UI dataField -> the human-readable header used by the import grid.
 */
export const CHANNEL_PARTNER_ALLOWED_FIELDS = [
  'firstName',
  'lastName',
  'email',
  'emailId',
  'mobile',
  'course',
  'source',
  'location',
  'remarks',
] as const;

/**
 * Import column headers a Channel Partner is allowed to provide.
 * (Name is split into First/Last Name in the import grid.)
 */
export const CHANNEL_PARTNER_ALLOWED_IMPORT_HEADERS = [
  'First Name',
  'Last Name',
  'Email',
  'Mobile',
  'Course',
  'Source',
  'Location',
  'Remarks',
] as const;

/** Normalise a role value (string | string[]) into a trimmed string array. */
export function normaliseRoles(role: unknown): string[] {
  if (Array.isArray(role)) {
    return role.map((r) => String(r).trim());
  }
  return [String(role ?? '').trim()].filter(Boolean);
}

/** True when the given role(s) include the Channel Partner role. */
export function isChannelPartner(role: unknown): boolean {
  return normaliseRoles(role).includes(CHANNEL_PARTNER_ROLE);
}

/** True when the given dataField is editable by a Channel Partner. */
export function isChannelPartnerField(dataField: string): boolean {
  return (CHANNEL_PARTNER_ALLOWED_FIELDS as readonly string[]).includes(dataField);
}
