/* START OF FILE js/bim_viewer.js */

const BIMViewer = (() => {
    let scene, camera, renderer, controls;
    let container;
    let buildingElements = {};
    let currentFilter = 'all';
    let animationId = null;
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let tooltipEl;
    // --- TEXTURE LOADER ---
    // --- MATERIALS ---

    const textureLoader = new THREE.TextureLoader();
    const missingTextures = new Set();

    function loadPBR(path) {
        const load = (file) => {
            const fullPath = `${path}/${file}`;
            if (missingTextures.has(fullPath)) return null;

            return textureLoader.load(fullPath, 
                undefined, 
                undefined, 
                (err) => {
                    console.warn(`Texture not found: ${fullPath}. Using fallback.`);
                    missingTextures.add(fullPath);
                }
            );
        };
        return {
            map: load('albedo.jpg'),
            normalMap: load('normal.jpg'),
            roughnessMap: load('roughness.jpg'),
            metalnessMap: load('metalness.jpg')
        };
    }
    const MATS = {
        // Existing
        ghost: new THREE.MeshBasicMaterial({
            color: 0x888888,
            wireframe: true,
            opacity: 0.1,
            transparent: true,
            side: THREE.DoubleSide
        }),

        air: new THREE.MeshPhongMaterial({
            color: 0x888888,
            opacity: 0.0,
            transparent: true,
            side: THREE.DoubleSide
        }),

        active: new THREE.MeshLambertMaterial({
            color: 0xf39c12,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        }),

        concrete: new THREE.MeshLambertMaterial({
            color: 0x95a5a6,
            side: THREE.DoubleSide
        }),

        block: new THREE.MeshLambertMaterial({
            color: 0xc0392b,
            side: THREE.DoubleSide
        }),

        plaster: new THREE.MeshLambertMaterial({
            color: 0xecf0f1,
            side: THREE.DoubleSide
        }),

        paint: new THREE.MeshLambertMaterial({
            color: 0xffffff,
            side: THREE.DoubleSide
        }),

        glass: new THREE.MeshPhongMaterial({
            color: 0x3498db,
            opacity: 0.6,
            transparent: true,
            side: THREE.DoubleSide
        }),

        ground: new THREE.MeshLambertMaterial({
            color: 0x8d6e63,
            side: THREE.DoubleSide
        }),

        mep: new THREE.MeshStandardMaterial({
            color: 0x2980b9,
            metalness: 0.5,
            roughness: 0.4,
            side: THREE.DoubleSide
        }),

        steel: new THREE.MeshStandardMaterial({
            color: 0x444444,
            metalness: 0.7,
            roughness: 0.2,
            side: THREE.DoubleSide
        }),

        aluminium: new THREE.MeshStandardMaterial({
            color: 0xb0b0b0,
            metalness: 0.8,
            roughness: 0.25,
            side: THREE.DoubleSide
        }),

        water: new THREE.MeshPhongMaterial({
            color: 0x00aaff,
            opacity: 0.6,
            transparent: true,
            side: THREE.DoubleSide
        }),

        paving: new THREE.MeshLambertMaterial({
            color: 0xa1887f,
            side: THREE.DoubleSide
        }),

        // --- NEW ARCHITECTURAL MATERIALS ---
        brick: new THREE.MeshLambertMaterial({
            color: 0xb55239,
            side: THREE.DoubleSide
        }),

        gypsumBoard: new THREE.MeshLambertMaterial({
            color: 0xf5f5f5,
            side: THREE.DoubleSide
        }),

        insulation: new THREE.MeshLambertMaterial({
            color: 0xf1c40f,
            opacity: 0.9,
            transparent: true,
            side: THREE.DoubleSide
        }),

        asphalt: new THREE.MeshStandardMaterial({
            color: 0x2c2c2c,
            roughness: 0.9,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),

        rubber: new THREE.MeshStandardMaterial({
            color: 0x111111,
            roughness: 0.85,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),

        wood: new THREE.MeshStandardMaterial({
            color: 0x8e5a2a,
            roughness: 0.6,
            metalness: 0.05,
            side: THREE.DoubleSide
        }),

        ceilingTile: new THREE.MeshLambertMaterial({
            color: 0xeaeaea,
            side: THREE.DoubleSide
        }),

        // --- PHYSICAL MATERIALS WITH BITMAPS ---
        aluminium_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/aluminium'),
            metalness: 1.0,
            roughness: 0.25,
            clearcoat: 0.4,
            side: THREE.DoubleSide
        }),

        asphalt_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/asphalt'),
            roughness: 0.9,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),

        bitumen_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/bitumen'),
            roughness: 0.95,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),

        cladding_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/cladding'),
            roughness: 0.6,
            metalness: 0.2,
            side: THREE.DoubleSide
        }),

        concrete_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/concrete'),
            roughness: 0.85,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),

        glass_pbr: new THREE.MeshPhysicalMaterial({
            transmission: 1.0,
            roughness: 0.05,
            metalness: 0.0,
            ior: 1.5,
            transparent: true,
            side: THREE.DoubleSide
        }),

        granite_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/granite'),
            roughness: 0.6,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),

        ground_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/ground'),
            roughness: 1.0,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),

        gypsum_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/gypsum'),
            roughness: 0.9,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),

        marble_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/marble'),
            roughness: 0.35,
            metalness: 0.0,
            clearcoat: 0.3,
            side: THREE.DoubleSide
        }),

        masonary_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/masonary'),
            roughness: 0.8,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),

        mesh_pbr: new THREE.MeshPhysicalMaterial({
            color: 0x666666,
            wireframe: true,
            side: THREE.DoubleSide
        }),

        metal_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/metal'),
            metalness: 1.0,
            roughness: 0.35,
            side: THREE.DoubleSide
        }),

        paver_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/paver'),
            roughness: 0.75,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),

        plastic_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/plastic'),
            roughness: 0.4,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),

        sand_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/sand'),
            roughness: 1.0,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),

        screed_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/screed'),
            roughness: 0.85,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),

        tile_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/tile'),
            roughness: 0.45,
            metalness: 0.0,
            clearcoat: 0.2,
            side: THREE.DoubleSide
        }),

        water_pbr: new THREE.MeshPhysicalMaterial({
            transmission: 0.9,
            roughness: 0.1,
            ior: 1.33,
            transparent: true,
            side: THREE.DoubleSide
        }),

        wood_pbr: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/wood'),
            roughness: 0.65,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),
        logoua: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/logoua'),
            roughness: 0.65,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),
        logoua1: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/logoua1'),
            roughness: 0.65,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),
        logo1: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/logo1'),
            roughness: 0.65,
            metalness: 0.0,
            side: THREE.DoubleSide
        }),
        logo2: new THREE.MeshPhysicalMaterial({
            ...loadPBR('/js/textures/logo2'),
            roughness: 0.65,
            metalness: 0.0,
            side: THREE.DoubleSide
        })
    };
  const addPart = (taskId, geo, x, y, z, sx = 1, sy = 1, sz = 1, rotX = 0, rotY = 0, rotZ = 0, floor = 'all', matOverride = null) => {
        if (!geo || typeof geo !== 'object' || !geo.isBufferGeometry) {
            console.error(`BIMViewer: Invalid geometry passed for task ${taskId}. Expected BufferGeometry, got:`, geo);
            return;
        }
        const mesh = new THREE.Mesh(geo, MATS.ghost);
        mesh.position.set(x, y, z);
        mesh.scale.set(sx, sy, sz);
        mesh.rotation.set(rotX, rotY, rotZ);
        mesh.castShadow = true;
        mesh.receiveShadow = true;

        mesh.userData = {
            taskId: String(taskId), floor,
            currentState: 'ghost', matOverride
        };

        scene.add(mesh);

        const key = String(taskId);
        if (!buildingElements[key]) buildingElements[key] = [];
        buildingElements[key].push(mesh);
    };
    const A_Script=`
    const itemObject = {'C_Retaining_wall_gf' : 'A2020',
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
    'C_boundarywall_ext' : 'G20',
    'C_pool_ext' : 'E2010',
    'C_Pergola_ext' : 'E2010',
    'C_Pool_Waterproofing_Coating_ext' : 'C3020',
    'C_Pool_Wall_Floor_Tiles_ext' : 'C3010',
    'C_Pool_Structure_Equipment' : 'G2020',
    
    'C_pool_rood_deck_balcony' : 'B1020',
    'C_pool_ext' : 'E2010',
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
    'C_hvac_roof' : 'D3030'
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
addPart(itemObject['C_fenceGeo'], fenceGeo,  21, 1.1, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr'); // East
addPart(itemObject['C_fenceGeo'], fenceGeo, -21, 1.1, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr'); // West
addPart(itemObject['C_fenceGeo'], fenceGeo, 0, 1.1,  21, 1,1,1, 0,Math.PI/2,0, 'gf', 'steel_pbr'); // North
addPart(itemObject['C_fenceGeo'], fenceGeo, 0, 1.1, -21, 1,1,1, 0,Math.PI/2,0, 'gf', 'steel_pbr'); // South

// Signboard
addPart(itemObject['C_Signboard'], new THREE.BoxGeometry(3, 2, 0.1), -18, 3.2, -21, 1,1,1, 0,0,0, 'gf', 'paint');

// Ground clearing (demolition layer)
addPart(itemObject['C_Demolishing'], new THREE.PlaneGeometry(42, 42), 0, 0.05, 0, 1,1,1, -Math.PI/2,0,0, 'gf', 'ground');

// ─────────────────────────────────────────────────────────────
// 2. SHORING & EARTHWORKS
// ─────────────────────────────────────────────────────────────
// Shoring piles (perimeter at 3 m centres)
const pileGeo = new THREE.CylinderGeometry(0.25, 0.25, 7, 10);
for (let i = -10; i <= 10; i += 3) {
    addPart(itemObject['C_Shoring'], pileGeo,  12, -3.5, i, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
    addPart(itemObject['C_Shoring'], pileGeo, -12, -3.5, i, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
    addPart(itemObject['C_Shoring'], pileGeo, i, -3.5,  12, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
    addPart(itemObject['C_Shoring'], pileGeo, i, -3.5, -12, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
}
// Shoring I-Beams (waling beams)
const walerGeo = new THREE.BoxGeometry(26, 0.4, 0.35);
addPart(itemObject['C_Shoring_ibeams'], walerGeo, 0, -1.2,  11.85, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], walerGeo, 0, -1.2, -11.85, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], walerGeo, 0, -3.0,  11.85, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], walerGeo, 0, -3.0, -11.85, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], new THREE.BoxGeometry(0.35, 0.4, 26), 11.85, -1.2, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], new THREE.BoxGeometry(0.35, 0.4, 26),-11.85, -1.2, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr');

// Excavation layers
addPart(itemObject['C_Excavation1'],  new THREE.BoxGeometry(26, 0.1, 26), 0, -1.8, 0, 1,1,1, 0,0,0, 'gf', 'ground_pbr'); // Level 1 cut
addPart(itemObject['C_Excavation13'], new THREE.BoxGeometry(22, 0.1, 22), 0, -3.4, 0, 1,1,1, 0,0,0, 'gf', 'ground_pbr'); // Raft level
addPart(itemObject['C_Excavation2'], new THREE.BoxGeometry(22, 0.2, 22), 0, -3.3, 0, 1,1,1, 0,0,0, 'gf', 'ground_pbr'); // Compacted road-base

// ─────────────────────────────────────────────────────────────
// 3. SUBSTRUCTURE — Foundation & Basement
// ─────────────────────────────────────────────────────────────
// PCC blinding (75 mm)
addPart(itemObject['C_Pcc'], new THREE.BoxGeometry(21, 0.075, 21), 0, -3.25, 0, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
// Horizontal waterproofing membrane
addPart(itemObject['C_Pcc'], new THREE.BoxGeometry(21, 0.04, 21), 0, -3.17, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
// Raft foundation (500 mm thick)
addPart(itemObject['C_Raft'], new THREE.BoxGeometry(20, 0.5, 20), 0, -2.9, 0, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');

// Basement retaining walls (4 sides, h=3.5m)
const retWallH = new THREE.BoxGeometry(20, 3.5, 0.35);
addPart(itemObject['C_Raftbasement_col_wall'], retWallH,  0, B_DEPTH, -10.2, 1,1,1, 0,0,0, 'gf', 'concrete_pbr'); // South
addPart(itemObject['C_Raftbasement_col_wall'],  retWallH,  0, B_DEPTH,  10.2, 1,1,1, 0,0,0, 'gf', 'concrete_pbr'); // North
addPart(itemObject['C_Raftbasement_col_wall'],  retWallH, -10.2, B_DEPTH, 0,  1,1,1, 0,Math.PI/2,0, 'gf', 'concrete_pbr'); // West
addPart(itemObject['C_Raftbasement_col_wall'],  retWallH,  10.2, B_DEPTH, 0,  1,1,1, 0,Math.PI/2,0, 'gf', 'concrete_pbr'); // East

// Basement columns
addColumns(itemObject['C_Raftbasement_col_wall'],  B_DEPTH, 'sub');

// Vertical waterproofing on outside of retaining walls
const retWPGeo = new THREE.BoxGeometry(20.7, 3.5, 0.06);
addPart(itemObject['C_Raftbasement_col_wall'], retWPGeo,  0, B_DEPTH, -10.6, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Raftbasement_col_wall'], retWPGeo,  0, B_DEPTH,  10.6, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Raftbasement_col_wall'], new THREE.BoxGeometry(0.06, 3.5, 20.7), -10.6, B_DEPTH, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Raftbasement_col_wall'], new THREE.BoxGeometry(0.06, 3.5, 20.7),  10.6, B_DEPTH, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr');

// Backfill (shallow ring around basement walls)
addPart(itemObject['C_Backfill'], new THREE.BoxGeometry(34, 3.5, 34), 0, -2.0, 0, 1,1,1, 0,0,0, 'gf', 'ground_pbr');

// ─────────────────────────────────────────────────────────────
// BASEMENT SLAB & INTERNAL FIT-OUT (Parking Level)
// ─────────────────────────────────────────────────────────────
// Basement transfer slab (200 mm)
addPart(itemObject['C_Basement_transfer_slab'], new THREE.BoxGeometry(20, 0.2, 20), 0, -1.6, 0, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');

// Basement floor: polished concrete with parking bay markings
addPart(64, new THREE.BoxGeometry(19.5, 0.05, 19.5), 0, -1.48, 0, 1,1,1, 0,0,0, 'gf', 'asphalt_pbr');

// Ramp from ground to basement (angled slab)
addPart(itemObject['C_Basement_Ramp'], new THREE.BoxGeometry(3.5, 0.2, 6), -7, -0.9, 10, 1,1,1, 0.35,0,0, 'gf', 'concrete_pbr');

// Basement MEP: lighting conduits, drainage pipes
addPart(itemObject['C_mep_roof'], new THREE.CylinderGeometry(0.1, 0.1, 19, 6),  0, -1.3, 0, 1,1,1, 0,0,Math.PI/2, 'gf', 'mep'); // Main drainage
addPart(itemObject['C_mep_roof'], new THREE.CylinderGeometry(0.1, 0.1, 19, 6),  0, -1.3, 0, 1,1,1, 0,Math.PI/2,0, 'gf', 'mep');
// Fire suppression pipe ring
addPart(itemObject['C_mep_roof'], new THREE.TorusGeometry(8, 0.07, 6, 40), 0, -1.1, 0, 1,1,1, Math.PI/2,0,0, 'gf', 'mep');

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
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(20, 0.28, 20), 0, Y_ROOF_SLAB, 0, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');

// Parapet walls (900 mm high, 200 mm thick)
const parapetGeo = new THREE.BoxGeometry(20.4, 0.9, 0.2);
addPart(itemObject['C_Parapet'], parapetGeo, 0, Y_ROOF_SLAB+0.45,  10.2, 1,1,1, 0,0,0, 'rf', 'concrete_pbr'); // North
addPart(itemObject['C_Parapet'], parapetGeo, 0, Y_ROOF_SLAB+0.45, -10.2, 1,1,1, 0,0,0, 'rf', 'concrete_pbr'); // South
addPart(itemObject['C_Parapet'], new THREE.BoxGeometry(0.2, 0.9, 20.4), -10.2, Y_ROOF_SLAB+0.45, 0, 1,1,1, 0,0,0, 'rf', 'concrete_pbr'); // West
addPart(itemObject['C_Parapet'], new THREE.BoxGeometry(0.2, 0.9, 20.4),  10.2, Y_ROOF_SLAB+0.45, 0, 1,1,1, 0,0,0, 'rf', 'concrete_pbr'); // East

// Roof waterproofing membrane
addPart(itemObject['C_RF_Comboroof'], new THREE.BoxGeometry(19.8, 0.04, 19.8), 0, Y_ROOF_SLAB+0.3, 0, 1,1,1, 0,0,0, 'rf', 'bitumen_pbr');

// ─────────────────────────────────────────────────────────────
// 7. ROOF AMENITIES — GYM + PLANT ROOM + TERRACE
// ─────────────────────────────────────────────────────────────
const Y_RF = Y_ROOF_SLAB;   // roof slab top

// ─── GYM BLOCK (south-west quadrant: X=-10 to 0, Z=-10 to 0) ───
const GYM_H = 3.5;
const GYM_Y = Y_RF + GYM_H/2;

// Gym slab (dedicated raised slab)
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(10, 0.15, 10), -5, Y_RF, -5, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');

// Gym walls (blockwork enclosure)
addPart(itemObject['C_blockwall_rf'], new THREE.BoxGeometry(10, GYM_H, 0.2),  -5, GYM_Y,  0.1, 1,1,1, 0,0,0, 'rf', 'block'); // North wall
addPart(itemObject['C_blockwall_rf'], new THREE.BoxGeometry(10, GYM_H, 0.2),  -5, GYM_Y, -10.1, 1,1,1, 0,0,0, 'rf', 'block'); // South wall
addPart(itemObject['C_blockwall_rf'], new THREE.BoxGeometry(0.2, GYM_H, 10),  0.1, GYM_Y, -5, 1,1,1, 0,0,0, 'rf', 'block'); // East wall (glass facade)
addPart(itemObject['C_blockwall_rf'], new THREE.BoxGeometry(0.2, GYM_H, 10), -10.1, GYM_Y,-5, 1,1,1, 0,0,0, 'rf', 'block'); // West wall

// Gym roof slab
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(10.4, 0.15, 10.4), -5, Y_RF+GYM_H, -5, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');

// Gym glazed east facade (panoramic view)
addPart(itemObject['C_Curtain_multistoried'], new THREE.BoxGeometry(0.06, GYM_H, 10), 0.1, GYM_Y, -5, 1,1,1, 0,0,0, 'rf', 'glass_pbr');

// Gym floor: rubber sports flooring
addPart(itemObject['C_finished_Rubber_Tile_flooring_Slab'], new THREE.BoxGeometry(9.8, 0.04, 9.8), -5, Y_RF+0.19, -5, 1,1,1, 0,0,0, 'rf', 'rubber');

// Gym equipment (treadmills, weights area — simplified boxes)
const treadmillGeo = new THREE.BoxGeometry(0.8, 1.2, 1.8);
[-2, -4, -6].forEach(xi => {
    addPart(itemObject['C_finished_Rubber_Tile_flooring_Slab'], treadmillGeo, xi, Y_RF+0.8, -2, 1,1,1, 0,0,0, 'rf', 'steel_pbr');
});
// Free-weight area (bench)
addPart(itemObject['C_finished_Rubber_Tile_flooring_Slab'], new THREE.BoxGeometry(1.2, 0.5, 0.6), -8, Y_RF+0.45, -8, 1,1,1, 0,0,0, 'rf', 'steel_pbr');

// Gym MEP: split AC, ventilation duct
addPart(itemObject['C_mep_roof'], new THREE.BoxGeometry(1, 0.4, 0.25), -1, Y_RF+GYM_H-0.25, -1, 1,1,1, 0,0,0, 'rf', 'mep');
addPart(itemObject['C_mep_roof'], new THREE.BoxGeometry(8, 0.3, 0.4),  -5, Y_RF+GYM_H-0.4,  -5, 1,1,1, 0,0,0, 'rf', 'mep');

// ─── PLANT ROOM (north-east quadrant: X=0 to 10, Z=0 to 10) ───
const PR_H = 3.0;
const PR_Y = Y_RF + PR_H/2;

addPart(itemObject['C_mep_roof'], new THREE.BoxGeometry(8, PR_H, 8), 5, PR_Y, 5, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');
// Plant room roof
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(8.4, 0.15, 8.4), 5, Y_RF+PR_H, 5, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');

// Chiller unit (large)
addPart(itemObject['C_mep_Chillers_Cooling_Systems'], new THREE.BoxGeometry(3, 1.6, 1.2), 5, Y_RF+0.8, 5, 1,1,1, 0,0,0, 'rf', 'mep');
// Cooling tower
addPart(itemObject['C_RF_Slab'], new THREE.CylinderGeometry(0.8, 1.0, 2.0, 12), 8, Y_RF+1.0, 8, 1,1,1, 0,0,0, 'rf', 'mep');
// Pump skid
addPart(itemObject['C_mep_Pumps_Piping'], new THREE.BoxGeometry(2.5, 0.9, 0.8), 3, Y_RF+0.55, 3, 1,1,1, 0,0,0, 'rf', 'mep');
// LV panel / MCC
addPart(itemObject['C_mep_LV_panel_MCC'], new THREE.BoxGeometry(2.2, 2.0, 0.5), 5, Y_RF+1.0, 1.5, 1,1,1, 0,0,0, 'rf', 'mep');
// Fire hose reel cabinet
addPart(itemObject['C_mep_Fire_hose'], new THREE.BoxGeometry(0.7, 0.7, 0.25), 1.2, Y_RF+1.5, 6, 1,1,1, 0,0,0, 'rf', 'mep');

// ─── OPEN TERRACE (south-east quadrant: X=0 to 10, Z=-10 to 0) ───
// Terrace paving / decking
addPart(itemObject['C_finished_flooring_Slab'], new THREE.BoxGeometry(10, 0.06, 10), 5, Y_RF+0.03, -5, 1,1,1, 0,0,0, 'rf', 'paving_pbr');
// Pergola steel posts
const pergPostGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8);
[[2,-2],[8,-2],[2,-8],[8,-8]].forEach(([x,z]) => {
    addPart(itemObject['B3010'], pergPostGeo, x, Y_RF+1.25, z, 1,1,1, 0,0,0, 'rf', 'steel_pbr');
});
// Pergola beams
addPart(itemObject['C_Pergola_ext'], new THREE.BoxGeometry(6, 0.1, 0.1), 5, Y_RF+2.5, -2, 1,1,1, 0,0,0, 'rf', 'steel_pbr');
addPart(itemObject['C_Pergola_ext'], new THREE.BoxGeometry(6, 0.1, 0.1), 5, Y_RF+2.5, -8, 1,1,1, 0,0,0, 'rf', 'steel_pbr');
addPart(itemObject['C_Pergola_ext'], new THREE.BoxGeometry(0.1, 0.1, 6), 2, Y_RF+2.5, -5, 1,1,1, 0,0,0, 'rf', 'steel_pbr');
addPart(itemObject['C_Pergola_ext'], new THREE.BoxGeometry(0.1, 0.1, 6), 8, Y_RF+2.5, -5, 1,1,1, 0,0,0, 'rf', 'steel_pbr');
// Pool / jacuzzi on terrace
addPart(138, new THREE.BoxGeometry(3, 1.2, 2), 8, Y_RF+0.6, -8, 1,1,1, 0,0,0, 'rf', 'water');

// ─── LIFT OVERRUN & TANK ROOM (north-west: X=-10 to 0, Z=0 to 10) ───
// Overhead tank (GRP rectangular)
addPart(itemObject['C_mep_Overhead_tank'], new THREE.BoxGeometry(5, 2, 4), -5, Y_RF+1.0, 5, 1,1,1, 0,0,0, 'rf', 'mep');
// Tank room enclosure
addPart(itemObject['C_mep_Overhead_tank'], new THREE.BoxGeometry(7, 3.0, 7), -4, Y_RF+1.5, 5, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');

// Lift overrun columns
addPart(itemObject['C_Roof_Floor_Column'], colGeo,  2, Y_ROOF_COL, 2, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');
addPart(itemObject['C_Roof_Floor_Column'], colGeo, -2, Y_ROOF_COL, 2, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');
// Lift overrun slab
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(5, 0.15, 5), 0, Y_RF+3.5, 2, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');

// Solar panels (roof array — east-facing tilt)
const panelGeo = new THREE.BoxGeometry(1.6, 0.05, 1.0);
for (let pi = -8; pi <= 8; pi += 2) {
    addPart(193, panelGeo, pi, Y_RF+0.6, -9, 1,1,1, -0.35,0,0, 'rf', 'glass_pbr');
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
addPart(itemObject['C_mep_Fire_Pump_Electric'], new THREE.BoxGeometry(4, 2.5, 3), -8, B_DEPTH, -9, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
// Fire pump set
addPart(itemObject['C_mep_Fire_Pump_Electric'], new THREE.BoxGeometry(1.5, 1.0, 0.8), -8, B_DEPTH+0.6, -8, 1,1,1, 0,0,0, 'gf', 'mep');}`;
const B_script=`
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
    'C_boundarywall_ext' : 'G20',
    'C_pool_ext' : 'E2010',
    'C_Pergola_ext' : 'E2010',
    'C_Pool_Waterproofing_Coating_ext' : 'C3020',
    'C_Pool_Wall_Floor_Tiles_ext' : 'C3010',
    'C_Pool_Structure_Equipment' : 'G2020',
    
    'C_pool_rood_deck_balcony' : 'B1020',
    'C_pool_ext' : 'E2010',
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
    'C_hvac_roof' : 'D3030'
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
addPart(itemObject['C_fenceGeo'], fenceGeo,  21, 1.1, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr'); // East
addPart(itemObject['C_fenceGeo'], fenceGeo, -21, 1.1, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr'); // West
addPart(itemObject['C_fenceGeo'], fenceGeo, 0, 1.1,  21, 1,1,1, 0,Math.PI/2,0, 'gf', 'steel_pbr'); // North
addPart(itemObject['C_fenceGeo'], fenceGeo, 0, 1.1, -21, 1,1,1, 0,Math.PI/2,0, 'gf', 'steel_pbr'); // South

// Signboard
addPart(itemObject['C_Signboard'], new THREE.BoxGeometry(3, 2, 0.1), -18, 3.2, -21, 1,1,1, 0,0,0, 'gf', 'paint');

// Ground clearing (demolition layer)
addPart(itemObject['C_Demolishing'], new THREE.PlaneGeometry(42, 42), 0, 0.05, 0, 1,1,1, -Math.PI/2,0,0, 'gf', 'ground');

// ─────────────────────────────────────────────────────────────
// 2. SHORING & EARTHWORKS
// ─────────────────────────────────────────────────────────────
// Shoring piles (perimeter at 3 m centres)
const pileGeo = new THREE.CylinderGeometry(0.25, 0.25, 7, 10);
for (let i = -10; i <= 10; i += 3) {
    addPart(itemObject['C_Shoring'], pileGeo,  12, -3.5, i, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
    addPart(itemObject['C_Shoring'], pileGeo, -12, -3.5, i, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
    addPart(itemObject['C_Shoring'], pileGeo, i, -3.5,  12, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
    addPart(itemObject['C_Shoring'], pileGeo, i, -3.5, -12, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
}
// Shoring I-Beams (waling beams)
const walerGeo = new THREE.BoxGeometry(26, 0.4, 0.35);
addPart(itemObject['C_Shoring_ibeams'], walerGeo, 0, -1.2,  11.85, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], walerGeo, 0, -1.2, -11.85, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], walerGeo, 0, -3.0,  11.85, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], walerGeo, 0, -3.0, -11.85, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], new THREE.BoxGeometry(0.35, 0.4, 26), 11.85, -1.2, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Shoring_ibeams'], new THREE.BoxGeometry(0.35, 0.4, 26),-11.85, -1.2, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr');

// Excavation layers
addPart(itemObject['C_Excavation1'],  new THREE.BoxGeometry(26, 0.1, 26), 0, -1.8, 0, 1,1,1, 0,0,0, 'gf', 'ground_pbr'); // Level 1 cut
addPart(itemObject['C_Excavation13'], new THREE.BoxGeometry(22, 0.1, 22), 0, -3.4, 0, 1,1,1, 0,0,0, 'gf', 'ground_pbr'); // Raft level
addPart(itemObject['C_Excavation2'], new THREE.BoxGeometry(22, 0.2, 22), 0, -3.3, 0, 1,1,1, 0,0,0, 'gf', 'ground_pbr'); // Compacted road-base

// ─────────────────────────────────────────────────────────────
// 3. SUBSTRUCTURE — Foundation & Basement
// ─────────────────────────────────────────────────────────────
// PCC blinding (75 mm)
addPart(itemObject['C_Pcc'], new THREE.BoxGeometry(21, 0.075, 21), 0, -3.25, 0, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
// Horizontal waterproofing membrane
addPart(itemObject['C_Pcc'], new THREE.BoxGeometry(21, 0.04, 21), 0, -3.17, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
// Raft foundation (500 mm thick)
addPart(itemObject['C_Raft'], new THREE.BoxGeometry(20, 0.5, 20), 0, -2.9, 0, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');

// Basement retaining walls (4 sides, h=3.5m)
const retWallH = new THREE.BoxGeometry(20, 3.5, 0.35);
addPart(itemObject['C_Raftbasement_col_wall'], retWallH,  0, B_DEPTH, -10.2, 1,1,1, 0,0,0, 'gf', 'concrete_pbr'); // South
addPart(itemObject['C_Raftbasement_col_wall'],  retWallH,  0, B_DEPTH,  10.2, 1,1,1, 0,0,0, 'gf', 'concrete_pbr'); // North
addPart(itemObject['C_Raftbasement_col_wall'],  retWallH, -10.2, B_DEPTH, 0,  1,1,1, 0,Math.PI/2,0, 'gf', 'concrete_pbr'); // West
addPart(itemObject['C_Raftbasement_col_wall'],  retWallH,  10.2, B_DEPTH, 0,  1,1,1, 0,Math.PI/2,0, 'gf', 'concrete_pbr'); // East

// Basement columns
addColumns(itemObject['C_Raftbasement_col_wall'],  B_DEPTH, 'sub');

// Vertical waterproofing on outside of retaining walls
const retWPGeo = new THREE.BoxGeometry(20.7, 3.5, 0.06);
addPart(itemObject['C_Raftbasement_col_wall'], retWPGeo,  0, B_DEPTH, -10.6, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Raftbasement_col_wall'], retWPGeo,  0, B_DEPTH,  10.6, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Raftbasement_col_wall'], new THREE.BoxGeometry(0.06, 3.5, 20.7), -10.6, B_DEPTH, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr');
addPart(itemObject['C_Raftbasement_col_wall'], new THREE.BoxGeometry(0.06, 3.5, 20.7),  10.6, B_DEPTH, 0, 1,1,1, 0,0,0, 'gf', 'steel_pbr');

// Backfill (shallow ring around basement walls)
addPart(itemObject['C_Backfill'], new THREE.BoxGeometry(34, 3.5, 34), 0, -2.0, 0, 1,1,1, 0,0,0, 'gf', 'ground_pbr');

// ─────────────────────────────────────────────────────────────
// BASEMENT SLAB & INTERNAL FIT-OUT (Parking Level)
// ─────────────────────────────────────────────────────────────
// Basement transfer slab (200 mm)
addPart(itemObject['C_Basement_transfer_slab'], new THREE.BoxGeometry(20, 0.2, 20), 0, -1.6, 0, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');

// Basement floor: polished concrete with parking bay markings
addPart(64, new THREE.BoxGeometry(19.5, 0.05, 19.5), 0, -1.48, 0, 1,1,1, 0,0,0, 'gf', 'asphalt_pbr');

// Ramp from ground to basement (angled slab)
addPart(itemObject['C_Basement_Ramp'], new THREE.BoxGeometry(3.5, 0.2, 6), -7, -0.9, 10, 1,1,1, 0.35,0,0, 'gf', 'concrete_pbr');

// Basement MEP: lighting conduits, drainage pipes
addPart(itemObject['C_mep_roof'], new THREE.CylinderGeometry(0.1, 0.1, 19, 6),  0, -1.3, 0, 1,1,1, 0,0,Math.PI/2, 'gf', 'mep'); // Main drainage
addPart(itemObject['C_mep_roof'], new THREE.CylinderGeometry(0.1, 0.1, 19, 6),  0, -1.3, 0, 1,1,1, 0,Math.PI/2,0, 'gf', 'mep');
// Fire suppression pipe ring
addPart(itemObject['C_mep_roof'], new THREE.TorusGeometry(8, 0.07, 6, 40), 0, -1.1, 0, 1,1,1, Math.PI/2,0,0, 'gf', 'mep');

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
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(20, 0.28, 20), 0, Y_ROOF_SLAB, 0, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');

// Parapet walls (900 mm high, 200 mm thick)
const parapetGeo = new THREE.BoxGeometry(20.4, 0.9, 0.2);
addPart(itemObject['C_Parapet'], parapetGeo, 0, Y_ROOF_SLAB+0.45,  10.2, 1,1,1, 0,0,0, 'rf', 'concrete_pbr'); // North
addPart(itemObject['C_Parapet'], parapetGeo, 0, Y_ROOF_SLAB+0.45, -10.2, 1,1,1, 0,0,0, 'rf', 'concrete_pbr'); // South
addPart(itemObject['C_Parapet'], new THREE.BoxGeometry(0.2, 0.9, 20.4), -10.2, Y_ROOF_SLAB+0.45, 0, 1,1,1, 0,0,0, 'rf', 'concrete_pbr'); // West
addPart(itemObject['C_Parapet'], new THREE.BoxGeometry(0.2, 0.9, 20.4),  10.2, Y_ROOF_SLAB+0.45, 0, 1,1,1, 0,0,0, 'rf', 'concrete_pbr'); // East

// Roof waterproofing membrane
addPart(itemObject['C_RF_Comboroof'], new THREE.BoxGeometry(19.8, 0.04, 19.8), 0, Y_ROOF_SLAB+0.3, 0, 1,1,1, 0,0,0, 'rf', 'bitumen_pbr');

// ─────────────────────────────────────────────────────────────
// 7. ROOF AMENITIES — GYM + PLANT ROOM + TERRACE
// ─────────────────────────────────────────────────────────────
const Y_RF = Y_ROOF_SLAB;   // roof slab top

// ─── GYM BLOCK (south-west quadrant: X=-10 to 0, Z=-10 to 0) ───
const GYM_H = 3.5;
const GYM_Y = Y_RF + GYM_H/2;

// Gym slab (dedicated raised slab)
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(10, 0.15, 10), -5, Y_RF, -5, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');

// Gym walls (blockwork enclosure)
addPart(itemObject['C_blockwall_rf'], new THREE.BoxGeometry(10, GYM_H, 0.2),  -5, GYM_Y,  0.1, 1,1,1, 0,0,0, 'rf', 'block'); // North wall
addPart(itemObject['C_blockwall_rf'], new THREE.BoxGeometry(10, GYM_H, 0.2),  -5, GYM_Y, -10.1, 1,1,1, 0,0,0, 'rf', 'block'); // South wall
addPart(itemObject['C_blockwall_rf'], new THREE.BoxGeometry(0.2, GYM_H, 10),  0.1, GYM_Y, -5, 1,1,1, 0,0,0, 'rf', 'block'); // East wall (glass facade)
addPart(itemObject['C_blockwall_rf'], new THREE.BoxGeometry(0.2, GYM_H, 10), -10.1, GYM_Y,-5, 1,1,1, 0,0,0, 'rf', 'block'); // West wall

// Gym roof slab
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(10.4, 0.15, 10.4), -5, Y_RF+GYM_H, -5, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');

// Gym glazed east facade (panoramic view)
addPart(itemObject['C_Curtain_multistoried'], new THREE.BoxGeometry(0.06, GYM_H, 10), 0.1, GYM_Y, -5, 1,1,1, 0,0,0, 'rf', 'glass_pbr');

// Gym floor: rubber sports flooring
addPart(itemObject['C_finished_Rubber_Tile_flooring_Slab'], new THREE.BoxGeometry(9.8, 0.04, 9.8), -5, Y_RF+0.19, -5, 1,1,1, 0,0,0, 'rf', 'rubber');

// Gym equipment (treadmills, weights area — simplified boxes)
const treadmillGeo = new THREE.BoxGeometry(0.8, 1.2, 1.8);
[-2, -4, -6].forEach(xi => {
    addPart(itemObject['C_finished_Rubber_Tile_flooring_Slab'], treadmillGeo, xi, Y_RF+0.8, -2, 1,1,1, 0,0,0, 'rf', 'steel_pbr');
});
// Free-weight area (bench)
addPart(itemObject['C_finished_Rubber_Tile_flooring_Slab'], new THREE.BoxGeometry(1.2, 0.5, 0.6), -8, Y_RF+0.45, -8, 1,1,1, 0,0,0, 'rf', 'steel_pbr');

// Gym MEP: split AC, ventilation duct
addPart(itemObject['C_mep_roof'], new THREE.BoxGeometry(1, 0.4, 0.25), -1, Y_RF+GYM_H-0.25, -1, 1,1,1, 0,0,0, 'rf', 'mep');
addPart(itemObject['C_mep_roof'], new THREE.BoxGeometry(8, 0.3, 0.4),  -5, Y_RF+GYM_H-0.4,  -5, 1,1,1, 0,0,0, 'rf', 'mep');

// ─── PLANT ROOM (north-east quadrant: X=0 to 10, Z=0 to 10) ───
const PR_H = 3.0;
const PR_Y = Y_RF + PR_H/2;

addPart(itemObject['C_mep_roof'], new THREE.BoxGeometry(8, PR_H, 8), 5, PR_Y, 5, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');
// Plant room roof
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(8.4, 0.15, 8.4), 5, Y_RF+PR_H, 5, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');

// Chiller unit (large)
addPart(itemObject['C_mep_Chillers_Cooling_Systems'], new THREE.BoxGeometry(3, 1.6, 1.2), 5, Y_RF+0.8, 5, 1,1,1, 0,0,0, 'rf', 'mep');
// Cooling tower
addPart(itemObject['C_RF_Slab'], new THREE.CylinderGeometry(0.8, 1.0, 2.0, 12), 8, Y_RF+1.0, 8, 1,1,1, 0,0,0, 'rf', 'mep');
// Pump skid
addPart(itemObject['C_mep_Pumps_Piping'], new THREE.BoxGeometry(2.5, 0.9, 0.8), 3, Y_RF+0.55, 3, 1,1,1, 0,0,0, 'rf', 'mep');
// LV panel / MCC
addPart(itemObject['C_mep_LV_panel_MCC'], new THREE.BoxGeometry(2.2, 2.0, 0.5), 5, Y_RF+1.0, 1.5, 1,1,1, 0,0,0, 'rf', 'mep');
// Fire hose reel cabinet
addPart(itemObject['C_mep_Fire_hose'], new THREE.BoxGeometry(0.7, 0.7, 0.25), 1.2, Y_RF+1.5, 6, 1,1,1, 0,0,0, 'rf', 'mep');

// ─── OPEN TERRACE (south-east quadrant: X=0 to 10, Z=-10 to 0) ───
// Terrace paving / decking
addPart(itemObject['C_finished_flooring_Slab'], new THREE.BoxGeometry(10, 0.06, 10), 5, Y_RF+0.03, -5, 1,1,1, 0,0,0, 'rf', 'paving_pbr');
// Pergola steel posts
const pergPostGeo = new THREE.CylinderGeometry(0.06, 0.06, 2.5, 8);
[[2,-2],[8,-2],[2,-8],[8,-8]].forEach(([x,z]) => {
    addPart(itemObject['B3010'], pergPostGeo, x, Y_RF+1.25, z, 1,1,1, 0,0,0, 'rf', 'steel_pbr');
});
// Pergola beams
addPart(itemObject['C_Pergola_ext'], new THREE.BoxGeometry(6, 0.1, 0.1), 5, Y_RF+2.5, -2, 1,1,1, 0,0,0, 'rf', 'steel_pbr');
addPart(itemObject['C_Pergola_ext'], new THREE.BoxGeometry(6, 0.1, 0.1), 5, Y_RF+2.5, -8, 1,1,1, 0,0,0, 'rf', 'steel_pbr');
addPart(itemObject['C_Pergola_ext'], new THREE.BoxGeometry(0.1, 0.1, 6), 2, Y_RF+2.5, -5, 1,1,1, 0,0,0, 'rf', 'steel_pbr');
addPart(itemObject['C_Pergola_ext'], new THREE.BoxGeometry(0.1, 0.1, 6), 8, Y_RF+2.5, -5, 1,1,1, 0,0,0, 'rf', 'steel_pbr');
// Pool / jacuzzi on terrace
addPart(138, new THREE.BoxGeometry(3, 1.2, 2), 8, Y_RF+0.6, -8, 1,1,1, 0,0,0, 'rf', 'water');

// ─── LIFT OVERRUN & TANK ROOM (north-west: X=-10 to 0, Z=0 to 10) ───
// Overhead tank (GRP rectangular)
addPart(itemObject['C_mep_Overhead_tank'], new THREE.BoxGeometry(5, 2, 4), -5, Y_RF+1.0, 5, 1,1,1, 0,0,0, 'rf', 'mep');
// Tank room enclosure
addPart(itemObject['C_mep_Overhead_tank'], new THREE.BoxGeometry(7, 3.0, 7), -4, Y_RF+1.5, 5, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');

// Lift overrun columns
addPart(itemObject['C_Roof_Floor_Column'], colGeo,  2, Y_ROOF_COL, 2, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');
addPart(itemObject['C_Roof_Floor_Column'], colGeo, -2, Y_ROOF_COL, 2, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');
// Lift overrun slab
addPart(itemObject['C_RF_Slab'], new THREE.BoxGeometry(5, 0.15, 5), 0, Y_RF+3.5, 2, 1,1,1, 0,0,0, 'rf', 'concrete_pbr');

// Solar panels (roof array — east-facing tilt)
const panelGeo = new THREE.BoxGeometry(1.6, 0.05, 1.0);
for (let pi = -8; pi <= 8; pi += 2) {
    addPart(193, panelGeo, pi, Y_RF+0.6, -9, 1,1,1, -0.35,0,0, 'rf', 'glass_pbr');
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
addPart(itemObject['C_mep_Fire_Pump_Electric'], new THREE.BoxGeometry(4, 2.5, 3), -8, B_DEPTH, -9, 1,1,1, 0,0,0, 'gf', 'concrete_pbr');
// Fire pump set
addPart(itemObject['C_mep_Fire_Pump_Electric'], new THREE.BoxGeometry(1.5, 1.0, 0.8), -8, B_DEPTH+0.6, -8, 1,1,1, 0,0,0, 'gf', 'mep');
 }`;
 const C_Script=`
   const itemObjectx = {
    'C_blockwall_gf' : 'B2010',
    'C_blockwall_ff' : 'B2010',
    'C_blockwall_frf' : 'B2010',
    'C_fenceGeo' : 'G2060.20',
    'C_Signboard' : 'G2060.30',
    'C_Demolishing' : 'G10',
    'C_Shoring' : 'A9030.10',
    'C_Shoring_ibeams' : 'A2013',
    'C_Excavation1' : 'G1070.20',
    'C_Excavation13' : 'G1070.20',
    'C_Excavation2' : 'G1070.20',
    'C_Roadbase' : 'G2010.10',
    'C_pcc' : 'A103030',
    'C_pccwaterproofing' : 'A2022',
    'C_Raft' : 'A2010.60',
    'C_Raftbasement_col_wall' : 'G2060.60',
    'C_Waterproofing_vertical' : 'A202000',
    'C_Backfilling' : 'A9010.10',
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
    'C_tiles_inn_basement' : 'C2010.10',
    'C_tiles_inn_gf' : 'C2010.10',
    'C_tiles_inn_ff' : 'C2010.10',
    'C_paint_ext' : 'B101805',
    'C_boundarywall_ext' : 'G20',
    'C_pool_ext' : 'E2010',
    'C_Paving_ext' : 'G2030.30',
    'C_mep_roof' : 'G205800',
    'C_hvac_roof' : 'D3030'
}; 
    
    
    
    const _defaultGenerateStructurex = () => {
        buildingElements = {};
        // ALL CONSTANTS REPLACED WITH itemObject LOOKUP
        // Full structure generation code from your file should be here.
        // --- 1. MOBILIZATION & ENABLING ---
        const fenceGeo = new THREE.BoxGeometry(0.1, 2, 30);
        addPart(itemObject['C_fenceGeo'], fenceGeo, 15, 1, 0, 1, 1, 1, 0, 0, 0, 'gf', 'steel_pbr'); // East
        addPart(itemObject['C_fenceGeo'], fenceGeo, -15, 1, 0, 1, 1, 1, 0, 0, 0, 'gf', 'steel_pbr'); // West
		// North/South fences (Rotated 90 deg Y-axis)
        addPart(itemObject['C_fenceGeo'], fenceGeo, 0, 1, 15, 1, 1, 1, 0, Math.PI/2, 0, 'gf', 'steel_pbr'); // North
        addPart(itemObject['C_fenceGeo'], fenceGeo, 0, 1, -15, 1, 1, 1, 0, Math.PI/2, 0, 'gf', 'steel_pbr'); // South
        
        // 2. Signboard
        addPart(itemObject['C_Signboard'], new THREE.BoxGeometry(1.5, 3, 0.1), 11, 4, 15, 1, 1, 1, 0, -Math.PI/4, 0, 'gf', 'paint');
        
        // 3. Demolishing (Ground clearing)
        addPart(itemObject['C_Demolishing'], new THREE.PlaneGeometry(28, 28), 0, 0.1, 0, 1, 1, 1, -Math.PI/2, 0, 0, 'gf', 'ground');

        // --- 2. SHORING & EARTHWORKS ---
		 // 6. Shoring Works (Piles)
        const pileGeo = new THREE.CylinderGeometry(0.2, 0.2, 6);
        for(let i=-12; i<=12; i+=3) {
            addPart(itemObject['C_Shoring'], pileGeo, 14, -3, i, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
            addPart(itemObject['C_Shoring'], pileGeo, -14, -3, i, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
            addPart(itemObject['C_Shoring'], pileGeo, i, -3, 14, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
            addPart(itemObject['C_Shoring'], pileGeo, i, -3, -14, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
        }
        
        // 8. Shoring I-Beams
        const beamGeo = new THREE.BoxGeometry(28, 0.3, 0.3);
        addPart(itemObject['C_Shoring_ibeams'], beamGeo, 0, -1, 13.8, 1, 1, 1, 0, 0, 0, 'gf', 'steel_pbr');
        addPart(itemObject['C_Shoring_ibeams'], beamGeo, 0, -3, 13.8, 1, 1, 1, 0, 0, 0, 'gf', 'steel_pbr');
        
        // 9, 13. Excavation
        addPart(itemObject['C_Excavation1'], new THREE.BoxGeometry(28, 0.1, 28), 0, -4.6, 0, 1, 1, 1, 0, 0, 0, 'gf', 'ground_pbr');
        addPart(itemObject['C_Excavation2'], new THREE.BoxGeometry(18, 0.1, 18), 0, -4.8, 0, 1, 1, 1, 0, 0, 0, 'gf', 'ground_pbr');
        
        // 14. Road Base
        addPart(itemObject['C_Roadbase'], new THREE.BoxGeometry(18, 0.2, 18), 0, -4.7, 0, 1, 1, 1, 0, 0, 0, 'gf', 'ground_pbr');

        // --- 3. SUBSTRUCTURE ---
        // 19. PCC
        addPart(itemObject['C_pcc'], new THREE.BoxGeometry(17, 0.1, 17), 0, -4.6, 0, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
        
        // 48. Waterproofing
        addPart(itemObject['C_pccwaterproofing'], new THREE.BoxGeometry(17, 0.05, 17), 0, -4.55, 0, 1, 1, 1, 0, 0, 0, 'gf', 'steel');
        
        // 20. Raft
        addPart(itemObject['C_Raft'], new THREE.BoxGeometry(16, 0.8, 16), 0, -4.1, 0, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
        
        // 21. Basement Cols & Walls
        const colGeo = new THREE.BoxGeometry(0.6, 3.5, 0.6);
        [[-7,-7], [7,-7], [-7,7], [7,7]].forEach(p => {
            addPart(itemObject['C_Raftbasement_col_wall'], colGeo, p[0], -2.0, p[1], 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
        });
        
        // Retaining Walls
        const wallLong = new THREE.BoxGeometry(16, 3.5, 0.3);
        addPart(itemObject['C_Raftbasement_col_wall'], wallLong, 0, -2.0, 7.85, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
        addPart(itemObject['C_Raftbasement_col_wall'], wallLong, 0, -2.0, -7.85, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
        addPart(itemObject['C_Raftbasement_col_wall'], wallLong, 7.85, -2.0, 0, 1, 1, 1, 0, Math.PI/2, 0, 'gf', 'concrete_pbr');
        addPart(itemObject['C_Raftbasement_col_wall'], wallLong, -7.85, -2.0, 0, 1, 1, 1, 0, Math.PI/2, 0, 'gf', 'concrete_pbr');
        
        // 49. Waterproofing Vertical
        addPart(itemObject['C_Waterproofing_vertical'], new THREE.BoxGeometry(16.2, 3.5, 0.05), 0, -2.0, 8.05, 1, 1, 1, 0, 0, 0, 'gf', 'steel_pbr');
        
        // 17. Backfilling
        addPart(itemObject['C_Backfilling'], new THREE.BoxGeometry(30, 4, 30), 0, -2, 0, 1, 1, 1, 0, 0, 0, 'gf', 'ground_pbr');

        // --- 4. SUPERSTRUCTURE - GF ---
        addPart(itemObject['C_SUPERSTRUCTURE_gf'], new THREE.BoxGeometry(16.5, 0.3, 16.5), 0, 0, 0, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
        [[-7,-7], [7,-7], [-7,7], [7,7]].forEach(p => addPart(itemObject['C_SUPERSTRUCTURE_beam_ff'], colGeo, p[0], 1.9, p[1], 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr'));
        
        // 39. GF Blockwork
        const blockWall = new THREE.BoxGeometry(16, 3.5, 0.2);
        addPart(itemObject['C_blockwall_gf'], blockWall, 0, 1.9, 7.5, 1, 1, 1, 0, 0, 0, 'gf', 'block');
        addPart(itemObject['C_blockwall_gf'], blockWall, 0, 1.9, -7.5, 1, 1, 1, 0, 0, 0, 'gf', 'block');
        addPart(itemObject['C_blockwall_gf'], blockWall, 7.5, 1.9, 0, 1, 1, 1, 0, Math.PI/2, 0, 'gf', 'block');
        addPart(itemObject['C_blockwall_gf'], blockWall, -7.5, 1.9, 0, 1, 1, 1, 0, Math.PI/2, 0, 'gf', 'block');

        // --- 5. SUPERSTRUCTURE - FF ---
        addPart(itemObject['C_SUPERSTRUCTURE_ff'], new THREE.BoxGeometry(17, 0.3, 17), 0, 3.8, 0, 1, 1, 1, 0, 0, 0, 'f1', 'concrete_pbr');
        [[-7,-7], [7,-7], [-7,7], [7,7]].forEach(p => addPart(itemObject['C_SUPERSTRUCTURE_beam_ff'], colGeo, p[0], 5.7, p[1], 1, 1, 1, 0, 0, 0, 'f1', 'concrete_pbr'));
        
        // 40. FF Blockwork
        addPart(itemObject['C_blockwall_ff'], blockWall, 0, 5.7, 7.5, 1, 1, 1, 0, 0, 0, 'f1', 'block');
        addPart(itemObject['C_blockwall_ff'], blockWall, 0, 5.7, -7.5, 1, 1, 1, 0, 0, 0, 'f1', 'block');
        addPart(itemObject['C_blockwall_ff'], blockWall, 7.5, 5.7, 0, 1, 1, 1, 0, Math.PI/2, 0, 'f1', 'block');
        addPart(itemObject['C_blockwall_ff'], blockWall, -7.5, 5.7, 0, 1, 1, 1, 0, Math.PI/2, 0, 'f1', 'block');

        // --- 6. SUPERSTRUCTURE - ROOF ---
        addPart(itemObject['C_SUPERSTRUCTURE_rf'], new THREE.BoxGeometry(17, 0.3, 17), 0, 7.6, 0, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr');
        const parapet = new THREE.BoxGeometry(17, 1, 0.2);
        addPart(itemObject['C_SUPERSTRUCTURE_parapet'], parapet, 0, 8.2, 8.4, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr');
        addPart(itemObject['C_SUPERSTRUCTURE_parapet'], parapet, 0, 8.2, -8.4, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr');
        addPart(itemObject['C_SUPERSTRUCTURE_parapet'], parapet, 8.4, 8.2, 0.0, 1, 1, 1, 0, Math.PI/2, 0, 'rf', 'concrete_pbr');
        addPart(itemObject['C_SUPERSTRUCTURE_parapet'], parapet, -8.4, 8.2, 0.0, 1, 1, 1, 0, Math.PI/2, 0, 'rf', 'concrete_pbr');
        addPart(itemObject['C_SUPERSTRUCTURE_beam_rf'], new THREE.BoxGeometry(4, 3, 4), 5, 9.1, 5, 1, 1, 1, 0, 0, 0, 'rf', 'block');

        // --- 7. UPPER ROOF ---
        addPart(itemObject['C_SUPERSTRUCTURE_urf'], new THREE.BoxGeometry(0.4, 3, 0.4), 5, 9.1, 5, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr');
        addPart(itemObject['C_SUPERSTRUCTURE_beam_urf'], new THREE.BoxGeometry(4.5, 0.2, 4.5), 5, 10.7, 5, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr');
        addPart(itemObject['C_SUPERSTRUCTURE_parapet_urf'], new THREE.BoxGeometry(4.500, 0.800, 0.100), 5, 11.200, 7.200, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr');
        addPart(itemObject['C_SUPERSTRUCTURE_parapet_urf'], new THREE.BoxGeometry(4.500, 0.800, 0.100), 5, 11.200, 2.750, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr');
        addPart(itemObject['C_SUPERSTRUCTURE_parapet_urf'], new THREE.BoxGeometry(4.500, 0.800, 0.100), 2.800, 11.200, 5, 1, 1, 1, 0, Math.PI/2, 0, 'rf', 'concrete_pbr');
        addPart(itemObject['C_SUPERSTRUCTURE_parapet_urf'], new THREE.BoxGeometry(4.500, 0.800, 0.100), 7.2, 11.200, 5, 1, 1, 1, 0, Math.PI/2, 0, 'rf', 'concrete_pbr');

        // --- 8, 9, 10. FINISHES ---
		// Plaster (Inner Skins)
        const plasterGeo = new THREE.BoxGeometry(15.8, 3.4, 0.05);
        addPart(itemObject['C_plaster_inn_basement'], plasterGeo, 0, -2.0, 7.7, 1, 1, 1, 0, 0, 0, 'gf', 'plaster');
        addPart(itemObject['C_plaster_inn_gf'], plasterGeo, 0, 1.9, 7.3, 1, 1, 1, 0, 0, 0, 'gf', 'plaster');
        addPart(itemObject['C_plaster_inn_ff'], plasterGeo, 0, 5.7, 7.3, 1, 1, 1, 0, 0, 0, 'f1', 'plaster');
        
        // Tiles
        addPart(itemObject['C_tiles_inn_basement'], new THREE.BoxGeometry(15, 0.05, 15), 0, -3.65, 0, 1, 1, 1, 0, 0, 0, 'gf', 'tile_pbr');
        addPart(itemObject['C_tiles_inn_gf'], new THREE.BoxGeometry(16, 0.05, 16), 0, 0.2, 0, 1, 1, 1, 0, 0, 0, 'gf', 'tile_pbr');
        addPart(itemObject['C_tiles_inn_ff'], new THREE.BoxGeometry(16, 0.05, 16), 0, 4.0, 0, 1, 1, 1, 0, 0, 0, 'f1', 'tile_pbr');

        // --- 11. EXTERNAL ---
		// 81. External Paint
        addPart(itemObject['C_paint_ext'], new THREE.BoxGeometry(16.4, 7.6, 16.4), 0, 3.8, 0, 1, 1, 1, 0, 0, 0, 'ext', 'paint');
        
        // 135. Boundary Wall
        const bWall = new THREE.BoxGeometry(40, 2, 0.3);
        addPart(itemObject['C_boundarywall_ext'], bWall, 0, 1, 19, 1, 1, 1, 0, 0, 0, 'ext', 'block');
        addPart(itemObject['C_boundarywall_ext'], bWall, 0, 1, -19, 1, 1, 1, 0, 0, 0, 'ext', 'block');
        addPart(itemObject['C_boundarywall_ext'], bWall, 19.85, 1, 0, 1, 1, 1, 0, Math.PI/2, 0, 'ext', 'block');
        addPart(itemObject['C_boundarywall_ext'], bWall, -19.85, 1, 0, 1, 1, 1, 0, Math.PI/2, 0, 'ext', 'block');
        
        // 138. Pool
        addPart(itemObject['C_pool_ext'], new THREE.BoxGeometry(4, 1.500, 6), 12, 0.500, 0, 1, 1, 1, 0, 0, 0, 'ext', 'water');
        
        // 140. Paving
        addPart(itemObject['C_Paving_ext'], new THREE.BoxGeometry(35, 0.1, 35), 0, 0.1, 0, 1, 1, 1, 0, 0, 0, 'ext', 'paving_pbr');

        // --- 12. MEP ---
        addPart(itemObject['C_mep_roof'], new THREE.BoxGeometry(1, 1, 2), 5, 8.6, -5, 1, 1, 1, 0, 0, 0, 'rf', 'mep');
        const acUnit = new THREE.BoxGeometry(1, 1, 0.5);
        addPart(itemObject['C_hvac_roof'], acUnit, 2, 8.1, 8, 1, 1, 1, 0, 0, 0, 'rf', 'mep');
        addPart(itemObject['C_hvac_roof'], acUnit, -2, 8.1, 8, 1, 1, 1, 0, 0, 0, 'rf', 'mep');
    }`;
    
    // --- INITIALIZATION ---
    const init = async (domId) => {
        container = document.getElementById(domId);
        if (!container) return;

        const existingTooltip = document.getElementById('bim-tooltip');
        const existingLoading = document.getElementById('bim-loading');
        container.innerHTML = '';
        if (existingLoading) container.appendChild(existingLoading);
        if (existingTooltip) container.appendChild(existingTooltip);
        tooltipEl = existingTooltip;

        scene = new THREE.Scene();
        scene.background = new THREE.Color(0x222222);

        const gridHelper = new THREE.GridHelper(60, 60, 0x555555, 0x333333);
        scene.add(gridHelper);

        const width = container.clientWidth || 600;
        const height = container.clientHeight || 400;
        camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
        camera.position.set(40, 30, 40);

        renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(width, height);
        renderer.shadowMap.enabled = true;
        container.appendChild(renderer.domElement);
		// FIX [7]: Add listeners for both mouse and touch events
        renderer.domElement.addEventListener('click', onCanvasClick, false);
        renderer.domElement.addEventListener('touchend', onCanvasTouch, false);
        renderer.domElement.addEventListener('dblclick', onCanvasDblClick, false);

        const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
        scene.add(hemiLight);
const sun = new THREE.DirectionalLight(0xffeeaa, 2)
sun.position.set(5, 10, 2)

 sun.castShadow = true;
 scene.add(sun)
const ambient = new THREE.AmbientLight(0xffffff, 0.2)
scene.add(ambient)

let timeOfDay = 0.25
        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(20, 50, 20);
        dirLight.castShadow = false;
        //scene.add(dirLight);
        const pmremGenerator = new THREE.PMREMGenerator(renderer);
        pmremGenerator.compileEquirectangularShader();
        new THREE.RGBELoader()
            .setDataType(THREE.UnsignedByteType)
            .load('./js/textures/hdr/environment.hdr', (texture) => {
                const envMap = pmremGenerator.fromEquirectangular(texture).texture;
                scene.background = envMap;
                scene.environment = envMap;
                texture.dispose();
                pmremGenerator.dispose();
            }, undefined, (err) => {
                console.error('An error occurred loading the HDR environment.', err);
                scene.background = new THREE.Color(0x222222); // Fallback color
            });
			
// --- END: HDR Environment Loading --
        controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.target.set(0, 5, 0);

        // --- DYNAMIC STRUCTURE LOADING ---
        buildingElements = {}; // Clear previous elements
        let bimCode = null;

        if (window.AppState && window.AppState.currentJobNo && window.DB) {
            const siteData = await window.DB.getSiteData(window.AppState.currentJobNo);
            
            // Allow testing unsaved scripts directly from the BIM Designer
            const editorArea = document.getElementById('bim-code-area');
            if (editorArea && editorArea.value && editorArea.value.trim() !== '') {
                bimCode = editorArea.value;
            } else {
                bimCode = siteData?.bimCode;
            }
        }

        try {
            if (bimCode) {
                console.log ('loading bimcode from bimde designer module:');
                console.log (bimCode);
                console.log("BIMViewer: Loading structure from custom BIM code (length:", bimCode.length, ")");
                //alert('hhh');
                // Preprocess: auto-quote UniFormat-style task IDs in addPart calls
                // Matches addPart(A202.11.1, ...) and converts to addPart('A202.11.1', ...)
                 //buildingElements = {}; // Clear previous 
               // 1. Remove comments first
const processedCode = bimCode.replace(
                    /addPart\(\s*([A-Za-z][A-Za-z0-9]*(?:\.[A-Za-z0-9]+)+)\s*,/g,
                    (match, id) => `addPart('${id}',`
                );
                 try {
                let codeToRun = processedCode;
 //alert('hhh1');
    // FIX 1: If the script defines the _defaultGenerateStructure function,
    // append an invocation call to actually execute it.
    if (codeToRun.includes('_defaultGenerateStructurex')) {
        codeToRun += '\n_defaultGenerateStructurex();';
    } else if (codeToRun.includes('_defaultGenerateStructure')) {
        codeToRun += '\n_defaultGenerateStructure();';
    }
 //alert('hhh3');

    // Compile the code into an executable function
    const customGenerator1 = new Function('addPart', 'THREE', 'buildingElements', codeToRun);
    //alert('hhh4');
    
    // Execute the function. Pass a dummy object so we don't clear module's buildingElements 
    // if the inner script reassigns the 'buildingElements' parameter.
    customGenerator1(addPart, THREE, {});
     //alert('hhh5');
//alert('hhh6');
    console.log('BIM Code executed and buildingElements loaded successfully.');
     console.log(buildingElements);
} catch (error) {
    console.error('--- BIM Code Execution Failed ---');
    console.error(error);

    let failingLine = window.__currentBimLine;
    let isCompilationError = false;

    // If runtime tracker is 0, it failed during compilation (SyntaxError)
    if (!failingLine) {
        isCompilationError = true;
        if (error.lineNumber !== undefined) {
            failingLine = error.lineNumber;
        } else if (error.stack) {
            const match = error.stack.match(/(?:\(<anonymous>|at anonymous|eval|Function):(\d+):(\d+)/) 
                          || error.stack.match(/:(\d+):(\d+)/);
            if (match) {
                // Offset by 2 lines to account for the dynamic function wrapper
                failingLine = Math.max(1, parseInt(match[1], 10) - 2);
            }
        }
    }

    if (failingLine) {
        const errorType = isCompilationError ? 'Compilation / Syntax Error' : 'Runtime Execution Error';
        console.error(`[Error Location] Detected failing line: Line ${failingLine} (${errorType} in compacted code)`);
        
        // Print context window
        console.error('--- Error Context Window (Compacted Code) ---');
        const startIdx = Math.max(0, failingLine - 3);
        const endIdx = Math.min(lines.length - 1, failingLine + 2);
        for (let i = startIdx; i <= endIdx; i++) {
            const pointer = (i + 1 === failingLine) ? '>>> ' : '    ';
            console.error(`${pointer}Line ${i + 1}: ${lines[i]}`);
        }
        console.error('--------------------------------------------');
        
        alert(`Error at Line ${failingLine}: ${error.message}\nCheck your browser console (F12) for context.`);
    } else {
        alert(`Failed to execute script: ${error.message}`);
    }
    
    // Render default as absolute fallback
    //_defaultGenerateStructure();
    _defaultGenerateStructure();
     console.log('E.....buildingElements');
     console.log(buildingElements);
}
console.log('F.....buildingElements');

     console.log(buildingElements);
     //alert('hhh7');           
            } else {
                console.log("BIMViewer: No custom BIM code found, loading default structure.");
               // _defaultGenerateStructure();
            }
        } catch (e) {
            console.log("BIMViewer: Error executing BIM code.", e);
            alert(`There was an error in the custom BIM code: ${e.message}\nLoading the default model instead.`);
          //  _defaultGenerateStructure();
        }
        
//////////////////////// new processed code////////
 console.log("BIMViewer: processed code");

   console.log(buildingElements);
        if (animationId) cancelAnimationFrame(animationId);
        animate();
console.log('loading... buildingElements');
console.log(buildingElements);
        // Show ghost model on initial load (all elements visible as wireframe)
        for (const [taskIdStr, meshes] of Object.entries(buildingElements)) {
            meshes.forEach(mesh => {
                mesh.visible = true;
                mesh.material = MATS.ghost;
                mesh.userData.currentState = 'ghost';
            });
        }

        setTimeout(onWindowResize, 100);
        window.addEventListener('resize', onWindowResize, false);
    };
    const onCanvasClick = (event) => {
        event.preventDefault();
        const rect = renderer.domElement.getBoundingClientRect();
        mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
        performRaycast();
    };
// Double-click: zoom to extents (fit all visible elements in view)
    const onCanvasDblClick = (event) => {
        event.preventDefault();
        const box = new THREE.Box3();
        let hasVisible = false;
        scene.traverse(obj => {
            if (obj.isMesh && obj.visible) {
                box.expandByObject(obj);
                hasVisible = true;
            }
        });
        if (!hasVisible) return;

        const center = new THREE.Vector3();
        const size = new THREE.Vector3();
        box.getCenter(center);
        box.getSize(size);

        const maxDim = Math.max(size.x, size.y, size.z);
        const fov = camera.fov * (Math.PI / 180);
        let dist = (maxDim / 2) / Math.tan(fov / 2) * 1.35;// 1.35 = padding factor
        dist = Math.max(dist, 5);
// Animate camera to the new position
        const targetPos = new THREE.Vector3(
            center.x + dist * 0.6,
            center.y + dist * 0.4,
            center.z + dist * 0.6
        );

        const startPos = camera.position.clone();
        const startTarget = controls.target.clone();
        const duration = 600;// ms
        const startTime = performance.now();

        const animateZoom = (now) => {
            const elapsed = now - startTime;
            const t = Math.min(elapsed / duration, 1);
			 // Ease out cubic
            const ease = 1 - Math.pow(1 - t, 3);

            camera.position.lerpVectors(startPos, targetPos, ease);
            controls.target.lerpVectors(startTarget, center, ease);
            controls.update();

            if (t < 1) requestAnimationFrame(animateZoom);
        };
        requestAnimationFrame(animateZoom);
    };
 // FIX [7]: Handler for touch events on tablets/phones
    const onCanvasTouch = (event) => {
        event.preventDefault();
        if (event.changedTouches.length > 0) {
            const touch = event.changedTouches[0];
            const rect = renderer.domElement.getBoundingClientRect();
            mouse.x = ((touch.clientX - rect.left) / rect.width) * 2 - 1;
            mouse.y = -((touch.clientY - rect.top) / rect.height) * 2 + 1;
            performRaycast();
        }
    };

    let selectedMesh = null;
    let selectedMeshOrigMat = null;
//alert('gg1');
    const findTaskForMesh = (userData, scheduleData, mappings, cbsLinks = {}, boq = []) => {
        if (!scheduleData || !userData) return null;
        const taskIdStr = String(userData.taskId);
        const meshFloor = String(userData.floor || '').toLowerCase();
        //alert('gg2');
        return scheduleData.find(t => {
            // 1. Direct Task ID match
            if (String(t.id) === taskIdStr) return true;
            
            // 2. Collect all uniformat codes for this task
            let uniCodes = new Set();
            if (t.uniformat) uniCodes.add(String(t.uniformat).toLowerCase());
            if (mappings?.['task_' + t.id]) uniCodes.add(String(mappings['task_' + t.id]).toLowerCase());
            if (t.tenderCode) uniCodes.add(String(t.tenderCode).toLowerCase());

            // 3. Also add uniformat codes from linked BOQ items
            const linked = cbsLinks[t.id] || cbsLinks[String(t.id)] || [];
            linked.forEach(boqId => {
                const bItem = boq.find(b => String(b.id) === String(boqId));
                if (bItem) {
                    if (bItem.uniformat) uniCodes.add(String(bItem.uniformat).toLowerCase());
                    if (mappings?.[boqId]) uniCodes.add(String(mappings[boqId]).toLowerCase());
                    if (bItem.tenderCode) uniCodes.add(String(bItem.tenderCode).toLowerCase());
                }
            });

            // 4. UniFormat + Floor match against collected codes
            const lowMeshId = String(taskIdStr).toLowerCase();
            
            for (const lowUni of uniCodes) {
                // Exact UniFormat match with optional floor check
                if (lowUni === lowMeshId) {
                    if (meshFloor === 'all' || !t.floor) return true;
                    if (String(t.floor).toLowerCase() === meshFloor) return true;
                }
                
                // Floor-specific UniFormat match (e.g., Task: "A1010.gf" matches Mesh: "A1010" + floor "gf")
                if (meshFloor && meshFloor !== 'all') {
                    const meshCombined = lowMeshId + "." + meshFloor;
                    if (lowUni === meshCombined) return true;
                }
                
                // Task-specific combined match (e.g., Task: "A1010" + floor "gf" matches Mesh: "A1010.gf")
                if (t.floor) {
                    const taskCombined = (lowUni + "." + String(t.floor).toLowerCase());
                    if (taskCombined === lowMeshId) return true;
                }
            }

            return false;
        });
    };

    const performRaycast = () => {
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(scene.children);
 // Restore previously selected mesh
        if (selectedMesh && selectedMeshOrigMat) {
            selectedMesh.material = selectedMeshOrigMat;
            selectedMesh = null;
            selectedMeshOrigMat = null;
        }

        if (intersects.length > 0) {
            const object = intersects[0].object;
            if (object.userData && object.userData.taskId) {
                showTooltip(object.userData);
  // Highlight selected element
                selectedMeshOrigMat = object.material;
                selectedMesh = object;
                object.material = new THREE.MeshBasicMaterial({ color: 0xffff00, transparent: true, opacity: 0.8 });
            }
        } else {
            if (tooltipEl) tooltipEl.style.display = 'none';
        }
    };

    const showTooltip = async (data) => {
        if (!tooltipEl || !window.DOMElements) return;

        const siteData = await window.DB.getSiteData(window.AppState.currentJobNo);
        const mappings = siteData?.boqUniformatMapping || {};
        const cbsLinks = siteData?.cbsWbsLinks || {};
        const boq = siteData?.boq || [];
        
        const task = findTaskForMesh(data, window.currentScheduleData, mappings, cbsLinks, boq);
        const taskName = task ? task.name : `Task ID: ${data.taskId}`;

        let progress = '0%';
        let workDoneValue = 0;
        let progressPercent = 0;
        let uniformatInfo = '';
        let linkedBoqCount = 0;
        // Get UniFormat code for this task
        const taskUniCode = mappings['task_' + data.taskId] || (task && (task.uniformat || task.tenderCode)) || '';
        if (taskUniCode) {
            uniformatInfo = taskUniCode;
        }
// Method 1: CBS-WBS direct links (highest priority for cost)
        const directLinks = cbsLinks[data.taskId] || cbsLinks[parseInt(data.taskId)] || [];
        if (directLinks.length > 0) {
            linkedBoqCount = directLinks.length;
            const linkedItems = (siteData?.boq || []).filter(item => directLinks.includes(item.id));
            linkedItems.forEach(item => {
                const itemProgress = (item.prev_perc || 0) + (item.curr_perc || 0);
                const amount = (item.qty || 0) * (item.rate || 0);
                workDoneValue += amount;
                progressPercent = Math.max(progressPercent, itemProgress);
            });
        }
		 // Method 2: via Uniformat code
        else if (taskUniCode) {
            //console.log('BV taskUniCode : '+ taskUniCode);
          
            const mappedBoqIds = Object.entries(mappings)
                .filter(([boqId, uniCode]) => uniCode === taskUniCode && !boqId.startsWith('task_'))
                .map(([boqId]) => boqId);
            
            if (mappedBoqIds.length > 0) {
                linkedBoqCount = mappedBoqIds.length;
                const linkedBoqItems = (siteData?.boq || []).filter(item => mappedBoqIds.includes(item.id));
                linkedBoqItems.forEach(item => {
                    const itemProgress = (item.prev_perc || 0) + (item.curr_perc || 0);
                    const amount = (item.qty || 0) * (item.rate || 0);
                    workDoneValue += amount;
                    progressPercent = Math.max(progressPercent, itemProgress);
                });
            }
        }
 // Fallback: direct BOQ item match
        if (workDoneValue === 0) {
            let boqItem = siteData?.boq?.find(item => String(item.id) === String(data.taskId));
            if (boqItem) {
                progressPercent = (boqItem.prev_perc || 0) + (boqItem.curr_perc || 0);
                const amount = (boqItem.qty || 0) * (boqItem.rate || 0);
                workDoneValue = amount * (progressPercent / 100);
            } else if (task) {
			// Time-based progress fallback
                const now = new Date().getTime();
                const start = new Date(task.start).getTime();
                const end = new Date(task.end).getTime();
                if (now >= end) {
                    progressPercent = 100;
                } else if (now > start) {
                    progressPercent = Math.round(((now - start) / (end - start)) * 100);
                }
            }
        }
        
        progress = `${progressPercent.toFixed(0)}%`;

        if (window.DOMElements.bimItemName && window.DOMElements.bimItemStatus && window.DOMElements.bimItemProgress) {
            window.DOMElements.bimItemName.textContent = taskName;
            window.DOMElements.bimItemStatus.textContent = data.currentState.toUpperCase();
            window.DOMElements.bimItemProgress.innerHTML = `
                ${progress}
                ${uniformatInfo ? `<div style="font-size:0.85em; margin-top:3px; color:#64b5f6;">UniFormat: ${uniformatInfo}</div>` : ''}
                ${task && task.floor ? `<div style="font-size:0.85em; color:#aaa;">Floor: ${task.floor}</div>` : ''}
                <div style="font-size: 0.9em; margin-top: 5px; color: #28a745; font-weight: bold;">
                    ${workDoneValue > 0 ? 'Value: ' + workDoneValue.toLocaleString('en-AE', { style: 'currency', currency: 'AED' }) : ''}
                    ${linkedBoqCount > 0 ? `<div style="font-size:0.85em; color:#ffc107;">Linked BOQ: ${linkedBoqCount} items</div>` : ''}
                </div>
            `;
            tooltipEl.style.display = 'block';
        }
    };

    const onWindowResize = () => {
        if (!camera || !renderer || !container) return;
        const width = container.clientWidth;
        const height = container.clientHeight;
        if (width === 0 || height === 0) return;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    };

    const animate = () => {
        animationId = requestAnimationFrame(animate);
        if (controls) controls.update();
        if (renderer && scene && camera) renderer.render(scene, camera);
    };

    const updateSimulation = async (currentDate) => {
        
        if (!currentDate || isNaN(new Date(currentDate).getTime())) return;
        const curMs = new Date(currentDate).getTime();
        if (!window.currentScheduleData || !window.AppState.currentJobNo) return;
 // --- NEW: Fetch project progress for material override --

        const siteData = await window.DB.getSiteData(window.AppState.currentJobNo);
        //console.log('BV siteData' + siteData);
        //console.log( siteData);
        const projectProgress = siteData?.progress || 0;
        const mappings = siteData?.boqUniformatMapping || {};
        const cbsLinks = siteData?.cbsWbsLinks || {};
         console.log(mappings);
         console.log(cbsLinks);
        const boq = siteData?.boq || [];
       //alert('gg');
        const activeTasksList = document.getElementById('active-tasks-list');
        const meshDebugUl = document.getElementById('mesh-debug-ul');
        let activeTasksHTML = '<h5>Current Activities</h5><ul>';
        let meshDebugHTML = '';
        let hasActive = false;

        let activeTaskNames = new Set();
// console.log('buildingElements task:');
//  console.log(buildingElements);
        for (const [taskIdStr, meshes] of Object.entries(buildingElements)) {
            meshes.forEach(mesh => {
                const meshFloor = mesh.userData.floor;
                // console.log('meshFloor :' + meshFloor);
                 // Find matching task by ID or by Uniformat + Floor
                const task = findTaskForMesh(mesh.userData, window.currentScheduleData, mappings, cbsLinks, boq, siteData);
                
                // Construct Debug List HTML
                const isManualMapMode = document.getElementById('gantt-manual-mesh-map')?.checked;
                
                if (task) {
                    const taskUniLabel = task.uniformat || task.tenderCode || '';
                    const taskDisplayName = taskUniLabel ? `[${taskUniLabel}] ${task.name}` : task.name;
                    meshDebugHTML += `<li style="color:green; margin-bottom:2px;">✅ <b>${taskIdStr}</b> (Floor: ${meshFloor}) ➡️ Mapped to: <span style="text-decoration:underline;">${taskDisplayName}</span></li>`;
                } else {
                    let dropdownHTML = '';
                    if (isManualMapMode && window.currentScheduleData) {
                        const optHtml = window.currentScheduleData.map(t => {
                            const uniNo = t.uniformat || t.tenderCode || '';
                            const label = uniNo ? `[${uniNo}] ${t.name}` : t.name;
                            return `<option value="${t.id}">${label}</option>`;
                        }).join('');
                        const uniqueId = String(taskIdStr).replace(/[^a-zA-Z0-9]/g, '_') + '_' + String(meshFloor||'nofloor').replace(/[^a-zA-Z0-9]/g, '_');
                        dropdownHTML = `
                            <div style="margin-top:4px; display:flex; flex-direction:column; gap:4px; align-items:flex-start;">
                                <select id="sel-${uniqueId}" class="bim-mesh-select" data-task-str="${taskIdStr}" data-mesh-floor="${meshFloor}" style="font-size:10px; max-width:200px; padding:2px; border-radius:3px;"
                                    onchange="(function(sel){
                                        if(!document.getElementById('bim-common-apply-similar')?.checked) return;
                                        var baseId = sel.getAttribute('data-task-str');
                                        var selectedVal = sel.value;
                                        if(!selectedVal || !window.currentScheduleData) return;
                                        var selTask = window.currentScheduleData.find(function(t){return String(t.id)===selectedVal});
                                        if(!selTask) return;
                                        var baseName = selTask.name.toLowerCase().replace(/\\s*\\(.*?\\)\\s*/g,'').replace(/[-_]?(gf|ff|rf|f1|f2|f3|basement|ground|first|second|third|roof|ext|urf)$/i,'').trim();
                                        document.querySelectorAll('.bim-mesh-select').forEach(function(otherSel){
                                            if(otherSel===sel || otherSel.value) return;
                                            var otherBase = otherSel.getAttribute('data-task-str');
                                            if(otherBase === baseId) {
                                                var otherFloor = otherSel.getAttribute('data-mesh-floor')||'';
                                                var match = window.currentScheduleData.find(function(t){
                                                    var tName = t.name.toLowerCase().replace(/\\s*\\(.*?\\)\\s*/g,'').replace(/[-_]?(gf|ff|rf|f1|f2|f3|basement|ground|first|second|third|roof|ext|urf)$/i,'').trim();
                                                    return tName===baseName && String(t.id)!==selectedVal;
                                                });
                                                if(match) otherSel.value = String(match.id);
                                                else otherSel.value = selectedVal;
                                            }
                                        });
                                    })(this)">
                                    <option value="">-- Select Task --</option>
                                    ${optHtml}
                                </select>
                            </div>
                        `;
                    }
                    meshDebugHTML += `<li style="color:red; margin-bottom:2px; font-weight:bold;">
                        ❌ <b>${taskIdStr}</b> (Floor: ${meshFloor}) ➡️ UNMAPPED
                        ${dropdownHTML}
                    </li>`;
                }

//                 console.log('buildingElements task:');
//          console.log(task);
                let state = 'ghost';
                let progress = 0;
                
                if (projectProgress >= 95 && (taskIdStr === '1' || taskIdStr === '2')) {
                    state = 'air'; // Make fence and signboard invisible
                } else if (task && task.start && task.end) {
                    const startMs = new Date(task.start).getTime();
                    const endMs = new Date(task.end).getTime();

                    if (curMs >= endMs) {
                        state = 'done';
                        progress = 1;
                    } else if (curMs >= startMs) {
                        state = 'active';
                        const duration = endMs - startMs;
                        progress = duration > 0 ? (curMs - startMs) / duration : 0;
                        if (!activeTaskNames.has(task.name)) {
                            activeTasksHTML += `<li>${task.name} <span class="progress">${Math.round(progress * 100)}%</span></li>`;
                            activeTaskNames.add(task.name);
                            hasActive = true;
                        }
                    } else {
                        state = 'air'; // Hide future tasks
                    }
                }

                if (currentFilter !== 'all' && mesh.userData.floor !== currentFilter) {
                    mesh.visible = false;
                } else {
                    updateMeshState(mesh, state, progress, mesh.userData.matOverride);
                }
            });
        }
 //alert('gg2');
        if (!hasActive) activeTasksHTML += '<li style="color:#999;">No active tasks...</li>';
        activeTasksHTML += '</ul>';
        if (activeTasksList) activeTasksList.innerHTML = activeTasksHTML;
        if (meshDebugUl) {
            const isManualMapMode = document.getElementById('gantt-manual-mesh-map')?.checked;
            let controlsHeaderHtml = '';
            if (isManualMapMode) {
                controlsHeaderHtml = `
                    <li style="list-style:none; margin-left:-15px;">
                        <div style="display:flex; flex-wrap:wrap; gap:10px; align-items:center; margin-bottom:10px; background:#f5f5f5; padding:8px; border-radius:4px; border:1px solid #ddd;">
                            <button id="bim-common-save-btn" onclick="window.BIMViewer.saveAllManualMappings()" class="primary-button" style="font-size:11px; padding:4px 12px; font-weight:bold; cursor:pointer;">💾 Save All Selections</button>
                            <label style="font-size:11px; cursor:pointer; margin:0; display:flex; align-items:center; gap:4px;"><input type="checkbox" id="bim-common-apply-similar" checked style="margin:0;"> Auto-map similar items</label>
                        </div>
                    </li>
                `;
            }
            meshDebugUl.innerHTML = controlsHeaderHtml + meshDebugHTML;
            const meshDebugContainer = document.getElementById('mesh-debug-list');
            if (meshDebugContainer) {
                meshDebugContainer.style.display = isManualMapMode ? 'block' : 'none';
            }
        }
    };
 //alert('gg2a');
    const updateMeshState = (mesh, state, progress, matOverride) => {
         //console.log('BV updateMeshState : entered');
         //console.log('BV updateMeshState : currentState ' + mesh.userData.currentState);
          //alert('gg3');
        if (mesh.userData.currentState === state && state !== 'active') {
            // console.log('BV updateMeshState : no change needed');
            if (mesh.visible === (currentFilter === 'all' || mesh.userData.floor === currentFilter)) return;
        }
 ////alert('gg4');
        mesh.visible = (currentFilter === 'all' || mesh.userData.floor === currentFilter);
         //console.log('BV mesh.visible : ' + mesh.visible);
        mesh.userData.currentState = state;

        if (state === 'ghost') {
            mesh.material = MATS.ghost;
        } else if (state === 'active') {
            if (!mesh.userData.activeMaterial) {
                mesh.userData.activeMaterial = MATS.active.clone();
            }
            mesh.material = mesh.userData.activeMaterial;
            mesh.material.opacity = 0.3 + (progress * 0.7);
        } else if (state === 'done') {
            mesh.material = matOverride ? (MATS[matOverride] || MATS.concrete) : MATS.concrete;
        } else if (state === 'air') {// --- NEW: Handle invisible state ---
            mesh.material = MATS.air;
        }
    };

    const setFilter = (floorId) => {
        currentFilter = floorId;
        const slider = document.getElementById('simulation-slider');
        const slider1 = document.getElementById('simulation-slider1');
        if (slider) {
            const dateDisplay = document.getElementById('simulation-date-display');
            const dateDisplay1 = document.getElementById('simulation-date-display1');
            const date = new Date(dateDisplay.textContent);
            updateSimulation(date);
        }
    };

    const propagateSimilar = (sel) => {
        if (!document.getElementById('bim-common-apply-similar')?.checked) return;
        const baseId = sel.getAttribute('data-task-str');
        const selectedVal = sel.value;
        if (!selectedVal || !window.currentScheduleData) return;
        
        const selTask = window.currentScheduleData.find(t => String(t.id) === selectedVal);
        if (!selTask) return;
        
        const baseName = selTask.name.toLowerCase().replace(/\s*\(.*?\)\s*/g, '').replace(/[-_]?(gf|ff|rf|f1|f2|f3|basement|ground|first|second|third|roof|ext|urf)$/i, '').trim();
        
        document.querySelectorAll('.bim-mesh-select').forEach(otherSel => {
            if (otherSel === sel || otherSel.value) return; // Don't override existing selections
            const otherBase = otherSel.getAttribute('data-task-str');
            if (otherBase === baseId) {
                const match = window.currentScheduleData.find(t => {
                    const tName = t.name.toLowerCase().replace(/\s*\(.*?\)\s*/g, '').replace(/[-_]?(gf|ff|rf|f1|f2|f3|basement|ground|first|second|third|roof|ext|urf)$/i, '').trim();
                    //const tName = t.name.toLowerCase().replace(/\s*\(.*?\)\s*/g, '').replace(/[-_]?()$/i, '').trim();
                    return tName === baseName && String(t.id) !== selectedVal;
                });
                if (match) {
                    otherSel.value = String(match.id);
                } else {
                    otherSel.value = selectedVal;
                }
            }
        });
    };

    const saveAllManualMappings = async () => {
        const applySimilar = document.getElementById('bim-common-apply-similar')?.checked;
        const selects = document.querySelectorAll('.bim-mesh-select');
        let mappingsToSave = [];
        selects.forEach(sel => {
            if (sel.value) {
                mappingsToSave.push({
                    taskIdStr: sel.getAttribute('data-task-str'),
                    meshFloor: sel.getAttribute('data-mesh-floor'),
                    scheduleTaskId: sel.value
                });
            }
        });

        if (mappingsToSave.length === 0) return;

        if (!window.AppState || !window.AppState.currentJobNo || !window.DB) return;
        const siteData = await window.DB.getSiteData(window.AppState.currentJobNo);
        if (!siteData) return;
        
        if (!siteData.boqUniformatMapping) siteData.boqUniformatMapping = {};
        
        mappingsToSave.forEach(mapping => {
            const { taskIdStr, meshFloor, scheduleTaskId } = mapping;
            siteData.boqUniformatMapping['task_' + scheduleTaskId] = applySimilar ? taskIdStr : `${taskIdStr}.${meshFloor}`;
            
            if (applySimilar && window.currentScheduleData) {
                const selectedTask = window.currentScheduleData.find(t => String(t.id) === String(scheduleTaskId));
                if (selectedTask) {
                    const baseName = selectedTask.name.toLowerCase().trim();
                    window.currentScheduleData.forEach(t => {
                        if (String(t.id) !== String(scheduleTaskId) && t.name.toLowerCase().trim() === baseName) {
                            if (t.floor) {
                                siteData.boqUniformatMapping['task_' + t.id] = `${taskIdStr}.${String(t.floor).toLowerCase()}`;
                            } else {
                                siteData.boqUniformatMapping['task_' + t.id] = taskIdStr;
                            }
                        }
                    });
                }
            }
        });

        await window.DB.putSiteData(siteData);
        console.log(`Saved ${mappingsToSave.length} manual mapping(s). (Apply Similar: ${applySimilar})`);
        
        const slider = document.getElementById('simulation-slider');
        if (slider) {
            slider.dispatchEvent(new Event('input'));
        }
    };

    return { init, updateSimulation, setFilter, saveAllManualMappings, propagateSimilar };
})();
window.BIMViewer = BIMViewer;