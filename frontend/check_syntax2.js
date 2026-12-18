const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\saidu\\Documents\\agrisathi\\frontend\\agrisathi_1.html', 'utf8');

const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/g;
let match;
let count = 0;
while ((match = scriptRegex.exec(content)) !== null) {
  count++;
  if (count === 3) {
    const scriptContent = match[1];
    
    // Check balance with proper string/comment handling
    let braceCount = 0;
    let parenCount = 0;
    let bracketCount = 0;
    let inString = false;
    let stringChar = '';
    let inLineComment = false;
    let inBlockComment = false;
    
    for (let i = 0; i < scriptContent.length; i++) {
      const ch = scriptContent[i];
      const next = scriptContent[i+1];
      
      if (inBlockComment) {
        if (ch === '*' && next === '/') {
          inBlockComment = false;
          i++;
        }
        continue;
      }
      if (inLineComment) {
        if (ch === '\n') inLineComment = false;
        continue;
      }
      if (inString) {
        if (ch === stringChar && scriptContent[i-1] !== '\\') {
          inString = false;
        }
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') {
        inString = true;
        stringChar = ch;
        continue;
      }
      if (ch === '/' && next === '/') {
        inLineComment = true;
        continue;
      }
      if (ch === '/' && next === '*') {
        inBlockComment = true;
        i++;
        continue;
      }
      if (ch === '{') braceCount++;
      else if (ch === '}') braceCount--;
      else if (ch === '(') parenCount++;
      else if (ch === ')') parenCount--;
      else if (ch === '[') bracketCount++;
      else if (ch === ']') bracketCount--;
    }
    console.log('Final brace count: ' + braceCount);
    console.log('Final paren count: ' + parenCount);
    console.log('Final bracket count: ' + bracketCount);
    
    // Find first negative balance
    let tb = 0, tp = 0, tbkt = 0;
    inString = false; stringChar = ''; inLineComment = false; inBlockComment = false;
    for (let i = 0; i < scriptContent.length; i++) {
      const ch = scriptContent[i];
      const next = scriptContent[i+1];
      if (inBlockComment) {
        if (ch === '*' && next === '/') { inBlockComment = false; i++; }
        continue;
      }
      if (inLineComment) {
        if (ch === '\n') inLineComment = false;
        continue;
      }
      if (inString) {
        if (ch === stringChar && scriptContent[i-1] !== '\\') inString = false;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '`') { inString = true; stringChar = ch; continue; }
      if (ch === '/' && next === '/') { inLineComment = true; continue; }
      if (ch === '/' && next === '*') { inBlockComment = true; i++; continue; }
      if (ch === '{') tb++;
      else if (ch === '}') tb--;
      else if (ch === '(') tp++;
      else if (ch === ')') tp--;
      else if (ch === '[') tbkt++;
      else if (ch === ']') tbkt--;
      if (tb < 0) { console.log('BRACE NEG at char ' + i + ': ' + scriptContent.substring(Math.max(0,i-40), i+40)); break; }
      if (tp < 0) { console.log('PAREN NEG at char ' + i + ': ' + scriptContent.substring(Math.max(0,i-40), i+40)); break; }
      if (tbkt < 0) { console.log('BRACKET NEG at char ' + i + ': ' + scriptContent.substring(Math.max(0,i-40), i+40)); break; }
    }
    console.log('Temp counts - brace:' + tb + ' paren:' + tp + ' bracket:' + tbkt);
  }
}