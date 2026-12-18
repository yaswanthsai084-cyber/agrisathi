const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\saidu\\Documents\\agrisathi\\frontend\\script3_debug.js', 'utf8');
const lines = content.split('\n');
console.log('Total lines:', lines.length);

let braceCount = 0;
let parenCount = 0;
let bracketCount = 0;
let inString = false;
let stringChar = '';
let inLineComment = false;
let inBlockComment = false;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  for (let j = 0; j < line.length; j++) {
    const ch = line[j];
    const next = line[j+1];
    
    if (inBlockComment) {
      if (ch === '*' && next === '/') { inBlockComment = false; j++; }
      continue;
    }
    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (inString) {
      if (ch === stringChar && line[j-1] !== '\\\\') inString = false;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      inString = true;
      stringChar = ch;
      continue;
    }
    if (ch === '/' && next === '/') { inLineComment = true; continue; }
    if (ch === '/' && next === '*') { inBlockComment = true; i++; continue; }
    if (ch === '{') braceCount++;
    else if (ch === '}') braceCount--;
    else if (ch === '(') parenCount++;
    else if (ch === ')') parenCount--;
    else if (ch === '[') bracketCount++;
    else if (ch === ']') bracketCount--;
  }
  if (braceCount < 0 || parenCount < 0 || bracketCount < 0) {
    console.log('NEGATIVE at line ' + (i+1) + ': brace=' + braceCount + ' paren=' + parenCount + ' bracket=' + tbktCount);
    console.log('Line: ' + line.substring(0, 80));
    break;
  }
}
console.log('Final: brace=' + braceCount + ' paren=' + parenCount + ' bracket=' + bracketCount);