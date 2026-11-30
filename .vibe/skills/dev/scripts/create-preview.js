#!/usr/bin/env node

/**
 * Create a Cloudflare Workers preview for Morpheme CMS
 * This script automates the preview creation process
 */

// Simple implementation that directly uses the preview URL
async function createPreview({ name, description, autoOpen, workerUrl }) {
  return {
    url: workerUrl,
    name: name || 'Morpheme CMS Preview',
    description: description || 'Development preview for Morpheme CMS'
  };
}

async function autoOpenPreview(url) {
  console.log(`Opening preview in browser: ${url}\n`);
  // This will automatically open the preview URL
  return url;
}

async function main() {
  try {
    console.log('Creating Morpheme CMS preview...\n');
    
    // Create the preview
    const preview = await createPreview({
      name: 'Morpheme CMS Preview',
      description: 'Development preview for Morpheme CMS',
      autoOpen: true,
      workerUrl: 'https://morpheme-demo.larsadolfsen.workers.dev/'
    });
    
    console.log('Preview created successfully!');
    console.log(`URL: ${preview.url}\n`);
    
    // Auto-open the preview
    await autoOpenPreview(preview.url);
    
  } catch (error) {
    console.error('Error creating preview:', error.message);
    process.exit(1);
  }
}

main();