/**
 * productivity_module.js  —  Productivity Analysis UI Module  v1.0
 * ═══════════════════════════════════════════════════════════════════════════
 * Renders:
 *   1. Productivity Search Panel  — find & map productivity rates to BOQ items
 *   2. Labour Analysis Table      — mandays / manhours by BOQ item & trade
 *   3. Labour Histogram           — daily / weekly / monthly stacked bar chart
 *   4. Schedule Verifier Panel    — OK / warning / error flags per task
 *   5. Summary Report             — printable text report
 *
 * Dependencies:
 *   • Int_productivity.js        (ProductivityDB, LabourAnalyser,
 *                                  ScheduleVerifier, HistogramBuilder, TRADES)
 *   • boq_module.js              (BOQ item structure)
 *   • schedule_module.js         (task structure)
 *   • cbs_wbs_integration.js     (uniformatData, boqUniformatMapping)
 *   • Chart.js (loaded via CDN)
 *
 * Usage (call from site_index.js tab handler):
 *   import { ProductivityModule } from './productivity_module.js';
 *   ProductivityModule.render(jobNo, 'productivity-container');
 * ═══════════════════════════════════════════════════════════════════════════
 */

import {
    ProductivityDB,
    LabourAnalyser,
    ScheduleVerifier,
    HistogramBuilder,
    TRADES,
} from './Int_productivity.js';
import { getProjectSchedule } from './schedule_module.js';

/* ─── INTERNAL STATE ────────────────────────────────────────────────────── */
let _state = {
    jobNo:        null,
    boqItems:     [],
    tasks:        [],
    uniMappings:  {},   // boqItemId → uniformat code
    prodMappings: {},   // boqItemId → productivity item id
    hrsPerDay:    8,
    scenario:     'ave',
    histMode:     'monthly',
    chartInst:    null,
};

/* ─── CHART.JS LOADER ───────────────────────────────────────────────────── */
async function _ensureChart() {
    if (window.Chart) return;
    return new Promise((resolve, reject) => {
        const s = document.createElement('script');
        s.src = 'https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js';
        s.onload = resolve; s.onerror = reject;
        document.head.appendChild(s);
    });
}

/* ─── HELPERS ────────────────────────────────────────────────────────────── */
function _tradeColor(code) { return (TRADES[code] || {}).color || '#888'; }
function _tradeName(code)  { return (TRADES[code] || {}).name  || code;  }

function _fmtNum(n, dp = 1) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return parseFloat(n).toFixed(dp);
}

/* ─── STYLES ─────────────────────────────────────────────────────────────── */
function _injectStyles() {
    if (document.getElementById('prod-module-styles')) return;
    const style = document.createElement('style');
    style.id = 'prod-module-styles';
    style.textContent = `
        .prod-container { font-family: 'Inter', 'Segoe UI', sans-serif; font-size: 13px; color: #1a202c; }
        .prod-toolbar { display:flex; flex-wrap:wrap; gap:8px; align-items:center; padding:10px 12px;
            background:#f8fafc; border:1px solid #e2e8f0; border-radius:8px; margin-bottom:12px; }
        .prod-toolbar label { font-weight:600; font-size:11px; color:#475569; }
        .prod-toolbar select, .prod-toolbar input[type=number] {
            padding:4px 8px; border:1px solid #cbd5e1; border-radius:4px; font-size:12px; }
        .prod-toolbar button {
            padding:5px 14px; border:none; border-radius:5px; cursor:pointer; font-size:12px; font-weight:600; }
        .btn-primary { background:#3b82f6; color:#fff; }
        .btn-primary:hover { background:#2563eb; }
        .btn-success { background:#10b981; color:#fff; }
        .btn-success:hover { background:#059669; }
        .btn-warn   { background:#f59e0b; color:#fff; }
        .btn-warn:hover   { background:#d97706; }
        .btn-sm     { padding:3px 10px; font-size:11px; }
        .prod-tabs { display:flex; gap:4px; margin-bottom:14px; border-bottom:2px solid #e2e8f0; }
        .prod-tab { padding:7px 16px; border:none; background:transparent; cursor:pointer;
            font-size:12px; font-weight:600; color:#64748b; border-bottom:2px solid transparent; margin-bottom:-2px; }
        .prod-tab.active { color:#3b82f6; border-bottom-color:#3b82f6; }
        .prod-section { display:none; } .prod-section.active { display:block; }
        /* Table */
        .prod-table { width:100%; border-collapse:collapse; font-size:12px; }
        .prod-table th { background:#f1f5f9; color:#374151; font-weight:700; padding:6px 10px;
            text-align:left; border:1px solid #e2e8f0; position:sticky; top:0; z-index:1; }
        .prod-table td { padding:5px 10px; border:1px solid #e2e8f0; vertical-align:middle; }
        .prod-table tr:hover td { background:#f8fafc; }
        .prod-table tr.err td { background:#fef2f2; }
        .prod-table tr.warn td { background:#fffbeb; }
        .prod-table tr.ok td { background:#f0fdf4; }
        .badge { display:inline-block; padding:2px 7px; border-radius:999px; font-size:10px; font-weight:700; }
        .badge-ok   { background:#d1fae5; color:#065f46; }
        .badge-warn { background:#fef3c7; color:#92400e; }
        .badge-err  { background:#fee2e2; color:#991b1b; }
        .badge-trade { background:#e0e7ff; color:#3730a3; }
        .prod-kpi-row { display:flex; gap:12px; flex-wrap:wrap; margin-bottom:14px; }
        .prod-kpi { flex:1; min-width:120px; background:#f8fafc; border:1px solid #e2e8f0;
            border-radius:8px; padding:10px 14px; }
        .prod-kpi .kpi-val { font-size:22px; font-weight:800; color:#1e40af; }
        .prod-kpi .kpi-lbl { font-size:10px; color:#64748b; font-weight:600; margin-top:2px; }
        .prod-chart-wrap { background:#fff; border:1px solid #e2e8f0; border-radius:8px;
            padding:16px; margin-bottom:14px; }
        .prod-search-box { width:100%; max-width:380px; padding:6px 12px; border:1px solid #cbd5e1;
            border-radius:5px; font-size:12px; }
        .prod-search-results { max-height:260px; overflow-y:auto; border:1px solid #e2e8f0;
            border-radius:5px; margin-top:4px; background:#fff; }
        .prod-search-result { padding:7px 10px; cursor:pointer; border-bottom:1px solid #f1f5f9;
            display:flex; gap:8px; align-items:center; }
        .prod-search-result:hover { background:#eff6ff; }
        .prod-search-result .res-id { font-size:10px; color:#6366f1; font-weight:700; width:80px; flex-shrink:0; }
        .prod-search-result .res-desc { flex:1; font-size:11px; color:#1e293b; }
        .prod-search-result .res-rate { font-size:10px; color:#059669; width:90px; text-align:right; }
        .trade-chip { display:inline-block; padding:2px 6px; border-radius:4px; font-size:10px;
            font-weight:700; color:#fff; margin:1px; }
        .mapping-row { display:flex; gap:6px; align-items:center; padding:4px 0;
            border-bottom:1px solid #f1f5f9; }
        .mapping-row .m-boq { flex:2; font-size:11px; color:#1e293b; }
        .mapping-row .m-mapped { flex:2; font-size:11px; color:#059669; font-weight:600; }
        .mapping-row .m-rate  { flex:1; font-size:11px; color:#7c3aed; }
        .prod-report { font-family:monospace; font-size:11px; white-space:pre; background:#0f172a;
            color:#94a3b8; padding:16px; border-radius:8px; overflow-x:auto; max-height:400px; overflow-y:auto; }
        .scrollable { overflow-x:auto; max-height:380px; overflow-y:auto; }
    `;
    document.head.appendChild(style);
}

/* ═══════════════════════════════════════════════════════════════════════════
   MAIN MODULE
═══════════════════════════════════════════════════════════════════════════ */

export const ProductivityModule = {

    /* ── INIT ─────────────────────────────────────────────────────────── */
    init(context) { /* placeholder for site_index.js context wiring */ },

    /* ── RENDER ───────────────────────────────────────────────────────── */
    async render(jobNo, containerId = 'productivity-container') {
        _injectStyles();
        await _ensureChart();

        const container = document.getElementById(containerId);
        if (!container) { console.warn(`[Prod] Container #${containerId} not found`); return; }

        // Load project data
        _state.jobNo = jobNo;
        const siteData = (await window.DB?.getSiteData(jobNo)) || {};
        _state.boqItems    = (siteData.boq || []);
        _state.uniMappings = (siteData.boqUniformatMapping || {});
        _state.prodMappings= (siteData.prodMappings || {});

        // Load schedule tasks
        try {
            const project = await window.DB?.getProject(jobNo);
            if (project) {
                const fullSchedule = await getProjectSchedule(project, siteData);
                _state.tasks = fullSchedule || [];
            }
        } catch(e) { _state.tasks = []; }

        // Auto-suggest productivity mappings if none saved
        if (Object.keys(_state.prodMappings).length === 0 && _state.boqItems.length > 0) {
            _state.prodMappings = await LabourAnalyser.autoMatch(_state.boqItems, _state.uniMappings);
        }

        container.innerHTML = _buildHTML();
        _bindEvents(container, jobNo);
        _renderActiveTab(container);
    },

    /* ── SAVE MAPPINGS ────────────────────────────────────────────────── */
    async saveMappings(jobNo) {
        if (!window.DB) return;
        const siteData = (await window.DB.getSiteData(jobNo)) || {};
        siteData.prodMappings = _state.prodMappings;
        await window.DB.putSiteData(siteData);
        console.log('[Prod] Mappings saved:', Object.keys(_state.prodMappings).length);
    },
};

/* ─── HTML SKELETON ─────────────────────────────────────────────────────── */
function _buildHTML() {
    return `
    <div class="prod-container" id="prod-root">
        <div class="prod-toolbar">
            <div>
                <label>Scenario</label><br>
                <select id="prod-scenario">
                    <option value="ave" selected>Average</option>
                    <option value="slow">Slow</option>
                    <option value="fast">Fast</option>
                </select>
            </div>
            <div>
                <label>Working Hrs/Day</label><br>
                <input type="number" id="prod-hrs" value="${_state.hrsPerDay}" min="6" max="12" step="1" style="width:60px">
            </div>
            <div>
                <label>Histogram</label><br>
                <select id="prod-hist-mode">
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly" selected>Monthly</option>
                </select>
            </div>
            <div style="flex:1"></div>
            <button class="btn-primary" id="prod-refresh-btn">🔄 Recalculate</button>
            <button class="btn-success" id="prod-ai-match-btn" title="Automatch using 50-token AI engine">🤖 AI Automatch</button>
            <button class="btn-success" id="prod-save-btn">💾 Save Mappings</button>
            <button class="btn-warn"    id="prod-report-btn">📋 Text Report</button>
        </div>

        <div class="prod-tabs">
            <button class="prod-tab active" data-tab="overview">📊 Overview</button>
            <button class="prod-tab" data-tab="mapping">🔗 Mapping</button>
            <button class="prod-tab" data-tab="labour">👷 Labour Analysis</button>
            <button class="prod-tab" data-tab="histogram">📈 Histogram</button>
            <button class="prod-tab" data-tab="verify">✅ Schedule Check</button>
            <button class="prod-tab" data-tab="search">🔍 Search Rates</button>
        </div>

        <!-- OVERVIEW -->
        <div class="prod-section active" id="prod-tab-overview">
            <div class="prod-kpi-row" id="prod-kpis"></div>
            <div id="prod-trade-summary"></div>
        </div>

        <!-- MAPPING -->
        <div class="prod-section" id="prod-tab-mapping">
            <p style="font-size:11px;color:#64748b;margin-bottom:8px;">
                Link each BOQ item to a productivity rate. Auto-matched items are highlighted.
                Click <strong>Find Rate</strong> to search manually.
            </p>
            <div id="prod-mapping-list" class="scrollable"></div>
        </div>

        <!-- LABOUR ANALYSIS -->
        <div class="prod-section" id="prod-tab-labour">
            <div class="scrollable">
                <table class="prod-table" id="prod-labour-table">
                    <thead><tr>
                        <th>BOQ ID</th><th>Description</th><th>Unit</th><th>Qty</th>
                        <th>Rate (u/hr)</th><th>Total Hrs</th><th>Work Days</th>
                        <th>Total Mandays</th><th>Trades</th>
                    </tr></thead>
                    <tbody id="prod-labour-tbody"></tbody>
                </table>
            </div>
        </div>

        <!-- HISTOGRAM -->
        <div class="prod-section" id="prod-tab-histogram">
            <div class="prod-chart-wrap">
                <canvas id="prod-histogram-canvas" height="340"></canvas>
            </div>
            <div id="prod-histogram-legend" style="font-size:11px; display:flex; flex-wrap:wrap; gap:6px; margin-top:6px;"></div>
        </div>

        <!-- SCHEDULE VERIFIER -->
        <div class="prod-section" id="prod-tab-verify">
            <div class="scrollable">
                <table class="prod-table" id="prod-verify-table">
                    <thead><tr>
                        <th>Task</th><th>Scheduled Days</th><th>Required Days</th>
                        <th>Variance</th><th>Gang Size</th><th>Total Mandays</th><th>Status</th>
                    </tr></thead>
                    <tbody id="prod-verify-tbody"></tbody>
                </table>
            </div>
        </div>

        <!-- SEARCH -->
        <div class="prod-section" id="prod-tab-search">
            <div style="margin-bottom:10px;">
                <input class="prod-search-box" id="prod-search-input" placeholder="Search productivity rates — e.g. 'concrete slab', 'blockwork', 'CPVC pipe 25mm'…">
            </div>
            <div id="prod-search-filters" style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:8px; font-size:11px;">
                <select id="prod-search-cat" style="padding:4px 8px; border:1px solid #cbd5e1; border-radius:4px; font-size:11px;">
                    <option value="">All Categories</option>
                    ${ProductivityDB.categories.map(c => `<option value="${c}">${c}</option>`).join('')}
                </select>
                <select id="prod-search-trade" style="padding:4px 8px; border:1px solid #cbd5e1; border-radius:4px; font-size:11px;">
                    <option value="">All Trades</option>
                    ${Object.values(TRADES).map(t => `<option value="${t.code}">${t.name}</option>`).join('')}
                </select>
            </div>
            <div id="prod-search-results" class="prod-search-results"></div>
            <div id="prod-search-detail" style="margin-top:12px;"></div>
        </div>

        <!-- TEXT REPORT (hidden) -->
        <div id="prod-report-panel" style="display:none; margin-top:14px;">
            <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                <strong style="font-size:12px;">📋 Text Report</strong>
                <button class="btn-sm btn-primary" id="prod-copy-report">Copy</button>
            </div>
            <div class="prod-report" id="prod-report-content"></div>
        </div>
    </div>`;
}

/* ─── EVENT BINDING ─────────────────────────────────────────────────────── */
function _bindEvents(container, jobNo) {
    // Tab switching
    container.querySelectorAll('.prod-tab').forEach(btn => {
        btn.addEventListener('click', () => {
            container.querySelectorAll('.prod-tab').forEach(b => b.classList.remove('active'));
            container.querySelectorAll('.prod-section').forEach(s => s.classList.remove('active'));
            btn.classList.add('active');
            const tabEl = document.getElementById(`prod-tab-${btn.dataset.tab}`);
            if (tabEl) tabEl.classList.add('active');
            _renderActiveTab(container);
        });
    });

    // Toolbar
    document.getElementById('prod-scenario').addEventListener('change', e => { _state.scenario = e.target.value; });
    document.getElementById('prod-hrs').addEventListener('change', e => { _state.hrsPerDay = parseInt(e.target.value) || 8; });
    document.getElementById('prod-hist-mode').addEventListener('change', e => { _state.histMode = e.target.value; _renderHistogram(); });
    document.getElementById('prod-refresh-btn').addEventListener('click', () => _renderActiveTab(container));
    document.getElementById('prod-ai-match-btn').addEventListener('click', () => _runAIAutomatch(jobNo));
    document.getElementById('prod-save-btn').addEventListener('click', () => ProductivityModule.saveMappings(jobNo));
    document.getElementById('prod-report-btn').addEventListener('click', () => _toggleReport());

    // Copy report
    document.getElementById('prod-copy-report').addEventListener('click', () => {
        const text = document.getElementById('prod-report-content').textContent;
        navigator.clipboard.writeText(text).then(() => alert('Report copied to clipboard!'));
    });

    // Search
    const searchInput = document.getElementById('prod-search-input');
    const catSel      = document.getElementById('prod-search-cat');
    const tradeSel    = document.getElementById('prod-search-trade');
    const doSearch = () => _renderSearch(searchInput.value, catSel.value, tradeSel.value);
    searchInput.addEventListener('input', doSearch);
    catSel.addEventListener('change', doSearch);
    tradeSel.addEventListener('change', doSearch);
    doSearch(); // initial render
}

/* ─── RENDER DISPATCH ────────────────────────────────────────────────────── */
function _renderActiveTab(container) {
    const active = container.querySelector('.prod-tab.active');
    if (!active) return;
    switch (active.dataset.tab) {
        case 'overview':   _renderOverview();   break;
        case 'mapping':    _renderMapping();    break;
        case 'labour':     _renderLabour();     break;
        case 'histogram':  _renderHistogram();  break;
        case 'verify':     _renderVerifier();   break;
        case 'search':     /* search already live */ break;
    }
}

/* ─── OVERVIEW ────────────────────────────────────────────────────────────── */
function _renderOverview() {
    const { items, totals, tradeBreakdown } = LabourAnalyser.fromBoq(
        _state.boqItems, _state.prodMappings, _state.hrsPerDay, _state.scenario
    );
    const monthly = HistogramBuilder.monthly(_state.tasks, _state.boqItems, _state.prodMappings, _state.hrsPerDay, _state.scenario);

    // KPIs
    document.getElementById('prod-kpis').innerHTML = [
        { val: totals.totalMandays.toFixed(0),  lbl: 'Total Mandays',      color:'#3b82f6' },
        { val: totals.totalManhours.toFixed(0), lbl: 'Total Man-Hours',     color:'#8b5cf6' },
        { val: totals.mappedCount,              lbl: 'BOQ Items Analysed',  color:'#10b981' },
        { val: totals.unmappedCount,            lbl: 'Items Unmapped',      color:'#f59e0b' },
        { val: monthly.peakTotal,               lbl: 'Peak Daily Workers',  color:'#ef4444' },
        { val: monthly.peakDate || '—',         lbl: 'Peak Month',          color:'#6366f1' },
    ].map(k => `
        <div class="prod-kpi">
            <div class="kpi-val" style="color:${k.color}">${k.val}</div>
            <div class="kpi-lbl">${k.lbl}</div>
        </div>`).join('');

    // Trade breakdown table
    const rows = Object.values(tradeBreakdown)
        .sort((a, b) => b.totalMandays - a.totalMandays)
        .map(t => `
            <tr>
                <td><span class="trade-chip" style="background:${_tradeColor(t.trade)}">${t.trade}</span></td>
                <td>${_tradeName(t.trade)}</td>
                <td style="text-align:right;font-weight:700">${_fmtNum(t.totalMandays, 0)}</td>
                <td style="text-align:right">${_fmtNum(t.totalManhours, 0)}</td>
                <td>${_pctBar(t.totalMandays, totals.totalMandays)}</td>
            </tr>`).join('');

    document.getElementById('prod-trade-summary').innerHTML = `
        <table class="prod-table">
            <thead><tr>
                <th>Code</th><th>Trade</th>
                <th style="text-align:right">Mandays</th>
                <th style="text-align:right">Man-Hours</th>
                <th>% Share</th>
            </tr></thead>
            <tbody>${rows || '<tr><td colspan="5" style="color:#94a3b8;text-align:center">No mapped items — go to Mapping tab</td></tr>'}</tbody>
        </table>`;
}

function _pctBar(val, total) {
    if (!total) return '—';
    const pct = (val / total * 100).toFixed(1);
    return `<div style="display:flex;align-items:center;gap:6px;">
        <div style="flex:1;background:#e2e8f0;border-radius:4px;height:8px;overflow:hidden;">
            <div style="width:${pct}%;background:#3b82f6;height:100%"></div>
        </div>
        <span style="font-size:10px;width:36px">${pct}%</span>
    </div>`;
}

/* ─── MAPPING ─────────────────────────────────────────────────────────────── */
function _renderMapping() {
    const list = document.getElementById('prod-mapping-list');
    if (!list) return;

    const rows = _state.boqItems.map(item => {
        const prodId   = _state.prodMappings[item.id];
        const prod     = prodId ? ProductivityDB.get(prodId) : null;
        const rateStr  = prod ? `${_fmtNum(prod.eff_rate_ave, 2)} ${prod.unit}/hr` : '—';
        const gangsStr = prod ? prod.trades.map(t =>
            `<span class="trade-chip" style="background:${_tradeColor(t.code)}">${t.code}×${t.count}</span>`
        ).join('') : '';

        return `
        <div class="mapping-row" data-boq="${item.id}">
            <div class="m-boq">
                <div style="font-weight:600">${item.id}</div>
                <div style="color:#64748b;font-size:10px">${item.description?.substring(0,60) || ''}…</div>
                <div style="font-size:10px;color:#94a3b8">${item.unit} | Qty: ${item.qty || 0}</div>
            </div>
            <div class="m-mapped">
                ${prod
                    ? `<div>${prod.description?.substring(0,55) || prod.id}</div>
                       <div style="font-size:10px;color:#7c3aed">${prod.category} | Src: ${prod.source}</div>`
                    : `<span style="color:#f59e0b;font-style:italic">Not mapped</span>`}
            </div>
            <div class="m-rate">${rateStr}</div>
            <div style="font-size:10px;">${gangsStr}</div>
            <div>
                <button class="btn-sm btn-primary prod-find-rate-btn" data-boq="${item.id}">Find Rate</button>
                ${prodId ? `<button class="btn-sm" style="background:#fee2e2;color:#991b1b;border:none;border-radius:4px;cursor:pointer;padding:3px 8px;font-size:11px;margin-left:4px;" data-clear="${item.id}">✕</button>` : ''}
            </div>
        </div>`;
    }).join('');

    list.innerHTML = rows || '<p style="color:#94a3b8;padding:12px">No BOQ items found.</p>';

    // Bind find-rate buttons
    list.querySelectorAll('.prod-find-rate-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const boqId = btn.dataset.boq;
            _openSearchPopup(boqId);
        });
    });
    // Clear buttons
    list.querySelectorAll('[data-clear]').forEach(btn => {
        btn.addEventListener('click', () => {
            delete _state.prodMappings[btn.dataset.clear];
            _renderMapping();
        });
    });
}

/* ─── AI AUTOMATCH LOGIC ────────────────────────────────────────────────── */
async function _runAIAutomatch(jobNo) {
    if(!_state.boqItems.length) return alert("No BOQ items to match.");
    
    // Trigger the enhanced autoMatch in LabourAnalyser
    const newMappings = await LabourAnalyser.autoMatch(_state.boqItems, _state.uniMappings);
    
    // Merge new mappings — don't overwrite manual ones if they exist? 
    // Usually, users want a full refresh if they click this, but let's just fill gaps or update all.
    Object.assign(_state.prodMappings, newMappings);
    
    alert(`🤖 AI Matching Complete!\nFound suggestions for ${Object.keys(newMappings).length} items.`);
    _renderMapping();
    _renderOverview();
}

/* ─── INLINE SEARCH POPUP ──────────────────────────────────────────────── */
function _openSearchPopup(boqId) {
    const boqItem = _state.boqItems.find(b => b.id === boqId);
    if (!boqItem) return;

    // Use description as initial search
    const existing = document.getElementById('prod-search-popup');
    if (existing) existing.remove();

    const popup = document.createElement('div');
    popup.id = 'prod-search-popup';
    popup.style.cssText = `position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);
        background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:16px;
        width:580px;max-height:70vh;overflow-y:auto;z-index:10000;box-shadow:0 20px 60px rgba(0,0,0,.2);`;

    popup.innerHTML = `
        <div style="display:flex;justify-content:space-between;margin-bottom:10px;align-items:center;">
            <strong style="font-size:13px;">🔍 Find Productivity Rate for: <em>${boqItem.id}</em></strong>
            <button id="popup-close" style="border:none;background:none;cursor:pointer;font-size:20px;color:#94a3b8;">&times;</button>
        </div>
        <div style="font-size:11px;color:#64748b;margin-bottom:8px;">${boqItem.description}</div>
        <input id="popup-search" class="prod-search-box" style="width:100%;margin-bottom:8px;"
            placeholder="Search rate…" value="${boqItem.description?.substring(0,40) || ''}">
        <div id="popup-results" class="prod-search-results" style="max-height:300px"></div>
        <div id="popup-ai-suggestion" style="margin-top:10px; padding:10px; background:#f0f9ff; border:1px solid #bae6fd; border-radius:6px; display:none;">
            <div style="font-size:10px; font-weight:700; color:#0369a1; margin-bottom:4px;">🤖 AI TOP SUGGESTION</div>
            <div id="ai-sugg-content"></div>
        </div>
        <div style="display:flex;justify-content:flex-end;margin-top:12px;">
            <button class="btn-sm" id="popup-cancel-btn" style="background:#f1f5f9;color:#475569;border:1px solid #e2e8f0;padding:6px 16px;border-radius:6px;cursor:pointer;font-weight:600;">Cancel</button>
        </div>`
;

    document.body.appendChild(popup);
    popup.querySelector('#popup-close').onclick = () => popup.remove();
    popup.querySelector('#popup-cancel-btn').onclick = () => popup.remove();

    const doSearch = () => {
        const q = popup.querySelector('#popup-search').value;
        const results = ProductivityDB.find(q, { limit: 30 });
        popup.querySelector('#popup-results').innerHTML = results.map(r => `
            <div class="prod-search-result" data-prod="${r.id}" style="cursor:pointer">
                <span class="res-id">${r.id}</span>
                <div class="res-desc">
                    <div>${r.description}</div>
                    <div style="font-size:10px;color:#94a3b8">${r.category} | ${r.uniformat} | Gang: ${r.gang_size}</div>
                    <div>${(r.trades||[]).map(t => `<span class="trade-chip" style="background:${_tradeColor(t.code)}">${t.code}×${t.count}</span>`).join('')}</div>
                </div>
                <span class="res-rate">${_fmtNum(r.eff_rate_ave,2)} ${r.unit}/hr</span>
            </div>`).join('') || '<p style="padding:10px;color:#94a3b8">No results</p>';

        // Show AI Suggestion if we haven't typed much yet
        const aiSuggBox = popup.querySelector('#popup-ai-suggestion');
        const aiSuggContent = popup.querySelector('#ai-sugg-content');
        
        LabourAnalyser.autoMatch([boqItem], _state.uniMappings).then(singleSugg => {
            const prodId = singleSugg[boqItem.id];
            if (prodId) {
                const prod = ProductivityDB.get(prodId);
                aiSuggBox.style.display = 'block';
                aiSuggContent.innerHTML = `
                    <div class="prod-search-result" data-prod="${prod.id}" style="background:white; border:1px solid #7dd3fc;">
                        <span class="res-id">${prod.id}</span>
                        <div class="res-desc">
                            <div style="font-weight:600;">${prod.description}</div>
                            <div style="font-size:9px;">${prod.category} | ${prod.unit}</div>
                        </div>
                        <span class="res-rate" style="color:#0369a1;">Match Confidence: High</span>
                    </div>`;
                    
                const suggestionEl = aiSuggContent.querySelector(`[data-prod="${prod.id}"]`);
                if (suggestionEl) {
                    suggestionEl.addEventListener('click', () => {
                        _state.prodMappings[boqId] = suggestionEl.dataset.prod;
                        popup.remove();
                        _renderMapping();
                        _renderOverview();
                    });
                }
            } else {
                aiSuggBox.style.display = 'none';
            }
        });

        popup.querySelectorAll('#popup-results [data-prod]').forEach(el => {
            el.addEventListener('click', () => {
                _state.prodMappings[boqId] = el.dataset.prod;
                popup.remove();
                _renderMapping();
                _renderOverview();
            });
        });
    };

    popup.querySelector('#popup-search').addEventListener('input', doSearch);
    doSearch();
    popup.querySelector('#popup-search').focus();
}

/* ─── LABOUR TABLE ────────────────────────────────────────────────────────── */
function _renderLabour() {
    const tbody = document.getElementById('prod-labour-tbody');
    if (!tbody) return;

    const { items } = LabourAnalyser.fromBoq(
        _state.boqItems, _state.prodMappings, _state.hrsPerDay, _state.scenario
    );

    tbody.innerHTML = items.map(it => {
        const tradeChips = Object.values(it.labourByTrade).map(lt =>
            `<span class="trade-chip" style="background:${_tradeColor(lt.trade)}" title="${_tradeName(lt.trade)}">
                ${lt.trade}: ${_fmtNum(lt.mandays,0)}d
            </span>`).join('');
        return `<tr>
            <td style="font-weight:600;font-family:monospace">${it.boqId}</td>
            <td title="${it.prodDescription}">${it.boqDescription?.substring(0,50) || ''}…</td>
            <td>${it.unit}</td>
            <td style="text-align:right">${_fmtNum(it.qty, 1)}</td>
            <td style="text-align:right;color:#7c3aed">${_fmtNum(it.rate_unit_per_hr, 2)}</td>
            <td style="text-align:right">${_fmtNum(it.total_work_hrs, 0)}</td>
            <td style="text-align:right">${_fmtNum(it.total_work_days, 1)}</td>
            <td style="text-align:right;font-weight:700;color:#1e40af">${_fmtNum(it.total_mandays, 0)}</td>
            <td>${tradeChips}</td>
        </tr>`;
    }).join('') || `<tr><td colspan="9" style="text-align:center;color:#94a3b8;padding:20px">
        No mapped items. Go to <strong>Mapping</strong> tab to link BOQ items to productivity rates.
    </td></tr>`;
}

/* ─── HISTOGRAM ───────────────────────────────────────────────────────────── */
function _renderHistogram() {
    const canvas = document.getElementById('prod-histogram-canvas');
    if (!canvas || !window.Chart) return;

    let histData;
    switch (_state.histMode) {
        case 'daily':   histData = HistogramBuilder.daily(_state.tasks, _state.boqItems, _state.prodMappings, _state.hrsPerDay, _state.scenario);   break;
        case 'weekly':  histData = HistogramBuilder.weekly(_state.tasks, _state.boqItems, _state.prodMappings, _state.hrsPerDay, _state.scenario);  break;
        default:        histData = HistogramBuilder.monthly(_state.tasks, _state.boqItems, _state.prodMappings, _state.hrsPerDay, _state.scenario);
    }

    if (_state.chartInst) { _state.chartInst.destroy(); _state.chartInst = null; }

    if (!histData.labels.length) {
        canvas.parentElement.innerHTML = `<p style="text-align:center;color:#94a3b8;padding:40px;">
            No histogram data. Tasks need start/end dates and mapped BOQ quantities.</p>`;
        return;
    }

    _state.chartInst = new window.Chart(canvas, {
        type: 'bar',
        data: { labels: histData.labels, datasets: histData.datasets },
        options: {
            responsive: true,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        title: ctx => `${ctx[0].label}`,
                        label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y} workers`,
                        footer: (ctx) => {
                            const total = ctx.reduce((s, c) => s + c.parsed.y, 0);
                            return `Total: ${total} workers`;
                        },
                    },
                },
            },
            scales: {
                x: { stacked: true, grid: { display: false } },
                y: { stacked: true, beginAtZero: true,
                    title: { display: true, text: 'Workers on Site' } },
            },
        },
    });

    // Legend
    const leg = document.getElementById('prod-histogram-legend');
    if (leg) leg.innerHTML = histData.datasets.map(ds =>
        `<span><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:${ds.backgroundColor};margin-right:3px;"></span>${ds.label}</span>`
    ).join('') + (histData.peakDate ? `<span style="margin-left:auto;color:#ef4444;font-weight:700">Peak: ${histData.peakDate} — ${histData.peakTotal} workers</span>` : '');
}

/* ─── SCHEDULE VERIFIER ───────────────────────────────────────────────────── */
function _renderVerifier() {
    const tbody = document.getElementById('prod-verify-tbody');
    if (!tbody) return;

    const { ok, warnings, errors } = ScheduleVerifier.verify(
        _state.tasks, _state.boqItems, _state.prodMappings,
        _state.uniMappings, _state.hrsPerDay, _state.scenario
    );

    const all = [
        ...errors.map(e => ({ ...e, cls: 'err',  badge: 'badge-err',  icon: '⛔' })),
        ...warnings.map(w => ({ ...w, cls: 'warn', badge: 'badge-warn', icon: '⚠' })),
        ...ok.map(o => ({ ...o, cls: 'ok',   badge: 'badge-ok',  icon: '✅' })),
    ];

    if (!all.length) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#94a3b8;padding:20px">
            No tasks with linked BOQ items to verify. Link via Mapping tab and ensure tasks have start/end dates.
        </td></tr>`;
        return;
    }

    tbody.innerHTML = all.map(r => `
        <tr class="${r.cls}">
            <td style="font-weight:600">${r.taskName}</td>
            <td style="text-align:right">${r.scheduledDays}</td>
            <td style="text-align:right">${r.requiredDays}</td>
            <td style="text-align:right;font-weight:700;color:${r.cls==='err'?'#dc2626':r.cls==='warn'?'#d97706':'#059669'}">
                ${r.variancePct}%
            </td>
            <td style="text-align:center">${r.gangSize}</td>
            <td style="text-align:right">${r.totalMandays}</td>
            <td><span class="badge ${r.badge}">${r.icon} ${r.cls.toUpperCase()}</span></td>
        </tr>`).join('');
}

/* ─── SEARCH TAB ─────────────────────────────────────────────────────────── */
function _renderSearch(query = '', category = '', trade = '') {
    const results = ProductivityDB.find(query, { limit: 50, category: category || null, trade: trade || null });
    const container = document.getElementById('prod-search-results');
    if (!container) return;

    container.innerHTML = results.map(r => {
        const rate = r.eff_rate_ave ? `${_fmtNum(r.eff_rate_ave,2)} ${r.unit}/hr` : 'Rate varies';
        const gangs = (r.trades || []).map(t =>
            `<span class="trade-chip" style="background:${_tradeColor(t.code)}">${t.code}×${t.count}</span>`).join('');
        return `
        <div class="prod-search-result" data-id="${r.id}" style="flex-direction:column;align-items:flex-start;">
            <div style="display:flex;width:100%;gap:8px;align-items:center;">
                <span class="res-id">${r.id}</span>
                <span class="res-desc" style="flex:1;">${r.description}</span>
                <span class="res-rate">${rate}</span>
            </div>
            <div style="display:flex;gap:6px;align-items:center;margin-top:3px;flex-wrap:wrap;">
                <span style="font-size:10px;color:#94a3b8">${r.category}</span>
                <span style="font-size:10px;background:#f1f5f9;padding:1px 5px;border-radius:3px;color:#475569">${r.uniformat}</span>
                <span style="font-size:10px;background:#f1f5f9;padding:1px 5px;border-radius:3px;color:#475569">Gang: ${r.gang_size}</span>
                ${gangs}
                ${r.source === 'MEP' ? '<span class="badge" style="background:#e0e7ff;color:#3730a3;">MEP</span>' : ''}
            </div>
        </div>`;
    }).join('') || '<p style="padding:12px;color:#94a3b8">No results found</p>';

    // Detail on click
    container.querySelectorAll('[data-id]').forEach(el => {
        el.addEventListener('click', () => _showSearchDetail(el.dataset.id));
    });
}

function _showSearchDetail(prodId) {
    const prod = ProductivityDB.get(prodId);
    if (!prod) return;
    const detail = document.getElementById('prod-search-detail');
    if (!detail) return;

    const rows = [
        ['ID',           prod.id],
        ['Description',  prod.description],
        ['UniFormat',    prod.uniformat],
        ['Category',     prod.category],
        ['Unit',         prod.unit],
        ['Rate (Slow)',  prod.eff_rate_slow ? `${_fmtNum(prod.eff_rate_slow,3)} ${prod.unit}/hr` : '—'],
        ['Rate (Ave)',   prod.eff_rate_ave  ? `${_fmtNum(prod.eff_rate_ave, 3)} ${prod.unit}/hr` : '—'],
        ['Rate (Fast)',  prod.eff_rate_fast ? `${_fmtNum(prod.eff_rate_fast,3)} ${prod.unit}/hr` : '—'],
        ['Gang Size',    prod.gang_size],
        ['Source',       prod.source === 'MEP' ? 'Al Habtoor MEP (2007)' : 'Int. Productivity List – Eng. A. S. Refaei'],
        ['Reference',   prod.ref || '—'],
        ['Notes',        prod.notes || '—'],
    ];

    detail.innerHTML = `
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;">
            <div style="font-weight:700;font-size:13px;margin-bottom:8px;">📋 ${prod.id} — Details</div>
            <table style="font-size:11px;width:100%;border-collapse:collapse">
                ${rows.map(([k,v]) => `<tr><td style="font-weight:600;padding:3px 8px;width:120px;color:#475569">${k}</td><td style="padding:3px 8px">${v}</td></tr>`).join('')}
            </table>
            <div style="margin-top:8px;">
                <strong style="font-size:11px">Labour Crew:</strong><br>
                ${(prod.trades||[]).map(t =>
                    `<span class="trade-chip" style="background:${_tradeColor(t.code)};font-size:11px;padding:3px 8px;">${_tradeName(t.code)} ×${t.count}</span>`
                ).join(' ')}
            </div>
            <div style="margin-top:10px;">
                <label style="font-size:11px;font-weight:600">Apply to BOQ item:</label>
                <select id="prod-apply-sel" style="margin:0 6px;padding:3px 8px;font-size:11px;border:1px solid #cbd5e1;border-radius:4px;">
                    <option value="">— Select BOQ item —</option>
                    ${_state.boqItems.map(b => `<option value="${b.id}">${b.id} – ${b.description?.substring(0,40)||''}</option>`).join('')}
                </select>
                <button class="btn-sm btn-success" id="prod-apply-btn">Apply</button>
            </div>
        </div>`;

    document.getElementById('prod-apply-btn').addEventListener('click', () => {
        const boqId = document.getElementById('prod-apply-sel').value;
        if (!boqId) return;
        _state.prodMappings[boqId] = prodId;
        alert(`✅ Mapped ${boqId} → ${prodId}`);
    });
}

/* ─── TEXT REPORT ─────────────────────────────────────────────────────────── */
function _toggleReport() {
    const panel = document.getElementById('prod-report-panel');
    const content = document.getElementById('prod-report-content');
    if (panel.style.display === 'none') {
        content.textContent = HistogramBuilder.summaryReport(
            _state.tasks, _state.boqItems, _state.prodMappings,
            _state.hrsPerDay, _state.scenario
        );
        panel.style.display = 'block';
    } else {
        panel.style.display = 'none';
    }
}
