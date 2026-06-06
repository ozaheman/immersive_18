/**
 * BIM SCRIPT: Residential / Mixed-Use Building  —  B + G + 11 Floors + Roof
 * Features: Basement Parking | Ground (Lobby + Warehouse/Store) |
 *           Floors 1-11 (Typical Apartments) | Roof (Gym + Plant Room + Terrace)
 *
 * addPart(taskId, geometry, x, y, z, sx, sy, sz, rx, ry, rz, floorTag, material)
 * Floor tags: 'sub' | 'gf' | '1'..'11' | 'roof' | 'upper_roof' | 'ext'
 * Materials available: concrete_pbr, steel_pbr, block, plaster, paint, glass_pbr,
 *   ground_pbr, mep, steel, aluminium_pbr, water, paving_pbr, tile_pbr, wood,
 *   cladding_pbr, insulation, gypsumBoard, ceilingTile, asphalt_pbr, rubber, ground
 */
 

    const itemObject = {
    'C_Retaining_wall_gf' : 'A2020',
    'C_blockwall_gf' : 'B2010',
    'C_blockwall_ff' : 'B2010',
    'C_blockwall_rf' : 'B2010',
    'C_Boundary_wall_ext' : 'G20',
    'C_Boundary_Gate_ext' : 'G204001',
    'C_Site_Paving_Pedestrian_ext' : 'G2030',
    'C_Site_Paving_Roadways_ext' : 'G2010',
    'C_Site_Visitor_Parking_ext' : 'G2020',
    'C_Site_Landscaping_strip_ext' : 'G2050',
    'C_Site_Main_building_entrance_canopy_steel + glass_ext' : 'B1023',
    'C_Curtain_multistoried' : 'B2010',
    'C_storefront' : 'B2020',
    'C_Interior_glaze_partition' : 'C3010',
    'C_fenceGeo' : 'G2060.20',
    'C_Signboard' : 'G2060.30',
    'C_Demolishing' : 'G10',
    'C_Shoring' : 'A1020.10',
    'C_Shoring_Secant_pile' : 'A1020',
    'C_Shoring_ibeams' : 'A2013',
    'C_Shoring_Tile_Beams' : 'A1022',
    'C_Shoring_Pilecap' : 'A1012',
    'C_Excavation1' : 'G1070.20',
    'C_Excavation13' : 'G1070.20',
    'C_Excavation2' : 'G1070.20',
    'C_Backfill' : 'A9010.10',
    'C_Roadbase' : 'G2010.10',
    'C_Pcc' : 'A103030',
    'C_pccwaterproofing' : 'A2022',
    'C_Basement_Foundation_Walls_Below_Grade' : 'A2022',
    'C_Slab_on_Grade_Ground_Floor' : 'A1030',
    'C_Elevated_Slab_Parking_Structure_Traffic Bearing' : 'C3022',
    'C_Roof_Terrace_Roof_Covering_' : 'B3010',
    'C_Raft' : 'A2010.60',
    'C_Basement_transfer_slab' : 'A2010.60',
    'C_Raftbasement_col_wall' : 'G2060.60',
    'C_Waterproofing_vertical' : 'A202000',
    'C_Basement_Ramp' : 'B101400',
    'C_Slab_on_grade' : 'A40',
    'C_GF_Slab' : 'A1030',
    'C_FF_Slab' : 'B1010',
    'C_RF_Slab' : 'B20',
    'C_RF_Comboroof' : 'B30',
    'C_RF_waterproofing' : 'B3010',
    'C_Parapet' : 'B2010',
    'C_finished_flooring_Slab' : 'C3020',
    'C_finished_Rubber_Tile_flooring_Slab' : 'E1030.10',
    'C_Backfilling' : 'A9010.10',
    'C_Basement_Column' : 'A1012',
    'C_Basement_Beam' : 'A1022',
    'C_Ground_Floor_Beam' : 'B1010',
    'C_Ground_Floor_Column' : 'B1010',
    'C_First_Floor_Beam' : 'B1010',
    'C_First_Floor_Column' : 'B1010',
    'C_Roof_Floor_Beam' : 'B1020',
    'C_Roof_Floor_Column' : 'B1020',
    
    'C_SUPERSTRUCTURE_gf' : 'B1010',
    'C_SUPERSTRUCTURE_ff' : 'B1010',
    'C_SUPERSTRUCTURE_beam_ff' : 'B1010',
    'C_SUPERSTRUCTURE_rf' : 'B1020',
    'C_SUPERSTRUCTURE_parapet' : 'B2010.50',
    'C_SUPERSTRUCTURE_beam_rf' : 'B1020',
    'C_SUPERSTRUCTURE_urf' : 'B1020',
    'C_SUPERSTRUCTURE_beam_urf' : 'B1020',
    'C_SUPERSTRUCTURE_parapet_urf' : 'B2010.50',
    'C_plaster_inn_basement' : 'C301300',
    'C_plaster_inn_gf' : 'C301300',
    'C_plaster_inn_ff' : 'C301300',
    'C_glazed_curtain_wall' : 'B202500',
    'C_Doors_swing_type' : 'C1030.10',
    'C_Exterior_Windows' : 'B202000',
    'C_Lobby_reception_desk' : 'C103902',
    'C_Warehouse_Reck' : 'C103902',
    'C_Lobby_floor_granite' : 'C302502',
    'C_Lobby_floor_industrial_epoxy' : 'C2030.70',
    'C_Warehouse_floor_Dock_Door' : 'C302502',
    'C_Lobby_ceiling_finishing' : 'C303000',
    'C_internal_dividing_wall' : 'C101000',
    'C_internal_dividing_wall_core' : 'C101000',
    'C_tiles_inn_basement' : 'C2010.10',
    'C_tiles_inn_gf' : 'C2010.10',
    'C_tiles_inn_ff' : 'C2010.10',
    'C_paint_ext' : 'B101805',
    'C_boundarywall_ext' : '135',
    'C_pool_ext' : 'E2010',
    'C_Pergola_ext' : 'E2010',
    'C_Pool_Waterproofing_Coating_ext' : 'C3020',
    'C_Pool_Wall_Floor_Tiles_ext' : 'C3010',
    'C_Pool_Structure_Equipment' : 'G2020',
    
    'C_pool_rood_deck_balcony' : 'B1020',
    'C_pool_ext' : '135',
    'C_Paving_ext' : 'G2030.30',
    'C_mep_roof' : 'G205800',
    'C_mep_Chillers_Cooling_Systems' : 'D3030',
    'C_mep_Boilers_Heating_Systems' : 'D3020',
    'C_mep_Pumps_Piping' : 'D3040',
     'C_mep_Drives_Controls_VFDs' : 'D3090',
     'C_mep_Ventilation_Air Side' : 'D3060',
     'C_mep_Fire_Pump_Electric' : 'D401202',
     'C_mep_Fire_Alarm_Control_Panel' : 'D503704',
     'C_mep_LV_panel_MCC' : 'D5010',
     'C_mep_PLUMBING' : 'D20',
     'C_mep_Plumbing_Fixtures' : 'D2010',
     'C_mep_Overhead_tank' : 'D2010',
     'C_mep_Fire_hose' : 'D4024',
     'C_mep_Diesel_generator' : 'D5010',
'C_mep_substation_LV_Room' : 'D5010',
'C_mep_Under_ground_tank' : 'D2010',
'C_mep_Electrical_Trench' : 'A1034',       
    'C_hvac_roof' : '193'
}; 
//addPart(itemObject['C_Signboard'],
 const _defaultGenerateStructure = () => {
buildingElements = {};

// =============================================================
// xxSHARED GEOMETRY DEFINITIONS (reused across floors)
// =============================================================
const colGeo        = new THREE.BoxGeometry(0.6, 3.5, 0.6);   // typical column  h=3.5m
const slimColGeo    = new THREE.BoxGeometry(0.5, 3.5, 0.5);   // slim column
const beamGeo       = new THREE.BoxGeometry(0.4, 0.5, 16);    // long beam X-dir
const beamGeoT      = new THREE.BoxGeometry(16, 0.5, 0.4);    // long beam Z-dir
const wallLongGeo   = new THREE.BoxGeometry(16, 3.2, 0.25);   // long blockwall
const wallShortGeo  = new THREE.BoxGeometry(8,  3.2, 0.25);   // short blockwall
const windowGeo     = new THREE.BoxGeometry(2.4, 1.8, 0.08);  // window unit
const doorGeo       = new THREE.BoxGeometry(1.0, 2.2, 0.08);  // door leaf
const acUnitGeo     = new THREE.BoxGeometry(0.9, 0.6, 0.45);  // AC condensing unit
const riserGeo      = new THREE.CylinderGeometry(0.15, 0.15, 3.5, 8); // MEP riser pipe

// Column grid positions (4 × 4 grid at ±4m, ±8m in X and Z)
const colGrid = [
    [-8,-8], [-8,-4], [-8, 0], [-8, 4], [-8, 8],
    [-4,-8], [-4,-4], [-4, 0], [-4, 4], [-4, 8],
    [ 0,-8], [ 0,-4], [ 0, 0], [ 0, 4], [ 0, 8],
    [ 4,-8], [ 4,-4], [ 4, 0], [ 4, 4], [ 4, 8],
    [ 8,-8], [ 8,-4], [ 8, 0], [ 8, 4], [ 8, 8],
];

// =============================================================
// HELPER: draw a full floor's columns at a given y-centre
// =============================================================
function addColumns(taskId, yCenter, floorTag, geo) {
    geo = geo || colGeo;
    colGrid.forEach(([x, z]) => {
        addPart(taskId, geo, x, yCenter, z, 1,1,1, 0,0,0, floorTag, 'concrete_pbr');
    });
}

// =============================================================
// HELPER: draw four perimeter blockwalls for one floor
// =============================================================
function addPerimeterWalls(taskId, yCenter, floorTag, mat) {
    mat = mat || 'block';
    // Front & Back (Z faces) — length 16m
    addPart(taskId, wallLongGeo, 0, yCenter,  8.1, 1,1,1, 0,0,0,         floorTag, mat);
    addPart(taskId, wallLongGeo, 0, yCenter, -8.1, 1,1,1, 0,0,0,         floorTag, mat);
    // Left & Right (X faces) — length 16m rotated 90°
    addPart(taskId, wallLongGeo, -8.1, yCenter, 0, 1,1,1, 0,Math.PI/2,0, floorTag, mat);
    addPart(taskId, wallLongGeo,  8.1, yCenter, 0, 1,1,1, 0,Math.PI/2,0, floorTag, mat);
}

// =============================================================
// HELPER: draw windows on all four sides for one floor
// =============================================================
function addWindows(taskId, yCenter, floorTag) {
    // Each face gets 3 evenly spaced windows
    [-4, 0, 4].forEach(offset => {
        addPart(taskId, windowGeo, offset, yCenter+0.5,  8.16, 1,1,1, 0,0,0,         floorTag, 'glass_pbr');
        addPart(taskId, windowGeo, offset, yCenter+0.5, -8.16, 1,1,1, 0,0,0,         floorTag, 'glass_pbr');
        addPart(taskId, windowGeo, -8.16, yCenter+0.5, offset, 1,1,1, 0,Math.PI/2,0, floorTag, 'glass_pbr');
        addPart(taskId, windowGeo,  8.16, yCenter+0.5, offset, 1,1,1, 0,Math.PI/2,0, floorTag, 'glass_pbr');
    });
}

// =============================================================
// FLOOR VERTICAL LAYOUT (all dims in metres, Y = 0 is site datum)
//   Basement slab top  = -3.0
//   GF slab top        =  0.0
//   Floor 1 slab top   =  3.2
//   Floor N slab top   =  N × 3.2
//   Roof slab top      =  12 × 3.2 = 38.4
// =============================================================
const FLOOR_H  = 3.2;   // storey height
const B_DEPTH  = -3.5;  // basement floor slab centre Y

// ─────────────────────────────────────────────────────────────
// 1. MOBILIZATION & ENABLING
// ─────────────────────────────────────────────────────────────
// Site Fencing (perimeter of 40 × 40 m plot)
const fenceGeo = new THREE.BoxGeometry(0.12, 2.2, 44);
addPart(itemObject['C_fenceGeo'], fenceGeo,  21, 1.1, 0, 1,1,1, 0,0,0,         'sub', 'steel_pbr'); // East
addPart(itemObject['C_fenceGeo'], fenceGeo, -21, 1.1, 0, 1,1,1, 0,0,0,         'sub', 'steel_pbr'); // West
addPart(itemObject['C_fenceGeo'], fenceGeo, 0, 1.1,  21, 1,1,1, 0,Math.PI/2,0, 'sub', 'steel_pbr'); // North
addPart(itemObject['C_fenceGeo'], fenceGeo, 0, 1.1, -21, 1,1,1, 0,Math.PI/2,0, 'sub', 'steel_pbr'); // South

// Signboard
addPart(itemObject['C_Signboard'], new THREE.BoxGeometry(3, 2, 0.1), -18, 3.2, -21, 1,1,1, 0,0,0, 'sub', 'paint');

// Ground clearing (demolition layer)
addPart(itemObject['C_Demolishing'], new THREE.PlaneGeometry(42, 42), 0, 0.05, 0, 1,1,1, -Math.PI/2,0,0, 'sub', 'ground');

// ─────────────────────────────────────────────────────────────
// 2. SHORING & EARTHWORKS
// ─────────────────────────────────────────────────────────────
// Shoring piles (perimeter at 3 m centres)
const pileGeo = new THREE.CylinderGeometry(0.25, 0.25, 7, 10);
for (let i = -10; i <= 10; i += 3) {
    addPart(itemObject['C_Shoring'], pileGeo,  12, -3.5, i, 1,1,1, 0,0,0, 'sub', 'concrete_pbr');
    addPart(itemObject['C_Shoring'], pileGeo, -12, -3.5, i, 1,1,1, 0,0,0, 'sub', 'concrete_pbr');
    addPart(itemObject['C_Shoring'], pileGeo, i, -3.5,  12, 1,1,1, 0,0,0, 'sub', 'concrete_pbr');
    addPart(itemObject['C_Shoring'], pileGeo, i, -3.5, -12, 1,1,1, 0,0,0, 'sub', 'concrete_pbr');
}
// Shoring I-Beams (waling beams)
const walerGeo = new THREE.BoxGeometry(26, 0.4, 0.35);
addPart(itemObject['C_Shoring_ibeams'], walerGeo, 0, -1.2,  11.85, 1,1,1, 0,0,0, 'sub', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], walerGeo, 0, -1.2, -11.85, 1,1,1, 0,0,0, 'sub', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], walerGeo, 0, -3.0,  11.85, 1,1,1, 0,0,0, 'sub', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], walerGeo, 0, -3.0, -11.85, 1,1,1, 0,0,0, 'sub', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], new THREE.BoxGeometry(0.35, 0.4, 26), 11.85, -1.2, 0, 1,1,1, 0,0,0, 'sub', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], new THREE.BoxGeometry(0.35, 0.4, 26),-11.85, -1.2, 0, 1,1,1, 0,0,0, 'sub', 'steel_pbr');

// Excavation layers
addPart(itemObject['C_Excavation1'],  new THREE.BoxGeometry(26, 0.1, 26), 0, -1.8, 0, 1,1,1, 0,0,0, 'sub', 'ground_pbr'); // Level 1 cut
addPart(itemObject['C_Excavation13'], new THREE.BoxGeometry(22, 0.1, 22), 0, -3.4, 0, 1,1,1, 0,0,0, 'sub', 'ground_pbr'); // Raft level
addPart(itemObject['C_Excavation2'], new THREE.BoxGeometry(22, 0.2, 22), 0, -3.3, 0, 1,1,1, 0,0,0, 'sub', 'ground_pbr'); // Compacted road-base

// ─────────────────────────────────────────────────────────────
// 3. SUBSTRUCTURE — Foundation & Basement
// ─────────────────────────────────────────────────────────────
// PCC blinding (75 mm)
addPart(itemObject['C_Pcc'], new THREE.BoxGeometry(21, 0.075, 21), 0, -3.25, 0, 1,1,1, 0,0,0, 'sub', 'concrete_pbr');
// Horizontal waterproofing membrane
addPart(itemObject['C_Pcc'], new THREE.BoxGeometry(21, 0.04, 21), 0, -3.17, 0, 1,1,1, 0,0,0, 'sub', 'steel_pbr');
// Raft foundation (500 mm thick)
addPart(itemObject['C_Raft'], new THREE.BoxGeometry(20, 0.5, 20), 0, -2.9, 0, 1,1,1, 0,0,0, 'sub', 'concrete_pbr');

// Basement retaining walls (4 sides, h=3.5m)
const retWallH = new THREE.BoxGeometry(20, 3.5, 0.35);
addPart(itemObject['C_Raftbasement_col_wall'], retWallH,  0, B_DEPTH, -10.2, 1,1,1, 0,0,0,         'sub', 'concrete_pbr'); // South
addPart(itemObject['C_Raftbasement_col_wall'],  retWallH,  0, B_DEPTH,  10.2, 1,1,1, 0,0,0,         'sub', 'concrete_pbr'); // North
addPart(itemObject['C_Raftbasement_col_wall'],  retWallH, -10.2, B_DEPTH, 0,  1,1,1, 0,Math.PI/2,0, 'sub', 'concrete_pbr'); // West
addPart(itemObject['C_Raftbasement_col_wall'],  retWallH,  10.2, B_DEPTH, 0,  1,1,1, 0,Math.PI/2,0, 'sub', 'concrete_pbr'); // East

// Basement columns
addColumns(itemObject['C_Raftbasement_col_wall'],  B_DEPTH, 'sub');

// Vertical waterproofing on outside of retaining walls
const retWPGeo = new THREE.BoxGeometry(20.7, 3.5, 0.06);
addPart(itemObject['C_Raftbasement_col_wall'], retWPGeo,  0, B_DEPTH, -10.6, 1,1,1, 0,0,0,         'sub', 'steel_pbr');
addPart(itemObject['C_Raftbasement_col_wall'], retWPGeo,  0, B_DEPTH,  10.6, 1,1,1, 0,0,0,         'sub', 'steel_pbr');
addPart(itemObject['C_Raftbasement_col_wall'], new THREE.BoxGeometry(0.06, 3.5, 20.7), -10.6, B_DEPTH, 0, 1,1,1, 0,0,0, 'sub', 'steel_pbr');
addPart(itemObject['C_Raftbasement_col_wall'], new THREE.BoxGeometry(0.06, 3.5, 20.7),  10.6, B_DEPTH, 0, 1,1,1, 0,0,0, 'sub', 'steel_pbr');

// Backfill (shallow ring around basement walls)
addPart(itemObject['C_Backfill'], new THREE.BoxGeometry(34, 3.5, 34), 0, -2.0, 0, 1,1,1, 0,0,0, 'sub', 'ground_pbr');

// ─────────────────────────────────────────────────────────────
// BASEMENT SLAB & INTERNAL FIT-OUT (Parking Level)
// ─────────────────────────────────────────────────────────────
// Basement transfer slab (200 mm)
addPart(itemObject['C_Basement_transfer_slab'], new THREE.BoxGeometry(20, 0.2, 20), 0, -1.6, 0, 1,1,1, 0,0,0, 'sub', 'concrete_pbr');

// Basement floor: polished concrete with parking bay markings
addPart(64, new THREE.BoxGeometry(19.5, 0.05, 19.5), 0, -1.48, 0, 1,1,1, 0,0,0, 'sub', 'asphalt_pbr');

// Ramp from ground to basement (angled slab)
addPart(itemObject['C_Basement_Ramp'], new THREE.BoxGeometry(3.5, 0.2, 6), -7, -0.9, 10, 1,1,1, 0.35,0,0, 'sub', 'concrete_pbr');

// Basement MEP: lighting conduits, drainage pipes
addPart(itemObject['C_mep_roof'], new THREE.CylinderGeometry(0.1, 0.1, 19, 6),  0, -1.3, 0, 1,1,1, 0,0,Math.PI/2, 'sub', 'mep'); // Main drainage
addPart(itemObject['C_mep_roof'], new THREE.CylinderGeometry(0.1, 0.1, 19, 6),  0, -1.3, 0, 1,1,1, 0,Math.PI/2,0, 'sub', 'mep');
// Fire suppression pipe ring
addPart(itemObject['C_mep_roof'], new THREE.TorusGeometry(8, 0.07, 6, 40), 0, -1.1, 0, 1,1,1, Math.PI/2,0,0, 'sub', 'mep');

// ─────────────────────────────────────────────────────────────
// 4. GROUND FLOOR — Lobby + Warehouse/Store
// ─────────────────────────────────────────────────────────────
const GF_Y_SLAB = 0.0;   // slab top
const GF_Y_COL  = 1.75;  // column centre (3.5 m storey)

// GF Slab (250 mm flat plate)
addPart(itemObject['C_GF_Slab'], new THREE.BoxGeometry(20, 0.25, 20), 0, GF_Y_SLAB, 0, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');

// GF Columns
addColumns(itemObject['C_SUPERSTRUCTURE_gf'], GF_Y_COL, 'gf');

// GF Perimeter block walls
addPerimeterWalls(itemObject['C_blockwall_gf'], GF_Y_COL, 'gf', 'block');

// ─── LOBBY (front half: Z = 0 to +8) ────────────────────────
// Entrance glazed curtain wall — South face
addPart(itemObject['C_glazed_curtain_wall'],  new THREE.BoxGeometry(16, 3.2, 0.08), 0, GF_Y_COL, 8.1, 1,1,1, 0,0,0, 'gf', 'glass_pbr');
// Lobby reception desk
addPart(itemObject['C_Lobby_reception_desk'], new THREE.BoxGeometry(4, 1.0, 1), -3, GF_Y_SLAB+0.5, 5, 1,1,1, 0,0,0, 'gf', 'wood');
// Lobby floor — granite
addPart(itemObject['C_Lobby_floor_granite'],new THREE.BoxGeometry(19.5, 0.03, 9.8), 0, GF_Y_SLAB+0.03, 4.9, 1,1,1, 0,0,0, 'gf', 'granite_pbr');
// Lobby ceiling (suspended)
addPart(itemObject['C_Lobby_ceiling_finishing'], new THREE.BoxGeometry(19.5, 0.04, 9.8), 0, GF_Y_SLAB+3.0, 4.9, 1,1,1, 0,0,0, 'gf', 'ceilingTile');
// Lift core (two lifts)
addPart(itemObject['C_internal_dividing_wall_core'], new THREE.BoxGeometry(2.4, 3.5, 2.4), 2, GF_Y_COL, 2, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
addPart(itemObject['C_Lobby_ceiling_finishing'], new THREE.BoxGeometry(2.4, 3.5, 2.4),-2, GF_Y_COL, 2, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
// Stairwell core
addPart(itemObject['C_internal_dividing_wall_core'], new THREE.BoxGeometry(3.0, 3.5, 4.0),-7, GF_Y_COL, 2, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');

// ─── WAREHOUSE / STORE (rear half: Z = -8 to 0) ─────────────
// Warehouse internal dividing wall
addPart(itemObject['C_internal_dividing_wall'], new THREE.BoxGeometry(20, 3.5, 0.2), 0, GF_Y_COL, 0, 1,1,1, 0,0,0, 'gf', 'block');
// Warehouse floor — industrial epoxy
addPart(itemObject['C_Lobby_floor_industrial_epoxy'], new THREE.BoxGeometry(19.5, 0.03, 9.8), 0, GF_Y_SLAB+0.03, -4.9, 1,1,1, 0,0,0, 'gf', 'asphalt_pbr');
// Loading dock door (large roller shutter)
addPart(itemObject['C_Warehouse_floor_Dock_Door'], new THREE.BoxGeometry(3.6, 3.2, 0.1), 6, GF_Y_COL, -8.12, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
// Warehouse shelving racks (simplified)
const rackGeo = new THREE.BoxGeometry(3, 2.8, 0.3);
[-6, -3, 0, 3].forEach(xi => {
    addPart(itemObject['C_Warehouse_Reck'], rackGeo, xi, GF_Y_COL, -5, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
    addPart(itemObject['C_Warehouse_Reck'], rackGeo, xi, GF_Y_COL, -7, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
});
// Warehouse ceiling (exposed concrete soffit — no separate element needed)
// MEP at GF: main distribution board, water meters
addPart(itemObject['C_mep_roof'], new THREE.BoxGeometry(1.5, 2.2, 0.25), -9, GF_Y_COL, -3, 1,1,1, 0,0,0, 'gf', 'mep');

// Windows — lobby side only (south + east + west faces)
addWindows(itemObject['C_Exterior_Windows'], GF_Y_COL, 'gf');

// ─────────────────────────────────────────────────────────────
// 5. TYPICAL FLOORS 1 – 11  (Residential Apartments)
// ─────────────────────────────────────────────────────────────
// Task IDs following villa pattern: slab=28+n, cols=29+n, walls=40+n, finishes=45+n, mep=193
const TYPICAL_FLOOR_COUNT = 11;

for (let n = 1; n <= TYPICAL_FLOOR_COUNT; n++) {
    const Y_SLAB = n * FLOOR_H;           // slab top Y
    const Y_COL  = Y_SLAB + FLOOR_H/2;   // column centre Y
    const floorTag = String(n);

    // Task ID scheme (offset from villa IDs so they're unique):
    const T_SLAB  = 100 + n;   // slab
    const T_COLS  = 200 + n;   // columns
    const T_WALLS = 300 + n;   // block walls
    const T_FIN   = 400 + n;   // finishes
    const T_MEP   = 500 + n;   // MEP

    // --- Structural slab (200 mm flat plate) ---
    addPart(T_SLAB, new THREE.BoxGeometry(20, 0.2, 20), 0, Y_SLAB, 0, 1,1,1, 0,0,0, floorTag, 'concrete_pbr');

    // --- Columns ---
    addColumns(T_COLS, Y_COL, floorTag, colGeo);

    // --- Beams (primary & secondary) ---
    [-8, -4, 0, 4, 8].forEach(xi => {
        addPart(T_COLS, beamGeo,  xi, Y_SLAB+0.25, 0, 1,1,1, 0,0,0,         floorTag, 'concrete_pbr');
        addPart(T_COLS, beamGeoT, 0,  Y_SLAB+0.25, xi, 1,1,1, 0,0,0,        floorTag, 'concrete_pbr');
    });

    // --- Perimeter block walls ---
    addPerimeterWalls(T_WALLS, Y_COL, floorTag, 'block');

    // --- Internal partition walls (corridor + 2 apartments per floor) ---
    // Corridor spine wall (running E-W along centre)
    addPart(T_WALLS, new THREE.BoxGeometry(20, 3.2, 0.15), 0, Y_COL, 0, 1,1,1, 0,0,0, floorTag, 'block');
    // Cross walls dividing into apartments
    [-6, -2, 2, 6].forEach(zi => {
        addPart(T_WALLS, new THREE.BoxGeometry(9, 3.2, 0.15), -4, Y_COL, zi, 1,1,1, 0,Math.PI/2,0, floorTag, 'block');
        addPart(T_WALLS, new THREE.BoxGeometry(9, 3.2, 0.15),  4, Y_COL, zi, 1,1,1, 0,Math.PI/2,0, floorTag, 'block');
    });

    // --- Lift core & stairwell (constant through all floors) ---
    addPart(T_WALLS, new THREE.BoxGeometry(2.4, 3.5, 2.4),  2, Y_COL, 2, 1,1,1, 0,0,0, floorTag, 'concrete_pbr');
    addPart(T_WALLS, new THREE.BoxGeometry(2.4, 3.5, 2.4), -2, Y_COL, 2, 1,1,1, 0,0,0, floorTag, 'concrete_pbr');
    addPart(T_WALLS, new THREE.BoxGeometry(3.0, 3.5, 4.0), -7, Y_COL, 2, 1,1,1, 0,0,0, floorTag, 'concrete_pbr');

    // --- Windows (all four faces) ---
    addWindows(T_WALLS, Y_COL, floorTag);

    // --- Balcony slabs (projecting 1.5 m from south & north) ---
    addPart(T_SLAB, new THREE.BoxGeometry(20, 0.15, 1.5), 0, Y_SLAB,  9.75, 1,1,1, 0,0,0, floorTag, 'concrete_pbr');
    addPart(T_SLAB, new THREE.BoxGeometry(20, 0.15, 1.5), 0, Y_SLAB, -9.75, 1,1,1, 0,0,0, floorTag, 'concrete_pbr');
    // Balcony glass balustrade
    addPart(T_WALLS, new THREE.BoxGeometry(20, 1.1, 0.02), 0, Y_SLAB+0.6,  10.5, 1,1,1, 0,0,0, floorTag, 'glass_pbr');
    addPart(T_WALLS, new THREE.BoxGeometry(20, 1.1, 0.02), 0, Y_SLAB+0.6, -10.5, 1,1,1, 0,0,0, floorTag, 'glass_pbr');

    // --- Floor finishes (ceramic tile) ---
    addPart(T_FIN, new THREE.BoxGeometry(19.5, 0.02, 19.5), 0, Y_SLAB+0.02, 0, 1,1,1, 0,0,0, floorTag, 'tile_pbr');
    // Internal plaster (one representative skin per floor — south face)
    addPart(T_FIN, new THREE.BoxGeometry(19.5, 3.0, 0.02), 0, Y_COL, 8.0, 1,1,1, 0,0,0, floorTag, 'plaster');

    // --- MEP: risers, fan coil units, sprinklers ---
    addPart(T_MEP, riserGeo,  9, Y_COL, -9, 1,1,1, 0,0,0, floorTag, 'mep'); // plumbing riser
    addPart(T_MEP, riserGeo, -9, Y_COL, -9, 1,1,1, 0,0,0, floorTag, 'mep'); // electrical riser
    addPart(T_MEP, new THREE.BoxGeometry(0.7, 0.3, 0.9),  5, Y_SLAB+2.9,  7, 1,1,1, 0,0,0, floorTag, 'mep'); // FCU
    addPart(T_MEP, new THREE.BoxGeometry(0.7, 0.3, 0.9), -5, Y_SLAB+2.9, -7, 1,1,1, 0,0,0, floorTag, 'mep'); // FCU
    // AC condenser on balcony (every floor)
    addPart(T_MEP, acUnitGeo,  8, Y_SLAB+0.35,  9.5, 1,1,1, 0,0,0, floorTag, 'mep');
    addPart(T_MEP, acUnitGeo, -8, Y_SLAB+0.35,  9.5, 1,1,1, 0,0,0, floorTag, 'mep');
}

// ─────────────────────────────────────────────────────────────
// 6. ROOF SLAB + PARAPET
// ─────────────────────────────────────────────────────────────
const Y_ROOF_SLAB = 12 * FLOOR_H;     // 38.4 m
const Y_ROOF_COL  = Y_ROOF_SLAB + 1.75;

// Roof slab (200 mm + 80 mm screed)
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(20, 0.28, 20), 0, Y_ROOF_SLAB, 0, 1,1,1, 0,0,0, 'roof', 'concrete_pbr');

// Parapet walls (900 mm high, 200 mm thick)
const parapetGeo = new THREE.BoxGeometry(20.4, 0.9, 0.2);
addPart(itemObject['C_Parapet'], parapetGeo, 0, Y_ROOF_SLAB+0.45,  10.2, 1,1,1, 0,0,0,         'roof', 'concrete_pbr'); // North
addPart(itemObject['C_Parapet'], parapetGeo, 0, Y_ROOF_SLAB+0.45, -10.2, 1,1,1, 0,0,0,         'roof', 'concrete_pbr'); // South
addPart(itemObject['C_Parapet'], new THREE.BoxGeometry(0.2, 0.9, 20.4), -10.2, Y_ROOF_SLAB+0.45, 0, 1,1,1, 0,0,0, 'roof', 'concrete_pbr'); // West
addPart(itemObject['C_Parapet'], new THREE.BoxGeometry(0.2, 0.9, 20.4),  10.2, Y_ROOF_SLAB+0.45, 0, 1,1,1, 0,0,0, 'roof', 'concrete_pbr'); // East

// Roof waterproofing membrane
addPart(itemObject['C_RF_Comboroof'], new THREE.BoxGeometry(19.8, 0.04, 19.8), 0, Y_ROOF_SLAB+0.3, 0, 1,1,1, 0,0,0, 'roof', 'bitumen_pbr');

// ─────────────────────────────────────────────────────────────
// 7. ROOF AMENITIES — GYM + PLANT ROOM + TERRACE
// ─────────────────────────────────────────────────────────────
const Y_RF = Y_ROOF_SLAB;   // roof slab top

// ─── GYM BLOCK (south-west quadrant: X=-10 to 0, Z=-10 to 0) ───
const GYM_H = 3.5;
const GYM_Y = Y_RF + GYM_H/2;

// Gym slab (dedicated raised slab)
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(10, 0.15, 10), -5, Y_RF, -5, 1,1,1, 0,0,0, 'roof', 'concrete_pbr');

// Gym walls (blockwork enclosure)
addPart(itemObject['C_blockwall_rf'], new THREE.BoxGeometry(10, GYM_H, 0.2),  -5, GYM_Y,  0.1, 1,1,1, 0,0,0, 'roof', 'block'); // North wall
addPart(itemObject['C_blockwall_rf'], new THREE.BoxGeometry(10, GYM_H, 0.2),  -5, GYM_Y, -10.1, 1,1,1, 0,0,0,'roof', 'block'); // South wall
addPart(itemObject['C_blockwall_rf'], new THREE.BoxGeometry(0.2, GYM_H, 10),  0.1, GYM_Y, -5, 1,1,1, 0,0,0,  'roof', 'block'); // East wall (glass facade)
addPart(itemObject['C_blockwall_rf'], new THREE.BoxGeometry(0.2, GYM_H, 10), -10.1, GYM_Y,-5, 1,1,1, 0,0,0,  'roof', 'block'); // West wall

// Gym roof slab
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(10.4, 0.15, 10.4), -5, Y_RF+GYM_H, -5, 1,1,1, 0,0,0, 'roof', 'concrete_pbr');

// Gym glazed east facade (panoramic view)
addPart(itemObject['C_Curtain_multistoried'], new THREE.BoxGeometry(0.06, GYM_H, 10), 0.1, GYM_Y, -5, 1,1,1, 0,0,0, 'roof', 'glass_pbr');

// Gym floor: rubber sports flooring
addPart(itemObject['C_finished_Rubber_Tile_flooring_Slab'], new THREE.BoxGeometry(9.8, 0.04, 9.8), -5, Y_RF+0.19, -5, 1,1,1, 0,0,0, 'roof', 'rubber');

// Gym equipment (treadmills, weights area — simplified boxes)
const treadmillGeo = new THREE.BoxGeometry(0.8, 1.2, 1.8);
[-2, -4, -6].forEach(xi => {
    addPart(itemObject['C_finished_Rubber_Tile_flooring_Slab'], treadmillGeo, xi, Y_RF+0.8, -2, 1,1,1, 0,0,0, 'roof', 'steel_pbr');
});
// Free-weight area (bench)
addPart(itemObject['C_finished_Rubber_Tile_flooring_Slab'], new THREE.BoxGeometry(1.2, 0.5, 0.6), -8, Y_RF+0.45, -8, 1,1,1, 0,0,0, 'roof', 'steel_pbr');

// Gym MEP: split AC, ventilation duct
addPart(itemObject['C_mep_roof'], new THREE.BoxGeometry(1, 0.4, 0.25), -1, Y_RF+GYM_H-0.25, -1, 1,1,1, 0,0,0, 'roof', 'mep');
addPart(itemObject['C_mep_roof'], new THREE.BoxGeometry(8, 0.3, 0.4),  -5, Y_RF+GYM_H-0.4,  -5, 1,1,1, 0,0,0, 'roof', 'mep');

// ─── PLANT ROOM (north-east quadrant: X=0 to 10, Z=0 to 10) ───
const PR_H = 3.0;
const PR_Y = Y_RF + PR_H/2;

addPart(itemObject['C_mep_roof'], new THREE.BoxGeometry(8, PR_H, 8), 5, PR_Y, 5, 1,1,1, 0,0,0, 'roof', 'concrete_pbr');
// Plant room roof
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(8.4, 0.15, 8.4), 5, Y_RF+PR_H, 5, 1,1,1, 0,0,0, 'upper_roof', 'concrete_pbr');

// Chiller unit (large)
addPart(itemObject['C_mep_Chillers_Cooling_Systems'], new THREE.BoxGeometry(3, 1.6, 1.2), 5, Y_RF+0.8, 5, 1,1,1, 0,0,0, 'roof', 'mep');
// Cooling tower
addPart(itemObject['C_RF_Slab'], new THREE.CylinderGeometry(0.8, 1.0, 2.0, 12), 8, Y_RF+1.0, 8, 1,1,1, 0,0,0, 'roof', 'mep');
// Pump skid
addPart(itemObject['C_mep_Pumps_Piping'], new THREE.BoxGeometry(2.5, 0.9, 0.8), 3, Y_RF+0.55, 3, 1,1,1, 0,0,0, 'roof', 'mep');
// LV panel / MCC
addPart(itemObject['C_mep_LV_panel_MCC'], new THREE.BoxGeometry(2.2, 2.0, 0.5), 5, Y_RF+1.0, 1.5, 1,1,1, 0,0,0, 'roof', 'mep');
// Fire hose reel cabinet
addPart(itemObject['C_mep_Fire_hose'], new THREE.BoxGeometry(0.7, 0.7, 0.25), 1.2, Y_RF+1.5, 6, 1,1,1, 0,0,0, 'roof', 'mep');

// ─── OPEN TERRACE (south-east quadrant: X=0 to 10, Z=-10 to 0) ───
// Terrace paving / decking
addPart(itemObject['C_finished_flooring_Slab'], new THREE.BoxGeometry(10, 0.06, 10), 5, Y_RF+0.03, -5, 1,1,1, 0,0,0, 'roof', 'paving_pbr');
// Pergola steel posts
const pergPostGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8);
[[2,-2],[8,-2],[2,-8],[8,-8]].forEach(([x,z]) => {
    addPart(itemObject['B3010'], pergPostGeo, x, Y_RF+1.25, z, 1,1,1, 0,0,0, 'roof', 'steel_pbr');
});
// Pergola beams
addPart(itemObject['C_Pergola_ext'], new THREE.BoxGeometry(6, 0.1, 0.1), 5, Y_RF+2.5, -2, 1,1,1, 0,0,0, 'roof', 'steel_pbr');
addPart(itemObject['C_Pergola_ext'], new THREE.BoxGeometry(6, 0.1, 0.1), 5, Y_RF+2.5, -8, 1,1,1, 0,0,0, 'roof', 'steel_pbr');
addPart(itemObject['C_Pergola_ext'], new THREE.BoxGeometry(0.1, 0.1, 6), 2, Y_RF+2.5, -5, 1,1,1, 0,0,0, 'roof', 'steel_pbr');
addPart(itemObject['C_Pergola_ext'], new THREE.BoxGeometry(0.1, 0.1, 6), 8, Y_RF+2.5, -5, 1,1,1, 0,0,0, 'roof', 'steel_pbr');
// Pool / jacuzzi on terrace
addPart(138, new THREE.BoxGeometry(3, 1.2, 2), 8, Y_RF+0.6, -8, 1,1,1, 0,0,0, 'roof', 'water');

// ─── LIFT OVERRUN & TANK ROOM (north-west: X=-10 to 0, Z=0 to 10) ───
// Overhead tank (GRP rectangular)
addPart(itemObject['C_mep_Overhead_tank'], new THREE.BoxGeometry(5, 2, 4), -5, Y_RF+1.0, 5, 1,1,1, 0,0,0, 'upper_roof', 'mep');
// Tank room enclosure
addPart(itemObject['C_mep_Overhead_tank'], new THREE.BoxGeometry(7, 3.0, 7), -4, Y_RF+1.5, 5, 1,1,1, 0,0,0, 'upper_roof', 'concrete_pbr');

// Lift overrun columns
addPart(itemObject['C_Roof_Floor_Column'], colGeo,  2, Y_ROOF_COL, 2, 1,1,1, 0,0,0, 'upper_roof', 'concrete_pbr');
addPart(itemObject['C_Roof_Floor_Column'], colGeo, -2, Y_ROOF_COL, 2, 1,1,1, 0,0,0, 'upper_roof', 'concrete_pbr');
// Lift overrun slab
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(5, 0.15, 5), 0, Y_RF+3.5, 2, 1,1,1, 0,0,0, 'upper_roof', 'concrete_pbr');

// Solar panels (roof array — east-facing tilt)
const panelGeo = new THREE.BoxGeometry(1.6, 0.05, 1.0);
for (let pi = -8; pi <= 8; pi += 2) {
    addPart(193, panelGeo, pi, Y_RF+0.6, -9, 1,1,1, -0.35,0,0, 'upper_roof', 'glass_pbr');
}

// ─────────────────────────────────────────────────────────────
// 8. EXTERNAL WORKS
// ─────────────────────────────────────────────────────────────
// Building façade cladding (composite panel, wraps the entire tower)
// Represented as thin shells just outside the block walls
addPart(itemObject['C_blockwall_ff'], new THREE.BoxGeometry(20.8, 12*FLOOR_H, 0.08),  0, 12*FLOOR_H/2,  10.4, 1,1,1, 0,0,0,         'ext', 'cladding_pbr'); // South
addPart(itemObject['C_blockwall_ff'], new THREE.BoxGeometry(20.8, 12*FLOOR_H, 0.08),  0, 12*FLOOR_H/2, -10.4, 1,1,1, 0,0,0,         'ext', 'cladding_pbr'); // North
addPart(itemObject['C_blockwall_ff'], new THREE.BoxGeometry(0.08, 12*FLOOR_H, 20.8), -10.4, 12*FLOOR_H/2, 0, 1,1,1, 0,0,0,          'ext', 'cladding_pbr'); // West
addPart(itemObject['C_blockwall_ff'], new THREE.BoxGeometry(0.08, 12*FLOOR_H, 20.8),  10.4, 12*FLOOR_H/2, 0, 1,1,1, 0,0,0,          'ext', 'cladding_pbr'); // East

// Boundary wall (40 × 40 m plot perimeter)
const bWallGeo = new THREE.BoxGeometry(44, 2.2, 0.3);
addPart(itemObject['C_Boundary_wall_ext'], bWallGeo,  0, 1.1,  22, 1,1,1, 0,0,0,         'ext', 'block'); // North BW
addPart(itemObject['C_Boundary_wall_ext'], bWallGeo,  0, 1.1, -22, 1,1,1, 0,0,0,         'ext', 'block'); // South BW
addPart(itemObject['C_Boundary_wall_ext'], new THREE.BoxGeometry(0.3, 2.2, 44), -22, 1.1, 0, 1,1,1, 0,0,0, 'ext', 'block'); // West BW
addPart(itemObject['C_Boundary_wall_ext'], new THREE.BoxGeometry(0.3, 2.2, 44),  22, 1.1, 0, 1,1,1, 0,0,0, 'ext', 'block'); // East BW

// Entrance gate pillars
addPart(itemObject['C_Boundary_wall_ext'], new THREE.BoxGeometry(0.5, 3, 0.5),  2, 1.5, -22, 1,1,1, 0,0,0, 'ext', 'concrete_pbr');
addPart(itemObject['C_Boundary_wall_ext'], new THREE.BoxGeometry(0.5, 3, 0.5), -2, 1.5, -22, 1,1,1, 0,0,0, 'ext', 'concrete_pbr');

// Site paving (ground level around building)
addPart(itemObject['C_Site_Paving_Pedestrian_ext'], new THREE.BoxGeometry(44, 0.1, 44), 0, 0.05, 0, 1,1,1, 0,0,0, 'ext', 'paving_pbr');

// Visitor car parking bays (front apron)
addPart(itemObject['C_Site_Visitor_Parking_ext'], new THREE.BoxGeometry(20, 0.12, 10), 0, 0.06, -17, 1,1,1, 0,0,0, 'ext', 'asphalt_pbr');

// Landscaping strip (planting beds)
addPart(itemObject['C_Site_Landscaping_strip_ext'], new THREE.BoxGeometry(20, 0.15, 2), 0, 0.08, -20, 1,1,1, 0,0,0, 'ext', 'ground_pbr');
addPart(itemObject['C_Site_Landscaping_strip_ext'], new THREE.BoxGeometry(20, 0.15, 2), 0, 0.08,  19, 1,1,1, 0,0,0, 'ext', 'ground_pbr');

// Main building entrance canopy (steel + glass)
addPart(itemObject['C_Site_Main_building_entrance_canopy_steel'], new THREE.BoxGeometry(6, 0.15, 2.5), 0, 3.8, 11, 1,1,1, -0.1,0,0, 'gf', 'glass_pbr');
addPart(itemObject['C_Site_Main_building_entrance_canopy_steel'], new THREE.CylinderGeometry(0.08,0.08, 3.8, 8), -3, 1.9, 11.5, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Site_Main_building_entrance_canopy_steel'], new THREE.CylinderGeometry(0.08,0.08, 3.8, 8),  3, 1.9, 11.5, 1,1,1, 0,0,0, 'gf', 'steel_pbr');

// ─────────────────────────────────────────────────────────────
// 9. SITE-WIDE MEP INFRASTRUCTURE
// ─────────────────────────────────────────────────────────────
// Main substation / LV room (ground level, north-east corner)
addPart(itemObject['C_mep_substation_LV_Room'], new THREE.BoxGeometry(4, 2.8, 3), 17, 1.4, 17, 1,1,1, 0,0,0, 'ext', 'concrete_pbr');
// Diesel generator
addPart(itemObject['C_mep_Diesel_generator'], new THREE.BoxGeometry(2.5, 1.5, 1.2), 17, 0.75, 14, 1,1,1, 0,0,0, 'ext', 'mep');
// Underground cistern / STP tank (buried)
addPart(itemObject['C_mep_Under_ground_tank'],new THREE.BoxGeometry(5, 2, 4), -17, -1.0, 17, 1,1,1, 0,0,0, 'ext', 'concrete_pbr');
// Site electrical ductbank
addPart(itemObject['C_mep_Electrical_Trench'], new THREE.BoxGeometry(40, 0.3, 0.3), 0, -0.2, -20, 1,1,1, 0,0,0, 'ext', 'mep');
// Fire pump room (at basement level, south wall)
addPart(itemObject['C_mep_Fire_Pump_Electric'], new THREE.BoxGeometry(4, 2.5, 3), -8, B_DEPTH, -9, 1,1,1, 0,0,0, 'sub', 'concrete_pbr');
// Fire pump set
addPart(itemObject['C_mep_Fire_Pump_Electric'], new THREE.BoxGeometry(1.5, 1.0, 0.8), -8, B_DEPTH+0.6, -8, 1,1,1, 0,0,0, 'sub', 'mep');
 }