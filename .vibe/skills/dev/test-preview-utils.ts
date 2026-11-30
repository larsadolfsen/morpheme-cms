// Test Suite for Preview Utilities
//
// Comprehensive tests for all preview utility functions

import { getPreviewUrls, openPreviewUrl, autoOpenPreview } from "./preview-utils";

// Mock data for testing
const MOCK_WORKERS = [
  "morpheme-cms",
  "morpheme-demo",
  "other-worker",
  "test-preview"
];

const MOCK_PREVIEW_URLS = [
  "https://morpheme-demo.larsadolfsen.workers.dev/",
  "https://morpheme-cms.larsadolfsen.workers.dev/",
  "https://other-worker.larsadolfsen.workers.dev/"
];

// Test results
interface TestResult {
  name: string;
  passed: boolean;
  error?: string;
}

const testResults: TestResult[] = [];

/**
 * Run a single test
 */
async function runTest(
  name: string,
  testFn: () => Promise<void>
): Promise<TestResult> {
  const result: TestResult = { name, passed: false };
  
  try {
    await testFn();
    result.passed = true;
  } catch (error) {
    result.error = error instanceof Error ? error.message : String(error);
    result.passed = false;
  }
  
  return result;
}

/**
 * Test getPreviewUrls
 */
async function testGetPreviewUrls() {
  const previews = await getPreviewUrls();
  
  // Basic validation
  if (!Array.isArray(previews)) {
    throw new Error("getPreviewUrls did not return an array");
  }
  
  // Check for expected URLs
  const hasMorphemeDemo = previews.some(url => url.includes("morpheme-demo"));
  if (!hasMorphemeDemo) {
    throw new Error("Expected morpheme-demo URL not found");
  }
  
  console.log(`✓ getPreviewUrls returned ${previews.length} preview(s)`);
}

/**
 * Test openPreviewUrl
 */
async function testOpenPreviewUrl() {
  const testUrl = "https://morpheme-demo.larsadolfsen.workers.dev/";
  
  // This will throw if the browser operation fails
  await openPreviewUrl(testUrl);
  
  console.log(`✓ Successfully opened preview URL: ${testUrl}`);
}

/**
 * Test autoOpenPreview
 */
async function testAutoOpenPreview() {
  const pattern = "morpheme-cms";
  
  // This will throw if the automatic opening fails
  await autoOpenPreview(pattern);
  
  console.log(`✓ Successfully auto-opened preview for pattern: ${pattern}`);
}

/**
 * Test error handling
 */
async function testErrorHandling() {
  // Test with invalid URL
  try {
    await openPreviewUrl("invalid-url");
    throw new Error("Expected error not thrown");
  } catch (error) {
    if (!error.message.includes("invalid")) {
      throw new Error("Unexpected error message");
    }
  }
  
  console.log("✓ Error handling works correctly");
}

/**
 * Run all tests
 */
async function runAllTests() {
  const tests = [
    { name: "getPreviewUrls", fn: testGetPreviewUrls },
    { name: "openPreviewUrl", fn: testOpenPreviewUrl },
    { name: "autoOpenPreview", fn: testAutoOpenPreview },
    { name: "errorHandling", fn: testErrorHandling }
  ];
  
  console.log("Running tests...\n");
  
  for (const test of tests) {
    const result = await runTest(test.name, test.fn);
    testResults.push(result);
    
    if (result.passed) {
      console.log(`✓ ${test.name}`);
    } else {
      console.log(`✗ ${test.name}: ${result.error}`);
    }
  }
  
  // Summary
  const passed = testResults.filter(r => r.passed).length;
  const total = testResults.length;
  
  console.log("\n" + "=".repeat(50));
  console.log(`Test Results: ${passed}/${total} passed`);
  console.log("=".repeat(50));
  
  return { passed, total };
}

// Export for use in test runner
export {
  runAllTests,
  TestResult
};