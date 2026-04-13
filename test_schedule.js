import { generateBuildingSchedule, generateTowerSchedule, generateWarehouseComplexSchedule, generateVillaGroupSchedule } from './js/scheduleGenerator.js';

console.log("--- Building Schedule (2B+G+2P+11+R) ---");
const bSchedule = generateBuildingSchedule('2B+G+2P+11+R');
console.log(`Total Tasks: ${bSchedule.length}`);
console.log(`Sample Tasks:`, bSchedule.slice(0, 5).map(t => ({ id: t.id, name: t.name, floor: t.floor })));

console.log("\n--- Tower Schedule (5B+G+M+52+R) ---");
const tSchedule = generateTowerSchedule('5B+G+M+52+R');
console.log(`Total Tasks: ${tSchedule.length}`);
console.log(`Sample Tasks:`, tSchedule.slice(-5).map(t => ({ id: t.id, name: t.name, floor: t.floor })));

console.log("\n--- Warehouse Complex (5 warehouses + office) ---");
const wSchedule = generateWarehouseComplexSchedule({ count: 5, hasOffice: true });
console.log(`Total Tasks: ${wSchedule.length}`);

console.log("\n--- Villa Group (198 villas) ---");
const vSchedule = generateVillaGroupSchedule({ 
    total: 198, 
    types: { A: 72, B: 32, C: 94 } 
});
console.log(`Total Tasks: ${vSchedule.length}`);
