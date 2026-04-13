// modularSchedule.js – Centralised, modular construction tasks

// ----------------------------------------------------------------------
// COMMON TASKS (apply to all projects)
// ----------------------------------------------------------------------
export const COMMON_TASKS = [
  // PRELIMINARIES
  { id: 'CM-001', name: 'Mobilization & Site Setup', duration: 14, floorType: 'prelim', dependencies: [], floor: 'ext', department: 'Site' },
  { id: 'CM-002', name: 'Site Fencing & Signage', duration: 7, floorType: 'prelim', dependencies: ['CM-001'], floor: 'ext', department: 'Site' },
  { id: 'CM-003', name: 'Survey & Setting Out', duration: 5, floorType: 'prelim', dependencies: ['CM-001'], floor: 'ext', department: 'Site' },

  // EARTHWORKS & SUBSTRUCTURE – per level
  { id: 'CM-010', name: 'Excavation (Basement Level)', duration: 20, floorType: 'basement', repeatable: true, dependencies: ['CM-003'], floor: 'sub', department: 'Structural' },
  { id: 'CM-011', name: 'Soil Compaction & PCC', duration: 7, floorType: 'basement', repeatable: true, dependencies: ['CM-010'], floor: 'sub', department: 'Structural' },
  { id: 'CM-012', name: 'Waterproofing (Horizontal)', duration: 5, floorType: 'basement', repeatable: true, dependencies: ['CM-011'], floor: 'sub', department: 'Structural' },
  { id: 'CM-013', name: 'Raft / Mat Foundation', duration: 15, floorType: 'basement', repeatable: true, dependencies: ['CM-012'], floor: 'sub', department: 'Structural' },
  { id: 'CM-014', name: 'Basement Columns & Walls', duration: 12, floorType: 'basement', repeatable: true, dependencies: ['CM-013'], floor: 'sub', department: 'Structural' },
  { id: 'CM-015', name: 'Waterproofing (Vertical)', duration: 5, floorType: 'basement', repeatable: true, dependencies: ['CM-014'], floor: 'sub', department: 'Structural' },
  { id: 'CM-016', name: 'Backfilling', duration: 7, floorType: 'basement', repeatable: false, dependencies: ['CM-015'], floor: 'sub', department: 'Structural' },

  // SUPERSTRUCTURE – per floor
  { id: 'CM-020', name: 'Ground Floor Slab & Columns', duration: 15, floorType: 'ground', repeatable: false, dependencies: ['CM-016'], floor: 'gf', department: 'Structural' },
  { id: 'CM-021', name: 'Podium Floor Slab & Columns', duration: 12, floorType: 'podium', repeatable: true, dependencies: ['CM-020'], floor: 'pod', department: 'Structural' },
  { id: 'CM-022', name: 'Typical Floor Slab & Columns', duration: 7, floorType: 'typical', repeatable: true, dependencies: ['CM-020'], floor: 'typ', department: 'Structural' },
  { id: 'CM-023', name: 'Roof Slab & Parapet', duration: 12, floorType: 'roof', repeatable: false, dependencies: ['CM-022'], floor: 'roof', department: 'Structural' },

  // BLOCKWORK & PLASTER – per floor
  { id: 'CM-030', name: 'Blockwork (Ground Floor)', duration: 10, floorType: 'ground', repeatable: false, dependencies: ['CM-020'], floor: 'gf', department: 'Architectural' },
  { id: 'CM-031', name: 'Blockwork (Podium Floors)', duration: 8, floorType: 'podium', repeatable: true, dependencies: ['CM-021'], floor: 'pod', department: 'Architectural' },
  { id: 'CM-032', name: 'Blockwork (Typical Floors)', duration: 8, floorType: 'typical', repeatable: true, dependencies: ['CM-022'], floor: 'typ', department: 'Architectural' },
  { id: 'CM-033', name: 'Blockwork (Roof)', duration: 5, floorType: 'roof', repeatable: false, dependencies: ['CM-023'], floor: 'roof', department: 'Architectural' },
  { id: 'CM-034', name: 'Internal Plaster (Floor-wise)', duration: 15, floorType: 'finish', repeatable: true, dependencies: ['CM-030', 'CM-031', 'CM-032'], floor: 'all', department: 'Architectural' },

  // MEP – ROUGH-IN (first fix)
  { id: 'CM-040', name: 'MEP Rough‑in (HVAC, Plumbing, Electrical)', duration: 20, floorType: 'finish', repeatable: true, dependencies: ['CM-034'], floor: 'all', department: 'MEP' },

  // FINISHES
  { id: 'CM-050', name: 'Flooring (Tiles / Marble)', duration: 15, floorType: 'finish', repeatable: true, dependencies: ['CM-040'], floor: 'all', department: 'Architectural' },
  { id: 'CM-051', name: 'Painting & Decoration', duration: 12, floorType: 'finish', repeatable: true, dependencies: ['CM-050'], floor: 'all', department: 'Architectural' },
  { id: 'CM-052', name: 'Joinery & Kitchen Installation', duration: 10, floorType: 'finish', repeatable: true, dependencies: ['CM-050'], floor: 'all', department: 'Architectural' },

  // EXTERNAL WORKS
  { id: 'CM-060', name: 'External Finishes (Paint / Cladding)', duration: 20, floorType: 'ext', repeatable: false, dependencies: ['CM-034'], floor: 'ext', department: 'Architectural' },
  { id: 'CM-061', name: 'Boundary Wall & Gate', duration: 15, floorType: 'ext', repeatable: false, dependencies: ['CM-016'], floor: 'ext', department: 'Structural' },
  { id: 'CM-062', name: 'Hardscaping & Paving', duration: 10, floorType: 'ext', repeatable: false, dependencies: ['CM-060'], floor: 'ext', department: 'Architectural' },
  { id: 'CM-063', name: 'Soft Landscaping', duration: 7, floorType: 'ext', repeatable: false, dependencies: ['CM-062'], floor: 'ext', department: 'Architectural' },

  // CLOSEOUT
  { id: 'CM-070', name: 'Testing & Commissioning', duration: 10, floorType: 'finish', repeatable: false, dependencies: ['CM-052', 'CM-063'], floor: 'all', department: 'Submission' },
  { id: 'CM-071', name: 'Authority Inspections', duration: 5, floorType: 'finish', repeatable: false, dependencies: ['CM-070'], floor: 'all', department: 'Submission' },
  { id: 'CM-072', name: 'Final Handover', duration: 0, floorType: 'finish', repeatable: false, dependencies: ['CM-071'], floor: 'all', department: 'Manager' }
];

// ----------------------------------------------------------------------
// WAREHOUSE‑SPECIFIC TASKS (Industrial, Steel Structure)
// ----------------------------------------------------------------------
export const WAREHOUSE_SPECIFIC_TASKS = [
  // Steel Structure (PEB)
  { id: 'WH-001', name: 'Delivery of PEB Steel Structure', duration: 15, floorType: 'prelim', repeatable: false, dependencies: ['CM-001'], floor: 'ext', longLead: true, department: 'Mechanical' },
  { id: 'WH-002', name: 'Steel Erection (Columns & Rafters)', duration: 25, floorType: 'ground', repeatable: false, dependencies: ['CM-016', 'WH-001'], floor: 'steel', department: 'Structural' },
  { id: 'WH-003', name: 'Roof Sheeting & Skylights', duration: 15, floorType: 'ground', repeatable: false, dependencies: ['WH-002'], floor: 'steel', department: 'Architectural' },
  { id: 'WH-004', name: 'Wall Cladding (Sandwich Panels)', duration: 15, floorType: 'ground', repeatable: false, dependencies: ['WH-003'], floor: 'steel', department: 'Architectural' },

  // Industrial Flooring
  { id: 'WH-005', name: 'Slab Prep (Vapor Barrier / Mesh)', duration: 10, floorType: 'ground', repeatable: false, dependencies: ['WH-003'], floor: 'gf', department: 'Structural' },
  { id: 'WH-006', name: 'Industrial Floor Pour (Laser Screed)', duration: 10, floorType: 'ground', repeatable: false, dependencies: ['WH-005'], floor: 'gf', department: 'Structural' },
  { id: 'WH-007', name: 'Floor Curing, Cutting & Sealant', duration: 14, floorType: 'ground', repeatable: false, dependencies: ['WH-006'], floor: 'gf', department: 'Structural' },

  // MEP (Industrial Focus)
  { id: 'WH-008', name: 'Fire Fighting Sprinkler Grid', duration: 30, floorType: 'ground', repeatable: false, dependencies: ['WH-002'], floor: 'roof', department: 'MEP' },
  { id: 'WH-009', name: 'High Bay Lighting Installation', duration: 15, floorType: 'ground', repeatable: false, dependencies: ['WH-008'], floor: 'roof', department: 'MEP' },
  { id: 'WH-010', name: 'Office / Mezzanine Fitout', duration: 40, floorType: 'ground', repeatable: false, dependencies: ['WH-004'], floor: 'mezz', department: 'Architectural' },

  // External (Warehouse Specific)
  { id: 'WH-011', name: 'Loading Dock Levelers Install', duration: 10, floorType: 'ground', repeatable: false, dependencies: ['WH-007'], floor: 'gf', department: 'Mechanical' },
  { id: 'WH-012', name: 'Asphalt & Road Marking', duration: 20, floorType: 'ext', repeatable: false, dependencies: ['CM-063'], floor: 'ext', department: 'Architectural' }
];

// ----------------------------------------------------------------------
// RESIDENTIAL BUILDING‑SPECIFIC TASKS (G+11, from PDF)
// ----------------------------------------------------------------------
export const BUILDING_SPECIFIC_TASKS = [
  // Shop Drawing Submissions (Structural)
  { id: 'B-001', name: 'SD: Roof Overall Layout & Reinforcement', duration: 5, floorType: 'roof', repeatable: false, dependencies: ['CM-023'], floor: 'roof', type: 'submission', department: 'Structural' },
  { id: 'B-002', name: 'SD: Roof & Top Roof Beams Details', duration: 5, floorType: 'roof', repeatable: false, dependencies: ['CM-023'], floor: 'roof', type: 'submission', department: 'Structural' },
  { id: 'B-003', name: 'SD: Typical Floor Beams, Columns & Walls', duration: 7, floorType: 'typical', repeatable: true, dependencies: ['CM-022'], floor: 'typ', type: 'submission', department: 'Structural' },
  
  // Architectural Submissions
  { id: 'B-010', name: 'SD: Door & Window Layout & Schedule', duration: 5, floorType: 'finish', repeatable: true, dependencies: ['CM-034'], floor: 'all', type: 'submission', department: 'Architectural' },
  { id: 'B-011', name: 'SD: Elevation & Details', duration: 5, floorType: 'ext', repeatable: false, dependencies: ['CM-034'], floor: 'ext', type: 'submission', department: 'Architectural' },
  { id: 'B-012', name: 'SD: Finishes Schedules', duration: 5, floorType: 'finish', repeatable: true, dependencies: ['CM-034'], floor: 'all', type: 'submission', department: 'Architectural' },
  
  // MEP Submissions (Mechanical)
  { id: 'B-020', name: 'SD: HVAC & CHW Ground Floor Plan', duration: 7, floorType: 'ground', repeatable: false, dependencies: ['CM-040'], floor: 'gf', type: 'submission', department: 'MEP' },
  { id: 'B-021', name: 'SD: HVAC & CHW Typical Floor Plan', duration: 7, floorType: 'typical', repeatable: true, dependencies: ['CM-040'], floor: 'typ', type: 'submission', department: 'MEP' },
  { id: 'B-022', name: 'SD: LPG Ground Floor Plan', duration: 5, floorType: 'ground', repeatable: false, dependencies: ['CM-040'], floor: 'gf', type: 'submission', department: 'MEP' },

  // Finishes – Porcelain / Graniti Tiles (from PDF page 16)
  { id: 'B-100', name: 'Procurement: Porcelain Tiles (Corridors)', duration: 15, floorType: 'finish', repeatable: true, dependencies: ['CM-040'], floor: 'typ', type: 'procurement', department: 'Tender' },
  { id: 'B-101', name: 'Installation: Porcelain Tiles (Corridors)', duration: 20, floorType: 'finish', repeatable: true, dependencies: ['B-100'], floor: 'typ', department: 'Architectural' },
  { id: 'B-102', name: 'Procurement: Porcelain Tiles (Apartments & Baths)', duration: 15, floorType: 'finish', repeatable: true, dependencies: ['CM-040'], floor: 'typ', type: 'procurement', department: 'Tender' },
  { id: 'B-103', name: 'Installation: Porcelain Tiles (Apartments & Baths)', duration: 25, floorType: 'finish', repeatable: true, dependencies: ['B-102'], floor: 'typ', department: 'Architectural' },
  { id: 'B-104', name: 'Procurement: Vitrified Tiles (Terraces & Balconies)', duration: 10, floorType: 'finish', repeatable: true, dependencies: ['CM-040'], floor: 'gf', type: 'procurement', department: 'Tender' },
  { id: 'B-105', name: 'Installation: Vitrified Tiles (Terraces & Balconies)', duration: 15, floorType: 'finish', repeatable: true, dependencies: ['B-104'], floor: 'gf', department: 'Architectural' },

  // Soft Rubber Flooring
  { id: 'B-110', name: 'Procurement: Soft Rubber Flooring (Gym / Play Area)', duration: 10, floorType: 'ground', repeatable: false, dependencies: ['CM-040'], floor: 'gf', type: 'procurement', department: 'Tender' },
  { id: 'B-111', name: 'Installation: Soft Rubber Flooring (Gym / Play Area)', duration: 12, floorType: 'ground', repeatable: false, dependencies: ['B-110'], floor: 'gf', department: 'Architectural' },

  // Mosaic / Ceramic Wall Tiles
  { id: 'B-120', name: 'Procurement: Anti‑Slip Mosaic Tiles (Steps & Staircases)', duration: 10, floorType: 'finish', repeatable: true, dependencies: ['CM-040'], floor: 'all', type: 'procurement', department: 'Tender' },
  { id: 'B-121', name: 'Installation: Anti‑Slip Mosaic Tiles', duration: 15, floorType: 'finish', repeatable: true, dependencies: ['B-120'], floor: 'all', department: 'Architectural' },
  { id: 'B-122', name: 'Procurement: Glazed Ceramic Tiles (Garbage / Pump Room)', duration: 8, floorType: 'ground', repeatable: false, dependencies: ['CM-040'], floor: 'gf', type: 'procurement', department: 'Tender' },
  { id: 'B-123', name: 'Installation: Glazed Ceramic Tiles', duration: 10, floorType: 'ground', repeatable: false, dependencies: ['B-122'], floor: 'gf', department: 'Architectural' }
];

// ----------------------------------------------------------------------
// VILLA‑SPECIFIC TASKS (High‑end Residential)
// ----------------------------------------------------------------------
export const VILLA_SPECIFIC_TASKS = [
  { id: 'VL-001', name: 'Swimming Pool Construction', duration: 60, floorType: 'ext', repeatable: false, dependencies: ['CM-016'], floor: 'ext', department: 'Structural' },
  { id: 'VL-002', name: 'External GRC / Cladding', duration: 45, floorType: 'ext', repeatable: false, dependencies: ['CM-034'], floor: 'ext', department: 'Architectural' },
  { id: 'VL-003', name: 'Landscape & Hardscape (including pool deck)', duration: 30, floorType: 'ext', repeatable: false, dependencies: ['VL-001', 'CM-062'], floor: 'ext', department: 'Architectural' },
  { id: 'VL-004', name: 'High‑end Joinery & Custom Furniture', duration: 35, floorType: 'finish', repeatable: true, dependencies: ['CM-050'], floor: 'all', department: 'Architectural' },
  { id: 'VL-005', name: 'Water Tank & Pump Room (Roof)', duration: 15, floorType: 'roof', repeatable: false, dependencies: ['CM-023'], floor: 'roof', department: 'MEP' }
];

// ----------------------------------------------------------------------
// TOWER‑SPECIFIC TASKS (High‑rise, deep foundations, curtain wall)
// ----------------------------------------------------------------------
export const TOWER_SPECIFIC_TASKS = [
  { id: 'TW-001', name: 'Test Piles & Load Testing', duration: 25, floorType: 'prelim', repeatable: false, dependencies: ['CM-001'], floor: 'sub', department: 'Structural' },
  { id: 'TW-002', name: 'Production Piling', duration: 60, floorType: 'prelim', repeatable: false, dependencies: ['TW-001'], floor: 'sub', department: 'Structural' },
  { id: 'TW-003', name: 'Thick Raft Foundation', duration: 30, floorType: 'basement', repeatable: false, dependencies: ['TW-002'], floor: 'sub', department: 'Structural' },
  { id: 'TW-004', name: 'Core Wall Construction (Slipform / Jumpform)', duration: 200, floorType: 'typical', repeatable: true, dependencies: ['TW-003'], floor: 'tower', department: 'Structural' },
  { id: 'TW-005', name: 'Post‑Tensioned Slabs (Floor Cycle)', duration: 180, floorType: 'typical', repeatable: true, dependencies: ['TW-004'], floor: 'tower', department: 'Structural' },
  { id: 'TW-006', name: 'Curtain Wall Installation', duration: 150, floorType: 'ext', repeatable: false, dependencies: ['TW-005'], floor: 'ext', department: 'Architectural' },
  { id: 'TW-007', name: 'Elevator Installation', duration: 80, floorType: 'typical', repeatable: true, dependencies: ['TW-005'], floor: 'tower', department: 'Mechanical' },
  { id: 'TW-008', name: 'Chiller Lifting & Roof Plant', duration: 30, floorType: 'roof', repeatable: false, dependencies: ['TW-005'], floor: 'roof', department: 'MEP' },
  { id: 'TW-009', name: 'Dismantle Tower Crane', duration: 20, floorType: 'roof', repeatable: false, dependencies: ['TW-008'], floor: 'roof', department: 'Site' }
];

/**
 * Helper to combine common and specific tasks
 */
export function getFullSchedule(type = 'villa') {
  const specificMap = {
    'warehouse': WAREHOUSE_SPECIFIC_TASKS,
    'building': BUILDING_SPECIFIC_TASKS,
    'villa': VILLA_SPECIFIC_TASKS,
    'tower': TOWER_SPECIFIC_TASKS
  };
  return [...COMMON_TASKS, ...(specificMap[type.toLowerCase()] || [])];
}

// ----------------------------------------------------------------------
// EXPORT TO GLOBAL (for compatibility)
// ----------------------------------------------------------------------
globalThis.COMMON_TASKS = COMMON_TASKS;
globalThis.WAREHOUSE_SPECIFIC_TASKS = WAREHOUSE_SPECIFIC_TASKS;
globalThis.BUILDING_SPECIFIC_TASKS = BUILDING_SPECIFIC_TASKS;
globalThis.VILLA_SPECIFIC_TASKS = VILLA_SPECIFIC_TASKS;
globalThis.TOWER_SPECIFIC_TASKS = TOWER_SPECIFIC_TASKS;
globalThis.getFullSchedule = getFullSchedule;
