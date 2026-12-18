const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\saidu\\Documents\\agrisathi\\frontend\\agrisathi_1.html', 'utf8');

const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/g;
let match;
let count = 0;
while ((match = scriptRegex.exec(content)) !== null) {
  count++;
  if (count === 3) {
    const scriptContent = match[1];
    let braceCount = 0;
    let parenCount = 0;
    let bracketCount = 0;
    let inString = false;
    let stringChar = '';
    let inComment = false;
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
      if (inComment) {
        if (ch === '\n') inComment = false;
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
        inComment = true;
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
    
    // Find where brace count goes negative
    let tempBrace = 0;
    let tempParen = 0;
    let tempBracket = 0;
    let inStr = false;
    let strChar = '';
    let inCmt = false;
    let inBlkCmt = false;
    
    for (let i = 0; i < scriptContent.length; i++) {
      const ch = scriptContent[i];
      const next = scriptContent[i+1];
      
      if (inBlkCmt) {
        if (ch === '*' && next === '/') {
          inBlkCmt = false;
          i++;
        }
        continue;
      }
      if (inCmt) {
        if (ch === '\n') inCmt = false;
        continue;
      }
      if (inStr) {
        if (ch === strChar && scriptContent[i-1] !== '\\') {
          inStr = false;
        }
        continue;
      }
      if (ch === '"' || ch === "'" || ch === '\`') {
        inStr = true;
        strChar = ch;
        continue;
      }
      if (ch === '/' && next === '/') {
        inCmt = true;
        continue;
      }
      if (ch === '/' && next === '*') {
        inBlkCmt = true;
        i++;
        continue;
      }
      if (ch === '{') tempBrace++;
      else if (ch === '}') tempBrace--;
      else if (ch === '(') tempParen++;
      else if (ch === ')') tempParen--;
      else if (ch === '[') tempBracket++;
      else if (ch === ']') tempBracket--;
      
      if (tempBrace < 0) {
        console.log('BRACE NEGATIVE at char ' + i);
        console.log('Context: ' + scriptContent.substring(Math.max(0,i-50), i+50));
        break;
      }
      if (tempParen < 0) {
        console.log('PAREN NEGATIVE at char ' + i);
        console.log('Context: ' + scriptContent.substring(Math.max(0,i-50), i+50));
        break;
      }
      if (tempBracket < 0) {
        console.log('BRACKET NEGATIVE at char ' + i);
        console.log('Context: ' + scriptContent.substring(Math.max(0,i-50), i+50));
        break;
      }
    }
    console.log('Final temp counts - brace:' + tempBrace + ' paren:' + tempParen + ' bracket:' + tempBracket);
  }
}