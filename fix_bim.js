const fs = require('fs');
let code = fs.readFileSync('js/bim_viewer.js', 'utf8');
let lines = code.split(/\r?\n/);
// lines 1767 to 1774 correspond to indices 1766 to 1773
lines.splice(1766, 8, '                 try {', '                let codeToRun = processedCode;');
fs.writeFileSync('js/bim_viewer.js', lines.join('\n'));
console.log('Fixed bim_viewer.js');
