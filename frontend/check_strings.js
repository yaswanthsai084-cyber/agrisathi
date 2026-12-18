const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\saidu\\Documents\\agrisathi\\frontend\\script3_debug.js', 'utf8');
const lines = content.split('\n');
console.log('Total lines:', lines.length);

// Check each line for unterminated strings
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  let inString = false;
  let stringChar = '';
  for (let j = 0; j < line.length; j++) {
    const ch = line[j];
    if (!inString) {
      if (ch === '"' || ch === "'" || ch === '`') {
        inString = true;
        stringChar = ch;
      }
    } else {
      if (ch === stringChar && line[j-1] !== '\\') {
        inString = false;
      }
    }
  }
  if (inString) {
    console.log('Line ' + (i+1) + ': UNTERMINATED STRING - ' + line.substring(0, 80));
  }
}
console.log('Done checking');