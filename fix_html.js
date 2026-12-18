var fs = require('fs');
var path = 'C:/Users/saidu/Documents/agrisathi/agrisathi_1.html';
var c = fs.readFileSync(path, 'utf8');

// Find the problematic section starting from "// ---------- Schedule Selection UI ----------\n"
var startMarker = '// ---------- Schedule Selection UI ----------\\n';
var startIdx = c.indexOf(startMarker);
if (startIdx === -1) {
  console.log('Start marker not found');
  process.exit(1);
}

// Find where the schedule selection code ends (at "function renderChoiceStep")
var endMarker = 'function renderChoiceStep';
var endIdx = c.indexOf(endMarker, startIdx);
if (endIdx === -1) {
  console.log('End marker not found');
  process.exit(1);
}

// Extract the problematic block
var block = c.substring(startIdx, endIdx);

// Replace literal \\n with actual newlines, but only within this block
// The literal \\n in the file is actually two characters: backslash + n
var fixedBlock = block.replace(/\\n/g, '\n');

// Reconstruct the file
var newContent = c.substring(0, startIdx) + fixedBlock + c.substring(endIdx);
fs.writeFileSync(path, newContent);
console.log('Fixed schedule selection UI section');