/* No tokens, client secrets or credentials belong in this file. */
globalThis.DISCOVERY_CONFIG = Object.freeze({
  module: 'Leads',
  fieldApiName: 'Discovery_JSON',
  maxCharacters: 32000,
  autosaveDelayMs: 1800,
  pageSize: 200,
  // Optional: authenticated Zoho CRM Connection for atomic conditional writes.
  // Leave blank to use the logged-in widget SDK and read-before-write checks.
  connectionName: '',
  apiDomain: 'https://www.zohoapis.com'
});
