const fs = require('fs');
const path = require('path');

function walk(dir) {
  let files = [];
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (item === 'node_modules' || item === 'dist' || item === '.git') continue;
    if (fs.statSync(full).isDirectory()) files = files.concat(walk(full));
    else if (full.endsWith('.tsx') || full.endsWith('.ts')) files.push(full);
  }
  return files;
}

const files = walk('./src');

files.forEach(file => {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');

  lines.forEach((line, idx) => {
    // Check for hardcoded sibling keys or array map keys
    // e.g. key="something" or key={item.id} without index or key={something}
    if (line.includes('key=')) {
      // look for duplicate constant keys in close proximity or maps that use non-unique properties
    }
  });

  // Search for currency lists or options arrays in content
  const currencyMatches = content.matchAll(/label:\s*['"]([^'"]+)['"],\s*value:\s*['"]([^'"]+)['"]/g);
  const values = [];
  for (const m of currencyMatches) {
    // Collect
  }
});

console.log('Checked files.');
