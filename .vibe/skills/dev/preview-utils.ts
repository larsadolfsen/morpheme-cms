/**
 * Cloudflare Preview Management Utilities
 * 
 * This module provides utilities for managing Cloudflare Workers previews
 * in the dev skill workflow.
 */

import { type Worker } from './types/cloudflare';

/**
 * Get preview URLs for all workers
 */
export async function getPreviewUrls(): Promise<string[]> {
  const workers = await tools.connector_cloudflare_developer_platform_c370.workers_list();
  
  if (!workers?.workers) {
    return [];
  }
  
  return workers.workers.map(worker => {
    // Extract worker name and create preview URL
    const workerName = worker.name || '';
    return `https://${workerName}.larsadolfsen.workers.dev/`;
  });
}

/**
 * Get specific preview URLs by pattern
 */
export async function getPreviewUrlsByPattern(pattern: string): Promise<string[]> {
  const workers = await tools.connector_cloudflare_developer_platform_c370.workers_list();
  
  if (!workers?.workers) {
    return [];
  }
  
  return workers.workers
    .filter(worker => worker.name?.includes(pattern))
    .map(worker => `https://${worker.name}.larsadolfsen.workers.dev/`);
}

/**
 * List all workers with their preview URLs
 */
export async function listWorkersWithPreviews(): Promise<{name: string, previewUrl: string}[]> {
  const workers = await tools.connector_cloudflare_developer_platform_c370.workers_list();
  
  if (!workers?.workers) {
    return [];
  }
  
  return workers.workers.map(worker => ({
    name: worker.name || '',
    previewUrl: `https://${worker.name}.larsadolfsen.workers.dev/`,
    modifiedOn: worker.modified_on
  }));
}

/**
 * Get the main morpheme demo preview URL
 */
export async function getMorphemeDemoPreview(): Promise<string> {
  const workers = await tools.connector_cloudflare_developer_platform_c370.workers_list();
  
  if (!workers?.workers) {
    return 'https://morpheme-demo.larsadolfsen.workers.dev/';
  }
  
  const morphemeDemo = workers.workers.find(w => w.name === 'morpheme-demo');
  return morphemeDemo
    ? `https://${morphemeDemo.name}.larsadolfsen.workers.dev/`
    : 'https://morpheme-demo.larsadolfsen.workers.dev/';
}

/**
 * Open a preview URL in browser
 */
export async function openPreviewUrl(url: string): Promise<void> {
  await tools.browser.open({ url });
}

/**
 * Get worker details by name
 */
export async function getWorkerDetails(name: string): Promise<Worker | null> {
  const workers = await tools.connector_cloudflare_developer_platform_c370.workers_list();
  
  if (!workers?.workers) {
    return null;
  }
  
  return workers.workers.find(w => w.name === name) || null;
}