const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\saidu\\Documents\\agrisathi\\frontend\\script3_debug.js', 'utf8');

// Remove all content inside /* ... */ comments
let cleaned = content.replace(/\/\*[\s\S]*?\*\//g, '');

// Remove all string literals
cleaned = cleaned.replace(/"[^"\\]*(?:\\.[^"\\]*)*"/g, '""');
cleaned = cleaned.replace(/'[^'\\]*(?:\\.[^'\\]*)*'/g, "''");
cleaned = cleaned.replace(/`[^`\\]*(?:\\.[^`\\]*)*`/g, '``');

// Now check brace balance
let braceCount = 0;
let parenCount = 0;
for (let i = 0; i < cleaned.length; i++) {
  const ch = cleaned[i];
  if (ch === '{') braceCount++;
  else if (ch === '}') braceCount--;
  else if (ch === '(') parenCount++;
  else if (ch === ')') parenCount--;
}
console.log('Brace balance: ' + braceCount);
console.log('Paren balance: ' + parenCount);

// Try to parse
try {
  new Function(cleaned);
  console.log('VALID after removing strings/comments');
} catch(e) {
  console.log('Still error:', e.message);
}