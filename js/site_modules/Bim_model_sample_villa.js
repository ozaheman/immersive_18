
    const itemObject = {
        'C_Retaining_wall_gf' : 'A2020',
    'C_blockwall_gf' : 'B2010',
    'C_blockwall_ff' : 'B2010',
    'C_blockwall_rf' : 'B2010',
    'C_Boundary_wall_ext' : 'G20',
    'C_Boundary_Gate_ext' : 'G204001',
    'C_fenceGeo' : 'G2060.20',
    'C_Signboard' : 'G2060.30',
    'C_Demolishing' : 'G10',
    'C_Shoring' : 'A1020.10',
    'C_Shoring_ibeams' : 'A2013',
    'C_Excavation1' : 'G1070.20',
    'C_Excavation13' : 'G1070.20',
    'C_Excavation2' : 'G1070.20',
    'C_Roadbase' : 'G2010.10',
    'C_Pcc' : 'A103030',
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
    'C_hvac_roof' : 'D3030',
}; 
    
    
    
    const _defaultGenerateStructure = () => {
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
    }