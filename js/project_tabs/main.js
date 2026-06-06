App.ProjectTabs.Main = (() => {

    function init() {
        const container = document.getElementById('main-tab');
        if (!container) return;

        const getFormattedInputHtml = (id, label, type = 'text', placeholder = '', isTextarea = false) => {
            const inputHtml = isTextarea 
                ? `<textarea id="${id}" rows="2" placeholder="${placeholder}"></textarea>`
                : `<input type="${type}" id="${id}" placeholder="${placeholder}">`;
                
            return `
                <div class="input-group">
                    <label for="${id}">${label}</label>
                    <div class="input-with-actions">
                        ${inputHtml}
                        <div class="format-actions">
                            <button type="button" class="format-btn" data-action="upper" data-target="${id}" title="Uppercase">U</button>
                            <button type="button" class="format-btn" data-action="lower" data-target="${id}" title="Lowercase">l</button>
                            <button type="button" class="format-btn" data-action="proper" data-target="${id}" title="Proper Case">P</button>
                        </div>
                    </div>
                </div>
            `;
        };

        container.innerHTML = `
        <div style="margin-bottom: 20px; border: 1px solid #ddd; padding: 10px; border-radius: 6px; background-color: #f8f9fa;">
            <div id="importProjectDetailsHeader" style="cursor: pointer; display: flex; align-items: center; justify-content: space-between; font-weight: bold; color: #4363d8;">
                <span>▶ Import Details from Project</span>
            </div>
            <div id="importProjectDetailsContent" style="display: none; margin-top: 15px;">
                <div class="input-group">
                    <label>Select Data to Import</label>
                    <div style="display: flex; gap: 15px; margin-bottom: 15px;">
                        <label><input type="checkbox" id="importMainDetails" checked> Main</label>
                        <label><input type="checkbox" id="importScopeSettings" checked> Scope</label>
                        <label><input type="checkbox" id="importFeeSettings" checked> Fee</label>
                        <label><input type="checkbox" id="importLetterSettings" checked> Letter</label>
                        <label><input type="checkbox" id="importToolsSettings" checked> Tools</label>
                    </div>
                </div>
                <div class="input-group">
                    <label for="importFromProject">Select an existing project</label>
                    <select id="importFromProject">
                        <option value="">-- Select Project --</option>
                    </select>
                </div>
            </div>
        </div>
        
        <h3>Project Info</h3>
        <div class="input-group-grid">
            ${getFormattedInputHtml('jobNo', 'Project ID / Job No.')}
            <div class="input-group"><label for="agreementDate">Agreement Date</label><input type="date" id="agreementDate"></div>
        </div>
        <div class="input-group"><label for="revisionDate">Revision Date (for Scope)</label><input type="date" id="revisionDate"></div>
        <div class="input-group"><label for="projectStatus">Project Status</label><select id="projectStatus"><option>Pending</option><option>In Progress</option><option>Under Supervision</option><option>On Hold</option><option>Completed</option></select></div>
        <div class="input-group" id="supervisionStartDateGroup" style="display: none;">
            <label for="supervisionStartDate">Supervision Start Date</label>
            <input type="date" id="supervisionStartDate">
        </div>
        <h3>Client Details</h3>
        ${getFormattedInputHtml('clientName', "Client's Name")}
        <div class="input-group-grid">
            <div class="input-group"><label for="clientMobile">Mobile No.</label><input type="text" id="clientMobile"></div>
            <div class="input-group"><label for="clientEmail">Email Address</label><input type="email" id="clientEmail"></div>
        </div>
        <div class="input-group-grid">
            ${getFormattedInputHtml('clientPOBox', 'Client P.O. Box')}
            ${getFormattedInputHtml('clientTrn', 'Client TRN')}
        </div>
        <h3>Project Details</h3>
        <div class="input-group" id="scope-of-work-container">
            <label>Scope of Work</label>
            <div class="checkbox-group" id="scope-of-work-checkboxes"></div>
            <div id="otherScopeTypeContainer" class="other-input-container" style="display:none; margin-left: 20px;">
                <div class="input-with-actions">
                    <input type="text" id="otherScopeType" placeholder="Specify Other Scope">
                    <div class="format-actions">
                        <button type="button" class="format-btn" data-action="upper" data-target="otherScopeType">U</button>
                        <button type="button" class="format-btn" data-action="lower" data-target="otherScopeType">l</button>
                        <button type="button" class="format-btn" data-action="proper" data-target="otherScopeType">P</button>
                    </div>
                </div>
            </div>
        </div>
        <div class="input-group">
            <label for="authority">Authority</label>
            <select id="authority"><option value="">-- Select --</option><option>DM</option><option>DDA</option><option>Trakhees</option><option>Dubai South</option><option>DCCM</option><option>JAFZA</option><option>Other</option></select>
            <div id="otherAuthorityContainer" class="other-input-container" style="display: none; margin-top: 5px;">
                <div class="input-with-actions">
                    <input type="text" id="otherAuthority" placeholder="Specify Authority">
                    <div class="format-actions">
                        <button type="button" class="format-btn" data-action="upper" data-target="otherAuthority">U</button>
                        <button type="button" class="format-btn" data-action="lower" data-target="otherAuthority">l</button>
                        <button type="button" class="format-btn" data-action="proper" data-target="otherAuthority">P</button>
                    </div>
                </div>
            </div>
        </div>
        <div class="input-group-grid">
            <div class="input-group">
                <label for="developer">Developer</label>
                <select id="developer"></select>
                <div id="otherDeveloperContainer" class="other-input-container" style="display:none; margin-top:5px;">
                    <div class="input-with-actions">
                        <input type="text" id="otherDeveloper" placeholder="Specify Developer">
                        <div class="format-actions">
                            <button type="button" class="format-btn" data-action="upper" data-target="otherDeveloper">U</button>
                            <button type="button" class="format-btn" data-action="lower" data-target="otherDeveloper">l</button>
                            <button type="button" class="format-btn" data-action="proper" data-target="otherDeveloper">P</button>
                        </div>
                    </div>
                </div>
            </div>
            <div class="input-group">
                <label for="nocAuthority">NOC Authority</label>
                <select id="nocAuthority"></select>
                <div id="otherNocAuthorityContainer" class="other-input-container" style="display:none; margin-top:5px;">
                    <div class="input-with-actions">
                        <input type="text" id="otherNocAuthority" placeholder="Specify NOC Authority">
                        <div class="format-actions">
                            <button type="button" class="format-btn" data-action="upper" data-target="otherNocAuthority">U</button>
                            <button type="button" class="format-btn" data-action="lower" data-target="otherNocAuthority">l</button>
                            <button type="button" class="format-btn" data-action="proper" data-target="otherNocAuthority">P</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div class="input-group">
            <label for="projectType">Project Type</label>
            <select id="projectType"><option value="">-- Select --</option><option>Residential Building</option><option>Commercial Building</option><option>Villa</option><option>Warehouse</option><option>School</option><option>Group of villas</option><option>Townhouse</option><option>Factory</option><option>Office</option><option>Labour Camp</option><option>Hospital</option><option>Mall</option><option>Masque</option><option>Temple</option><option>Auditorium</option><option>Museum</option> <option>Palace</option><option>Staff Accommodation</option><option>University</option><option>Nursary</option><option>Car Parking</option><option>Resort</option><option>Resturant</option><option>Other</option></select>
            <div id="otherProjectTypeContainer" class="other-input-container" style="display:none; margin-top:5px;">
                <div class="input-with-actions">
                    <input type="text" id="otherProjectType" placeholder="Specify Project Type">
                    <div class="format-actions">
                        <button type="button" class="format-btn" data-action="upper" data-target="otherProjectType">U</button>
                        <button type="button" class="format-btn" data-action="lower" data-target="otherProjectType">l</button>
                        <button type="button" class="format-btn" data-action="proper" data-target="otherProjectType">P</button>
                    </div>
                </div>
            </div>
        </div>
        ${getFormattedInputHtml('projectDescription', 'Project Description', 'text', '', true)}
        <div class="input-group-grid">
            ${getFormattedInputHtml('mainSubject', 'Document Subject (Override)', 'text', 'e.g. Scope of Work and Fee Proposal')}
            ${getFormattedInputHtml('mainProjectDetails', 'Project Details (Override)', 'text', 'e.g. Proposed Villa for Mr. X')}
        </div>
        <div class="input-group-grid">
            ${getFormattedInputHtml('plotNo', 'Plot No.')}
            ${getFormattedInputHtml('area', 'Area')}
        </div>
        <div class="input-group"><label for="builtUpArea">Built-up Area (sq ft)</label><input type="number" id="builtUpArea" value="10000"></div>
        
        <h3>Referral & Contractor</h3>
        <div class="input-group-grid">
            <div class="input-group">
                <label for="referralSource">Referral Source</label>
                <select id="referralSource">
                    <option value="">-- No Referral --</option>
                </select>
            </div>
            <div class="input-group">
                <label for="contractor">Contractor</label>
                <input type="text" id="contractor">
            </div>
        </div>
        <div class="input-group-grid" id="referralDetailsGroup" style="display: none;">
            <div class="input-group">
                <label for="referralValue">Referral Value</label>
                <input type="number" id="referralValue" step="0.01">
            </div>
            <div class="input-group">
                <label for="referralType">Value Type</label>
                <select id="referralType">
                    <option value="amount">Amount (AED)</option>
                    <option value="percentage">Percentage (%)</option>
                </select>
            </div>
        </div>

        <div id="projectLogoGroup" style="display: none; margin-top: 15px; padding: 10px; border: 1px dashed #ccc; border-radius: 4px;">
            <label for="projectLogoInput">Project Logo (Visible in Detail View)</label>
            <input type="file" id="projectLogoInput" accept="image/*" style="margin-top: 5px;">
            <div id="projectLogoPreview" style="margin-top: 10px;"></div>
            <button type="button" id="remove-logo-btn" class="secondary-button" style="display: none; margin-top: 5px;">Remove Logo</button>
        </div>
    `;

        // Populate Developer and NOC Authority
        if (CONTENT && CONTENT.DEVELOPER_DETAILS) {
            const devSelect = document.getElementById('developer');
            if (devSelect) devSelect.innerHTML = '<option value="">-- Select --</option>' + Object.keys(CONTENT.DEVELOPER_DETAILS).map(k => `<option value="${k}">${CONTENT.DEVELOPER_DETAILS[k].name}</option>`).join('') + '<option value="Other">Other</option>';
        }
        if (CONTENT && CONTENT.AUTHORITY_DETAILS) {
            const nocSelect = document.getElementById('nocAuthority');
            if (nocSelect) nocSelect.innerHTML = '<option value="">-- Select --</option>' + Object.keys(CONTENT.AUTHORITY_DETAILS).map(k => `<option value="${k}">${CONTENT.AUTHORITY_DETAILS[k].name}</option>`).join('') + '<option value="Other">Other</option>';
        }

        // Populate Scope of Work checkboxes
        const scopeCheckboxContainer = document.getElementById('scope-of-work-checkboxes');
        if (CONTENT && CONTENT.SCOPE_OF_WORK_DETAILS) {
            for (const key in CONTENT.SCOPE_OF_WORK_DETAILS) {
                const scope = CONTENT.SCOPE_OF_WORK_DETAILS[key];
                scopeCheckboxContainer.innerHTML += `<label><input type="checkbox" name="scopeOfWorkType" value="${key}"> ${key}</label>`;
            }
        }
        scopeCheckboxContainer.innerHTML += `<label><input type="checkbox" name="scopeOfWorkType" value="Other"> Other</label>`;

        // Populate Referral Source Pulldown
        const populateReferralSources = async () => {
            const referralSelect = document.getElementById('referralSource');
            const [hrData, referralAccounts] = await Promise.all([
                DB.getAllHRData(),
                DB.getAllReferralAccounts()
            ]);

            // Add HR Staff
            const hrGroup = document.createElement('optgroup');
            hrGroup.label = "HR / Staff";
            hrData.forEach(staff => {
                const opt = document.createElement('option');
                opt.value = `staff:${staff.id}`;
                opt.textContent = staff.name;
                hrGroup.appendChild(opt);
            });
            referralSelect.appendChild(hrGroup);

            // Add Office/Referral Accounts
            const officeGroup = document.createElement('optgroup');
            officeGroup.label = "Office / Referral Accounts";
            referralAccounts.forEach(acc => {
                const opt = document.createElement('option');
                opt.value = `account:${acc.id}`;
                opt.textContent = acc.name;
                officeGroup.appendChild(opt);
            });
            referralSelect.appendChild(officeGroup);
        };
        populateReferralSources();

        // Event listener for referral source visibility
        document.getElementById('referralSource').addEventListener('change', (e) => {
            document.getElementById('referralDetailsGroup').style.display = e.target.value ? 'grid' : 'none';
        });

        // Logo Handling
        const logoInput = document.getElementById('projectLogoInput');
        const logoPreview = document.getElementById('projectLogoPreview');
        const removeLogoBtn = document.getElementById('remove-logo-btn');

        logoInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (file) {
                const dataUrl = await App.readFileAsDataURL(file);
                logoPreview.innerHTML = `<img src="${dataUrl}" style="max-width: 150px; border-radius: 4px;">`;
                removeLogoBtn.style.display = 'block';
                logoInput.dataset.value = dataUrl;
            }
        });

        removeLogoBtn.addEventListener('click', () => {
            logoInput.value = '';
            logoPreview.innerHTML = '';
            removeLogoBtn.style.display = 'none';
            delete logoInput.dataset.value;
        });

        // Cache elements after they are created
        Object.assign(App.DOMElements, {
            jobNo: document.getElementById('jobNo'),
            agreementDate: document.getElementById('agreementDate'),
            revisionDate: document.getElementById('revisionDate'),
            projectStatus: document.getElementById('projectStatus'),
            supervisionStartDate: document.getElementById('supervisionStartDate'),
            supervisionStartDateGroup: document.getElementById('supervisionStartDateGroup'),
            clientName: document.getElementById('clientName'),
            clientMobile: document.getElementById('clientMobile'),
            clientEmail: document.getElementById('clientEmail'),
            clientPOBox: document.getElementById('clientPOBox'),
            clientTrn: document.getElementById('clientTrn'),
            otherScopeType: document.getElementById('otherScopeType'),
            authority: document.getElementById('authority'),
            otherAuthority: document.getElementById('otherAuthority'),
            projectType: document.getElementById('projectType'),
            otherProjectType: document.getElementById('otherProjectType'),
            developer: document.getElementById('developer'),
            otherDeveloper: document.getElementById('otherDeveloper'),
            nocAuthority: document.getElementById('nocAuthority'),
            otherNocAuthority: document.getElementById('otherNocAuthority'),
            projectDescription: document.getElementById('projectDescription'),
            mainSubject: document.getElementById('mainSubject'),
            mainProjectDetails: document.getElementById('mainProjectDetails'),
            plotNo: document.getElementById('plotNo'),
            area: document.getElementById('area'),
            builtUpArea: document.getElementById('builtUpArea'),
            referralSource: document.getElementById('referralSource'),
            referralValue: document.getElementById('referralValue'),
            referralType: document.getElementById('referralType'),
            referralDetailsGroup: document.getElementById('referralDetailsGroup'),
            contractor: document.getElementById('contractor'),
            projectLogoGroup: document.getElementById('projectLogoGroup'),
            projectLogoInput: document.getElementById('projectLogoInput'),
            projectLogoPreview: document.getElementById('projectLogoPreview'),
            removeLogoBtn: document.getElementById('remove-logo-btn'),
            // New UI Elements
            importHeader: document.getElementById('importProjectDetailsHeader'),
            importContent: document.getElementById('importProjectDetailsContent'),
            importSelector: document.getElementById('importFromProject')
        });

        // Add listener to show/hide supervision date and logo
        App.DOMElements.projectStatus.addEventListener('change', (e) => {
            const isSupervision = e.target.value === 'Under Supervision';
            App.DOMElements.supervisionStartDateGroup.style.display = isSupervision ? 'block' : 'none';
            App.DOMElements.projectLogoGroup.style.display = isSupervision ? 'block' : 'none';
        });

        // --- MODIFICATION START: Add listeners for new features ---
        const handleOtherChange = (selectEl, containerId) => {
            const container = document.getElementById(containerId);
            if (container) {
                container.style.display = selectEl.value === 'Other' ? 'block' : 'none';
            }
        };

        if (App.DOMElements.authority) {
            App.DOMElements.authority.addEventListener('change', (e) => handleOtherChange(e.target, 'otherAuthorityContainer'));
        }
        if (App.DOMElements.projectType) {
            App.DOMElements.projectType.addEventListener('change', (e) => handleOtherChange(e.target, 'otherProjectTypeContainer'));
        }
        if (App.DOMElements.developer) {
            App.DOMElements.developer.addEventListener('change', (e) => handleOtherChange(e.target, 'otherDeveloperContainer'));
        }
        if (App.DOMElements.nocAuthority) {
            App.DOMElements.nocAuthority.addEventListener('change', (e) => handleOtherChange(e.target, 'otherNocAuthorityContainer'));
        }

        scopeCheckboxContainer.addEventListener('change', handleMainScopeChange);
        App.DOMElements.otherScopeType.addEventListener('input', handleMainScopeChange);

        App.DOMElements.area.addEventListener('input', (e) => {
            const areaValue = e.target.value.toLowerCase();
            let matchedAuthority = null;
            for (const key in CONTENT.AUTHORITY_MAPPING) {
                if (areaValue.includes(key)) {
                    matchedAuthority = CONTENT.AUTHORITY_MAPPING[key];
                    break;
                }
            }
            if (matchedAuthority) {
                App.setSelectOrOther(App.DOMElements.authority, App.DOMElements.otherAuthority, matchedAuthority);
            }
            // Refresh dynamic texts in scope tab
            if (App.ProjectTabs.Scope && App.ProjectTabs.Scope.refreshDynamicTexts) {
                App.ProjectTabs.Scope.refreshDynamicTexts();
            }
        });

        // Add formatting button listeners
        container.addEventListener('click', (e) => {
            const btn = e.target.closest('.format-btn');
            if (btn) {
                const action = btn.dataset.action;
                const targetId = btn.dataset.target;
                const input = document.getElementById(targetId);
                if (input) {
                    let val = input.value;
                    if (action === 'upper') {
                        input.value = val.toUpperCase();
                    } else if (action === 'lower') {
                        input.value = val.toLowerCase();
                    } else if (action === 'proper') {
                        // Title Case / Proper Case
                        input.value = val.toLowerCase().split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
                    }
                    // Trigger events for reactive UI
                    input.dispatchEvent(new Event('input', { bubbles: true }));
                    input.dispatchEvent(new Event('change', { bubbles: true }));
                }
            }
        });

        // Import Project Details logic
        App.DOMElements.importHeader.addEventListener('click', async () => {
            const isVisible = App.DOMElements.importContent.style.display !== 'none';
            if (isVisible) {
                App.DOMElements.importContent.style.display = 'none';
                App.DOMElements.importHeader.innerHTML = '<span>▶ Import Details from Project</span>';
            } else {
                App.DOMElements.importContent.style.display = 'block';
                App.DOMElements.importHeader.innerHTML = '<span>▼ Import Details from Project</span>';
                
                // Populate options if not already populated
                if (App.DOMElements.importSelector.options.length <= 1) {
                    const allProjects = await DB.getAllProjects();
                    allProjects.sort((a,b) => b.jobNo.localeCompare(a.jobNo)).forEach(p => {
                        App.DOMElements.importSelector.innerHTML += `<option value="${p.jobNo}">${p.jobNo} - ${p.clientName || 'Unnamed Project'}</option>`;
                    });
                }
            }
        });

        App.DOMElements.importSelector.addEventListener('change', async (e) => {
            const jobNoToImport = e.target.value;
            if (jobNoToImport) {
                const p = await DB.getProject(jobNoToImport);
                if (p && confirm(`Are you sure you want to overwrite current inputs with details from ${p.jobNo}?`)) {
                    const currentProject = await DB.getProject(App.currentProjectJobNo) || { jobNo: App.currentProjectJobNo };
                    let dbRequiresUpdate = false;

                    if (document.getElementById('importMainDetails') && document.getElementById('importMainDetails').checked) {
                        if (App.DOMElements.clientName) App.DOMElements.clientName.value = p.clientName || '';
                        if (App.DOMElements.clientMobile) App.DOMElements.clientMobile.value = p.clientMobile || '';
                        if (App.DOMElements.clientEmail) App.DOMElements.clientEmail.value = p.clientEmail || '';
                        if (App.DOMElements.clientPOBox) App.DOMElements.clientPOBox.value = p.clientPOBox || '';
                        if (App.DOMElements.clientTrn) App.DOMElements.clientTrn.value = p.clientTrn || '';
                        if (App.DOMElements.projectDescription) App.DOMElements.projectDescription.value = p.projectDescription || '';
                        if (App.DOMElements.mainSubject) App.DOMElements.mainSubject.value = p.mainSubject || '';
                        if (App.DOMElements.mainProjectDetails) App.DOMElements.mainProjectDetails.value = p.mainProjectDetails || '';
                        if (App.DOMElements.referralSource) App.DOMElements.referralSource.value = p.referralSource || '';
                        if (App.DOMElements.referralValue) App.DOMElements.referralValue.value = p.referralValue || '';
                        if (App.DOMElements.referralType) App.DOMElements.referralType.value = p.referralType || 'amount';
                        if (App.DOMElements.contractor) App.DOMElements.contractor.value = p.contractor || '';
                        
                        App.setSelectOrOther(App.DOMElements.authority, App.DOMElements.otherAuthority, p.authority, p.otherAuthority);
                        App.setSelectOrOther(App.DOMElements.developer, App.DOMElements.otherDeveloper, p.developer, p.otherDeveloper);
                        App.setSelectOrOther(App.DOMElements.nocAuthority, App.DOMElements.otherNocAuthority, p.nocAuthority, p.otherNocAuthority);
                        App.setSelectOrOther(App.DOMElements.projectType, App.DOMElements.otherProjectType, p.projectType, p.otherProjectType);
                        
                        App.DOMElements.referralSource.dispatchEvent(new Event('change'));

                        if (App.DOMElements.authority) handleOtherChange(App.DOMElements.authority, 'otherAuthorityContainer');
                        if (App.DOMElements.projectType) handleOtherChange(App.DOMElements.projectType, 'otherProjectTypeContainer');
                        if (App.DOMElements.developer) handleOtherChange(App.DOMElements.developer, 'otherDeveloperContainer');
                        if (App.DOMElements.nocAuthority) handleOtherChange(App.DOMElements.nocAuthority, 'otherNocAuthorityContainer');
                    }

                    if (document.getElementById('importScopeSettings') && document.getElementById('importScopeSettings').checked) {
                        currentProject.scopes = p.scopes;
                        currentProject.scopeConfig = p.scopeConfig;
                        currentProject.customScopeSections = p.customScopeSections;
                        dbRequiresUpdate = true;
                    }
                    if (document.getElementById('importFeeSettings') && document.getElementById('importFeeSettings').checked) {
                        currentProject.feeDistribution = p.feeDistribution;
                        currentProject.stages = p.stages;
                        currentProject.customSubPhases = p.customSubPhases;
                        dbRequiresUpdate = true;
                    }
                    if (document.getElementById('importLetterSettings') && document.getElementById('importLetterSettings').checked) {
                        currentProject.customLetterTemplates = p.customLetterTemplates;
                        dbRequiresUpdate = true;
                    }
                    if (document.getElementById('importToolsSettings') && document.getElementById('importToolsSettings').checked) {
                        currentProject.accessCredentials = p.accessCredentials;
                        currentProject.emailGroups = p.emailGroups;
                        currentProject.waGroups = p.waGroups;
                        currentProject.pdfMargins = p.pdfMargins;
                        dbRequiresUpdate = true;
                    }

                    if (dbRequiresUpdate) {
                        await DB.putProject(currentProject);
                    }

                    alert(`Successfully imported selected details from ${p.jobNo}.`);
                }
                e.target.value = ''; // reset select
            }
        });
        // --- MODIFICATION END ---
    }

    // --- MODIFICATION START: New handler for scope linking ---
    function handleMainScopeChange() {
        const otherCheckbox = document.querySelector('input[name="scopeOfWorkType"][value="Other"]');
        if (otherCheckbox) {
            document.getElementById('otherScopeTypeContainer').style.display = otherCheckbox.checked ? 'block' : 'none';
        }

        if (!App.ProjectTabs.Scope || !App.ProjectTabs.Scope.syncScopeSections) return;

        const activeSections = new Set();
        const allMainScopeCheckboxes = document.querySelectorAll('input[name="scopeOfWorkType"]:checked');

        allMainScopeCheckboxes.forEach(cb => {
            let scopeKey = cb.value;
            if (scopeKey === 'Other') {
                const otherValue = App.DOMElements.otherScopeType.value.trim();
                // A simple check if the "Other" text matches a key, for consistency
                if (CONTENT.SCOPE_OF_WORK_DETAILS[otherValue]) {
                    scopeKey = otherValue;
                }
            }

            const scopeDetails = CONTENT.SCOPE_OF_WORK_DETAILS[scopeKey];
            if (scopeDetails && scopeDetails.scopeSections) {
                scopeDetails.scopeSections.forEach(sectionId => activeSections.add(String(sectionId)));
            }
        });

        App.ProjectTabs.Scope.syncScopeSections(activeSections);
    }
    // --- MODIFICATION END ---
// alert('jjjjj');
    function populateTabData(project) {
        const stringFields = ['jobNo', 'agreementDate', 'revisionDate', 'projectStatus', 'supervisionStartDate', 'clientName', 'clientMobile', 'clientEmail', 'clientPOBox', 'clientTrn', 'projectDescription', 'mainSubject', 'mainProjectDetails', 'plotNo', 'area'];
        stringFields.forEach(id => { if (App.DOMElements[id]) App.DOMElements[id].value = project[id] || ''; });
        
        if (App.DOMElements.revisionDate && !App.DOMElements.revisionDate.value) {
            App.DOMElements.revisionDate.value = new Date().toISOString().split('T')[0];
        }
        if (App.DOMElements.builtUpArea) App.DOMElements.builtUpArea.value = project.builtUpArea || 0;

        // Populate Revisions and Referrals
        if (App.DOMElements.referralSource) {
            App.DOMElements.referralSource.value = project.referralSource || '';
            App.DOMElements.referralDetailsGroup.style.display = project.referralSource ? 'grid' : 'none';
        }
        if (App.DOMElements.referralValue) App.DOMElements.referralValue.value = project.referralValue || '';
        if (App.DOMElements.referralType) App.DOMElements.referralType.value = project.referralType || 'amount';
        if (App.DOMElements.contractor) App.DOMElements.contractor.value = project.contractor || '';

        // Project Revision Display in Editor Header
        const revDisplay = document.getElementById('project-revision-display');
        if (revDisplay) revDisplay.textContent = `Rev: ${project.revNo || 'R0'}`;

        // Handle Logo
        if (App.DOMElements.projectLogoPreview) {
            if (project.logoUrl) {
                App.DOMElements.projectLogoPreview.innerHTML = `<img src="${project.logoUrl}" style="max-width: 150px; border-radius: 4px;">`;
                App.DOMElements.removeLogoBtn.style.display = 'block';
                App.DOMElements.projectLogoInput.dataset.value = project.logoUrl;
            } else {
                App.DOMElements.projectLogoPreview.innerHTML = '';
                App.DOMElements.removeLogoBtn.style.display = 'none';
                delete App.DOMElements.projectLogoInput.dataset.value;
            }
        }
        App.DOMElements.projectLogoGroup.style.display = (project.projectStatus === 'Under Supervision') ? 'block' : 'none';

        // Handle Scope of Work checkboxes
        const scopeCheckboxes = document.querySelectorAll('input[name="scopeOfWorkType"]');
        const projectScopes = project.scopeOfWorkTypes || {};
        const definedBriefs = (CONTENT && CONTENT.SCOPE_OF_WORK_DETAILS)
            ? Object.keys(CONTENT.SCOPE_OF_WORK_DETAILS)
            : [];

        scopeCheckboxes.forEach(cb => {
            cb.checked = projectScopes[cb.value] || false;
        });

        // Handle "Other" scope
        const otherScopeKey = Object.keys(projectScopes).find(key => !definedBriefs.includes(key) && key !== 'Other');
        const otherCheckbox = document.querySelector('input[value="Other"]');
        if (otherScopeKey && projectScopes[otherScopeKey]) {
            otherCheckbox.checked = true;
            App.DOMElements.otherScopeType.value = otherScopeKey;
            document.getElementById('otherScopeTypeContainer').style.display = 'block';
        } else {
            App.DOMElements.otherScopeType.value = '';
            document.getElementById('otherScopeTypeContainer').style.display = otherCheckbox.checked ? 'block' : 'none';
        }

        App.setSelectOrOther(App.DOMElements.authority, App.DOMElements.otherAuthority, project.authority, project.otherAuthority);
        App.setSelectOrOther(App.DOMElements.developer, App.DOMElements.otherDeveloper, project.developer, project.otherDeveloper);
        App.setSelectOrOther(App.DOMElements.nocAuthority, App.DOMElements.otherNocAuthority, project.nocAuthority, project.otherNocAuthority);
        App.setSelectOrOther(App.DOMElements.projectType, App.DOMElements.otherProjectType, project.projectType, project.otherProjectType);

        // Show/hide supervision start date based on initial status
        App.DOMElements.supervisionStartDateGroup.style.display = (project.projectStatus === 'Under Supervision') ? 'block' : 'none';

        // MODIFICATION: Trigger scope sync after populating
        handleMainScopeChange();
    }

    function getTabData() {
        const data = {};
        const stringFields = ['jobNo', 'agreementDate', 'revisionDate', 'projectStatus', 'supervisionStartDate', 'clientName', 'clientMobile', 'clientEmail', 'clientPOBox', 'clientTrn', 'projectDescription', 'mainSubject', 'mainProjectDetails', 'plotNo', 'area'];
        stringFields.forEach(id => data[id] = App.DOMElements[id]?.value);
        data.builtUpArea = parseFloat(App.DOMElements.builtUpArea?.value) || 0;

        data.referralSource = App.DOMElements.referralSource?.value || '';
        data.referralValue = parseFloat(App.DOMElements.referralValue?.value) || 0;
        data.referralType = App.DOMElements.referralType?.value || 'amount';
        data.contractor = App.DOMElements.contractor?.value || '';
        data.logoUrl = App.DOMElements.projectLogoInput?.dataset.value || null;

        // Handle Scope of Work checkboxes
        data.scopeOfWorkTypes = {};
        const scopeCheckboxes = document.querySelectorAll('input[name="scopeOfWorkType"]:checked');
        scopeCheckboxes.forEach(cb => {
            if (cb.value === 'Other') {
                const otherValue = App.DOMElements.otherScopeType.value.trim();
                if (otherValue) {
                    data.scopeOfWorkTypes[otherValue] = true;
                }
            } else {
                data.scopeOfWorkTypes[cb.value] = true;
            }
        });

        data.authority = App.DOMElements.authority?.value === 'Other' ? App.DOMElements.otherAuthority.value : App.DOMElements.authority.value;
        data.developer = App.DOMElements.developer?.value === 'Other' ? App.DOMElements.otherDeveloper.value : App.DOMElements.developer?.value;
        data.nocAuthority = App.DOMElements.nocAuthority?.value === 'Other' ? App.DOMElements.otherNocAuthority.value : App.DOMElements.nocAuthority?.value;
        data.projectType = App.DOMElements.projectType?.value === 'Other' ? App.DOMElements.otherProjectType.value : App.DOMElements.projectType?.value;

        return data;
    }

    return { init, populateTabData, getTabData };

})();