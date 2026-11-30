// Preview Utilities for Morpheme CMS Development
//
// Provides utilities for managing Cloudflare Workers previews

/**
 * Get all preview URLs from Cloudflare workers
 */
export async function getPreviewUrls() {
  try {
    // Get workers from Cloudflare
    const workers = await tools.connector_cloudflare_developer_platform_c370.listWorkers();
    
    // Extract preview URLs
    return workers.map(worker => {
      if (worker.name === "morpheme-demo") {
        return "https://morpheme-demo.larsadolfsen.workers.dev/";
      }
      return `https://${worker.name}.larsadolfsen.workers.dev/`;
    });
  } catch (error) {
    console.error("Failed to get preview URLs:", error);
    throw error;
  }
}

/**
 * Open a preview URL in browser
 */
export async function openPreviewUrl(url: string) {
  try {
    await tools.browser.open({ url });
    console.log(`Opened preview: ${url}`);
  } catch (error) {
    console.error(`Failed to open ${url}:`, error);
    throw error;
  }
}

/**
 * Auto-open preview when workers are created
 */
export async function autoOpenPreview(pattern: string) {
  try {
    const previews = await getPreviewUrls();
    
    // Find matching preview
    const matchingPreview = previews.find(url => url.includes(pattern));
    
    if (matchingPreview) {
      await openPreviewUrl(matchingPreview);
    } else {
      console.log(`No preview found for pattern: ${pattern}`);
    }
  } catch (error) {
    console.error(`Auto-open failed for pattern ${pattern}:`, error);
    throw error;
  }
}

// Export all functions
export {
  getPreviewUrls,
  openPreviewUrl,
  autoOpenPreview
};