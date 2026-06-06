// --- GLOBAL STATE ---
export const AppState = {
    currentJobNo: null,
    currentUserRole: null,
    accessibleProjects: [],
    currentProjectFilter: '',
    calendarDate: new Date(),
    simulationInterval: null,

    currentFloorFilter: 'all',
    simulationSpeed: 100, // ms per day
    specificProjectAccess: null // New global to track if a specific project is locked
};
window.AppState = AppState;

import { MosModule } from './site_modules/mos_module.js';

// --- START OF NEW site_index.js ---

// Import ALL necessary modules
import { BoqModule } from './site_modules/boq_module.js';
import { BulletinModule } from './site_modules/bulletin_module.js';
import { MaterialsModule } from './site_modules/materials_module.js';
import { MomModule } from './site_modules/mom_module.js';
import { ReportingModule } from './site_modules/reporting_module.js';
import { RfiModule } from './site_modules/rfi_module.js';
import { ScheduleModule, renderFloorSelector, showNewTaskModal, saveNewTask, getProjectSchedule, setupSimulationControls, renderGanttChart } from './site_modules/schedule_module.js';
import { SubcontractorModule } from './site_modules/subcontractor_module.js';
import { VendorManagementModule } from './site_modules/vendor_management_module.js';
import { ToolsModule } from './site_modules/tools_module.js';
import { VendorModule } from './site_modules/vendor_module.js';
import { LongLeadModule } from './site_modules/long_lead_module.js';
import { SnagListModule } from './site_modules/snag_list_module.js';
import { PaymentListModule } from './site_modules/payment_list_module.js';
import { InventoryModule } from './site_modules/inventory_module.js';
import { BudgetModule } from './site_modules/budget_module.js';
import { BimDesignerModule } from './site_modules/bim_designer_module.js'; // REMOVED: To be implemented locally
// NEW: Import Info Modules
import { ClientInfoModule } from './site_modules/client_info_module.js';
import { ContractorInfoModule } from './site_modules/contractor_info_module.js';
import { LetterManagementModule } from './site_modules/letter_management_module.js';
import { ActiveJobsCalendarModule } from './site_modules/active_jobs_calendar.js';
import { PhotosModule, DocumentsModule, UploadsModule, StatusModule, NocTrackerModule } from './site_modules/site_asset_modules.js';
import { HandoverArchiveModule } from './site_modules/handover_module.js';
import { CbsWbsModule } from './site_modules/cbs_wbs_integration.js';
import { VariationModule } from './site_modules/variation_management.js';
import { ProductivityModule } from './site_modules/productivity_module.js';
import { SchFromBoq } from './site_modules/sch_from_boq.js';
import { BoqAnalysisModule } from './site_modules/boq_analysis_module.js';
import { BOQAutomatchLatent } from './boq_automatch_latent.js';
import { FormsModule } from './site_modules/forms_module.js';
import ModuleLoader from './site_modules/module_loader.js';
window.AppState = AppState;
// window.ScheduleModule and window.BoqModule moved to end of file to avoid initialization errors
// --- NEW: ROLE-BASED TAB ACCESS ---
let ROLE_TABS = {
    'admin': ['global-overview', 'client-info', 'contractor-info', 'status', 'schedule', 'boq', 'productivity', 'boq-schedule', 'rfi', 'materials', 'material-testing', 'mom', 'mos', 'bulletins', 'noc-tracker', 'subcontractors', 'vendor-management', 'long-lead-items', 'tools', 'photos', 'documents', 'project-docs', 'tender-docs', 'project-uploads', 'forms', 'letter-management', 'snags', 'payments', 'inventory', 'budget', 'cbs-wbs', 'boq-analysis', 'global-boq-analysis', 'variation', 'bim-designer', 'calendar'],
    'pm': ['global-overview', 'client-info', 'contractor-info', 'status', 'schedule', 'boq', 'productivity', 'boq-schedule', 'rfi', 'materials', 'material-testing', 'mom', 'mos', 'bulletins', 'noc-tracker', 'subcontractors', 'vendor-management', 'long-lead-items', 'tools', 'photos', 'documents', 'project-docs', 'tender-docs', 'project-uploads', 'forms', 'letter-management', 'snags', 'payments', 'inventory', 'budget', 'cbs-wbs', 'boq-analysis', 'global-boq-analysis', 'variation', 'bim-designer', 'calendar'],
    'engineer': ['global-overview', 'status', 'schedule', 'boq', 'productivity', 'boq-schedule', 'rfi', 'materials', 'material-testing', 'mom', 'mos', 'bulletins', 'noc-tracker', 'photos', 'documents', 'project-docs', 'tender-docs', 'project-uploads', 'forms', 'letter-management', 'cbs-wbs', 'boq-analysis', 'variation', 'calendar'],
    'site': ['global-overview', 'client-info', 'contractor-info', 'status', 'project-docs', 'tender-docs', 'schedule', 'boq', 'productivity', 'boq-schedule', 'calendar', 'rfi', 'materials', 'material-testing', 'mom', 'mos', 'noc-tracker', 'subcontractors', 'vendor-management', 'vendor-lists', 'site-docs', 'long-lead-items', 'project-uploads', 'bulletins', 'forms', 'snags', 'payments', 'inventory', 'budget', 'cbs-wbs', 'boq-analysis', 'variation', 'bim-designer', 'letter-management'],
    'arch': ['global-overview', 'status', 'schedule', 'boq', 'productivity', 'boq-schedule', 'rfi', 'materials', 'material-testing', 'mom', 'mos', 'bulletins', 'project-docs', 'tender-docs', 'forms', 'letter-management', 'calendar'],
    'str': ['global-overview', 'status', 'schedule', 'boq', 'productivity', 'boq-schedule', 'rfi', 'materials', 'material-testing', 'mom', 'mos', 'bulletins', 'project-docs', 'tender-docs', 'forms', 'letter-management', 'calendar'],
    'mep': ['global-overview', 'status', 'schedule', 'boq', 'productivity', 'boq-schedule', 'rfi', 'materials', 'material-testing', 'mom', 'mos', 'bulletins', 'project-docs', 'tender-docs', 'forms', 'letter-management', 'calendar'],
    'contractor': ['global-overview', 'client-info', 'contractor-info', 'status', 'project-docs', 'tender-docs', 'schedule', 'boq', 'productivity', 'boq-schedule', 'calendar', 'rfi', 'materials', 'material-testing', 'mom', 'mos', 'noc-tracker', 'subcontractors', 'vendor-management', 'vendor-lists', 'site-docs', 'long-lead-items', 'project-uploads', 'bulletins', 'forms', 'snags', 'payments', 'inventory', 'budget', 'bim-designer', 'letter-management'],
    'client': ['global-overview', 'client-info', 'status', 'schedule', 'boq', 'productivity', 'photos', 'snags', 'budget', 'inventory', 'project-uploads', 'vendor-lists', 'materials', 'material-testing', 'site-docs', 'mom', 'mos', 'project-docs', 'tender-docs', 'long-lead-items', 'bulletins', 'payments', 'calendar', 'letter-management'],
    'viewer': ['global-overview', 'contractor-info', 'status', 'schedule', 'productivity', 'photos', 'mos', 'project-docs', 'tender-docs', 'letter-management'],
    'guest': ['global-overview', 'contractor-info', 'status', 'schedule', 'productivity', 'photos', 'mos', 'project-docs', 'tender-docs', 'letter-management']
};
// Also define the default site role tabs here for the main app's tools tab to use as a fallback
export const DEFAULT_SITE_ROLE_TABS = JSON.parse(JSON.stringify(ROLE_TABS));
if (window.App) {
    window.App.DEFAULT_SITE_ROLE_TABS = DEFAULT_SITE_ROLE_TABS;
}
// --- DOM ELEMENTS CACHE ---
window.DOMElements = {};
console.log('DOMElements');
console.log(DOMElements);
// Globally Accessible Helper Functions
const projectDocCategories = [
    { key: 'affection_plan', title: 'Affection Plan' }, { key: 'title_deed', title: 'Title Deed' },
    { key: 'demarcation', title: 'Demarcation Certificate' }, { key: 'soil_investigation', title: 'Soil Investigation Report' },
    { key: 'client_id', title: 'Client ID' }, { key: 'client_passport', title: 'Client Passport' },
    { key: 'noc_copies', title: 'NOC Copies' }, { key: 'letters', title: 'Letters' },
    { key: 'other_uploads', title: 'Other Project Documents' }
];

const tenderDocCategories = [
    { key: 'tender_drawing', title: 'Tender Drawings' }, { key: 'tender_boq', title: 'Tender BOQ' },
    { key: 'tender_specs', title: 'Tender Specifications' }, { key: 'tender_other', title: 'Other Tender Documents' }
];

window.verifyAccess = async (jobNo, role, password) => {
    try {
        const project = await window.DB.getProject(jobNo);
        if (project?.accessCredentials?.[role]?.pass === password) {
            return true;
        }
        return await window.DB.verifyPassword(role, password);
    } catch (e) {
        console.error("Error during access verification:", e);
        return false;
    }
};
window.getProjectSchedule = getProjectSchedule;
window.handleMosUpload = handleMosUpload;
window.handleProjectUpload = handleProjectUpload;
window.handleMomTabUpload = handleMomTabUpload;
window.handleFileDelete = handleFileDelete;
window.handleFilePreviewClick = handleFilePreviewClick;

window.formatDoc = (cmd, val = null) => {
    document.execCommand(cmd, false, val);
    const editor = document.getElementById('letter-body-editable');
    if (editor) editor.focus();
};

// --- APP CONTEXT FOR MODULES ---
const AppContext = {
    getState: () => AppState,
    onUpdate: async (moduleName) => {
        const jobNo = AppState.currentJobNo;
        if (!jobNo) return;
        // A helper to prevent re-rendering loops if not careful
        const renderAsync = async (renderFunc, ...args) => {
            await new Promise(resolve => setTimeout(resolve, 0)); // Allow UI to update
            await renderFunc(...args);
        };
        switch (moduleName) {
            case 'material-testing':
                try {
                    const container = document.getElementById('material-testing-container');
                    if (!container) break;
                    container.innerHTML = `<div style="display:flex;justify-content:center;align-items:center;padding:60px;color:#64748b;">
                        <div style="text-align:center;">
                            <div style="font-size:2em;margin-bottom:12px;animation:spin 1s linear infinite;">⏳</div>
                            <p>Loading Material Testing database…</p>
                        </div></div>`;
                    // Direct ES6 dynamic import — bypasses module_loader (which needs window globals)
                    const { ConTestingUniFormatModule } = await import('./testing/con_testing_uniformat_module.js');
                    // Expose to window for search/filter onclick handlers in the module
                    window.ConTestingUniFormatModule = ConTestingUniFormatModule;
                    ConTestingUniFormatModule.init('material-testing-container', { jobNo });
                    // Wire Refresh button (idempotent — replaces previous listener each render)
                    const refreshBtn = document.getElementById('ctu-refresh-btn');
                    if (refreshBtn) {
                        refreshBtn.onclick = () => {
                            const c = document.getElementById('material-testing-container');
                            if (c) c.innerHTML = '';
                            ConTestingUniFormatModule.init('material-testing-container', { jobNo });
                        };
                    }
                } catch (err) {
                    console.error('Failed to load Material Testing Module', err);
                    const c = document.getElementById('material-testing-container');
                    if (c) c.innerHTML = `<p style="color:red;padding:20px;">❌ Failed to load Material Testing module: ${err.message}</p>`;
                }
                break;
            case 'rfi': await RfiModule.render(jobNo); break;
            case 'materials': await MaterialsModule.render(jobNo); break;
            case 'mom':
                if (DOMElements.momList) await MomModule.renderList(jobNo, DOMElements.momList);
                if (DOMElements.momAttachmentGallery) await renderFileGallery(DOMElements.momAttachmentGallery, 'site', 'mom_attachment', true);
                break;
            case 'bulletins': if (DOMElements.bulletinFeed) await BulletinModule.render(jobNo, DOMElements.bulletinFeed); break;
            case 'boq':
                await BoqModule.render(jobNo, getBoqElements());
                await renderProjectList();
                break;
            case 'letter-management':
                await LetterManagementModule.render(jobNo);
                break;
            case 'subcontractors': if (DOMElements.subcontractorList) await SubcontractorModule.render(jobNo, DOMElements.subcontractorList, AppContext); break;
            case 'long-lead-items':
                const project = await window.DB.getProject(jobNo);
                const siteData = await window.DB.getSiteData(jobNo);
                const schedule = await getProjectSchedule(project, siteData);
                await LongLeadModule.render(schedule, siteData.boq, AppContext);
                break;
            case 'vendor-management':
                await VendorManagementModule.render(jobNo); break;
            case 'snags': if (DOMElements.snagListContainer) await SnagListModule.render(jobNo, DOMElements.snagListContainer); break;
            case 'payments': PaymentListModule.render(jobNo, DOMElements.paymentListContainer); break;
            case 'forms': FormsModule.render(jobNo); break;
            case 'inventory':
                await InventoryModule.render(jobNo, DOMElements.inventoryListContainer);
                await updateDashboardStats(jobNo);
                break;
            case 'client-info': await ClientInfoModule.render(jobNo, document.getElementById('client-info-container')); break;
            case 'contractor-info': await ContractorInfoModule.render(jobNo, document.getElementById('contractor-info-container')); break;
            case 'project-uploads':
                if (DOMElements.projectUploadsGallery) await renderFileGallery(DOMElements.projectUploadsGallery, 'site', 'cumulative', true);
                break;
            case 'status':
                await StatusModule.render(jobNo, document.getElementById('status-tab'));
                if (DOMElements.statusPhotoGallery) await renderFileGallery(DOMElements.statusPhotoGallery, 'site', 'photo', true);
                break;
            case 'noc-tracker':
                await NocTrackerModule.render(jobNo, document.getElementById('noc-tracker-tab'));
                break;
            case 'budget':
                if (DOMElements.budgetSummaryContainer) await BudgetModule.render(jobNo, DOMElements.budgetSummaryContainer);
                break;
            case 'bim-designer':
                if (DOMElements.bimCodeArea) await BimDesignerModule.render(jobNo, DOMElements.bimCodeArea, AppContext);
                break;
            case 'forms':
                // Forms tab is mostly static, but let's re-trigger visibility if needed
                break;
            case 'cbs-wbs':
                if (DOMElements.cbsWbsGridContainer) await CbsWbsModule.render(jobNo, DOMElements.cbsWbsGridContainer);
                break;
            case 'variation':
                if (DOMElements.variationListContainer) await VariationModule.render(jobNo, DOMElements.variationListContainer);
                break;
            case 'productivity':
                let modal = document.getElementById('productivity-mapping-modal');
                if (!modal) {
                    modal = document.createElement('div');
                    modal.id = 'productivity-mapping-modal';
                    modal.className = 'modal-overlay';
                    modal.style.zIndex = '10001';
                    modal.innerHTML = `
                        <div class="modal-content" style="width: 95%; max-width: 1400px; height: 90vh; display: flex; flex-direction: column; background: #fff; border-radius: 12px; box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);">
                            <div class="modal-header" style="padding: 15px 25px; border-bottom: 1px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; background: #f8fafc; border-top-left-radius: 12px; border-top-right-radius: 12px;">
                                <h2 style="margin: 0; font-size: 1.25rem; color: #1e293b; font-weight: 700;"><i class="fas fa-link" style="margin-right: 10px; color: #3b82f6;"></i>Productivity Mapping Panel</h2>
                                <span class="modal-close-btn" onclick="document.getElementById('productivity-mapping-modal').style.display='none'" style="cursor: pointer; font-size: 1.5rem; color: #94a3b8;">&times;</span>
                            </div>
                            <div id="productivity-modal-container" class="modal-body" style="flex: 1; overflow-y: auto; padding: 20px;">
                                <!-- ProductivityModule will render here -->
                            </div>
                            <div class="modal-footer" style="padding: 15px 25px; border-top: 1px solid #e2e8f0; display: flex; justify-content: flex-end; background: #f8fafc; border-bottom-left-radius: 12px; border-bottom-right-radius: 12px;">
                                <button class="secondary-button" onclick="document.getElementById('productivity-mapping-modal').style.display='none'" style="padding: 8px 20px; font-weight: 600;">Close</button>
                            </div>
                        </div>
                    `;
                    document.body.appendChild(modal);
                }
                modal.style.display = 'flex';
                await ProductivityModule.render(jobNo, 'productivity-modal-container');
                break;
            case 'boq-schedule':
                renderBoqScheduleDocs();
                break;
            case 'boq-analysis':
                await BoqAnalysisModule.render(jobNo, document.getElementById('boq-analysis-container'));
                break;
            case 'global-boq-analysis':
                const { GlobalBoqAnalysisModule } = await import('./site_modules/global_boq_analysis.js');
                await GlobalBoqAnalysisModule.render(document.getElementById('global-neural-space-viz'));
                break;
        }
        await updateTabBadges(jobNo);
    },
    getSchedule: async (project, siteData) => ScheduleModule.render(project.jobNo),
};
window.AppContext = AppContext;


const BadgeManager = {
    lastViewed: JSON.parse(localStorage.getItem('site_dashboard_last_viewed') || '{}'),

    updateLastViewed(tabId, jobNo) {
        if (!jobNo || !tabId) return;
        const key = `${jobNo}_${tabId}`;
        this.lastViewed[key] = new Date().toISOString();
        localStorage.setItem('site_dashboard_last_viewed', JSON.stringify(this.lastViewed));
        this.refreshBadges(jobNo);
    },

    async refreshBadges(jobNo) {
        if (!jobNo) return;
        const tabs = ['bulletins', 'rfi', 'materials', 'mom', 'site-photos', 'letters', 'snags', 'inventory', 'payments']; 
        
        for (const tabId of tabs) {
            const key = `${jobNo}_${tabId}`;
            const lastViewedTime = this.lastViewed[key] || '1970-01-01T00:00:00Z';
            const hasNew = await this.checkForNewItems(tabId, jobNo, lastViewedTime);
            
            const tabBtn = document.querySelector(`.tab-button[data-tab="${tabId}"]`);
            if (tabBtn) {
                let badge = tabBtn.querySelector('.tab-badge');
                if (hasNew) {
                    if (!badge) {
                        badge = document.createElement('span');
                        badge.className = 'tab-badge';
                        badge.style = "background:red; color:white; font-size:9px; padding:1px 4px; border-radius:10px; margin-left:5px; vertical-align:top;";
                        badge.textContent = 'NEW';
                        tabBtn.appendChild(badge);
                    }
                } else if (badge) {
                    badge.remove();
                }
            }
        }
    },

    async checkForNewItems(tabId, jobNo, lastViewedTime) {
        const lastViewed = new Date(lastViewedTime);
        const siteData = await window.DB.getSiteData(jobNo);
        if (!siteData) return false;

        switch (tabId) {
            case 'bulletins':
                const bulletins = await window.DB.getBulletinItems();
                return bulletins.some(b => b.jobNo === jobNo && !b.isRead && new Date(b.timestamp) > lastViewed);
            case 'rfi':
                return (siteData.rfiLog || []).some(r => new Date(r.timestamp) > lastViewed);
            case 'materials':
                return (siteData.materialLog || []).some(m => new Date(m.timestamp) > lastViewed);
            case 'mom':
                return (siteData.mom || []).some(m => new Date(m.date) > lastViewed);
            case 'site-photos':
                const files = await window.DB.getFiles(jobNo, 'site');
                return files.some(f => f.type === 'photo' && new Date(f.timestamp) > lastViewed);
            case 'letters':
                return (siteData.letters || []).some(l => new Date(l.timestamp) > lastViewed);
            case 'snags':
                return (siteData.snagList || []).some(s => new Date(s.timestamp) > lastViewed); // Check naming convention
            case 'inventory':
                return (siteData.inventoryLog || []).some(i => new Date(i.timestamp) > lastViewed);
            case 'payments':
                return (siteData.paymentLog || []).some(p => new Date(p.timestamp) > lastViewed);
            default: return false;
        }
    }
};

async function updateTabBadges(jobNo) {
    await BadgeManager.refreshBadges(jobNo);
}

// ADD THIS NEW FUNCTION
function setupImageConverterTool() {
    const imageInput = document.getElementById('tool-image-input');
    if (!imageInput) return;

    imageInput.addEventListener('change', function (event) {
        const file = event.target.files[0];
        const resultContainer = document.getElementById('tool-image-result-container');
        const outputTextarea = document.getElementById('tool-base64-output');
        const previewImage = document.getElementById('tool-base64-preview');

        if (!file || !file.type.match('image.*')) {
            alert('Please select a valid image file.');
            resultContainer.style.display = 'none';
            return;
        }

        const reader = new FileReader();

        reader.onload = function (e) {
            const base64String = e.target.result;
            outputTextarea.value = base64String;
            previewImage.src = base64String;
            resultContainer.style.display = 'block';
        };

        reader.onerror = function (error) {
            console.error('Error reading file for converter tool:', error);
            alert('An error occurred while reading the image file.');
            resultContainer.style.display = 'none';
        };

        reader.readAsDataURL(file);
    });
}


function setupPdfReportListeners() {
    document.addEventListener('click', async (e) => {
        const btn = e.target.closest('.generate-pdf-btn');
        if (!btn) return;

        const tabKey = btn.dataset.tab;
        const jobNo = AppState.currentJobNo;
        if (!jobNo || !tabKey) return;

        const project = await window.DB.getProject(jobNo);
        const projectName = project ? (project.name || project.projectDescription || 'Project') : 'Project';
        
        // Mapping of tab keys to their main container IDs for PDF capture
        const tabToIdMap = {
            'status': 'status-tab',
            'rfi': 'rfi-tab',
            'materials': 'materials-tab',
            'boq': 'boq-tab',
            'subcontractors': 'subcontractors-tab',
            'vendor-management': 'vendor-management-container',
            'mom': 'mom-tab',
            'long-lead-items': 'long-lead-items-tab',
            'snags': 'snags-tab',
            'payments': 'payments-tab',
            'inventory': 'inventory-tab',
            'budget': 'budget-tab',
            'client-info': 'client-info-container',
            'contractor-info': 'contractor-info-container',
            'cbs-wbs': 'cbs-wbs-grid-container',
            'variation': 'variation-tab'
        };

        const targetId = tabToIdMap[tabKey] || `${tabKey}-tab`;
        
        if (window.PDFGenerator) {
            await window.PDFGenerator.generate({
                previewId: targetId,
                projectJobNo: jobNo,
                fileName: `${projectName.replace(/\s+/g, '_')}_${tabKey}_Report_${new Date().toISOString().split('T')[0]}`,
                watermarkData: `${projectName} - ${tabKey.toUpperCase()} REPORT`
            });
        } else {
            alert('PDF Generator not loaded.');
        }
    });
}


document.addEventListener('DOMContentLoaded', async () => {
    setupPdfReportListeners();
    setupImageConverterTool();
    cacheDomElements();
    try {
        if (window.DB) {
            await window.DB.init();
            const savedOD = localStorage.getItem('erp_onedrive_settings');
if (savedOD) {
    const cfg = JSON.parse(savedOD);
    const idInp = document.getElementById('od-client-id');
    const tenantInp = document.getElementById('od-tenant-id');
    const rootInp = document.getElementById('od-root-folder-id');
    if (idInp) idInp.value = cfg.msClientId || '';
    if (tenantInp) tenantInp.value = cfg.msTenantId || '';
    if (rootInp) rootInp.value = cfg.msRootId || '';
}
            // MODIFICATION: Load tab visibility settings from DB
            const tabSettings = await window.DB.getSetting('site_tab_visibility');
            if (tabSettings && tabSettings.config) {
                console.log("Loaded custom site tab visibility settings from DB.");
                // NEW: Migration logic to ensure new tabs like 'mos' are added to existing custom configs
                const DEFAULT_ROLES = Object.keys(ROLE_TABS);
                DEFAULT_ROLES.forEach(role => {
                    const customRoleTabs = tabSettings.config[role];
                    const defaultRoleTabs = ROLE_TABS[role];
                    if (customRoleTabs && defaultRoleTabs) {
                        // Migration for new default tabs: if they are in default but missing from custom, add them
                        ['mos', 'productivity', 'boq-schedule', 'project-uploads', 'global-overview', 'project-docs', 'tender-docs', 'global-boq-analysis'].forEach(newTab => {
                            if (defaultRoleTabs.includes(newTab) && !customRoleTabs.includes(newTab)) {
                                customRoleTabs.push(newTab);
                            }
                        });
                    }
                });
                ROLE_TABS = tabSettings.config;
            } else {
                console.log("Using default site tab visibility settings.");
            }
            await populateHolidayCountries();
        } else {
            console.error("Database (DB) object not found.");
        }
        initializeModules();
        setupCoreEventListeners();
        setupImageConverterTool(); // <-- ADDED THIS CALL
        if (DOMElements.loginModal) DOMElements.loginModal.style.display = 'flex';
        if (DOMElements.mainSiteContainer) DOMElements.mainSiteContainer.style.display = 'none';
    } catch (error) {
        console.error("Initialization Error:", error);
    }
});

export function cacheDomElements() {
    const ids = [
        'main-site-container', 'site-project-list', 'login-modal', 'logout-btn', 'perform-login-btn', 'login-role', 'login-username', 'login-password', 'login-error', 'welcome-user-msg', 'project-list-body', 'details-project-name', 'details-project-info', 'back-to-global-btn', 'control-tabs-container', 'site-status-select', 'floor-selector-container', 'rfi-log-list', 'mom-list', 'material-approval-list', 'bulletin-feed', 'subcontractor-list', 'vendor-search-results', 'calendar-grid-body', 'month-year-display',
        'open-task-editor-btn', 'floating-task-editor', 'close-task-editor-btn', 'floating-task-body', 'save-task-edits-btn', 'task-editor-status',
        'holiday-country-select', 'load-holidays-btn', 'resource-calculator-body', 'resource-day-rate',
        'photo-gallery',
        'site-doc-gallery', 'project-docs-gallery',
        'tender-docs-gallery', 'vendor-lists-gallery', 'photo-upload-input', 'doc-upload-input',
        'doc-name-input',
        // FIX [10]: Cache Form Modal Elements
        'form-modal', 'form-modal-close-btn', 'form-modal-title', 'form-modal-body', 'save-form-btn',
        'new-task-modal', 'new-task-close-btn', 'save-new-task-btn', 'add-custom-task-btn', 'new-task-name',
        'new-task-start', 'new-task-duration',
        'new-task-floor', 'new-task-dependency', 'bim-item-name',
        'bim-item-status', 'bim-item-progress', 'bim-loading',
        'photo-gallery', 'project-docs-gallery', 'site-doc-gallery', 'photo-upload-input',
        // FIX [3]: Cache Expiry Date Input
        'doc-expiry-date',
        'doc-name-input',
        'calendar-grid-body', 'month-year-display', 'holiday-country-select', 'load-holidays-btn',
        'mom-list',
        'bulletin-doc-link-select', 'post-bulletin-btn', 'bulletin-subject', 'bulletin-details', 'bulletin-assigned-to',
        'bulletin-feed',
        'subcontractor-list', 'add-subcontractor-btn', 'resource-day-rate', 'resource-calculator-body', 'vendor-search-input', 'vendor-search-results', 'generate-project-report-btn', 'file-preview-modal', 'file-preview-close-btn', 'file-preview-title', 'file-preview-image', 'file-preview-embed', 'file-preview-info', 'file-download-btn',
        // New Search Inputs
        'rfi-search-input', 'materials-search-input', 'boq-search-input', 'photo-search-input', 'subcontractor-search-input', 'noc-search-input', 'mom-search-input',
        // New Report Modal
        'report-modal', 'report-modal-close-btn', 'report-modal-title', 'report-modal-body', 'print-report-btn',
        'proj-upload-doc-name-input', 'proj-upload-doc-date', 'proj-upload-expiry-date', 'proj-upload-file-input', 'proj-upload-btn', 'project-uploads-gallery', 'proj-upload-search-input',
        'print-form-btn',
        'long-lead-container', 'status-photo-search', 'status-photo-gallery',
        'mom-search-input', 'mom-tab-list', 'mom-doc-search-tab', 'mom-upload-doc-name', 'mom-upload-doc-date', 'mom-upload-expiry-date', 'mom-tab-file-input', 'mom-tab-upload-btn', 'mom-attachment-gallery-tab',
        'mom-doc-search', 'mom-attachment-gallery',
        'mos-search-input', 'mos-source-filter', 'mos-upload-name', 'mos-upload-date', 'mos-upload-expiry', 'mos-file-input', 'mos-upload-btn', 'mos-gallery',
        // New Client & Designer Tabs
        'snag-list-container', 'payment-list-container', 'inventory-list-container', 'budget-summary-container', 'bim-code-area',
        'long-lead-table-body', 'll-add-btn', 'll-new-name', 'll-new-days', 'll-new-required',
        'cbs-wbs-grid-container', 'save-cbs-wbs-btn', 'print-cbs-wbs-btn',
        'variation-list-container', 'new-variation-btn',
        'save-bim-code-btn', 'load-default-bim-btn', // Added new button ID
        'welcome-message-card', 'welcome-greeting', 'welcome-quote-text', 'welcome-quote-author', 'welcome-fact-text',
        // Letter Management
        'letter-sub-tabs', 'draft-count', 'sent-count', 'letter-recipient-name', 'letter-recipient-designation', 'letter-recipient-company', 'letter-recipient-address', 'letter-subject-input', 'letter-content-body', 'save-letter-draft-btn', 'preview-letter-btn', 'download-letter-pdf-btn', 'mark-as-sent-btn', 'share-wa-btn', 'share-email-btn', 'share-outlook-btn', 'info-word-count', 'info-letter-status', 'drafts-list-body', 'sent-list-body', 'templates-catalog', 'letter-preview-modal', 'close-letter-preview-btn', 'letter-management-preview-area', 'download-preview-pdf-btn',
        // --- NEW: Cache all simulation controls ---
        'play-simulation-btn', 'simulation-slider', 'simulation-date-display', 'goto-current-date-btn',
        'play-simulation-btn1', 'simulation-slider1', 'simulation-date-display1', 'goto-current-date-btn1',
        'floor-selector-container1',
        'set-baseline-btn', 'show-baseline-toggle',        'reschedule-mode-select',
        'annotation-canvas', 'annotation-tools', 'file-comments-list', 'file-comment-input', 'add-comment-btn', 'save-all-annotations-btn', 'ann-color'
    ];
    //ids.forEach(id => {const camelCaseKey = id.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());DOMElements[camelCaseKey] = document.getElementById(id);
    ids.forEach(id => {
        if (document.getElementById(id)) {
            const camelCaseKey = id.replace(/-(\w)/g, (_, letter) => letter.toUpperCase());
            DOMElements[camelCaseKey] = document.getElementById(id);
        }
    });
    DOMElements.projectDetailsView = document.getElementById('project-details-view');
    DOMElements.momModalElements = getMomModalElements();
    DOMElements.momPreviewElements = getMomPreviewElements();
    DOMElements.rfiModalElements = getRfiModalElements();

    // Floating Task Editor Listeners
    if (DOMElements.openTaskEditorBtn) {
        DOMElements.openTaskEditorBtn.onclick = () => {
             if (window.ScheduleModule && window.ScheduleModule.openTaskEditor) {
                 window.ScheduleModule.openTaskEditor(AppState.currentJobNo);
             }
        };
    }
    if (DOMElements.closeTaskEditorBtn) {
        DOMElements.closeTaskEditorBtn.onclick = () => {
            if (DOMElements.floatingTaskEditor) DOMElements.floatingTaskEditor.style.display = 'none';
        };
    }
    if (DOMElements.saveTaskEditsBtn) {
        DOMElements.saveTaskEditsBtn.onclick = () => {
            if (window.ScheduleModule && window.ScheduleModule.saveTaskEdits) {
                window.ScheduleModule.saveTaskEdits(AppState.currentJobNo);
            }
        };
    }

    // Make floating panel draggable
    setupFloatingPanelDraggable();

    DOMElements.subcontractorModalElements = getSubcontractorModalElements();
    DOMElements.snagModalElements = getSnagModalElements();
    DOMElements.paymentModalElements = getPaymentModalElements();
    DOMElements.inventoryModalElements = getInventoryModalElements();
}

function setupFloatingPanelDraggable() {
    const header = document.getElementById('floating-panel-header');
    const panel = document.getElementById('floating-task-editor');
    if (!header || !panel) return;

    let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
    header.onmousedown = (e) => {
        e = e || window.event;
        e.preventDefault();
        pos3 = e.clientX;
        pos4 = e.clientY;
        document.onmouseup = () => {
            document.onmouseup = null;
            document.onmousemove = null;
        };
        document.onmousemove = (e) => {
            e = e || window.event;
            e.preventDefault();
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;
            panel.style.top = (panel.offsetTop - pos2) + "px";
            panel.style.left = (panel.offsetLeft - pos1) + "px";
            panel.style.right = 'auto';
        };
    };
}


function getBoqElements() {
    return {
        tableBody: document.getElementById('boq-table-body'),
        totalValueDisplay: document.getElementById('boq-total-value'),
        workDoneDisplay: document.getElementById('boq-work-done-value'),
        progressDisplay: document.getElementById('boq-progress-percentage'), progressBar: document.getElementById('boq-progress-bar'),
        addBtn: document.getElementById('add-boq-item-btn'),
        certBtn: document.getElementById('generate-payment-cert-btn'),
        // FIX [6]: Add import button
        importBtn: document.getElementById('boq-import-btn'),
        importInput: document.getElementById('boq-import-input'),
        exportBtn: document.getElementById('boq-export-btn'),
        aiAutomatchBtn: document.getElementById('ai-automatch-btn'),
        tokenizeUniFormatBtn: document.getElementById('tokenize-uniformat-btn'),
        loadSampleBtn: document.getElementById('boq-load-sample-btn')
    };
}
function getRfiModalElements() {
    return {
        modal: document.getElementById('rfi-modal'), closeBtn: document.getElementById('rfi-modal-close-btn'), title: document.getElementById('rfi-modal-title'),
        editId: document.getElementById('rfi-edit-id'), refNo: document.getElementById('rfi-ref-no'), subject: document.getElementById('rfi-subject'),
        description: document.getElementById('rfi-description'), fileAttach: document.getElementById('rfi-file-attach'), newAttachmentsList: document.getElementById('rfi-new-attachments-list'),
        docLinkSelect: document.getElementById('rfi-doc-link-select'), approversGroup: document.getElementById('rfi-approvers-group'), responseComments: document.getElementById('rfi-response-comments'), saveBtn: document.getElementById('save-rfi-btn'),
    };
}
// FIX [5]: Correctly cache all elements from the newly added MoM modal HTML
function getMomModalElements() {
    return {
        modal: document.getElementById('mom-modal'),
        title: document.getElementById('mom-modal-title'),
        closeBtn: document.getElementById('mom-modal-close-btn'),
        editIndex: document.getElementById('mom-edit-index'),
        deleteBtn: document.getElementById('delete-mom-btn'),
        saveMomDataBtn: document.getElementById('save-mom-data-btn'),
        ref: document.getElementById('mom-ref'),
        date: document.getElementById('mom-date'),
        location: document.getElementById('mom-location'),
        progress: document.getElementById('mom-progress'),
        summary: document.getElementById('mom-status-summary'),
        lookAhead: document.getElementById('mom-lookahead'),
        materials: document.getElementById('mom-materials'),
        attendeesBody: document.getElementById('mom-attendees-tbody'),
        addAttendeeBtn: document.getElementById('add-attendee-btn'),
        actionsBody: document.getElementById('mom-actions-tbody'),
        addActionBtn: document.getElementById('add-action-btn'),
        nextDate: document.getElementById('mom-next-meeting'),
        nextNotes: document.getElementById('mom-next-meeting-notes'),
        attachmentList: document.getElementById('mom-attachment-list'),
        fileUpload: document.getElementById('mom-file-upload')
    };
}
function getMomPreviewElements() {
    return {
        modal: document.getElementById('mom-preview-modal'), title: document.getElementById('mom-preview-modal-title'), body: document.getElementById('mom-preview-modal-body'),
        footer: document.getElementById('mom-preview-modal-footer'), closeBtn: document.getElementById('mom-preview-modal-close-btn')
    };
}
function getSubcontractorModalElements() {
    return {
        modal: document.getElementById('subcontractor-modal'),
        title: document.getElementById('subcontractor-modal-title'),
        closeBtn: document.getElementById('subcontractor-modal-close-btn'),
        saveBtn: document.getElementById('save-subcontractor-btn'),
        deleteBtn: document.getElementById('delete-subcontractor-btn'),
        editId: document.getElementById('subcontractor-edit-id'),
        company: document.getElementById('sub-company'),
        trade: document.getElementById('sub-trade'),
        contact: document.getElementById('sub-contact-person'),
        phone: document.getElementById('sub-mobile'),
        email: document.getElementById('sub-email1'),
        address: document.getElementById('sub-address'),
        fileInput: document.getElementById('sub-quotation-file'),
        existingFile: document.getElementById('sub-existing-file'),
        ocrInput: document.getElementById('sub-ocr-input')
    };
}
function getSnagModalElements() {
    return {
        modal: document.getElementById('snag-modal'), title: document.getElementById('snag-modal-title'), closeBtn: document.getElementById('snag-modal-close-btn'), saveBtn: document.getElementById('save-snag-btn'),
        editId: document.getElementById('snag-edit-id'), item: document.getElementById('snag-item'), dateSpotted: document.getElementById('snag-date-spotted'), description: document.getElementById('snag-description'), photoIssue: document.getElementById('snag-photo-issue'), criticality: document.getElementById('snag-criticality'), byWhom: document.getElementById('snag-by-whom'), method: document.getElementById('snag-method'), dateResolved: document.getElementById('snag-date-resolved'), byEng: document.getElementById('snag-by-eng'), photoResolved: document.getElementById('snag-photo-resolved')
    };
}
function getPaymentModalElements() {
    return {
        modal: document.getElementById('payment-modal'), title: document.getElementById('payment-modal-title'), closeBtn: document.getElementById('payment-modal-close-btn'), saveBtn: document.getElementById('save-payment-btn'),
        editId: document.getElementById('payment-edit-id'), description: document.getElementById('payment-description'), toWhom: document.getElementById('payment-to-whom'), amount: document.getElementById('payment-amount'), mode: document.getElementById('payment-mode'), refNo: document.getElementById('payment-ref-no'), date: document.getElementById('payment-date'), receiptFile: document.getElementById('payment-receipt-file'), chaseBy: document.getElementById('payment-chase-by'), chaseDate: document.getElementById('payment-chase-date')
    };
}
function getInventoryModalElements() {
    return {
        modal: document.getElementById('inventory-modal'), title: document.getElementById('inventory-modal-title'), closeBtn: document.getElementById('inventory-modal-close-btn'), saveBtn: document.getElementById('save-inventory-btn'),
        editId: document.getElementById('inventory-edit-id'), item: document.getElementById('inventory-item'), type: document.getElementById('inventory-type'), photo: document.getElementById('inventory-photo'), description: document.getElementById('inventory-description'), supplier: document.getElementById('inventory-supplier'), contactPerson: document.getElementById('inventory-contact-person'), contactPhone: document.getElementById('inventory-contact-phone'), contactEmail: document.getElementById('inventory-contact-email'), dateStart: document.getElementById('inventory-date-start'), dateEnd: document.getElementById('inventory-date-end')
    };
}function getMaterialModalElements() {
    return {
        modal: document.getElementById('material-modal'),
        closeBtn: document.getElementById('mat-modal-close-btn'),
        title: document.getElementById('mat-modal-title'),
        banner: document.getElementById('mat-modal-banner'),
        newBtn: document.getElementById('new-material-submittal-btn'),
        saveBtn: document.getElementById('mat-modal-save-btn'),
        clientName: document.getElementById('msf-client'),
        projectName: document.getElementById('msf-project'),
        refPlot: document.getElementById('mat-form-ref-plot'),
        refNo: document.getElementById('mat-form-ref-no'),
        refDate: document.getElementById('mat-form-ref-date'),
        category: document.getElementById('mat-form-category'),
        type: document.getElementById('mat-form-type'),
        originator: document.getElementById('mat-form-originator'),
        division: document.getElementById('mat-form-division'),
        rfiRef: document.getElementById('mat-form-rfi'),
        item: document.getElementById('mat-form-item'),
        proposed: document.getElementById('mat-form-proposed'),
        vendor: document.getElementById('mat-form-vendor'),
        contact: document.getElementById('mat-form-contact'),
        reason: document.getElementById('mat-form-reason'),
        replacement: document.getElementById('mat-form-replacement'),
        details: document.getElementById('mat-form-details'),
        engineerComments: document.getElementById('mat-form-engineer-comments'),
        reqLab: document.getElementById('mat-form-req-lab'),
        reqTrade: document.getElementById('mat-form-req-trade'),
        reqSiteRef: document.getElementById('mat-form-req-siteref'),
        encVendorLit: document.getElementById('mat-form-enc-vendor-lit'),
        encCompliance: document.getElementById('mat-form-enc-compliance'),
        encTest: document.getElementById('mat-form-enc-test'),
        encSpecs: document.getElementById('mat-form-enc-specs'),
        encSamples: document.getElementById('mat-form-enc-samples'),
        encPrevProjects: document.getElementById('mat-form-enc-prevprojects'),
        encOthers: document.getElementById('mat-form-enc-others'),
        encOthersText: document.getElementById('mat-form-enc-others-text'),
        sendEmail: document.getElementById('mat-form-send-email'),
        fileAttach: document.getElementById('mat-file-attach'),
        fileList: document.getElementById('mat-file-list'),
        approversGroup: document.getElementById('mat-form-approvers-group')
    };
}

function initializeModules() {
    const rfiModalElements = getRfiModalElements();
    rfiModalElements.newRfiBtn = document.getElementById('new-rfi-btn');
    RfiModule.init(rfiModalElements, AppContext);
    
    const matModalElements = getMaterialModalElements();
    MaterialsModule.init({ 
        newBtn: document.getElementById('new-material-submittal-btn'), 
        modalElements: matModalElements 
    }, AppContext);
    
    BulletinModule.init({ 
        postBtn: DOMElements.postBulletinBtn, 
        subjectInput: DOMElements.bulletinSubject, 
        detailsInput: DOMElements.bulletinDetails, 
        assignedToInput: DOMElements.bulletinAssignedTo,
        docLinkSelect: DOMElements.bulletinDocLinkSelect
    }, AppContext);
    
    VendorModule.init({ 
        searchInput: DOMElements.vendorSearchInput, 
        resultsContainer: DOMElements.vendorSearchResults 
    });
    
    ReportingModule.init(AppContext);
    BoqModule.init(getBoqElements(), AppContext);
    SubcontractorModule.init(DOMElements.subcontractorModalElements, AppContext);
    ToolsModule.init({ 
        rateInput: DOMElements.resourceDayRate, 
        tableBody: DOMElements.resourceCalculatorBody 
    });
    
    MomModule.init({ 
        newBtn: [document.getElementById('new-mom-btn-site'), document.getElementById('new-mom-btn-tab')], 
        listContainer: DOMElements.momTabList,
        modalElements: getMomModalElements(), 
        previewElements: getMomPreviewElements() 
    }, AppContext);
    
    SnagListModule.init({ 
        newBtn: document.getElementById('new-snag-btn'), 
        container: DOMElements.snagListContainer, 
        modalElements: DOMElements.snagModalElements 
    }, AppContext);
    
    PaymentListModule.init({ 
        newBtn: document.getElementById('new-payment-btn'), 
        container: DOMElements.paymentListContainer, 
        modalElements: DOMElements.paymentModalElements 
    }, AppContext);
    
    InventoryModule.init({ 
        newBtn: document.getElementById('new-inventory-item-btn'), 
        container: DOMElements.inventoryListContainer, 
        modalElements: DOMElements.inventoryModalElements 
    }, AppContext);
    
    BudgetModule.init(AppContext);
    BimDesignerModule.init(AppContext);
    ScheduleModule.init(AppContext);
    LongLeadModule.init(AppContext);
    VendorManagementModule.init(AppContext);
    StatusModule.init(AppContext);
    
    // Info Modules
    ClientInfoModule.init(AppContext);
    ContractorInfoModule.init(AppContext);
    LetterManagementModule.init(getLetterManagementElements(), AppContext);
    MosModule.init({ 
        uploadBtn: DOMElements.mosUploadBtn, 
        searchInput: DOMElements.mosSearchInput, 
        sourceFilter: DOMElements.mosSourceFilter 
    }, AppContext);
    ActiveJobsCalendarModule.init(AppContext);
    FormsModule.init({
        saveBtn: DOMElements.saveFormBtn,
        body: DOMElements.formModalBody,
        title: DOMElements.formModalTitle,
        modal: DOMElements.formModal
    }, AppContext);
    
    // New Integration Modules
    CbsWbsModule.init({ 
        saveBtn: DOMElements.saveCbsWbsBtn, 
        printBtn: DOMElements.printCbsWbsBtn 
    }, AppContext);
    VariationModule.init({ 
        newBtn: DOMElements.newVariationBtn 
    }, AppContext);

    if (DOMElements.addCustomTaskBtn) DOMElements.addCustomTaskBtn.addEventListener('click', showNewTaskModal);
    if (DOMElements.saveNewTaskBtn) DOMElements.saveNewTaskBtn.addEventListener('click', saveNewTask);
    if (DOMElements.newTaskCloseBtn && DOMElements.newTaskModal) DOMElements.newTaskCloseBtn.addEventListener('click', () => DOMElements.newTaskModal.style.display = 'none');

    // --- Load Project XML Button Logic ---
    const loadDataBtn = document.getElementById('load-data-btn');
    if (loadDataBtn) {
        let xmlFileInput = document.getElementById('xml-project-file-input');
        if (!xmlFileInput) {
            xmlFileInput = document.createElement('input');
            xmlFileInput.type = 'file';
            xmlFileInput.accept = '.xml,.json';
            xmlFileInput.style.display = 'none';
            xmlFileInput.id = 'xml-project-file-input';
            document.body.appendChild(xmlFileInput);
        }

        loadDataBtn.addEventListener('click', () => xmlFileInput.click());

        xmlFileInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = async (evt) => {
                try {
                    let projectData;
                    if (file.name.endsWith('.json')) {
                        projectData = JSON.parse(evt.target.result);
                    } else {
                        const parser = new DOMParser();
                        const xml = parser.parseFromString(evt.target.result, 'text/xml');
                        const json = xmlNodeToJson(xml.documentElement);
                        projectData = json;
                    }
                    if (!projectData || (!projectData.jobNo && !projectData.JobNo)) {
                        return alert('Invalid project file. Could not find a Job Number in the file.');
                    }
                    const jobNo = projectData.jobNo || projectData.JobNo;
                    await window.DB.putProject({ ...projectData, jobNo });
                    alert(`Project "${jobNo}" loaded successfully! Select it from the project list.`);
                    if (typeof renderProjectList === 'function') await renderProjectList();
                } catch (err) {
                    console.error('Error loading project file:', err);
                    alert('Failed to load project file. Please ensure it is a valid exported project JSON or XML.');
                }
            };
            reader.readAsText(file);
            xmlFileInput.value = '';
        });
    }

    // Floor Selector Listeners
    [DOMElements.floorSelectorContainer, DOMElements.floorSelectorContainer1].forEach(container => {
        if (container) {
            container.addEventListener('click', (e) => {
                if (e.target.classList.contains('floor-btn')) {
                    const buttons = container.querySelectorAll('.floor-btn');
                    buttons.forEach(b => b.classList.remove('active'));
                    e.target.classList.add('active');
                    AppState.currentFloorFilter = e.target.dataset.floor;
                    if (AppState.currentJobNo) {
                        ScheduleModule.render(AppState.currentJobNo);
                    }
                }
            });
        }
    });
}
function getLetterManagementElements() {
    return {
        letterSubTabs: document.getElementById('letter-sub-tabs'),
        draftCount: document.getElementById('draft-count'),
        sentCount: document.getElementById('sent-count'),
        recipientName: document.getElementById('letter-recipient-name'),
        recipientDesignation: document.getElementById('letter-recipient-designation'),
        recipientCompany: document.getElementById('letter-recipient-company'),
        recipientAddress: document.getElementById('letter-recipient-address'),
        subjectInput: document.getElementById('letter-subject-input'),
        contentBody: document.getElementById('letter-content-body'),
        saveDraftBtn: document.getElementById('save-letter-draft-btn'),
        previewBtn: document.getElementById('preview-letter-btn'),
        downloadPdfBtn: document.getElementById('download-letter-pdf-btn'),
        markSentBtn: document.getElementById('mark-as-sent-btn'),
        shareWaBtn: document.getElementById('share-wa-btn'),
        shareEmailBtn: document.getElementById('share-email-btn'),
        shareOutlookBtn: document.getElementById('share-outlook-btn'),
        infoWordCount: document.getElementById('info-word-count'),
        infoStatus: document.getElementById('info-letter-status'),
        draftsListBody: document.getElementById('drafts-list-body'),
        sentListBody: document.getElementById('sent-list-body'),
        previewModal: document.getElementById('letter-preview-modal'),
        closePreviewBtn: document.getElementById('close-letter-preview-btn'),
        previewArea: document.getElementById('letter-management-preview-area'),
        downloadPreviewPdfBtn: document.getElementById('download-preview-pdf-btn')
    };
}
// --- PAYMENT LIST AND INVOICE PREVIEW ---

// New helper to generate invoice HTML for previewing
function generateInvoicePreviewHtml(project, invoice) {
    if (!project || !invoice) return '<p>Could not load invoice data.</p>';

    const formatCurrency = (num) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'AED' }).format(num || 0);
    const formatDate = (dateString) => dateString ? new Date(dateString).toLocaleDateString('en-GB') : '';

    const itemsHtml = invoice.items.map(item => `
        <tr>
            <td>${item.description}</td>
            <td style="text-align: right;">${formatCurrency(item.amount)}</td>
        </tr>
    `).join('');

    return `
        <div class="document-preview a4" style="background:white; padding: 20px;">
            <h2 style="text-align: center; color: #333;">TAX INVOICE</h2>
            <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
                <div>
                    <strong>To:</strong><br>
                    ${project.clientName}<br>
                    ${project.clientPOBox || ''}<br>
                    TRN: ${project.clientTrn || 'N/A'}
                </div>
                <div>
                    <strong>Invoice No:</strong> ${invoice.no}<br>
                    <strong>Date:</strong> ${formatDate(invoice.date)}<br>
                </div>
            </div>
            <p><strong>Project:</strong> ${project.projectDescription} - Plot No: ${project.plotNo}</p>
            <table class="output-table" style="width: 100%;">
                <thead>
                    <tr>
                        <th>Description</th>
                        <th style="text-align: right;">Amount (AED)</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHtml}
                </tbody>
                <tfoot>
                    <tr>
                        <td style="text-align: right;"><strong>Subtotal:</strong></td>
                        <td style="text-align: right;">${formatCurrency(invoice.subtotal)}</td>
                    </tr>
                    <tr>
                        <td style="text-align: right;"><strong>VAT (${invoice.vatRate || project.vatRate || 5}%):</strong></td>
                        <td style="text-align: right;">${formatCurrency(invoice.vat)}</td>
                    </tr>
                    <tr>
                        <td style="text-align: right; font-size: 1.2em;"><strong>Total:</strong></td>
                        <td style="text-align: right; font-size: 1.2em;"><strong>${formatCurrency(invoice.total)}</strong></td>
                    </tr>
                </tfoot>
            </table>
            <div style="margin-top: 30px; font-size: 0.9em;">
                <strong>Terms & Conditions:</strong>
                <p>Payment is due within 30 days of the invoice date.</p>
                <strong>Bank Details:</strong>
                <p>Bank Name: [Your Bank Name]<br>Account No: [Your Account No]<br>IBAN: [Your IBAN]</p>
            </div>
        </div>
    `;
}

PaymentListModule.init = (domElements, context) => {
    if (domElements.newBtn) {
        domElements.newBtn.addEventListener('click', () => PaymentListModule.showModal(null, domElements, context));
    }
    if (domElements.modalElements) {
        if (domElements.modalElements.saveBtn) domElements.modalElements.saveBtn.addEventListener('click', () => PaymentListModule.handleSave(domElements.modalElements, context));
        if (domElements.modalElements.closeBtn) domElements.modalElements.closeBtn.addEventListener('click', () => domElements.modalElements.modal.style.display = 'none');
    }

    // Add event listener for invoice previews
    if (domElements.container) {
        domElements.container.addEventListener('click', async (e) => {
            if (e.target.matches('.view-invoice-btn')) {
                const { jobNo, invNo } = e.target.dataset;
                const project = await window.DB.getProject(jobNo);
                const invoice = project?.invoices?.find(inv => inv.no === invNo);
                if (project && invoice) {
                    const invoiceHtml = generateInvoicePreviewHtml(project, invoice);
                    ReportingModule.showReportModal(`Invoice Preview: ${invNo}`, invoiceHtml);
                }
            }
        });
    }
};

PaymentListModule.render = async (jobNo, container) => {
    if (!jobNo || !container) return;

    const project = await window.DB.getProject(jobNo);
    const siteData = await window.DB.getSiteData(jobNo);

    const searchInput = document.getElementById('payment-search-input');
    const showArchivedBtn = document.getElementById('payment-show-archived');
    const query = searchInput ? searchInput.value.toLowerCase() : '';
    const showArchived = showArchivedBtn ? showArchivedBtn.checked : false;

    // Get master invoices (Consultant to Client)
    const consultantInvoices = (project.invoices || []).map(inv => ({
        ...inv,
        isMaster: true,
        toWhom: `Client (${project.clientName})`
    }));

    // Get payments logged on site (e.g., to suppliers, subcontractors)
    const manualPayments = (siteData && siteData.paymentLog) ? siteData.paymentLog : [];

    let allPayments = [...consultantInvoices, ...manualPayments];

    if (!showArchived) {
        allPayments = allPayments.filter(p => !p.archived);
    }

    if (query) {
        allPayments = allPayments.filter(p => 
            (p.description || '').toLowerCase().includes(query) ||
            (p.no || '').toLowerCase().includes(query) ||
            (p.toWhom || '').toLowerCase().includes(query) ||
            (p.status || '').toLowerCase().includes(query) ||
            (p.refNo || '').toLowerCase().includes(query)
        );
    }

    allPayments.sort((a, b) => new Date(b.date) - new Date(a.date));

    if (allPayments.length === 0) {
        container.innerHTML = '<p>No payments or invoices tracked for this project.</p>';
        return;
    }

    let html = `
        <table class="output-table">
            <thead>
                <tr>
                    <th>Date</th>
                    <th>Description / Inv No.</th>
                    <th>To Whom</th>
                    <th>Amount (AED)</th>
                    <th>Status / Ref</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>`;

    for (const payment of allPayments) {
        let actionsHtml = 'N/A';
        let statusHtml = '';
        let amount = parseFloat(payment.amount || payment.total || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

        if (payment.isMaster) { // This is an invoice from consultant
            actionsHtml = `<button class="view-invoice-btn secondary-button" data-job-no="${jobNo}" data-inv-no="${payment.no}">View</button>`;
            statusHtml = `<span class="status-${(payment.status || 'draft').toLowerCase()}">${payment.status}</span>`;
        } else { // This is a manual payment log
            if (payment.receiptFileId) {
                const file = await window.DB.getFileById(payment.receiptFileId);
                if (file) actionsHtml = `<a href="${file.dataUrl}" download="${file.name}" class="primary-button">View Receipt</a>`;
            }
            statusHtml = `${payment.mode || ''} ${payment.refNo || ''}`;
        }

        html += `
            <tr style="${payment.isMaster ? 'background-color: #e9ecef;' : ''}">
                <td>${payment.date || 'N/A'}</td>
                <td>${payment.isMaster ? `<strong>${payment.no}</strong>` : (payment.description || 'N/A')}</td>
                <td>${payment.toWhom || 'N/A'}</td>
                <td style="text-align:right;">${amount}</td>
                <td>${statusHtml}</td>
                <td>${actionsHtml}</td>
            </tr>
        `;
    }

    html += `</tbody></table>`;
    container.innerHTML = html;
};

// Keep handleSave and showModal from the original PaymentListModule as they are for manual entries
PaymentListModule.showModal = (paymentId, domElements, context) => {
    const M = domElements.modalElements;
    Object.keys(M).forEach(key => {
        if (M[key].tagName === 'INPUT' || M[key].tagName === 'TEXTAREA' || M[key].tagName === 'SELECT') M[key].value = '';
    });
    M.modal.style.display = 'flex';
};

PaymentListModule.handleSave = async (modalElements, context) => {
    const M = modalElements;
    const { currentJobNo } = context.getState();
    const { amount, toWhom, date } = M;
    if (!amount.value || !toWhom.value || !date.value) return alert("Date, To Whom, and Amount are required fields.");

    const siteData = await window.DB.getSiteData(currentJobNo);
    if (!siteData.paymentLog) siteData.paymentLog = [];

    const newPayment = {
        id: `PAY-${Date.now()}`, description: M.description.value.trim(), toWhom: toWhom.value,
        amount: amount.value, mode: M.mode.value, refNo: M.refNo.value.trim(), date: date.value,
        chaseBy: M.chaseBy.value.trim(), chaseDate: M.chaseDate.value
    };

    const file = M.receiptFile.files[0];
    if (file) {
        const dataUrl = await new Promise(r => { const reader = new FileReader(); reader.onload = e => r(e.target.result); reader.readAsDataURL(file); });
        const fileRecord = { jobNo: currentJobNo, source: 'site', type: 'payment_receipt', name: file.name, fileType: file.type, dataUrl };
        newPayment.receiptFileId = await window.DB.addFile(fileRecord);
    }

    siteData.paymentLog.push(newPayment);
    await window.DB.putSiteData(siteData);

    M.modal.style.display = 'none';
    context.onUpdate('payments');
};
// --- FIX 3: SHARE BUTTON FUNCTIONALITY ---
async function handleSaveAndShare() {
    if (!AppState.currentJobNo) {
        alert("Please select a project to share updates for.");
        return;
    }

    try {
        const jobNo = AppState.currentJobNo;
        const siteData = await window.DB.getSiteData(jobNo);
        const siteFiles = await window.DB.getFiles(jobNo, 'site');

        // Dynamically calculate the overall progress before exporting
        let totalContractValue = 0;
        let totalWorkDoneToDate = 0;
        if (siteData.boq && siteData.boq.length > 0) {
            siteData.boq.forEach(item => {
                const amount = (item.qty || 0) * (item.rate || 0);
                const totalPerc = (item.prev_perc || 0) + (item.curr_perc || 0);
                totalContractValue += amount;
                totalWorkDoneToDate += (amount * (totalPerc / 100));
            });
            siteData.progress = totalContractValue > 0 ? ((totalWorkDoneToDate / totalContractValue) * 100).toFixed(2) : 0;
        }

        const updatePackage = {
            ...siteData,
            siteFiles: siteFiles.map(f => ({ // Don't re-embed huge data URLs, just metadata
                id: f.id,
                name: f.name,
                type: f.type,
                source: f.source,
                fileType: f.fileType,
                timestamp: f.timestamp,
                expiryDate: f.expiryDate,
                // dataUrl is intentionally omitted for a smaller file
            }))
        };

        // This function needs access to objectToXml from xml_handler.js
        const objectToXmlString = (obj) => {
            let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<updates>\n';
            xml += `  <update>${objectToXml(obj)}</update>\n`;
            xml += '</updates>';
            return xml;
        };

        const xmlString = objectToXmlString(updatePackage);

        const blob = new Blob([xmlString], { type: 'application/xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `update_${jobNo}_${new Date().toISOString().split('T')[0]}.xml`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        alert("Update file has been generated for sharing.");

    } catch (error) {
        console.error("Error generating update file:", error);
        alert("An error occurred while generating the update file. Check the console for details.");
    }
}

function setupCoreEventListeners() {
    DOMElements.performLoginBtn?.addEventListener('click', handleLogin);
    DOMElements.logoutBtn?.addEventListener('click', handleLogout);
    DOMElements.projectListBody?.addEventListener('click', handleProjectSelect);
    DOMElements.backToGlobalBtn?.addEventListener('click', showGlobalView);
    DOMElements.controlTabsContainer?.addEventListener('click', handleTabClick);

    // FIX 3: Event listener for share button
    document.getElementById('save-data-btn')?.addEventListener('click', handleSaveAndShare);

    DOMElements.siteStatusSelect?.addEventListener('change', updateStatus);

    DOMElements.photoUploadInput?.addEventListener('change', (e) => handleFileUpload(e, 'photo'));
    DOMElements.docUploadInput?.addEventListener('change', (e) => handleFileUpload(e, 'document'));
    document.getElementById('prev-month-btn')?.addEventListener('click', () => changeMonth(-1));
    document.getElementById('next-month-btn')?.addEventListener('click', () => changeMonth(1));
    document.getElementById('load-holidays-btn')?.addEventListener('click', handleLoadHolidays);
  

    
// OneDrive Sync Button
document.getElementById('sync-onedrive-btn')?.addEventListener('click', handleOneDriveSyncAll);

// Backup/Restore Buttons
document.getElementById('cloud-backup-btn')?.addEventListener('click', handleCloudBackup);
document.getElementById('cloud-restore-btn')?.addEventListener('click', handleCloudRestore);

// Settings in Tools Tab
document.getElementById('save-od-settings-btn')?.addEventListener('click', saveOneDriveSettings);
document.getElementById('connect-onedrive-btn')?.addEventListener('click', async () => {
    const dot = document.getElementById('status-dot-od');
    if (window.DriveManager && typeof window.DriveManager.msSignIn === 'function') {
        try {
            if (dot) {
                dot.style.backgroundColor = '#ffa500';
                dot.title = 'Connecting...';
            }
            await window.DriveManager.msSignIn();
            if (dot) {
                dot.style.backgroundColor = '#4caf50';
                dot.title = 'Connected to OneDrive';
            }
        } catch (e) {
            console.error('OneDrive Sign-in failed', e);
            if (dot) {
                dot.style.backgroundColor = '#f44336';
                dot.title = 'Failed to connect';
            }
        }
    } else {
        console.warn('DriveManager is not initialized.');
        alert('OneDrive features are currently unavailable. Please check your connection or try again later.');
    }
});
// Initial check for OneDrive connection state
setTimeout(() => {
    const dot = document.getElementById('status-dot-od');
    if (dot && window.DriveManager) {
        if (window.DriveManager.msAccessToken) {
            dot.style.backgroundColor = '#4caf50';
            dot.title = 'Connected to OneDrive';
        } else {
            dot.style.backgroundColor = '#f44336';
            dot.title = 'Disconnected (Pending Login)';
        }
    }
}, 2500);
document.getElementById('init-od-structure-btn')?.addEventListener('click', handleCreateProjectHierarchy);
    // FIX: Add listener for the Generate Project Status Report button in the Tools tab
    DOMElements.generateProjectReportBtn?.addEventListener('click', () => {
        if (AppState.currentJobNo) {
            ReportingModule.showProjectStatusReportConfig(AppState.currentJobNo);
        } else {
            alert('Please select a project first.');
        }
    });

    // FIX [10]: Add listener for form modal close button
    if (DOMElements.formModalCloseBtn) DOMElements.formModalCloseBtn.addEventListener('click', () => {
        DOMElements.formModal.style.display = 'none';
        DOMElements.formModalBody.innerHTML = ''; // Clear content
    });
    DOMElements.printFormBtn?.addEventListener('click', () => {
        if (window.PDFGenerator) {
            window.PDFGenerator.generate({
                previewId: 'form-modal-body',
                fileName: DOMElements.formModalTitle.textContent.replace(/ /g, '_'),
            });
        }
    });

    const formsTab = document.getElementById('forms-tab');
    if (formsTab) formsTab.addEventListener('click', handleFormButtonClick);
    document.body.addEventListener('click', handleGlobalClicks);

    // FIX [11]: Add listeners for file preview
    if (DOMElements.filePreviewCloseBtn) DOMElements.filePreviewCloseBtn.addEventListener('click', () => {
        DOMElements.filePreviewModal.style.display = 'none';
    });
    // Add file preview listeners to all galleries.
    // NOTE: Statically defined delegated listeners here were removed. 
    // The click listener is now bound directly to each thumbnail card when it is created inside renderFileGallery(), 
    // ensuring that all galleries (including dynamically created categorized doc galleries) support file previews.

    // FIX [4]: Add listeners for NOC tab
    document.getElementById('add-noc-btn')?.addEventListener('click', handleAddNoc);
    document.getElementById('noc-log-list')?.addEventListener('change', handleNocStatusChange);
    // New Search Listeners
    DOMElements.rfiSearchInput?.addEventListener('input', (e) => RfiModule.render(AppState.currentJobNo, e.target.value));
    DOMElements.materialsSearchInput?.addEventListener('input', (e) => MaterialsModule.render(AppState.currentJobNo, e.target.value));
    DOMElements.boqSearchInput?.addEventListener('input', (e) => BoqModule.render(AppState.currentJobNo, getBoqElements(), e.target.value));
    DOMElements.photoSearchInput?.addEventListener('input', (e) => renderFileGallery(DOMElements.photoGallery, 'site', 'photo', true, e.target.value));
    DOMElements.statusPhotoSearch?.addEventListener('input', (e) => renderFileGallery(DOMElements.statusPhotoGallery, 'site', 'photo', true, e.target.value));
    DOMElements.subcontractorSearchInput?.addEventListener('input', (e) => SubcontractorModule.render(AppState.currentJobNo, DOMElements.subcontractorList, AppContext, e.target.value));
    DOMElements.nocSearchInput?.addEventListener('input', (e) => renderNocLog(AppState.currentJobNo, e.target.value));
    document.getElementById('noc-show-archived')?.addEventListener('change', () => renderNocLog(AppState.currentJobNo, DOMElements.nocSearchInput?.value || ''));
    // New Report Button Listener (using event delegation)
    DOMElements.momSearchInput?.addEventListener('input', (e) => MomModule.renderList(AppState.currentJobNo, DOMElements.momList, e.target.value));
    DOMElements.momDocSearch?.addEventListener('input', (e) => renderFileGallery(DOMElements.momAttachmentGallery, 'site', 'mom_attachment', true, e.target.value));

    document.getElementById('payment-search-input')?.addEventListener('input', () => PaymentListModule.render(AppState.currentJobNo, DOMElements.paymentListContainer));
    document.getElementById('payment-show-archived')?.addEventListener('change', () => PaymentListModule.render(AppState.currentJobNo, DOMElements.paymentListContainer));

    document.getElementById('inventory-search-input')?.addEventListener('input', () => InventoryModule.render(AppState.currentJobNo, DOMElements.inventoryContainer));
    document.getElementById('inventory-show-archived')?.addEventListener('change', () => InventoryModule.render(AppState.currentJobNo, DOMElements.inventoryContainer));

    document.getElementById('variation-search-input')?.addEventListener('input', (e) => VariationModule.render(AppState.currentJobNo, document.getElementById('variation-list-container'), e.target.value));
    document.getElementById('variation-show-archived')?.addEventListener('change', () => VariationModule.render(AppState.currentJobNo, document.getElementById('variation-list-container'), document.getElementById('variation-search-input')?.value || ''));

    // Floating Task Editor listeners
    document.getElementById('open-task-editor-btn')?.addEventListener('click', () => {
        if (window.ScheduleModule && typeof window.ScheduleModule.openTaskEditor === 'function') {
            window.ScheduleModule.openTaskEditor();
        }
    });
    document.getElementById('close-task-editor-btn')?.addEventListener('click', () => {
        const panel = document.getElementById('floating-task-editor');
        if (panel) panel.style.display = 'none';
    });
    document.getElementById('save-task-edits-btn')?.addEventListener('click', () => {
        if (window.ScheduleModule && typeof window.ScheduleModule.saveTaskEdits === 'function') {
            window.ScheduleModule.saveTaskEdits();
        }
    });

    // Event delegation for all Report Buttons
    // MODIFICATION: Add listener for the new report button
    DOMElements.generateProjectReportBtn?.addEventListener('click', () => {
        if (AppState.currentJobNo) {
            ReportingModule.showProjectStatusReportConfig(AppState.currentJobNo);
        } else {
            alert("Please select a project first.");
        }
    });
    DOMElements.projectDetailsView?.addEventListener('click', handleReportButtonClick);
    // Calendar MoM preview
    DOMElements.calendarGridBody?.addEventListener('click', (e) => {
        const momEvent = e.target.closest('.event-dot.mom');
        if (momEvent && momEvent.dataset.jobNo && momEvent.dataset.momIndex) {
            MomModule.renderPreview(momEvent.dataset.jobNo, parseInt(momEvent.dataset.momIndex), getMomPreviewElements());
        }
    });

    // Project Uploads Tab Listener
    DOMElements.projUploadBtn?.addEventListener('click', handleProjectUpload);
    if (DOMElements.projUploadSearchInput) {
        DOMElements.projUploadSearchInput.oninput = () => {
            renderFileGallery(DOMElements.projectUploadsGallery, 'site', 'cumulative', true, DOMElements.projUploadSearchInput.value);
        };
    }

    // NEW: MoM Tab Listeners
    DOMElements.momTabUploadBtn?.addEventListener('click', handleMomTabUpload);
    if (DOMElements.momDocSearchTab) {
        DOMElements.momDocSearchTab.oninput = () => {
            renderFileGallery(DOMElements.momAttachmentGalleryTab, 'site', 'mom_attachment', true, DOMElements.momDocSearchTab.value);
        };
    }
    if (DOMElements.momSearchInput) {
        DOMElements.momSearchInput.oninput = () => {
             if (window.MomModule && AppState.currentJobNo) {
                 window.MomModule.render(AppState.currentJobNo); // Standard render handles filtering if implemented
             }
        };
    }

    // File Preview Annotation Listeners
    DOMElements.annotationTools?.addEventListener('click', (e) => {
        const btn = e.target.closest('.tool-btn');
        if (!btn) return;
        
        if (btn.classList.contains('tool-action')) {
            if (btn.dataset.tool === 'clear') {
                if (confirm("Clear all annotations?")) {
                    annotationState.annotations = [];
                    redrawAnnotations();
                }
            }
            return;
        }
        
        document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        annotationState.currentTool = btn.dataset.tool;
    });

    DOMElements.addCommentBtn?.addEventListener('click', handleAddComment);
    DOMElements.saveAllAnnotationsBtn?.addEventListener('click', saveAllAnnotations);
}

async function handleLogin() {
    const role = DOMElements.loginRole.value;
    const inputUser = DOMElements.loginUsername.value.trim();
    const inputPass = DOMElements.loginPassword.value.trim();

    const authResult = await authenticateUser(role, inputUser, inputPass);

    if (authResult.success) {
        if (DOMElements.loginModal) DOMElements.loginModal.style.display = 'none';
        if (DOMElements.mainSiteContainer) DOMElements.mainSiteContainer.style.display = 'block';

        AppState.currentUserRole = role;
        AppState.accessibleProjects = authResult.accessibleProjects;

        const roleName = DOMElements.loginRole.options[DOMElements.loginRole.selectedIndex].text;
        DOMElements.welcomeUserMsg.textContent = `Welcome, ${roleName}`;
        if (DOMElements.welcomeUserMsg) DOMElements.welcomeUserMsg.style.display = 'inline';
        if (DOMElements.logoutBtn) DOMElements.logoutBtn.style.display = 'inline-block';
        // --- NEW: Display Welcome Message Card ---
        displayWelcomeMessage(role);

        await renderProjectList();
        await updateDashboardStats(); // Update stats for global view
        console.log('role:' + role);
        applyRoleBasedTabVisibility(); // Apply role permissions

        if (AppState.accessibleProjects.length === 1) {
            await autoLoadProject(AppState.accessibleProjects[0]);
        } else {
            showGlobalView();
        }
    } else {
        if (DOMElements.loginError) DOMElements.loginError.style.display = 'block';
    }
}
function displayWelcomeMessage(role) {
    // Map app roles to quote.js roles
    const roleMap = {
        'site': 'siteEngineer',
        'arch': 'architect',
        'str': 'siteEngineer',
        'mep': 'mepEngineer',
        'pm': 'contractor',
        'contractor': 'contractor',
        'client': 'client',
        'viewer': 'allTeams',
        'admin': 'admin'
    };
    const mappedRole = roleMap[role] || 'allTeams';

    // Check if the generator is available
    if (typeof ConstructionMessageGenerator === 'undefined') {
        console.warn("ConstructionMessageGenerator not found. quotes.js may be missing.");
        return;
    }

    ConstructionMessageGenerator.setProfession(mappedRole);
    const briefing = ConstructionMessageGenerator.getDailyBriefing();

    // Populate the DOM elements
    if (DOMElements.welcomeGreeting) {
        DOMElements.welcomeGreeting.textContent = briefing.greeting;
    }
    if (DOMElements.welcomeQuoteText) {
        DOMElements.welcomeQuoteText.textContent = briefing.architectQuote.text;
    }
    if (DOMElements.welcomeQuoteAuthor) {
        DOMElements.welcomeQuoteAuthor.textContent = briefing.architectQuote.author;
    }
    if (DOMElements.welcomeFactText) {
        // Remove the redundant "Did you know?" prefix as it's already in the HTML
        DOMElements.welcomeFactText.textContent = briefing.didYouKnow.replace('Did you know? ', '');
    }

    // Make the card visible
    if (DOMElements.welcomeMessageCard) {
        DOMElements.welcomeMessageCard.style.display = 'flex';
    }
}
async function authenticateUser(role, username, password) {
    let accessibleProjects = [];
    const allProjects = await window.DB.getAllProjects();
    for (const project of allProjects) {
        if (project.accessCredentials?.[role]?.user === username && project.accessCredentials?.[role]?.pass === password) {
            accessibleProjects.push(project.jobNo);
        }
    }
    if (accessibleProjects.length > 0) return { success: true, accessibleProjects };

    const settings = await window.DB.getSetting('access_control');
    if (settings?.credentials?.[role]?.user === username && settings?.credentials?.[role]?.pass === password) {
        return { success: true, accessibleProjects: [] }; // Empty means all
    }

    return { success: false, accessibleProjects: [] };
}



function handleLogout() { window.location.reload(); }

async function handleProjectSelect(e) {
    const row = e.target.closest('tr');
    if (!row || !row.dataset.jobNo || row.dataset.jobNo === 'undefined' || row.dataset.jobNo === 'null') {
        console.warn("handleProjectSelect: Invalid row or missing jobNo", row?.dataset?.jobNo);
        return;
    }

    AppState.currentJobNo = row.dataset.jobNo;
    if (DOMElements.projectListBody) {
        DOMElements.projectListBody.querySelectorAll('tr').forEach(r => r.classList.remove('selected'));
    }
    row.classList.add('selected');
    if (DOMElements.backToGlobalBtn) DOMElements.backToGlobalBtn.style.display = 'block';

    const project = await window.DB.getProject(AppState.currentJobNo);
    if (!project) {
        console.error("Project data could not be loaded for jobNo:", AppState.currentJobNo);
        alert("Error: Could not load project data.");
        return;
    }

    // --- FIX FOR DOMException ---
    // Create a clean, disconnected copy of the project object.
    const projectData = JSON.parse(JSON.stringify(project));
    let siteData = await window.DB.getSiteData(AppState.currentJobNo) || { jobNo: AppState.currentJobNo, status: 'Pending Start', boq: [], mom: [], rfiLog: [], materialLog: [], nocLog: [] };
    // Clear search inputs
    ['rfiSearchInput', 'materialsSearchInput', 'boqSearchInput', 'photoSearchInput', 'subcontractorSearchInput', 'nocSearchInput', 'momSearchInput'].forEach(id => {
        if (DOMElements[id]) DOMElements[id].value = '';
    });
    // DOMElements.rfiSearchInput.value = '';
    // DOMElements.materialsSearchInput.value = '';
    //DOMElements.boqSearchInput.value = '';
    //  DOMElements.photoSearchInput.value = '';
    document.querySelectorAll('.tab-button').forEach(btn => btn.removeAttribute('data-rendered'));

    
    if (DOMElements.detailsProjectName) DOMElements.detailsProjectName.textContent = projectData.projectDescription;
    if (DOMElements.detailsProjectInfo) DOMElements.detailsProjectInfo.textContent = `Job: ${projectData.jobNo} | ${projectData.clientName}`;
    if (DOMElements.siteStatusSelect) DOMElements.siteStatusSelect.value = siteData.status || 'Pending Start';
    // Render ONLY core project info and the currently active tab
    await ClientInfoModule.render(projectData);
    await ContractorInfoModule.render(projectData);
    
    // Clear all previously rendered markers so each tab refreshes for the NEW project
    document.querySelectorAll('.tab-button').forEach(btn => btn.removeAttribute('data-rendered'));

    await updateTabBadges(AppState.currentJobNo);
    await updateDashboardStats(AppState.currentJobNo);
    // toggleTabsForView clicks the status tab, which triggers lazy-load rendering
    toggleTabsForView(true);
    
    // Hide project list to maximize space
    if (DOMElements.siteProjectList) {
        DOMElements.siteProjectList.style.display = 'none';
    }
}
async function autoLoadProjectxx(jobNo) {
    const rows = Array.from(DOMElements.projectListBody.querySelectorAll('tr'));
    const targetRow = rows.find(r => r.dataset.jobNo === jobNo);

    if (targetRow) {
        await handleProjectSelect({ target: targetRow });
    } else {
        // Direct load fallback
        AppState.currentJobNo = jobNo;
        const project = await window.DB.getProject(jobNo);
        if (project) {
            let siteData = await window.DB.getSiteData(jobNo);
            if (!siteData) {
                const boqTemplate = (window.FINANCIAL_DATA && window.FINANCIAL_DATA.boq) ? JSON.parse(JSON.stringify(window.FINANCIAL_DATA.boq)) : [];
                siteData = { jobNo: jobNo, status: 'Pending Start', boq: boqTemplate };
                await window.DB.putSiteData(siteData);
            }
            if (DOMElements.detailsProjectName) DOMElements.detailsProjectName.textContent = project.projectDescription;
            if (DOMElements.backToGlobalBtn) DOMElements.backToGlobalBtn.style.display = 'block';

            // Render all modules manually since UI row click didn't happen
            RfiModule.render(jobNo);
            MomModule.renderList(jobNo, DOMElements.momList);
            BoqModule.render(jobNo, getBoqElements());
            MaterialsModule.render(jobNo);
            BulletinModule.render(jobNo, DOMElements.bulletinFeed);
            SubcontractorModule.render(jobNo, DOMElements.subcontractorList, AppContext);

            const schedule = await ScheduleModule.render(jobNo);
            renderFloorSelector();
            ToolsModule.renderResourceCalculator(jobNo, { tableBody: document.getElementById('resource-calculator-body') }, schedule);
            LongLeadModule.render(schedule, siteData.boq, AppContext);

            await toggleTabsForView(true);
        }
    }
}
async function autoLoadProject(jobNo) {
    const targetRow = Array.from(DOMElements.projectListBody.querySelectorAll('tr')).find(r => r.dataset.jobNo === jobNo);
    if (targetRow) await handleProjectSelect({ target: targetRow });
}
async function renderProjectList() {
    const allProjects = await window.DB.getAllProjects();
    const allSiteData = await window.DB.getAllSiteData();
    const siteDataMap = new Map(allSiteData.map(d => [d.jobNo, d]));

    const filteredProjects = AppState.accessibleProjects.length > 0
        ? allProjects.filter(p => AppState.accessibleProjects.includes(p.jobNo))
        : allProjects;

    DOMElements.projectListBody.innerHTML = filteredProjects.map(p => {
        let siteData = siteDataMap.get(p.jobNo) || { status: 'Pending Start', progress: 0 };
        return `<tr data-job-no="${p.jobNo}"><td>${p.jobNo}</td><td>${p.projectDescription}<br><small>${p.clientName}</small></td><td>${p.plotNo}</td><td>${siteData.status} (${siteData.progress || 0}%)</td></tr>`;
    }).join('') || '<tr><td colspan="4">No projects accessible.</td></tr>';
}

async function showGlobalView() {
    AppState.currentJobNo = null;
    if (DOMElements.detailsProjectName) DOMElements.detailsProjectName.textContent = "All Projects Overview";
    if (DOMElements.detailsProjectInfo) DOMElements.detailsProjectInfo.textContent = "Select a project to see details.";
    if (DOMElements.backToGlobalBtn) DOMElements.backToGlobalBtn.style.display = 'none';
    if (DOMElements.projectListBody) DOMElements.projectListBody.querySelectorAll('tr.selected').forEach(r => r.classList.remove('selected'));

    await toggleTabsForView(false);
    updateDashboardStats(); // Update stats for global view

    // Show project list
    if (DOMElements.siteProjectList) {
        DOMElements.siteProjectList.style.display = 'block';
    }
}
// --- NEW: Role-Based Tab Visibility Function ---
async function applyRoleBasedTabVisibility() {
    let allowedTabs = ROLE_TABS[AppState.currentUserRole] || [];
    
    // Override with project-specific tab configurations if available
    if (AppState.currentJobNo) {
        try {
            const project = await window.DB.getProject(AppState.currentJobNo);
            if (project && project.siteTabVisibility && project.siteTabVisibility[AppState.currentUserRole]) {
                allowedTabs = project.siteTabVisibility[AppState.currentUserRole];
            }
        } catch (e) {
            console.error("Failed to fetch project-specific tab visibility", e);
        }
    }

    document.querySelectorAll('.tab-button').forEach(btn => {
        // Protect main dashboard project view tabs from being hidden by site_index
        if (btn.closest('#project-view') || btn.closest('#dashboard-view')) return;

        const tabId = btn.dataset.tab;
        if (allowedTabs.includes(tabId)) {
            btn.style.display = 'inline-block';
        } else {
            btn.style.display = 'none';
        }
    });
}
async function toggleTabsForView(isProjectView) {
    await applyRoleBasedTabVisibility(); // Apply role filters first
    document.querySelectorAll('.tab-button').forEach(btn => {
        // Protect main dashboard project view tabs from being hidden by site_index
        if (btn.closest('#project-view') || btn.closest('#dashboard-view')) return;
        
        // Hide tabs that are project-specific when in global view, unless it's global-overview or calendar
        if (!isProjectView && btn.dataset.tab !== 'global-overview' && btn.dataset.tab !== 'calendar') {
            if (btn.style.display !== 'none') btn.style.display = 'none'; 
        }
    });

    const tabsForRole = ROLE_TABS[AppState.currentUserRole] || [];
    let tabToActivate = isProjectView ? 'status' : 'global-overview';
    
    if (!tabsForRole.includes(tabToActivate)) {
        tabToActivate = isProjectView ? tabsForRole.find(t => t !== 'calendar' && t !== 'global-overview') : 'calendar';
    }

    const tabButton = document.querySelector(`[data-tab="${tabToActivate}"]`);
    if (tabButton) tabButton.click();
}
async function handleTabClick(e) {
    if (e.target.matches('.tab-button')) {
        document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

        const tabId = e.target.dataset.tab;
        const content = document.getElementById(`${tabId}-tab`);
        if (content) content.classList.add('active');

        // --- GLOBAL OVERVIEW HANDLING ---
        if (tabId === 'global-overview') {
            await ActiveJobsCalendarModule.render(document.getElementById('global-active-jobs-container'));
            return;
        }

        // --- NEW: LAZY LOADING LOGIC ---
        const isRendered = e.target.getAttribute('data-rendered');
        if (!isRendered && AppState.currentJobNo) {
            console.log(`Lazy loading tab: ${tabId}`);
            const jobNo = AppState.currentJobNo;
            const project = await window.DB.getProject(jobNo);

            if (!project) return; // Guard against missing project
            const projectData = JSON.parse(JSON.stringify(project)); // Use clean data

            // This switch handles the rendering of content on first click
            switch (tabId) {
                case 'schedule': await ScheduleModule.render(jobNo);
                    await renderGanttChart(); renderFloorSelector();
                    break;
                case 'client-info': ClientInfoModule.render(projectData); break; // New
                case 'contractor-info': ContractorInfoModule.render(projectData); break; // New
                case 'boq': await BoqModule.render(jobNo, getBoqElements()); break;
                case 'rfi': await RfiModule.render(jobNo); break;
                case 'materials': await MaterialsModule.render(jobNo); break;
                case 'material-testing': await AppContext.onUpdate('material-testing'); break;
                case 'mom': await MomModule.render(jobNo); break;
                case 'bulletins': await BulletinModule.render(jobNo, DOMElements.bulletinFeed, AppContext); break;
                case 'noc-tracker': await renderNocLog(jobNo); break;
                case 'subcontractors': await SubcontractorModule.render(jobNo, DOMElements.subcontractorList, AppContext); break;
                case 'vendor-management': await VendorManagementModule.render(jobNo); break;
                case 'long-lead-items': await AppContext.onUpdate('long-lead'); break;
                case 'tools': {
                    //const project = await window.DB.getProject(jobNo);
                    const siteData = await window.DB.getSiteData(jobNo);
                    const schedule = await getProjectSchedule(projectData, siteData);
                    ToolsModule.renderResourceCalculator(jobNo, { tableBody: document.getElementById('resource-calculator-body') }, schedule);
                    await ToolsModule.renderHeaderConfig(jobNo);
                    break;
                }
                case 'photos':
                    await renderFileGallery(DOMElements.photoGallery, 'site', 'photo', true);
                    break;
                case 'documents':
                    await renderFileGallery(DOMElements.siteDocGallery, 'site', 'document', true);
                    // Master project docs — each into its own categorized gallery
                    await renderFileGallery(document.getElementById('master-client-details-gallery'), 'master', ['client_details', 'noc_copies'], false);
                    await renderFileGallery(document.getElementById('master-letters-gallery'), 'master', ['letters'], false);
                    await renderFileGallery(document.getElementById('master-other-uploads-gallery'), 'master', ['other_uploads'], false);
                    await renderFileGallery(document.getElementById('master-vendor-lists-gallery'), 'master', ['vendor_lists'], false);
                    // Tender docs
                    await renderFileGallery(document.getElementById('master-tender-docs-gallery'), 'master', ['tender_documents'], false);
                    // Keep backward-compat gallery IDs for other code that may reference them
                    DOMElements.projectDocsGallery && await renderFileGallery(DOMElements.projectDocsGallery, 'master', ['client_details', 'noc_copies', 'letters', 'other_uploads'], false);
                    DOMElements.tenderDocsGallery && await renderFileGallery(DOMElements.tenderDocsGallery, 'master', ['tender_documents'], false);
                    DOMElements.vendorListsGallery && await renderFileGallery(DOMElements.vendorListsGallery, 'master', ['vendor_lists'], false);
                    break;
                case 'project-uploads':
                    await renderFileGallery(DOMElements.projectUploadsGallery, 'site', 'cumulative', true);
                    break;
                case 'snags': await SnagListModule.render(jobNo, DOMElements.snagListContainer); break;
                case 'payments': await PaymentListModule.render(jobNo, DOMElements.paymentListContainer); break;
                case 'inventory': await InventoryModule.render(jobNo, DOMElements.inventoryListContainer); break;
                case 'budget': await BudgetModule.render(jobNo, DOMElements.budgetSummaryContainer); break;
                case 'bim-designer': await BimDesignerModule.render(jobNo); break;
                case 'letter-management': await LetterManagementModule.render(jobNo); break;
                case 'mos': await MosModule.render(jobNo); break;
                case 'project-docs':
                    await renderFileGallery(document.getElementById('project-docs-gallery'), 'master', ['client_details', 'noc_copies', 'letters', 'other_uploads'], false);
                    break;
                case 'tender-docs':
                    await renderFileGallery(document.getElementById('tender-docs-gallery'), 'master', ['tender_documents'], false);
                    break;
                case 'variation': 
                    await VariationModule.render(jobNo, document.getElementById('variation-list-container')); 
                    break;
                case 'cbs-wbs': 
                    await CbsWbsModule.render(jobNo, document.getElementById('cbs-wbs-grid-container')); 
                    break;
                case 'productivity':
                    await ProductivityModule.render(jobNo, 'productivity-container');
                    break;
                case 'boq-schedule':
                    renderBoqScheduleDocs();
                    break;
                case 'boq-analysis':
                    await BoqAnalysisModule.render(jobNo, document.getElementById('boq-analysis-container'));
                    break;
            }
            e.target.setAttribute('data-rendered', 'true');
        }
        // Always re-render calendar as it's global and might need updates
        if (tabId === 'calendar') await renderCalendar();
    }
}
function toggleTabsForViewxxx(isProjectView) {

    document.querySelectorAll('.tab-button').forEach(btn => {
        btn.style.display = (!isProjectView && btn.dataset.tab !== 'calendar') ? 'none' : 'inline-block';
    });
    const tabToActivate = isProjectView ? 'status' : 'calendar';
    document.querySelector(`[data-tab="${tabToActivate}"]`)?.click();
}


async function handleTabClickxxx(e) {
    if (e.target.matches('.tab-button')) {
        document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        const content = document.getElementById(`${e.target.dataset.tab}-tab`);
        if (content) content.classList.add('active');
        if (e.target.dataset.tab === 'schedule') ScheduleModule.render(AppState.currentJobNo);
    }
}
async function handleGlobalClicks(e) {
    if (e.target.classList.contains('preview-mom-btn')) {
        const { index, jobNo } = e.target.dataset;
        if (index && jobNo) MomModule.renderPreview(jobNo, parseInt(index), getMomPreviewElements());
    }
    const tabId = e.target.dataset.tab;
    if (tabId) BadgeManager.updateLastViewed(tabId, AppState.currentJobNo);
    // Schedule rendering is handled by lazy-loading in handleTabClick
    if (e.target.classList.contains('thumbnail-delete-btn')) {
        e.stopPropagation();

        //const { id, type } = e.target.dataset;
        const { id } = e.target.dataset;
        if (confirm("Delete this file?")) {
            await window.DB.deleteFile(parseInt(id));
            const galleryId = e.target.closest('.gallery-grid').id;
            const gallery = document.getElementById(galleryId);
            // This is a bit simplified; ideally, we'd know which render function to call
            if (galleryId === 'photo-gallery') await renderFileGallery(gallery, 'site', 'photo', true);
            else if (galleryId === 'site-doc-gallery') await renderFileGallery(gallery, 'site', 'document', true);
            else if (galleryId === 'project-uploads-gallery') await renderFileGallery(gallery, 'site', 'project_upload', true);
        }
    }
}
async function handleFileUpload(event, type) {
    if (!AppState.currentJobNo) return;
    for (const file of event.target.files) {
        const reader = new FileReader();
        reader.onload = async (e) => {
            const fileData = {
                jobNo: AppState.currentJobNo, source: 'site', type, name: (type === 'document' && DOMElements.docNameInput?.value) ? `${DOMElements.docNameInput.value} (${file.name})` : file.name,
                fileType: file.type, dataUrl: e.target.result, timestamp: new Date().toISOString()
            };
            // FIX [2, 3]: Add expiry date if provided
            if (type === 'photo') {
                fileData.status = DOMElements.siteStatusSelect.value;
                fileData.statusDate = new Date().toISOString().split('T')[0];
            }

            if (type === 'document' && DOMElements.docExpiryDate?.value) {
                fileData.expiryDate = DOMElements.docExpiryDate.value;
            }
            await window.DB.addFile(fileData);

            const gallery = type === 'photo' ? DOMElements.photoGallery : DOMElements.siteDocGallery;
            await renderFileGallery(gallery, 'site', type, true);
            await updateDashboardStats(AppState.currentJobNo);
            // Reset inputs
            if (DOMElements.docNameInput) DOMElements.docNameInput.value = '';
            if (DOMElements.docExpiryDate) DOMElements.docExpiryDate.value = '';
        };
        reader.readAsDataURL(file);
    }
}
async function renderFileGallery(galleryEl, source, categoryOrTypeFilter, isDeletable, searchTerm = '', selectable = false) {
    if (!galleryEl) return;
    galleryEl.innerHTML = '';

    // --- FIX 2: Correctly filter by project for all views inside a project ---
    // The previous logic incorrectly set jobNoFilter to null for master docs,
    // making them appear global instead of project-specific.
    const jobNoFilter = AppState.currentJobNo;
    if (!jobNoFilter) {
        galleryEl.innerHTML = '<p>Select a project to view files.</p>';
        return;
    }

    let files = await window.DB.getFiles(jobNoFilter, source);

    /* // Filter by category if specified
    if (categoryFilters) {
        const filters = Array.isArray(categoryFilters) ? categoryFilters : [categoryFilters];
        files = files.filter(f => filters.includes(f.category));
    }
    
    // Filter by type (which corresponds to subCategory in the DB) if specified
    if (typeof categoryFilters === 'string' && categoryFilters !== 'photo' && categoryFilters !== 'document') {
        // This is a simple case where we treat the string as a type
    } else if (categoryFilters?.type) {
         files = files.filter(f => f.type === categoryFilters.type); */



    // --- FIX: Differentiate filtering based on parameter type ---
    let groupByCategory = false;
    let groupByStatus = false;
    
    if (categoryOrTypeFilter === 'cumulative') {
        // Special case: Cumulative view for Uploads tab
        files = files.filter(f => 
            f.type === 'project_upload' || 
            f.type === 'mom_attachment' || 
            f.type === 'document' ||
            f.type === 'photo' ||
            f.type === 'method_statement' ||
            f.type === 'payment_receipt'
        );
        groupByCategory = true;
    } else if (categoryOrTypeFilter === 'all_photos') {
        // Photos tab: include any file that is an image
        files = files.filter(f => f.fileType && (f.fileType.startsWith('image/') || f.dataUrl?.startsWith('data:image/')));
    } else if (categoryOrTypeFilter === 'all_documents') {
        // Documents tab: include all uploaded documents/pictures categorized
        groupByCategory = true;
    } else if (categoryOrTypeFilter === 'status_photos') {
        files = files.filter(f => f.type === 'photo');
        groupByStatus = true;
    } else if (Array.isArray(categoryOrTypeFilter)) {
        // Filter by 'category' for master documents
        files = files.filter(f => categoryOrTypeFilter.includes(f.category));
    } else if (typeof categoryOrTypeFilter === 'string') {
        // Filter by 'type' for site documents (e.g., 'photo', 'document')
        files = files.filter(f => f.type === categoryOrTypeFilter);
    }

    if (searchTerm) {
        const lowerSearchTerm = searchTerm.toLowerCase();
        files = files.filter(f => 
            (f.name && f.name.toLowerCase().includes(lowerSearchTerm)) ||
            (f.status && f.status.toLowerCase().includes(lowerSearchTerm)) ||
            (f.statusDate && f.statusDate.toLowerCase().includes(lowerSearchTerm)) ||
            (f.docDate && f.docDate.toLowerCase().includes(lowerSearchTerm)) // Match against document date
        );
    }
    files.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    if (files.length === 0) {
        galleryEl.innerHTML = '<p>No files in this category.</p>';
        return;
    }

    if (groupByCategory || groupByStatus) {
        const groups = {};
        files.forEach(file => {
            let key = 'Other';
            if (groupByCategory) {
                if (file.type === 'document') {
                    key = 'Site Documents';
                } else if (file.type === 'photo') {
                    key = 'Site Progress Photos';
                } else if (file.type === 'project_upload') {
                    key = 'Project Correspondence';
                } else if (file.type === 'mom_attachment') {
                    key = 'Minutes of Meeting (MoM) Attachments';
                } else if (file.type === 'method_statement') {
                    key = 'Methods of Statement (MoS)';
                } else if (file.type === 'payment_receipt') {
                    key = 'Financial Receipts';
                } else if (file.category) {
                    key = file.category; 
                } else {
                    key = file.type || 'Other';
                }
            } else if (groupByStatus) {
                key = file.statusTag || 'General';
            }
            if (!groups[key]) groups[key] = [];
            groups[key].push(file);
        });

        for (const [groupName, groupFiles] of Object.entries(groups)) {
            const heading = document.createElement('h6');
            let friendlyName = groupName.replace(/_/g, ' ');
            friendlyName = friendlyName.charAt(0).toUpperCase() + friendlyName.slice(1);
            heading.style.cssText = 'width: 100%; margin: 15px 0 5px 0; border-bottom: 1px solid #ccc; font-weight: 600; text-transform: capitalize; padding-bottom: 5px;';
            heading.textContent = friendlyName;
            galleryEl.appendChild(heading);

            const groupContainer = document.createElement('div');
            groupContainer.className = 'gallery-grid';
            groupContainer.style.width = '100%';
            galleryEl.appendChild(groupContainer);

            groupFiles.forEach(file => groupContainer.appendChild(createThumbnail(file)));
        }
    } else {
        files.forEach(file => galleryEl.appendChild(createThumbnail(file)));
    }

    function createThumbnail(file) {
        const div = document.createElement('div');
        div.className = 'thumbnail-container';
        if (!isDeletable) div.classList.add('read-only');
        div.dataset.fileId = file.id;

        const isImage = file.fileType?.startsWith('image/') || file.dataUrl?.startsWith('data:image/');
        let expiryHtml = '';
        if (file.expiryDate) {
            const expiry = new Date(file.expiryDate);
            const today = new Date();
            const soonDate = new Date();
            soonDate.setDate(today.getDate() + 30);
            if (expiry < today) expiryHtml = `<div class="expiry-badge expired">Expired</div>`;
            else if (expiry < soonDate) expiryHtml = `<div class="expiry-badge soon">Expires Soon</div>`;
            else expiryHtml = `<div class="expiry-badge active">Active</div>`;
        }

        const captionDate = file.docDate || file.statusDate || (file.timestamp ? new Date(file.timestamp).toISOString().split('T')[0] : 'N/A');
        const caption = `${file.name}<br><small>${captionDate}</small>`;
        const checkboxHtml = selectable ? `<div class="thumbnail-select"><input type="checkbox" class="photo-select-checkbox" data-id="${file.id}"></div>` : '';
        
        let sourceTag = '';
        if (categoryOrTypeFilter === 'cumulative' && file.type) {
            let label = file.type.replace('_', ' ');
            if (file.type === 'mom_attachment') label = 'MoM';
            sourceTag = `<div style="position:absolute; top:5px; left:5px; background:rgba(0,0,0,0.6); color:white; font-size:9px; padding:2px 4px; border-radius:3px; pointer-events:none;">${label.toUpperCase()}</div>`;
        }

        div.innerHTML = (isImage ? `<img src="${file.dataUrl}" class="thumbnail">` : `<div class="file-icon">📄</div>`) +
            `<div class="thumbnail-caption">${caption}</div>` +
            (isDeletable ? `<div class="thumbnail-delete-btn" data-id="${file.id}">×</div>` : '') +
            checkboxHtml + expiryHtml + sourceTag;
        
        div.addEventListener('click', (e) => {
            if (e.target.classList.contains('thumbnail-delete-btn')) {
                if (typeof handleFileDelete !== 'undefined') handleFileDelete(e);
                return;
            }
            if (e.target.classList.contains('photo-select-checkbox')) return;
            if (typeof handleFilePreviewClick !== 'undefined') handleFilePreviewClick(e);
        });
        return div;
    }
}

async function updateStatus() {
    if (!AppState.currentJobNo) return;
    const siteData = await window.DB.getSiteData(AppState.currentJobNo);
    siteData.status = DOMElements.siteStatusSelect.value;
    await window.DB.putSiteData(siteData);
    await renderProjectList();
}
// FIX [10]: Form button handler restored
async function handleFormButtonClick(e) {
    if (!e.target.matches('.form-btn')) return;
    if (!AppState.currentJobNo) return alert("Select a project");

    const formType = e.target.dataset.form;
    const project = await window.DB.getProject(AppState.currentJobNo);
    const siteData = await window.DB.getSiteData(AppState.currentJobNo);

    // --- FORM REDIRECT LOGIC ---
    // Instead of using generic HTML forms, trigger the specialized modules for full functionality.
    if (formType === 'material_submittal' || formType === 'rfi') {
        const localContext = {
            getState: () => window.AppState || AppState,
            onUpdate: (moduleName) => {
                if (moduleName === 'material' && typeof MaterialsModule !== 'undefined') {
                    MaterialsModule.render(AppState.currentJobNo, '');
                    updateDashboardStats(AppState.currentJobNo);
                } else if (moduleName === 'rfi' && typeof RfiModule !== 'undefined') {
                    RfiModule.render(AppState.currentJobNo, '');
                    updateDashboardStats(AppState.currentJobNo);
                }
            }
        };
        
        if (formType === 'material_submittal' && typeof MaterialsModule !== 'undefined') {
            MaterialsModule.openModal(null, localContext, 'new');
            return;
        }
        if (formType === 'rfi' && typeof RfiModule !== 'undefined') {
            RfiModule.openModal(null, localContext, 'new');
            return;
        }
    }

    DOMElements.formModalTitle.textContent = e.target.innerText;

    try {
        const response = await fetch(`forms/${formType}.html`);
        if (!response.ok) throw new Error("Form template not found");
        let htmlContent = await response.text();
        /* // old logo logic///
                const logoSrc = (typeof LOGO_svgBASE64 !== 'undefined') ? LOGO_svgBASE64 : '';
                const logoHtml = logoSrc ? `<img src="${logoSrc}" style="max-height:60px; max-width:200px; margin-bottom:10px;">` : ''; */
        // --- NEW: LOGO INJECTION LOGIC ---
        const consultantLogo = (typeof LOGO_svgBASE64 !== 'undefined') ? `<img src="${LOGO_svgBASE64}" style="max-height:60px; max-width:200px;">` : '<h5>Urban Axis</h5>';
        const clientLogo = project.clientInfo?.logo1 ? `<img src="${project.clientInfo.logo1}" style="max-height:60px; max-width:200px;">` : `<h5>${project.clientName}</h5>`;
        const contractorLogo = project.contractorInfo?.logo1 ? `<img src="${project.contractorInfo.logo1}" style="max-height:60px; max-width:200px;">` : `<h5>${project.contractorInfo?.name || 'Main Contractor'}</h5>`;

        const logoHeader = `
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px;">
                <div style="flex: 1; text-align: left;">${clientLogo}</div>
                <div style="flex: 1; text-align: center;">${consultantLogo}</div>
                <div style="flex: 1; text-align: right;">${contractorLogo}</div>
            </div>
        `;
        if (htmlContent.includes('<div class="form-container">')) {
            htmlContent = htmlContent.replace('<div class="form-container">', `<div class="form-container">${logoHeader}`);
        }

        htmlContent = htmlContent
            .replace(/\[Project Job No\]/g, project.jobNo || 'N/A')
            .replace(/\[Project Name\]/g, project.projectDescription || 'N/A')
            .replace(/\[Plot No\]/g, project.plotNo || 'N/A')
            .replace(/\[Client Name\]/g, project.clientName || 'N/A')
            // .replace(/\[Contractor Name\]/g, siteData.contractorName || 'Main Contractor')
            .replace(/\[Contractor Name\]/g, project.contractorInfo?.name || 'Main Contractor')
            .replace(/\[Consultant Name\]/g, 'IMMERSIVE ENGINEERING CONSULTANTS L.L.C');

        // --- NEW: DYNAMIC LOG SHEET POPULATION ---
        if (formType === 'rfi_log_sheet') {
            const rfis = siteData.rfiLog || [];
            const rfiRows = rfis.map(rfi => `
                <tr>
                    <td>${rfi.ref || 'N/A'}</td>
                    <td>${rfi.date || 'N/A'}</td>
                    <td>${rfi.subject || 'N/A'}</td>
                    <td>${rfi.targetDate || 'N/A'}</td>
                    <td>${rfi.status || 'N/A'}</td>
                </tr>
            `).join('');
            htmlContent = htmlContent.replace('<span class="total-count-placeholder"></span>', rfis.length);
            htmlContent = htmlContent.replace(/<tbody class="rfi-log-tbody">[\s\S]*?<\/tbody>/, `<tbody class="rfi-log-tbody">${rfiRows || '<tr><td colspan="5" style="text-align:center;">No RFIs logged</td></tr>'}</tbody>`);
            DOMElements.saveFormBtn.style.display = 'none'; // No need to save a generic log
        } else if (formType === 'material_submittal_log_sheet') {
            const mats = siteData.materialLog || [];
            const approvedCount = mats.filter(m => m.status && m.status.includes('Approved') && !m.status.includes('Not Approved')).length;
            const rejectedCount = mats.filter(m => m.status && (m.status.includes('Rejected') || m.status.includes('Not Approved'))).length;
            const matRows = mats.map(m => `
                <tr>
                    <td>${m.ref || 'N/A'}</td>
                    <td>${m.date || 'N/A'}</td>
                    <td><strong>Specified:</strong> ${m.item || 'N/A'}<br><strong>Proposed:</strong> ${m.proposed || 'N/A'}</td>
                    <td>${m.supplier || 'N/A'}</td>
                    <td>${m.type || 'N/A'}</td>
                    <td>${m.status || 'N/A'}</td>
                </tr>
            `).join('');
            htmlContent = htmlContent.replace('<span class="total-count-placeholder"></span>', mats.length);
            htmlContent = htmlContent.replace('<span class="approved-count-placeholder"></span>', approvedCount);
            htmlContent = htmlContent.replace('<span class="rejected-count-placeholder"></span>', rejectedCount);
            htmlContent = htmlContent.replace(/<tbody class="material-log-tbody">[\s\S]*?<\/tbody>/, `<tbody class="material-log-tbody">${matRows || '<tr><td colspan="6" style="text-align:center;">No Materials logged</td></tr>'}</tbody>`);
            DOMElements.saveFormBtn.style.display = 'none'; // No need to save a generic log
        } else {
            DOMElements.saveFormBtn.style.display = 'block'; // Show generic save button for regular forms
        }

        DOMElements.formModalBody.innerHTML = htmlContent;
        DOMElements.formModal.style.display = 'flex';

    } catch (error) {
        console.error("Error loading form:", error);
        DOMElements.formModalBody.innerHTML = `<p style="color:red">Error loading form template: ${error.message}</p>`;
        DOMElements.formModal.style.display = 'flex';
    }
}
async function updateDashboardStats(jobNo = null) {
    const statElements = {
        rfi: document.getElementById('stat-rfi-pending'), mat: document.getElementById('stat-mat-pending'),
        progress: document.getElementById('stat-work-progress'), tasks: document.getElementById('stat-tasks-comp'),
        bulletins: document.getElementById('stat-bulletins'), days: document.getElementById('stat-days-active'),
        expiry: document.getElementById('stat-expiry'),
    };

    let siteDatas = [];
    if (statElements.days) {
        if (jobNo) {
            const siteData = await window.DB.getSiteData(jobNo);
            if (siteData) siteDatas.push(siteData);

            const project = await window.DB.getProject(jobNo);
            const startStr = project.agreementDate || siteData?.startDate || new Date().toISOString();
            const diffDays = Math.ceil(Math.abs(new Date() - new Date(startStr)) / (1000 * 60 * 60 * 24));
            statElements.days.textContent = `${diffDays} Days`;
        } else {
            siteDatas = await window.DB.getAllSiteData();
            statElements.days.textContent = '-';
        }
    } else if (!jobNo) {
        siteDatas = await window.DB.getAllSiteData();
    }

    if (statElements.rfi) statElements.rfi.textContent = siteDatas.reduce((sum, d) => sum + (d.rfiLog || []).filter(r => r.status !== 'Approved' && r.status !== 'Closed').length, 0);
    if (statElements.mat) statElements.mat.textContent = siteDatas.reduce((sum, d) => sum + (d.materialLog || []).filter(m => m.status === 'Submitted' || m.status === 'Revise & Resubmit').length, 0);

    const totalProgress = siteDatas.reduce((sum, d) => sum + (d.progress || 0), 0);
    if (statElements.progress) statElements.progress.textContent = (siteDatas.length > 0) ? `${Math.round(totalProgress / siteDatas.length)}%` : '0%';

    if (statElements.tasks) statElements.tasks.textContent = '-'; 
    if (statElements.bulletins) statElements.bulletins.textContent = '-'; 

    // Expiry count is always calculated, filtered by jobNo if provided
    let allFiles = await window.DB.getAllFiles();
    if (jobNo) {
        allFiles = allFiles.filter(f => f.jobNo === jobNo || f.source === 'master');
    }

    const today = new Date();
    const thirtyDaysFromNow = new Date(new Date().setDate(today.getDate() + 30));
    const expiringCount = allFiles.filter(f => {
        if (!f.expiryDate) return false;
        const expiryDate = new Date(f.expiryDate);
        return expiryDate >= today && expiryDate <= thirtyDaysFromNow;
    }).length;

    if (statElements.expiry) statElements.expiry.textContent = expiringCount;
}
async function updateDashboardStatsxxx(jobNo = null) {
    const statElements = {
        rfi: document.getElementById('stat-rfi-pending'), mat: document.getElementById('stat-mat-pending'),
        progress: document.getElementById('stat-work-progress'), tasks: document.getElementById('stat-tasks-comp'),
        bulletins: document.getElementById('stat-bulletins'), days: document.getElementById('stat-days-active'),
        expiry: document.getElementById('stat-expiry'),
    };
    let siteDatas = [];
    if (jobNo) {
        const project = await window.DB.getProject(jobNo);
        const siteData = await window.DB.getSiteData(jobNo);
        statElements.rfi.textContent = (siteData.rfiLog || []).filter(r => r.status !== 'Approved' && r.status !== 'Closed').length;
        statElements.mat.textContent = (siteData.materialLog || []).filter(m => m.status === 'Submitted' || m.status === 'Revise & Resubmit').length;
        statElements.progress.textContent = `${siteData.progress || 0}%`;
        const tasks = await getProjectSchedule(project, siteData);
        statElements.tasks.textContent = tasks.filter(t => new Date(t.end) < new Date()).length;
        const startStr = project.agreementDate || siteData.startDate || new Date().toISOString();
        const diffDays = Math.ceil(Math.abs(new Date() - new Date(startStr)) / (1000 * 60 * 60 * 24));
        statElements.days.textContent = `${diffDays} Days`;
    } else {
        // Global view - reset or aggregate
        statElements.rfi.textContent = '-';
        statElements.mat.textContent = '-';
        statElements.progress.textContent = '-';
        statElements.tasks.textContent = '-';
        statElements.days.textContent = '-';
    }

    // Expiry count is always calculated, filtered by jobNo if provided
    let allFiles = await window.DB.getAllFiles();
    if (jobNo) {
        allFiles = allFiles.filter(f => f.jobNo === jobNo || f.source === 'master');
    }

    const today = new Date();
    const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
    const expiringCount = allFiles.filter(f => {
        if (!f.expiryDate) return false;
        const expiryDate = new Date(f.expiryDate);
        return expiryDate >= today && expiryDate <= thirtyDaysFromNow;
    }).length;

    statElements.expiry.textContent = expiringCount;
}
async function updateDashboardStatsxx(jobNo) {
    const statElements = {
        rfi: document.getElementById('stat-rfi-pending'),
        mat: document.getElementById('stat-mat-pending'),
        progress: document.getElementById('stat-work-progress'),
        tasks: document.getElementById('stat-tasks-comp'),
        bulletins: document.getElementById('stat-bulletins'),
        days: document.getElementById('stat-days-active'),
        expiry: document.getElementById('stat-expiry'),
    };
    if (jobNo) return;
    const project = await window.DB.getProject(jobNo);
    const siteData = await window.DB.getSiteData(jobNo);
    document.getElementById('stat-rfi-pending').textContent = (siteData.rfiLog || []).filter(r => r.status !== 'Approved' && r.status !== 'Closed').length;
    document.getElementById('stat-mat-pending').textContent = (siteData.materialLog || []).filter(m => m.status === 'Submitted' || m.status === 'Revise & Resubmit').length;
    document.getElementById('stat-work-progress').textContent = (siteData.progress || 0) + '%';
    const tasks = await getProjectSchedule(project, siteData);
    const completedTasks = tasks.filter(t => new Date(t.end) < new Date()).length;
    document.getElementById('stat-tasks-comp').textContent = completedTasks;
    //const project = await window.DB.getProject(jobNo);
    const startStr = project.agreementDate || siteData.startDate || new Date().toISOString();
    const startDate = new Date(startStr);
    const diffTime = Math.abs(new Date() - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    document.getElementById('stat-days-active').textContent = diffDays + ' Days';
}
function changeMonth(offset) {
    AppState.calendarDate.setMonth(AppState.calendarDate.getMonth() + offset);
    renderCalendar();
}
//currentJobNo
// --- CALENDAR LOGIC ---

async function renderCalendar() {
    DOMElements.monthYearDisplay.textContent = AppState.calendarDate.toLocaleString('default', { month: 'long', year: 'numeric' });
    const grid = DOMElements.calendarGridBody;
    grid.innerHTML = '';
    const allEvents = {};

    const addEvent = (date, type, text, color = null, momIndex = null, jobNo = null) => {
        const dateKey = new Date(date).toDateString();
        if (!allEvents[dateKey]) allEvents[dateKey] = [];
        if (!allEvents[dateKey].some(e => e.type === type && e.text === text && e.jobNo === jobNo)) {
            allEvents[dateKey].push({ type, text, color, momIndex, jobNo });
        }
    };

    const allHolidays = await window.DB.getAllHolidays();
    allHolidays.forEach(holiday => addEvent(holiday.date, 'holiday', holiday.name));
    const allStaffLeaves = await DB.getAll('staffLeaves');
    allStaffLeaves.forEach(leave => {
        let currentDate = new Date(leave.startDate + 'T00:00:00');
        const endDate = new Date(leave.endDate + 'T00:00:00');
        while (currentDate <= endDate) {
            addEvent(currentDate, 'leave', `On Leave: ${leave.staffName}`);
            currentDate.setDate(currentDate.getDate() + 1);
        }
    });

    const projectsToScan = AppState.currentJobNo ? [AppState.currentJobNo] : (await DB.getAllProjects()).map(p => p.jobNo);

    for (const jobNo of projectsToScan) {
        const project = await window.DB.getProject(jobNo);
        const siteData = await window.DB.getSiteData(jobNo);
        if (!siteData) continue;

        const color = AppState.currentJobNo ? null : getProjectColor(jobNo);
        const prefix = AppState.currentJobNo ? '' : `${jobNo}: `;

        (siteData.statusLog || []).forEach(log => addEvent(log.date, 'status', `${prefix}Status: ${log.status}`, color));
        (siteData.mom || []).forEach((mom, index) => addEvent(mom.date, 'mom', `${prefix}MoM: Ref ${mom.ref || 'N/A'}`, color, index, jobNo));
        /*   (siteData.nocLog || []).forEach(noc => addEvent(noc.submissionDate, 'noc', `${prefix}NOC: ${noc.name}`, '#6f42c1'));
        //if (project.projectType === 'Villa') {
            const dynamicSchedule = await getProjectSchedule(project, siteData);
            dynamicSchedule.forEach(task => {
                const start = new Date(task.start + 'T00:00:00');
                const end = new Date(task.end + 'T00:00:00');
                if (isNaN(start.getTime()) || isNaN(end.getTime())) return;
                
                for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                    addEvent(d, 'gantt-task', `${prefix}${task.name}`, color);
                }
            });
        //} */
        (siteData.nocLog || []).forEach(noc => addEvent(noc.submissionDate, 'noc', `${prefix}NOC: ${noc.name}`, '#6f42c1'));

        const schedule = await getProjectSchedule(project, siteData);
        schedule.forEach(task => {
            const start = new Date(task.start + 'T00:00:00');
            const end = new Date(task.end + 'T00:00:00');
            if (isNaN(start.getTime()) || isNaN(end.getTime())) return;

            for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                addEvent(d, 'gantt-task', `${prefix}${task.name}`, color);
            }
        });
    }

    const year = AppState.calendarDate.getFullYear(), month = AppState.calendarDate.getMonth();
    const startDayOfWeek = new Date(year, month, 1).getDay();
    const currentDay = new Date(year, month, 1 - startDayOfWeek);
    for (let i = 0; i < 42; i++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        const dayKey = currentDay.toDateString();
        if (currentDay.getMonth() !== month) dayCell.classList.add('other-month');
        dayCell.innerHTML = `<div class="day-number">${currentDay.getDate()}</div><div class="day-events"></div>`;
        const eventsContainer = dayCell.querySelector('.day-events');
        if (allEvents[dayKey]) {
            allEvents[dayKey].sort((a, b) => a.type === 'holiday' ? -1 : 1).forEach(event => {
                const eventEl = document.createElement('span');
                eventEl.className = `${event.type.includes('gantt') ? 'event-bar' : 'event-dot'} ${event.type}`;
                eventEl.textContent = event.text;
                eventEl.title = event.text;
                if (event.color) eventEl.style.backgroundColor = event.color;
                if (event.type === 'mom' && event.momIndex !== null) {
                    eventEl.dataset.momIndex = event.momIndex;
                    eventEl.dataset.jobNo = event.jobNo;
                    eventEl.classList.add('clickable-event');
                }
                eventsContainer.appendChild(eventEl);
            });
        }
        grid.appendChild(dayCell);
        currentDay.setDate(currentDay.getDate() + 1);
    }
}








async function handleCreateProjectHierarchy() {
    if (!window.DriveManager) {
        console.warn('DriveManager is not initialized.');
        return alert("OneDrive features are currently unavailable. Please check your connection or try again later.");
    }
    const jobNo = AppState.currentJobNo;
    if (!jobNo) return alert("Select project");
    const project = await window.DB.getProject(jobNo);
    try {
        await window.DriveManager.initializeProjectHierarchy(project); // Uses standard logic from erp_hierarchy.js
        alert("OneDrive folders initialized.");
    } catch (e) {
        console.error("Initialization failed:", e);
        alert("Failed to initialize folders: " + e.message);
    }
}
async function renderCalendarxxx() {
    DOMElements.monthYearDisplay.textContent = AppState.calendarDate.toLocaleString('default', { month: 'long', year: 'numeric' });

    const grid = DOMElements.calendarGridBody;
    grid.innerHTML = '';
    const allEvents = {};

    const addEvent = (date, type, text, color = null, momIndex = null, jobNo = null) => {
        const dateKey = new Date(date).toDateString();
        if (!allEvents[dateKey]) allEvents[dateKey] = [];
        if (!allEvents[dateKey].some(e => e.type === type && e.text === text && e.jobNo === jobNo)) {
            allEvents[dateKey].push({ type, text, color, momIndex, jobNo });
        }
    };

    const allHolidays = await window.DB.getAllHolidays();
    allHolidays.forEach(holiday => addEvent(holiday.date, 'holiday', holiday.name));
    const allStaffLeaves = await DB.getAll('staffLeaves');
    allStaffLeaves.forEach(leave => {
        let currentDate = new Date(leave.startDate + 'T00:00:00');
        const endDate = new Date(leave.endDate + 'T00:00:00');
        while (currentDate <= endDate) {
            addEvent(currentDate, 'leave', `On Leave: ${leave.staffName}`);
            currentDate.setDate(currentDate.getDate() + 1);
        }
    });

    const projectsToScan = AppState.currentJobNo ? [AppState.currentJobNo] : (await DB.getAllProjects()).map(p => p.jobNo);
    for (const jobNo of projectsToScan) {
        const project = await window.DB.getProject(jobNo);
        const siteData = await window.DB.getSiteData(jobNo);
        if (!siteData) continue;

        const color = AppState.currentJobNo ? null : getProjectColor(jobNo);
        const prefix = AppState.currentJobNo ? '' : `${jobNo}: `;

        (siteData.statusLog || []).forEach(log => addEvent(log.date, 'status', `${prefix}Status: ${log.status}`, color));
        (siteData.mom || []).forEach((mom, index) => addEvent(mom.date, 'mom', `${prefix}MoM: Ref ${mom.ref || 'N/A'}`, color, index, jobNo));

        // FIX [8]: Ensure calendar tasks are rendered from schedule
        if (project.projectType === 'Villa') {
            const dynamicSchedule = await getProjectSchedule(project, siteData);
            dynamicSchedule.forEach(task => {
                const start = new Date(task.start + 'T00:00:00');
                const end = new Date(task.end + 'T00:00:00');
                if (isNaN(start.getTime()) || isNaN(end.getTime())) return;

                for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
                    addEvent(d, 'gantt-task', `${prefix}${task.name}`, color);
                }
            });
        }
    }

    const year = AppState.calendarDate.getFullYear(), month = AppState.calendarDate.getMonth();
    const startDayOfWeek = new Date(year, month, 1).getDay();
    const currentDay = new Date(year, month, 1 - startDayOfWeek);
    for (let i = 0; i < 42; i++) {
        const dayCell = document.createElement('div');
        dayCell.className = 'calendar-day';
        const dayKey = currentDay.toDateString();
        if (currentDay.getMonth() !== month) dayCell.classList.add('other-month');
        dayCell.innerHTML = `<div class="day-number">${currentDay.getDate()}</div><div class="day-events"></div>`;
        const eventsContainer = dayCell.querySelector('.day-events');
        if (allEvents[dayKey]) {
            allEvents[dayKey].sort((a, b) => a.type === 'holiday' ? -1 : 1).forEach(event => {
                const eventEl = document.createElement('span');
                eventEl.className = `${event.type.includes('gantt') ? 'event-bar' : 'event-dot'} ${event.type}`;
                eventEl.textContent = event.text;
                eventEl.title = event.text;
                if (event.color) eventEl.style.backgroundColor = event.color;
                if (event.type === 'mom' && event.momIndex !== null) {
                    eventEl.dataset.momIndex = event.momIndex;
                    eventEl.dataset.jobNo = event.jobNo;
                    eventEl.classList.add('clickable-event');
                }
                eventsContainer.appendChild(eventEl);
            });
        }
        grid.appendChild(dayCell);
        currentDay.setDate(currentDay.getDate() + 1);
    }
}

async function populateHolidayCountries() {
    const select = DOMElements.holidayCountrySelect;
    if (!select) return;
    try {
        const response = await fetch('https://date.nager.at/api/v3/AvailableCountries');
        if (!response.ok) throw new Error('Failed to fetch countries');
        const countries = await response.json();
        select.innerHTML = countries.map(c => `<option value="${c.countryCode}">${c.name}</option>`).join('');
        select.value = 'AE';
    } catch (error) {
        console.error('Could not load holiday countries:', error);
        select.innerHTML = '<option value="AE">United Arab Emirates</option>';
    }
}

async function handleLoadHolidays() {
    alert("Loading holidays...");
}
function getProjectColor(jobNo) {
    let hash = 0;
    for (let i = 0; i < jobNo.length; i++) {
        hash = jobNo.charCodeAt(i) + ((hash << 5) - hash);
    }
    let color = '#';
    for (let i = 0; i < 3; i++) {
        const value = (hash >> (i * 8)) & 0xFF;
        color += ('00' + (value % 200).toString(16)).substr(-2);
    }
    return color;
}

// --- FIX [11]: FILE PREVIEW HANDLER ---
// --- ANNOTATION & COMMENTING STATE ---
let annotationState = {
    isDrawing: false,
    currentTool: 'marker',
    currentColor: '#ff0000',
    currentFile: null,
    annotations: [],
    context: null
};

async function handleFilePreviewClick(e) {
    // Guard against being called with a non-event (e.g., raw file ID)
    if (!e || !e.target) {
        // If called with a raw file ID, delegate to the direct handler
        if (typeof e === 'number' || typeof e === 'string') {
            return openFilePreviewById(e);
        }
        return;
    }
    const container = e.target.closest('.thumbnail-container');
    if (!container || !container.dataset.fileId) return;

    const fileId = parseInt(container.dataset.fileId);
    return openFilePreviewById(fileId);
}

async function openFilePreviewById(fileId) {
    const id = typeof fileId === 'string' ? parseInt(fileId) : fileId;
    const file = await window.DB.getFileById(id);
    if (!file) {
        alert("File data not found.");
        return;
    }

    annotationState.currentFile = file;
    DOMElements.filePreviewTitle.textContent = file.name;
    DOMElements.filePreviewImage.style.display = 'none';
    DOMElements.filePreviewEmbed.style.display = 'none';
    DOMElements.filePreviewInfo.style.display = 'none';
    DOMElements.annotationTools.style.display = 'none';
    DOMElements.annotationCanvas.style.display = 'none';

    if (file.fileType.startsWith('image/')) {
        DOMElements.filePreviewImage.src = file.dataUrl;
        DOMElements.filePreviewImage.style.display = 'block';
        DOMElements.annotationTools.style.display = 'flex';
        DOMElements.annotationCanvas.style.display = 'block';
        
        // Wait for image to load to set canvas size
        DOMElements.filePreviewImage.onload = () => {
            initAnnotationCanvas(file);
        };
    } else if (file.fileType === 'application/pdf') {
        DOMElements.filePreviewEmbed.src = file.dataUrl;
        DOMElements.filePreviewEmbed.style.display = 'block';
    } else {
        DOMElements.filePreviewInfo.style.display = 'block';
    }

    // Load existing comments
    renderFileComments(file.comments || []);

    DOMElements.fileDownloadBtn.href = file.dataUrl;
    DOMElements.fileDownloadBtn.download = file.name;
    DOMElements.filePreviewModal.style.display = 'flex';
}

async function handleFileDelete(e) {
    if (!confirm("Are you sure you want to delete this file?")) return;
    const fileId = parseInt(e.target.dataset.id);
    await window.DB.deleteFile(fileId);
    if (AppState.currentJobNo) {
        // Trigger generic update logic to refresh current tab's galleries
        const activeTab = document.querySelector('.tab-button.active')?.dataset.tab;
        if (activeTab) {
            AppContext.onUpdate(activeTab);
            // Specialist handling for 'documents' tab categories
            if (activeTab === 'documents') {
                AppContext.onUpdate('project-docs');
                AppContext.onUpdate('tender-docs');
            }
        }
    }
}

function initAnnotationCanvas(file) {
    const canvas = DOMElements.annotationCanvas;
    const img = DOMElements.filePreviewImage;
    canvas.width = img.clientWidth;
    canvas.height = img.clientHeight;
    annotationState.context = canvas.getContext('2d');
    
    // Load existing annotations
    annotationState.annotations = file.annotations || [];
    redrawAnnotations();
    
    // Setup drawing listeners
    canvas.onmousedown = startDrawing;
    canvas.onmousemove = draw;
    canvas.onmouseup = stopDrawing;
    canvas.onmouseout = stopDrawing;
}

function startDrawing(e) {
    if (annotationState.currentTool === 'clear') return;
    annotationState.isDrawing = true;
    const { offsetX, offsetY } = e;
    
    if (annotationState.currentTool === 'marker') {
        annotationState.annotations.push({
            type: 'marker',
            color: DOMElements.annColor.value,
            points: [{ x: offsetX, y: offsetY }]
        });
    } else if (annotationState.currentTool === 'text') {
        const text = prompt("Enter note text:");
        if (text) {
            annotationState.annotations.push({
                type: 'text',
                color: DOMElements.annColor.value,
                text: text,
                x: offsetX,
                y: offsetY
            });
            redrawAnnotations();
        }
        annotationState.isDrawing = false;
    }
}

function draw(e) {
    if (!annotationState.isDrawing || annotationState.currentTool !== 'marker') return;
    const { offsetX, offsetY } = e;
    const currentAnnotation = annotationState.annotations[annotationState.annotations.length - 1];
    currentAnnotation.points.push({ x: offsetX, y: offsetY });
    redrawAnnotations();
}

function stopDrawing() {
    annotationState.isDrawing = false;
}

function redrawAnnotations() {
    const ctx = annotationState.context;
    if (!ctx) return;
    ctx.clearRect(0, 0, DOMElements.annotationCanvas.width, DOMElements.annotationCanvas.height);
    
    annotationState.annotations.forEach(ann => {
        ctx.strokeStyle = ann.color;
        ctx.fillStyle = ann.color;
        ctx.lineWidth = 3;
        
        if (ann.type === 'marker') {
            ctx.beginPath();
            ctx.moveTo(ann.points[0].x, ann.points[0].y);
            ann.points.forEach(p => ctx.lineTo(p.x, p.y));
            ctx.stroke();
        } else if (ann.type === 'text') {
            ctx.font = '16px Arial';
            ctx.fillText(ann.text, ann.x, ann.y);
        }
    });
}

function renderFileComments(comments) {
    const list = DOMElements.fileCommentsList;
    if (!comments || comments.length === 0) {
        list.innerHTML = '<p style="color: #999; font-style: italic; text-align: center;">No comments yet.</p>';
        return;
    }
    list.innerHTML = comments.map(c => `
        <div class="comment-item">
            <div class="comment-meta">${c.author} • ${new Date(c.timestamp).toLocaleString()}</div>
            <div class="comment-text">${c.text}</div>
        </div>
    `).join('');
    list.scrollTop = list.scrollHeight;
}

async function handleAddComment() {
    const text = DOMElements.fileCommentInput.value.trim();
    if (!text || !annotationState.currentFile) return;
    
    const comment = {
        text,
        author: AppState.currentUserRole || 'User',
        timestamp: new Date().toISOString()
    };
    
    annotationState.currentFile.comments = annotationState.currentFile.comments || [];
    annotationState.currentFile.comments.push(comment);
    
    renderFileComments(annotationState.currentFile.comments);
    DOMElements.fileCommentInput.value = '';
}

async function saveAllAnnotations() {
    if (!annotationState.currentFile) return;
    
    annotationState.currentFile.annotations = annotationState.annotations;
    await window.DB.updateFile(annotationState.currentFile);
    alert("Annotations and comments saved.");
}


// --- FIX [4]: NOC TRACKER FUNCTIONS ---
async function renderNocLog(jobNo, searchTerm = '') {
    const container = document.getElementById('noc-log-list');
    if (!container) return;
    container.innerHTML = '';
    const siteData = await window.DB.getSiteData(jobNo);
    let nocLog = (siteData && siteData.nocLog) ? siteData.nocLog : [];
    
    const showArchivedChecked = document.getElementById('noc-show-archived')?.checked || false;
    nocLog = nocLog.filter(noc => showArchivedChecked || !noc.archived);
    if (searchTerm) {
        const lowerSearchTerm = searchTerm.toLowerCase();
        nocLog = nocLog.filter(noc =>
            (noc.name && noc.name.toLowerCase().includes(lowerSearchTerm)) ||
            (noc.authority && noc.authority.toLowerCase().includes(lowerSearchTerm)) ||
            (noc.status && noc.status.toLowerCase().includes(lowerSearchTerm))
        );
    }
    if (nocLog.length === 0) {
        container.innerHTML = '<p>No NOCs are being tracked for this project.</p>';
        return;
    }

    let tableHtml = `<table class="mom-table"><thead><tr><th>NOC/Permit</th><th>Authority</th><th>Submission Date</th><th>Status</th><th>Attachment</th><th>Action</th></tr></thead><tbody>`;
    for (const noc of nocLog) {
        let attachmentLink = 'No file';
        if (noc.fileId) {
            const file = await window.DB.getFileById(noc.fileId);
            if (file) attachmentLink = `<a href="${file.dataUrl}" download="${file.name}">Download</a>`;
        }
        tableHtml += `
            <tr>
                <td>${noc.name}</td>
                <td>${noc.authority}</td>
                <td>${noc.submissionDate}</td>
                <td>
                    <select class="noc-status-select" data-noc-id="${noc.id}">
                        <option value="Pending" ${noc.status === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="Approved" ${noc.status === 'Approved' ? 'selected' : ''}>Approved</option>
                        <option value="Rejected" ${noc.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
                        <option value="Resubmitted" ${noc.status === 'Resubmitted' ? 'selected' : ''}>Resubmitted</option>
                    </select>
                </td>
                <td>${attachmentLink}</td>
                <td><button class="secondary-button small-button archive-noc-btn" data-noc-id="${noc.id}">${noc.archived ? 'Unarchive' : 'Archive'}</button></td>
            </tr>`;
    }
    tableHtml += `</tbody></table>`;
    container.innerHTML = tableHtml;
    
    container.querySelectorAll('.archive-noc-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const nocId = e.target.dataset.nocId;
            const item = siteData.nocLog.find(n => n.id === nocId);
            if (item) {
                item.archived = !item.archived;
                await window.DB.putSiteData(siteData);
                await renderNocLog(jobNo, document.getElementById('noc-search-input')?.value || '');
            }
        });
    });
}

async function handleAddNoc() {
    const jobNo = AppState.currentJobNo;
    if (!jobNo) return;

    const name = document.getElementById('noc-name').value.trim();
    const authority = document.getElementById('noc-authority').value.trim();
    const fileInput = document.getElementById('noc-file-upload');

    if (!name || !authority) {
        alert("Please provide both NOC Name and Authority.");
        return;
    }

    let fileId = null;
    if (fileInput.files[0]) {
        const file = fileInput.files[0];
        const dataUrl = await new Promise(resolve => {
            const reader = new FileReader();
            reader.onload = e => resolve(e.target.result);
            reader.readAsDataURL(file);
        });
        const fileRecord = { jobNo, source: 'site', type: 'noc_attachment', name: file.name, fileType: file.type, dataUrl, timestamp: new Date().toISOString() };
        fileId = await window.DB.addFile(fileRecord);
    }

    const siteData = await window.DB.getSiteData(jobNo);
    if (!siteData.nocLog) siteData.nocLog = [];
    siteData.nocLog.push({
        id: `NOC-${Date.now()}`,
        name,
        authority,
        fileId,
        submissionDate: new Date().toISOString().split('T')[0],
        status: 'Pending'
    });

    await window.DB.putSiteData(siteData);
    await renderNocLog(jobNo);
    await renderCalendar(); // Refresh calendar to show new NOC date

    const sendEmailChecked = document.getElementById('noc-send-email')?.checked;
    if (sendEmailChecked && window.emailClient) {
        try {
            const project = await window.DB.getProject(jobNo);
            const emails = [project.pmEmail, project.clientEmail, project.strEngEmail, project.mepEngEmail, project.contractorEmail].filter(e => e).join(', ');
            if (emails) {
                const emailBody = `A new NOC/Permit has been generated or updated for Project: ${jobNo}\n\nNOC Name: ${name}\nAuthority: ${authority}\nStatus: Pending\nDate: ${new Date().toISOString().split('T')[0]}\n\nPlease login to the ERP system to review.`;
                const emailAttachments = [];
                if (fileInput.files[0]) {
                    const file = fileInput.files[0];
                    const dataUrl = await new Promise(resolve => {
                        const reader = new FileReader();
                        reader.onload = e => resolve(e.target.result);
                        reader.readAsDataURL(file);
                    });
                    emailAttachments.push({ name: file.name, type: file.type, dataUrl: dataUrl });
                }
                await window.emailClient.sendDirect(emails, `NEW NOC/PERMIT: ${name} (${authority})`, emailBody, emailAttachments);
            }
        } catch (err) {
            console.error("Failed to send NOC notification email:", err);
        }
    }
    const emailCheckbox = document.getElementById('noc-send-email');
    if (emailCheckbox) emailCheckbox.checked = false;

    // Clear inputs
    document.getElementById('noc-name').value = '';
    document.getElementById('noc-authority').value = '';
    fileInput.value = '';
}

async function handleNocStatusChange(e) {
    if (!e.target.classList.contains('noc-status-select')) return;

    const jobNo = AppState.currentJobNo;
    const nocId = e.target.dataset.nocId;
    const newStatus = e.target.value;

    const siteData = await window.DB.getSiteData(jobNo);
    const nocItem = siteData.nocLog?.find(n => n.id === nocId);

    if (nocItem) {
        nocItem.status = newStatus;
        await window.DB.putSiteData(siteData);
        alert(`NOC status updated to ${newStatus}.`);
    }
}
async function handleReportButtonClick(e) {
    const button = e.target.closest('[data-module]');
    if (!button) return;

    const moduleName = button.dataset.module;
    const jobNo = AppState.currentJobNo;
    if (!jobNo) return alert("Please select a project to generate a report.");

    const siteData = await window.DB.getSiteData(jobNo);
    const project = await window.DB.getProject(jobNo);
    let htmlContent = '';
    let reportTitle = 'Report';

    switch (moduleName) {
        case 'rfi':
            reportTitle = `RFI Log Report - ${jobNo}`;
            htmlContent = ReportingModule.generateRfiReportHtml(siteData.rfiLog);
            break;
        case 'materials':
            reportTitle = `Material Submittal Report - ${jobNo}`;
            htmlContent = ReportingModule.generateMaterialsReportHtml(siteData.materialLog);
            break;
        case 'mom':
            reportTitle = `Minutes of Meeting Report - ${jobNo}`;
            htmlContent = ReportingModule.generateMomReportHtml(siteData.mom);
            break;
        case 'vendor-management':
            reportTitle = `Assigned Vendors Report - ${jobNo}`;
            htmlContent = ReportingModule.generateVendorManagementReportHtml(siteData.selectedVendors);
            break;
        case 'boq':
            reportTitle = `BOQ Report - ${jobNo}`;
            // This needs a specific generator
            // For now, let's create a placeholder or a simple table
            //htmlContent = `<p>BOQ Report generation placeholder.</p>`;
            htmlContent = ReportingModule.generateBoqReportHtml(siteData.boq); // New function
            break;
        case 'budget':
            reportTitle = `Project Budget Report - ${jobNo}`;
            const bData = await BudgetModule.calculate(jobNo);
            htmlContent = ReportingModule.generateBudgetReportHtml(
                jobNo, bData.project, bData.siteData, 
                bData.tenderValue, bData.variations, bData.psItems, 
                bData.revisedContractValue, bData.totalPaid, bData.balance, 
                bData.paymentsByCategory
            );
            break;
        case 'long-lead':
            reportTitle = `Long Lead Items Report - ${jobNo}`;
            // Refactored to get data from the module itself
            //const project = await window.DB.getProject(jobNo);
            const schedule = await getProjectSchedule(project, siteData);
            const longLeadItems = LongLeadModule.getReportData(schedule, siteData.boq, siteData.longLeadLog);
            htmlContent = ReportingModule.generateLongLeadReportHtml(longLeadItems);
            break;
        case 'noc':
            reportTitle = `NOC & Permit Report - ${jobNo}`;
            htmlContent = ReportingModule.generateNocReportHtml(siteData.nocLog);
            break;
        case 'bulletin':
            reportTitle = `Site Bulletin Report - ${jobNo}`;
            const bulletins = (await window.DB.getBulletinItems()).filter(b => b.jobNo === jobNo);
            htmlContent = ReportingModule.generateBulletinReportHtml(bulletins);
            break;
        // New Report Cases
        case 'snag-list':
            reportTitle = `Snag List Report - ${jobNo}`;
            htmlContent = ReportingModule.generateSnagListReportHtml(siteData.snagList);
            break;
        case 'payment-list':
            reportTitle = `Payment Report - ${jobNo}`;
            const masterInvoices = (await window.DB.getProject(jobNo)).invoices || [];
            //htmlContent = ReportingModule.generatePaymentReportHtml(masterInvoices, siteData.paymentLog);
            htmlContent = ReportingModule.generatePaymentReportHtml(project.invoices || [], siteData.paymentLog);
            break;
        case 'inventory':
            reportTitle = `Inventory & Warranty Report - ${jobNo}`;
            htmlContent = ReportingModule.generateInventoryReportHtml(siteData.inventoryLog);
            break;
    }

    ReportingModule.showReportModal(reportTitle, htmlContent);
}
async function handleProjectUpload() {
    if (!AppState.currentJobNo) return alert("Please select a project first.");

    const name = DOMElements.projUploadDocNameInput.value.trim();
    const docDate = document.getElementById('proj-upload-doc-date')?.value;
    const expiry = DOMElements.projUploadExpiryDate.value;
    const file = DOMElements.projUploadFileInput.files[0];

    if (!name || !file) {
        return alert("Document Description and a File are required.");
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
        const fileData = {
            jobNo: AppState.currentJobNo,
            source: 'site',
            type: 'project_upload', // Differentiate from other site docs
            name: `${name} (${file.name})`,
            fileType: file.type,
            dataUrl: e.target.result,
            timestamp: new Date().toISOString(),
            docDate: docDate || new Date().toISOString().split('T')[0]
        };
        if (expiry) {
            fileData.expiryDate = expiry;
        }

        await window.DB.addFile(fileData);
        // Refresh with cumulative view
        await renderFileGallery(DOMElements.projectUploadsGallery, 'site', 'cumulative', true);
        await updateDashboardStats(AppState.currentJobNo);

        // Reset inputs
        DOMElements.projUploadDocNameInput.value = '';
        if (document.getElementById('proj-upload-doc-date')) document.getElementById('proj-upload-doc-date').value = '';
        DOMElements.projUploadExpiryDate.value = '';
        DOMElements.projUploadFileInput.value = '';

        alert("Project document uploaded successfully.");
    };
    reader.readAsDataURL(file);
}

async function handleMosUpload() {
    if (!AppState.currentJobNo) return alert("Please select a project first.");

    const name = DOMElements.mosUploadName.value.trim();
    const docDate = DOMElements.mosUploadDate.value;
    const expiry = DOMElements.mosUploadExpiry.value;
    const fileInput = DOMElements.mosFileInput;
    const file = fileInput.files[0];

    if (!name || !file) {
        return alert("Please provide a Title/Description and select a File.");
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
        const fileData = {
            jobNo: AppState.currentJobNo,
            source: 'site',
            type: 'method_statement',
            name: `${name} (${file.name})`,
            fileType: file.type,
            dataUrl: e.target.result,
            timestamp: new Date().toISOString(),
            docDate: docDate || new Date().toISOString().split('T')[0]
        };
        if (expiry) {
            fileData.expiryDate = expiry;
        }

        await window.DB.addFile(fileData);
        // Refresh MoS Gallery
        await MosModule.render(AppState.currentJobNo);
        await updateDashboardStats(AppState.currentJobNo);

        // Reset inputs
        DOMElements.mosUploadName.value = '';
        DOMElements.mosUploadDate.value = new Date().toISOString().split('T')[0];
        DOMElements.mosUploadExpiry.value = '';
        fileInput.value = '';

        alert("Method of Statement uploaded successfully.");
    };
    reader.readAsDataURL(file);
}

async function handleMomTabUpload() {
    if (!AppState.currentJobNo) return alert("Please select a project first.");

    const name = DOMElements.momUploadDocName.value.trim();
    const docDate = DOMElements.momUploadDocDate.value;
    const expiry = DOMElements.momUploadExpiryDate.value;
    const file = DOMElements.momTabFileInput.files[0];

    if (!name || !file) {
        return alert("Document Description and a File are required.");
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
        const fileData = {
            jobNo: AppState.currentJobNo,
            source: 'site',
            type: 'mom_attachment',
            name: `${name} (${file.name})`,
            fileType: file.type,
            dataUrl: e.target.result,
            timestamp: new Date().toISOString(),
            docDate: docDate || new Date().toISOString().split('T')[0]
        };
        if (expiry) {
            fileData.expiryDate = expiry;
        }

        await window.DB.addFile(fileData);
        // Refresh gallery
        await renderFileGallery(DOMElements.momAttachmentGalleryTab, 'site', 'mom_attachment', true);
        await updateDashboardStats(AppState.currentJobNo);

        // Reset inputs
        DOMElements.momUploadDocName.value = '';
        DOMElements.momUploadDocDate.value = '';
        DOMElements.momUploadExpiryDate.value = '';
        DOMElements.momTabFileInput.value = '';

        alert("MoM document uploaded successfully.");
    };
    reader.readAsText(file);
}

// --- BOQ SCHEDULE DOCS RENDERER ---
async function renderBoqScheduleDocs() {
    const container = document.getElementById('boq-schedule-docs-container');
    if (!container) return;
    
    container.innerHTML = `
        <div class="boq-schedule-docs">
            <div class="doc-header">
                <h3><i class="fas fa-file-invoice"></i> BOQ Automated Scheduling Center</h3>
                <p>Convert your Bill of Quantities into a working project schedule using international productivity standards.</p>
            </div>
            
            <div class="doc-grid">
                <div class="doc-section">
                    <h4><i class="fas fa-magic"></i> Step 1: Auto-Map</h4>
                    <p>Matches each BOQ item (e.g., '100mm Blockwork') to a trade-specific productivity rate from the built-in database (200+ items).</p>
                    <button class="primary-button" id="open-productivity-mapping-btn">View Mapping Panel</button>
                </div>
                
                <div class="doc-section">
                    <h4><i class="fas fa-calculator"></i> Step 2: Duration Analysis</h4>
                    <p>Calculates required man-days based on Qty × Production Rate. Factors in crew sizes and scenario-based efficiencies (Slow, Average, Fast).</p>
                </div>
                
                <div class="doc-section highlight">
                    <h4><i class="fas fa-calendar-check"></i> Step 3: Generate Schedule</h4>
                    <p>Creates a full task list with durations and auto-sequenced logic (Finish-to-Start links) for instant import into the project calendar.</p>
                    <button class="primary-button" id="open-sch-preview-btn">Launch Schedule Preview</button>
                </div>
            </div>
            <div class="doc-footer" style="margin-top:20px; padding:15px; background:rgba(255,255,255,0.05); border-radius:8px;">
                <p><strong>Note:</strong> This module uses the 2024 International Productivity Standards for Building Construction. You can manually override any auto-calculated duration in the mapping panel.</p>
            </div>
        </div>
    `;

    const previewBtn = container.querySelector('#open-sch-preview-btn');
    if (previewBtn) {
        previewBtn.onclick = () => {
            if (window.SchFromBoq) {
                window.SchFromBoq.previewModal(AppState.currentJobNo);
            } else {
                alert("Scheduling engine not loaded.");
            }
        };
    }

    const mappingBtn = container.querySelector('#open-productivity-mapping-btn');
    if (mappingBtn) {
        mappingBtn.onclick = () => AppContext.onUpdate('productivity');
    }
}

// --- UTILITY: Simple XML to JSON converter for project import ---
function xmlNodeToJson(node) {
    if (node.nodeType === 3) { const t = node.textContent.trim(); return t || null; }
    const obj = {};
    if (node.attributes) [...node.attributes].forEach(attr => { obj[attr.name] = attr.value; });
    [...node.childNodes].forEach(child => {
        if (child.nodeType === 3) { const t = child.textContent.trim(); if (t) obj['_text'] = t; return; }
        const key = child.nodeName;
        const val = xmlNodeToJson(child);
        if (obj[key] !== undefined) { if (!Array.isArray(obj[key])) obj[key] = [obj[key]]; obj[key].push(val); } else { obj[key] = val; }
    });
    if (Object.keys(obj).length === 1 && obj._text !== undefined) return obj._text;
    return obj;
}

// --- UTILITY: Filter gallery cards by search text (used by read-only doc tabs) ---
window.filterGallery = function(galleryId, query) {
    const gallery = document.getElementById(galleryId);
    if (!gallery) return;
    const q = query.trim().toLowerCase();
    gallery.querySelectorAll('[class*="card"], .file-card, .gallery-item, li, .thumbnail-container').forEach(card => {
        card.style.display = (!q || card.textContent.toLowerCase().includes(q)) ? '' : 'none';
    });
};

// --- UTILITY: Filter ALL document galleries in the Documents tab simultaneously ---
window.filterAllDocsSections = function(query) {
    const galleryIds = [
        'site-doc-gallery',
        'master-client-details-gallery',
        'master-letters-gallery',
        'master-other-uploads-gallery',
        'master-vendor-lists-gallery',
        'master-tender-docs-gallery'
    ];
    galleryIds.forEach(id => window.filterGallery(id, query));
};
/**
 * Gathers data from every tab/module and uploads it to categorized OneDrive folders
 */
async function handleOneDriveSyncAllx() {
    const jobNo = AppState.currentJobNo;
    if (!jobNo) return alert("Please select a project first.");

    if (!window.DriveManager || !window.DriveManager.msAccessToken) {
        alert("OneDrive not connected. Please go to Tools and connect.");
        return;
    }

    const btn = document.getElementById('sync-onedrive-btn');
    const origText = btn.innerText;
    btn.innerText = "Syncing...";
    btn.disabled = true;

    try {
        const project = await window.DB.getProject(jobNo);
        const siteData = await window.DB.getSiteData(jobNo);
        
        // 1. Create/Find Root Folder: [ProjectName] - [ClientName]
        const rootFolderName = `${project.projectDescription || project.jobNo} - ${project.clientName || 'Unknown Client'}`.replace(/[/\\?%*:|"<>]/g, '-');
        const rootFolder = await window.DriveManager.findOrCreateOneDriveFolder(rootFolderName);
        
        // 2. Define Tab Mapping
        const syncTasks = [
            { folder: "01_Status", data: { status: siteData.status, progress: siteData.progress, log: siteData.statusLog }, fileName: "status_report.json" },
            { folder: "02_BOQ", data: siteData.boq, fileName: "bill_of_quantities.json" },
            { folder: "03_RFI", data: siteData.rfiLog, fileName: "rfi_log.json" },
            { folder: "04_Materials", data: siteData.materialLog, fileName: "material_submittals.json" },
            { folder: "05_Minutes_of_Meeting", data: siteData.mom, fileName: "mom_records.json" },
            { folder: "06_Schedule", data: await getProjectSchedule(project, siteData), fileName: "construction_schedule.json" },
            { folder: "07_Variations", data: siteData.variations, fileName: "variation_register.json" },
            { folder: "08_Finances", data: siteData.paymentLog, fileName: "payments_and_invoices.json" }
        ];

        // 3. Execute Sync for each tab
        for (const task of syncTasks) {
            const subFolder = await window.DriveManager.findOrCreateOneDriveFolder(task.folder, rootFolder.id);
            const content = JSON.stringify(task.data, null, 2);
            await window.DriveManager.uploadOneDriveFile(task.fileName, "application/json", content, subFolder.id);
            console.log(`Synced ${task.folder}...`);
        }

        alert("Project synchronized successfully! Folders created for all tabs in OneDrive.");
    } catch (error) {
        console.error("OneDrive Sync Failed:", error);
        alert("Sync error: " + error.message);
    } finally {
        btn.innerText = origText;
        btn.disabled = false;
    }
}

// --- ONEDRIVE & CLOUD SYNC FUNCTIONS ---

async function handleOneDriveSyncAll() {
    const jobNo = AppState.currentJobNo;
    if (!jobNo) return alert("Please select a project first.");

    if (!window.DriveManager || !window.DriveManager.msAccessToken) {
        alert("OneDrive not connected. Please go to the Tools tab, enter your Client ID, and click 'Connect OneDrive'.");
        return;
    }

    const btn = document.getElementById('sync-onedrive-btn');
    const origText = btn ? btn.innerHTML : "";
    if (btn) {
        btn.innerText = "Syncing...";
        btn.disabled = true;
    }

    try {
        const project = await window.DB.getProject(jobNo);
        const siteData = await window.DB.getSiteData(jobNo);
        
        // 1. Create/Find Root Folder for the Project
        const rootFolderName = `${project.projectDescription || project.jobNo} - ${project.clientName || 'Client'}`.replace(/[/\\?%*:|"<>]/g, '-');
        const rootFolder = await window.DriveManager.findOrCreateOneDriveFolder(rootFolderName);
        
        // 2. Prepare data for each tab
        const syncTasks = [
            { folder: "01_Status", data: { status: siteData.status, progress: siteData.progress, log: siteData.statusLog }, fileName: "status.json" },
            { folder: "02_BOQ", data: siteData.boq, fileName: "boq.json" },
            { folder: "03_RFI", data: siteData.rfiLog, fileName: "rfi_log.json" },
            { folder: "04_Materials", data: siteData.materialLog, fileName: "materials.json" },
            { folder: "05_MoM", data: siteData.mom, fileName: "minutes_of_meeting.json" },
            { folder: "06_Financials", data: siteData.paymentLog, fileName: "payments.json" },
            { folder: "06_Variations", data: siteData.variations, fileName: "variations.json" },
            { folder: "07_Payments", data: siteData.paymentLog, fileName: "payments.json" }
        ];

        // 3. Loop and Upload
        for (const task of syncTasks) {
            const subFolder = await window.DriveManager.findOrCreateOneDriveFolder(task.folder, rootFolder.id);
            const content = JSON.stringify(task.data, null, 2);
            await window.DriveManager.uploadOneDriveFile(task.fileName, "application/json", content, subFolder.id);
        }

        alert("Sync Complete! Folders created and data JSONs uploaded to OneDrive.");
    } catch (error) {
        console.error("OneDrive Sync Error:", error);
        alert("Sync failed: " + error.message);
    } finally {
        if (btn) {
            btn.innerHTML = origText;
            btn.disabled = false;
        }
    }
}
/**
 * Global Backup to Cloud (Full DB snapshot)
 */
async function handleCloudBackupx() {
    if (!confirm("This will create a full system backup file on OneDrive. Continue?")) return;
    
    try {
        const allData = {
            projects: await window.DB.getAllProjects(),
            siteData: await window.DB.getAllSiteData(),
            timestamp: new Date().toISOString()
        };
        
        const fileName = `UrbanAxis_Backup_${new Date().toISOString().split('T')[0]}.json`;
        await window.DriveManager.uploadOneDriveFile(fileName, "application/json", JSON.stringify(allData), null);
        alert("Backup uploaded to OneDrive root.");
    } catch (e) {
        alert("Backup failed: " + e.message);
    }
}
async function handleCloudBackup() {
    if (!window.DriveManager || !window.DriveManager.msAccessToken) {
        return alert("OneDrive not connected.");
    }
    
    try {
        const projects = await window.DB.getAllProjects();
        const siteData = await window.DB.getAllSiteData();
        const backup = { projects, siteData, date: new Date().toISOString() };
        
        const fileName = `Full_Backup_${new Date().toISOString().split('T')[0]}.json`;
        await window.DriveManager.uploadOneDriveFile(fileName, "application/json", JSON.stringify(backup), null);
        alert("System backup uploaded to OneDrive root.");
    } catch (e) {
        alert("Backup failed: " + e.message);
    }
}
/**
 * Global Restore from Cloud
 */
async function handleCloudRestorex() {
    alert("Functionality: This would fetch the latest .json backup from your OneDrive root and run window.DB.processProjectImport. Please select the file via the Import button for now.");
}
async function handleCloudRestore() {
    alert("Please use the 'Load Project File' button to select a JSON/XML backup file. Automated cloud fetching is coming in the next update.");
}
/**
 * Save Settings
 */
function saveOneDriveSettingsx() {
    const cfg = {
        msClientId: document.getElementById('od-client-id').value,
        msTenantId: document.getElementById('od-tenant-id').value,
        msRootId: document.getElementById('od-root-folder-id').value
    };
    localStorage.setItem('erp_onedrive_settings', JSON.stringify(cfg));
    if (window.DriveManager) window.DriveManager.loadConfig();
    alert("OneDrive settings saved.");
}
function saveOneDriveSettings() {
    const cfg = {
        msClientId: document.getElementById('od-client-id').value,
        msTenantId: document.getElementById('od-tenant-id').value,
        msRootId: document.getElementById('od-root-folder-id').value
    };
    localStorage.setItem('erp_onedrive_settings', JSON.stringify(cfg));
    if (window.DriveManager) window.DriveManager.loadConfig();
    alert("OneDrive settings saved locally.");
}

async function handleInitOneDriveStructure() {
    if (!window.DriveManager) return alert("Drive Manager script not detected.");
    const jobNo = AppState.currentJobNo;
    if (!jobNo) return alert("Select a project first.");
    const project = await window.DB.getProject(jobNo);
    try {
        await window.DriveManager.initializeProjectHierarchy(project);
        alert("OneDrive folder structure initialized for " + jobNo);
    } catch (e) {
        alert("Failed: " + e.message);
    }
}
// --- GLOBAL MODULE ASSIGNMENTS ---
// Deferred using setTimeout to ensure modules are fully initialized (resolves circular dependency ReferenceError)
setTimeout(() => {
    window.ScheduleModule = ScheduleModule;
    window.BoqModule = BoqModule;
    window.VariationModule = VariationModule;
    window.CbsWbsModule = CbsWbsModule;
    window.BimDesignerModule = BimDesignerModule;
}, 0);
