var fs = require('fs');
var c = fs.readFileSync('C:/Users/saidu/Documents/agrisathi/agrisathi_1.html', 'utf8');
var scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/g;
var m; var count = 0;
while ((m = scriptRegex.exec(c)) !== null) {
  count++;
  if (count === 3) {
    try {
      new Function(m[1]);
      console.log('Script #3: VALID');
    } catch (e) {
      console.log('Script #3 ERROR: ' + e.message);
    }
  }
}
console.log('Total scripts: ' + count);