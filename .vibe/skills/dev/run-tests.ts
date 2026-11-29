/**
 * Test runner for preview utilities
 * 
 * This file orchestrates all tests and provides
 * a clean interface for running the test suite.
 */

import {
  testAllUtilities,
  quickDemoTest
} from './test-preview-utils.ts';

/**
 * Run complete test suite
 */
export async function runCompleteTests() {
  console.log('Running Complete Test Suite...\n');
  
  try {
    await testAllUtilities();
    console.log('✅ All tests completed successfully!');
    return true;
  } catch (error) {
    console.error('❌ Tests failed:', error);
    return false;
  }
}

/**
 * Run quick demo test
 */
export async function runQuickDemoTest() {
  console.log('Running Quick Demo Test...\n');
  
  try {
    const url = await quickDemoTest();
    console.log(`✅ Quick test passed! URL: ${url}`);
    return true;
  } catch (error) {
    console.error('❌ Quick test failed:', error);
    return false;
  }
}

// Run tests if this file is executed directly
if (typeof window === 'undefined' && typeof global !== 'undefined') {
  (async () => {
    const success = await runCompleteTests();
    process.exit(success ? 0 : 1);
  })();
}
