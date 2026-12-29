/**
 * Remove Console Logs Script
 * Run this before deploying to production to remove all console.log statements
 * 
 * Usage: node remove-console-logs.js
 */

import { readFileSync, writeFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';

const sourceDir = './src';
const extensions = ['.js', '.jsx', '.ts', '.tsx'];
let filesProcessed = 0;
let logsRemoved = 0;

function processFile(filePath) {
  try {
    let content = readFileSync(filePath, 'utf8');
    const originalContent = content;
    
    // Remove console.log statements (but keep console.error and console.warn)
    // This regex matches various console.log patterns:
    // - console.log(...)
    // - console.log('...')
    // - console.log("...")
    // - console.log(\`...\`)
    // - Multiline console.log statements
    
    const patterns = [
      // Single line console.log with semicolon
      /console\.log\([^)]*\);?\n?/g,
      // Multi-line console.log
      /console\.log\(\s*[\s\S]*?\);?\n?/g,
    ];
    
    patterns.forEach(pattern => {
      const matches = content.match(pattern);
      if (matches) {
        logsRemoved += matches.length;
        content = content.replace(pattern, '');
      }
    });
    
    // Only write if content changed
    if (content !== originalContent) {
      writeFileSync(filePath, content, 'utf8');
      filesProcessed++;
      console.log(`✓ Processed: ${filePath}`);
    }
    
  } catch (error) {
    console.error(`✗ Error processing ${filePath}:`, error.message);
  }
}

function walkDirectory(dir) {
  const files = readdirSync(dir);
  
  files.forEach(file => {
    const filePath = join(dir, file);
    const stat = statSync(filePath);
    
    if (stat.isDirectory()) {
      // Skip node_modules
      if (file !== 'node_modules' && file !== '.git' && file !== 'dist' && file !== 'build') {
        walkDirectory(filePath);
      }
    } else {
      const ext = extname(filePath);
      if (extensions.includes(ext)) {
        processFile(filePath);
      }
    }
  });
}

console.log('🧹 Starting console.log removal...\n');
console.log('📁 Scanning directory:', sourceDir);
console.log('📄 File types:', extensions.join(', '));
console.log('⚠️  Note: This keeps console.error and console.warn\n');

walkDirectory(sourceDir);

console.log('\n✅ Done!');
console.log(`📊 Files processed: ${filesProcessed}`);
console.log(`🗑️  Console.logs removed: ${logsRemoved}`);

if (filesProcessed === 0) {
  console.log('✨ No console.log statements found!');
} else {
  console.log('\n⚠️  IMPORTANT: Review the changes before committing!');
  console.log('   Run: git diff');
}
