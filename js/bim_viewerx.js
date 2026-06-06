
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
    
   const itemObject = {
    "C_blckwall_gf": "B2010",
    "C_blckwall_ff": "B2010",
    "C_blckwall_frf": "B2010",
    "C_fenceGeo": "G2060.20",
    "C_Signboard": "G2060.30",
    "C_Demolishing": "3",
    "C_Shoring": "A9030.10",
    "C_Shoring_ibeams": "8",
    "C_Excavation1": "G1070.20",
    "C_Excavation13": "G1070.20",
    "C_Excavation2": "G1070.20",
    "C_Roadbase": "G2010.10",
    "C_pcc": "19",
    "C_pccwaterproofing": "48",
    "C_Raft": "A2010.60",
    "C_Raftasement_col_wall": "G2060.60",
    "C_Waterproofing_vertical": "49",
    "C_Backfilling": "A9010.10",
    "C_SUPERSTRUCTURE_gf": "26",
    "C_SUPERSTRUCTURE_ff": "28",
    "C_SUPERSTRUCTURE__beam_ff": "29",
    "C_SUPERSTRUCTURE__rf": "30",
    "C_SUPERSTRUCTURE__parapet": "B2010.50",
    "C_SUPERSTRUCTURE__beam_rf": "41",
    "C_SUPERSTRUCTURE__urf": "31",
    "C_SUPERSTRUCTURE__beam_urf": "32",
    "C_SUPERSTRUCTURE__parapet_urf": "B2010.50",
    "C_plaster_inn_basement": "C301300",
    "C_plaster_inn_gf": "C301300",
    "C_plaster_inn_ff": "C301300",
    "C_tiles_inn_basement": "64",
    "C_tiles_inn_gf": "C2010.10",
    "C_tiles_inn_ff": "C2010.10",
    "C_paint_ext": "B101805",
    "C_boundarywall_ext": "135",
    "C_pool_ext": "135",
    "C_Paving_ext": "G2030.30",
    "C_mep_roof": "156",
    "C_hvac_roof": "193"
}; 
    
    
    
    const _defaultGenerateStructure = () => {
        buildingElements = {};
//uniformat = mapping//
//uniformat = mapping//
// const C_blckwall_gf ='B2010' ;
// const C_blckwall_ff ='B2010' ;
// const C_blckwall_frf ='B2010' ;
// const C_fenceGeo ='G2060.20' ;
// const C_Signboard ='G2060.30' ;
// const C_Demolishing =3 ;
// const C_Shoring ='A9030.10' ;
// const C_Shoring_ibeams =8 ;
// const C_Excavation1 ='G1070.20' ;
// const C_Excavation13 ='G1070.20' ;
// const C_Excavation2 ='G1070.20' ;
// const C_Roadbase ='G2010.10' ;
// const C_pcc =19 ;
// const C_pccwaterproofing =48;
// const C_Raft ='A2010.60' ;
// const C_Raftasement_col_wall ='G2060.60' ;
// const C_Waterproofing_vertical =49 ;
// const C_Backfilling ='A9010.10' ;
// const C_SUPERSTRUCTURE_gf =26 ;
// const C_SUPERSTRUCTURE_ff =28 ;
// const C_SUPERSTRUCTURE__beam_ff =29 ;
// const C_SUPERSTRUCTURE__rf =30 ;
// const C_SUPERSTRUCTURE__parapet ='B2010.50' ;
// const C_SUPERSTRUCTURE__beam_rf =41 ;
// const C_SUPERSTRUCTURE__urf =31 ;
// const C_SUPERSTRUCTURE__beam_urf =32 ;
// const C_SUPERSTRUCTURE__parapet_urf ='B2010.50' ;
// const C_plaster_inn_basement ='C301300' ;
// const C_plaster_inn_gf ='C301300' ;
// const C_plaster_inn_ff ='C301300' ;
// const C_tiles_inn_basement =64 ;
// const C_tiles_inn_gf ='C2010.10' ;
// const C_tiles_inn_ff ='C2010.10' ;
// const C_paint_ext ='B101805' ;
// const C_boundarywall_ext =135 ;
// const C_pool_ext =135 ;
// const C_Paving_ext ='G2030.30' ;
// const C_mep_roof =156 ;
// const C_hvac_roof =193 ;


 
        // Full structure generation code from your file should be here.
        // Omitted for brevity, but it's the same as before.
        // --- 1. MOBILIZATION & ENABLING ---// 1. Mobilization Works (Site Fencing)
        const fenceGeo = new THREE.BoxGeometry(0.1, 2, 30);
        addPart(itemObject["C_blckwall_gf"], fenceGeo, 15, 1, 0, 1, 1, 1, 0, 0, 0, 'gf', 'steel_pbr'); // East
        addPart(itemObject["C_blckwall_gf"], fenceGeo, -15, 1, 0, 1, 1, 1, 0, 0, 0, 'gf', 'steel_pbr'); // West
        // North/South fences (Rotated 90 deg Y-axis)
        addPart(itemObject["C_blckwall_gf"], fenceGeo, 0, 1, 15, 1, 1, 1, 0, Math.PI/2, 0, 'gf', 'steel_pbr'); // North
        addPart(itemObject["C_blckwall_gf"], fenceGeo, 0, 1, -15, 1, 1, 1, 0, Math.PI/2, 0, 'gf', 'steel_pbr'); // South
        
        // 2. Signboard
        addPart(itemObject["C_Signboard"], new THREE.BoxGeometry(1.5, 3, 0.1), 11, 4, 15, 1, 1, 1, 0, -Math.PI/4, 0, 'gf', 'paint');
        
        // 3. Demolishing (Ground clearing)
        addPart(C_Demolishing, new THREE.PlaneGeometry(28, 28), 0, 0.1, 0, 1, 1, 1, -Math.PI/2, 0, 0, 'gf', 'ground');

        // --- 2. SHORING & EARTHWORKS ---
        // 6. Shoring Works (Piles)
        const pileGeo = new THREE.CylinderGeometry(0.2, 0.2, 6);
        for(let i=-12; i<=12; i+=3) {
            addPart(C_Shoring, pileGeo, 14, -3, i, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
            addPart(C_Shoring, pileGeo, -14, -3, i, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
            addPart(C_Shoring, pileGeo, i, -3, 14, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
            addPart(C_Shoring, pileGeo, i, -3, -14, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
        }
        // 8. Shoring I-Beams
        const beamGeo = new THREE.BoxGeometry(28, 0.3, 0.3);
        addPart(C_Shoring_ibeams, beamGeo, 0, -1, 13.8, 1, 1, 1, 0, 0, 0, 'gf', 'steel_pbr');
        addPart(C_Shoring_ibeams, beamGeo, 0, -3, 13.8, 1, 1, 1, 0, 0, 0, 'gf', 'steel_pbr');
        
        // 9, 13. Excavation
        addPart(C_Excavation1, new THREE.BoxGeometry(28, 0.1, 28), 0, -4.6, 0, 1, 1, 1, 0, 0, 0, 'gf', 'ground_pbr');
        addPart(C_Excavation2, new THREE.BoxGeometry(18, 0.1, 18), 0, -4.8, 0, 1, 1, 1, 0, 0, 0, 'gf', 'ground_pbr');
        // 14. Road Base
        addPart(C_Roadbase, new THREE.BoxGeometry(18, 0.2, 18), 0, -4.7, 0, 1, 1, 1, 0, 0, 0, 'gf', 'ground_pbr');

        // --- 3. SUBSTRUCTURE ---
        // 19. PCC
        addPart(C_pcc, new THREE.BoxGeometry(17, 0.1, 17), 0, -4.6, 0, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
        // 48. Waterproofing
        addPart(C_pccwaterproofing, new THREE.BoxGeometry(17, 0.05, 17), 0, -4.55, 0, 1, 1, 1, 0, 0, 0, 'gf', 'steel');
        // 20. Raft
        addPart(C_Raft, new THREE.BoxGeometry(16, 0.8, 16), 0, -4.1, 0, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
        
        // 21. Basement Cols & Walls
        const colGeo = new THREE.BoxGeometry(0.6, 3.5, 0.6);
        [[-7,-7], [7,-7], [-7,7], [7,7]].forEach(p => {
            addPart(C_Raftasement_col_wall, colGeo, p[0], -2.0, p[1], 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr');
        });
        // Retaining Walls
        const wallLong = new THREE.BoxGeometry(16, 3.5, 0.3);
        addPart(C_Raftasement_col_wall, wallLong, 0, -2.0, 7.85, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr'); // Front
        addPart(C_Raftasement_col_wall, wallLong, 0, -2.0, -7.85, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr'); // Back
        addPart(C_Raftasement_col_wall, wallLong, 7.85, -2.0, 0, 1, 1, 1, 0, Math.PI/2, 0, 'gf', 'concrete_pbr'); // Right (Rotated)
        addPart(C_Raftasement_col_wall, wallLong, -7.85, -2.0, 0, 1, 1, 1, 0, Math.PI/2, 0, 'gf', 'concrete_pbr'); // Left (Rotated)
        
        // 49. Waterproofing Vertical
        addPart(C_Waterproofing_vertical, new THREE.BoxGeometry(16.2, 3.5, 0.05), 0, -2.0, 8.05, 1, 1, 1, 0, 0, 0, 'gf', 'steel_pbr');
        // 17. Backfilling
        addPart(C_Backfilling, new THREE.BoxGeometry(30, 4, 30), 0, -2, 0, 1, 1, 1, 0, 0, 0, 'gf', 'ground_pbr');

        // --- 4. SUPERSTRUCTURE - GF ---
        addPart(C_SUPERSTRUCTURE_gf, new THREE.BoxGeometry(16.5, 0.3, 16.5), 0, 0, 0, 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr'); // Slab
        [[-7,-7], [7,-7], [-7,7], [7,7]].forEach(p => addPart(27, colGeo, p[0], 1.9, p[1], 1, 1, 1, 0, 0, 0, 'gf', 'concrete_pbr')); // Cols
        
        // 39. GF Blockwork
        const blockWall = new THREE.BoxGeometry(16, 3.5, 0.2);
        addPart(C_blckwall_gf, blockWall, 0, 1.9, 7.5, 1, 1, 1, 0, 0, 0, 'gf', 'block'); // Front
        addPart(C_blckwall_gf, blockWall, 0, 1.9, -7.5, 1, 1, 1, 0, 0, 0, 'gf', 'block'); // Back
        addPart(C_blckwall_gf, blockWall, 7.5, 1.9, 0, 1, 1, 1, 0, Math.PI/2, 0, 'gf', 'block'); // Right
        addPart(C_blckwall_gf, blockWall, -7.5, 1.9, 0, 1, 1, 1, 0, Math.PI/2, 0, 'gf', 'block'); // Left

        // --- 5. SUPERSTRUCTURE - FF ---
        addPart(C_SUPERSTRUCTURE_ff, new THREE.BoxGeometry(17, 0.3, 17), 0, 3.8, 0, 1, 1, 1, 0, 0, 0, 'f1', 'concrete_pbr'); // Slab
        [[-7,-7], [7,-7], [-7,7], [7,7]].forEach(p => addPart(C_SUPERSTRUCTURE__beam_ff, colGeo, p[0], 5.7, p[1], 1, 1, 1, 0, 0, 0, 'f1', 'concrete_pbr')); // Cols
        // 40. FF Blockwork
        addPart(C_blckwall_ff, blockWall, 0, 5.7, 7.5, 1, 1, 1, 0, 0, 0, 'f1', 'block');
        addPart(C_blckwall_ff, blockWall, 0, 5.7, -7.5, 1, 1, 1, 0, 0, 0, 'f1', 'block');
        addPart(C_blckwall_ff, blockWall, 7.5, 5.7, 0, 1, 1, 1, 0, Math.PI/2, 0, 'f1', 'block');
        addPart(C_blckwall_ff, blockWall, -7.5, 5.7, 0, 1, 1, 1, 0, Math.PI/2, 0, 'f1', 'block');

        // --- 6. SUPERSTRUCTURE - ROOF ---
        addPart(C_SUPERSTRUCTURE__rf, new THREE.BoxGeometry(17, 0.3, 17), 0, 7.6, 0, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr'); // Slab
        const parapet = new THREE.BoxGeometry(17, 1, 0.2);
        addPart(C_SUPERSTRUCTURE__parapet, parapet, 0, 8.2, 8.4, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr');
        addPart(C_SUPERSTRUCTURE__parapet, parapet, 0, 8.2, -8.4, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr');
        addPart(C_SUPERSTRUCTURE__parapet, parapet, 8.4, 8.2, 0.0, 1, 1, 1, 0, Math.PI/2, 0, 'rf', 'concrete_pbr');
         addPart(C_SUPERSTRUCTURE__parapet, parapet, -8.4, 8.2, 0.0, 1, 1, 1, 0, Math.PI/2, 0, 'rf', 'concrete_pbr');
        addPart(C_SUPERSTRUCTURE__beam_rf, new THREE.BoxGeometry(4, 3, 4), 5, 9.1, 5, 1, 1, 1, 0, 0, 0, 'rf', 'block'); // Service room

        // --- 7. UPPER ROOF ---
        addPart(C_SUPERSTRUCTURE__urf, new THREE.BoxGeometry(0.4, 3, 0.4), 5, 9.1, 5, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr');
        addPart(C_SUPERSTRUCTURE__beam_urf, new THREE.BoxGeometry(4.5, 0.2, 4.5), 5, 10.7, 5, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr');
        addPart(C_SUPERSTRUCTURE__parapet_urf, new THREE.BoxGeometry(4.500, 0.800, 0.100), 5, 11.200, 7.200, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr');
    addPart(C_SUPERSTRUCTURE__parapet_urf, new THREE.BoxGeometry(4.500, 0.800, 0.100), 5, 11.200, 2.750, 1, 1, 1, 0, 0, 0, 'rf', 'concrete_pbr');
    addPart(C_SUPERSTRUCTURE__parapet_urf, new THREE.BoxGeometry(4.500, 0.800, 0.100), 2.800, 11.200, 5, 1, 1, 1, 0, Math.PI/2, 0, 'rf', 'concrete_pbr');
    addPart(C_SUPERSTRUCTURE__parapet_urf, new THREE.BoxGeometry(4.500, 0.800, 0.100), 7.2, 11.200, 5, 1, 1, 1, 0, Math.PI/2, 0, 'rf', 'concrete_pbr');

        // --- 8, 9, 10. FINISHES ---
        // Plaster (Inner Skins)
        const plasterGeo = new THREE.BoxGeometry(15.8, 3.4, 0.05);
        addPart(C_plaster_inn_basement, plasterGeo, 0, -2.0, 7.7, 1, 1, 1, 0, 0, 0, 'gf', 'plaster');
        addPart(C_plaster_inn_gf, plasterGeo, 0, 1.9, 7.3, 1, 1, 1, 0, 0, 0, 'gf', 'plaster');
        addPart(C_plaster_inn_ff, plasterGeo, 0, 5.7, 7.3, 1, 1, 1, 0, 0, 0, 'f1', 'plaster');
        // Tiles
        addPart(C_tiles_inn_basement, new THREE.BoxGeometry(15, 0.05, 15), 0, -3.65, 0, 1, 1, 1, 0, 0, 0, 'gf', 'tile_pbr');
        addPart(C_tiles_inn_gf, new THREE.BoxGeometry(16, 0.05, 16), 0, 0.2, 0, 1, 1, 1, 0, 0, 0, 'gf', 'tile_pbr');
        addPart(C_tiles_inn_ff, new THREE.BoxGeometry(16, 0.05, 16), 0, 4.0, 0, 1, 1, 1, 0, 0, 0, 'f1', 'tile_pbr');

        // --- 11. EXTERNAL ---
        // 81. External Paint
        addPart(C_paint_ext, new THREE.BoxGeometry(16.4, 7.6, 16.4), 0, 3.8, 0, 1, 1, 1, 0, 0, 0, 'ext', 'paint');
        // 135. Boundary Wall
        const bWall = new THREE.BoxGeometry(40, 2, 0.3);
        addPart(C_boundarywall_ext, bWall, 0, 1, 19, 1, 1, 1, 0, 0, 0, 'ext', 'block');
        addPart(C_boundarywall_ext, bWall, 0, 1, -19, 1, 1, 1, 0, 0, 0, 'ext', 'block');
        addPart(C_boundarywall_ext, bWall, 19.85, 1, 0, 1, 1, 1, 0, Math.PI/2, 0, 'ext', 'block'); // Rotated Side
        addPart(C_boundarywall_ext, bWall, -19.85, 1, 0, 1, 1, 1, 0, Math.PI/2, 0, 'ext', 'block'); // Rotated Side
        // 138. Pool
        addPart(C_pool_ext, new THREE.BoxGeometry(4, 1.500, 6), 12, 0.500, 0, 1, 1, 1, 0, 0, 0, 'ext', 'water');
        // 140. Paving
        addPart(C_Paving_ext, new THREE.BoxGeometry(35, 0.1, 35), 0, 0.1, 0, 1, 1, 1, 0, 0, 0, 'ext', 'paving_pbr');

        // --- 12. MEP ---
        addPart(C_mep_roof, new THREE.BoxGeometry(1, 1, 2), 5, 8.6, -5, 1, 1, 1, 0, 0, 0, 'rf', 'mep');
        const acUnit = new THREE.BoxGeometry(1, 1, 0.5);
        addPart(C_hvac_roof, acUnit, 2, 8.1, 8, 1, 1, 1, 0, 0, 0, 'rf', 'mep');
        addPart(C_hvac_roof, acUnit, -2, 8.1, 8, 1, 1, 1, 0, 0, 0, 'rf', 'mep');
    };
    // --- INITIALIZATION ---
    const init = async (domId) => {
        //const init = (domId, true) => {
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

        const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
        dirLight.position.set(20, 50, 20);
        dirLight.castShadow = true;
        scene.add(dirLight);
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
            bimCode = siteData?.bimCode;
        }

        try {
            if (bimCode) {
                console.log("BIMViewer: Loading structure from custom BIM code (length:", bimCode.length, ")");
                // Preprocess: auto-quote UniFormat-style task IDs in addPart calls
                // Matches addPart(A202.11.1, ...) and converts to addPart('A202.11.1', ...)
                let processedCode = bimCode.replace(
                    /addPart\(\s*([A-Za-z][A-Za-z0-9]*(?:\.[A-Za-z0-9]+)+)\s*,/g,
                    (match, id) => `addPart('${id}',`
                );
                
                if (processedCode.includes('_defaultGenerateStructurex')) {
                    processedCode += '\n_defaultGenerateStructurex();';
                } else if (processedCode.includes('_defaultGenerateStructure')) {
                    processedCode += '\n_defaultGenerateStructure();';
                }

                const customGenerator = new Function('addPart', 'THREE', 'buildingElements', processedCode);
                
                // Execute the function. Pass a dummy object so we don't clear module's buildingElements 
                // if the inner script reassigns the 'buildingElements' parameter.
                customGenerator(addPart, THREE, {});
            } else {
                console.log("BIMViewer: No custom BIM code found, loading default structure.");
                _defaultGenerateStructure();
            }
        } catch (e) {
            console.error("BIMViewer: Error executing BIM code.", e);
            alert(`There was an error in the custom BIM code: ${e.message}\nLoading the default model instead.`);
            _defaultGenerateStructure();
        }

        if (animationId) cancelAnimationFrame(animationId);
        animate();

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
        let dist = (maxDim / 2) / Math.tan(fov / 2) * 1.35; // 1.35 = padding factor
        dist = Math.max(dist, 5);

        // Animate camera to the new position
        const targetPos = new THREE.Vector3(
            center.x + dist * 0.6,
            center.y + dist * 0.4,
            center.z + dist * 0.6
        );

        const startPos = camera.position.clone();
        const startTarget = controls.target.clone();
        const duration = 600; // ms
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

    const findTaskForMesh = (userData, scheduleData, mappings) => {
        if (!scheduleData || !userData) return null;
        const taskIdStr = String(userData.taskId);
        const meshFloor = String(userData.floor || '').toLowerCase();
        
        return scheduleData.find(t => {
            // 1. Direct Task ID match
            if (String(t.id) === taskIdStr) return true;
            
            // 2. UniFormat + Floor match
            let uniCode = t.uniformat || mappings?.['task_' + t.id] || t.tenderCode;
            if (uniCode) {
                const lowUni = String(uniCode).toLowerCase();
                const lowMeshId = String(taskIdStr).toLowerCase();
                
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
        
        const task = findTaskForMesh(data, window.currentScheduleData, mappings);
        const taskName = task ? task.name : `Task ID: ${data.taskId}`;

        let progress = '0%';
        let workDoneValue = 0;
        let progressPercent = 0;
        let uniformatInfo = '';
        let linkedBoqCount = 0;

        const cbsLinks = siteData?.cbsWbsLinks || {};
        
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
            console.log('BV taskUniCode : '+ taskUniCode);
          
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
        //alert('ok1');
        if (!window.currentScheduleData || !window.AppState.currentJobNo) return;

        // --- NEW: Fetch project progress for material override ---
        const siteData = await window.DB.getSiteData(window.AppState.currentJobNo);
        console.log('BV siteData' + siteData);
        console.log( siteData);
        const projectProgress = siteData?.progress || 0;
        const mappings = siteData?.boqUniformatMapping || {};
        const activeTasksList = document.getElementById('active-tasks-list');
        let activeTasksHTML = '<h5>Current Activities</h5><ul>';
        let hasActive = false;

        let activeTaskNames = new Set();

        for (const [taskIdStr, meshes] of Object.entries(buildingElements)) {
            meshes.forEach(mesh => {
                const meshFloor = mesh.userData.floor;
                
                // Find matching task by ID or by Uniformat + Floor
                const task = findTaskForMesh(mesh.userData, window.currentScheduleData, mappings);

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
                    }
                }

                if (currentFilter !== 'all' && mesh.userData.floor !== currentFilter) {
                    mesh.visible = false;
                } else {
                    updateMeshState(mesh, state, progress, mesh.userData.matOverride);
                }
            });
        }

        if (!hasActive) activeTasksHTML += '<li style="color:#999;">No active tasks...</li>';
        activeTasksHTML += '</ul>';
        if (activeTasksList) activeTasksList.innerHTML = activeTasksHTML;
    };

    const updateMeshState = (mesh, state, progress, matOverride) => {
         console.log('BV  updateMeshState : enterd'  );
         console.log('BV  updateMeshState : enterd ' + mesh.userData.currentState );
         
        if (mesh.userData.currentState === state && state !== 'active') {
             console.log('BV  updateMeshState : enterd ' + mesh.userData.currentState + ' state ' + state );
            if (mesh.visible === (currentFilter === 'all' || mesh.userData.floor === currentFilter)) return;
        }

        mesh.visible = (currentFilter === 'all' || mesh.userData.floor === currentFilter);
         console.log('BV  mesh.visible : ' +  mesh.visible );
        mesh.userData.currentState = state;

        if (state === 'ghost') {
            mesh.material = MATS.ghost;
        } else if (state === 'active') {
            mesh.material = MATS.active.clone();
            mesh.material.opacity = 0.3 + (progress * 0.7);
        } else if (state === 'done') {
            mesh.material = matOverride ? (MATS[matOverride] || MATS.concrete) : MATS.concrete;
        } else if (state === 'air') { // --- NEW: Handle invisible state ---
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

    return { init, updateSimulation, setFilter };
})();
window.BIMViewer = BIMViewer;