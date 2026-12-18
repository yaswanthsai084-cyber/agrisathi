const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\saidu\\Documents\\agrisathi\\frontend\\script3_debug.js', 'utf8');
const lines = content.split('\n');
console.log('Total lines:', lines.length);

// Binary search to find where error starts
let lo = 0, hi = lines.length;
while (lo < hi) {
  const mid = Math.floor((lo + hi) / 2);
  try {
    new Function(lines.slice(0, mid + 1).join('\n'));
    lo = mid + 1;
  } catch(e) {
    hi = mid;
  }
}
console.log('Error around line ' + (lo + 1));
console.log('Line ' + (lo + 1) + ': ' + lines[lo]);
console.log('Line ' + lo + ': ' + lines[lo-1]);