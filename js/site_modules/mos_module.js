/**
 * @module MosModule  v2.0
 * Method of Statements (MoS) UI & Integration Layer
 *
 * Integrates with MOS_DATABASE (mos_database.js) for:
 *   - Master library rendering (client-side, no DB needed)
 *   - Category & section filtering
 *   - Full-text search
 *   - Document preview modal with section list
 *   - One-click injection into window.DB
 *   - Statistics panel
 *
 * Backward-compatible with original mos_module.js API:
 *   MosModule.init(), MosModule.render(), MosModule.injectSamples()
 */

import {
    MOS_DATABASE,
    getAllMosDocuments,
    searchMosDocuments,
    getMosBySection,
    getAllCategories,
    getDatabaseStats,
    injectMasterMosLibrary,
    generateMosDocumentBody
} from './mos_database.js';

export const MosModule = {

    /* ─── Init ──────────────────────────────────────────────── */
    init(domElements, context) {
        if (domElements.uploadBtn) {
            domElements.uploadBtn.onclick = () => {
                if (window.handleMosUpload) window.handleMosUpload();
            };
        }

        const triggerSearch = () => {
            const { currentJobNo } = context.getState();
            MosModule.render(currentJobNo);
        };

        if (domElements.searchInput) domElements.searchInput.oninput  = triggerSearch;
        if (domElements.sourceFilter) domElements.sourceFilter.onchange = triggerSearch;

        /* Category filter */
        const catFilter = document.getElementById('mos-category-filter');
        if (catFilter) catFilter.onchange = triggerSearch;

        /* Section filter */
        const secFilter = document.getElementById('mos-section-filter');
        if (secFilter) secFilter.onchange = triggerSearch;

        /* Stats button */
        const statsBtn = document.getElementById('mos-stats-btn');
        if (statsBtn) statsBtn.onclick = () => MosModule.showStats();

        /* Inject master library button */
        const injectBtn = document.getElementById('mos-inject-master-btn');
        if (injectBtn) {
            injectBtn.onclick = async () => {
                const { currentJobNo } = context.getState();
                if (!currentJobNo) { alert('Please select a project first.'); return; }
                injectBtn.disabled = true;
                injectBtn.textContent = 'Injecting…';
                const n = await injectMasterMosLibrary(currentJobNo);
                await MosModule.render(currentJobNo);
                injectBtn.textContent = `✓ ${n} Documents Injected`;
                setTimeout(() => {
                    injectBtn.textContent = 'Inject Master Library';
                    injectBtn.disabled = false;
                }, 3500);
            };
        }

        MosModule._buildFilterDropdowns();
    },

    /* ─── Build Category & Section Dropdowns ───────────────── */
    _buildFilterDropdowns() {
        /* Category */
        const catFilter = document.getElementById('mos-category-filter');
        if (catFilter) {
            catFilter.innerHTML = '<option value="">All Categories</option>';
            getAllCategories().forEach(cat => {
                const opt = document.createElement('option');
                opt.value = cat;
                opt.textContent = cat;
                catFilter.appendChild(opt);
            });
        }

        /* Section */
        const secFilter = document.getElementById('mos-section-filter');
        if (secFilter) {
            secFilter.innerHTML = '<option value="">All Sections</option>';
            Object.entries(MOS_DATABASE).forEach(([key, sec]) => {
                const opt = document.createElement('option');
                opt.value = key;
                opt.textContent = `${key}  —  ${sec.title}`;
                secFilter.appendChild(opt);
            });
        }
    },

    /* ─── Main Render ───────────────────────────────────────── */
    async render(jobNo) {
        const gallery     = document.getElementById('mos-gallery');
        const searchInput = document.getElementById('mos-search-input');
        const sourceFilter = document.getElementById('mos-source-filter');
        const catFilter   = document.getElementById('mos-category-filter');
        const secFilter   = document.getElementById('mos-section-filter');

        if (!gallery) return;

        const searchTerm = searchInput  ? searchInput.value.trim()  : '';
        const sourceMode = sourceFilter ? sourceFilter.value         : 'all';
        const catVal     = catFilter    ? catFilter.value            : '';
        const secVal     = secFilter    ? secFilter.value            : '';

        /* ── ALL SOURCES ──────────────────────────────────── */
        if (sourceMode === 'all') {
            gallery.innerHTML = '';

            // 1. Project-specific (from DB)
            if (window.renderFileGallery) {
                const s = _section('📁 This Project', '#007bff');
                gallery.appendChild(s.wrap);
                await window.renderFileGallery(s.body, 'site', 'method_statement', true, searchTerm);
            }

            // 2. Master library (client-side from JS database)
            const ms = _section('📚 Master MoS Library', '#28a745');
            gallery.appendChild(ms.wrap);
            MosModule._renderDatabase(ms.body, searchTerm, catVal, secVal);

            // 3. Tender documents
            if (window.renderFileGallery) {
                const ts = _section('📑 Tender Documents', '#fd7e14');
                gallery.appendChild(ts.wrap);
                await window.renderFileGallery(ts.body, 'master', 'tender_documents', false, searchTerm);
            }
            return;
        }

        /* ── THIS PROJECT ─────────────────────────────────── */
        if (sourceMode === 'this_project') {
            if (window.renderFileGallery) {
                gallery.innerHTML = '';
                await window.renderFileGallery(gallery, 'site', 'method_statement', true, searchTerm);
            }
        }

        /* ── MASTER LIBRARY (JS database) ────────────────── */
        else if (sourceMode === 'master') {
            gallery.innerHTML = '';
            MosModule._renderDatabase(gallery, searchTerm, catVal, secVal);
        }

        /* ── TENDER DOCS ──────────────────────────────────── */
        else if (sourceMode === 'tender') {
            if (window.renderFileGallery) {
                gallery.innerHTML = '';
                await window.renderFileGallery(gallery, 'master', 'tender_documents', false, searchTerm);
            }
        }

        /* ── Auto-inject starter samples for new projects ── */
        if ((sourceMode === 'this_project' || sourceMode === 'all') && window.DB) {
            const siteData = await window.DB.getSiteData?.(jobNo);
            const existing = ((await window.DB.getFiles?.(jobNo, 'site')) || [])
                .filter(f => f.type === 'method_statement');

            if (existing.length === 0 && siteData && !siteData.mosSampleInjected) {
                await MosModule.injectSamples(jobNo);
                siteData.mosSampleInjected = true;
                await window.DB.putSiteData?.(siteData);
                if (window.renderFileGallery) {
                    await window.renderFileGallery(gallery, 'site', 'method_statement', true, searchTerm);
                }
            }
        }

        /* Default date */
        const dateInput = document.getElementById('mos-upload-date');
        if (dateInput && !dateInput.value) {
            dateInput.value = new Date().toISOString().split('T')[0];
        }
    },

    /* ─── Render Database Gallery (client-side) ─────────────── */
    _renderDatabase(container, searchTerm, catFilter, secFilter) {
        container.innerHTML = '';

        let docs = searchTerm ? searchMosDocuments(searchTerm) : getAllMosDocuments();
        if (catFilter) docs = docs.filter(d => d.category === catFilter);
        if (secFilter) docs = docs.filter(d => d.sectionKey === secFilter);

        if (!docs.length) {
            container.innerHTML = '<p style="color:#999;padding:15px;font-style:italic;">No MoS documents match your search.</p>';
            return;
        }

        /* Group by section */
        const grouped = {};
        docs.forEach(d => {
            const k = d.sectionKey;
            if (!grouped[k]) grouped[k] = { meta: MOS_DATABASE[k], docs: [] };
            grouped[k].docs.push(d);
        });

        Object.entries(grouped).forEach(([, { meta, docs: sdocs }]) => {
            const wrap = document.createElement('div');
            wrap.style.cssText = 'margin-bottom:24px;';

            const hdr = document.createElement('div');
            hdr.style.cssText = `
                background:linear-gradient(90deg,${meta.color}18,transparent);
                border-left:4px solid ${meta.color};
                padding:8px 14px;
                border-radius:0 6px 6px 0;
                margin-bottom:12px;
                display:flex;
                align-items:center;
                gap:8px;
            `;
            hdr.innerHTML = `
                <span style="font-size:1.2em;">${meta.icon}</span>
                <span style="font-weight:700;font-size:0.88em;color:${meta.color};">
                    ${meta.code}
                </span>
                <span style="font-size:0.88em;color:#444;">${meta.title}</span>
                <span style="margin-left:auto;background:${meta.color};color:#fff;
                    font-size:0.72em;padding:2px 8px;border-radius:10px;">
                    ${sdocs.length} doc${sdocs.length > 1 ? 's' : ''}
                </span>
            `;
            wrap.appendChild(hdr);

            const grid = document.createElement('div');
            grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:12px;';
            sdocs.forEach(d => grid.appendChild(MosModule._makeCard(d)));

            wrap.appendChild(grid);
            container.appendChild(wrap);
        });
    },

    /* ─── Card Factory ──────────────────────────────────────── */
    _makeCard(doc) {
        const card = document.createElement('div');
        card.className = 'thumbnail-container read-only';
        card.style.cssText = `
            cursor:pointer;
            padding:10px;
            border:1px solid #e0e0e0;
            border-radius:8px;
            background:#fff;
            transition:box-shadow .2s, transform .15s;
            position:relative;
        `;

        const statusBg = doc.status === 'Approved' ? '#28a745' :
                         doc.status === 'Under Review' ? '#fd7e14' : '#6c757d';

        const tagHtml = (doc.tags || []).slice(0, 3).map(t =>
            `<span style="background:#f0f3ff;color:${doc.sectionColor};
                font-size:0.63em;padding:1px 6px;border-radius:10px;">${t}</span>`
        ).join('');

        card.innerHTML = `
            <div style="height:76px;background:linear-gradient(135deg,${doc.sectionColor}15,${doc.sectionColor}30);
                border-radius:6px;display:flex;flex-direction:column;align-items:center;
                justify-content:center;gap:3px;">
                <span style="font-size:1.6em;">${doc.sectionIcon}</span>
                <span style="font-size:0.66em;font-weight:700;color:${doc.sectionColor};">${doc.sectionCode}</span>
            </div>
            <div class="expiry-badge active" style="background:${statusBg};font-size:0.65em;">
                ${doc.status}
            </div>
            <p style="margin:7px 0 4px;font-size:0.75em;line-height:1.35;font-weight:600;color:#222;">
                ${doc.name.replace(/^MoS\s*[–-]\s*/i, '')}
            </p>
            <p style="margin:0 0 5px;font-size:0.68em;color:#777;">${doc.category}</p>
            <div style="display:flex;flex-wrap:wrap;gap:3px;">${tagHtml}</div>
        `;

        card.onmouseenter = () => {
            card.style.boxShadow = `0 6px 18px ${doc.sectionColor}35`;
            card.style.transform  = 'translateY(-2px)';
        };
        card.onmouseleave = () => {
            card.style.boxShadow = 'none';
            card.style.transform  = 'none';
        };

        card.onclick = () => MosModule.openPreview(doc);
        return card;
    },

    /* ─── Document Preview Modal ────────────────────────────── */
    openPreview(doc) {
        const body = generateMosDocumentBody(doc.id);
        const modal = document.getElementById('report-modal');
        if (!modal) return;

        const titleEl = document.getElementById('report-modal-title');
        const bodyEl  = document.getElementById('report-modal-body');
        if (titleEl) titleEl.textContent = doc.name;

        const tradesHtml = (doc.applicableTrades || [])
            .map(t => `<li style="padding:2px 0;">${t}</li>`).join('');
        const tagsHtml = (doc.tags || [])
            .map(t => `<span style="background:${doc.sectionColor}18;color:${doc.sectionColor};
                padding:3px 9px;border-radius:10px;font-size:0.8em;margin:2px;">${t}</span>`).join('');
        const sectionsHtml = (doc.sections || [])
            .map((s, i) => `<li style="padding:3px 0;border-bottom:1px solid #f0f0f0;">${s}</li>`).join('');

        bodyEl.innerHTML = `
        <div style="font-family:'Segoe UI',system-ui,sans-serif;">

            <!-- Header -->
            <div style="background:linear-gradient(135deg,${doc.sectionColor},${doc.sectionColor}cc);
                color:#fff;padding:22px 24px;border-radius:10px;margin-bottom:20px;">
                <div style="font-size:0.78em;opacity:0.85;margin-bottom:5px;">
                    ${doc.sectionIcon}&ensp;${doc.sectionCode}&ensp;—&ensp;${doc.sectionTitle}
                </div>
                <div style="font-size:1.25em;font-weight:700;line-height:1.3;">${doc.name}</div>
                <div style="margin-top:10px;display:flex;flex-wrap:wrap;gap:8px;font-size:0.78em;">
                    <span style="background:rgba(255,255,255,.2);padding:3px 10px;border-radius:10px;">
                        ${doc.revision}
                    </span>
                    <span style="background:rgba(255,255,255,.2);padding:3px 10px;border-radius:10px;">
                        ${doc.status}
                    </span>
                    <span style="background:rgba(255,255,255,.15);padding:3px 10px;border-radius:10px;">
                        ${doc.category}
                    </span>
                    <span style="background:rgba(255,255,255,.15);padding:3px 10px;border-radius:10px;">
                        ID: ${doc.id}
                    </span>
                </div>
            </div>

            <!-- Two-column info -->
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:18px;">
                <div style="background:#f8f9fa;border:1px solid #eee;border-radius:8px;padding:16px;">
                    <div style="font-weight:700;font-size:0.82em;color:#555;margin-bottom:8px;">📝 Description</div>
                    <p style="margin:0;font-size:0.88em;line-height:1.65;color:#333;">${doc.description}</p>
                </div>
                <div style="background:#f8f9fa;border:1px solid #eee;border-radius:8px;padding:16px;">
                    <div style="font-weight:700;font-size:0.82em;color:#555;margin-bottom:8px;">👷 Applicable Trades</div>
                    <ul style="margin:0;padding-left:18px;font-size:0.88em;color:#333;line-height:1.8;">
                        ${tradesHtml}
                    </ul>
                </div>
            </div>

            <!-- Tags -->
            <div style="margin-bottom:18px;">
                <div style="font-weight:700;font-size:0.82em;color:#555;margin-bottom:8px;">🏷️ Keywords</div>
                <div style="display:flex;flex-wrap:wrap;gap:5px;">${tagsHtml}</div>
            </div>

            <!-- Sections / ToC -->
            <div style="background:#fffde7;border:1px solid #ffe082;border-radius:8px;
                padding:16px;margin-bottom:18px;">
                <div style="font-weight:700;font-size:0.82em;color:#7c5700;margin-bottom:10px;">
                    📋 Table of Contents
                </div>
                <ol style="margin:0;padding-left:22px;font-size:0.86em;color:#333;">
                    ${sectionsHtml}
                </ol>
            </div>

            <!-- Standard Notes -->
            <div style="background:#e3f2fd;border-left:4px solid #1976d2;
                border-radius:0 8px 8px 0;padding:14px 16px;margin-bottom:18px;">
                <div style="font-weight:700;font-size:0.82em;color:#0d47a1;margin-bottom:8px;">
                    📌 Standard Notes
                </div>
                <ul style="margin:0;padding-left:18px;font-size:0.83em;color:#1a237e;line-height:1.8;">
                    <li>Refer to the approved ITP and relevant specification before commencing work.</li>
                    <li>All deviations from this MoS require Engineer/Consultant approval via RFI.</li>
                    <li>Read in conjunction with: Project Spec Vol. I, IFC Drawings, HSE Plan (Vol-I-B) and QMP (Vol-I-C).</li>
                    <li>A signed copy of this MoS must be available on site during the work activity.</li>
                </ul>
            </div>

            <!-- Plain text toggle -->
            <details style="margin-bottom:8px;">
                <summary style="cursor:pointer;padding:9px 14px;background:#f5f5f5;
                    border-radius:6px;font-size:0.83em;font-weight:600;user-select:none;">
                    📄 View Plain Text Version
                </summary>
                <pre style="background:#1e1e1e;color:#d4d4d4;padding:16px;border-radius:0 0 6px 6px;
                    font-size:0.78em;overflow-x:auto;white-space:pre-wrap;margin:0;">${body}</pre>
            </details>
        </div>`;

        modal.style.display = 'flex';

        const printBtn = document.getElementById('print-report-btn');
        if (printBtn) {
            printBtn.style.display = 'inline-block';
            printBtn.onclick = () => window.print();
        }

        const closeBtn = document.getElementById('report-modal-close-btn');
        if (closeBtn) closeBtn.onclick = () => { modal.style.display = 'none'; };
    },

    /* ─── Stats Panel ───────────────────────────────────────── */
    showStats() {
        const stats = getDatabaseStats();
        const modal  = document.getElementById('report-modal');
        if (!modal) return;

        const titleEl = document.getElementById('report-modal-title');
        const bodyEl  = document.getElementById('report-modal-body');
        if (titleEl) titleEl.textContent = '📊 MoS Master Library — Statistics';

        const sectionRows = stats.sections.map(s => `
            <tr>
                <td style="padding:6px 8px;border-bottom:1px solid #f0f0f0;">
                    <span style="font-size:1em;margin-right:6px;">${s.icon}</span>
                    <strong style="color:${s.color};">${s.code}</strong>
                </td>
                <td style="padding:6px 8px;border-bottom:1px solid #f0f0f0;font-size:0.85em;">${s.title}</td>
                <td style="padding:6px 8px;border-bottom:1px solid #f0f0f0;text-align:center;">
                    <span style="background:${s.color};color:#fff;padding:2px 10px;border-radius:10px;font-size:0.8em;">
                        ${s.count}
                    </span>
                </td>
            </tr>`).join('');

        const catRows = Object.entries(stats.byCategory)
            .sort((a, b) => b[1] - a[1])
            .map(([cat, n]) => `
                <tr>
                    <td style="padding:5px 8px;border-bottom:1px solid #f5f5f5;font-size:0.85em;">${cat}</td>
                    <td style="padding:5px 8px;border-bottom:1px solid #f5f5f5;text-align:center;
                        font-weight:700;">${n}</td>
                </tr>`).join('');

        bodyEl.innerHTML = `
        <div style="font-family:'Segoe UI',system-ui,sans-serif;padding:6px;">
            <!-- KPI cards -->
            <div style="display:flex;gap:14px;flex-wrap:wrap;margin-bottom:22px;">
                <div style="flex:1;min-width:130px;background:linear-gradient(135deg,#4363d8,#1a237e);
                    color:#fff;padding:20px;border-radius:10px;text-align:center;">
                    <div style="font-size:2.6em;font-weight:800;">${stats.totalDocuments}</div>
                    <div style="font-size:0.82em;opacity:0.85;margin-top:4px;">Total Documents</div>
                </div>
                <div style="flex:1;min-width:130px;background:linear-gradient(135deg,#28a745,#1b5e20);
                    color:#fff;padding:20px;border-radius:10px;text-align:center;">
                    <div style="font-size:2.6em;font-weight:800;">${stats.totalSections}</div>
                    <div style="font-size:0.82em;opacity:0.85;margin-top:4px;">Sections</div>
                </div>
                <div style="flex:1;min-width:130px;background:linear-gradient(135deg,#fd7e14,#e65100);
                    color:#fff;padding:20px;border-radius:10px;text-align:center;">
                    <div style="font-size:2.6em;font-weight:800;">${stats.byStatus['Approved'] || 0}</div>
                    <div style="font-size:0.82em;opacity:0.85;margin-top:4px;">Approved</div>
                </div>
                <div style="flex:1;min-width:130px;background:linear-gradient(135deg,#00838f,#004d40);
                    color:#fff;padding:20px;border-radius:10px;text-align:center;">
                    <div style="font-size:2.6em;font-weight:800;">
                        ${Object.keys(stats.byCategory).length}
                    </div>
                    <div style="font-size:0.82em;opacity:0.85;margin-top:4px;">Categories</div>
                </div>
            </div>

            <!-- Tables -->
            <div style="display:grid;grid-template-columns:3fr 2fr;gap:20px;">
                <div>
                    <div style="font-weight:700;font-size:0.9em;margin-bottom:8px;">By Section</div>
                    <table style="width:100%;border-collapse:collapse;font-size:0.83em;">
                        <thead>
                            <tr style="background:#f0f4ff;">
                                <th style="padding:7px 8px;text-align:left;border-bottom:2px solid #ddd;">Code</th>
                                <th style="padding:7px 8px;text-align:left;border-bottom:2px solid #ddd;">Section</th>
                                <th style="padding:7px 8px;text-align:center;border-bottom:2px solid #ddd;">Docs</th>
                            </tr>
                        </thead>
                        <tbody>${sectionRows}</tbody>
                    </table>
                </div>
                <div>
                    <div style="font-weight:700;font-size:0.9em;margin-bottom:8px;">By Category</div>
                    <table style="width:100%;border-collapse:collapse;font-size:0.83em;">
                        <thead>
                            <tr style="background:#f0f4ff;">
                                <th style="padding:7px 8px;text-align:left;border-bottom:2px solid #ddd;">Category</th>
                                <th style="padding:7px 8px;text-align:center;border-bottom:2px solid #ddd;">Count</th>
                            </tr>
                        </thead>
                        <tbody>${catRows}</tbody>
                    </table>
                </div>
            </div>
        </div>`;

        modal.style.display = 'flex';
        const closeBtn = document.getElementById('report-modal-close-btn');
        if (closeBtn) closeBtn.onclick = () => { modal.style.display = 'none'; };
    },

    /* ─── injectSamples (backward-compat) ───────────────────── */
    async injectSamples(jobNo) {
        const samples = [
            { name: "MoS – Excavation and Shoring",       desc: "Standard procedure for excavation works." },
            { name: "MoS – Substructure Waterproofing",   desc: "Method for applying bituminous membrane." },
            { name: "MoS – Concrete Casting (Slabs)",     desc: "Procedure for ready-mix concrete placement and curing." }
        ];
        for (const s of samples) {
            await window.DB?.addFile?.({
                jobNo, source: 'site', type: 'method_statement',
                name: s.name, fileType: 'application/pdf',
                dataUrl: 'data:application/pdf;base64,JVBERi0xLjQKJ...placeholder',
                timestamp: new Date().toISOString(),
                docDate:   new Date().toISOString().split('T')[0],
                description: s.desc
            });
        }
    }
};

/* ─── Private helper: labelled section wrapper ─────────────── */
function _section(label, color) {
    const wrap = document.createElement('div');
    wrap.style.cssText = `border-left:4px solid ${color};margin-bottom:28px;padding-left:14px;`;

    const hdr = document.createElement('div');
    hdr.style.cssText = `font-weight:700;font-size:0.9em;color:${color};margin-bottom:10px;`;
    hdr.textContent = label;
    wrap.appendChild(hdr);

    const body = document.createElement('div');
    wrap.appendChild(body);
    return { wrap, body };
}
