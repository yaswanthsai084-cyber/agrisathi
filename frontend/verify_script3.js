const fs = require('fs');
const content = fs.readFileSync('C:\\Users\\saidu\\Documents\\agrisathi\\frontend\\agrisathi_1.html', 'utf8');

// Find script #3
const scriptRegex = /<script[^>]*>([\s\S]*?)<\/script>/g;
let match;
let count = 0;
while ((match = scriptRegex.exec(content)) !== null) {
  count++;
  if (count === 3) {
    const scriptContent = match[1];
    try {
      new Function(scriptContent);
      console.log('Script #3: VALID SYNTAX');
    } catch(e) {
      console.log('Script #3 INVALID:', e.message);
    }
    
    // Now let's simulate what happens when script #3 runs
    // The key question: does document.querySelector('.lang-switch button.active') return null?
    // We can't test DOM here, but we can check if the code path is safe
    
    // Check if activeBtn could be null
    const hasActiveBtnCheck = content.includes("var activeBtn = document.querySelector('.lang-switch button.active')");
    console.log('Has activeBtn lookup:', hasActiveBtnCheck);
    
    // Check if there's a null check
    const hasNullCheck = content.includes('activeBtn && activeBtn.textContent');
    console.log('Has null check on activeBtn:', hasNullCheck);
    
    // Check if state.lang uses the safe pattern
    const hasSafeLang = content.includes('(activeBtn && activeBtn.textContent');
    console.log('Has safe lang access:', hasSafeLang);
  }
}