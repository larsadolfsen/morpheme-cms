/**
 * Preview Management Examples
 * 
 * This file demonstrates various ways to use the preview utilities
 * in development workflows.
 */

import {
  getPreviewUrls,
  getPreviewUrlsByPattern,
  listWorkersWithPreviews,
  getWorkerDetails,
  openPreviewUrl,
  getMorphemeDemoPreview
} from '../preview-utils.ts';

/**
 * Example 1: Open the main demo preview
 */
export async function exampleOpenDemo() {
  console.log('Opening morpheme demo preview...');
  const url = await getMorphemeDemoPreview();
  await openPreviewUrl(url);
}

/**
 * Example 2: List all available previews
 */
export async function exampleListAllPreviews() {
  console.log('Listing all worker previews...');
  const urls = await getPreviewUrls();
  
  if (urls.length === 0) {
    console.log('No workers found.');
    return;
  }
  
  console.log(`Found ${urls.length} worker(s):`);
  urls.forEach((url, index) => {
    console.log(`${index + 1}. ${url}`);
  });
}

/**
 * Example 3: Find previews matching a pattern
 */
export async function exampleFindByPattern(pattern: string) {
  console.log(`Finding workers matching "${pattern}"...`);
  const urls = await getPreviewUrlsByPattern(pattern);
  
  if (urls.length === 0) {
    console.log('No matches found.');
    return;
  }
  
  console.log(`Found ${urls.length} match(es):`);
  urls.forEach((url, index) => {
    console.log(`${index + 1}. ${url}`);
  });
}

/**
 * Example 4: Get detailed worker information
 */
export async function exampleGetWorkerDetails(workerName: string) {
  console.log(`Getting details for "${workerName}"...`);
  const worker = await getWorkerDetails(workerName);
  
  if (!worker) {
    console.log('Worker not found.');
    return;
  }
  
  console.log('Worker Details:');
  console.log(`- Name: ${worker.name}`);
  console.log(`- Modified On: ${worker.modified_on}`);
  console.log(`- Preview URL: https://${worker.name}.larsadolfsen.workers.dev/`);
}

/**
 * Example 5: List all workers with their previews
 */
export async function exampleListWorkersWithPreviews() {
  console.log('Listing workers with preview URLs...');
  const workers = await listWorkersWithPreviews();
  
  if (workers.length === 0) {
    console.log('No workers found.');
    return;
  }
  
  console.log(`Found ${workers.length} worker(s):`);
  workers.forEach((w, index) => {
    console.log(`${index + 1}. ${w.name}`);
    console.log(`   Preview: ${w.previewUrl}`);
  });
}

/**
 * Example 6: Development workflow - Find and open a specific preview
 */
export async function exampleDevWorkflow(pattern: string) {
  console.log('Development Workflow Example');
  console.log(`Searching for workers matching "${pattern}"...`);
  
  const urls = await getPreviewUrlsByPattern(pattern);
  
  if (urls.length === 0) {
    console.log('No matches found. Trying to list all workers...');
    return exampleListAllPreviews();
  }
  
  console.log(`Found ${urls.length} match(es):`);
  urls.forEach((url, index) => {
    console.log(`${index + 1}. ${url}`);
  });
  
  // Open the first match
  if (urls.length > 0) {
    console.log(`Opening: ${urls[0]}`);
    await openPreviewUrl(urls[0]);
  }
}

/**
 * Example 7: Batch operation - Open multiple previews
 */
export async function exampleBatchOpen(pattern?: string) {
  console.log('Batch Preview Opening');
  
  const urls = pattern 
    ? await getPreviewUrlsByPattern(pattern)
    : await getPreviewUrls();
  
  if (urls.length === 0) {
    console.log('No previews to open.');
    return;
  }
  
  console.log(`Opening ${urls.length} preview(s)...`);
  for (const url of urls) {
    console.log(`Opening: ${url}`);
    await openPreviewUrl(url);
    // Small delay between openings
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}

/**
 * Example 8: Monitoring - Check for new workers
 */
export async function exampleMonitorWorkers() {
  console.log('Monitoring Worker Changes');
  
  const workers = await listWorkersWithPreviews();
  
  if (workers.length === 0) {
    console.log('No workers found.');
    return;
  }
  
  console.log(`Found ${workers.length} worker(s):`);
  
  // Sort by modification date (newest first)
  const sorted = [...workers].sort((a, b) => {
    return new Date(b.previewUrl).getTime() - new Date(a.previewUrl).getTime();
  });
  
  console.log('\nNewest Workers:');
  sorted.slice(0, 5).forEach((w, index) => {
    console.log(`${index + 1}. ${w.name}`);
    console.log(`   Preview: ${w.previewUrl}`);
  });
}

// Export all examples for easy import
export const examples = {
  exampleOpenDemo,
  exampleListAllPreviews,
  exampleFindByPattern,
  exampleGetWorkerDetails,
  exampleListWorkersWithPreviews,
  exampleDevWorkflow,
  exampleBatchOpen,
  exampleMonitorWorkers
};

export default examples;
