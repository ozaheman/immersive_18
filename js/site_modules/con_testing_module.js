// con_testing_module.js
/**
 * @module Con_Testing_Module v1.0
 * Construction Testing UI Module
 * 
 * Integrates with CON_TESTING_DB for:
 *   - Test procedure library
 *   - ITP management
 *   - QC forms and checklists
 *   - Laboratory directory
 *   - Testing frequency matrix
 */

import {
    CON_TESTING_DB,
    getAllTests,
    searchTests,
    getTestsBySection,
    getAllTestCategories,
    getAllStandards,
    getFrequencyMatrix,
    getApprovedLaboratories,
    generateTestReport
} from './con_testing_database.js';

export const ConTestingModule = {

    /* ─── Initialize Module ───────────────────────────────────── */
    init(containerId, options = {}) {
        this.container = document.getElementById(containerId);
        if (!this.container) {
            console.error(`[ConTesting] Container #${containerId} not found`);
            return;
        }
        
        this.jobNo = options.jobNo || null;
        this.onTestSelect = options.onTestSelect || null;
        
        this.render();
        this.attachEventListeners();
    },
    
    /* ─── Attach Event Listeners ─────────────────────────────── */
    attachEventListeners() {
        const searchInput = document.getElementById('ct-search-input');
        const categoryFilter = document.getElementById('ct-category-filter');
        const sectionFilter = document.getElementById('ct-section-filter');
        
        if (searchInput) searchInput.addEventListener('input', () => this.render());
        if (categoryFilter) categoryFilter.addEventListener('change', () => this.render());
        if (sectionFilter) sectionFilter.addEventListener('change', () => this.render());
        
        const statsBtn = document.getElementById('ct-stats-btn');
        if (statsBtn) statsBtn.addEventListener('click', () => this.showStats());
        
        const matrixBtn = document.getElementById('ct-matrix-btn');
        if (matrixBtn) matrixBtn.addEventListener('click', () => this.showFrequencyMatrix());
        
        const labsBtn = document.getElementById('ct-labs-btn');
        if (labsBtn) labsBtn.addEventListener('click', () => this.showLaboratories());
    },
    
    /* ─── Build Filter Dropdowns ─────────────────────────────── */
    buildFilterDropdowns() {
        // Category filter
        const catFilter = document.getElementById('ct-category-filter');
        if (catFilter) {
            catFilter.innerHTML = '<option value="">All Categories</option>';
            getAllTestCategories().forEach(cat => {
                const opt = document.createElement('option');
                opt.value = cat;
                opt.textContent = cat;
                catFilter.appendChild(opt);
            });
        }
        
        // Section filter
        const secFilter = document.getElementById('ct-section-filter');
        if (secFilter) {
            secFilter.innerHTML = '<option value="">All Sections</option>';
            Object.entries(CON_TESTING_DB).forEach(([key, sec]) => {
                const opt = document.createElement('option');
                opt.value = key;
                opt.textContent = `${sec.code} — ${sec.title}`;
                secFilter.appendChild(opt);
            });
        }
    },
    
    /* ─── Main Render Function ───────────────────────────────── */
    render() {
        if (!this.container) return;
        
        const searchTerm = document.getElementById('ct-search-input')?.value.trim() || '';
        const categoryVal = document.getElementById('ct-category-filter')?.value || '';
        const sectionVal = document.getElementById('ct-section-filter')?.value || '';
        
        let tests = searchTerm ? searchTests(searchTerm) : getAllTests();
        
        if (categoryVal) tests = tests.filter(t => t.category === categoryVal);
        if (sectionVal) tests = tests.filter(t => t.sectionKey === sectionVal);
        
        // Build filter dropdowns if not already built
        this.buildFilterDropdowns();
        
        if (!tests.length) {
            this.container.innerHTML = `
                <div class="ct-empty-state">
                    <div class="ct-empty-icon">🔍</div>
                    <p>No tests match your search criteria.</p>
                    <button onclick="document.getElementById('ct-search-input').value=''; ConTestingModule.render();" 
                            style="margin-top:10px;padding:6px 12px;background:#f0f0f0;border:none;border-radius:4px;cursor:pointer;">
                        Clear Search
                    </button>
                </div>
            `;
            return;
        }
        
        // Group by section
        const grouped = {};
        tests.forEach(test => {
            const key = test.sectionKey;
            if (!grouped[key]) grouped[key] = { meta: CON_TESTING_DB[key], tests: [] };
            grouped[key].tests.push(test);
        });
        
        let html = '';
        
        for (const [key, { meta, tests: secTests }] of Object.entries(grouped)) {
            html += `
                <div class="ct-section-group" style="margin-bottom:28px;">
                    <div class="ct-section-header" style="
                        background: linear-gradient(90deg, ${meta.color}20, transparent);
                        border-left: 4px solid ${meta.color};
                        padding: 10px 16px;
                        border-radius: 0 8px 8px 0;
                        margin-bottom: 16px;
                        display: flex;
                        align-items: center;
                        gap: 10px;
                    ">
                        <span style="font-size: 1.3em;">${meta.icon}</span>
                        <span style="font-weight: 700; color: ${meta.color};">${meta.code}</span>
                        <span style="font-weight: 500;">${meta.title}</span>
                        <span style="margin-left: auto; background: ${meta.color}; color: #fff; 
                            padding: 2px 10px; border-radius: 20px; font-size: 0.75em;">
                            ${secTests.length} item${secTests.length > 1 ? 's' : ''}
                        </span>
                    </div>
                    <div class="ct-grid" style="display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px;">
                        ${secTests.map(test => this.renderCard(test)).join('')}
                    </div>
                </div>
            `;
        }
        
        this.container.innerHTML = html;
        
        // Attach click handlers to cards
        document.querySelectorAll('.ct-test-card').forEach(card => {
            const testId = card.dataset.testId;
            card.addEventListener('click', () => this.openTestModal(testId));
        });
    },
    
    /* ─── Render Individual Card ─────────────────────────────── */
    renderCard(test) {
        const standardsHtml = (test.standards || []).slice(0, 2).map(s => 
            `<span class="ct-standard-tag" style="background:${test.sectionColor}15; color:${test.sectionColor}; 
                padding:2px 8px; border-radius:12px; font-size:0.65em; font-weight:500;">${s}</span>`
        ).join('');
        
        const freqDisplay = typeof test.frequency === 'object' 
            ? Object.values(test.frequency)[0] 
            : (test.frequency || 'As per ITP');
        
        return `
            <div class="ct-test-card" data-test-id="${test.id}" style="
                background: #fff;
                border: 1px solid #e8e8e8;
                border-radius: 12px;
                padding: 14px;
                cursor: pointer;
                transition: all 0.2s ease;
                position: relative;
            ">
                <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 10px;">
                    <span style="font-size: 1.2em;">${test.sectionIcon}</span>
                    <span style="font-size: 0.65em; font-weight: 600; color: ${test.sectionColor}; background: ${test.sectionColor}15; 
                        padding: 2px 8px; border-radius: 12px;">
                        ${test.id}
                    </span>
                    <div style="flex:1"></div>
                    <span style="font-size: 0.7em; color: #777;">${test.category || 'Test'}</span>
                </div>
                <div style="font-weight: 600; font-size: 0.85em; line-height: 1.35; margin-bottom: 8px; color: #1a1a2e;">
                    ${test.name}
                </div>
                <div style="font-size: 0.7em; color: #666; margin-bottom: 10px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
                    ${test.description.substring(0, 100)}${test.description.length > 100 ? '...' : ''}
                </div>
                <div style="display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px;">
                    ${standardsHtml}
                </div>
                <div style="font-size: 0.65em; color: #888; border-top: 1px solid #f0f0f0; padding-top: 8px;">
                    📊 ${freqDisplay.substring(0, 60)}${freqDisplay.length > 60 ? '...' : ''}
                </div>
            </div>
        `;
    },
    
    /* ─── Open Test Modal ────────────────────────────────────── */
    openTestModal(testId) {
        const test = getAllTests().find(t => t.id === testId);
        if (!test) return;
        
        // Create or get modal
        let modal = document.getElementById('ct-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'ct-modal';
            modal.style.cssText = `
                display: none;
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(0,0,0,0.5);
                z-index: 10000;
                justify-content: center;
                align-items: center;
            `;
            document.body.appendChild(modal);
        }
        
        const standardsHtml = (test.standards || []).map(s => 
            `<span style="background:${test.sectionColor}20; color:${test.sectionColor}; padding:4px 12px; border-radius:20px; font-size:0.8em;">${s}</span>`
        ).join('');
        
        const acceptanceHtml = test.acceptanceCriteria 
            ? Object.entries(test.acceptanceCriteria).map(([key, val]) => 
                `<tr><td style="padding:6px 8px; border-bottom:1px solid #eee;"><strong>${key}</strong></td>
                 <td style="padding:6px 8px; border-bottom:1px solid #eee;">${val}</td></tr>`
              ).join('')
            : '<tr><td colspan="2" style="padding:12px; text-align:center;">No specific criteria defined – refer to standard</td></tr>';
        
        const frequencyHtml = typeof test.frequency === 'object'
            ? Object.entries(test.frequency).map(([key, val]) => 
                `<tr><td style="padding:4px 8px;"><strong>${key}</strong></td><td>${val}</td></tr>`
              ).join('')
            : `<tr><td colspan="2" style="padding:8px;">${test.frequency || 'As per approved ITP'}</td></tr>`;
        
        const elementsHtml = test.applicableElements 
            ? test.applicableElements.map(e => `<li style="margin:4px 0;">${e}</li>`).join('')
            : '<li>All applicable elements per ITP</li>';
        
        const responsibleHtml = (test.responsible || [])
            .map(r => `<li style="margin:4px 0;">${r}</li>`).join('');
        
        modal.innerHTML = `
            <div style="background: #fff; border-radius: 16px; max-width: 700px; width: 90%; max-height: 85vh; overflow-y: auto; position: relative;">
                <div style="position: sticky; top: 0; background: ${test.sectionColor}; color: #fff; padding: 16px 20px; border-radius: 16px 16px 0 0; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <div style="font-size: 0.8em; opacity: 0.9;">${test.sectionCode} — ${test.sectionTitle}</div>
                        <div style="font-size: 1.2em; font-weight: 600; margin-top: 4px;">${test.name}</div>
                    </div>
                    <button id="ct-modal-close" style="background: none; border: none; color: #fff; font-size: 24px; cursor: pointer;">&times;</button>
                </div>
                <div style="padding: 20px;">
                    <!-- Meta info -->
                    <div style="display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 20px; padding-bottom: 12px; border-bottom: 2px solid #f0f0f0;">
                        <span style="background: #f5f5f5; padding: 4px 12px; border-radius: 20px; font-size: 0.8em;">ID: ${test.id}</span>
                        <span style="background: #f5f5f5; padding: 4px 12px; border-radius: 20px; font-size: 0.8em;">${test.category || 'Test Procedure'}</span>
                    </div>
                    
                    <!-- Description -->
                    <div style="margin-bottom: 20px;">
                        <div style="font-weight: 700; margin-bottom: 8px; color: ${test.sectionColor};">📝 Description</div>
                        <p style="margin: 0; line-height: 1.6; font-size: 0.9em;">${test.description}</p>
                    </div>
                    
                    <!-- Standards -->
                    <div style="margin-bottom: 20px;">
                        <div style="font-weight: 700; margin-bottom: 8px; color: ${test.sectionColor};">📚 Applicable Standards</div>
                        <div style="display: flex; gap: 8px; flex-wrap: wrap;">${standardsHtml}</div>
                    </div>
                    
                    <!-- Acceptance Criteria -->
                    <div style="margin-bottom: 20px;">
                        <div style="font-weight: 700; margin-bottom: 8px; color: ${test.sectionColor};">✅ Acceptance Criteria</div>
                        <table style="width: 100%; border-collapse: collapse; background: #f9f9f9; border-radius: 8px; font-size: 0.85em;">
                            ${acceptanceHtml}
                        </table>
                    </div>
                    
                    <!-- Frequency -->
                    <div style="margin-bottom: 20px;">
                        <div style="font-weight: 700; margin-bottom: 8px; color: ${test.sectionColor};">📊 Testing Frequency</div>
                        <table style="width: 100%; border-collapse: collapse; background: #f9f9f9; border-radius: 8px; font-size: 0.85em;">
                            ${frequencyHtml}
                        </table>
                    </div>
                    
                    <!-- Applicable Elements -->
                    <div style="margin-bottom: 20px;">
                        <div style="font-weight: 700; margin-bottom: 8px; color: ${test.sectionColor};">🏗️ Applicable Elements</div>
                        <ul style="margin: 0; padding-left: 20px; font-size: 0.85em;">${elementsHtml}</ul>
                    </div>
                    
                    <!-- Responsible -->
                    <div style="margin-bottom: 20px;">
                        <div style="font-weight: 700; margin-bottom: 8px; color: ${test.sectionColor};">👷 Responsible Parties</div>
                        <ul style="margin: 0; padding-left: 20px; font-size: 0.85em;">${responsibleHtml}</ul>
                    </div>
                    
                    <!-- Print button -->
                    <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #eee;">
                        <button id="ct-print-test" style="padding: 8px 16px; background: ${test.sectionColor}; color: #fff; border: none; border-radius: 6px; cursor: pointer;">
                            🖨️ Print Test Procedure
                        </button>
                    </div>
                </div>
            </div>
        `;
        
        modal.style.display = 'flex';
        
        document.getElementById('ct-modal-close').onclick = () => { modal.style.display = 'none'; };
        document.getElementById('ct-print-test').onclick = () => {
            const report = generateTestReport(test.id);
            const printWindow = window.open('', '_blank');
            printWindow.document.write(`
                <html><head><title>${test.name} - Test Procedure</title>
                <style>body{font-family:monospace; padding:20px; white-space:pre-wrap;}</style>
                </head><body><pre>${report}</pre></body></html>
            `);
            printWindow.document.close();
            printWindow.print();
        };
        
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    },
    
    /* ─── Show Statistics ────────────────────────────────────── */
    showStats() {
        const allTests = getAllTests();
        const byCategory = {};
        const bySection = {};
        
        allTests.forEach(t => {
            byCategory[t.category] = (byCategory[t.category] || 0) + 1;
            bySection[t.sectionKey] = (bySection[t.sectionKey] || 0) + 1;
        });
        
        const modal = document.getElementById('ct-modal');
        if (!modal) return;
        
        const catRows = Object.entries(byCategory).sort((a,b) => b[1]-a[1])
            .map(([cat, n]) => `<tr><td style="padding:6px;">${cat}</td><td style="text-align:center; font-weight:700;">${n}</td></tr>`).join('');
        
        const secRows = Object.entries(bySection).map(([key, n]) => {
            const sec = CON_TESTING_DB[key];
            return `<tr><td style="padding:6px;">${sec?.icon || '📋'} ${sec?.code || key}</td>
                    <td>${sec?.title || key}</td>
                    <td style="text-align:center; font-weight:700;">${n}</td></tr>`;
        }).sort().join('');
        
        modal.innerHTML = `
            <div style="background: #fff; border-radius: 16px; max-width: 800px; width: 90%; max-height: 85vh; overflow-y: auto;">
                <div style="background: #2e7d32; color: #fff; padding: 16px 20px; border-radius: 16px 16px 0 0; display: flex; justify-content: space-between;">
                    <div>
                        <div style="font-size: 1.2em; font-weight: 600;">📊 Testing Database Statistics</div>
                        <div style="font-size: 0.8em; opacity: 0.9;">Construction Quality Control Master Library</div>
                    </div>
                    <button id="ct-modal-close" style="background: none; border: none; color: #fff; font-size: 24px; cursor: pointer;">&times;</button>
                </div>
                <div style="padding: 20px;">
                    <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 24px;">
                        <div style="background: linear-gradient(135deg,#1565c0,#0d47a1); color:#fff; padding:16px; border-radius:12px; text-align:center;">
                            <div style="font-size:2em; font-weight:800;">${allTests.length}</div>
                            <div style="font-size:0.75em;">Total Tests/Docs</div>
                        </div>
                        <div style="background: linear-gradient(135deg,#2e7d32,#1b5e20); color:#fff; padding:16px; border-radius:12px; text-align:center;">
                            <div style="font-size:2em; font-weight:800;">${Object.keys(CON_TESTING_DB).length}</div>
                            <div style="font-size:0.75em;">Sections</div>
                        </div>
                        <div style="background: linear-gradient(135deg,#ff8f00,#e65100); color:#fff; padding:16px; border-radius:12px; text-align:center;">
                            <div style="font-size:2em; font-weight:800;">${Object.keys(byCategory).length}</div>
                            <div style="font-size:0.75em;">Categories</div>
                        </div>
                        <div style="background: linear-gradient(135deg,#6a1b9a,#4a148c); color:#fff; padding:16px; border-radius:12px; text-align:center;">
                            <div style="font-size:2em; font-weight:800;">${getAllStandards().length}</div>
                            <div style="font-size:0.75em;">Standards</div>
                        </div>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1.5fr; gap: 20px;">
                        <div>
                            <div style="font-weight:700; margin-bottom:10px;">By Category</div>
                            <table style="width:100%; border-collapse:collapse; font-size:0.85em;">
                                ${catRows}
                            </table>
                        </div>
                        <div>
                            <div style="font-weight:700; margin-bottom:10px;">By Section</div>
                            <table style="width:100%; border-collapse:collapse; font-size:0.8em;">
                                <thead><tr style="border-bottom:2px solid #ddd;"><th>Section</th><th>Title</th><th>Count</th></tr></thead>
                                <tbody>${secRows}</tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        modal.style.display = 'flex';
        document.getElementById('ct-modal-close').onclick = () => { modal.style.display = 'none'; };
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    },
    
    /* ─── Show Frequency Matrix ──────────────────────────────── */
    showFrequencyMatrix() {
        const matrix = getFrequencyMatrix();
        const modal = document.getElementById('ct-modal');
        if (!modal) return;
        
        const rows = matrix.map(row => `
            <tr>
                <td style="padding: 8px; border-bottom: 1px solid #eee;">${row.activity}</td>
                <td style="padding: 8px; border-bottom: 1px solid #eee;">${row.test}</td>
                <td style="padding: 8px; border-bottom: 1px solid #eee;">${row.frequency}</td>
                <td style="padding: 8px; border-bottom: 1px solid #eee;">${row.standard}</td>
            </tr>
        `).join('');
        
        modal.innerHTML = `
            <div style="background: #fff; border-radius: 16px; max-width: 1000px; width: 95%; max-height: 85vh; overflow-y: auto;">
                <div style="background: #00695c; color: #fff; padding: 16px 20px; border-radius: 16px 16px 0 0; display: flex; justify-content: space-between;">
                    <div>
                        <div style="font-size: 1.2em; font-weight: 600;">📊 Master Testing Frequency Matrix</div>
                        <div style="font-size: 0.8em; opacity: 0.9;">Based on Dubai Municipality & International Standards</div>
                    </div>
                    <button id="ct-modal-close" style="background: none; border: none; color: #fff; font-size: 24px; cursor: pointer;">&times;</button>
                </div>
                <div style="padding: 20px; overflow-x: auto;">
                    <table style="width: 100%; border-collapse: collapse; font-size: 0.8em;">
                        <thead>
                            <tr style="background: #f0f0f0; border-bottom: 2px solid #ddd;">
                                <th style="padding: 10px; text-align: left;">Activity/Material</th>
                                <th style="padding: 10px; text-align: left;">Test Type</th>
                                <th style="padding: 10px; text-align: left;">Frequency</th>
                                <th style="padding: 10px; text-align: left;">Standard</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>
            </div>
        `;
        
        modal.style.display = 'flex';
        document.getElementById('ct-modal-close').onclick = () => { modal.style.display = 'none'; };
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    },
    
    /* ─── Show Approved Laboratories ─────────────────────────── */
    showLaboratories() {
        const labs = getApprovedLaboratories();
        const modal = document.getElementById('ct-modal');
        if (!modal) return;
        
        const labCards = labs.map(lab => `
            <div style="border: 1px solid #e0e0e0; border-radius: 12px; padding: 16px; margin-bottom: 12px;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                    <div style="font-weight: 700; font-size: 1.05em;">🔬 ${lab.name}</div>
                    <span style="background: #4caf50; color: #fff; padding: 2px 8px; border-radius: 12px; font-size: 0.7em;">DM Approved</span>
                </div>
                <div style="font-size: 0.85em; color: #555; margin-bottom: 8px;">📋 Scope: ${lab.scope.join(', ')}</div>
                <div style="font-size: 0.8em; color: #777;">🏛️ Accreditation: ${lab.accreditation}</div>
                <div style="font-size: 0.8em; color: #777;">📍 ${lab.contact}</div>
            </div>
        `).join('');
        
        modal.innerHTML = `
            <div style="background: #fff; border-radius: 16px; max-width: 600px; width: 90%; max-height: 85vh; overflow-y: auto;">
                <div style="background: #9c27b0; color: #fff; padding: 16px 20px; border-radius: 16px 16px 0 0; display: flex; justify-content: space-between;">
                    <div>
                        <div style="font-size: 1.2em; font-weight: 600;">🔬 Approved Testing Laboratories</div>
                        <div style="font-size: 0.8em; opacity: 0.9;">Dubai Municipality & ISO 17025 Accredited</div>
                    </div>
                    <button id="ct-modal-close" style="background: none; border: none; color: #fff; font-size: 24px; cursor: pointer;">&times;</button>
                </div>
                <div style="padding: 20px;">
                    ${labCards}
                    <div style="margin-top: 16px; padding: 12px; background: #f5f5f5; border-radius: 8px; font-size: 0.75em; color: #666;">
                        <strong>📌 Note:</strong> All testing must be performed by DM-approved laboratories with valid ISO 17025 accreditation.<br>
                        Contractor to bear all testing costs unless specified otherwise in contract.
                    </div>
                </div>
            </div>
        `;
        
        modal.style.display = 'flex';
        document.getElementById('ct-modal-close').onclick = () => { modal.style.display = 'none'; };
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    },
    
    /* ─── Generate ITP Checklist for Activity ────────────────── */
    generateITPChecklist(activityType) {
        const itps = {
            concrete: [
                "✓ Formwork alignment and stability verified",
                "✓ Reinforcement spacing, cover and laps checked",
                "✓ Mechanical couplers torqued (if applicable)",
                "✓ Embedded items (sleeves, conduits) positioned",
                "✓ Pre-pour inspection signed by Consultant",
                "✓ Slump and temperature tested on arrival",
                "✓ Cube samples taken and labelled",
                "✓ Curing method confirmed and materials ready"
            ],
            earthworks: [
                "✓ Subgrade cleared and levelled",
                "✓ Fill material source approved (MDD/OMC available)",
                "✓ Moisture content within ±2% of OMC",
                "✓ Compaction equipment adequate for lift thickness",
                "✓ Each layer compacted and density tested (≥95% MDD)",
                "✓ Finished level within tolerance (±20mm)",
                "✓ Proof roll performed (no visible deflection)"
            ],
            waterproofing: [
                "✓ Substrate clean, dry, smooth, and primed",
                "✓ Membrane material batch verified and stored correctly",
                "✓ First layer applied with correct lap widths (100mm side, 150mm end)",
                "✓ Second layer applied in cross direction",
                "✓ Detail treatment at corners, penetrations, upstands",
                "✓ Protection board installed (where specified)",
                "✓ Flood test performed (24hrs, no leakage)",
                "✓ Consultant witnessed and approved"
            ]
        };
        
        const checklist = itps[activityType] || itps.concrete;
        const modal = document.getElementById('ct-modal');
        if (!modal) return;
        
        modal.innerHTML = `
            <div style="background: #fff; border-radius: 16px; max-width: 500px; width: 90%;">
                <div style="background: #2e7d32; color: #fff; padding: 16px 20px; border-radius: 16px 16px 0 0; display: flex; justify-content: space-between;">
                    <div>
                        <div style="font-size: 1.1em; font-weight: 600;">✅ ${activityType.toUpperCase()} ITP Checklist</div>
                        <div style="font-size: 0.75em; opacity: 0.9;">Hold Points & Witness Points</div>
                    </div>
                    <button id="ct-modal-close" style="background: none; border: none; color: #fff; font-size: 24px; cursor: pointer;">&times;</button>
                </div>
                <div style="padding: 20px;">
                    <ul style="margin: 0; padding-left: 20px; line-height: 1.8;">
                        ${checklist.map(item => `<li style="margin: 8px 0;">${item}</li>`).join('')}
                    </ul>
                    <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #eee;">
                        <div style="font-size: 0.75em; color: #888; text-align: center;">
                            Signed: _____________ (Site Engineer) &nbsp;&nbsp; Date: _____________
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        modal.style.display = 'flex';
        document.getElementById('ct-modal-close').onclick = () => { modal.style.display = 'none'; };
        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };
    }
};

// Export for use in HTML
window.ConTestingModule = ConTestingModule;