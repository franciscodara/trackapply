/**
 * Browser Detection Utility
 *
 * Identifies whether the current browser is Chrome, Edge, or another (unsupported)
 * browser for the TrackApply extension feature. The extension works only on
 * Google Chrome and Microsoft Edge (Chromium-based).
 */

/** True when the browser is Microsoft Edge (Chromium) */
export const isEdge: boolean = /Edg\//.test(navigator.userAgent)

/**
 * True when the browser is Google Chrome.
 * NOTE: Edge also has "Chrome" in its UA, so we must check for Edge first.
 */
export const isChrome: boolean =
  !isEdge && /Chrome\//.test(navigator.userAgent) && !/OPR\//.test(navigator.userAgent)

/** True when the browser supports the TrackApply extension (Chrome or Edge) */
export const isSupportedBrowser: boolean = isChrome || isEdge

// ─── Download URLs ────────────────────────────────────────────────────────────

/** Official download page for Google Chrome */
export const CHROME_DOWNLOAD_URL = 'https://www.google.com/chrome'

/** Official download page for Microsoft Edge */
export const EDGE_DOWNLOAD_URL = 'https://www.microsoft.com/edge'

// ─── Extension Store URLs ─────────────────────────────────────────────────────

/**
 * Direct link to the TrackApply extension on the Chrome Web Store.
 * Update to the exact /detail/... URL once the extension is published.
 */
export const CHROME_STORE_URL =
  'https://chromewebstore.google.com/search/trackapply'

/**
 * Direct link to the TrackApply extension on the Microsoft Edge Add-ons store.
 * Update to the exact /detail/... URL once the extension is published.
 */
export const EDGE_ADDONS_URL =
  'https://microsoftedge.microsoft.com/addons/search?query=trackapply'
