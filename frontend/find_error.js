const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\saidu\\Documents\\agrisathi\\frontend\\agrisathi_1.html', 'utf8');

const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/g;
let match;
let count = 0;
while ((match = scriptRegex.exec(content)) !== null) {
  count++;
  if (count === 3) {
    const scriptContent = match[1];
    
    // Write to a temp file for easier debugging
    fs.writeFileSync('C:/Users/saidu/Documents/agrisathi/frontend/script3.js', scriptContent);
    
    // Try parsing with acorn-like approach - just catch the first error
    try {
      new Function(scriptContent);
      console.log('VALID');
    } catch(e) {
      console.log('ERROR: ' + e.message);
      console.log('Error at position:', e.message);
      
      // Try to find the line number
      const lines = scriptContent.split('\n');
      // Binary search
      let lo = 0, hi = lines.length;
      while (lo < hi) {
        const mid = Math.floor((lo + hi) / 2);
        try {
          new Function(lines.slice(0, mid + 1).join('\n'));
          lo = mid + 1;
        } catch(e2) {
          hi = mid;
        }
      }
      console.log('Error around line ' + (lo + 1) + ' (1-indexed):');
      console.log('Line content: ' + lines[lo]);
      
      // Show surrounding lines
      for (let i = Math.max(0, lo - 3); i <= Math.min(lines.length - 1, lo + 3); i++) {
        console.log((i + 1) + ': ' + lines[i]);
      }
    }
  }
}