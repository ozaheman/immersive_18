const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'site_index.html');
let content = fs.readFileSync(filePath, 'utf8');

const searchTabs = {
    'bulletin': { tabId: 'bulletins-tab', placeholder: 'Search bulletins...' },
    'long-lead': { tabId: 'long-lead-items-tab', placeholder: 'Search long lead items...' },
    'snag': { tabId: 'snags-tab', placeholder: 'Search snags...' },
    'payment': { tabId: 'payments-tab', placeholder: 'Search payments...' }
};

for (const [moduleName, details] of Object.entries(searchTabs)) {
    const inputId = `${moduleName}-search-input`;
    if (content.includes(`id="${inputId}"`)) {
        console.log(`Search input for ${moduleName} already exists.`);
        continue;
    }
    
    // Look for <div class="tab-controls"> inside the tab
    // Because HTML could be formatted arbitrarily, we find the tab content div first
    const tabRegex = new RegExp(`(<div id="${details.tabId}"[^>]*>[\\s\\S]*?<div class="tab-controls"[^>]*>)`, 'i');
    
    // Some tabs might not have a tab-controls. If so, we create one just after the tab start.
    // Assuming they all have tab-controls because we added checkboxes there.
    if (tabRegex.test(content)) {
        const searchHtml = `\n                        <input type="text" id="${inputId}" class="search-input" placeholder="${details.placeholder}">`;
        content = content.replace(tabRegex, `$1${searchHtml}`);
        console.log(`Added search input to ${moduleName}`);
    } else {
        console.log(`Could not find tab-controls in ${details.tabId}`);
    }
}

fs.writeFileSync(filePath, content, 'utf8');
console.log('Done mapping search inputs.');
