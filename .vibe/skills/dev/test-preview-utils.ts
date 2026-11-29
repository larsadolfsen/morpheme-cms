/**
 * Test file for preview utilities
 * 
 * This demonstrates how the preview utilities can be used
 * in actual development workflows.
 */

import {
  getPreviewUrls,
  getPreviewUrlsByPattern,
  listWorkersWithPreviews,
  getMorphemeDemoPreview,
  openPreviewUrl,
  getWorkerDetails
} from './preview-utils.ts';

/**
 * Test all preview utilities
 */
export async function testAllUtilities() {
  console.log('=== Testing Preview Utilities ===\n');
  
  // Test 1: Get all preview URLs
  console.log('Test 1: Getting all preview URLs...');
  const allUrls = await getPreviewUrls();
  console.log(`Found ${allUrls.length} worker previews:`);
  allUrls.forEach(url => console.log(`- ${url}`));
  console.log('');
  
  // Test 2: Get morpheme demo preview
  console.log('Test 2: Getting morpheme demo preview...');
  const demoUrl = await getMorphemeDemoPreview();
  console.log(`Demo URL: ${demoUrl}`);
  console.log('');
  
  // Test 3: Filter by pattern
  console.log('Test 3: Filtering by "morpheme" pattern...');
  const morphemeUrls = await getPreviewUrlsByPattern('morpheme');
  console.log(`Found ${morphemeUrls.length} morpheme workers:`);
  morphemeUrls.forEach(url => console.log(`- ${url}`));
  console.log('');
  
  // Test 4: List workers with details
  console.log('Test 4: Listing workers with details...');
  const workers = await listWorkersWithPreviews();
  console.log(`Found ${workers.length} workers:`);
  workers.slice(0, 3).forEach(w => {
    console.log(`- ${w.name}`);
    console.log(`  Preview: ${w.previewUrl}`);
    console.log(`  Modified: ${w.modifiedOn}`);
    console.log('');
  });
  
  // Test 5: Get specific worker details
  console.log('Test 5: Getting specific worker details...');
  const demoWorker = await getWorkerDetails('morpheme-demo');
  if (demoWorker) {
    console.log(`Found worker: ${demoWorker.name}`);
    console.log(`Modified on: ${demoWorker.modified_on}`);
  } else {
    console.log('Demo worker not found');
  }
  console.log('');
  
  // Test 6: Open preview in browser (commented out to avoid automatic opening)
  console.log('Test 6: Opening demo preview (disabled)...');
  console.log(`Would open: ${await getMorphemeDemoPreview()}`);
  // await openPreviewUrl(await getMorphemeDemoPreview());
  
  console.log('\n=== All Tests Complete ===');
}

/**
 * Quick test to get demo URL
 */
export async function quickDemoTest() {
  const url = await getMorphemeDemoPreview();
  console.log(`Quick test - Demo URL: ${url}`);
  return url;
}

// Run tests if this file is executed directly
if (typeof window === 'undefined' && typeof global !== 'undefined') {
  (async () => {
    try {
      await testAllUtilities();
    } catch (error) {
      console.error('Test failed:', error);
    }
  })();
}
