const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\saidu\\Documents\\agrisathi\\frontend\\agrisathi_1.html', 'utf8');
const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/g;
let match;
let count = 0;
while ((match = scriptRegex.exec(content)) !== null) {
  count++;
  try {
    new Function(match[1]);
    console.log('Script #' + count + ' at line ' + (content.substring(0, match.index).split('\n').length) + ': VALID SYNTAX');
  } catch(e) {
    console.log('Script #' + count + ' at position ' + match.index + ': SYNTAX ERROR - ' + e.message);
    // Show context around error position
    const posMatch = e.message.match(/position (\d+)/);
    if (posMatch) {
      const pos = parseInt(posMatch[1]);
      const ctxStart = Math.max(0, match.index + pos - 100);
      const ctxEnd = Math.min(content.length, match.index + pos + 100);
      console.log('Context: ...' + content.substring(ctxStart, ctxEnd) + '...');
    }
  }
}