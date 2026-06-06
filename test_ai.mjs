import fs from 'fs';
import { UniFormatDB } from 'file:///d:/Heman_desktop/Codes/office%20tools/v20-imm/js/uniformat_database.js';

const queries = [
    "Preliminaries (Mobilization",
    "Back filling",
    "Disposal",
    "Slab on Grade & Basement slab",
    "External Steps",
    "A/C Foundation",
    "GRP lining for Water Tanks",
    "Thermal Insulated Roofing System",
    "Wet Area Waterproofing",
    "Porcelain Tiles only fixing (3000x1350mm)",
    "Plaster for Internal Walls",
    "Plumbing & Drainage System",
    "Electrical work complete",
    "Boundary Wall Construction",
    "Builders works"
];

const scheduleTasks = [
    "Mobilization & Site Setup",
    "Roof Slab & Parapet (Roof)",
    "Blockwork (Roof)",
    "Internal Plaster (Floor-wise) (Basement 5)",
    "MEP Rough‑in (HVAC, Plumbing, Electrical) (Basement 5)"
];

const output = [];

for (const q of queries) {
    const res = UniFormatDB.find(q, { limit: 1 });
    output.push({ type: 'BOQ', query: q, match: res.length > 0 ? res[0] : null });
}

for (const q of scheduleTasks) {
    const res = UniFormatDB.find(q, { limit: 1 });
    output.push({ type: 'TASK', query: q, match: res.length > 0 ? res[0] : null });
}

fs.writeFileSync('output.json', JSON.stringify(output, null, 2));
