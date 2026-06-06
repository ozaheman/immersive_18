document.addEventListener('DOMContentLoaded', async () => {
    if (document.getElementById('login-modal-overlay')) {
        console.log("Login system detected. Waiting for authentication...");
        document.addEventListener('appAuthenticated', main);
    } else {
        console.log("Direct access mode: Starting HR Management.");
        main();
    }
});

// --- Globals ---
window.formatText = (tag) => {
    const textarea = document.getElementById('offer-letter-content');
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selectedText = text.substring(start, end);
    let before, after;
    
    if (['b', 'i', 'u'].includes(tag)) {
        before = `<${tag}>`;
        after = `</${tag}>`;
    } else if (tag === 'h3') {
        before = `<h3>`;
        after = `</h3>`;
    } else if (tag === 'p') {
        before = `<p>`;
        after = `</p>`;
    }
    
    textarea.value = text.substring(0, start) + before + selectedText + after + text.substring(end);
    textarea.focus();
    textarea.setSelectionRange(start + before.length, end + before.length);
};

const DOMElements = {};
let staffList = [];
let officeExpenses = [];
let hrDocuments = [];
let referralAccounts = [];
let otherAccounts = [];
let assetList = [];
let projectList = [];
let offerLetters = [];
let currentEditingOfferLetterId = null;
let expenseChart = null;
let monthlyTrendChart = null;
let currentEditingStaffId = null;

// --- Formatters ---
const formatCurrency = (num) => new Intl.NumberFormat('en-AE', { style: 'currency', currency: 'AED' }).format(num || 0);
const formatDate = (dateString) => dateString ? new Date(dateString).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const toCamelCase = (str) => str.replace(/-([a-z])/g, (g) => g[1].toUpperCase());

// --- Helpers ---
const readFileAsDataURL = (file) => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
        reader.readAsDataURL(file);
    });
};

// --- Initialization ---
async function main() {
    try {
        await DB.init();
        cacheDOMElements();
        setupEventListeners();
        await loadDataFromDB();
        populateSelects();
        renderAllComponents();
        await renderEfficiencyReport();
        renderInvoicesTab();
    } catch (error) {
        console.error("Error initializing HR module:", error);
        if (error instanceof TypeError && error.message.includes("addEventListener")) {
            alert("A required HTML element could not be found. Please check element IDs.");
        } else {
            alert("Could not load HR & Office Management module. Check console for details.");
        }
    }
}

async function loadDataFromDB() {
    staffList = await DB.getAllHRData() || [];
    officeExpenses = await DB.getOfficeExpenses() || [];
    referralAccounts = await DB.getAllReferralAccounts?.() || []; 
    otherAccounts = await DB.getAllOtherAccounts?.() || [];
    assetList = await DB.getAllAssets?.() || [];
    projectList = await DB.getAllProjects?.() || [];
    offerLetters = await DB.getAllOfferLetters?.() || [];
    hrDocuments = await DB.getAllHRDocuments?.() || [];

    if (staffList.length === 0) {
        console.log("HR_DATA store is empty. Seeding initial staff data...");
        const initialStaff = [
            { name: 'Faisal M.', role: 'Architect', joinDate: '2022-01-15', grossSalary: 13000, leaveBalance: 30, increments: [], leaves: [], photoUrl: null, email: 'faisal@urbanaxis.ae', dob: '1985-05-20', emiratesId: '784-1234-567890-1', address: 'Dubai, UAE', phoneNo: '050-1234567', passportCopyUrl: null, licenseExpiry: null, healthCardExpiry: null, soeExpiry: '2026-01-01', visaExpiry: '2026-02-15', loans: [] },
            { name: 'Adnan K.', role: 'Architect', joinDate: '2022-02-01', grossSalary: 13000, leaveBalance: 30, increments: [], leaves: [], photoUrl: null, email: 'adnan@urbanaxis.ae', dob: '1988-11-10', emiratesId: '784-2345-678901-2', address: 'Sharjah, UAE', phoneNo: '050-2345678', passportCopyUrl: null, licenseExpiry: '2025-10-15', healthCardExpiry: '2025-10-20', soeExpiry: null, visaExpiry: '2025-09-01', loans: [] }
        ];
        for (const staff of initialStaff) {
            await DB.addHRData(staff);
        }
        staffList = await DB.getAllHRData();
    }
}

function cacheDOMElements() {
    const ids = [
        'tabs', 'staff-list-body', 'offer-letter-preview', 'candidate-name', 'candidate-role', 'offered-salary', 'join-date',
        'generate-offer-btn', 'leave-staff-select', 'leave-start-date', 'leave-end-date', 'leave-type', 'add-leave-btn', 'leave-log-body',
        'expense-filter-container', 'expense-log-body', 'add-expense-btn', 'expense-date', 'expense-category', 'expense-description', 'expense-amount',
        'increment-staff-select', 'increment-amount', 'increment-date', 'add-increment-btn', 'increment-log-body',
        'expense-chart', 'reminder-list', 'staff-details-modal', 'staff-details-modal-close-btn', 'staff-modal-title', 'staff-modal-body',
        'staff-photo-preview', 'staff-photo-upload', 'staff-passport-upload', 'staff-passport-link',
        'modal-staff-name', 'modal-staff-role', 'modal-staff-phone', 'modal-staff-eid', 'modal-staff-address', 'modal-staff-join-date', 'modal-staff-salary',
        'modal-license-expiry', 'modal-health-expiry', 'modal-loan-amount', 'modal-loan-date', 'modal-loan-description',
        'add-loan-btn', 'modal-loan-history', 'save-staff-details-btn', 'add-staff-btn', 'delete-staff-btn',
        'modal-staff-email', 'modal-staff-dob', 'modal-visa-expiry', 'modal-soe-expiry', 'modal-basic-salary',
        'annual-expense-item', 'annual-expense-amount', 'annual-expense-due-date', 'add-annual-expense-btn', 'annual-expense-body',
        'efficiency-report-body', 'vat-report-body', 'ref-name', 'ref-contact', 'ref-phone', 'ref-email', 'ref-notes', 'ref-project-no', 'add-referral-btn', 'referral-accounts-body',
        'other-name', 'other-contact', 'other-phone', 'other-email', 'other-notes', 'other-project-no', 'add-other-account-btn', 'other-accounts-body',
        'app-container', 'hr-stats-grid', 'configure-hr-dashboard-btn', 'hr-dashboard-config-modal', 'hr-dashboard-config-list', 'hr-dashboard-config-save', 'hr-dashboard-config-close',
        'payroll-staff-select', 'payroll-month-select', 'payroll-year-select', 'generate-payslip-btn',
        'payslip-preview', 'download-payslip-pdf-btn', 'payroll-summary-body', 'summary-month-display',
        'download-offer-pdf-btn', 'save-offer-btn', 'offer-letter-content', 'offer-letter-list-body', 'update-offer-preview-btn',
        'compact-mode-toggle', 'letter-line-spacing',
        'asset-project-no', 'asset-price', 'asset-salvage-value', 'asset-useful-life', 'asset-depreciation-rate', 'asset-depreciation-method', 'asset-auto-calculate', 'asset-item-code', 'asset-type', 'asset-location', 'asset-department', 'asset-date', 'asset-warranty-expiry', 'asset-note1', 'asset-note2',
        'add-asset-btn', 'asset-list-body', 'export-xml-btn', 'export-zip-btn', 'download-wps-sif-btn',
        'hr-doc-file', 'hr-doc-desc', 'hr-doc-category', 'hr-doc-ref', 'hr-doc-expiry', 'add-hr-doc-btn',
        'hr-uploads-table', 'hr-uploads-list-body', 'hr-uploads-list-card',
        'modal-staff-cv-upload', 'modal-staff-cv-link', 'modal-increments-history', 'modal-staff-docs-history', 'modal-add-staff-doc-btn',
        'letter-sub-tabs', 'compose-letter-sub-tab', 'draft-letters-sub-tab', 'sent-letters-sub-tab', 'letter-templates-sub-tab',
        'draft-count', 'sent-count', 'letter-recipient-name', 'letter-recipient-designation', 'letter-recipient-company',
        'letter-recipient-address', 'letter-subject-input', 'letter-content-body', 'save-letter-draft-btn', 'preview-letter-btn',
        'download-letter-pdf-v2-btn', 'mark-as-sent-btn', 'send-whatsapp-btn', 'send-email-btn', 'send-outlook-btn',
        'info-letter-type', 'info-letter-template', 'info-letter-status', 'info-word-count', 'drafts-list-body',
        'sent-list-body', 'templates-catalog', 'letter-type-select', 'letter-template-select', 'load-template-btn', 'letter-preview-modal',
        'close-letter-preview-btn', 'letter-management-preview-area', 'download-preview-pdf-btn',
        'project-invoice-project-select', 'project-invoices-summary-body',
        'inv-column-selector', 'inv-refresh-btn', 'inv-status-msg',
        'global-mini-stats', 'monthly-trend-chart'
    ];

    DOMElements.letterRecipientName = document.getElementById('letter-recipient-name');
    DOMElements.recipientHistoryList = document.getElementById('recipient-history-list');

    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) DOMElements[toCamelCase(id)] = el;
    });

    const tabsEl = document.getElementById('tabs');
    if (tabsEl) DOMElements.tabsContainer = tabsEl;
}

function setupEventListeners() {
    DOMElements.generatePayslipBtn?.addEventListener('click', handleGeneratePayslip);
    DOMElements.downloadPayslipPdfBtn?.addEventListener('click', handleDownloadPayslip);
    DOMElements.payrollMonthSelect?.addEventListener('change', renderPayrollSummary);
    DOMElements.payrollYearSelect?.addEventListener('change', renderPayrollSummary);
    DOMElements.downloadWpsSifBtn?.addEventListener('click', handleDownloadWPS);
    DOMElements.tabsContainer?.addEventListener('click', handleTabSwitch);
    DOMElements.generateOfferBtn?.addEventListener('click', renderOfferLetterPreview);
    DOMElements.addLeaveBtn?.addEventListener('click', handleAddLeave);
    DOMElements.addExpenseBtn?.addEventListener('click', handleAddExpense);
    DOMElements.addHrDocBtn?.addEventListener('click', handleAddHrDocument);
    DOMElements.modalAddStaffDocBtn?.addEventListener('click', handleAddStaffDocument);
    DOMElements.downloadOfferPdfBtn?.addEventListener('click', downloadOfferLetterPdf);
    DOMElements.saveOfferBtn?.addEventListener('click', handleSaveOfferLetter);
    DOMElements.updateOfferPreviewBtn?.addEventListener('click', handleUpdateOfferLetterPreview);
    
    DOMElements.compactModeToggle?.addEventListener('change', (e) => {
        DOMElements.offerLetterPreview.classList.toggle('compact-preview', e.target.checked);
    });
    DOMElements.letterLineSpacing?.addEventListener('change', (e) => {
        DOMElements.offerLetterPreview.style.lineHeight = e.target.value;
    });

    DOMElements.addAnnualExpenseBtn?.addEventListener('click', handleAddAnnualExpense);
    DOMElements.addIncrementBtn?.addEventListener('click', handleAddIncrement);
    DOMElements.expenseFilterContainer?.addEventListener('click', handleExpenseFilter);

    DOMElements.addStaffBtn?.addEventListener('click', () => showStaffDetailsModal(null));
    DOMElements.staffDetailsModalCloseBtn?.addEventListener('click', () => DOMElements.staffDetailsModal.style.display = 'none');
    DOMElements.staffListBody?.addEventListener('click', (e) => {
        if (e.target.matches('.details-btn')) {
            showStaffDetailsModal(parseInt(e.target.dataset.id));
        }
    });

    DOMElements.letterRecipientName?.addEventListener('input', handleRecipientInput);
    DOMElements.saveStaffDetailsBtn?.addEventListener('click', handleStaffDetailsSave);
    DOMElements.deleteStaffBtn?.addEventListener('click', handleDeleteStaff);
    DOMElements.addLoanBtn?.addEventListener('click', handleAddLoan);
    DOMElements.modalLoanHistory?.addEventListener('click', handleLoanActions);
    DOMElements.modalStaffSalary?.addEventListener('input', (e) => {
        const gross = parseFloat(e.target.value) || 0;
        if (DOMElements.modalBasicSalary) DOMElements.modalBasicSalary.textContent = `Basic: ${formatCurrency(gross * 0.60)}`;
    });
    
    DOMElements.addReferralBtn?.addEventListener('click', handleAddReferralAccount);
    DOMElements.addOtherAccountBtn?.addEventListener('click', handleAddOtherAccount);
    DOMElements.addAssetBtn?.addEventListener('click', handleAddAsset);
    DOMElements.exportXmlBtn?.addEventListener('click', handleExportXML);
    DOMElements.exportZipBtn?.addEventListener('click', handleExportZIP);
    
    if (DOMElements.appContainer) {
        DOMElements.appContainer.addEventListener('click', handleTableActions);
        DOMElements.appContainer.addEventListener('change', handleFileImport);
        DOMElements.appContainer.addEventListener('input', handleSearch);
        DOMElements.appContainer.addEventListener('click', (e) => {
            if (e.target.matches('.edit-offer-btn')) handleEditOfferLetter(parseInt(e.target.dataset.id));
            if (e.target.matches('.delete-offer-btn')) handleDeleteOfferLetter(parseInt(e.target.dataset.id));
        });
    }

    DOMElements.letterSubTabs?.addEventListener('click', handleLetterSubTabSwitch);
    DOMElements.saveLetterDraftBtn?.addEventListener('click', handleSaveLetterDraft);
    DOMElements.previewLetterBtn?.addEventListener('click', handlePreviewLetterV2);
    DOMElements.downloadLetterPdfV2Btn?.addEventListener('click', () => handlePreviewLetterV2(true));
    DOMElements.markAsSentBtn?.addEventListener('click', () => handleMarkAsSent('Manual'));
    DOMElements.sendWhatsappBtn?.addEventListener('click', () => handleMarkAsSent('WhatsApp'));
    DOMElements.sendEmailBtn?.addEventListener('click', () => handleMarkAsSent('Email'));
    DOMElements.sendOutlookBtn?.addEventListener('click', () => handleMarkAsSent('Outlook'));
    DOMElements.loadTemplateBtn?.addEventListener('click', handleLoadTemplate);
    DOMElements.closeLetterPreviewBtn?.addEventListener('click', () => DOMElements.letterPreviewModal.style.display = 'none');
    DOMElements.downloadPreviewPdfBtn?.addEventListener('click', () => handlePreviewLetterV2(true));
    DOMElements.letterContentBody?.addEventListener('input', updateWordCount);

    DOMElements.configureHrDashboardBtn?.addEventListener('click', openDashboardConfigModal);
    DOMElements.hrDashboardConfigClose?.addEventListener('click', () => { if(DOMElements.hrDashboardConfigModal) DOMElements.hrDashboardConfigModal.style.display = 'none'; });
    DOMElements.hrDashboardConfigSave?.addEventListener('click', saveDashboardConfig);

    DOMElements.modalStaffDocsHistory?.addEventListener('click', async (e) => {
        if (e.target.matches('.delete-staff-doc-btn')) {
            if (!confirm('Delete this document?')) return;
            const idx = parseInt(e.target.dataset.index);
            const staff = staffList.find(s => s.id === currentEditingStaffId);
            if (staff && staff.documents) {
                staff.documents.splice(idx, 1);
                await DB.putHRData(staff);
                renderStaffDocuments(staff);
            }
        }
    });

    const today = new Date().toISOString().split('T')[0];
    ['joinDate', 'leaveStartDate', 'leaveEndDate', 'expenseDate', 'incrementDate', 'modalLoanDate', 'modalStaffJoinDate', 'annualExpenseDueDate', 'assetDate'].forEach(id => {
        if (DOMElements[id]) DOMElements[id].value = today;
    });

    if (document.getElementById('invoices-tab')) {
        ['inv-search', 'inv-sort-by', 'inv-filter-type', 'inv-date-start', 'inv-date-end', 'inv-min-amount', 'inv-max-amount', 'inv-fee-percent', 'inv-filter-referral'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('input', renderInvoicesTab);
        });
        document.getElementById('inv-reset-btn')?.addEventListener('click', () => {
            ['inv-search', 'inv-filter-type', 'inv-date-start', 'inv-date-end', 'inv-min-amount', 'inv-max-amount', 'inv-fee-percent'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.value = '';
            });
            const refCheck = document.getElementById('inv-filter-referral');
            if (refCheck) refCheck.checked = false;
            const sortSelect = document.getElementById('inv-sort-by');
            if (sortSelect) sortSelect.value = 'date-desc';
            renderInvoicesTab();
        });
        DOMElements.projectInvoiceProjectSelect?.addEventListener('change', renderProjectInvoicesTab);
        DOMElements.invColumnSelector?.addEventListener('change', renderInvoicesTab);
        DOMElements.invRefreshBtn?.addEventListener('click', handleRefreshInvoices);
    }
}

async function handleRefreshInvoices() {
    const statusMsg = DOMElements.invStatusMsg;
    if (statusMsg) statusMsg.textContent = 'Refreshing data from database...';
    try {
        await refreshDataAndRender();
        if (statusMsg) {
            statusMsg.textContent = 'Data refreshed successfully.';
            setTimeout(() => { if (statusMsg.textContent === 'Data refreshed successfully.') statusMsg.textContent = ''; }, 3000);
        }
    } catch (err) {
        console.error("Refresh error:", err);
        if (statusMsg) statusMsg.textContent = 'Error refreshing data.';
    }
}

function handleSearch(e) {
    if (!e.target.matches('.table-search-input')) return;
    const query = e.target.value.toLowerCase().trim();
    const tableSelector = e.target.dataset.tableSelector;
    const table = document.querySelector(tableSelector);
    if (!table) return;
    const tbody = table.querySelector('tbody');
    if (!tbody) return;
    const rows = tbody.querySelectorAll('tr');
    rows.forEach(row => {
        if (row.classList.contains('total-row') || row.classList.contains('no-search')) return;
        const rowText = row.textContent.toLowerCase();
        row.style.display = rowText.includes(query) ? '' : 'none';
    });
}

async function refreshDataAndRender() {
    await loadDataFromDB();
    populateSelects();
    renderAllComponents();
}

function renderAllComponents() {
    renderGlobalMiniStats();
    renderDashboardSummary();
    renderStaffList();
    renderReminders();
    renderLeaveLog();
    renderExpenseLog(1);
    renderAnnualExpenseList();
    renderIncrementLog();
    renderVatReport();
    renderReferralAccounts();
    renderOtherAccounts();
    renderPayrollTab();
    renderAssetList();
    renderHrDocumentsTab();
}

function handleTabSwitch(e) {
    if (!e.target.matches('.tab-button')) return;
    DOMElements.tabsContainer.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    const tabContent = document.getElementById(`${e.target.dataset.tab}-tab`);
    if (tabContent) tabContent.classList.add('active');

    const tabId = e.target.dataset.tab;
    if (tabId === 'hr-summary') renderDashboardSummary();
    else if (tabId === 'payroll') renderPayrollSummary();
    else if (tabId === 'offer-letters') renderOfferLetterList();
    else if (tabId === 'letter-management') renderLetterManagementTab();
    else if (tabId === 'vat-report') renderVatReport();
    else if (tabId === 'invoices') renderInvoicesTab();
    else if (tabId === 'project-invoices') renderProjectInvoicesTab();
    else if (tabId === 'ledger') { if (typeof LedgerManager !== 'undefined') LedgerManager.render(); }
    else if (tabId === 'hr-uploads') renderHrDocumentsTab();
}

function populateSelects() {
    ['leaveStaffSelect', 'incrementStaffSelect', 'letterStaffSelect', 'payrollStaffSelect'].forEach(id => {
        if (DOMElements[id]) {
            const select = DOMElements[id];
            select.innerHTML = '<option value="">-- Select Staff --</option>';
            staffList.sort((a, b) => a.name.localeCompare(b.name)).forEach(staff => select.add(new Option(`${staff.name} (${staff.role})`, staff.id)));
        }
    });
    
    const wpsList = document.getElementById('wps-staff-list');
    if (wpsList) {
        wpsList.innerHTML = '';
        staffList.sort((a, b) => a.name.localeCompare(b.name)).forEach(staff => {
            const div = document.createElement('div');
            div.style.display = 'flex';
            div.style.alignItems = 'center';
            div.style.fontSize = '0.9em';
            div.innerHTML = `
                <input type="checkbox" class="wps-staff-cb" value="${staff.id}" id="wps-cb-${staff.id}" checked>
                <label for="wps-cb-${staff.id}" style="margin-left: 5px; cursor: pointer;">${staff.name}</label>
            `;
            wpsList.appendChild(div);
        });
        const selectAll = document.getElementById('wps-select-all');
        if (selectAll) {
            selectAll.checked = true;
            selectAll.onchange = (e) => { document.querySelectorAll('.wps-staff-cb').forEach(cb => cb.checked = e.target.checked); };
        }
    }

    ['refProjectNo', 'otherProjectNo', 'assetProjectNo'].forEach(id => {
        if (DOMElements[id]) {
            const select = DOMElements[id];
            select.innerHTML = '<option value="">-- No Associated Project --</option>';
            projectList.sort((a, b) => a.jobNo.localeCompare(b.jobNo)).forEach(proj => select.add(new Option(`${proj.jobNo} - ${proj.projectDescription}`, proj.jobNo)));
        }
    });
    if (DOMElements.projectInvoiceProjectSelect) {
        const select = DOMElements.projectInvoiceProjectSelect;
        const currentValue = select.value;
        select.innerHTML = '<option value="">-- All Projects --</option>';
        projectList.forEach(proj => select.add(new Option(`${proj.jobNo} - ${proj.clientName}`, proj.jobNo)));
        if (currentValue) select.value = currentValue;
    }
}

function renderStaffList() {
    const tbody = DOMElements.staffListBody;
    tbody.innerHTML = '';
    staffList.sort((a, b) => a.name.localeCompare(b.name)).forEach(staff => {
        const basicSalary = (staff.grossSalary || 0) * 0.60;
        const yearsOfService = staff.joinDate ? (new Date() - new Date(staff.joinDate)) / (1000 * 60 * 60 * 24 * 365.25) : 0;
        const gratuity = calculateGratuity(basicSalary, yearsOfService);
        const row = tbody.insertRow();
        row.innerHTML = `
                <td>${staff.name}</td>
                <td>${staff.role}</td>
                <td>${formatDate(staff.joinDate)}</td>
                <td style="text-align:right;">${formatCurrency(staff.grossSalary)}</td>
                <td style="text-align:right;">${formatCurrency(gratuity)}</td>
                <td><button class="secondary-button details-btn" data-id="${staff.id}">Details</button></td>
            `;
    });
}

function showStaffDetailsModal(staffId) {
    currentEditingStaffId = staffId;
    const staff = staffId ? staffList.find(s => s.id === staffId) : {};

    DOMElements.staffModalTitle.textContent = staffId ? `Edit Details for ${staff.name}` : "Add New Staff Member";
    DOMElements.modalStaffName.value = staff.name || '';
    DOMElements.modalStaffRole.value = staff.role || '';
    DOMElements.modalStaffEmail.value = staff.email || '';
    DOMElements.modalStaffDob.value = staff.dob || '';
    DOMElements.modalStaffPhone.value = staff.phoneNo || '';
    DOMElements.modalStaffEid.value = staff.emiratesId || '';
    DOMElements.modalStaffAddress.value = staff.address || '';
    DOMElements.modalStaffJoinDate.value = staff.joinDate || new Date().toISOString().split('T')[0];
    const grossSalary = staff.grossSalary || 0;
    DOMElements.modalStaffSalary.value = grossSalary;
    DOMElements.modalBasicSalary.textContent = `Basic: ${formatCurrency(grossSalary * 0.60)}`;

    DOMElements.modalVisaExpiry.value = staff.visaExpiry || '';
    DOMElements.modalSoeExpiry.value = staff.soeExpiry || '';
    DOMElements.modalLicenseExpiry.value = staff.licenseExpiry || '';
    DOMElements.modalHealthExpiry.value = staff.healthCardExpiry || '';

    DOMElements.staffPhotoPreview.src = staff.photoUrl || 'placeholder.jpg';
    DOMElements.staffPassportLink.style.display = staff.passportCopyUrl ? 'inline-block' : 'none';
    if (staff.passportCopyUrl) DOMElements.staffPassportLink.href = staff.passportCopyUrl;

    if (DOMElements.modalStaffCvLink) {
        DOMElements.modalStaffCvLink.style.display = staff.cvUrl ? 'inline-block' : 'none';
        if (staff.cvUrl) DOMElements.modalStaffCvLink.href = staff.cvUrl;
        DOMElements.modalStaffCvUpload.value = ''; 
    }

    renderStaffIncrements(staff);
    renderStaffDocuments(staff);
    DOMElements.deleteStaffBtn.style.display = staffId ? 'inline-block' : 'none';
    renderLoanHistory(staff);
    DOMElements.staffDetailsModal.style.display = 'flex';
}

async function handleStaffDetailsSave() {
    const isNew = currentEditingStaffId === null;
    let staff = isNew ? {} : staffList.find(s => s.id === currentEditingStaffId);

    staff.name = DOMElements.modalStaffName.value;
    staff.role = DOMElements.modalStaffRole.value;
    staff.email = DOMElements.modalStaffEmail.value;
    staff.dob = DOMElements.modalStaffDob.value;
    staff.phoneNo = DOMElements.modalStaffPhone.value;
    staff.emiratesId = DOMElements.modalStaffEid.value;
    staff.address = DOMElements.modalStaffAddress.value;
    staff.joinDate = DOMElements.modalStaffJoinDate.value;
    staff.grossSalary = parseFloat(DOMElements.modalStaffSalary.value) || 0;
    staff.visaExpiry = DOMElements.modalVisaExpiry.value;
    staff.soeExpiry = DOMElements.modalSoeExpiry.value;
    staff.licenseExpiry = DOMElements.modalLicenseExpiry.value;
    staff.healthCardExpiry = DOMElements.modalHealthExpiry.value;

    if (isNew) {
        staff.leaveBalance = 30;
        staff.increments = [];
        staff.leaves = [];
        staff.loans = [];
    }

    const photoFile = DOMElements.staffPhotoUpload.files[0];
    if (photoFile) staff.photoUrl = await readFileAsDataURL(photoFile);

    const passportFile = DOMElements.staffPassportUpload.files[0];
    if (passportFile) staff.passportCopyUrl = await readFileAsDataURL(passportFile);

    const cvFile = DOMElements.modalStaffCvUpload?.files[0];
    if (cvFile) staff.cvUrl = await readFileAsDataURL(cvFile);

    if (isNew) {
        await DB.addHRData(staff);
        alert('Staff member added successfully.');
    } else {
        await DB.putHRData(staff);
        alert('Staff details updated successfully.');
    }

    currentEditingStaffId = null;
    DOMElements.staffDetailsModal.style.display = 'none';
    await refreshDataAndRender();
}

async function handleDeleteStaff() {
    if (!confirm('Are you sure you want to delete this staff member? This action cannot be undone.')) return;
    await DB.deleteHRData(currentEditingStaffId);
    alert('Staff member deleted.');
    DOMElements.staffDetailsModal.style.display = 'none';
    await refreshDataAndRender();
}

// --- Loan Management ---
async function handleAddLoan() {
    const staff = staffList.find(s => s.id === currentEditingStaffId);
    if (!staff) return;

    const amount = parseFloat(DOMElements.modalLoanAmount.value);
    const date = DOMElements.modalLoanDate.value;
    const description = DOMElements.modalLoanDescription.value;

    if (isNaN(amount) || !date || !description) {
        alert('Please fill all loan fields.'); return;
    }

    if (!staff.loans) staff.loans = [];
    staff.loans.push({ date, description, amount, status: 'Outstanding' });

    await DB.putHRData(staff);
    renderLoanHistory(staff);
    DOMElements.modalLoanAmount.value = '';
    DOMElements.modalLoanDescription.value = '';
}

async function handleLoanActions(e) {
    if (!e.target.matches('.loan-status-btn')) return;
    const staff = staffList.find(s => s.id === currentEditingStaffId);
    if (!staff) return;
    const loanIndex = parseInt(e.target.dataset.index);
    staff.loans[loanIndex].status = 'Paid';
    await DB.putHRData(staff);
    renderLoanHistory(staff);
}

function renderLoanHistory(staff) {
    const tbody = DOMElements.modalLoanHistory;
    tbody.innerHTML = '';
    if (!staff.loans || staff.loans.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No loan history.</td></tr>';
        return;
    }
    staff.loans.forEach((loan, index) => {
        const row = tbody.insertRow();
        row.innerHTML = `
                <td>${formatDate(loan.date)}</td>
                <td>${loan.description}</td>
                <td>${formatCurrency(loan.amount)}</td>
                <td>${loan.status}</td>
                <td>${loan.status === 'Outstanding' ? `<button class="secondary-button loan-status-btn" data-index="${index}">Mark as Paid</button>` : 'Paid'}</td>
            `;
    });
}

// --- Reminders ---
function renderReminders() {
    const container = DOMElements.reminderList;
    container.innerHTML = '<ul>';
    const now = new Date();
    const sixtyDaysFromNow = new Date();
    sixtyDaysFromNow.setDate(now.getDate() + 60);
    let remindersFound = false;
    const addReminder = (text, daysLeft, dateStr) => {
        container.innerHTML += `<li class="${daysLeft <= 30 ? 'danger' : 'warning'}">${text} in ${daysLeft} days (on ${formatDate(dateStr)}).</li>`;
        remindersFound = true;
    };
    staffList.forEach(staff => {
        const checks = {
            'Visa': staff.visaExpiry,
            'S.O.E. Card': staff.soeExpiry,
            'License': staff.licenseExpiry,
            'Health Card': staff.healthCardExpiry
        };
        for (const itemType in checks) {
            const expiryDateStr = checks[itemType];
            if (expiryDateStr) {
                const expiryDate = new Date(expiryDateStr);
                if (expiryDate >= now && expiryDate <= sixtyDaysFromNow) {
                    const daysLeft = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));
                    addReminder(`${staff.name}'s ${itemType} will expire`, daysLeft, expiryDateStr);
                }
            }
        }
    });
    
    (officeExpenses || []).filter(e => e.frequency === 'annual').forEach(exp => {
        if (exp.date) {
            const dueDate = new Date(exp.date);
            if (dueDate >= now && dueDate <= sixtyDaysFromNow) {
                const daysLeft = Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24));
                addReminder(`Annual expense "${exp.description}" is due`, daysLeft, exp.date);
            }
        }
    });

    (assetList || []).forEach(asset => {
        if (asset.warrantyExpiry) {
            const expiryDate = new Date(asset.warrantyExpiry);
            if (expiryDate >= now && expiryDate <= sixtyDaysFromNow) {
                const daysLeft = Math.ceil((expiryDate - now) / (1000 * 60 * 60 * 24));
                addReminder(`Asset "${asset.itemCode} - ${asset.type}" warranty expires`, daysLeft, asset.warrantyExpiry);
            }
        }
    });

    if (!remindersFound) container.innerHTML = '<p>No upcoming reminders in the next 60 days.</p>';
    else container.innerHTML += '</ul>';
}

function renderOfferLetterPreview() {
    const title = document.querySelector('input[name="candidate-title"]:checked')?.value || 'Mr.';
    const name = DOMElements.candidateName.value;
    const role = DOMElements.candidateRole.value;
    const salary = parseFloat(DOMElements.offeredSalary.value);
    const joinDateInput = DOMElements.joinDate.value;
    const joinDate = formatDate(joinDateInput);
    const basic = salary * 0.60;
    const allowance = salary * 0.40;

    const letterHtml = `
            Date: ${formatDate(new Date())}
            <p><b>${title} ${name}</b></p>
            
            <p><h3 style="text-align:center; text-decoration: underline;">OFFER OF EMPLOYMENT</h3></p>
            <p>Dear ${title} ${name},</p>
            <p>Further to your recent interview, we are pleased to offer you the position of <b>${role}</b> with IMMERSIVE ENGINEERING CONSULTANTS L.L.C.</p>
            <p>Your employment will be governed by the following terms and conditions:</p>
            <ol>
                <li><b>Position:</b> ${role}</li>
                <li><b>Prospective Date of Joining:</b> ${joinDate}</li>
                <li><b>Remuneration:</b> Your consolidated monthly salary will be as follows:
                    <ul>
                        <li>Basic Salary: ${formatCurrency(basic)}</li>
                        <li>Allowances (Housing, Transport, etc.): ${formatCurrency(allowance)}</li>
                        <li><b>Total Gross Salary: ${formatCurrency(salary)}</b></li>
                    </ul>
                </li>
                <li><b>Annual Leave:</b> You will be entitled to 30 calendar days of paid leave upon completion of one year of service.</li>
                <li><b>Medical Insurance:</b> You will be covered under the company's group medical insurance policy.</li>
                <li><b>Probation Period:</b> You will be on a probation period of six (6) months from your date of joining.</li>
            </ol>
            <p>This offer is subject to the successful attestation of your documents and obtaining a UAE employment visa.</p>
            <p>We look forward to you joining our team.</p>
            <br><br>
            <p>Sincerely,</p>
            <p><b>For: IMMERSIVE ENGINEERING CONSULTANTS L.L.C</b></p>
            <br><br><br>
            <p>Accepted and Agreed:</p>
            <p>_________________________</p>
            <p>${title} ${name}</p>
        `;
    
    DOMElements.offerLetterPreview.innerHTML = letterHtml;
    DOMElements.offerLetterContent.value = letterHtml;
    
    if (DOMElements.compactModeToggle?.checked) DOMElements.offerLetterPreview.classList.add('compact-preview');
    else DOMElements.offerLetterPreview.classList.remove('compact-preview');
    
    if (DOMElements.letterLineSpacing) DOMElements.offerLetterPreview.style.lineHeight = DOMElements.letterLineSpacing.value;
    
    DOMElements.offerLetterPreview.style.display = 'block';
    DOMElements.downloadOfferPdfBtn.style.display = 'inline-block';
}

function handleUpdateOfferLetterPreview() {
    const content = DOMElements.offerLetterContent.value;
    if (!content) { alert("Enter some content first."); return; }
    DOMElements.offerLetterPreview.innerHTML = content.includes('<p>') ? content : content.replace(/\n/g, '<br>');
    alert("Preview updated from text area.");
}

async function handleSaveOfferLetter() {
    const title = document.querySelector('input[name="candidate-title"]:checked')?.value || 'Mr.';
    const candidateName = DOMElements.candidateName.value;
    const role = DOMElements.candidateRole.value;
    const salary = parseFloat(DOMElements.offeredSalary.value);
    const content = DOMElements.offerLetterContent.value;
    const date = new Date().toISOString();

    if (!candidateName || !content) { alert("Please generate a preview first."); return; }

    const offerData = { title, candidateName, role, salary, content, date, id: currentEditingOfferLetterId || undefined };

    try {
        await DB.putOfferLetter(offerData);
        alert(currentEditingOfferLetterId ? "Offer letter updated." : "Offer letter saved.");
        currentEditingOfferLetterId = null;
        await refreshDataAndRender();
        renderOfferLetterList();
    } catch (err) {
        console.error("Save offer letter error:", err);
        alert("Failed to save offer letter.");
    }
}

function renderOfferLetterList() {
    const tbody = DOMElements.offerLetterListBody;
    if (!tbody) return;
    tbody.innerHTML = '';
    if (offerLetters.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No saved offer letters found.</td></tr>'; return;
    }
    offerLetters.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(off => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${formatDate(off.date)}</td>
            <td>${off.candidateName}</td>
            <td>${off.role}</td>
            <td style="text-align:right;">${formatCurrency(off.salary)}</td>
            <td>
                <button class="secondary-button edit-offer-btn" data-id="${off.id}">Edit</button>
                <button class="danger-button delete-offer-btn" data-id="${off.id}">Delete</button>
            </td>
        `;
    });
}

function handleEditOfferLetter(id) {
    const offer = offerLetters.find(o => o.id === id);
    if (!offer) return;
    currentEditingOfferLetterId = offer.id;
    if (offer.title) {
        const radio = document.querySelector(`input[name="candidate-title"][value="${offer.title}"]`);
        if (radio) radio.checked = true;
    }
    DOMElements.candidateName.value = offer.candidateName;
    DOMElements.candidateRole.value = offer.role;
    DOMElements.offeredSalary.value = offer.salary;
    DOMElements.offerLetterContent.value = offer.content;
    DOMElements.offerLetterPreview.innerHTML = offer.content;
    DOMElements.offerLetterPreview.style.display = 'block';
    DOMElements.downloadOfferPdfBtn.style.display = 'inline-block';
    DOMElements.candidateName.focus();
}

async function handleDeleteOfferLetter(id) {
    if (!confirm("Are you sure you want to delete this saved offer letter?")) return;
    await DB.deleteOfferLetter(id);
    await refreshDataAndRender();
    renderOfferLetterList();
}

// --- HR DASHBOARD SUMMARY LOGIC ---
const HR_DASHBOARD_DEFAULT_CONFIG = {
    'total_staff': { label: 'No. of Staff', visible: true, icon: '👥' },
    'staff_salary': { label: 'Total Monthly Salaries', visible: true, icon: '💵' },
    'expiring_docs': { label: 'Expiring Documents', visible: true, icon: '📄' },
    'monthly_expense': { label: 'Total Monthly Expenses', visible: true, icon: '📉' },
    'monthly_rental': { label: 'Monthly Fixed Rentals', visible: true, icon: '🏢' },
    'monthly_income': { label: 'Monthly Income (Paid Inv)', visible: true, icon: '📈' },
    'monthly_balance': { label: 'Monthly Net Balance', visible: true, icon: '⚖️' },
    'pending_inv_count': { label: 'Pending Invoices Count', visible: true, icon: '🕒' },
    'pending_amount': { label: 'Pending Amount', visible: true, icon: '⏳' },
    'on_hold_amount': { label: 'On Hold Amount', visible: true, icon: '🛑' },
    'last_paid_amount': { label: 'Last Paid Amount', visible: true, icon: '✅' },
    'ledger_credit': { label: 'Ledger Credits', visible: true, icon: '💳' },
    'ledger_balance': { label: 'Ledger Net Balance', visible: true, icon: '🏦' },
    'profit_loss': { label: 'Overall Profit & Loss', visible: true, icon: '📊' },
    'monthly_vat': { label: 'Monthly VAT Payable', visible: true, icon: '🏛️' },
    'chart_revenue_3m': { label: 'Revenue (Past 3 Months)', visible: true, icon: '📶' },
    'chart_expense_3m': { label: 'Expenses (Past 3 Months)', visible: true, icon: '📉' },
    'top_projects': { label: 'Top 3 Earning Projects', visible: true, icon: '🏆' },
    'best_efficiency': { label: 'Most Efficient Staff', visible: true, icon: '⚡' }
};

function getDashboardConfig() {
    try {
        const saved = JSON.parse(localStorage.getItem('hrDashboardConfig'));
        if (saved) return { ...HR_DASHBOARD_DEFAULT_CONFIG, ...saved };
    } catch (e) { console.error('Config load failed', e); }
    return { ...HR_DASHBOARD_DEFAULT_CONFIG };
}

function openDashboardConfigModal() {
    if (!DOMElements.hrDashboardConfigModal) return;
    const config = getDashboardConfig();
    const listContainer = DOMElements.hrDashboardConfigList;
    listContainer.innerHTML = '';
    
    Object.keys(config).forEach(key => {
        const item = config[key];
        const div = document.createElement('div');
        div.style.display = 'flex';
        div.style.justifyContent = 'space-between';
        div.style.alignItems = 'center';
        div.style.padding = '10px';
        div.style.background = '#f8f9fa';
        div.style.borderRadius = '5px';
        div.style.border = '1px solid #ddd';
        
        div.innerHTML = `
            <span>${item.icon} ${item.label}</span>
            <label class="switch">
                <input type="checkbox" id="config-toggle-${key}" ${item.visible ? 'checked' : ''}>
                <span class="slider round"></span>
            </label>
        `;
        listContainer.appendChild(div);
    });
    
    DOMElements.hrDashboardConfigModal.style.display = 'flex';
}

function saveDashboardConfig() {
    const config = getDashboardConfig();
    Object.keys(config).forEach(key => {
        const cb = document.getElementById(`config-toggle-${key}`);
        if (cb) config[key].visible = cb.checked;
    });
    localStorage.setItem('hrDashboardConfig', JSON.stringify(config));
    if (DOMElements.hrDashboardConfigModal) DOMElements.hrDashboardConfigModal.style.display = 'none';
    renderDashboardSummary();
    renderGlobalMiniStats();
}

async function renderGlobalMiniStats() {
    const container = DOMElements.globalMiniStats;
    if (!container) return;

    const config = getDashboardConfig();
    const metrics = await fetchDashboardMetrics();

    let html = '';
    Object.keys(config).forEach(key => {
        if (!config[key].visible) return; 
        const item = config[key];
        const val = metrics[key];
        let valStr = '';
        let valClass = '';

        if (['total_staff', 'expiring_docs', 'pending_inv_count'].includes(key)) {
            valStr = val?.toString() || '0';
            if (key === 'expiring_docs' && val > 0) valClass = 'negative';
        } else if (key === 'chart_revenue_3m' || key === 'chart_expense_3m') {
            const months = Object.keys(val || {}).sort().reverse();
            const currentMonth = months[0];
            valStr = currentMonth ? formatCurrency(val[currentMonth]) : 'AED 0.00';
            if (key === 'chart_revenue_3m') valClass = 'positive';
            else valClass = 'negative';
        } else if (key === 'top_projects') {
             valStr = val && val.length > 0 ? val[0].jobNo : 'N/A';
        } else if (key === 'best_efficiency') {
             valStr = val ? `${val.staffName} (${val.efficiency}%)` : 'N/A';
             valClass = 'positive';
        } else {
            valStr = formatCurrency(val || 0);
            if (val < 0) valClass = 'negative';
            else if (['monthly_balance', 'profit_loss', 'ledger_balance'].includes(key) && val > 0) valClass = 'positive';
        }

        html += `
            <div class="mini-stat-card">
                <div class="mini-stat-label">${item.icon} ${item.label}</div>
                <div class="mini-stat-value ${valClass}">${valStr}</div>
            </div>
        `;
    });

    container.innerHTML = html;
}

async function fetchDashboardMetrics() {
    const metrics = {};
    const now = new Date();
    const currentYearMonthStr = now.toISOString().substring(0, 7);

    metrics.total_staff = staffList.length;
    metrics.staff_salary = staffList.reduce((sum, s) => sum + (s.grossSalary || 0), 0);

    metrics.expiring_docs = 0;
    const sixtyDaysFromNow = new Date(); 
    sixtyDaysFromNow.setDate(now.getDate() + 60);
    staffList.forEach(s => {
        ['visaExpiry', 'soeExpiry', 'licenseExpiry', 'healthCardExpiry'].forEach(field => {
            if (s[field]) {
                const ed = new Date(s[field]);
                if (ed >= now && ed <= sixtyDaysFromNow) metrics.expiring_docs++;
            }
        });
    });

    const past3Months = [];
    const revenue3m = {};
    const expense3m = {};
    for (let i = 0; i < 3; i++) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        const mStr = d.toISOString().substring(0, 7);
        past3Months.push(mStr);
        revenue3m[mStr] = 0;
        expense3m[mStr] = 0;
    }

    let monthlyExp = 0;
    let monthlyRentals = 0;
    past3Months.forEach(m => { expense3m[m] += metrics.staff_salary; });

    officeExpenses.forEach(exp => {
        if (exp.frequency === 'monthly') {
            monthlyExp += exp.amount || 0;
            past3Months.forEach(m => { expense3m[m] += (exp.amount || 0); });
            const desc = (exp.description || '').toLowerCase();
            if (desc.includes('rent') || desc.includes('office') || desc.includes('dewa') || desc.includes('du') || desc.includes('etisalat')) {
                monthlyRentals += exp.amount || 0;
            }
        } else if (exp.frequency === 'one-time' && exp.date) {
            const m = exp.date.substring(0, 7);
            if (m === currentYearMonthStr) monthlyExp += exp.amount || 0; 
            if (expense3m[m] !== undefined) expense3m[m] += (exp.amount || 0);
        }
    });

    metrics.monthly_expense = monthlyExp + metrics.staff_salary;
    metrics.monthly_rental = monthlyRentals;

    let allInvoices = [];
    if (projectList && projectList.length > 0) {
        projectList.forEach(p => { if (p.invoices) allInvoices = allInvoices.concat(p.invoices); });
    }
    
    let ledgerEntries = [];
    try { if (DB.getLedgerEntries) ledgerEntries = await DB.getLedgerEntries(); } catch(e){}

    let allScrumData = [];
    try { if (DB.getAllScrumData) allScrumData = await DB.getAllScrumData(); } catch(e){}

    let pendingCount = 0;
    let pendingAmount = 0;
    let onHoldAmount = 0;
    let lastPaidAmount = 0;
    let lastPaidDate = new Date(0);
    let monthlyIncome = 0;

    allInvoices.forEach(inv => {
        const stat = (inv.status || '').toLowerCase();
        const amt = parseFloat(inv.total || inv.amount) || 0;
        
        if (stat === 'pending') {
            pendingCount++;
            pendingAmount += amt;
        } else if (stat === 'on hold' || stat === 'hold') {
            onHoldAmount += amt;
        } else if (stat === 'paid') {
            const pd = new Date(inv.date);
            if (pd > lastPaidDate) {
                lastPaidDate = pd;
                lastPaidAmount = amt;
            }
            if (inv.date && inv.date.startsWith(currentYearMonthStr)) {
                monthlyIncome += amt;
            }
            if (inv.date) {
                const m = inv.date.substring(0, 7);
                if (revenue3m[m] !== undefined) {
                    revenue3m[m] += amt;
                }
            }
        }
    });

    metrics.pending_inv_count = pendingCount;
    metrics.pending_amount = pendingAmount;
    metrics.on_hold_amount = onHoldAmount;
    metrics.last_paid_amount = lastPaidAmount;
    metrics.monthly_income = monthlyIncome;
    metrics.monthly_balance = monthlyIncome - metrics.monthly_expense;

    metrics.chart_revenue_3m = revenue3m;
    metrics.chart_expense_3m = expense3m;

    let ledgerCredit = 0;
    let ledgerDebit = 0;
    ledgerEntries.forEach(l => {
        ledgerCredit += (parseFloat(l.credit) || 0);
        ledgerDebit += (parseFloat(l.debit) || 0);
    });
    metrics.ledger_credit = ledgerCredit;
    metrics.ledger_balance = ledgerCredit - ledgerDebit;
    metrics.profit_loss = metrics.ledger_balance; 

    const projEarnings = projectList.map(p => {
        const paid = (p.invoices || []).reduce((sum, inv) => ((inv.status || '').toLowerCase() === 'paid' ? sum + parseFloat(inv.amount || inv.total || 0) : sum), 0);
        return { jobNo: p.jobNo, clientName: p.clientName, paid };
    }).sort((a,b) => b.paid - a.paid).slice(0, 3);
    metrics.top_projects = projEarnings;

    if (typeof EfficiencyAnalyzer !== 'undefined') {
        const efficiencyData = EfficiencyAnalyzer.analyzeStaffEfficiency(staffList, allScrumData, window.DESIGN_SCRUM_TEMPLATE || []);
        const validEff = efficiencyData.filter(s => s.completedTasks > 0).sort((a,b) => b.efficiency - a.efficiency);
        metrics.best_efficiency = validEff.length > 0 ? validEff[0] : null;
    }

    let vatCollected = 0;
    allInvoices.forEach(inv => {
        if ((inv.status || '').toLowerCase() === 'paid' && inv.date && inv.date.startsWith(currentYearMonthStr)) {
            const total = parseFloat(inv.total || inv.amount) || 0;
            vatCollected += total - (total / 1.05);
        }
    });
    metrics.monthly_vat = vatCollected;

    return metrics;
}

async function renderDashboardSummary() {
    const grid = DOMElements.hrStatsGrid;
    if (!grid) return;
    
    grid.innerHTML = '<p style="color:#888;">Calculating metrics...</p>';
    
    const config = getDashboardConfig();
    const metrics = await fetchDashboardMetrics();
    
    let savedOrder = [];
    try { savedOrder = JSON.parse(localStorage.getItem('hrDashboardOrder')) || []; } catch(e) {}

    let keys = Object.keys(config).filter(k => config[k].visible);
    if (savedOrder.length > 0) {
        keys.sort((a, b) => {
            const indexA = savedOrder.indexOf(a);
            const indexB = savedOrder.indexOf(b);
            if (indexA === -1) return 1;
            if (indexB === -1) return -1;
            return indexA - indexB;
        });
    }

    if (keys.length === 0) {
        grid.innerHTML = '<p style="color:#888; font-style:italic;">All dashboard widgets are configured to be hidden.</p>';
        return;
    }
    
    const formatMonthLabel = (yyyy_mm) => {
        return new Date(yyyy_mm + '-02').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' });
    };

    let html = '';
    keys.forEach(key => {
        const item = config[key];
        const val = metrics[key];
        let valHtml = '';
        
        if (key === 'chart_revenue_3m' || key === 'chart_expense_3m') {
            const maxVal = Math.max(...Object.values(val || {}), 1);
            const barColor = key === 'chart_revenue_3m' ? '#10b981' : '#ef4444';
            valHtml = `<div style="display:flex; flex-direction:column; gap:8px; margin-top:12px;">`;
            
            Object.keys(val || {}).reverse().forEach(m => {
                const v = val[m] || 0;
                const pct = (v / maxVal) * 100;
                valHtml += `
                    <div>
                        <div style="font-size:0.75rem; font-weight:600; color:#475569; display:flex; justify-content:space-between; margin-bottom:2px;">
                            <span>${formatMonthLabel(m)}</span>
                            <span>${formatCurrency(v)}</span>
                        </div>
                        <div style="width:100%; background:#e2e8f0; height:6px; border-radius:3px; overflow:hidden;">
                            <div style="width:${pct}%; background:${barColor}; height:100%; border-radius:3px;"></div>
                        </div>
                    </div>
                `;
            });
            valHtml += `</div>`;
        } 
        else if (key === 'top_projects') {
            valHtml = `<div style="display:flex; flex-direction:column; gap:8px; margin-top:12px;">`;
            if (val && val.length > 0) {
                val.forEach((p, idx) => {
                    valHtml += `
                        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid #f1f5f9; padding-bottom:4px;">
                            <div style="display:flex; flex-direction:column;">
                                <span style="font-weight:700; font-size:0.85rem; color:#1e293b;">#${idx+1} ${p.jobNo}</span>
                                <span style="font-size:0.7rem; color:#64748b; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:120px;">${p.clientName || 'N/A'}</span>
                            </div>
                            <span style="color:#10b981; font-weight:700; font-size:0.9rem;">${formatCurrency(p.paid)}</span>
                        </div>`;
                });
            } else {
                valHtml += `<span style="font-size:0.8rem; color:#94a3b8;">No invoice data found</span>`;
            }
            valHtml += `</div>`;
        } 
        else if (key === 'best_efficiency') {
            if (val) {
                valHtml = `
                    <div style="margin-top:12px; background:#f0fdf4; border:1px solid #bbf7d0; padding:10px; border-radius:8px;">
                        <div style="font-size:1.1rem; font-weight:800; color:#166534;">${val.staffName}</div>
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px;">
                            <div style="font-size:0.75rem; color:#166534;">Efficiency Rating</div>
                            <strong style="color:#15803d; font-size:1.2rem;">${val.efficiency}%</strong>
                        </div>
                        <div style="font-size:0.75rem; color:#166534; margin-top:4px;">Tasks Completed: <b>${val.completedTasks}</b></div>
                    </div>
                `;
            } else {
                valHtml = `<div style="margin-top:12px; font-size:0.8rem; color:#94a3b8;">No task data analyzed yet</div>`;
            }
        } 
        else {
            let valStr = '';
            let colorClass = '#1e293b'; 

            if (['total_staff', 'expiring_docs', 'pending_inv_count'].includes(key)) {
                valStr = val?.toString() || '0';
                if (key === 'expiring_docs' && val > 0) colorClass = '#dc3545';
            } else {
                valStr = formatCurrency(val || 0);
                if (val < 0) colorClass = '#dc3545';
                else if (['monthly_balance', 'profit_loss', 'ledger_balance'].includes(key) && val > 0) colorClass = '#10b981';
            }
            valHtml = `<p style="margin: 8px 0 0; font-size: 1.7rem; font-weight: 700; color: ${colorClass}; pointer-events: none;">${valStr}</p>`;
        }

        html += `
            <div class="stat-card" draggable="true" data-key="${key}" style="background: white; padding: 20px; border-radius: 10px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); border: 1px solid #eee; cursor: grab; transition: border 0.3s ease;">
                <h4 style="margin: 0; color: #64748b; font-size: 0.85rem; text-transform: uppercase; pointer-events: none;">${item.icon} ${item.label}</h4>
                ${valHtml}
            </div>
        `;
    });
    
    grid.innerHTML = html;
    
    let draggedElement = null;
    const cards = grid.querySelectorAll('.stat-card');
    cards.forEach(card => {
        card.addEventListener('dragstart', function(e) {
            draggedElement = this;
            e.dataTransfer.effectAllowed = 'move';
            e.dataTransfer.setData('text/plain', this.dataset.key);
            setTimeout(() => this.style.opacity = '0.4', 0);
        });
        card.addEventListener('dragover', function(e) {
            e.preventDefault(); 
            e.dataTransfer.dropEffect = 'move';
            return false;
        });
        card.addEventListener('dragenter', function(e) {
            if(this !== draggedElement) {
                this.style.border = '1px dashed #3b82f6';
                this.style.transform = 'scale(1.02)';
            }
        });
        card.addEventListener('dragleave', function(e) {
            if(this !== draggedElement) {
                this.style.border = '1px solid #eee';
                this.style.transform = 'scale(1)';
            }
        });
        card.addEventListener('drop', function(e) {
            e.stopPropagation();
            if (draggedElement !== this) {
                const allCards = [...grid.querySelectorAll('.stat-card')];
                const draggedIndex = allCards.indexOf(draggedElement);
                const thisIndex = allCards.indexOf(this);
                if (draggedIndex < thisIndex) {
                    this.parentNode.insertBefore(draggedElement, this.nextSibling);
                } else {
                    this.parentNode.insertBefore(draggedElement, this);
                }
                const newOrder = [...grid.querySelectorAll('.stat-card')].map(c => c.dataset.key);
                localStorage.setItem('hrDashboardOrder', JSON.stringify(newOrder));
            }
            this.style.border = '1px solid #eee';
            this.style.transform = 'scale(1)';
            return false;
        });
        card.addEventListener('dragend', function(e) {
            this.style.opacity = '1';
            cards.forEach(c => {
                c.style.border = '1px solid #eee';
                c.style.transform = 'scale(1)';
            });
        });
    });

    renderMonthlyTrendChart();
        renderQuarterlyVat();
}

function renderQuarterlyVat() {
    const tbody = document.getElementById('vat-quarterly-body');
    const tfoot = document.getElementById('vat-quarterly-foot');
    if (!tbody || !tfoot) return;

    const now = new Date();
    let fyStartYear = now.getFullYear();
    if (now.getMonth() < 2) { // Jan or Feb means we're still in the previous year's financial cycle
        fyStartYear--;
    }

    const quarters = [
        { name: '1st Mar to 31st May', start: new Date(fyStartYear, 2, 1), end: new Date(fyStartYear, 5, 0) },
        { name: '1st Jun to 31st Aug', start: new Date(fyStartYear, 5, 1), end: new Date(fyStartYear, 8, 0) },
        { name: '1st Sep to 30th Nov', start: new Date(fyStartYear, 8, 1), end: new Date(fyStartYear, 11, 0) },
        { name: "1st Dec to 28th Feb'", start: new Date(fyStartYear, 11, 1), end: new Date(fyStartYear + 1, 2, 0) }
    ];

    const qData = quarters.map(q => ({ name: q.name, outputVat: 0, inputVat: 0, netVat: 0 }));

    const getQuarterIndex = (dateStr) => {
        if (!dateStr) return -1;
        const d = new Date(dateStr);
        d.setHours(12, 0, 0, 0); // Avoid timezone boundary issues
        for (let i = 0; i < quarters.length; i++) {
            const qStart = new Date(quarters[i].start); qStart.setHours(0,0,0,0);
            const qEnd = new Date(quarters[i].end); qEnd.setHours(23,59,59,999);
            if (d >= qStart && d <= qEnd) return i;
        }
        return -1;
    };

    // Output VAT (5% of Invoices)
    projectList.forEach(proj => {
        (proj.invoices || []).forEach(inv => {
            if (inv.status === 'Paid' || inv.status === 'Raised') {
                const qIdx = getQuarterIndex(inv.date);
                if (qIdx !== -1) qData[qIdx].outputVat += parseFloat(inv.amount || inv.total || 0) * 0.05;
            }
        });
    });

    // Input VAT (5% of Office Expenses)
    officeExpenses.forEach(exp => {
        const qIdx = getQuarterIndex(exp.date);
        if (qIdx !== -1) qData[qIdx].inputVat += parseFloat(exp.amount || 0) * 0.05;
    });

    let totalOutput = 0, totalInput = 0, totalNet = 0, html = '';

    qData.forEach(q => {
        q.netVat = q.outputVat - q.inputVat;
        totalOutput += q.outputVat; totalInput += q.inputVat; totalNet += q.netVat;

        html += `<tr>
            <td style="white-space: nowrap; font-size: 0.85em;">${q.name}</td>
            <td style="text-align:right;">${formatCurrency(q.outputVat)}</td>
            <td style="text-align:right;">${formatCurrency(q.inputVat)}</td>
            <td style="text-align:right; font-weight:bold; color: ${q.netVat >= 0 ? '#dc2626' : '#16a34a'};">${formatCurrency(Math.abs(q.netVat))} ${q.netVat >= 0 ? '(Payable)' : '(Claimable)'}</td>
        </tr>`;
    });

    tbody.innerHTML = html;
    tfoot.innerHTML = `<tr>
        <td style="font-weight:bold;">Total</td>
        <td style="text-align:right; font-weight:bold;">${formatCurrency(totalOutput)}</td>
        <td style="text-align:right; font-weight:bold;">${formatCurrency(totalInput)}</td>
        <td style="text-align:right; font-weight:bold; color: ${totalNet >= 0 ? '#dc2626' : '#16a34a'};">${formatCurrency(Math.abs(totalNet))} ${totalNet >= 0 ? '(Payable)' : '(Claimable)'}</td>
    </tr>`;
}

async function renderMonthlyTrendChart() {
    if (!DOMElements.monthlyTrendChart) return;

    const monthlyRevenue = {};
    const monthlyExpenses = {};

    // Group Revenue
    projectList.forEach(proj => {
        (proj.invoices || []).forEach(inv => {
            if ((inv.status || '').toLowerCase() === 'paid' && inv.date) {
                const month = inv.date.substring(0, 7);
                monthlyRevenue[month] = (monthlyRevenue[month] || 0) + parseFloat(inv.amount || inv.total || 0);
            }
        });
    });

    // Group One-Time Expenses
    officeExpenses.forEach(exp => {
        if (exp.frequency === 'one-time' && exp.date) {
            const month = exp.date.substring(0, 7);
            monthlyExpenses[month] = (monthlyExpenses[month] || 0) + parseFloat(exp.amount || 0);
        }
    });

    // Calculate Fixed Overheads (Staff salaries + recurring monthly expenses)
    const baseMonthlyOverhead = staffList.reduce((sum, s) => sum + (s.grossSalary || 0), 0);
    const recurringExpenses = officeExpenses.filter(e => e.frequency === 'monthly').reduce((sum, e) => sum + (e.amount || 0), 0);
    const totalBaseMonthly = baseMonthlyOverhead + recurringExpenses;

    const allMonthsSet = new Set([...Object.keys(monthlyRevenue), ...Object.keys(monthlyExpenses)]);
    
    // Ensure we show at least the last 6 months even if there's no data
    for (let i = 0; i < 6; i++) {
        const d = new Date();
        d.setMonth(d.getMonth() - i);
        allMonthsSet.add(d.toISOString().substring(0, 7));
    }

    // Sort chronologically and take max 12 months
    const sortedMonths = Array.from(allMonthsSet).sort().slice(-12);
    
    const labels = sortedMonths.map(m => new Date(m + '-02').toLocaleDateString('en-GB', { month: 'short', year: 'numeric' }));
    const revData = sortedMonths.map(m => monthlyRevenue[m] || 0);
    const expData = sortedMonths.map(m => (monthlyExpenses[m] || 0) + totalBaseMonthly);

    const ctx = DOMElements.monthlyTrendChart.getContext('2d');
    if (monthlyTrendChart) monthlyTrendChart.destroy();

    monthlyTrendChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Revenue (AED)',
                    data: revData,
                    backgroundColor: 'rgba(16, 185, 129, 0.8)',
                    borderColor: '#10b981',
                    borderWidth: 1,
                    borderRadius: 4
                },
                {
                    label: 'Expenses (AED)',
                    type: 'line',
                    data: expData,
                    backgroundColor: '#ef4444',
                    borderColor: '#ef4444',
                    borderWidth: 2,
                    fill: false,
                    tension: 0.2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: { 
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return 'AED ' + value.toLocaleString();
                        }
                    }
                }
            },
            plugins: {
                legend: { position: 'top' },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.dataset.label || '';
                            if (label) label += ': ';
                            if (context.parsed.y !== null) {
                                label += new Intl.NumberFormat('en-AE', { style: 'currency', currency: 'AED' }).format(context.parsed.y);
                            }
                            return label;
                        }
                    }
                }
            }
        }
    });
}

async function downloadOfferLetterPdf() {
    if (typeof PDFGenerator === 'undefined') {
        alert("PDF Generator not loaded.");
        return;
    }
    const content = DOMElements.offerLetterContent.value;
    if (!content) {
        alert("Generate or enter content first.");
        return;
    }

    const tempDiv = document.createElement('div');
    tempDiv.id = 'hr-offer-pdf-temp';
    tempDiv.style.position = 'fixed';
    tempDiv.style.top = '0';
    tempDiv.style.left = '0';
    tempDiv.style.width = '210mm'; 
    tempDiv.style.backgroundColor = 'white';
    tempDiv.style.color = 'black';
    tempDiv.style.fontSize = '12pt';
    tempDiv.style.fontFamily = "'Times New Roman', serif";
    tempDiv.style.zIndex = '-9999';
    tempDiv.style.opacity = '0.01';
    tempDiv.style.pointerEvents = 'none';
    
    tempDiv.className = 'letter-preview';
    if (DOMElements.compactModeToggle?.checked) tempDiv.classList.add('compact-preview');
    if (DOMElements.letterLineSpacing) tempDiv.style.lineHeight = DOMElements.letterLineSpacing.value;
    
    tempDiv.innerHTML = `<div class="pdf-export-container">${content}</div>`;
    document.body.appendChild(tempDiv);

    try {
        const candidateName = DOMElements.candidateName.value || "Candidate";
        const fileName = `Offer_Letter_${candidateName.replace(/\s+/g, '_')}`;

        await PDFGenerator.generate({
            previewId: 'hr-offer-pdf-temp',
            sourceElement: tempDiv,
            projectJobNo: 'HR_Offer',
            customFileName: fileName
        });
    } catch (err) {
        console.error("PDF download error:", err);
        alert("Failed to generate PDF.");
    } finally {
        document.body.removeChild(tempDiv);
    }
}

async function handleAddLeave() {
    const staffId = parseInt(DOMElements.leaveStaffSelect.value);
    const startDate = new Date(DOMElements.leaveStartDate.value);
    const endDate = new Date(DOMElements.leaveEndDate.value);
    if (endDate < startDate) { alert('End date cannot be before start date.'); return; }
    const days = Math.round((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    const staff = staffList.find(s => s.id === staffId);
    if (!staff) return;

    if (!staff.leaves) staff.leaves = [];
    staff.leaves.push({
        type: DOMElements.leaveType.value,
        startDate: DOMElements.leaveStartDate.value,
        endDate: DOMElements.leaveEndDate.value,
        days
    });

    if (DOMElements.leaveType.value === 'Annual') {
        staff.leaveBalance = (staff.leaveBalance || 30) - days;
    }

    await DB.putHRData(staff);
    alert(`Leave for ${staff.name} logged successfully.`);
    await refreshDataAndRender();
}

function renderLeaveLog() {
    const tbody = DOMElements.leaveLogBody;
    tbody.innerHTML = '';
    staffList.forEach(staff => {
        if (staff.leaves && staff.leaves.length > 0) {
            staff.leaves.slice().sort((a, b) => new Date(b.startDate) - new Date(a.startDate)).forEach(leave => {
                const row = tbody.insertRow();
                row.innerHTML = `
                        <td>${staff.name}</td>
                        <td>${leave.type}</td>
                        <td>${formatDate(leave.startDate)}</td>
                        <td>${formatDate(leave.endDate)}</td>
                        <td>${leave.days}</td>
                        <td>${staff.leaveBalance} days</td>
                    `;
            });
        }
    });
    if (tbody.innerHTML === '') tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No leave records found.</td></tr>';
}

function handleExpenseFilter(e) {
    if (!e.target.matches('.secondary-button')) return;
    DOMElements.expenseFilterContainer.querySelectorAll('button').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    const period = parseInt(e.target.dataset.period);
    renderExpenseLog(period);
}

async function handleAddExpense() {
    const newExpense = {
        date: DOMElements.expenseDate.value,
        category: DOMElements.expenseCategory.value,
        description: DOMElements.expenseDescription.value,
        amount: parseFloat(DOMElements.expenseAmount.value),
        frequency: 'one-time'
    };
    if (!newExpense.date || !newExpense.description || isNaN(newExpense.amount)) {
        alert('Please fill all fields for the expense.'); return;
    }
    await DB.addOfficeExpense(newExpense);
    alert('Expense logged successfully.');
    DOMElements.expenseDescription.value = '';
    DOMElements.expenseAmount.value = '';
    await refreshDataAndRender();
    const activeFilter = DOMElements.expenseFilterContainer.querySelector('.active');
    const period = activeFilter ? parseInt(activeFilter.dataset.period) : 1;
    renderExpenseLog(period);
}

async function handleAddAnnualExpense() {
    const newExpense = {
        date: DOMElements.annualExpenseDueDate.value,
        category: 'Annual',
        description: DOMElements.annualExpenseItem.value,
        amount: parseFloat(DOMElements.annualExpenseAmount.value),
        frequency: 'annual'
    };
    if (!newExpense.date || !newExpense.description || isNaN(newExpense.amount)) {
        alert('Please fill all fields for the annual expense.'); return;
    }
    await DB.addOfficeExpense(newExpense);
    alert('Annual expense added successfully.');
    DOMElements.annualExpenseItem.value = '';
    DOMElements.annualExpenseAmount.value = '';
    await refreshDataAndRender();
}

function renderExpenseLog(periodInMonths) {
    const tbody = DOMElements.expenseLogBody;
    tbody.innerHTML = '';
    const filterDate = new Date();
    filterDate.setMonth(filterDate.getMonth() - periodInMonths);

    const filteredExpenses = officeExpenses.filter(exp => exp.frequency !== 'annual' && new Date(exp.date) >= filterDate);
    let total = 0;

    filteredExpenses.sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(exp => {
        total += exp.amount;
        const row = tbody.insertRow();
        row.innerHTML = `
                <td>${formatDate(exp.date)}</td>
                <td>${exp.category}</td>
                <td>${exp.description}</td>
                <td style="text-align:right;">${formatCurrency(exp.amount)}</td>
            `;
    });

    const totalRow = tbody.insertRow();
    totalRow.className = 'total-row';
    totalRow.innerHTML = `<td colspan="3"><b>Total for Period</b></td><td style="text-align:right;"><b>${formatCurrency(total)}</b></td>`;

    renderExpenseDonutChart(filteredExpenses);
}

function renderAnnualExpenseList() {
    const tbody = DOMElements.annualExpenseBody;
    tbody.innerHTML = '';
    const annualExpenses = officeExpenses.filter(e => e.frequency === 'annual');

    annualExpenses.sort((a, b) => a.description.localeCompare(b.description)).forEach(exp => {
        const row = tbody.insertRow();
        row.innerHTML = `
                <td>${exp.description}</td>
                <td style="text-align:right;">${formatCurrency(exp.amount)}</td>
                <td>${formatDate(exp.date)}</td>
                <td style="display: flex; gap: 5px;">
                    <button class="primary-button small-btn add-to-ledger-btn" data-id="${exp.id}" data-desc="${exp.description}" data-amount="${exp.amount}" data-date="${exp.date}">Add to Ledger</button>
                    <button class="danger-button small-btn" data-id="${exp.id}" data-type="annual-expense">Delete</button>
                </td>
            `;
    });
}

function renderExpenseDonutChart(data) {
    const ctx = DOMElements.expenseChart.getContext('2d');
    const groupedData = data.reduce((acc, item) => {
        acc[item.category] = (acc[item.category] || 0) + item.amount;
        return acc;
    }, {});

    const labels = Object.keys(groupedData);
    const values = Object.values(groupedData);

    if (expenseChart) expenseChart.destroy();

    expenseChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                label: 'Expense by Category',
                data: values,
                backgroundColor: ['#4e73df', '#1cc88a', '#36b9cc', '#f6c23e', '#e74a3b', '#858796', '#5a5c69'],
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'top' }, title: { display: true, text: 'Expense Breakdown' } }
        }
    });
}

async function handleAddIncrement() {
    const staffId = parseInt(DOMElements.incrementStaffSelect.value);
    const amount = parseFloat(DOMElements.incrementAmount.value);
    const date = DOMElements.incrementDate.value;
    if (isNaN(amount) || amount <= 0) { alert('Please enter a valid increment amount.'); return; }
    const staff = staffList.find(s => s.id === staffId);
    if (!staff) return;

    const oldSalary = staff.grossSalary;
    const newSalary = oldSalary + amount;

    if (!staff.increments) staff.increments = [];
    staff.increments.push({ date, oldSalary, amount, newSalary });
    staff.grossSalary = newSalary;

    await DB.putHRData(staff);
    alert(`Increment for ${staff.name} recorded. New salary is ${formatCurrency(newSalary)}.`);
    await refreshDataAndRender();
}

function renderIncrementLog() {
    const tbody = DOMElements.incrementLogBody;
    tbody.innerHTML = '';
    staffList.slice().sort((a, b) => a.name.localeCompare(b.name)).forEach(staff => {
        if (staff.increments && staff.increments.length > 0) {
            staff.increments.slice().sort((a, b) => new Date(b.date) - new Date(a.date)).forEach(inc => {
                const row = tbody.insertRow();
                row.innerHTML = `
                        <td>${staff.name}</td>
                        <td>${formatDate(inc.date)}</td>
                        <td style="text-align:right;">${formatCurrency(inc.oldSalary)}</td>
                        <td style="text-align:right;">${formatCurrency(inc.amount)}</td>
                        <td style="text-align:right;">${formatCurrency(inc.newSalary)}</td>
                    `;
            });
        }
    });
    if (tbody.innerHTML === '') tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No increment records found.</td></tr>';
}

function calculateGratuity(basicSalary, yearsOfService) {
    if (yearsOfService < 1) return 0;
    let gratuityDays = 0;
    if (yearsOfService <= 5) {
        gratuityDays = 21 * yearsOfService;
    } else {
        gratuityDays = (21 * 5) + (30 * (yearsOfService - 5));
    }
    return (basicSalary / 30) * gratuityDays;
}

async function renderEfficiencyReport() {
    const container = DOMElements.efficiencyReportBody;
    if (!container) return;

    try {
        const allStaff = await DB.getAllHRData();
        const allScrumData = await DB.getAllScrumData();
        const designScrumTemplate = window.DESIGN_SCRUM_TEMPLATE || [];

        const efficiencyData = EfficiencyAnalyzer.analyzeStaffEfficiency(allStaff, allScrumData, designScrumTemplate);

        if (efficiencyData.length === 0) {
            container.innerHTML = '<tr><td colspan="5" style="text-align:center;">No staff data to analyze.</td></tr>';
            return;
        }

        container.innerHTML = '';
        efficiencyData.forEach(staff => {
            if (staff.completedTasks === 0) return;

            let efficiencyClass = '';
            if (staff.efficiency >= 95) efficiencyClass = 'status-completed';
            else if (staff.efficiency >= 75) efficiencyClass = 'status-inprogress';
            else efficiencyClass = 'status-onhold';

            const row = container.insertRow();
            row.innerHTML = `
                    <td>${staff.staffName}</td>
                    <td style="text-align:center;">${staff.completedTasks}</td>
                    <td style="text-align:center;">${staff.plannedDays.toFixed(1)}</td>
                    <td style="text-align:center;">${staff.actualDays.toFixed(1)}</td>
                    <td><span class="${efficiencyClass}" style="padding: 4px 8px; border-radius: 4px; font-weight: bold;">${staff.efficiency}%</span></td>
                `;
        });

        if (container.innerHTML === '') container.innerHTML = '<tr><td colspan="5" style="text-align:center;">No completed tasks found to analyze.</td></tr>';

    } catch (err) {
        console.error("Error generating efficiency report:", err);
        container.innerHTML = '<tr><td colspan="5" style="text-align:center; color: red;">Error loading report.</td></tr>';
    }
}

function renderPayrollTab() {
    const monthSelect = DOMElements.payrollMonthSelect;
    const yearSelect = DOMElements.payrollYearSelect;
    if (!monthSelect || !yearSelect) return;

    if (monthSelect.options.length === 0) {
        const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        months.forEach((month, index) => { monthSelect.add(new Option(month, index)); });
        const currentYear = new Date().getFullYear();
        for (let i = 0; i < 5; i++) { yearSelect.add(new Option(currentYear - i, currentYear - i)); }
        const now = new Date();
        monthSelect.value = now.getMonth();
        yearSelect.value = now.getFullYear();
    }
    renderPayrollSummary();
}

function renderPayrollSummary() {
    const month = parseInt(DOMElements.payrollMonthSelect.value);
    const year = parseInt(DOMElements.payrollYearSelect.value);
    const monthName = DOMElements.payrollMonthSelect.options[month].text;
    DOMElements.summaryMonthDisplay.textContent = `${monthName} ${year}`;

    let totalGross = 0;
    let totalDeductions = 0;

    staffList.forEach(staff => {
        totalGross += staff.grossSalary || 0;
        const targetMonth = `${year}-${String(month + 1).padStart(2, '0')}`;
        const loans = Array.isArray(staff.loans) ? staff.loans : [];
        const loansDeducted = loans
            .filter(loan => loan && loan.status === 'Outstanding' && loan.date && loan.date.startsWith(targetMonth))
            .reduce((sum, loan) => sum + (parseFloat(loan.amount) || 0), 0);
        totalDeductions += loansDeducted;
    });

    const totalNet = totalGross - totalDeductions;
    const tbody = DOMElements.payrollSummaryBody;
    if (tbody) {
        tbody.innerHTML = `
            <tr><td>Total Gross Salaries</td><td style="text-align:right;">${formatCurrency(totalGross)}</td></tr>
            <tr><td>Total Deductions (Loans)</td><td style="text-align:right;">${formatCurrency(totalDeductions)}</td></tr>
            <tr class="total-row"><td><b>Total Net Payable</b></td><td style="text-align:right;"><b>${formatCurrency(totalNet)}</b></td></tr>
        `;
    }

    // Populate WPS Staff List
    const wpsContainer = document.getElementById('wps-staff-list');
    if (wpsContainer) {
        // Keep existing checklist state if possible
        const existingChecked = new Set(Array.from(document.querySelectorAll('.wps-staff-cb:checked')).map(cb => parseInt(cb.value)));
        const selectAllCb = document.getElementById('wps-select-all');
        const isFirstRender = wpsContainer.innerHTML.trim() === '';
        
        let html = '';
        staffList.forEach(staff => {
            const isChecked = isFirstRender || existingChecked.has(staff.id) ? 'checked' : '';
            html += `
            <div style="font-size:0.85em; display:flex; align-items:center; justify-content:space-between; padding:4px; background:#f8fafc; border-radius:4px;" title="AED ${formatCurrency(staff.grossSalary || 0)}">
                <label style="display:flex; align-items:center; gap:5px; cursor:pointer; flex: 1;">
                    <input type="checkbox" class="wps-staff-cb" value="${staff.id}" data-salary="${staff.grossSalary || 0}" ${isChecked}>
                    ${staff.name}
                </label>
                <div style="display:flex; align-items:center; gap:4px; border-left: 1px solid #cbd5e1; padding-left: 8px;">
                    <input type="number" id="wps-pct-${staff.id}" value="100" min="1" max="100" style="width: 45px; padding: 2px 4px; font-size: 0.9em; text-align: right; border: 1px solid #ccc; border-radius:3px;">
                    <span style="color:#64748b;">%</span>
                </div>
            </div>`;
        });
        wpsContainer.innerHTML = html;

        // Auto-calculate percentage
        const updateWpsStats = () => {
            const selectedSalaries = Array.from(document.querySelectorAll('.wps-staff-cb:checked'))
                .reduce((sum, cb) => {
                    const pctInput = document.getElementById(`wps-pct-${cb.value}`);
                    const pct = pctInput ? (parseFloat(pctInput.value) || 100) / 100 : 1;
                    return sum + (parseFloat(cb.dataset.salary || 0) * pct);
                }, 0);
            const wpsPercent = totalGross > 0 ? ((selectedSalaries / totalGross) * 100).toFixed(1) : 0;
            
            // Look for stat display or append one
            let statDisplay = document.getElementById('wps-percentage-display');
            if (!statDisplay) {
                const parent = document.getElementById('download-wps-sif-btn')?.parentElement;
                if (parent) {
                    statDisplay = document.createElement('div');
                    statDisplay.id = 'wps-percentage-display';
                    statDisplay.style.cssText = 'margin-bottom: 10px; font-weight: 500; font-size: 0.9em; color: #1e40af;';
                    parent.insertBefore(statDisplay, document.getElementById('download-wps-sif-btn'));
                }
            }
            if (statDisplay) {
                statDisplay.innerHTML = `WPS Coverage: <strong>${wpsPercent}%</strong> (${formatCurrency(selectedSalaries)} of ${formatCurrency(totalGross)})`;
            }
        };

        // Attach listeners
        document.querySelectorAll('.wps-staff-cb').forEach(cb => cb.addEventListener('change', () => {
            if (selectAllCb) selectAllCb.checked = document.querySelectorAll('.wps-staff-cb:not(:checked)').length === 0;
            updateWpsStats();
        }));
        
        document.querySelectorAll('input[id^="wps-pct-"]').forEach(inp => inp.addEventListener('input', updateWpsStats));
        
        if (selectAllCb) {
            selectAllCb.onclick = (e) => {
                const isChecked = e.target.checked;
                document.querySelectorAll('.wps-staff-cb').forEach(cb => cb.checked = isChecked);
                updateWpsStats();
            };
        }

        updateWpsStats();
    }
}

function handleGeneratePayslip() {
    const staffId = parseInt(DOMElements.payrollStaffSelect.value);
    const month = parseInt(DOMElements.payrollMonthSelect.value);
    const year = parseInt(DOMElements.payrollYearSelect.value);
    if (!staffId) { alert("Please select a staff member."); return; }

    const staff = staffList.find(s => s.id === staffId);
    if (!staff) { alert("Staff member not found."); return; }

    const monthName = DOMElements.payrollMonthSelect.options[month].text;
    const monthYear = `${monthName} ${year}`;
    const targetMonth = `${year}-${String(month + 1).padStart(2, '0')}`;

    const grossSalary = staff.grossSalary || 0;
    const basicSalary = grossSalary * 0.60;
    const allowances = grossSalary * 0.40;
    const totalEarnings = grossSalary;

    const loans = Array.isArray(staff.loans) ? staff.loans : [];
    const loansDeducted = loans
        .filter(loan => loan && loan.status === 'Outstanding' && loan.date && loan.date.startsWith(targetMonth))
        .reduce((sum, loan) => sum + (parseFloat(loan.amount) || 0), 0);

    const otherDeductions = 0;
    const totalDeductions = loansDeducted + otherDeductions;
    const netPay = totalEarnings - totalDeductions;

    const payslipData = {
        staff, monthYear, grossSalary, basicSalary, allowances,
        totalEarnings, loansDeducted, otherDeductions, totalDeductions, netPay,
        formatCurrency
    };

    const templateFunction = HR_LETTER_TEMPLATES.payslip;
    if (templateFunction) {
        DOMElements.payslipPreview.innerHTML = templateFunction(payslipData);
        DOMElements.downloadPayslipPdfBtn.style.display = 'inline-block';
    } else {
        DOMElements.payslipPreview.innerHTML = '<p>Payslip template not found.</p>';
    }
}

async function handleDownloadPayslip() {
    const staffId = parseInt(DOMElements.payrollStaffSelect.value);
    const staff = staffList.find(s => s.id === staffId);
    const month = DOMElements.payrollMonthSelect.options[DOMElements.payrollMonthSelect.value].text;
    const year = DOMElements.payrollYearSelect.value;
    if (!staff) return;
    await PDFGenerator.generate({
        previewId: 'payslip-preview',
        fileName: `Payslip_${staff.name.replace(/\s/g, '_')}_${month}_${year}`,
        pageSize: 'a4_portrait'
    });
}

let currentDraftId = null;

async function renderLetterManagementTab() {
    await updateLetterCounts();
    await refreshRecipientHistory();
    renderTemplatesCatalog();
}

function handleLetterSubTabSwitch(e) {
    if (!e.target.matches('.tab-button')) return;
    const subTab = e.target.dataset.subTab;

    DOMElements.letterSubTabs.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');

    document.querySelectorAll('#letter-management-tab .sub-tab-content').forEach(panel => panel.classList.remove('active'));
    document.getElementById(`${subTab}-sub-tab`)?.classList.add('active');

    if (subTab === 'draft-letters') renderDraftsTable();
    if (subTab === 'sent-letters') renderSentLettersTable();
    if (subTab === 'letter-templates') renderTemplatesCatalog();
}

async function updateLetterCounts() {
    const drafts = await DB.getAllLetterDrafts();
    const sent = await DB.getAllSentLetters();
    DOMElements.draftCount.textContent = drafts.length;
    DOMElements.sentCount.textContent = sent.length;
}

async function handleSaveLetterDraft() {
    const draftData = {
        type: DOMElements.letterTypeSelect.value,
        template: DOMElements.letterTemplateSelect.value,
        recipientName: DOMElements.letterRecipientName.value,
        recipientDesignation: DOMElements.letterRecipientDesignation.value,
        recipientCompany: DOMElements.letterRecipientCompany.value,
        recipientAddress: DOMElements.letterRecipientAddress.value,
        subject: DOMElements.letterSubjectInput.value,
        contentBody: DOMElements.letterContentBody.innerHTML,
        timestamp: new Date().toISOString()
    };

    if (currentDraftId !== null) draftData.id = currentDraftId;

    if (!draftData.recipientName && !draftData.subject) {
        alert("Please provide at least a recipient name or subject to save as draft."); return;
    }

    const id = await DB.putLetterDraft(draftData);
    currentDraftId = id;

    await DB.addRecentRecipient({
        name: draftData.recipientName,
        designation: draftData.recipientDesignation,
        company: draftData.recipientCompany,
        address: draftData.recipientAddress
    });
    await refreshRecipientHistory();

    alert("Draft saved successfully.");
    updateLetterCounts();
    updateLetterInfoDisplay('Draft');
}

async function handlePreviewLetterV2(download = false) {
    const content = DOMElements.letterContentBody.innerHTML;
    const recipient = {
        name: DOMElements.letterRecipientName.value,
        designation: DOMElements.letterRecipientDesignation.value,
        company: DOMElements.letterRecipientCompany.value,
        address: DOMElements.letterRecipientAddress.value
    };
    const subject = DOMElements.letterSubjectInput.value;

    if (!content) { alert("Letter content is empty."); return; }

    const header = typeof getLetterheadHeaderHtml === 'function' ? getLetterheadHeaderHtml() : '';
    const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

    const html = `
            ${header}
            <div style="padding: 10mm; font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.5;">
                <p style="text-align: right;">Date: ${date}</p>
                <br>
                <div style="margin-bottom: 20px;">
                    <p><b>${recipient.name}</b></p>
                    <p>${recipient.designation}</p>
                    <p>${recipient.company}</p>
                    <p>${recipient.address.replace(/\n/g, '<br>')}</p>
                </div>
                <p><b>Subject: ${subject}</b></p>
                <br>
                <div style="text-align: justify;">
                    ${content}
                </div>
                <br><br>
                <p>Sincerely,</p>
                <br>
                <p><b>Management</b></p>
                <p>IMMERSIVE ENGINEERING CONSULTANTS L.L.C</p>
            </div>
        `;

    if (download) {
        DOMElements.letterManagementPreviewArea.innerHTML = html;
        const modal = DOMElements.letterPreviewModal;
        const originalDisplay = modal.style.display;
        const originalVisibility = modal.style.visibility;

        modal.style.display = 'flex';
        modal.style.visibility = 'hidden'; 

        await PDFGenerator.generate({
            previewId: 'letter-management-preview-area',
            projectJobNo: 'HR_Letter',
            fileName: `Letter_${recipient.name.replace(/\s+/g, '_')}_${new Date().getTime()}`
        });

        modal.style.display = originalDisplay;
        modal.style.visibility = originalVisibility;
    } else {
        DOMElements.letterManagementPreviewArea.innerHTML = html;
        DOMElements.letterPreviewModal.style.display = 'flex';
    }
}

async function handleMarkAsSent(method) {
    const letterData = {
        type: DOMElements.letterTypeSelect.value,
        recipientName: DOMElements.letterRecipientName.value,
        subject: DOMElements.letterSubjectInput.value,
        method: method,
        timestamp: new Date().toISOString()
    };

    if (!letterData.recipientName || !letterData.subject) {
        alert("Cannot mark as sent without recipient and subject."); return;
    }

    await DB.addSentLetter(letterData);

    await DB.addRecentRecipient({
        name: letterData.recipientName,
        designation: DOMElements.letterRecipientDesignation?.value,
        company: DOMElements.letterRecipientCompany?.value,
        address: DOMElements.letterRecipientAddress?.value
    });
    await refreshRecipientHistory();

    if (method === 'WhatsApp') {
        const phone = prompt("Enter WhatsApp phone number (with country code, e.g., 971501234567):");
        if (phone) {
            const text = encodeURIComponent(`Dear ${letterData.recipientName},\n\nPlease find the document regarding: ${letterData.subject}\n\nRegards,\nUrban Axis`);
            window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
        }
    } else if (method === 'Email' || method === 'Outlook') {
        const email = prompt("Enter recipient email:");
        if (email) {
            const mailto = `mailto:${email}?subject=${encodeURIComponent(letterData.subject)}&body=${encodeURIComponent(DOMElements.letterContentBody.textContent)}`;
            window.location.href = mailto;
        }
    }

    alert(`Letter marked as sent via ${method}.`);
    updateLetterCounts();
    updateLetterInfoDisplay('Sent');
}

function handleLoadTemplate() {
    const templateId = DOMElements.letterTypeSelect.value;
    const tpl = window.LetterTemplates.LIST[templateId];

    if (tpl) {
        DOMElements.letterSubjectInput.value = tpl.subject;
        DOMElements.letterContentBody.innerHTML = tpl.body.replace(/\n/g, '<br>');
    } else {
        DOMElements.letterSubjectInput.value = "Official Communication";
        DOMElements.letterContentBody.innerHTML = "Type your content here...";
    }
    updateWordCount();
    updateLetterInfoDisplay('Draft');
}

function updateWordCount() {
    const text = DOMElements.letterContentBody.textContent.trim();
    const count = text ? text.split(/\s+/).length : 0;
    DOMElements.infoWordCount.textContent = count;
}

function updateLetterInfoDisplay(status) {
    DOMElements.infoLetterType.textContent = DOMElements.letterTypeSelect.options[DOMElements.letterTypeSelect.selectedIndex].text;
    DOMElements.infoLetterTemplate.textContent = DOMElements.letterTemplateSelect.options[DOMElements.letterTemplateSelect.selectedIndex].text;
    DOMElements.infoLetterStatus.textContent = status.toLowerCase();
    DOMElements.infoLetterStatus.className = `badge ${status === 'Sent' ? 'success' : 'danger'}`;
}

async function renderDraftsTable() {
    const drafts = await DB.getAllLetterDrafts();
    const tbody = DOMElements.draftsListBody;
    tbody.innerHTML = '';
    drafts.forEach(d => {
        const row = tbody.insertRow();
        row.innerHTML = `
                <td>${new Date(d.timestamp).toLocaleDateString()}</td>
                <td>${d.recipientName}</td>
                <td>${d.subject}</td>
                <td>
                    <button class="small-button edit-draft-btn" data-id="${d.id}">Load</button>
                    <button class="small-button danger delete-draft-btn" data-id="${d.id}">Del</button>
                </td>
            `;
    });

    tbody.querySelectorAll('.edit-draft-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            const id = parseInt(e.target.dataset.id);
            const draft = (await DB.getAllLetterDrafts()).find(d => d.id === id);
            if (draft) {
                currentDraftId = draft.id;
                DOMElements.letterTypeSelect.value = draft.type;
                DOMElements.letterTemplateSelect.value = draft.template;
                DOMElements.letterRecipientName.value = draft.recipientName;
                DOMElements.letterRecipientDesignation.value = draft.recipientDesignation;
                DOMElements.letterRecipientCompany.value = draft.recipientCompany;
                DOMElements.letterRecipientAddress.value = draft.recipientAddress;
                DOMElements.letterSubjectInput.value = draft.subject;
                DOMElements.letterContentBody.innerHTML = draft.contentBody;
                document.querySelector('[data-sub-tab="compose-letter"]').click();
                updateLetterInfoDisplay('Draft');
                updateWordCount();
            }
        });
    });

    tbody.querySelectorAll('.delete-draft-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            if (confirm("Delete this draft?")) {
                await DB.deleteLetterDraft(parseInt(e.target.dataset.id));
                renderDraftsTable();
                updateLetterCounts();
            }
        });
    });
}

async function renderSentLettersTable() {
    const sent = await DB.getAllSentLetters();
    const tbody = DOMElements.sentListBody;
    tbody.innerHTML = '';
    sent.reverse().forEach(s => {
        const row = tbody.insertRow();
        row.innerHTML = `
                <td>${new Date(s.timestamp).toLocaleString()}</td>
                <td>${s.recipientName}</td>
                <td>${s.subject}</td>
                <td><span class="badge info">${s.method}</span></td>
                <td><button class="small-button danger delete-sent-btn" data-id="${s.id}">Del</button></td>
            `;
    });

    tbody.querySelectorAll('.delete-sent-btn').forEach(btn => {
        btn.addEventListener('click', async (e) => {
            if (confirm("Delete this record?")) {
                await DB.deleteSentLetter(parseInt(e.target.dataset.id));
                renderSentLettersTable();
                updateLetterCounts();
            }
        });
    });
}

function renderTemplatesCatalog() {
    const catalog = DOMElements.templatesCatalog;
    if (!catalog || !window.LetterTemplates) return;

    catalog.innerHTML = '';
    const templates = window.LetterTemplates.LIST;

    Object.values(templates).forEach(tpl => {
        const item = document.createElement('div');
        item.className = 'template-item tool-card';
        item.style.padding = '15px';
        item.innerHTML = `
                <span class="badge info" style="font-size: 0.7em; margin-bottom: 5px; display: inline-block;">${tpl.category}</span>
                <h5 style="margin: 5px 0;">${tpl.name}</h5>
                <p style="font-size: 0.85em; color: #666;">${tpl.description}</p>
                <button class="small-button use-template-btn" data-id="${tpl.id}" style="width: 100%; margin-top: 10px;">Use Template</button>
            `;
        catalog.appendChild(item);
    });

    catalog.querySelectorAll('.use-template-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            handleLoadTemplateFromId(e.target.dataset.id);
            document.querySelector('[data-sub-tab="compose-letter"]').click();
        });
    });
}

function handleLoadTemplateFromId(templateId) {
    const tpl = window.LetterTemplates.LIST[templateId];
    if (!tpl) return;
    DOMElements.letterSubjectInput.value = tpl.subject;
    DOMElements.letterContentBody.innerHTML = tpl.body.replace(/\n/g, '<br>');
    updateWordCount();
    updateLetterInfoDisplay('Draft');
}

async function refreshRecipientHistory() {
    const list = DOMElements.recipientHistoryList;
    if (!list) return;
    const history = await DB.getRecentRecipients(20);
    list.innerHTML = history.map(r => `<option value="${r.name}">${r.company || ''} - ${r.designation || ''}</option>`).join('');
    window._recipientHistory = history;
}

function handleRecipientInput(e) {
    const name = e.target.value;
    const match = (window._recipientHistory || []).find(r => r.name === name);
    if (match) {
        if (DOMElements.letterRecipientDesignation) DOMElements.letterRecipientDesignation.value = match.designation || '';
        if (DOMElements.letterRecipientCompany) DOMElements.letterRecipientCompany.value = match.company || '';
        if (DOMElements.letterRecipientAddress) DOMElements.letterRecipientAddress.value = match.address || '';
    }
}

function renderVatReport() {
    const tbody = DOMElements.vatReportBody;
    const monthlyInput = officeExpenses.reduce((acc, expense) => {
        if (!expense.date) return acc;
        const month = expense.date.substring(0, 7); 
        acc[month] = (acc[month] || 0) + expense.amount;
        return acc;
    }, {});

    const monthlyOutput = {};
    projectList.forEach(proj => {
        (proj.invoices || []).forEach(inv => {
            if (inv.status === 'Paid' || inv.status === 'Raised') {
                const month = inv.date.substring(0, 7);
                monthlyOutput[month] = (monthlyOutput[month] || 0) + parseFloat(inv.amount || 0);
            }
        });
    });

    const allMonths = [...new Set([...Object.keys(monthlyInput), ...Object.keys(monthlyOutput)])].sort().reverse();
    tbody.innerHTML = '';
    
    if (allMonths.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No data logged to calculate VAT.</td></tr>';
        return;
    }

    allMonths.forEach(month => {
        const expenseTotal = monthlyInput[month] || 0;
        const revenueTotal = monthlyOutput[month] || 0;
        const inputVat = expenseTotal * 0.05;
        const outputVat = revenueTotal * 0.05;
        const netVat = outputVat - inputVat;

        const monthOutputDetails = [];
        projectList.forEach(proj => {
            let projMonthRevenue = 0;
            (proj.invoices || []).forEach(inv => {
                if ((inv.status === 'Paid' || inv.status === 'Raised') && inv.date.startsWith(month)) {
                    projMonthRevenue += parseFloat(inv.amount || 0);
                }
            });
            if (projMonthRevenue > 0) {
                monthOutputDetails.push({
                    jobNo: proj.jobNo,
                    location: proj.location || 'N/A',
                    outputVat: projMonthRevenue * 0.05
                });
            }
        });

        const monthName = new Date(month + '-02').toLocaleString('default', { month: 'long', year: 'numeric' });

        if (monthOutputDetails.length === 0) {
            const row = tbody.insertRow();
            row.innerHTML = `
                <td>${monthName}</td>
                <td>-</td>
                <td>-</td>
                <td style="text-align:right;">${formatCurrency(0)}</td>
                <td style="text-align:right;">${formatCurrency(inputVat)}</td>
                <td style="text-align:right; font-weight:bold; color: ${netVat >= 0 ? 'red' : 'green'};">
                    ${formatCurrency(Math.abs(netVat))} ${netVat >= 0 ? '(Payable)' : '(Claimable)'}
                </td>
            `;
        } else {
            monthOutputDetails.forEach((detail, idx) => {
                const row = tbody.insertRow();
                if (idx === 0) {
                    row.innerHTML = `
                        <td rowspan="${monthOutputDetails.length}">${monthName}</td>
                        <td>${detail.jobNo}</td>
                        <td>${detail.location}</td>
                        <td style="text-align:right;">${formatCurrency(detail.outputVat)}</td>
                        <td rowspan="${monthOutputDetails.length}" style="text-align:right;">${formatCurrency(inputVat)}</td>
                        <td rowspan="${monthOutputDetails.length}" style="text-align:right; font-weight:bold; color: ${netVat >= 0 ? 'red' : 'green'};">
                            ${formatCurrency(Math.abs(netVat))} ${netVat >= 0 ? '(Payable)' : '(Claimable)'}
                        </td>
                    `;
                } else {
                    row.innerHTML = `
                        <td>${detail.jobNo}</td>
                        <td>${detail.location}</td>
                        <td style="text-align:right;">${formatCurrency(detail.outputVat)}</td>
                    `;
                }
            });
        }
    });
}

async function handleDownloadWPS() {
    const month = parseInt(DOMElements.payrollMonthSelect.value);
    const year = parseInt(DOMElements.payrollYearSelect.value);
    const monthName = DOMElements.payrollMonthSelect.options[month].text;

    const selectedIds = Array.from(document.querySelectorAll('.wps-staff-cb:checked')).map(cb => parseInt(cb.value));
    if (selectedIds.length === 0) { alert("Please select at least one staff member for the WPS generation."); return; }

    const employerId = "1234567890123";
    const creationDate = new Date().toISOString().split('T')[0].replace(/-/g, '');
    const creationTime = new Date().toTimeString().split(' ')[0].replace(/:/g, '').substring(0, 4);
    const monthYear = `${String(month + 1).padStart(2, '0')}${year}`;

    let sifContent = `EDR,${employerId},${creationDate},${creationTime},${monthYear}\n`;

    staffList.filter(s => selectedIds.includes(s.id)).forEach(staff => {
        const pctInput = document.getElementById(`wps-pct-${staff.id}`);
        const pct = pctInput ? (parseFloat(pctInput.value) || 100) / 100 : 1;
        
        const basic = (staff.grossSalary || 0) * 0.6 * pct;
        const allowances = (staff.grossSalary || 0) * 0.4 * pct;
        const bankId = "ADCB"; 
        const accNo = "IBANXXXXXXXXXXXXXXXX"; 

        sifContent += `SCR,${staff.emiratesId || '784-0000-0000000-0'},${bankId},${accNo},${basic.toFixed(2)},${allowances.toFixed(2)},0,30\n`;
    });

    const blob = new Blob([sifContent], { type: 'text/plain' });
    triggerDownload(blob, `WPS_SIF_${monthName}_${year}.txt`);
    alert("WPS SIF file generated successfully.");
}

async function handleAddReferralAccount() {
    const account = {
        name: DOMElements.refName.value.trim(),
        contact: DOMElements.refContact.value.trim(),
        phone: DOMElements.refPhone.value.trim(),
        email: DOMElements.refEmail.value.trim(),
        notes: DOMElements.refNotes.value.trim(),
        projectNo: DOMElements.refProjectNo.value 
    };
    if (!account.name) { alert('Please enter a name for the referral account.'); return; }
    await DB.addReferralAccount(account);
    alert('Referral account added.');
    [DOMElements.refName, DOMElements.refContact, DOMElements.refPhone, DOMElements.refEmail, DOMElements.refNotes, DOMElements.refProjectNo].forEach(el => el.value = '');
    await refreshDataAndRender();
}

async function handleAddOtherAccount() {
    const account = {
        name: DOMElements.otherName.value.trim(),
        contact: DOMElements.otherContact.value.trim(),
        phone: DOMElements.otherPhone.value.trim(),
        email: DOMElements.otherEmail.value.trim(),
        notes: DOMElements.otherNotes.value.trim(),
        projectNo: DOMElements.otherProjectNo.value 
    };
    if (!account.name) { alert('Please enter a name for the account.'); return; }
    await DB.addOtherAccount(account);
    alert('Account added.');
    [DOMElements.otherName, DOMElements.otherContact, DOMElements.otherPhone, DOMElements.otherEmail, DOMElements.otherNotes, DOMElements.otherProjectNo].forEach(el => el.value = '');
    await refreshDataAndRender();
}

function renderReferralAccounts() {
    const tbody = DOMElements.referralAccountsBody;
    tbody.innerHTML = '';
    if (referralAccounts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No referral accounts found.</td></tr>'; return;
    }
    referralAccounts.forEach(acc => {
        const linkedProjects = projectList.filter(p => p.referralSource === `account:${acc.id}`);
        const projectsHtml = linkedProjects.map(p => `<div>${p.jobNo}</div>`).join('') || 'N/A';
        const feesHtml = linkedProjects.map(p => {
            const feeValue = p.referralValue || 0;
            const feeType = p.referralType === 'percentage' ? '%' : ' AED';
            return `<div>${feeValue}${feeType}</div>`;
        }).join('') || 'N/A';

        const row = tbody.insertRow();
        row.innerHTML = `<td>${acc.name}</td><td>${acc.contact}</td><td>${acc.phone}</td><td>${acc.email}</td><td>${projectsHtml}</td><td>${feesHtml}</td><td><button class="danger-button small-btn" data-id="${acc.id}" data-type="referral">Delete</button></td>`;
    });
}

function renderOtherAccounts() {
    const tbody = DOMElements.otherAccountsBody;
    tbody.innerHTML = '';
    if (otherAccounts.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No other accounts found.</td></tr>'; return;
    }
    otherAccounts.forEach(acc => {
        const row = tbody.insertRow();
        row.innerHTML = `<td>${acc.name}</td><td>${acc.contact}</td><td>${acc.phone}</td><td>${acc.email}</td><td>${acc.projectNo || 'N/A'}</td><td><button class="danger-button small-btn" data-id="${acc.id}" data-type="other">Delete</button></td>`;
    });
}

async function handleAddAsset() {
    const asset = {
        itemCode: DOMElements.assetItemCode.value.trim(),
        type: DOMElements.assetType.value.trim(),
        location: DOMElements.assetLocation.value.trim(),
        department: DOMElements.assetDepartment.value.trim(),
        projectNo: DOMElements.assetProjectNo.value,
        price: parseFloat(DOMElements.assetPrice.value) || 0,
        salvageValue: parseFloat(DOMElements.assetSalvageValue.value) || 0,
        usefulLife: parseFloat(DOMElements.assetUsefulLife.value) || 5,
        depreciationRate: parseFloat(DOMElements.assetDepreciationRate.value) || 0,
        depreciationMethod: DOMElements.assetDepreciationMethod.value,
        autoCalculate: DOMElements.assetAutoCalculate.checked,
        purchaseDate: DOMElements.assetDate.value,
        warrantyExpiry: DOMElements.assetWarrantyExpiry.value,
        note1: DOMElements.assetNote1.value.trim(),
        note2: DOMElements.assetNote2.value.trim(),
    };
    if (!asset.itemCode || !asset.type) { alert('Please provide at least an Item Code and Type.'); return; }
    await DB.addAsset(asset);
    alert('Asset added successfully.');
    [DOMElements.assetItemCode, DOMElements.assetType, DOMElements.assetLocation, DOMElements.assetDepartment, DOMElements.assetProjectNo, DOMElements.assetPrice, DOMElements.assetSalvageValue, DOMElements.assetUsefulLife, DOMElements.assetDepreciationRate, DOMElements.assetDate, DOMElements.assetWarrantyExpiry, DOMElements.assetNote1, DOMElements.assetNote2].forEach(el => el.value = '');
    await refreshDataAndRender();
}

function calculateDepreciation(asset) {
    if (!asset.autoCalculate) return asset.price;

    const cost = asset.price;
    const salvage = asset.salvageValue || 0;
    const life = asset.usefulLife || 5;
    const purchaseDate = new Date(asset.purchaseDate);
    const today = new Date();

    const diffTime = Math.abs(today - purchaseDate);
    const yearsPassed = diffTime / (1000 * 60 * 60 * 24 * 365.25);

    if (yearsPassed >= life) return salvage;

    switch (asset.depreciationMethod) {
        case 'double-declining':
            const r = 2 / life;
            return cost * Math.pow(1 - r, yearsPassed);

        case 'syd':
            const sumDigits = (life * (life + 1)) / 2;
            const depreciableAmount = cost - salvage;
            let totalDepr = 0;
            const fullYears = Math.floor(yearsPassed);
            for (let i = 0; i < fullYears; i++) {
                totalDepr += depreciableAmount * ((life - i) / sumDigits);
            }
            const remainingFraction = yearsPassed - fullYears;
            totalDepr += depreciableAmount * ((life - fullYears) / sumDigits) * remainingFraction;
            return Math.max(salvage, cost - totalDepr);

        case 'straight-line':
        default:
            const annualDepr = (cost - salvage) / life;
            return Math.max(salvage, cost - (annualDepr * yearsPassed));
    }
}

function renderAssetList() {
    const tbody = DOMElements.assetListBody;
    if (!tbody) return;
    tbody.innerHTML = '';
    if (!assetList || assetList.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;">No assets found.</td></tr>';
        return;
    }
    assetList.forEach(asset => {
        const row = tbody.insertRow();
        const currentValue = calculateDepreciation(asset);
        const deprToDate = asset.price - currentValue;

        row.innerHTML = `
                <td>${asset.itemCode}</td>
                <td>${asset.type}</td>
                <td>${asset.location}</td>
                <td>${asset.department}</td>
                <td>${asset.projectNo || 'N/A'}</td>
                <td>${formatCurrency(asset.price)}</td>
                <td style="color: #666; font-size:0.85em;">
                    ${asset.depreciationMethod === 'straight-line' ? 'SL' : asset.depreciationMethod === 'double-declining' ? 'DDB' : 'SYD'}
                </td>
                <td style="color: #e67e22;">${formatCurrency(deprToDate)}</td>
                <td style="color: #27ae60; font-weight: bold;">${formatCurrency(currentValue)}</td>
                <td>${formatDate(asset.purchaseDate)}</td>
                <td><button class="danger-button small-btn" data-id="${asset.id}" data-type="asset">Delete</button></td>
            `;
    });
}

async function handleExportXML() {
    alert("Preparing XML export...");
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<urbanAxisData>\n';
    const toXML = (data, tagName) => {
        let xml = '';
        for (const item of data) {
            xml += `  <${tagName}>\n`;
            for (const key in item) {
                const value = item[key] ? String(item[key]).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;') : '';
                if (typeof item[key] === 'object' && item[key] !== null) xml += `    <${key}>${JSON.stringify(item[key])}</${key}>\n`;
                else xml += `    <${key}>${value}</${key}>\n`;
            }
            xml += `  </${tagName}>\n`;
        }
        return xml;
    };
    xml += '<staffList>\n' + toXML(staffList, 'staff') + '</staffList>\n';
    xml += '<officeExpenses>\n' + toXML(officeExpenses, 'expense') + '</officeExpenses>\n';
    xml += '<referralAccounts>\n' + toXML(referralAccounts, 'account') + '</referralAccounts>\n';
    xml += '<otherAccounts>\n' + toXML(otherAccounts, 'account') + '</otherAccounts>\n';
    xml += '<assets>\n' + toXML(assetList, 'asset') + '</assets>\n';
    xml += '<projects>\n' + toXML(projectList, 'project') + '</projects>\n';
    xml += '</urbanAxisData>';
    const blob = new Blob([xml], { type: 'application/xml' });
    triggerDownload(blob, 'UrbanAxis_AllData.xml');
}

async function handleExportZIP() {
    if (typeof JSZip === 'undefined') { alert('ZIP library is not loaded. Cannot create ZIP file.'); return; }
    alert("Preparing ZIP export...");
    const zip = new JSZip();
    zip.file("staff.json", JSON.stringify(staffList, null, 2));
    zip.file("expenses.json", JSON.stringify(officeExpenses, null, 2));
    zip.file("referral_accounts.json", JSON.stringify(referralAccounts, null, 2));
    zip.file("other_accounts.json", JSON.stringify(otherAccounts, null, 2));
    zip.file("assets.json", JSON.stringify(assetList, null, 2));
    zip.file("projects.json", JSON.stringify(projectList, null, 2));
    const blob = await zip.generateAsync({ type: "blob" });
    triggerDownload(blob, 'UrbanAxis_AllData.zip');
}

function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function handleTableActions(e) {
    if (e.target.matches('.export-csv-btn')) {
        exportTableToCSV(e.target.dataset.tableId, `${e.target.dataset.filename || 'export'}.csv`);
    }
    if (e.target.matches('.print-pdf-btn')) {
        printElementToPDF(e.target.dataset.elementId, e.target.dataset.filename || 'document');
    }
    if (e.target.matches('.danger-button[data-type="referral"]')) {
        if (confirm('Delete this referral account?')) DB.deleteReferralAccount(parseInt(e.target.dataset.id)).then(refreshDataAndRender);
    }
    if (e.target.matches('.danger-button[data-type="other"]')) {
        if (confirm('Delete this account?')) DB.deleteOtherAccount(parseInt(e.target.dataset.id)).then(refreshDataAndRender);
    }
    if (e.target.matches('.danger-button[data-type="asset"]')) {
        if (confirm('Delete this asset?')) DB.deleteAsset(parseInt(e.target.dataset.id)).then(refreshDataAndRender);
    }
    if (e.target.matches('.danger-button[data-type="annual-expense"]')) {
        if (confirm('Delete this annual expense?')) DB.delete(DB.STORES.OFFICE_EXPENSES, parseInt(e.target.dataset.id)).then(refreshDataAndRender);
    }
    if (e.target.matches('.delete-hr-doc-btn')) {
        if (confirm('Delete this HR document?')) {
            if (DB.deleteHRDocument) {
                DB.deleteHRDocument(parseInt(e.target.dataset.id)).then(refreshDataAndRender);
            }
        }
    }
    if (e.target.matches('.add-to-ledger-btn')) {
        const { desc, amount, date } = e.target.dataset;
        if (confirm(`Add "${desc}" of AED ${amount} to Ledger?`)) {
            if (window.LedgerManager) {
                window.LedgerManager.addEntry({
                    date: date,
                    description: `Annual Expense: ${desc}`,
                    account: 'Miscellaneous',
                    debit: parseFloat(amount) || 0,
                    credit: 0,
                    note: 'Added from Annual Expenses tab'
                }).then(() => { alert('Added to Ledger successfully.'); });
            } else { alert('Ledger Manager not found.'); }
        }
    }
}

function exportTableToCSV(tableId, filename) {
    const table = document.getElementById(tableId);
    if (!table) return;
    let csv = [];
    const rows = table.querySelectorAll("tr");
    for (const row of rows) {
        const cols = row.querySelectorAll("td, th");
        const rowData = [];
        for (const col of cols) {
            if (col.querySelector('button')) continue;
            let data = col.innerText.replace(/(\r\n|\n|\r)/gm, " ").replace(/(\s\s)/gm, " ").replace(/"/g, '""');
            rowData.push(`"${data}"`);
        }
        csv.push(rowData.join(","));
    }
    triggerDownload(new Blob([csv.join("\n")], { type: "text/csv" }), filename);
}

async function printElementToPDF(elementId, filename) {
    if (!window.PDFGenerator) { alert('PDF Generator is not available.'); return; }
    await PDFGenerator.generate({ previewId: elementId, fileName: filename, pageSize: 'a4_landscape' });
}

function handleFileImport(e) {
    if (!e.target.matches('.import-csv-input')) return;
    const file = e.target.files[0];
    const type = e.target.dataset.type;
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
        const lines = event.target.result.split('\n').filter(line => line.trim() !== '');
        if (lines.length < 2) { alert('CSV file is empty or has only a header.'); return; }
        
        const headers = lines.shift().split(',').map(h => h.trim().toLowerCase());
        const requiredHeaders = ['name', 'contact', 'phone', 'email'];
        if (!requiredHeaders.every(h => headers.includes(h))) {
            alert(`Import failed. CSV must contain headers: ${requiredHeaders.join(', ')}`); return;
        }

        const records = lines.map(line => {
            const values = line.split(',');
            const record = {};
            headers.forEach((header, i) => { record[header] = values[i]?.replace(/"/g, '').trim() || ''; });
            return record;
        });

        try {
            if (type === 'referral') { for (const rec of records) await DB.addReferralAccount(rec); }
            else if (type === 'other') { for (const rec of records) await DB.addOtherAccount(rec); }
            alert(`${records.length} records imported successfully.`);
            await refreshDataAndRender();
        } catch (err) {
            console.error('Import error:', err);
            alert('An error occurred during import. Check console for details.');
        }
    };
    e.target.value = ''; 
}

function renderInvoicesTab() {
    const tbody = document.getElementById('invoices-list-body');
    if (!tbody) return;
    tbody.innerHTML = '';

    let allInvoices = [];
    (projectList || []).forEach(proj => {
        if (proj.invoices && Array.isArray(proj.invoices)) {
            proj.invoices.forEach(inv => {
                allInvoices.push({
                    ...inv,
                    jobNo: proj.jobNo,
                    projectDescription: proj.projectDescription,
                    projectType: proj.projectType,
                    clientName: proj.clientName,
                    location: proj.location,
                    amount: parseFloat(inv.total || inv.amount || 0),
                    received: parseFloat(inv.paymentDetails?.amountPaid || inv.received || 0),
                    feePercentage: parseFloat(inv.feePercentage || 0)
                });
            });
        }
    });

    const query = (document.getElementById('inv-search')?.value || '').toLowerCase();
    const typeFilter = document.getElementById('inv-filter-type')?.value;
    const dateStart = document.getElementById('inv-date-start')?.value;
    const dateEnd = document.getElementById('inv-date-end')?.value;
    const minAmount = parseFloat(document.getElementById('inv-min-amount')?.value) || 0;
    const maxAmount = parseFloat(document.getElementById('inv-max-amount')?.value) || Infinity;
    const minFee = parseFloat(document.getElementById('inv-fee-percent')?.value) || 0;
    const onlyReferral = document.getElementById('inv-filter-referral')?.checked;

    let filtered = allInvoices.filter(inv => {
        const textMatch = (
            (inv.invoiceNo || '').toLowerCase().includes(query) ||
            (inv.clientName || '').toLowerCase().includes(query) ||
            (inv.projectDescription || '').toLowerCase().includes(query)
        );
        if (!textMatch) return false;
        if (dateStart && inv.date < dateStart) return false;
        if (dateEnd && inv.date > dateEnd) return false;
        if (typeFilter && inv.projectType !== typeFilter) return false;
        if (inv.amount < minAmount) return false;
        if (inv.amount > maxAmount) return false;
        if (minFee > 0 && inv.feePercentage < minFee) return false;
        if (onlyReferral && (!inv.referral || inv.referral.trim() === '')) return false;
        return true;
    });

    const sortBy = document.getElementById('inv-sort-by')?.value || 'date-desc';
    filtered.sort((a, b) => {
        if (sortBy === 'date-desc') return new Date(b.date) - new Date(a.date);
        if (sortBy === 'date-asc') return new Date(a.date) - new Date(b.date);
        if (sortBy === 'amount-desc') return b.amount - a.amount;
        if (sortBy === 'amount-asc') return a.amount - b.amount;
        if (sortBy === 'client') return (a.clientName || '').localeCompare(b.clientName || '');
        if (sortBy === 'project') return (a.projectDescription || '').localeCompare(b.projectDescription || '');
        if (sortBy === 'location') return (a.location || '').localeCompare(b.location || '');
        return 0;
    });

    let totalInvoiced = 0;
    let totalReceived = 0;
    let totalReferralFee = 0;

    const visibleCols = Array.from(DOMElements.invColumnSelector?.querySelectorAll('input[type="checkbox"]:checked') || []).map(cb => cb.dataset.col);
    const headerRow = document.getElementById('invoices-header-row');
    if (headerRow) {
        headerRow.querySelectorAll('th').forEach(th => {
            th.style.display = visibleCols.includes(th.dataset.col) ? '' : 'none';
        });
    }

    filtered.forEach(inv => {
        totalInvoiced += inv.amount;
        totalReceived += inv.received || 0;
        if (inv.referral && inv.feePercentage > 0) totalReferralFee += inv.amount * (inv.feePercentage / 100);

        const row = tbody.insertRow();
        let statusBadge = '';
        if (inv.status === 'Paid') statusBadge = '<span class="badge success">Paid</span>';
        else if (inv.status === 'Cancelled') statusBadge = '<span class="badge danger">Cancelled</span>';
        else statusBadge = '<span class="badge warning">Raised</span>';

        const cells = {
            date: `<td>${formatDate(inv.date)}</td>`,
            invoiceNo: `<td>${inv.invoiceNo || '-'}</td>`,
            projectNo: `<td>${inv.jobNo || '-'}</td>`,
            project: `<td>${inv.projectDescription || '-'}</td>`,
            client: `<td>${inv.clientName || '-'}</td>`,
            type: `<td>${inv.projectType || '-'}</td>`,
            location: `<td>${inv.location || '-'}</td>`,
            amount: `<td style="text-align:right;">${formatCurrency(inv.amount)}</td>`,
            received: `<td style="text-align:right;">${formatCurrency(inv.received)}</td>`,
            balance: `<td style="text-align:right; font-weight:bold;">${formatCurrency(inv.amount - (inv.received || 0))}</td>`,
            feePercent: `<td style="text-align:center;">${inv.feePercentage}%</td>`,
            referral: `<td>${inv.referral || '-'}</td>`,
            status: `<td>${statusBadge}</td>`
        };

        let rowHtml = '';
        visibleCols.forEach(col => { if (cells[col]) rowHtml += cells[col]; });
        row.innerHTML = rowHtml;
    });

    if (filtered.length === 0) tbody.innerHTML = '<tr><td colspan="11" style="text-align:center;">No invoices found matching filters.</td></tr>';

    document.getElementById('inv-total-amount').textContent = formatCurrency(totalInvoiced);
    document.getElementById('inv-total-received').textContent = formatCurrency(totalReceived);
    document.getElementById('inv-total-referral').textContent = formatCurrency(totalReferralFee);
    document.getElementById('inv-total-vat').textContent = formatCurrency(totalInvoiced * 0.05);
    document.getElementById('inv-total-outstanding').textContent = formatCurrency(totalInvoiced - totalReceived);
}

function renderProjectInvoicesTab() {
    const tbody = document.getElementById('project-invoices-summary-body');
    if (!tbody) return;
    tbody.innerHTML = '';
    const selectedProject = document.getElementById('project-invoice-project-select')?.value;

    let projectsToRender = projectList;
    if (selectedProject) projectsToRender = projectList.filter(p => p.jobNo === selectedProject);

    if (projectsToRender.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;">No project invoices found.</td></tr>';
        return;
    }

    projectsToRender.forEach(proj => {
        const totalProjectAmount = parseFloat(proj.fees) || 0;
        let totalInvoiced = 0;
        (proj.invoices || []).forEach(inv => {
            if ((inv.status || '').toLowerCase() === 'paid') totalInvoiced += parseFloat(inv.amount || inv.total || 0);
        });
        const balance = totalProjectAmount - totalInvoiced;

        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${proj.jobNo}</td>
            <td>${proj.clientName || '-'}</td>
            <td style="text-align:right;">${formatCurrency(totalProjectAmount)}</td>
            <td style="text-align:right;">${formatCurrency(totalInvoiced)}</td>
            <td style="text-align:right; font-weight:bold;">${formatCurrency(balance)}</td>
        `;
    });
}

// --- Missing Implementations for HR Documents and Staff Details ---
async function handleAddHrDocument() {
    const fileInput = DOMElements.hrDocFile;
    const desc = DOMElements.hrDocDesc.value.trim();
    const category = DOMElements.hrDocCategory.value;
    const ref = DOMElements.hrDocRef.value.trim();
    const expiry = DOMElements.hrDocExpiry.value;

    if (!desc || !fileInput.files[0]) {
        alert('Please provide a document file and description.');
        return;
    }

    const file = fileInput.files[0];
    const fileUrl = await readFileAsDataURL(file);

    let finalFileName = file.name;
    if (window.App && window.App.formatDriveFileName) {
        const userRole = window.localStorage.getItem('currentUser') ? JSON.parse(window.localStorage.getItem('currentUser')).department : 'Hr';
        finalFileName = window.App.formatDriveFileName(file.name, userRole, file.size, 'Hr', category, 'gen', 'none', expiry);
    }

    const doc = {
        date: new Date().toISOString().split('T')[0],
        category,
        description: desc,
        refTag: ref,
        expiryDate: expiry,
        fileUrl,
        fileName: finalFileName
    };

    if (DB.addHRDocument) {
        await DB.addHRDocument(doc);
    } else if (DB.putHRDocument) {
        await DB.putHRDocument(doc);
    } else {
        hrDocuments.push(doc);
    }
    
    alert('HR Document uploaded successfully.');
    
    DOMElements.hrDocDesc.value = '';
    DOMElements.hrDocRef.value = '';
    DOMElements.hrDocExpiry.value = '';
    DOMElements.hrDocFile.value = '';
    
    await refreshDataAndRender();
}

function renderHrDocumentsTab() {
    const tbody = DOMElements.hrUploadsListBody;
    if (!tbody) return;
    tbody.innerHTML = '';
    
    if (!hrDocuments || hrDocuments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No HR documents found.</td></tr>';
        return;
    }
    
    hrDocuments.forEach(doc => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${formatDate(doc.date)}</td>
            <td>${doc.category}</td>
            <td>${doc.description}</td>
            <td>${doc.refTag || '-'}</td>
            <td>${formatDate(doc.expiryDate) || '-'}</td>
            <td style="display: flex; gap: 5px;">
                ${doc.fileUrl ? `<a href="${doc.fileUrl}" download="${doc.fileName || 'document'}" class="secondary-button small-btn" style="text-decoration:none;">DL</a>` : ''}
                <button class="danger-button small-btn delete-hr-doc-btn" data-id="${doc.id}">Del</button>
            </td>
        `;
    });
}

async function handleAddStaffDocument() {
    const staff = staffList.find(s => s.id === currentEditingStaffId);
    if (!staff) return;

    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'application/pdf,image/*';
    fileInput.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const category = prompt("Enter document category (e.g. Visa, ID, Certificate):") || 'General';
        const description = prompt("Enter document description:") || file.name;
        const expiry = prompt("Enter expiry date (YYYY-MM-DD) or leave blank:") || '';

        const fileUrl = await readFileAsDataURL(file);

        let finalFileName = file.name;
        if (window.App && window.App.formatDriveFileName) {
            const userRole = window.localStorage.getItem('currentUser') ? JSON.parse(window.localStorage.getItem('currentUser')).department : 'Hr';
            finalFileName = window.App.formatDriveFileName(file.name, userRole, file.size, 'Staff Docs', category, 'gen', 'none', expiry);
        }

        if (!staff.documents) staff.documents = [];
        staff.documents.push({
            id: Date.now(),
            category,
            description,
            expiryDate: expiry,
            fileUrl,
            fileName: finalFileName
        });

        await DB.putHRData(staff);
        renderStaffDocuments(staff);
        alert('Staff document added.');
    };
    fileInput.click();
}

function renderStaffDocuments(staff) {
    const tbody = DOMElements.modalStaffDocsHistory;
    if (!tbody) return;
    tbody.innerHTML = '';
    
    if (!staff.documents || staff.documents.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;">No documents added.</td></tr>';
        return;
    }
    
    staff.documents.forEach((doc, idx) => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${doc.category}</td>
            <td>${doc.description}</td>
            <td>${doc.expiryDate ? formatDate(doc.expiryDate) : '-'}</td>
            <td style="display: flex; gap: 5px;">
                ${doc.fileUrl ? `<a href="${doc.fileUrl}" download="${doc.fileName || 'document'}" class="secondary-button small-btn" style="text-decoration:none; padding: 2px 6px; font-size: 0.8em;">View</a>` : ''}
                <button class="danger-button small-btn delete-staff-doc-btn" data-index="${idx}" style="padding: 2px 6px; font-size: 0.8em;">Del</button>
            </td>
        `;
    });
}

function renderStaffIncrements(staff) {
    const tbody = DOMElements.modalIncrementsHistory;
    if (!tbody) return;
    tbody.innerHTML = '';
    
    if (!staff.increments || staff.increments.length === 0) {
        tbody.innerHTML = '<tr><td colspan="2" style="text-align:center;">No increments.</td></tr>';
        return;
    }
    
    staff.increments.slice().sort((a,b) => new Date(b.date) - new Date(a.date)).forEach(inc => {
        const row = tbody.insertRow();
        row.innerHTML = `
            <td>${formatDate(inc.date)}</td>
            <td style="text-align:right;">${formatCurrency(inc.amount)}</td>
        `;
    });
}
