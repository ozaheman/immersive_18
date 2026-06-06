/**
 * BIM SCRIPT: Industrial Warehouse Complex (REWRITTEN & FIXED)
 * ─────────────────────────────────────────────────────────────────────
 * SITE LAYOUT (plan view, all dims metres, Y=0 = finished site level):
 *
 *   ┌──────────────────────────────────────────────────────────┐
 *   │  [Water Tank]  [Substation]                              │  Z=+45
 *   │                                                          │
 *   │         MAIN WAREHOUSE  (60 × 30 m)                      │
 *   │                                                          │
 *   │  [Office Block G+1]          [Generator Room]            │  Z=-20
 *   │                                                          │
 *   │  ══════  TRUCK ROAD / PAVER ══════════════════════════  │  Z=-35
 *   └──────────────────────────────────────────────────────────┘
 *   X: -40 … +40      Z: -45 … +45
 *
 * addPart(taskId, geometry, x, y, z, sx,sy,sz, rx,ry,rz, floorTag, material)
 * ─────────────────────────────────────────────────────────────────────
 * TASK ID MAP
 *   1   Mobilization | 2   Signboard | 3   Demolition | 6   Shoring
 *   8   Tie Beams     | 9   Excavation | 13  Excavation (Footing)
 *   14  Road-base     | 17  Backfilling | 19  PCC Blinding
 *   20  Footings      | 21  Ground Beams | 26  GFS (Slab)
 *   27  Primary Cols  | 28  Primary Rafters | 29  Purlins/Rails
 *   30  Roof Panels   | 31  Skylights | 33  Ridge/Parapet
 *   39  Block Walls   | 40  Cladding | 41  Office Structure
 *   43  Office Fin    | 48  Waterproofing | 64  Warehouse Epoxy
 *   65  Office Tile   | 81  Ext Paint | 100 Substation
 *   101 Gen Room     | 102 Water Tank | 103 Loading Dock
 *   135 Boundary Wall | 138 Fire Hydrant | 140 Paver Road
 *   156 MEP (Main)   | 193 MEP (HVAC)
 * ─────────────────────────────────────────────────────────────────────
 */



// ═══════════════════════════════════════════════════════════════
// SITE & BUILDING DIMENSIONS
// 


 const itemObject = {
    'C_blockwall_gf' : 'B2010',
    'C_blockwall_ff' : 'B2010',
    'C_blockwall_frf' : 'B2010',
    'C_fenceGeo' : 'G2060.20',
    'C_Signboard' : 'G2060.30',
    'C_Demolishing' : '3',
    'C_Shoring' : 'A9030.10',
    'C_Shoring_ibeams' : '8',
    'C_Excavation1' : 'G1070.20',
    'C_Excavation13' : 'G1070.20',
    'C_Excavation2' : 'G1070.20',
    'C_Roadbase' : 'G2010.10',
    'C_pcc' : '19',
    'C_pccwaterproofing' : '48',
    'C_Raft' : 'A2010.60',
    'C_Raftbasement_col_wall' : 'G2060.60',
    'C_Waterproofing_vertical' : '49',
    'C_Backfilling' : 'A9010.10',
    'C_SUPERSTRUCTURE_gf' : '26',
    'C_SUPERSTRUCTURE_ff' : '28',
    'C_SUPERSTRUCTURE_beam_ff' : '29',
    'C_SUPERSTRUCTURE_rf' : '30',
    'C_SUPERSTRUCTURE_parapet' : 'B2010.50',
    'C_SUPERSTRUCTURE_beam_rf' : '41',
    'C_SUPERSTRUCTURE_urf' : '31',
    'C_SUPERSTRUCTURE_beam_urf' : '32',
    'C_SUPERSTRUCTURE_parapet_urf' : 'B2010.50',
    'C_plaster_inn_basement' : 'C301300',
    'C_plaster_inn_gf' : 'C301300',
    'C_plaster_inn_ff' : 'C301300',
    'C_tiles_inn_basement' : '64',
    'C_tiles_inn_gf' : 'C2010.10',
    'C_tiles_inn_ff' : 'C2010.10',
    'C_paint_ext' : 'B101805',
    'C_boundarywall_ext' : '135',
    'C_pool_ext' : '135',
    'C_Paving_ext' : 'G2030.30',
    'C_mep_roof' : '156',
    'C_hvac_roof' : '193'
}; 
 const _defaultGenerateStructure = () => {

const WH_W  = 30;   // Warehouse width  (X)
const WH_L  = 60;   // Warehouse length (Z)
const WH_EH = 4.0;  // Eave height (top of block wall)
const WH_RH = 7.5;  // Ridge height
const WH_X  = 0;    // Warehouse centre X
const WH_Z  = 8;    // Warehouse centre Z

const SITE_W = 90;  // Site boundary width (X)
const SITE_L = 95;  // Site boundary length (Z)

// ═══════════════════════════════════════════════════════════════
// 1. MOBILISATION & ENABLING
// ═══════════════════════════════════════════════════════════════
const hoardGeo = new THREE.BoxGeometry(0.1, 2.4, SITE_L + 2);
addPart(1, hoardGeo,  SITE_W/2, 1.2, 0, 1,1,1, 0,0,0, 'sub', 'steel_pbr');
addPart(1, hoardGeo, -SITE_W/2, 1.2, 0, 1,1,1, 0,0,0, 'sub', 'steel_pbr');
addPart(1, new THREE.BoxGeometry(SITE_W+2, 2.4, 0.1), 0, 1.2, SITE_L/2, 1,1,1, 0,0,0, 'sub', 'steel_pbr');
addPart(1, new THREE.BoxGeometry(SITE_W+2, 2.4, 0.1), 0, 1.2, -SITE_L/2, 1,1,1, 0,0,0, 'sub', 'steel_pbr');

addPart(2, new THREE.BoxGeometry(4, 2.5, 0.1), -35, 3.5, -47, 1,1,1, 0,0,0, 'sub', 'paint');
addPart(3, new THREE.PlaneGeometry(SITE_W, SITE_L), 0, 0.01, 0, 1,1,1, -Math.PI/2,0,0, 'sub', 'ground');

// ═══════════════════════════════════════════════════════════════
// 2. EARTHWORKS & 3. SUBSTRUCTURE
// ═══════════════════════════════════════════════════════════════
addPart(9, new THREE.BoxGeometry(WH_W+2, 0.1, WH_L+2), WH_X, -0.8, WH_Z, 1,1,1, 0,0,0, 'sub', 'ground_pbr');

const colGridX = [-15, -10, -5, 0, 5, 10, 15];
const colGridZ = [-22, -16, -10, -4, 2, 8, 14, 20, 26, 32, 38];

colGridX.forEach(cx => {
    colGridZ.forEach(cz => {
        addPart(13, new THREE.BoxGeometry(1.4, 0.1, 1.4), WH_X + cx, -1.0, WH_Z + cz - 7, 1,1,1, 0,0,0, 'sub', 'ground_pbr');
        addPart(19, new THREE.BoxGeometry(1.3, 0.075, 1.3), WH_X + cx, -0.92, WH_Z + cz - 7, 1,1,1, 0,0,0, 'sub', 'concrete_pbr');
        addPart(20, new THREE.BoxGeometry(1.2, 0.4, 1.2), WH_X + cx, -0.65, WH_Z + cz - 7, 1,1,1, 0,0,0, 'sub', 'concrete_pbr');
        addPart(20, new THREE.BoxGeometry(0.5, 0.4, 0.5), WH_X + cx, -0.25, WH_Z + cz - 7, 1,1,1, 0,0,0, 'sub', 'concrete_pbr');
    });
});

addPart(14, new THREE.BoxGeometry(SITE_W, 0.2, SITE_L), 0, -0.1, 0, 1,1,1, 0,0,0, 'sub', 'ground_pbr');
addPart(21, new THREE.BoxGeometry(0.3, 0.45, WH_L), WH_X, -0.22, WH_Z - 2, 1,1,1, 0,0,0, 'sub', 'concrete_pbr');
addPart(48, new THREE.BoxGeometry(WH_W + 0.5, 0.04, WH_L + 0.5), WH_X, 0.02, WH_Z - 2, 1,1,1, 0,0,0, 'sub', 'bitumen_pbr');
addPart(17, new THREE.BoxGeometry(WH_W + 4, 0.9, WH_L + 4), WH_X, -0.45, WH_Z - 2, 1,1,1, 0,0,0, 'sub', 'ground_pbr');

// ═══════════════════════════════════════════════════════════════
// 4. GROUND FLOOR SLAB
// ═══════════════════════════════════════════════════════════════
addPart(26, new THREE.BoxGeometry(WH_W, 0.15, WH_L), WH_X, 0.075, WH_Z - 2, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
addPart(64, new THREE.BoxGeometry(WH_W - 0.2, 0.02, WH_L - 0.2), WH_X, 0.16, WH_Z - 2, 1,1,1, 0,0,0, 'gf', 'asphalt_pbr');

// ═══════════════════════════════════════════════════════════════
// 5. PED STEEL STRUCTURE — PRIMARY COLUMNS
// ═══════════════════════════════════════════════════════════════
const COL_GEO = new THREE.BoxGeometry(0.25, WH_EH, 0.15);

colGridZ.forEach(cz => {
    const czAbs = WH_Z + cz - 7;
    addPart(27, COL_GEO, WH_X - WH_W/2, WH_EH/2, czAbs, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
    addPart(27, COL_GEO, WH_X + WH_W/2, WH_EH/2, czAbs, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
});

// ═══════════════════════════════════════════════════════════════
// 6. PRIMARY RAFTERS (PED PORTAL FRAME FIXED)
// ═══════════════════════════════════════════════════════════════
const HALF_SPAN = WH_W / 2;
const PITCH_RISE = WH_RH - WH_EH;
const RAFTER_LEN = Math.sqrt(HALF_SPAN * HALF_SPAN + PITCH_RISE * PITCH_RISE);
const PITCH_ANGLE = Math.atan2(PITCH_RISE, HALF_SPAN);

const rafterY = WH_EH + (PITCH_RISE / 2);
const rafterXOff = HALF_SPAN / 2;
const rafterGeo = new THREE.BoxGeometry(0.25, RAFTER_LEN, 0.15); // Fixed: Height is the slope length
const haunchGeo = new THREE.BoxGeometry(0.4, 0.6, 0.3);           // PED Detail

colGridZ.forEach(cz => {
    const czAbs = WH_Z + cz - 7;

    // West rafter leg
    addPart(28, rafterGeo, WH_X - rafterXOff, rafterY, czAbs, 1,1,1, 0, 0, PITCH_ANGLE, 'roof', 'steel_pbr');
    // East rafter leg
    addPart(28, rafterGeo, WH_X + rafterXOff, rafterY, czAbs, 1,1,1, 0, 0, -PITCH_ANGLE, 'roof', 'steel_pbr');

    // PED Haunches at eave
    addPart(28, haunchGeo, WH_X - WH_W/2, WH_EH, czAbs, 1,1,1, 0, 0, PITCH_ANGLE, 'roof', 'steel_pbr');
    addPart(28, haunchGeo, WH_X + WH_W/2, WH_EH, czAbs, 1,1,1, 0, 0, -PITCH_ANGLE, 'roof', 'steel_pbr');
});

// Ridge & Eave Beams
addPart(28, new THREE.BoxGeometry(0.2, 0.25, WH_L), WH_X, WH_RH, WH_Z - 2, 1,1,1, 0,0,0, 'roof', 'steel_pbr');
addPart(28, new THREE.BoxGeometry(0.2, 0.25, WH_L), WH_X - WH_W/2, WH_EH, WH_Z - 2, 1,1,1, 0,0,0, 'roof', 'steel_pbr');
addPart(28, new THREE.BoxGeometry(0.2, 0.25, WH_L), WH_X + WH_W/2, WH_EH, WH_Z - 2, 1,1,1, 0,0,0, 'roof', 'steel_pbr');

// ═══════════════════════════════════════════════════════════════
// 7. PURLINS & SIDE RAILS
// ═══════════════════════════════════════════════════════════════
const PURLIN_GEO = new THREE.BoxGeometry(0.12, 0.08, WH_L);
for (let p = 0; p <= 5; p++) {
    const t = p / 5;
    const px = HALF_SPAN * (1 - t);
    const py = WH_EH + (PITCH_RISE * t);
    addPart(29, PURLIN_GEO, WH_X - px, py, WH_Z - 2, 1,1,1, 0, 0, PITCH_ANGLE, 'roof', 'steel_pbr');
    addPart(29, PURLIN_GEO, WH_X + px, py, WH_Z - 2, 1,1,1, 0, 0, -PITCH_ANGLE, 'roof', 'steel_pbr');
}

// Side Rails
const railHeights = [0.4, 1.2, 2.0, 2.8, 3.6];
railHeights.forEach(rh => {
    addPart(29, new THREE.BoxGeometry(0.1, 0.07, WH_L), WH_X - WH_W/2, rh, WH_Z - 2, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
    addPart(29, new THREE.BoxGeometry(0.1, 0.07, WH_L), WH_X + WH_W/2, rh, WH_Z - 2, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
});

// ═══════════════════════════════════════════════════════════════
// 8. BLOCK WALLS & 9. CLADDING
// ═══════════════════════════════════════════════════════════════
const BW_H = 2.4;
addPart(39, new THREE.BoxGeometry(WH_W, BW_H, 0.2), WH_X, BW_H/2, WH_Z + WH_L/2 - 3, 1,1,1, 0,0,0, 'gf', 'block');
addPart(39, new THREE.BoxGeometry(WH_W, BW_H, 0.2), WH_X, BW_H/2, WH_Z - WH_L/2 + 3, 1,1,1, 0,0,0, 'gf', 'block');
addPart(39, new THREE.BoxGeometry(0.2, BW_H, WH_L), WH_X - WH_W/2, BW_H/2, WH_Z - 2, 1,1,1, 0,0,0, 'gf', 'block');
addPart(39, new THREE.BoxGeometry(0.2, BW_H, WH_L), WH_X + WH_W/2, BW_H/2, WH_Z - 2, 1,1,1, 0,0,0, 'gf', 'block');

// Upper Cladding
const CLAD_H = WH_EH - BW_H;
addPart(40, new THREE.BoxGeometry(0.08, CLAD_H, WH_L), WH_X - WH_W/2, BW_H + CLAD_H/2, WH_Z - 2, 1,1,1, 0,0,0, 'gf', 'cladding_pbr');
addPart(40, new THREE.BoxGeometry(0.08, CLAD_H, WH_L), WH_X + WH_W/2, BW_H + CLAD_H/2, WH_Z - 2, 1,1,1, 0,0,0, 'gf', 'cladding_pbr');

// ═══════════════════════════════════════════════════════════════
// 10. ROOF CLADDING (FIXED)
// ═══════════════════════════════════════════════════════════════
const roofPanelGeo = new THREE.BoxGeometry(0.08, RAFTER_LEN, WH_L); // Fixed: Height is slope length

addPart(30, roofPanelGeo, WH_X - rafterXOff, rafterY, WH_Z - 2, 1,1,1, 0, 0, PITCH_ANGLE, 'roof', 'cladding_pbr');
addPart(30, roofPanelGeo, WH_X + rafterXOff, rafterY, WH_Z - 2, 1,1,1, 0, 0, -PITCH_ANGLE, 'roof', 'cladding_pbr');

// Ridge Cap
addPart(33, new THREE.BoxGeometry(0.6, 0.2, WH_L), WH_X, WH_RH + 0.05, WH_Z - 2, 1,1,1, 0,0,0, 'roof', 'aluminium_pbr');

// ═══════════════════════════════════════════════════════════════
// 11. SKYLIGHTS
// ═══════════════════════════════════════════════════════════════
const skyGeo = new THREE.BoxGeometry(2.4, 0.06, 1.2);
let skyZ = WH_Z - 24;
while (skyZ <= WH_Z + 24) {
    addPart(31, skyGeo, WH_X - 7.5, rafterY, skyZ, 1,1,1, 0, 0, PITCH_ANGLE, 'roof', 'glass_pbr');
    addPart(31, skyGeo, WH_X + 7.5, rafterY, skyZ, 1,1,1, 0, 0, -PITCH_ANGLE, 'roof', 'glass_pbr');
    skyZ += 6;
}

// ═══════════════════════════════════════════════════════════════
// 12. OFFICE BLOCK (G+1)
// ═══════════════════════════════════════════════════════════════
const OFF_X = -28, OFF_Z = -20, OFF_W = 18, OFF_D = 12, OFF_FH = 3.2;

addPart(26, new THREE.BoxGeometry(OFF_W, 0.15, OFF_D), OFF_X, 0.075, OFF_Z, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
addPart(41, new THREE.BoxGeometry(OFF_W, OFF_FH, 0.2), OFF_X, OFF_FH/2, OFF_Z + OFF_D/2, 1,1,1, 0,0,0, 'gf', 'block');
addPart(41, new THREE.BoxGeometry(0.2, OFF_FH, OFF_D), OFF_X - OFF_W/2, OFF_FH/2, OFF_Z, 1,1,1, 0,0,0, 'gf', 'block');

// 1F Slab & Walls
addPart(41, new THREE.BoxGeometry(OFF_W, 0.18, OFF_D), OFF_X, OFF_FH + 0.09, OFF_Z, 1,1,1, 0,0,0, '1', 'concrete_pbr');
addPart(41, new THREE.BoxGeometry(OFF_W, OFF_FH, 0.2), OFF_X, 2*OFF_FH - OFF_FH/2, OFF_Z, 1,1,1, 0,0,0, '1', 'block');

// Office Roof
addPart(41, new THREE.BoxGeometry(OFF_W, 0.18, OFF_D), OFF_X, 2*OFF_FH + 0.09, OFF_Z, 1,1,1, 0,0,0, '1', 'concrete_pbr');

// ═══════════════════════════════════════════════════════════════
// 13-17. UTILITIES & SITE WORKS
// ═══════════════════════════════════════════════════════════════
// Substation
addPart(100, new THREE.BoxGeometry(8, 3.5, 7), 28, 1.75, 32, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');

// Generator
addPart(101, new THREE.BoxGeometry(7, 3, 6), 28, 1.5, 20, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');

// Water Tank
addPart(102, new THREE.BoxGeometry(4, 3, 4), -25, 6.5, 35, 1,1,1, 0,0,0, 'ext', 'mep');

// Truck Road
addPart(140, new THREE.BoxGeometry(SITE_W-4, 0.15, 8), 0, 0.075, -34, 1,1,1, 0,0,0, 'ext', 'paving_pbr');

// Boundary Wall
addPart(135, new THREE.BoxGeometry(SITE_W, 2.5, 0.25), 0, 1.25, SITE_L/2, 1,1,1, 0,0,0, 'ext', 'block');
addPart(135, new THREE.BoxGeometry(SITE_W, 2.5, 0.25), 0, 1.25, -SITE_L/2, 1,1,1, 0,0,0, 'ext', 'block');

// ═══════════════════════════════════════════════════════════════
// 18. MEP SYSTEMS
// ═══════════════════════════════════════════════════════════════
// Sprinklers
addPart(156, new THREE.CylinderGeometry(0.06, 0.06, WH_L, 8), WH_X, WH_RH - 0.3, WH_Z - 2, 1,1,1, 0,0,0, 'roof', 'mep');

// Solar Panels (Office)
for (let sp = -7; sp <= 7; sp += 2) {
    addPart(193, new THREE.BoxGeometry(1.6, 0.05, 1.0), OFF_X + sp, 2*OFF_FH + 0.5, OFF_Z - 3, 1,1,1, -0.3,0,0, '1', 'glass_pbr');
}
};