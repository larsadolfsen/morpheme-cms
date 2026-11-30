// Simple Test Runner for Preview Utilities
//
// Executes the test suite without requiring ts-node

const { runAllTests } = require('./test-preview-utils');

async function main() {
  try {
    const { passed, total } = await runAllTests();
    
    process.exit(passed === total ? 0 : 1);
  } catch (error) {
    console.error("Test runner failed:", error);
    process.exit(1);
  }
}

main();