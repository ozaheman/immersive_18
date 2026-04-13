const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'site_index.html');
let content = fs.readFileSync(filePath, 'utf8');

const tabs = {
    'rfi': 'rfi-tab',
    'mom': 'mom-tab',
    'snag': 'snags-tab',
    'material': 'materials-tab',
    'bulletin': 'bulletins-tab',
    'noc': 'noc-tracker-tab',
    'long-lead': 'long-lead-items-tab',
    'letter': 'letter-management-tab',
    'payment': 'payments-tab',
    'inventory': 'inventory-tab'
};

for (const [moduleName, tabId] of Object.entries(tabs)) {
    const tabRegex = new RegExp(`(<div id="${tabId}"[^>]*>[\\s\\S]*?<div class="tab-controls"[^>]*>)`, 'i');
    const checkboxHtml = `\n                        <label class="archive-toggle-label" style="display:flex; align-items:center; gap:5px; margin-left:auto; order:99; background: #f8f9fa; padding: 4px 8px; border-radius: 4px; border: 1px solid #ddd; font-size: 0.85em;"><input type="checkbox" id="${moduleName}-show-archived" class="show-archived-checkbox"> Show Archived</label>`;
    
    // We want to avoid adding it multiple times if this script is re-run
    if (content.match(new RegExp(`id="${moduleName}-show-archived"`))) {
        console.log(`Checkbox for ${moduleName} already exists.`);
        continue;
    }

    if (tabRegex.test(content)) {
        content = content.replace(tabRegex, `$1${checkboxHtml}`);
        console.log(`Added checkbox to ${moduleName}`);
    } else {
        console.log(`Could not find tab-controls in ${tabId}`);
    }
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('Done modifying site_index.html');
