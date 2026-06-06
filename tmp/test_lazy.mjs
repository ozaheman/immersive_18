import { UniFormatDB } from 'file:///d:/Heman_desktop/Codes/office%20tools/v20-imm/js/uniformat_database.js';

console.log('Initial data size:', UniFormatDB.data.length);

async function runTests() {
    console.log('Fetching A1010.10.CF (expected to be null before loading):', UniFormatDB.get('A1010.10.CF') ? 'Found' : 'Null');
    
    // Trigger lazy loading for section A
    console.log('Triggering load for Section A...');
    await UniFormatDB.ensureSection('A');
    
    // Check if data size increased and we can fetch
    console.log('Data size after loading A:', UniFormatDB.data.length);
    const item = UniFormatDB.get('A1010.10.CF');
    if (item && item.title) {
        console.log('SUCCESS: Successfully loaded item:', item.code, '-', item.title);
    } else {
        console.error('FAILED: Item not found after loading section A');
    }
    
    // Try auto-classify
    await UniFormatDB.ensureSection(['B', 'C']);
    console.log('Data size after loading B and C:', UniFormatDB.data.length);
    const match = UniFormatDB.autoClassify('cast-in-place concrete foundation walls');
    console.log('Auto-classify test:', match ? match.code : 'None');
    
    const powerSearchFound = UniFormatDB.find('exterior walls');
    console.log(`Power Search 'exterior walls' found ${powerSearchFound.length} items`);
    
    process.exit(0);
}

// Give it a moment to initialize the index and then run tests
setTimeout(runTests, 500);
