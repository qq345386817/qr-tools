// Approved App Store Connect Custom Product Page (CPP) identifiers for QR Tools (id6526476285).
// Uses universal /app/id6526476285 routing so iOS/iPadOS/macOS open the user's native storefront
// (JP, US, DE, CH, AT, etc.) while attributing traffic directly to each approved CPP.
export const canonicalAppStoreURL = 'https://apps.apple.com/app/id6526476285';

export const CPP_IDS = {
  pdfScanner: 'd5a2b523-b940-4030-9f8a-a05e512748ef',      // PDF & Multi-QR Scanner
  csvBatch: '9a891052-90c5-4234-b1d6-a696709f57d5',        // CSV Batch Labels & Print Preflight
  wifiSigns: 'c774f889-5300-4757-baef-0bd9090b7acf',       // Wi-Fi, Menu & Printable QR Signs
  cleanHandoff: 'd317516f-fed7-4611-994f-4938157a8019',    // Clean URL & Cross-Device Link QR
  calendarContact: 'd445d2b8-6506-4d0f-8357-8159ed3c1332', // Calendar Events & Contact vCards
  offlineStudio: 'e29cdde7-4cf1-4cd8-aff9-c8af271576b8',   // Offline PNG & SVG QR Generator
};

export const PAGE_TO_CPP = {
  home: 'offlineStudio',
  reader: 'pdfScanner',
  inspect: 'pdfScanner',
  batch: 'csvBatch',
  wifi: 'wifiSigns',
  sign: 'wifiSigns',
  calendar: 'calendarContact',
  contact: 'calendarContact',
};

export const FEATURE_INDEX_TO_CPP = [
  'pdfScanner',
  'offlineStudio',
  'csvBatch',
  'wifiSigns',
  'calendarContact',
  'cleanHandoff',
];

export function cppAppStoreUrl(cppKey, campaign) {
  const ppid = CPP_IDS[cppKey];
  if (!ppid) throw new Error(`Unknown CPP key: ${cppKey}`);
  const params = new URLSearchParams({ ppid, ct: campaign, mt: '8' });
  return `${canonicalAppStoreURL}?${params.toString()}`;
}

export function pageAppStoreUrl(seoKey, localeCode) {
  const cppKey = PAGE_TO_CPP[seoKey] ?? 'offlineStudio';
  const safeLocale = String(localeCode || 'en').replace(/[^a-zA-Z0-9_-]/g, '_');
  return cppAppStoreUrl(cppKey, `web_${seoKey}_${safeLocale}`);
}
