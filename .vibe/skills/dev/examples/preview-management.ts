// Example: Advanced Preview Management
//
// This file demonstrates advanced usage patterns for the preview utilities.

import { getPreviewUrls, openPreviewUrl, autoOpenPreview } from "../preview-utils";

/**
 * Filter previews by multiple criteria
 */
async function filterPreviews(criteria: {
  include?: string[];
  exclude?: string[];
  pattern?: string;
}) {
  const allPreviews = await getPreviewUrls();
  
  return allPreviews.filter(url => {
    // Apply inclusion criteria
    if (criteria.include && criteria.include.length > 0) {
      const includesAny = criteria.include.some(pattern => url.includes(pattern));
      if (!includesAny) return false;
    }
    
    // Apply exclusion criteria
    if (criteria.exclude && criteria.exclude.length > 0) {
      const excludesAll = criteria.exclude.every(pattern => !url.includes(pattern));
      if (!excludesAll) return false;
    }
    
    // Apply pattern criteria
    if (criteria.pattern && !url.includes(criteria.pattern)) {
      return false;
    }
    
    return true;
  });
}

/**
 * Open multiple previews sequentially
 */
async function openMultiplePreviews(urls: string[]) {
  for (const url of urls) {
    try {
      await openPreviewUrl(url);
      // Wait between openings to avoid browser overload
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error(`Failed to open ${url}:`, error);
    }
  }
}

/**
 * Monitor workers and auto-open new previews
 */
async function monitorWorkers(pattern: string, intervalMs = 5000) {
  let lastPreviews: string[] = [];
  
  while (true) {
    const currentPreviews = await getPreviewUrls();
    const newPreviews = currentPreviews.filter(url => !lastPreviews.includes(url));
    
    if (newPreviews.length > 0) {
      console.log(`Found ${newPreviews.length} new preview(s)`);
      for (const url of newPreviews) {
        if (url.includes(pattern)) {
          await autoOpenPreview(pattern);
        }
      }
    }
    
    lastPreviews = currentPreviews;
    await new Promise(resolve => setTimeout(resolve, intervalMs));
  }
}

/**
 * Batch operations on previews
 */
async function batchPreviewOperations(operations: {
  url: string;
  action: "open" | "monitor" | "filter";
  pattern?: string;
}[]) {
  const results = [];
  
  for (const op of operations) {
    try {
      switch (op.action) {
        case "open":
          await openPreviewUrl(op.url);
          results.push({ success: true, url: op.url });
          break;
        case "monitor":
          if (!op.pattern) throw new Error("Pattern required for monitor action");
          // Start monitoring in background
          monitorWorkers(op.pattern).catch(console.error);
          results.push({ success: true, url: op.url });
          break;
        case "filter":
          const filtered = await filterPreviews({ pattern: op.pattern });
          results.push({ success: true, url: op.url, count: filtered.length });
          break;
      }
    } catch (error) {
      results.push({ success: false, url: op.url, error: error.message });
    }
  }
  
  return results;
}

// Export for use in other modules
export {
  filterPreviews,
  openMultiplePreviews,
  monitorWorkers,
  batchPreviewOperations
};