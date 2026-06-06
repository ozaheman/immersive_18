//--- START OF FILE bim_designer_module.js ---

export const BimDesignerModule = {
    // This is the default script from the prompt
    DEFAULT_SCRIPT: `
    const itemObject = {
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
    }`,

    init: (context) => {
        document.getElementById('save-bim-code-btn')?.addEventListener('click', () => BimDesignerModule.handleSave(context));
        document.getElementById('load-default-bim-btn')?.addEventListener('click', () => BimDesignerModule.handleLoadDefault());

        const textArea = document.getElementById('bim-code-area');
        const lineArea = document.getElementById('bim-code-lines');
        
        BimDesignerModule.updateEditor = () => {
            const errorArea = document.getElementById('bim-code-error');
            const highlightArea = document.getElementById('bim-code-highlight');
            if (!textArea || !lineArea) return;
            const text = textArea.value;
            const linesCount = text.split('\n').length || 1;
            lineArea.value = Array.from({length: linesCount}, (_, i) => i + 1).join('\n');
            
            if (highlightArea) {
                let html = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                
                let highlighted = html.replace(/('.*?'|".*?"|\/\/.*|\b(?:const|let|var|function|return|if|else|for|while|new|async|await|try|catch|throw)\b|\b\d+(?:\.\d+)?\b|[{}()\[\]]|[a-zA-Z_$][0-9a-zA-Z_$]*\s*(?=\())/g, (match) => {
                    if (match.startsWith('//')) return `<span style="color: #6a9955;">${match}</span>`;
                    if (match.startsWith('"') || match.startsWith("'")) return `<span style="color: #ce9178;">${match}</span>`;
                    if (/^(const|let|var|function|return|if|else|for|while|new|async|await|try|catch|throw)$/.test(match)) return `<span style="color: #569cd6;">${match}</span>`;
                    if (/^[{}()\[\]]$/.test(match)) return `<span style="color: #ffd700;">${match}</span>`;
                    if (/^\d+(\.\d+)?$/.test(match)) return `<span style="color: #b5cea8;">${match}</span>`;
                    if (match.endsWith('(')) {
                        const word = match.slice(0, match.length - 1).trim();
                        const spacing = match.slice(word.length, match.length - 1);
                        return `<span style="color: #dcdcaa;">${word}</span>${spacing}(`;
                    }
                    return match;
                });

                if(text.endsWith('\n')) highlighted += ' ';
                highlightArea.innerHTML = highlighted;
            }
            
            let stack = [];
            let err = '';
            const pairs = { '}': '{', ']': '[', ')': '(' };
            for (let i = 0; i < text.length; i++) {
                let c = text[i];
                if (c === '{' || c === '[' || c === '(') stack.push({char: c, line: text.substring(0, i).split('\n').length});
                else if (c === '}' || c === ']' || c === ')') {
                    if (stack.length === 0) {
                        err = `Unexpected closing bracket '${c}' at line ${text.substring(0, i).split('\n').length}.`;
                        break;
                    }
                    if (stack[stack.length - 1].char !== pairs[c]) {
                        err = `Mismatched bracket: expected '${pairs[stack[stack.length-1].char]}' but found '${c}' at line ${text.substring(0, i).split('\n').length}.`;
                        break;
                    }
                    stack.pop();
                }
            }
            if (!err && stack.length > 0) {
                err = `Missing closing bracket(s). Unclosed '${stack[stack.length-1].char}' from line ${stack[stack.length-1].line}.`;
            }
            if (errorArea) errorArea.textContent = err;
        };

        if (textArea) {
            textArea.addEventListener('input', BimDesignerModule.updateEditor);
            textArea.addEventListener('scroll', () => { 
                if(lineArea) lineArea.scrollTop = textArea.scrollTop;
                const highlightArea = document.getElementById('bim-code-highlight');
                if(highlightArea) {
                    highlightArea.scrollTop = textArea.scrollTop;
                    highlightArea.scrollLeft = textArea.scrollLeft;
                }
            });
        }
    },

    render: async (jobNo) => {
        const textArea = document.getElementById('bim-code-area');
        if (!jobNo || !textArea) return;

        // Inject dropdown if it doesn't already exist
        const tabContainer = document.getElementById('bim-designer-tab');
        const flexDiv = tabContainer ? tabContainer.querySelector('div[style*="display: flex"]') : null;
        if (tabContainer && flexDiv && !document.getElementById('bim-model-selector')) {
            const selectContainer = document.createElement('div');
            selectContainer.style.marginBottom = '10px';
            selectContainer.innerHTML = `
                <label for="bim-model-selector" style="font-weight: 600; font-size: 0.9em; margin-right: 10px;">Select Template:</label>
                <select id="bim-model-selector" style="padding: 5px; border-radius: 4px; border: 1px solid #ccc;">
                    <option value="">-- Custom Code --</option>
                    <option value="js/site_modules/Bim_model_multistorayed_building_g+11.js">Multistorayed Building G+11</option>
                    <option value="js/site_modules/Bim_model_sample_villa.js">Sample Villa</option>
                    <option value="js/site_modules/Bim_model_warehouse_complex2.js">Warehouse Complex</option>
                </select>
                <button id="load-bim-model-btn" class="secondary-button" style="margin-left: 10px; padding: 5px 15px;">Load Template</button>
            `;
            tabContainer.insertBefore(selectContainer, flexDiv);
            
            document.getElementById('load-bim-model-btn').addEventListener('click', async () => {
                const url = document.getElementById('bim-model-selector').value;
                if (!url) {
                    alert('Please select a model template from the dropdown.');
                    return;
                }
                try {
                    const response = await fetch(url);
                    if (!response.ok) throw new Error('File fetch failed: ' + response.statusText);
                    const fileText = await response.text();
                    
                    const startBrace = fileText.indexOf("{");
                    const endBrace = fileText.lastIndexOf("}");
                    if (startBrace > -1 && endBrace > startBrace) {
                        textArea.value ='const itemObject = {'+ fileText.substring(startBrace + 1, endBrace).trim() + '}';
                    } else {
                        textArea.value = fileText; 
                    }
                    if (typeof BimDesignerModule.updateEditor === 'function') BimDesignerModule.updateEditor();
                    alert('Template loaded into editor. Click "Save & Apply" at the bottom to use it.');
                } catch (e) {
                    console.error(e);
                    alert('Failed to load the selected file. See console for details.');
                }
            });
        }

        const siteData = await window.DB.getSiteData(jobNo);
        
        const defaultContent = 'const itemObject = {'+BimDesignerModule.DEFAULT_SCRIPT.substring(
            BimDesignerModule.DEFAULT_SCRIPT.indexOf("{") + 1,
            BimDesignerModule.DEFAULT_SCRIPT.lastIndexOf("}")
        ).trim()+ '}';

        textArea.value = siteData?.bimCode || defaultContent;
        if (typeof BimDesignerModule.updateEditor === 'function') BimDesignerModule.updateEditor();
    },

    handleSave: async (context) => {
        const { currentJobNo } = context.getState();
        if (!currentJobNo) return alert("Select a project first.");

        const code = document.getElementById('bim-code-area').value;
        
        let siteData = await window.DB.getSiteData(currentJobNo);
        if (!siteData) {
            siteData = { jobNo: currentJobNo, status: 'Not Started', progress: 0 };
        }
        siteData.bimCode = code; // Save just the inner code
        alert('loaded from bim designer');
        console.log ('load inner cide for bim designer module');
        console.log (code);
        await window.DB.putSiteData(siteData);
        alert("BIM code saved. The BIM viewer will use this new code on the next schedule load.");
        
        // Trigger re-render of schedule tab which re-initializes BIM viewer
        document.querySelector('button[data-tab="schedule"]').click();
        
        
        
        
        
        
        
   },

    handleLoadDefault: () => {
        const codeArea = document.getElementById('bim-code-area');
        if (!codeArea) return;

        const defaultContent = 'const itemObject = {'+BimDesignerModule.DEFAULT_SCRIPT.substring(
            BimDesignerModule.DEFAULT_SCRIPT.indexOf("{") + 1,
            BimDesignerModule.DEFAULT_SCRIPT.lastIndexOf("}")
    ).trim()+'}';

        codeArea.value = defaultContent;
        alert('Default script has been loaded into the editor. Remember to "Save & Apply" to use it.');
    },

    getBimCodes: () => {
        const codes = new Set();
        const textArea = document.getElementById('bim-code-area');
        const script = (textArea && textArea.value.trim()) ? textArea.value : BimDesignerModule.DEFAULT_SCRIPT;
        const start = script.indexOf('const itemObject = {');
        const end = script.indexOf('};', start);
        if (start > -1 && end > -1) {
            const objStr = script.substring(start, end + 1);
            const matches = objStr.matchAll(/:\s*(?:"([^"]+)"|'([^']+)')/g);
            for (const match of matches) {
                codes.add(match[1] || match[2]);
            }
        }
        return codes;
    }
};