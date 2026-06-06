const fs = require('fs');
const path = require('path');

const inputPath = path.resolve(__dirname, '../js/uniformat_databasexx.js');
const outputDir = path.resolve(__dirname, '../js/uniformat');

console.log('Reading from:', inputPath);

try {
    if (!fs.existsSync(inputPath)) {
        console.error('Input file does not exist:', inputPath);
        process.exit(1);
    }
    const content = fs.readFileSync(inputPath, 'utf8');
    const startIdx = content.indexOf('const _RAW = [');
    const endIdx = content.lastIndexOf('];'); // Use lastIndexOf to find the end of the array
    
    if (startIdx === -1 || endIdx === -1) {
        console.error('Could not find _RAW array');
        process.exit(1);
    }

    const rawStr = content.substring(startIdx + 12, endIdx + 1); // Extract everything from "[" to "]"
    
    // Using a cleaner way to get the data without eval if possible, but eval is easiest here
    // since it's valid JS.
    const _RAW = new Function(`return ${rawStr}`)();
    console.log('Total items found:', _RAW.length);

    const sections = {
        intro: [], A: [], B: [], C: [], D: [], E: [], F: [], G: [], H: [], Z: []
    };

    _RAW.forEach(item => {
        const code = item.code;
        if (!code) return;
        const first = code[0].toUpperCase();
        if (['1','2','3','4'].includes(first)) {
            sections.intro.push(item);
        } else if (sections[first]) {
            sections[first].push(item);
        } else {
            console.warn('Unknown section for code:', code);
        }
    });

    if (!fs.existsSync(outputDir)) fs.mkdirSync(outputDir, { recursive: true });

    for (const [name, data] of Object.entries(sections)) {
        if (data.length === 0) continue;
        const filePath = path.join(outputDir, `${name}.js`);
        // Use a simple export format
        const fileContent = `export const ${name}Data = ${JSON.stringify(data, null, 2)};`;
        fs.writeFileSync(filePath, fileContent);
        console.log(`Wrote ${filePath} (${data.length} items)`);
    }
    console.log('Success!');
} catch (err) {
    console.error('Error during processing:', err);
    process.exit(1);
}
