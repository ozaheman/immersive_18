

App.ProjectTabs.Tools = (() => {
    let D = App.DOMElements;

    // Default Credentials Configuration (Global Fallback)
    const DEFAULT_CREDENTIALS = {
        site: { user: 'Site Engineer@urban-axis.com', pass: 'site_eng@12345', label: 'Site Engineer' },
        arch: { user: 'Architect@urban-axis.com', pass: 'arch@12345', label: 'Architect (Arch)' },
        str: { user: 'Structural@urban-axis.com', pass: 'str@12345', label: 'Structural (STR)' },
        draftsman: { user: 'Draftman@urban-axis.com', pass: 'Dft@12345', label: 'Draftman(DFT)' },
        mep: { user: 'MEP@urban-axis.com', pass: 'mep@12345', label: 'MEP Engineer' },
        pm: { user: 'Manager@urban-axis.com', pass: 'pm@12345', label: 'Project Manager' },
        contractor: { user: 'Contractor@urban-axis.com', pass: 'contractor@12345', label: 'Contractor' },
        client: { user: 'Client@urban-axis.com', pass: 'client@12345', label: 'Client' },
        viewer: { user: 'Viewer@urban-axis.com', pass: 'viewer@12345', label: 'Viewer / Guest' },
        admin: { user: 'Admin@urban-axis.com', pass: 'admin@12345', label: 'System Admin' },
        hr: { user: 'HR_Manager@urban-axis.com', pass: 'Hr@12345', label: 'HR Manager' }
    };

    function init() {
        const container = document.getElementById('tools-tab');
        if (!container) return;

        // Helper to generate input rows for GLOBAL defaults
        const generateGlobalCredentialInputs = () => {
            return Object.keys(DEFAULT_CREDENTIALS).map(key => `
                <div style="display: contents;">
                    <label style="align-self: center; font-weight: 500;">${DEFAULT_CREDENTIALS[key].label}</label>
                    <input type="text" id="global-user-${key}" placeholder="Default User" style="width: 100%;">
                    <input type="text" id="global-pwd-${key}" placeholder="Default Pass" style="width: 100%;">
                </div>
            `).join('');
        };

        // Helper for PROJECT-SPECIFIC inputs
        const generateProjectCredentialInputs = () => {
            const roles = ['site', 'contractor', 'client', 'pm', 'mep', 'str', 'arch', 'draftsman', 'hr'];
            return roles.map(key => `
                <div style="display: contents;">
                    <label style="align-self: center; font-weight: 500;">${DEFAULT_CREDENTIALS[key].label}</label>
                    <input type="text" id="proj-user-${key}" class="proj-cred-input" placeholder="Project Specific User" style="width: 100%;">
                    <input type="text" id="proj-pwd-${key}" class="proj-cred-input" placeholder="Project Specific Pass" style="width: 100%;">
                </div>
            `).join('');
        };

        // Helper: collapse/expand toggle for a panel
        const collapseBtn = (contentId) =>
            `<button class="_tools-collapse-btn" data-target="${contentId}" onclick="(function(b){var c=document.getElementById('${contentId}');var open=c.style.display!=='none';c.style.display=open?'none':'';b.textContent=open?'▶ Show':'▼ Hide';})(this)" style="background:none;border:1px solid #cbd5e1;border-radius:4px;padding:2px 10px;font-size:0.8em;cursor:pointer;color:#64748b;">▼ Hide</button>`;

        // Render the Tools UI
        container.innerHTML = `
            <!-- SECTION 1: PROJECT SPECIFIC ACCESS -->
            <div class="document-category" style="border-left: 4px solid #28a745; margin-bottom: 20px;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">Project-Specific Access Control</h4>
                    ${collapseBtn('_tc-proj-creds')}
                </div>
                <div id="_tc-proj-creds">
                    <p>Set unique login credentials for <strong>this specific project</strong> (${App.currentProjectJobNo || 'No Project Selected'}). These override global defaults.</p>
                    <div class="input-group-grid" style="grid-template-columns: 1.5fr 2fr 1.5fr; gap: 10px 15px; align-items: center; margin-bottom: 15px;">
                        <div style="font-weight: bold; color: #666; border-bottom: 1px solid #eee;">Role</div>
                        <div style="font-weight: bold; color: #666; border-bottom: 1px solid #eee;">Username</div>
                        <div style="font-weight: bold; color: #666; border-bottom: 1px solid #eee;">Password</div>
                        ${generateProjectCredentialInputs()}
                    </div>
                    <div style="display: flex; gap: 10px;">
                        <button id="saveProjectCredsBtn" class="primary-button" style="width: auto;">Save Project Credentials</button>
                        <button id="applyProjectCredsToAllBtn" class="secondary-button" style="width: auto;" title="Apply to all existing projects">Apply to All Projects</button>
                    </div>
                </div>
            </div>

<!-- SECTION: Site Tab Visibility -->
            <div class="document-category" style="border-left: 4px solid #ffc107;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">Site Tab Visibility Control</h4>
                    ${collapseBtn('_tc-tab-vis')}
                </div>
                <div id="_tc-tab-vis">
                    <p>Configure which tabs are visible for each user role on the Site Management page.</p>
                    <div id="site-tab-visibility-grid-container" style="max-height: 400px; overflow: auto; border: 1px solid #ddd; padding: 10px; border-radius: 6px;">
                        <div id="site-tab-visibility-grid"><p>Loading settings...</p></div>
                    </div>
                    <div style="display: flex; gap: 10px; margin-top: 15px;">
                        <button id="saveTabVisibilityBtn" class="primary-button" style="width: auto;">Save Visibility Settings</button>
                        <button id="applyTabVisibilityToAllBtn" class="secondary-button" style="width: auto;" title="Apply to all existing projects">Apply to All Projects</button>
                        <button id="resetTabVisibilityBtn" class="secondary-button" style="width: auto;">Reset to Defaults</button>
                    </div>
                </div>
            </div>

            <!-- SECTION 2: GLOBAL SYSTEM ACCESS -->
            <div class="document-category" style="border-left: 4px solid var(--primary-color);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">Global System Access Defaults</h4>
                    <div style="display:flex;gap:6px;align-items:center;">
                        <button id="resetDefaultsBtn" class="secondary-button small-button">Reset Defaults</button>
                        ${collapseBtn('_tc-global-creds')}
                    </div>
                </div>
                <div id="_tc-global-creds">
                    <p>Manage default login credentials for the entire system. Used if no project-specific credentials are set.</p>
                    <div class="input-group-grid" style="grid-template-columns: 1.5fr 2fr 1.5fr; gap: 10px 15px; align-items: center; margin-bottom: 15px;">
                        <div style="font-weight: bold; color: #666; border-bottom: 1px solid #eee;">Role</div>
                        <div style="font-weight: bold; color: #666; border-bottom: 1px solid #eee;">Default Username</div>
                        <div style="font-weight: bold; color: #666; border-bottom: 1px solid #eee;">Default Password</div>
                        ${generateGlobalCredentialInputs()}
                    </div>
                    <button id="saveGlobalPasswordsBtn" class="primary-button" style="width: auto;">Save Global Defaults</button>
                </div>
            </div>

            <!-- SECTION: CLOUD DRIVE INTEGRATION -->
            <div class="document-category" style="border-left: 4px solid #4285f4;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <div style="display:flex;align-items:center;gap:12px;">
                        <h4 style="margin:0;">☁️ Cloud Drive Integration</h4>
                        <div id="drive-connection-status" style="display:flex;gap:8px;">
                            <div title="Google Drive: Disconnected" id="status-dot-gd" style="width:12px;height:12px;border-radius:50%;background:#ef4444;box-shadow:0 0 4px #ef4444;transition:all 0.3s ease;"></div>
                            <div title="OneDrive: Disconnected" id="status-dot-od" style="width:12px;height:12px;border-radius:50%;background:#ef4444;box-shadow:0 0 4px #ef4444;transition:all 0.3s ease;"></div>
                        </div>
                    </div>
                    ${collapseBtn('_tc-drive')}
                </div>
                <div id="_tc-drive">
                    <p style="margin-bottom:14px;">Manage Google Drive and OneDrive connections for automated project folder creation and document management.</p>

                    <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:16px;">
                        <div class="input-group">
                            <label>Google Drive OAuth Client ID</label>
                            <input type="text" id="drive-gd-client-id" placeholder="xxxxxxxx.apps.googleusercontent.com" style="width:100%;box-sizing:border-box;">
                        </div>
                        <div class="input-group">
                            <label>Google Drive Root ID (e.g. 01_MAIN_PROJECTS folder)</label>
                            <input type="text" id="drive-gd-root-id" placeholder="1a2b3c4d5e..." style="width:100%;box-sizing:border-box;">
                        </div>
                        <div class="input-group">
                            <label>OneDrive App Client ID</label>
                            <input type="text" id="drive-ms-client-id" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" style="width:100%;box-sizing:border-box;">
                        </div>
                        <div class="input-group">
                            <label>OneDrive Tenant ID</label>
                            <input type="text" id="drive-ms-tenant-id" placeholder="common" style="width:100%;box-sizing:border-box;">
                        </div>
                        <div class="input-group">
                            <label>SharePoint Site Path</label>
                            <input type="text" id="drive-ms-site" placeholder="optional" style="width:100%;box-sizing:border-box;">
                        </div>
                    </div>

                    <div style="display: flex; gap: 10px; flex-wrap:wrap; margin-bottom:12px;">
                        <button id="connectGoogleDriveBtn" class="secondary-button" style="background: #4285f4; color: white;">
                            <img src="https://www.gstatic.com/images/branding/product/1x/drive_2020q4_48dp.png" style="width: 16px; margin-right: 8px; vertical-align: middle;">
                            Connect Google Drive
                        </button>
                        <button id="connectOneDriveBtn" class="secondary-button" style="background: #0078d4; color: white;">
                            <img src="https://img.icons8.com/color/48/microsoft-onedrive.png" style="width: 16px; margin-right: 8px; vertical-align: middle;">
                            Connect OneDrive
                        </button>
                        <button id="save-drive-cfg-btn" class="primary-button">💾 Save Drive Config</button>
                    </div>

                    <div id="drive-project-actions" style="margin-top: 16px; padding-top: 15px; border-top: 1px solid #eee; display: none;">
                        <h5>Project Action: <span id="drive-active-project-jobno">No Project Selected</span></h5>
                        <div style="display: flex; gap: 10px; margin-top: 10px; flex-wrap:wrap;">
                            <button id="createProjectFoldersBtn" class="primary-button" style="background: #10b981;">Initialize Project Folders</button>
                            <button id="openProjectDriveBtn" class="secondary-button">Open in Google Drive</button>
                        </div>
                        <div id="drive-action-status" style="margin-top: 10px; font-size: 0.85em; color: #64748b;"></div>
                    </div>
                </div>
            </div>

            <!-- SECTION: PROJECT STATE BACKUP & RESTORE -->
            <div class="document-category" style="border-left: 4px solid #8e44ad;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">📦 Project State Backup & Restore</h4>
                    ${collapseBtn('_tc-proj-backup')}
                </div>
                <div id="_tc-proj-backup">
                    <p>Export the complete state of the <strong>currently selected project</strong> as a JSON backup file. You can also restore a previously exported state to revert changes without wiping the entire database.</p>
                    <div style="display: flex; gap: 10px; margin-top: 15px; align-items: center; flex-wrap: wrap;">
                        <button id="exportProjectBackupBtn" class="primary-button" style="background: #8e44ad;">⬇️ Export Project Backup</button>
                        <div style="border-left: 1px solid #ccc; height: 30px; margin: 0 10px;"></div>
                        <input type="file" id="importProjectBackupInput" accept=".json" style="display: none;">
                        <button id="importProjectBackupBtn" class="secondary-button" onclick="document.getElementById('importProjectBackupInput').click()">⬆️ Restore Project Backup</button>
                        <span id="backupRestoreStatus" style="font-size: 0.85em; color: #64748b; margin-left: 10px;"></span>
                    </div>
                </div>
            </div>

            <!-- Existing Tools Sections -->
            <div class="document-category">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">Scrum Task Scheduler</h4>
                    ${collapseBtn('_tc-scrum-sched')}
                </div>
                <div id="_tc-scrum-sched">
                    <p>Calculates and sets due dates for all default design tasks based on the project's start date and design duration.</p>
                    <button id="scheduleScrumTasksBtn" class="primary-button" style="width:100%;">Add & Schedule Default Tasks</button>
                    <div id="scrumScheduleOutput" style="margin-top:10px; font-size:0.9em;"></div>
                </div>
            </div>
            
            <div class="document-category">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">Resource Prediction</h4>
                    ${collapseBtn('_tc-resource')}
                </div>
                <div id="_tc-resource">
                    <p>Calculate the estimated resources required for this project type based on historical data.</p>
                    <button id="calculateResourcesBtn">Calculate Resources</button>
                    <div id="resourcePredictionOutput" style="margin-top: 15px; font-family: monospace;"></div>
                </div>
            </div>
            
            <div class="document-category">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">Project Report Generator</h4>
                    ${collapseBtn('_tc-report')}
                </div>
                <div id="_tc-report">
                    <p>Generate a comprehensive report for the current project. Select the sections to include below.</p>
                    <button id="toggle-report-options-btn" class="secondary-button">Configure Report Sections</button>
                    <div id="report-options-container" style="display: none; margin-top: 15px; padding: 10px; background-color: #f8f9fa; border-radius: 6px;">
                        <h4>Include in Report:</h4>
                        <div class="checkbox-group">
                            <label><input type="checkbox" name="reportSection" value="clientDetails" checked> Client Details</label>
                            <label><input type="checkbox" name="reportSection" value="projectInfo" checked> Project Info</label>
                            <label><input type="checkbox" name="reportSection" value="financials" checked> Financial Summary</label>
                            <label><input type="checkbox" name="reportSection" value="schedule" checked> Schedule & Status</label>
                            <label><input type="checkbox" name="reportSection" value="scrumAnalysis" checked> Design Analysis</label>
                        </div>
                        <button id="generate-report-preview-btn" class="primary-button" style="width: 100%; margin-top: 15px;">Generate Report Preview</button>
                    </div>
                </div>
            </div>
            
            <div class="document-category">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">QR Code Generator</h4>
                    ${collapseBtn('_tc-qr')}
                </div>
                <div id="_tc-qr">
                    <p>Generate a QR code for this project's information.</p>
                    <button id="generateQrCodeBtn" class="secondary-button">Generate Project QR Code</button>
                    <div id="qr-code" style="margin-top: 10px; width: 128px; height: 128px; border: 1px solid #ccc; padding: 5px;"></div>
                </div>
            </div>
            
            <div class="document-category">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">Download Documents</h4>
                    ${collapseBtn('_tc-download')}
                </div>
                <div id="_tc-download">
                    <p>Package all uploaded project documents into a single ZIP file.</p>
                    <button id="downloadAllDocsBtn" disabled>Download All as ZIP</button>
                    <small id="download-doc-count" style="margin-left: 10px; color: #666;"></small>
                </div>
            </div>

            <div class="document-category">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">Project Actions</h4>
                    ${collapseBtn('_tc-proj-actions')}
                </div>
                <div id="_tc-proj-actions">
                    <p>Perform administrative actions on this project. These actions are irreversible and require a password.</p>
                    <div style="display: flex; gap: 10px; margin-top: 15px;">
                        <button id="copy-project-btn" class="secondary-button" style="flex: 1;">Copy Project</button>
                        <button id="delete-project-btn" class="danger-button" style="flex: 1;">Delete Project</button>
                    </div>
                    <button id="manage-invoices-btn" class="secondary-button" style="width: 100%; margin-top: 10px;">Manage (Delete) Invoices</button>
                    <button id="purge-db-btn" class="danger-button" style="width: 100%; margin-top: 10px;">Purge Orphaned Data (Cleanup)</button>
                </div>
            </div>

            <!-- SECTION: SIGN & STAMP -->
            <div class="document-category" style="border-left: 4px solid #ffc107;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">Sign & Stamp</h4>
                    ${collapseBtn('_tc-sign')}
                </div>
                <div id="_tc-sign">
                    <p>Add digital signature and company stamp to generated PDFs. Requires Master Password.</p>
                    <div style="display: flex; gap: 10px; margin-top: 15px;">
                        <button id="add-signature-btn" class="secondary-button" style="flex: 1;">Toggle Signature</button>
                        <button id="add-stamp-btn" class="secondary-button" style="flex: 1;">Toggle Stamp</button>
                    </div>
                </div>
            </div>

            <!-- SECTION: COMMUNICATION GROUPING -->
            <div class="document-category" style="border-left: 4px solid #10b981;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">Project Communication Groups</h4>
                    ${collapseBtn('_tc-comm')}
                </div>
                <div id="_tc-comm">
                    <p>Manage email and WhatsApp groups for quick selection in communications.</p>
                    <div class="preview-tabs" style="margin-bottom: 15px; flex-wrap:wrap; gap:4px; display:flex;">
                        <button class="tab-button active" id="comm-email-tab-btn">Email Groups</button>
                        <button class="tab-button" id="comm-wa-tab-btn">WhatsApp Groups</button>
                        <button class="tab-button" id="comm-design-tab-btn">Design Team</button>
                        <button class="tab-button" id="comm-updates-tab-btn">Project Updates</button>
                        <button class="tab-button" id="comm-stakeholders-tab-btn">Stakeholders</button>
                    </div>

                    <!-- Email Groups -->
                    <div id="email-groups-section">
                        <div id="email-groups-list"></div>
                        <button id="add-email-group-btn" class="secondary-button small-button" style="width: 100%; margin-top: 10px;">+ Add Email Group</button>
                    </div>

                    <!-- WhatsApp Groups -->
                    <div id="wa-groups-section" style="display: none;">
                        <div id="wa-groups-list"></div>
                        <button id="add-wa-group-btn" class="secondary-button small-button" style="width: 100%; margin-top: 10px;">+ Add WhatsApp Group</button>
                    </div>

                    <!-- Design Team -->
                    <div id="design-groups-section" style="display: none;">
                        <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:6px;padding:8px 12px;margin-bottom:12px;font-size:0.82em;color:#1d4ed8;">
                            🔁 <strong>Auto-routing:</strong> All Scrum task updates are automatically sent to this group.
                        </div>
                        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:15px;">
                            <div class="input-group">
                                <label>To (Email addresses, comma separated)</label>
                                <input type="email" id="tools-design-email" placeholder="design@urban-axis.com, architect@..." style="width:100%;box-sizing:border-box;">
                            </div>
                            <div class="input-group">
                                <label>CC</label>
                                <input type="text" id="tools-design-cc" placeholder="cc@urban-axis.com" style="width:100%;box-sizing:border-box;">
                            </div>
                            <div class="input-group">
                                <label>BCC</label>
                                <input type="text" id="tools-design-bcc" placeholder="bcc@urban-axis.com" style="width:100%;box-sizing:border-box;">
                            </div>
                            <div class="input-group">
                                <label>WhatsApp Number (e.g. 971501234567)</label>
                                <input type="text" id="tools-design-wa-link" placeholder="971501234567" style="width:100%;box-sizing:border-box;">
                            </div>
                        </div>
                        <div style="display: flex; gap: 10px;">
                            <button id="tools-design-email-report-btn" class="secondary-button" style="flex: 1;">📧 Email Scrum Report</button>
                            <button id="tools-design-wa-report-btn" class="secondary-button" style="flex: 1;">💬 WhatsApp Scrum Report</button>
                        </div>
                    </div>

                    <!-- Project Updates Group -->
                    <div id="comm-updates-section" style="display: none;">
                        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:6px;padding:8px 12px;margin-bottom:12px;font-size:0.82em;color:#15803d;">
                            🏗️ <strong>Auto-routing:</strong> All Site Management updates are automatically sent to this group.
                        </div>
                        <div style="display:flex;flex-direction:column;gap:10px;margin-bottom:15px;">
                            <div class="input-group">
                                <label>To (Email addresses, comma separated)</label>
                                <input type="text" id="tools-updates-to" placeholder="pm@urban-axis.com, client@..." style="width:100%;box-sizing:border-box;">
                            </div>
                            <div class="input-group">
                                <label>CC</label>
                                <input type="text" id="tools-updates-cc" placeholder="cc@urban-axis.com" style="width:100%;box-sizing:border-box;">
                            </div>
                            <div class="input-group">
                                <label>BCC</label>
                                <input type="text" id="tools-updates-bcc" placeholder="bcc@urban-axis.com" style="width:100%;box-sizing:border-box;">
                            </div>
                            <div class="input-group">
                                <label>WhatsApp Group Number</label>
                                <input type="text" id="tools-updates-wa" placeholder="971501234567" style="width:100%;box-sizing:border-box;">
                            </div>
                        </div>
                        <div style="display:flex;gap:10px;">
                            <button id="tools-updates-email-btn" class="secondary-button" style="flex:1;">📧 Send Site Update Email</button>
                            <button id="tools-updates-wa-btn" class="secondary-button" style="flex:1;">💬 Send Site Update WhatsApp</button>
                        </div>
                    </div>

                    <!-- Stakeholders Panel -->
                    <div id="comm-stakeholders-section" style="display: none;">
                        <p style="font-size:0.85em;color:#64748b;margin-bottom:12px;">Configure named contact groups for this project. Each group stores To/CC/BCC email lists for quick communication.</p>
                        <div style="display:flex;flex-direction:column;gap:12px;" id="stakeholder-groups-list">
                            <!-- Rendered by JS -->
                        </div>
                        <button id="add-stakeholder-group-btn" class="secondary-button small-button" style="width:100%;margin-top:12px;">+ Add Stakeholder Group</button>
                    </div>

                    <div style="display: flex; gap: 10px; margin-top: 15px;">
                        <button id="saveCommGroupsBtn" class="primary-button" style="width: auto;">Save Communication Groups</button>
                        <button id="applyCommGroupsToAllBtn" class="secondary-button" style="width: auto;" title="Apply to all existing projects">Apply to All Projects</button>
                    </div>
                </div>
            </div>

            <!-- SECTION: UNIVERSAL EMAIL & Notifications -->
            <div class="document-category" style="border-left: 4px solid #f39c12;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">📧 Universal Email & WhatsApp Configuration</h4>
                    ${collapseBtn('_tc-smtp')}
                </div>
                <div id="_tc-smtp">
                    <p>Configure your site email to send Bulletins and Letter Management communications.</p>
                    <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:12px;">
                        <div>
                            <label>SMTP Provider</label>
                            <select id="tools-smtp-provider" style="width: 100%;">
                                <option value="custom">Custom SMTP Server</option>
                                <option value="gmail">Gmail</option>
                                <option value="yahoo">Yahoo Mail</option>
                                <option value="outlook">Microsoft Outlook / Office 365</option>
                            </select>
                        </div>
                        <div><label>SMTP Server</label><input type="text" id="tools-smtp-server" style="width: 100%;box-sizing:border-box;"></div>
                        <div><label>Port</label><input type="number" id="tools-smtp-port" value="587" style="width: 100%;box-sizing:border-box;"></div>
                        <div><label>User (Email Address)</label><input type="email" id="tools-smtp-user" style="width: 100%;box-sizing:border-box;"></div>
                        <div><label>App Password</label><input type="password" id="tools-smtp-pass" style="width: 100%;box-sizing:border-box;"></div>
                        <div><label>WhatsApp Default Link</label><input type="text" id="tools-wa-link" placeholder="https://wa.me/..." style="width: 100%;box-sizing:border-box;"></div>
                    </div>
                    <button id="tools-smtp-test-btn" class="secondary-button" style="background: #f39c12; color: white;">Test Connection</button>
                    <button id="tools-smtp-save-btn" class="primary-button">Save Configuration</button>
                </div>
            </div>

            <!-- SECTION: NATIVE WHATSAPP API CONFIGURATION -->
            <div class="document-category" style="border-left: 4px solid #25D366;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">📱 Native WhatsApp API Configuration</h4>
                    ${collapseBtn('_tc-wa-api')}
                </div>
                <div id="_tc-wa-api">
                    <p>Configure Meta Graph API credentials to send and receive real WhatsApp messages directly to and from the ERP Database.</p>
                    <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:12px;background:#f0fdf4;padding:12px;border-radius:6px;border:1px solid #bbf7d0;">
                        <div><label style="color:#166534; font-size:12px; font-weight:bold;">WhatsApp App Access Token</label><input type="password" id="wa-api-token" placeholder="EAA..." style="width: 100%;box-sizing:border-box;"></div>
                        <div><label style="color:#166534; font-size:12px; font-weight:bold;">Phone Number ID</label><input type="text" id="wa-phone-id" placeholder="1234567890" style="width: 100%;box-sizing:border-box;"></div>
                        <div><label style="color:#166534; font-size:12px; font-weight:bold;">Business Account ID (Optional)</label><input type="text" id="wa-business-id" placeholder="Optional" style="width: 100%;box-sizing:border-box;"></div>
                    </div>
                    <button id="wa-api-test-btn" class="secondary-button" style="background: #25D366; color: white;">Test Connection</button>
                    <button id="wa-api-save-btn" class="primary-button">Save Configuration</button>
                </div>
            </div>

            <!-- SECTION: CRON TASKS MANAGEMENT -->
            <div class="document-category" style="border-left: 4px solid #e74c3c;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">Cron Tasks Management</h4>
                    ${collapseBtn('_tc-cron')}
                </div>
                <div id="_tc-cron">
                    <p>Allow adding new cron tasks to the automated scheduler.</p>
                    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                        <input type="text" id="cron-task-name" placeholder="Task Name (e.g. Daily Backup)" style="flex: 1;">
                        <input type="text" id="cron-task-schedule" placeholder="Schedule (e.g. 0 0 * * *)" style="flex: 1;">
                        <select id="cron-task-action" style="flex: 1;">
                            <option value="export">Master Export</option>
                            <option value="email">Send Emails</option>
                            <option value="purge">Data Purge</option>
                        </select>
                    </div>
                    <button id="cron-add-task-btn" class="secondary-button" style="margin-top: 10px;">+ Add Cron Task</button>
                    <div id="cron-task-list" style="margin-top: 15px; border: 1px solid #eee; padding: 10px; border-radius: 6px;"><i>No custom cron tasks added yet.</i></div>
                </div>
            </div>

            <!-- SECTION: API REFERENCE -->
            <div class="document-category" style="border-left: 4px solid #3498db;">
                <div id="api-reference-header" style="cursor: pointer; display: flex; align-items: center; justify-content: space-between; font-weight: bold; color: #3498db;">
                    <h4>▶ API Reference & Project Live Metrics</h4>
                </div>
                <div id="api-reference-content" style="display: none; margin-top: 15px; background: #f8fbfe; padding: 15px; border-radius: 8px;">
                    <p>Live metrics calculated for <strong>this project</strong>, along with endpoints to fetch them externally.</p>
                    <table style="width: 100%; text-align: left; border-collapse: collapse; margin-top: 10px;">
                        <tr style="border-bottom: 2px solid #ddd;"><th style="padding: 8px;">Metric</th><th style="padding: 8px;">Live Value</th><th style="padding: 8px;">API Endpoint</th></tr>
                        <tr style="border-bottom: 1px solid #eee;"><td style="padding: 8px;">Total Raised Invoices</td><td style="padding: 8px;" id="api-val-raised-invoices">Calculating...</td><td style="padding: 8px;"><code>GET /api/project/invoices/total</code></td></tr>
                        <tr style="border-bottom: 1px solid #eee;"><td style="padding: 8px;">Current Account Balance (Pending)</td><td style="padding: 8px;" id="api-val-balance">Calculating...</td><td style="padding: 8px;"><code>GET /api/project/financials/balance</code></td></tr>
                        <tr style="border-bottom: 1px solid #eee;"><td style="padding: 8px;">HR Component: Staff Salaries (Monthly)</td><td style="padding: 8px;" id="api-val-salaries">Calculating...</td><td style="padding: 8px;"><code>GET /api/hr/salaries?project=X</code></td></tr>
                        <tr style="border-bottom: 1px solid #eee;"><td style="padding: 8px;">Resource Burnout</td><td style="padding: 8px;" id="api-val-burnout">Calculating...</td><td style="padding: 8px;"><code>GET /api/hr/burnout?project=X</code></td></tr>
                    </table>
                    <button class="secondary-button" style="margin-top: 15px;" onclick="window.open('api_documentation.html', '_blank')">View Full API Documentation</button>
                </div>
            </div>

            <!-- SECTION: AUTOMATED NOTIFICATIONS -->
            <div class="document-category" style="border-left: 4px solid #8b5cf6;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">Automated Notification Settings</h4>
                    ${collapseBtn('_tc-notify')}
                </div>
                <div id="_tc-notify">
                    <p>Configure which automated emails and reminders are sent by the system. Requires SMTP configuration in Quick Settings.</p>
                    <div class="checkbox-group" style="display: flex; flex-direction: column; gap: 10px; margin-top: 15px; background: #f8fafc; padding: 15px; border-radius: 6px; border: 1px solid #e2e8f0;">
                        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 500;"><input type="checkbox" id="notify-sow-toggle"> Notify Client on Scope of Work Generation</label>
                        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 500;"><input type="checkbox" id="notify-invoice-toggle"> Notify Client/HR on Invoices & Payment Certs</label>
                        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 500;"><input type="checkbox" id="notify-scrum-toggle"> Notify Design Team on Scrum Tasks (with .ics attachment)</label>
                        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer; font-weight: 500;"><input type="checkbox" id="notify-expiring-toggle"> Send Reminders for Expiring Documents & Overdue Invoices</label>
                    </div>
                    <div style="margin-top: 15px; display: flex; gap: 10px;">
                        <button id="save-notification-settings-btn" class="primary-button" style="width: auto;">Save Notification Settings</button>
                    </div>
                </div>
            </div>

            <!-- SECTION: PDF DOCUMENT SETTINGS -->
            <div class="document-category" style="border-left: 4px solid #17a2b8;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">PDF Document Settings</h4>
                    ${collapseBtn('_tc-pdf')}
                </div>
                <div id="_tc-pdf">
                    <p>Configure overall document margins (in mm) and text alignment for all generated PDFs.</p>
                    <div class="input-group-grid" style="grid-template-columns: 1fr 1fr 1fr 1fr; gap: 15px; margin-bottom: 10px;">
                        <div><label style="display: block; font-size: 0.85em; margin-bottom: 4px;">Top (mm)</label><input type="number" id="pdf-margin-top" class="proj-margin-input" value="22" min="0" step="1" style="width: 100%;"></div>
                        <div><label style="display: block; font-size: 0.85em; margin-bottom: 4px;">Bottom (mm)</label><input type="number" id="pdf-margin-bottom" class="proj-margin-input" value="20" min="0" step="1" style="width: 100%;"></div>
                        <div><label style="display: block; font-size: 0.85em; margin-bottom: 4px;">Left (mm)</label><input type="number" id="pdf-margin-left" class="proj-margin-input" value="10" min="0" step="1" style="width: 100%;"></div>
                        <div><label style="display: block; font-size: 0.85em; margin-bottom: 4px;">Right (mm)</label><input type="number" id="pdf-margin-right" class="proj-margin-input" value="15" min="0" step="1" style="width: 100%;"></div>
                    </div>
                    <div class="input-group" style="margin-top: 15px;">
                        <label style="display: block; font-size: 0.85em; margin-bottom: 4px; font-weight: 600; color: #475569;">PDF Text Alignment</label>
                        <select id="pdf-text-alignment" style="width: 100%; padding: 8px; border: 1px solid #cbd5e1; border-radius: 6px; background-color: white;">
                            <option value="justify">Justified (Formal & Publication Grade)</option>
                            <option value="left">Left-Aligned (Standard Business)</option>
                            <option value="center">Centered (Creative / Title Sheets)</option>
                            <option value="right">Right-Aligned</option>
                        </select>
                    </div>
                    <button id="realign-pdf-text-btn" class="secondary-button" style="margin-top: 15px; width: 100%; padding: 10px; border-radius: 6px; font-weight: 600; background: #e0f2fe; color: #0369a1; border: 1px solid #bae6fd; cursor: pointer; transition: all 0.2s;">
                        ✨ Realign & Format All PDF Text
                    </button>
                </div>
            </div>

            <!-- MODIFICATION: Debug Mode -->
            <div class="document-category" style="border-left: 4px solid #6c757d;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h4 style="margin:0;">System Debug Options</h4>
                    ${collapseBtn('_tc-debug')}
                </div>
                <div id="_tc-debug">
                    <p>Advanced settings for system testing and data loading.</p>
                    <div class="checkbox-group">
                        <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                            <input type="checkbox" id="debug-mode-checkbox"> Enable Debug Mode (Shows "Load sample.xml" on Dashboard)
                        </label>
                    </div>
                </div>
            </div>
            <!-- MODIFICATION END -->
        `;

        // Cache DOM Elements
        Object.assign(App.DOMElements, {
            saveGlobalPasswordsBtn: document.getElementById('saveGlobalPasswordsBtn'),
            saveProjectCredsBtn: document.getElementById('saveProjectCredsBtn'),
            applyProjectCredsToAllBtn: document.getElementById('applyProjectCredsToAllBtn'),
            resetDefaultsBtn: document.getElementById('resetDefaultsBtn'),
            scheduleScrumTasksBtn: document.getElementById('scheduleScrumTasksBtn'),
            scrumScheduleOutput: document.getElementById('scrumScheduleOutput'),
            calculateResourcesBtn: document.getElementById('calculateResourcesBtn'),
            resourcePredictionOutput: document.getElementById('resourcePredictionOutput'),
            generateQrCodeBtn: document.getElementById('generateQrCodeBtn'),
            qrCode: document.getElementById('qr-code'),
            downloadAllDocsBtn: document.getElementById('downloadAllDocsBtn'),
            downloadDocCount: document.getElementById('download-doc-count'),
            toggleReportOptionsBtn: document.getElementById('toggle-report-options-btn'),
            reportOptionsContainer: document.getElementById('report-options-container'),
            generateReportPreviewBtn: document.getElementById('generate-report-preview-btn'),
            copyProjectBtn: document.getElementById('copy-project-btn'),
            deleteProjectBtn: document.getElementById('delete-project-btn'),
            // MODIFICATION: Cache new elements
            siteTabVisibilityGrid: document.getElementById('site-tab-visibility-grid'),
            saveTabVisibilityBtn: document.getElementById('saveTabVisibilityBtn'),
            applyTabVisibilityToAllBtn: document.getElementById('applyTabVisibilityToAllBtn'),
            resetTabVisibilityBtn: document.getElementById('resetTabVisibilityBtn'), // MODIFICATION: Cache reset button
            // PDF Margins
            pdfMarginTop: document.getElementById('pdf-margin-top'),
            pdfMarginBottom: document.getElementById('pdf-margin-bottom'),
            pdfMarginLeft: document.getElementById('pdf-margin-left'),
            pdfMarginRight: document.getElementById('pdf-margin-right'),
            pdfTextAlignment: document.getElementById('pdf-text-alignment'),
            realignPdfTextBtn: document.getElementById('realign-pdf-text-btn'),
            debugModeCheckbox: document.getElementById('debug-mode-checkbox'),
            // Invoice Management
            manageInvoicesBtn: document.getElementById('manage-invoices-btn'),
            // Automated Notifications
            notifySowToggle: document.getElementById('notify-sow-toggle'),
            notifyInvoiceToggle: document.getElementById('notify-invoice-toggle'),
            notifyScrumToggle: document.getElementById('notify-scrum-toggle'),
            notifyExpiringToggle: document.getElementById('notify-expiring-toggle'),
            saveNotificationSettingsBtn: document.getElementById('save-notification-settings-btn'),
            manageInvoicesModal: document.getElementById('manage-invoices-modal'),
            manageInvoicesCloseBtn: document.getElementById('manage-invoices-modal-close-btn'),
            closeManageInvoicesBtn: document.getElementById('close-manage-invoices-btn'),
            deleteSelectedInvoicesBtn: document.getElementById('delete-selected-invoices-btn'),
            manageInvoicesListBody: document.getElementById('manage-invoices-list-body'),
            manageInvSelectAll: document.getElementById('manage-inv-select-all'),
            // Purge Database
            purgeDbBtn: document.getElementById('purge-db-btn'),
            purgeModal: document.getElementById('purge-db-modal'),
            purgeListBody: document.getElementById('purge-list-body'),
            purgeSelectAll: document.getElementById('purge-select-all'),
            executePurgeBtn: document.getElementById('execute-purge-btn'),
            closePurgeModalBtn: document.getElementById('close-purge-modal-btn'),
            purgeModalCloseIcon: document.getElementById('purge-db-modal-close-btn'),
            // Sign & Stamp
            addSignatureBtn: document.getElementById('add-signature-btn'),
            addStampBtn: document.getElementById('add-stamp-btn'),
            // Comm Groups
            addEmailGroupBtn: document.getElementById('add-email-group-btn'),
            addWaGroupBtn: document.getElementById('add-wa-group-btn'),
            saveCommGroupsBtn: document.getElementById('saveCommGroupsBtn'),
            applyCommGroupsToAllBtn: document.getElementById('applyCommGroupsToAllBtn'),
            emailGroupsList: document.getElementById('email-groups-list'),
            waGroupsList: document.getElementById('wa-groups-list'),
            commEmailTabBtn: document.getElementById('comm-email-tab-btn'),
            commWaTabBtn: document.getElementById('comm-wa-tab-btn'),
            commDesignTabBtn: document.getElementById('comm-design-tab-btn'),
            emailGroupsSection: document.getElementById('email-groups-section'),
            waGroupsSection: document.getElementById('wa-groups-section'),
            designGroupsSection: document.getElementById('design-groups-section'),
            toolsDesignEmail: document.getElementById('tools-design-email'),
            toolsDesignWaLink: document.getElementById('tools-design-wa-link'),
            toolsDesignEmailReportBtn: document.getElementById('tools-design-email-report-btn'),
            toolsDesignWaReportBtn: document.getElementById('tools-design-wa-report-btn'),
            // SMTP Elements
            toolsSmtpProvider: document.getElementById('tools-smtp-provider'),
            toolsSmtpServer: document.getElementById('tools-smtp-server'),
            toolsSmtpPort: document.getElementById('tools-smtp-port'),
            toolsSmtpUser: document.getElementById('tools-smtp-user'),
            toolsSmtpPass: document.getElementById('tools-smtp-pass'),
            toolsWaLink: document.getElementById('tools-wa-link'),
            toolsSmtpTestBtn: document.getElementById('tools-smtp-test-btn'),
            toolsSmtpSaveBtn: document.getElementById('tools-smtp-save-btn'),
            // Cron task elements
            cronTaskName: document.getElementById('cron-task-name'),
            cronTaskSchedule: document.getElementById('cron-task-schedule'),
            cronTaskAction: document.getElementById('cron-task-action'),
            cronAddTaskBtn: document.getElementById('cron-add-task-btn'),
            cronTaskList: document.getElementById('cron-task-list'),
            // API reference elements
            apiReferenceHeader: document.getElementById('api-reference-header'),
            apiReferenceContent: document.getElementById('api-reference-content'),
            apiValRaisedInvoices: document.getElementById('api-val-raised-invoices'),
            apiValBalance: document.getElementById('api-val-balance'),
            apiValSalaries: document.getElementById('api-val-salaries'),
            apiValBurnout: document.getElementById('api-val-burnout'),
            // Drive Elements
            connectGoogleDriveBtn: document.getElementById('connectGoogleDriveBtn'),
            connectOneDriveBtn: document.getElementById('connectOneDriveBtn'),
            createProjectFoldersBtn: document.getElementById('createProjectFoldersBtn'),
            openProjectDriveBtn: document.getElementById('openProjectDriveBtn'),
            driveGoogleRootId: document.getElementById('drive-google-root-id'),
            driveOneDriveSiteId: document.getElementById('drive-onedrive-site-id'),
            driveConnectionStatus: document.getElementById('drive-connection-status'),
            driveProjectActions: document.getElementById('drive-project-actions'),
            driveActionStatus: document.getElementById('drive-action-status'),
            driveActiveProjectJobno: document.getElementById('drive-active-project-jobno'),
            exportProjectBackupBtn: document.getElementById('exportProjectBackupBtn'),
            importProjectBackupInput: document.getElementById('importProjectBackupInput'),
            backupRestoreStatus: document.getElementById('backupRestoreStatus'),
            waApiToken: document.getElementById('wa-api-token'),
            waPhoneId: document.getElementById('wa-phone-id'),
            waBusinessId: document.getElementById('wa-business-id'),
            waApiTestBtn: document.getElementById('wa-api-test-btn'),
            waApiSaveBtn: document.getElementById('wa-api-save-btn')
        });

        setupEventListeners();
        loadGlobalAccessSettings();
        loadNotificationSettings();
        loadDriveSettings(); // New: Populate Drive Configs
        loadWaApiSettings(); // Newly Added
        renderTabVisibilityUI(); // Render the new UI
    }

    function setupEventListeners() {
        App.DOMElements.saveGlobalPasswordsBtn?.addEventListener('click', saveGlobalAccessSettings);
        App.DOMElements.saveProjectCredsBtn?.addEventListener('click', saveProjectCredentials);
        App.DOMElements.resetDefaultsBtn?.addEventListener('click', fillDefaultGlobalCredentials);

        App.DOMElements.scheduleScrumTasksBtn?.addEventListener('click', scheduleScrumTasks);
        App.DOMElements.calculateResourcesBtn?.addEventListener('click', predictResources);
        App.DOMElements.generateQrCodeBtn?.addEventListener('click', generateQRCode);
        App.DOMElements.downloadAllDocsBtn?.addEventListener('click', handleDownloadAllDocs);

        // Apply Master Settings Event Listeners
        App.DOMElements.applyProjectCredsToAllBtn?.addEventListener('click', applyProjectCredsToAll);
        App.DOMElements.applyTabVisibilityToAllBtn?.addEventListener('click', applyTabVisibilityToAll);
        App.DOMElements.applyCommGroupsToAllBtn?.addEventListener('click', applyCommGroupsToAll);

        App.DOMElements.toggleReportOptionsBtn?.addEventListener('click', () => {
            const container = App.DOMElements.reportOptionsContainer;
            container.style.display = container.style.display === 'none' ? 'block' : 'none';
        });

        App.DOMElements.generateReportPreviewBtn?.addEventListener('click', () => {
            const reportTabButton = document.querySelector('.preview-tabs .tab-button[data-tab="project-report"]');
            reportTabButton?.click();
        });

        // MODIFICATION START: Event listeners for new buttons
        App.DOMElements.copyProjectBtn?.addEventListener('click', handleCopyProject);
        App.DOMElements.deleteProjectBtn?.addEventListener('click', handleDeleteProject);
        App.DOMElements.purgeDbBtn?.addEventListener('click', handlePurgeDatabase);
        
        App.DOMElements.executePurgeBtn?.addEventListener('click', executePurge);
        App.DOMElements.closePurgeModalBtn?.addEventListener('click', () => App.DOMElements.purgeModal.style.display = 'none');
        App.DOMElements.purgeModalCloseIcon?.addEventListener('click', () => App.DOMElements.purgeModal.style.display = 'none');
        App.DOMElements.purgeSelectAll?.addEventListener('change', (e) => {
            const cbs = App.DOMElements.purgeListBody.querySelectorAll('input[type="checkbox"]');
            cbs.forEach(cb => cb.checked = e.target.checked);
        });
        App.DOMElements.manageInvoicesBtn?.addEventListener('click', handleManageInvoices);
        App.DOMElements.manageInvoicesCloseBtn?.addEventListener('click', () => App.DOMElements.manageInvoicesModal.style.display = 'none');
        App.DOMElements.closeManageInvoicesBtn?.addEventListener('click', () => App.DOMElements.manageInvoicesModal.style.display = 'none');
        App.DOMElements.deleteSelectedInvoicesBtn?.addEventListener('click', handleDeleteSelectedInvoices);
        App.DOMElements.manageInvSelectAll?.addEventListener('change', (e) => {
            const checkboxes = App.DOMElements.manageInvoicesListBody.querySelectorAll('input[type="checkbox"]');
            checkboxes.forEach(cb => cb.checked = e.target.checked);
        });
        // MODIFICATION END
        // MODIFICATION: Add listener for new button
        App.DOMElements.saveTabVisibilityBtn?.addEventListener('click', saveTabVisibilitySettings);
        App.DOMElements.resetTabVisibilityBtn?.addEventListener('click', resetTabVisibilitySettings); // MODIFICATION: Add listener
        
        // MODIFICATION: Add listeners for PDF margin inputs
        const updateMarginCSS = (id, propName) => {
            const el = App.DOMElements[id];
            if (el) {
                el.addEventListener('input', (e) => {
                    document.documentElement.style.setProperty(propName, e.target.value + 'mm');
                    // Automatically save whenever changed since they are used right away
                    savePDFMargins();
                });
            }
        };
        updateMarginCSS('pdfMarginTop', '--pdf-margin-top');
        updateMarginCSS('pdfMarginBottom', '--pdf-margin-bottom');
        updateMarginCSS('pdfMarginLeft', '--pdf-margin-left');
        updateMarginCSS('pdfMarginRight', '--pdf-margin-right');

        App.DOMElements.pdfTextAlignment?.addEventListener('change', () => {
            savePDFMargins();
        });
        App.DOMElements.realignPdfTextBtn?.addEventListener('click', handleRealignPdfText);

        App.DOMElements.debugModeCheckbox?.addEventListener('change', (e) => {
            App.debugMode = e.target.checked;
            if (typeof App.updateDebugModeVisibility === 'function') {
                App.updateDebugModeVisibility();
            }
        });

        App.DOMElements.addSignatureBtn?.addEventListener('click', handleToggleSignature);
        App.DOMElements.addStampBtn?.addEventListener('click', handleToggleStamp);

        // helper to switch all comm sections
        const switchCommTab = (activeBtn, activeSectionId) => {
            ['comm-email-tab-btn','comm-wa-tab-btn','comm-design-tab-btn','comm-updates-tab-btn','comm-stakeholders-tab-btn'].forEach(id => {
                document.getElementById(id)?.classList.remove('active');
            });
            ['email-groups-section','wa-groups-section','design-groups-section','comm-updates-section','comm-stakeholders-section'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.style.display = 'none';
            });
            document.getElementById(activeBtn)?.classList.add('active');
            const sec = document.getElementById(activeSectionId);
            if (sec) sec.style.display = 'block';
        };

        App.DOMElements.commEmailTabBtn?.addEventListener('click', () => switchCommTab('comm-email-tab-btn', 'email-groups-section'));
        App.DOMElements.commWaTabBtn?.addEventListener('click', () => switchCommTab('comm-wa-tab-btn', 'wa-groups-section'));
        App.DOMElements.commDesignTabBtn?.addEventListener('click', () => switchCommTab('comm-design-tab-btn', 'design-groups-section'));
        document.getElementById('comm-updates-tab-btn')?.addEventListener('click', () => switchCommTab('comm-updates-tab-btn', 'comm-updates-section'));
        document.getElementById('comm-stakeholders-tab-btn')?.addEventListener('click', () => {
            switchCommTab('comm-stakeholders-tab-btn', 'comm-stakeholders-section');
            renderStakeholderGroups();
        });
        document.getElementById('add-stakeholder-group-btn')?.addEventListener('click', () => addStakeholderGroupRow());
        document.getElementById('tools-updates-email-btn')?.addEventListener('click', () => {
            const to = document.getElementById('tools-updates-to')?.value || '';
            if (!to) { alert('No recipients in Project Updates group.'); return; }
            alert(`Would send site update email to: ${to}`);
        });
        document.getElementById('tools-updates-wa-btn')?.addEventListener('click', () => {
            const wa = document.getElementById('tools-updates-wa')?.value || '';
            if (!wa) { alert('No WhatsApp number in Project Updates group.'); return; }
            window.open(`https://wa.me/${wa}`, '_blank');
        });

        App.DOMElements.addEmailGroupBtn?.addEventListener('click', () => addCommGroupRow('email'));
        App.DOMElements.addWaGroupBtn?.addEventListener('click', () => addCommGroupRow('wa'));
        App.DOMElements.saveCommGroupsBtn?.addEventListener('click', saveCommunicationGroups);
        App.DOMElements.toolsDesignEmailReportBtn?.addEventListener('click', handleSendDesignReportEmail);
        App.DOMElements.toolsDesignWaReportBtn?.addEventListener('click', handleSendDesignReportWa);
        App.DOMElements.saveNotificationSettingsBtn?.addEventListener('click', saveNotificationSettings);

        // SMTP Events
        App.DOMElements.toolsSmtpProvider?.addEventListener('change', handleSmtpProviderChange);
        App.DOMElements.toolsSmtpSaveBtn?.addEventListener('click', saveSmtpSettings);
        App.DOMElements.toolsSmtpTestBtn?.addEventListener('click', testSmtpSettings);

        // WA API Events
        App.DOMElements.waApiSaveBtn?.addEventListener('click', saveWaApiSettings);
        App.DOMElements.waApiTestBtn?.addEventListener('click', testWaApiSettings);

        // Cron Events
        App.DOMElements.cronAddTaskBtn?.addEventListener('click', addCronTask);

        // API Content toggling
        App.DOMElements.apiReferenceHeader?.addEventListener('click', () => {
            const isVisible = App.DOMElements.apiReferenceContent.style.display !== 'none';
            if (isVisible) {
                App.DOMElements.apiReferenceContent.style.display = 'none';
                App.DOMElements.apiReferenceHeader.innerHTML = '<h4>▶ API Reference & Project Live Metrics</h4>';
            } else {
                App.DOMElements.apiReferenceContent.style.display = 'block';
                App.DOMElements.apiReferenceHeader.innerHTML = '<h4>▼ API Reference & Project Live Metrics</h4>';
            }
        });

        // Drive Event Listeners
        App.DOMElements.connectGoogleDriveBtn?.addEventListener('click', handleConnectGoogleDrive);
        App.DOMElements.connectOneDriveBtn?.addEventListener('click', handleConnectOneDrive);
        App.DOMElements.createProjectFoldersBtn?.addEventListener('click', handleCreateProjectFolders);
        App.DOMElements.openProjectDriveBtn?.addEventListener('click', handleOpenProjectDrive);
        document.getElementById('save-drive-cfg-btn')?.addEventListener('click', () => saveDriveSettings().then(() => alert('Drive configuration saved!')));

        App.DOMElements.exportProjectBackupBtn?.addEventListener('click', handleExportProjectBackup);
        App.DOMElements.importProjectBackupInput?.addEventListener('change', handleImportProjectBackup);
    }

    // --- CLOUD DRIVE HANDLERS ---
    async function handleConnectGoogleDrive() {
        const dot = document.getElementById('status-dot-gd');
        try {
            App.DOMElements.driveActionStatus.textContent = "Connecting to Google Drive...";
            if (dot) { 
                dot.style.background = '#f59e0b'; 
                dot.style.boxShadow = '0 0 4px #f59e0b'; 
                dot.title = "Google Drive: Connecting..."; 
            }
            await DriveManager.initGoogleDrive();
            if (dot) { 
                dot.style.background = '#10b981'; 
                dot.style.boxShadow = '0 0 4px #10b981'; 
                dot.title = "Google Drive: Connected"; 
            }
            App.DOMElements.driveActionStatus.textContent = "Google Drive connected successfully.";
            await saveDriveSettings();
        } catch (err) {
            console.error("Google Drive connection failed:", err);
            if (dot) { 
                dot.style.background = '#ef4444'; 
                dot.style.boxShadow = '0 0 4px #ef4444'; 
                dot.title = "Google Drive: Failed"; 
            }
            alert("Failed to connect to Google Drive: " + err.message);
            App.DOMElements.driveActionStatus.textContent = "Connection failed.";
        }
    }

    async function handleConnectOneDrive() {
        const dot = document.getElementById('status-dot-od');
        try {
            App.DOMElements.driveActionStatus.textContent = "Connecting to OneDrive...";
            if (dot) { 
                dot.style.background = '#f59e0b'; 
                dot.style.boxShadow = '0 0 4px #f59e0b'; 
                dot.title = "OneDrive: Connecting..."; 
            }
            await DriveManager.initOneDrive();
            if (dot) { 
                dot.style.background = '#10b981'; 
                dot.style.boxShadow = '0 0 4px #10b981'; 
                dot.title = "OneDrive: Connected"; 
            }
            App.DOMElements.driveActionStatus.textContent = "OneDrive connected successfully.";
            await saveDriveSettings();
        } catch (err) {
            console.error("OneDrive connection failed:", err);
            if (dot) { 
                dot.style.background = '#ef4444'; 
                dot.style.boxShadow = '0 0 4px #ef4444'; 
                dot.title = "OneDrive: Failed"; 
            }
            alert("Failed to connect to OneDrive: " + err.message);
            App.DOMElements.driveActionStatus.textContent = "Connection failed.";
        }
    }

    async function handleCreateProjectFolders() {
        if (!App.currentProjectJobNo) return alert("Please select a project first.");
        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) return alert("Project data not found.");

        try {
            App.DOMElements.driveActionStatus.textContent = `Initializing folders for ${project.jobNo}...`;
            const results = await DriveManager.initializeProjectHierarchy(project);
            
            // Save folder IDs to project
            project.driveFolderId = results.google.id;
            project.oneDriveFolderId = results.oneDrive.id;
            await DB.putProject(project);

            App.DOMElements.driveActionStatus.textContent = "Folders initialized successfully.";
            alert("Project folder structure created on Cloud Drives.");
        } catch (err) {
            console.error("Folder initialization failed:", err);
            alert("Failed to initialize folders: " + err.message);
        }
    }

    function handleOpenProjectDrive() {
        if (!App.currentProjectJobNo) return;
        DB.getProject(App.currentProjectJobNo).then(p => {
            if (p && p.driveFolderId) {
                window.open(`https://drive.google.com/drive/folders/${p.driveFolderId}`, '_blank');
            } else {
                alert("Drive folder not yet created for this project.");
            }
        });
    }

    async function saveDriveSettings() {
        const settings = {
            gdClientId: document.getElementById('drive-gd-client-id')?.value,
            gdRootId: document.getElementById('drive-gd-root-id')?.value,
            msClientId: document.getElementById('drive-ms-client-id')?.value,
            msTenantId: document.getElementById('drive-ms-tenant-id')?.value,
            msSite: document.getElementById('drive-ms-site')?.value
        };
        localStorage.setItem('erp_drive_cfg', JSON.stringify(settings));
        if (window.DB) {
            await DB.putSetting({ id: 'erp_drive_cfg', ...settings });
        }
        if (window.DriveManager) {
            window.DriveManager.loadConfig(); // Reload config
        }
    }

    async function loadDriveSettings() {
        let settings = {};
        if (window.DB) {
            const dbSettings = await DB.getSetting('erp_drive_cfg');
            if (dbSettings) Object.assign(settings, dbSettings);
        }
        if (!settings.gdClientId) {
            const stored = localStorage.getItem('erp_drive_cfg');
            if (stored) Object.assign(settings, JSON.parse(stored));
        }

        if (document.getElementById('drive-gd-client-id')) document.getElementById('drive-gd-client-id').value = settings.gdClientId || '';
        if (document.getElementById('drive-gd-root-id')) document.getElementById('drive-gd-root-id').value = settings.gdRootId || '';
        if (document.getElementById('drive-ms-client-id')) document.getElementById('drive-ms-client-id').value = settings.msClientId || '';
        if (document.getElementById('drive-ms-tenant-id')) document.getElementById('drive-ms-tenant-id').value = settings.msTenantId || 'common';
        if (document.getElementById('drive-ms-site')) document.getElementById('drive-ms-site').value = settings.msSite || '';
    }

    function handleSmtpProviderChange(e) {
        if (!App.DOMElements.toolsSmtpServer) return;
        const preset = e.target.value;
        if (preset === 'gmail') {
            App.DOMElements.toolsSmtpServer.value = 'smtp.gmail.com';
            App.DOMElements.toolsSmtpPort.value = 587;
        } else if (preset === 'yahoo') {
            App.DOMElements.toolsSmtpServer.value = 'smtp.mail.yahoo.com';
            App.DOMElements.toolsSmtpPort.value = 587;
        } else if (preset === 'outlook') {
            App.DOMElements.toolsSmtpServer.value = 'smtp.office365.com';
            App.DOMElements.toolsSmtpPort.value = 587;
        } else {
            App.DOMElements.toolsSmtpServer.value = '';
            App.DOMElements.toolsSmtpPort.value = '';
        }
    }

    async function saveSmtpSettings() {
        const settings = {
            provider: App.DOMElements.toolsSmtpProvider.value,
            server: App.DOMElements.toolsSmtpServer.value,
            port: App.DOMElements.toolsSmtpPort.value,
            user: App.DOMElements.toolsSmtpUser.value,
            pass: App.DOMElements.toolsSmtpPass.value,
            waLink: App.DOMElements.toolsWaLink.value
        };
        localStorage.setItem('universal_smtp_settings', JSON.stringify(settings));
        alert('Universal Configuration saved successfully.');
    }

    async function testSmtpSettings() {
        if (window.emailClient) {
            alert('Testing connection using EmailClient backend logic...');
            // Try to force a connection test if the method exists
            if(typeof window.emailClient.detectBackend === 'function') {
                await window.emailClient.detectBackend();
                if(window.emailClient.isBackendConnected) {
                    alert('Success! Backend is connected.');
                } else {
                    alert('Failed to connect to backend server. Make sure node js/backend-server.js is running.');
                }
            }
        } else if (window.EmailClient) {
            alert('Testing connection... (EmailClient class found, but no global instance. In a real scenario, this connects to ' + App.DOMElements.toolsSmtpServer.value + ')');
        } else {
            alert('EmailClient not loaded. Check console for script loading errors.');
        }
    }

    function addCronTask() {
        const name = App.DOMElements.cronTaskName.value;
        const schedule = App.DOMElements.cronTaskSchedule.value;
        const action = App.DOMElements.cronTaskAction.value;
        if (!name || !schedule) return alert('Provide name and schedule for chron task.');
        
        let stored = JSON.parse(localStorage.getItem('cron_tasks') || '[]');
        stored.push({ name, schedule, action });
        localStorage.setItem('cron_tasks', JSON.stringify(stored));
        
        App.DOMElements.cronTaskName.value = '';
        App.DOMElements.cronTaskSchedule.value = '';
        renderCronTasks();
    }

    function renderCronTasks() {
        const list = App.DOMElements.cronTaskList;
        if (!list) return;
        const stored = JSON.parse(localStorage.getItem('cron_tasks') || '[]');
        if (stored.length === 0) list.innerHTML = '<i>No custom cron tasks added yet.</i>';
        else {
            list.innerHTML = stored.map((t, idx) => `
                <div style="display:flex; justify-content:space-between; padding:5px; border-bottom:1px solid #ccc;">
                    <span><b>${t.name}</b> (${t.schedule}) -> ${t.action}</span>
                    <button class="danger-button delete-cron-btn" style="padding:2px 5px;" data-idx="${idx}">✖</button>
                </div>
            `).join('');

            list.querySelectorAll('.delete-cron-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const idx = parseInt(e.currentTarget.dataset.idx, 10);
                    removeCronTask(idx);
                });
            });
        }
    }

    function removeCronTask(idx) {
        let stored = JSON.parse(localStorage.getItem('cron_tasks') || '[]');
        stored.splice(idx, 1);
        localStorage.setItem('cron_tasks', JSON.stringify(stored));
        renderCronTasks();
    }

    async function calculateLiveApiMetrics(project) {
        if (!project) return;
        
        // Total Raised Invoices (Sum of 'Raised' invoices)
        let totalRaised = 0;
        let pendingBalance = 0;
        if (project.invoices) {
            project.invoices.forEach(inv => {
                if (inv.status === 'Raised') {
                    totalRaised += (inv.total || 0);
                    // Mock calculation for balance (total - paid)
                    pendingBalance += (inv.total || 0) - (inv.amountPaid || 0);
                }
            });
        }
        
        if (App.DOMElements.apiValRaisedInvoices) {
            App.DOMElements.apiValRaisedInvoices.textContent = App.formatCurrency ? App.formatCurrency(totalRaised) : totalRaised;
        }
        if (App.DOMElements.apiValBalance) {
            App.DOMElements.apiValBalance.textContent = App.formatCurrency ? App.formatCurrency(pendingBalance) : pendingBalance;
        }

        // Salaries & Burnout requires fetching HR data
        try {
            const hrStaff = await DB.getAllHRData();
            let totalSalaries = 0;
            let totalBurnoutHours = 0;
            
            hrStaff.forEach(staff => {
                totalSalaries += (staff.salary || 0);
                if (staff.timesheets) {
                    staff.timesheets.forEach(ts => {
                        if (ts.projectJobNo === project.jobNo) {
                            totalBurnoutHours += (ts.hours || 0);
                        }
                    });
                }
            });

            if (App.DOMElements.apiValSalaries) {
                App.DOMElements.apiValSalaries.textContent = App.formatCurrency ? App.formatCurrency(totalSalaries) : totalSalaries;
            }
            if (App.DOMElements.apiValBurnout) {
                App.DOMElements.apiValBurnout.textContent = totalBurnoutHours + ' hrs';
            }
        } catch (e) {
            console.warn("Could not fetch HR data for API metrics", e);
            if (App.DOMElements.apiValSalaries) App.DOMElements.apiValSalaries.textContent = 'N/A';
            if (App.DOMElements.apiValBurnout) App.DOMElements.apiValBurnout.textContent = 'N/A';
        }
    }

    function addCommGroupRow(type, data = {}) {
        const list = type === 'email' ? D.emailGroupsList : D.waGroupsList;
        const row = document.createElement('div');
        row.className = 'comm-group-row';
        row.style.background = '#f9fafb';
        row.style.border = '1px solid #e5e7eb';
        row.style.borderRadius = '8px';
        row.style.padding = '12px';
        row.style.marginBottom = '15px';
        row.style.boxShadow = '0 1px 2px rgba(0,0,0,0.05)';

        if (type === 'email') {
            row.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 10px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px;">
                    <div style="flex: 1;">
                        <label style="font-size: 0.7em; color: #6b7280; font-weight: bold; text-transform: uppercase; letter-spacing: 0.025em; display: block; margin-bottom: 4px;">Group Name</label>
                        <input type="text" class="comm-group-name" placeholder="Enter Group Name (e.g. Specialists)" value="${data.name || ''}" 
                               style="width: 100%; border: none; background: transparent; font-weight: bold; color: #111827; font-size: 1rem; padding: 0; outline: none;">
                    </div>
                    <button class="small-button danger remove-row-btn" style="padding: 4px 10px; font-size: 1.1em; border-radius: 4px;">×</button>
                </div>
                <div style="overflow-x: auto; padding-bottom: 4px;">
                    <div style="display: flex; gap: 15px; min-width: 650px;">
                        <div style="flex: 1;">
                            <label style="font-size: 0.7em; color: #6b7280; display: block; margin-bottom: 4px;">To (Email addresses)</label>
                            <input type="text" class="comm-group-to" placeholder="to@example.com" value="${data.to || ''}" style="width: 100%;">
                        </div>
                        <div style="flex: 1;">
                            <label style="font-size: 0.7em; color: #6b7280; display: block; margin-bottom: 4px;">Cc</label>
                            <input type="text" class="comm-group-cc" placeholder="cc@example.com" value="${data.cc || ''}" style="width: 100%;">
                        </div>
                        <div style="flex: 1;">
                            <label style="font-size: 0.7em; color: #6b7280; display: block; margin-bottom: 4px;">Bcc</label>
                            <input type="text" class="comm-group-bcc" placeholder="bcc@example.com" value="${data.bcc || ''}" style="width: 100%;">
                        </div>
                    </div>
                </div>
            `;
        } else {
            row.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 10px; border-bottom: 1px solid #e5e7eb; padding-bottom: 8px;">
                    <div style="flex: 1;">
                        <label style="font-size: 0.7em; color: #6b7280; font-weight: bold; text-transform: uppercase; letter-spacing: 0.025em; display: block; margin-bottom: 4px;">Group Name</label>
                        <input type="text" class="comm-group-name" placeholder="Enter Group Name" value="${data.name || ''}" 
                               style="width: 100%; border: none; background: transparent; font-weight: bold; color: #111827; font-size: 1rem; padding: 0; outline: none;">
                    </div>
                    <button class="small-button danger remove-row-btn" style="padding: 4px 10px; font-size: 1.1em; border-radius: 4px;">×</button>
                </div>
                <div>
                    <label style="font-size: 0.7em; color: #6b7280; display: block; margin-bottom: 4px;">WhatsApp Numbers (comma separated)</label>
                    <input type="text" class="comm-group-wa" placeholder="971501234567, ..." value="${data.to || ''}" style="width: 100%;">
                </div>
            `;
        }

        row.querySelector('.remove-row-btn').onclick = () => row.remove();
        list.appendChild(row);
    }

    // ── STAKEHOLDER GROUP HELPERS ────────────────────────────────────────────
    const STAKEHOLDER_DEFAULTS = ['Client', 'Consultant', 'Sub-Contractor', 'Specialist', 'Site Information', 'Stakeholder 1'];

    function addStakeholderGroupRow(data = {}) {
        const list = document.getElementById('stakeholder-groups-list');
        if (!list) return;
        const id = '_sg_' + Date.now();
        const row = document.createElement('div');
        row.className = 'comm-group-row';
        row.style.cssText = 'background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;box-shadow:0 1px 2px rgba(0,0,0,0.04);';
        row.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;border-bottom:1px solid #e5e7eb;padding-bottom:8px;">
                <input type="text" class="sg-name" placeholder="Group Name (e.g. Client, Consultant...)" value="${data.name || ''}" style="border:none;background:transparent;font-weight:700;font-size:1rem;color:#111827;outline:none;flex:1;">
                <button class="small-button danger remove-sg-btn" style="padding:4px 10px;font-size:1.1em;border-radius:4px;margin-left:8px;">×</button>
            </div>
            <div style="display:flex;flex-direction:column;gap:8px;">
                <div><label style="font-size:0.72em;color:#6b7280;display:block;margin-bottom:2px;">To (comma separated)</label>
                    <input type="text" class="sg-to" placeholder="to@example.com, ..." value="${data.to || ''}" style="width:100%;box-sizing:border-box;"></div>
                <div><label style="font-size:0.72em;color:#6b7280;display:block;margin-bottom:2px;">CC</label>
                    <input type="text" class="sg-cc" placeholder="cc@example.com" value="${data.cc || ''}" style="width:100%;box-sizing:border-box;"></div>
                <div><label style="font-size:0.72em;color:#6b7280;display:block;margin-bottom:2px;">BCC</label>
                    <input type="text" class="sg-bcc" placeholder="bcc@example.com" value="${data.bcc || ''}" style="width:100%;box-sizing:border-box;"></div>
                <div><label style="font-size:0.72em;color:#6b7280;display:block;margin-bottom:2px;">WhatsApp</label>
                    <input type="text" class="sg-wa" placeholder="971501234567" value="${data.wa || ''}" style="width:100%;box-sizing:border-box;"></div>
            </div>`;
        row.querySelector('.remove-sg-btn').onclick = () => row.remove();
        list.appendChild(row);
    }

    function renderStakeholderGroups() {
        const list = document.getElementById('stakeholder-groups-list');
        if (!list) return;
        if (list.childElementCount > 0) return; // already rendered
        const saved = JSON.parse(localStorage.getItem('project_stakeholder_groups') || 'null');
        if (saved && saved.length) {
            saved.forEach(g => addStakeholderGroupRow(g));
        } else {
            // Add defaults
            STAKEHOLDER_DEFAULTS.forEach(name => addStakeholderGroupRow({ name }));
        }
    }

    function loadNotificationSettings() {
        const saved = localStorage.getItem('global_notification_settings');
        if (saved) {
            const config = JSON.parse(saved);
            if (D.notifySowToggle) D.notifySowToggle.checked = config.enableSowNotify;
            if (D.notifyInvoiceToggle) D.notifyInvoiceToggle.checked = config.enableInvoiceNotify;
            if (D.notifyScrumToggle) D.notifyScrumToggle.checked = config.enableScrumNotify;
            if (D.notifyExpiringToggle) D.notifyExpiringToggle.checked = config.enableExpiringDocsNotify;
        } else {
            // Defaults (match NotificationEngine init)
            if (D.notifySowToggle) D.notifySowToggle.checked = true;
            if (D.notifyInvoiceToggle) D.notifyInvoiceToggle.checked = true;
            if (D.notifyScrumToggle) D.notifyScrumToggle.checked = true;
            if (D.notifyExpiringToggle) D.notifyExpiringToggle.checked = true;
        }
    }

    function saveNotificationSettings() {
        const config = {
            enableSowNotify: D.notifySowToggle ? D.notifySowToggle.checked : true,
            enableInvoiceNotify: D.notifyInvoiceToggle ? D.notifyInvoiceToggle.checked : true,
            enableScrumNotify: D.notifyScrumToggle ? D.notifyScrumToggle.checked : true,
            enableExpiringDocsNotify: D.notifyExpiringToggle ? D.notifyExpiringToggle.checked : true,
            reminderIntervals: ['3m', '2m', '1m', '2w', '1w', '2d', '1d'],
            overdueDays: 5
        };
        localStorage.setItem('global_notification_settings', JSON.stringify(config));
        
        // Push update to NotificationEngine if loaded
        if (window.NotificationEngine) {
            window.NotificationEngine._config = config;
        }

        alert("Notification settings saved successfully.");
        App.Bulletin.log('Settings Updated', 'Automated Notification preferences were updated.');
    }

    async function saveCommunicationGroups() {
        if (!App.currentProjectJobNo) return;
        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) return;

        // Email groups
        const emailGroups = [];
        D.emailGroupsList.querySelectorAll('.comm-group-row').forEach(row => {
            emailGroups.push({
                name: row.querySelector('.comm-group-name')?.value || '',
                to:   row.querySelector('.comm-group-to')?.value || '',
                cc:   row.querySelector('.comm-group-cc')?.value || '',
                bcc:  row.querySelector('.comm-group-bcc')?.value || ''
            });
        });

        // WhatsApp groups
        const waGroups = [];
        D.waGroupsList.querySelectorAll('.comm-group-row').forEach(row => {
            waGroups.push({
                name: row.querySelector('.comm-group-name')?.value || '',
                to:   row.querySelector('.comm-group-wa')?.value || ''
            });
        });

        // Design Team
        const designTeam = {
            to:     document.getElementById('tools-design-email')?.value || '',
            cc:     document.getElementById('tools-design-cc')?.value || '',
            bcc:    document.getElementById('tools-design-bcc')?.value || '',
            wa:     document.getElementById('tools-design-wa-link')?.value || ''
        };

        // Project Updates group
        const projectUpdates = {
            to:   document.getElementById('tools-updates-to')?.value || '',
            cc:   document.getElementById('tools-updates-cc')?.value || '',
            bcc:  document.getElementById('tools-updates-bcc')?.value || '',
            wa:   document.getElementById('tools-updates-wa')?.value || ''
        };

        // Stakeholder groups
        const stakeholders = [];
        document.querySelectorAll('#stakeholder-groups-list .comm-group-row').forEach(row => {
            stakeholders.push({
                name: row.querySelector('.sg-name')?.value || '',
                to:   row.querySelector('.sg-to')?.value || '',
                cc:   row.querySelector('.sg-cc')?.value || '',
                bcc:  row.querySelector('.sg-bcc')?.value || '',
                wa:   row.querySelector('.sg-wa')?.value || ''
            });
        });

        project.emailGroups    = emailGroups;
        project.waGroups       = waGroups;
        project.designTeam     = designTeam;
        // legacy fields kept for backward compat
        project.designTeamEmail   = designTeam.to;
        project.designTeamWaLink  = designTeam.wa;
        project.projectUpdatesGroup = projectUpdates;

        // Stakeholders persisted to localStorage (not project record to keep it slim)
        localStorage.setItem('project_stakeholder_groups', JSON.stringify(stakeholders));

        await DB.putProject(project);
        alert('Communication groups saved.');
        App.Bulletin.log('Groups Updated', `Communication groups for <strong>${App.currentProjectJobNo}</strong> updated.`);
    }

    async function handleSendDesignReportEmail() {
        if (!App.currentProjectJobNo) {
            alert("Please load a project first.");
            return;
        }

        const project = await DB.getProject(App.currentProjectJobNo);
        const email = D.toolsDesignEmail?.value || 'design-center@urban-axis.com';

        try {
            alert("Generating Project Status Report PDF and preparing email... Please wait.");
            
            // 1. Ensure report preview is rendered
            await renderPreview();

            // 2. Generate PDF
            const dataUrl = await PDFGenerator.generateDataUrl('project-report-preview');
            
            // 3. Prepare attachment
            const attachments = [{
                name: `Project_Status_Report_${App.currentProjectJobNo.replace(/\//g, '_')}.pdf`,
                type: 'application/pdf',
                dataUrl: dataUrl
            }];

            const subject = `Project Status Report - ${project?.projectDescription || App.currentProjectJobNo}`;
            const messageText = `Dear Design Team,\n\nPlease find attached the latest Project Status Report for Project: ${project?.projectDescription || App.currentProjectJobNo} (Ref: ${App.currentProjectJobNo}).\n\nBest regards,\nIMMERSIVE ENGINEERING CONSULTANTS L.L.C`;

            let emailSent = false;
            if (window.emailClient) {
                await window.emailClient.sendDirect(email, subject, messageText, attachments);
                emailSent = true;
            } else if (window.EmailClient) {
                const client = new window.EmailClient();
                await client.sendDirect(email, subject, messageText, attachments);
                emailSent = true;
            } else {
                throw new Error("EmailClient is not loaded in this window.");
            }

            if (emailSent) {
                alert(`Status Report successfully emailed to ${email}!`);
            }
        } catch (err) {
            console.error("Failed to email report:", err);
            alert(`Failed to email report: ${err.message || err}`);
        }
    }

    async function handleSendDesignReportWa() {
        if (!App.currentProjectJobNo) {
            alert("Please load a project first.");
            return;
        }

        const phone = D.toolsDesignWaLink?.value;
        if (!phone) {
            alert("Please configure a Design Center WhatsApp Number first.");
            return;
        }

        const project = await DB.getProject(App.currentProjectJobNo);
        const scrumData = await DB.getScrumData(App.currentProjectJobNo);

        const tasks = scrumData?.tasks || [];
        const totalTasks = tasks.length;
        const doneTasks = tasks.filter(t => t.status === 'Done').length;
        const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;
        const pendingTasks = totalTasks - doneTasks - inProgressTasks;
        const progressPercentage = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

        const message = `*PROJECT STATUS REPORT: ${App.currentProjectJobNo}*\n\n` +
            `*Project:* ${project?.projectDescription || App.currentProjectJobNo}\n` +
            `*Client:* ${project?.clientName || 'N/A'}\n\n` +
            `*Scrum Tasks Progress Summary:*\n` +
            `• Total Tasks: ${totalTasks}\n` +
            `• Completed (Done): ${doneTasks}\n` +
            `• In Progress: ${inProgressTasks}\n` +
            `• Pending/Todo: ${pendingTasks}\n` +
            `• Overall Progress: ${progressPercentage}%\n\n` +
            `*Current Design Center Actions Needed:*\n` +
            `Please review the latest project status report and outstanding task deliverables.\n\n` +
            `Regards,\nIMMERSIVE ENGINEERING CONSULTANTS L.L.C`;

        window.open(`https://wa.me/${phone.replace(/\+/g, '').trim()}?text=${encodeURIComponent(message)}`, '_blank');
    }
    
    // Save PDF Margins
    async function savePDFMargins() {
        if (!App.currentProjectJobNo) return;
        const project = await DB.getProject(App.currentProjectJobNo);
        if (project) {
            const data = getTabData();
            project.pdfMargins = data.pdfMargins;
            project.pdfTextAlignment = data.pdfTextAlignment;
            await DB.putProject(project);
        }
    }

    async function handleRealignPdfText() {
        if (!App.currentProjectJobNo) {
            alert("No project loaded. Please select a project first.");
            return;
        }

        const topEl = App.DOMElements.pdfMarginTop;
        const bottomEl = App.DOMElements.pdfMarginBottom;
        const leftEl = App.DOMElements.pdfMarginLeft;
        const rightEl = App.DOMElements.pdfMarginRight;
        const alignEl = App.DOMElements.pdfTextAlignment;

        if (alignEl) alignEl.value = 'justify';
        if (topEl) topEl.value = 22;
        if (bottomEl) bottomEl.value = 20;
        if (leftEl) leftEl.value = 10;
        if (rightEl) rightEl.value = 15;

        // Apply visual CSS margins instantly to the live system
        document.documentElement.style.setProperty('--pdf-margin-top', '22mm');
        document.documentElement.style.setProperty('--pdf-margin-bottom', '20mm');
        document.documentElement.style.setProperty('--pdf-margin-left', '10mm');
        document.documentElement.style.setProperty('--pdf-margin-right', '15mm');

        await savePDFMargins();

        alert("✨ All PDF document text has been perfectly formatted!\n\nParagraphs, list items, and document bodies are now configured to a premium 'Justified' alignment. Layout margins have been reset to formal executive standards (22/20/10/15 mm).");
    }
    // --- SITE TAB VISIBILITY ---
    const SITE_ROLES = ['admin', 'pm', 'site', 'arch', 'str', 'mep', 'contractor', 'client', 'viewer'];
    function getDynamicSiteTabs() {
        if (window.App && window.App.DEFAULT_SITE_ROLE_TABS) {
            const tabsSet = new Set();
            Object.values(window.App.DEFAULT_SITE_ROLE_TABS).forEach(tabs => {
                tabs.forEach(t => tabsSet.add(t));
            });
            return Array.from(tabsSet);
        }
        return ['global-overview', 'client-info', 'contractor-info', 'status', 'schedule', 'boq', 'rfi', 'materials', 'material-testing', 'mom', 'mos', 'productivity', 'boq-schedule', 'boq-analysis', 'global-boq-analysis', 'bulletins', 'noc-tracker', 'subcontractors', 'vendor-management', 'long-lead-items', 'tools', 'photos', 'documents', 'project-docs', 'tender-docs', 'project-uploads', 'forms', 'letter-management', 'snags', 'payments', 'inventory', 'budget', 'cbs-wbs', 'variation', 'bim-designer', 'calendar'];
    }

    async function renderTabVisibilityUI() {
        const grid = App.DOMElements.siteTabVisibilityGrid;
        if (!grid) return;

        const currentTabs = getDynamicSiteTabs();

        // Swapping Columns (Tabs) and Rows (Roles)
        // Set headers as Tab Names with a toggle checkbox
        const tabsHeader = currentTabs.map(tab => `<div class="grid-header" title="${tab}" style="display:flex; flex-direction:column; align-items:center;">
            <input type="checkbox" class="col-toggle" data-tab="${tab}" title="Toggle All ${tab}" style="margin-bottom: 4px;"> ${tab}
        </div>`).join('');

        // Define grid structure: 1st column for Role Name (120px), others for Tabs (60px each)
        grid.style.gridTemplateColumns = `120px repeat(${currentTabs.length}, 60px)`;
        grid.innerHTML = `<div class="grid-header tab-name">Role Name</div>${tabsHeader}`;

        // Populate rows for each Role
        SITE_ROLES.forEach(role => {
            // First cell: Role Name (Label) with a toggle checkbox
            grid.innerHTML += `<div class="grid-cell tab-name" style="justify-content: flex-start; gap: 8px;">
                <input type="checkbox" class="row-toggle" data-role="${role}" title="Toggle All ${role}"> ${role}
            </div>`;

            // Following cells: Checkboxes for each Tab
            currentTabs.forEach(tab => {
                grid.innerHTML += `<div class="grid-cell">
                    <input type="checkbox" class="vis-check" id="vis-check-${role}-${tab}" data-role="${role}" data-tab="${tab}">
                </div>`;
            });
        });

        // Add event listeners for toggles
        const rowToggles = grid.querySelectorAll('.row-toggle');
        rowToggles.forEach(chk => {
            chk.addEventListener('change', (e) => {
                const role = e.target.dataset.role;
                const isChecked = e.target.checked;
                grid.querySelectorAll(`.vis-check[data-role="${role}"]`).forEach(cb => cb.checked = isChecked);
            });
        });

        const colToggles = grid.querySelectorAll('.col-toggle');
        colToggles.forEach(chk => {
            chk.addEventListener('change', (e) => {
                const tab = e.target.dataset.tab;
                const isChecked = e.target.checked;
                grid.querySelectorAll(`.vis-check[data-tab="${tab}"]`).forEach(cb => cb.checked = isChecked);
            });
        });

        await loadTabVisibilitySettings();
    }

    async function loadTabVisibilitySettings(project = null) {
        if (!project && App.currentProjectJobNo) {
            project = await DB.getProject(App.currentProjectJobNo);
        }
        
        let roleTabsConfig = null;
        if (project && project.siteTabVisibility) {
            roleTabsConfig = project.siteTabVisibility;
        }

        const currentTabs = getDynamicSiteTabs();
        currentTabs.forEach(tab => {
            SITE_ROLES.forEach(role => {
                const checkbox = document.getElementById(`vis-check-${role}-${tab}`);
                if (checkbox) {
                    if (roleTabsConfig) {
                        const roleArr = roleTabsConfig[role];
                        checkbox.checked = Array.isArray(roleArr) ? roleArr.includes(tab) : false;
                    } else {
                        // Use the default config imported from site_index via the global App object
                        const defArr = App.DEFAULT_SITE_ROLE_TABS && App.DEFAULT_SITE_ROLE_TABS[role];
                        checkbox.checked = Array.isArray(defArr) ? defArr.includes(tab) : false;
                    }
                }
            });
        });
    }

    async function saveTabVisibilitySettings() {
        if (!App.currentProjectJobNo) {
            alert('Please select a project first.');
            return;
        }
        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) return;

        const newRoleTabsConfig = {};
        SITE_ROLES.forEach(role => {
            newRoleTabsConfig[role] = [];
        });

        const checkboxes = App.DOMElements.siteTabVisibilityGrid.querySelectorAll('input.vis-check');
        checkboxes.forEach(cb => {
            if (cb.checked) {
                newRoleTabsConfig[cb.dataset.role].push(cb.dataset.tab);
            }
        });

        project.siteTabVisibility = newRoleTabsConfig;
        await DB.putProject(project);
        
        alert('Site tab visibility settings have been saved for this project.');
        App.Bulletin.log('Settings Updated', `Site application tab visibility was reconfigured for project ${App.currentProjectJobNo}.`);
    }

    // MODIFICATION END
    // Runtime attachment of deleteProject to the DB object since database.js is not provided for modification.
    // This makes the feature work without needing to edit the original file.

    async function resetTabVisibilitySettings() {
        if (!App.currentProjectJobNo) return;
        if (confirm("Are you sure you want to reset this project's site tab visibility settings to their original defaults?")) {
            const project = await DB.getProject(App.currentProjectJobNo);
            if (project) {
                delete project.siteTabVisibility;
                await DB.putProject(project);
                await loadTabVisibilitySettings(project); // Reload to show the defaults
                alert("Settings have been reset to default.");
                App.Bulletin.log('Settings Reset', `Site tab visibility was reset to defaults for project ${App.currentProjectJobNo}.`);
            }
        }
    }

    async function verifyActionPasswordxx() {
        const password = prompt("Please enter the Admin or Project Manager password to proceed:");
        if (!password) return false;

        try {
            const settings = await DB.getSetting('access_control');
            const adminPass = settings?.credentials?.admin?.pass;
            const pmPass = settings?.credentials?.pm?.pass;
            console.log('pm');
            console.log(adminPass);
            console.log(pmPass);
            if (password === adminPass || password === pmPass) {
                return true;
            } else {
                alert("Incorrect password.");
                return false;
            }
        } catch (e) {
            alert("Could not verify password. Please set admin/pm passwords in Global System Access section.");
            return false;
        }
    }




    // MODIFICATION END

    // Called when a project is loaded via populateTabData
    function getTabData() {
        const dataToSave = {};

        // Extract PDF Settings
        dataToSave.pdfMargins = {
            top: parseInt(App.DOMElements.pdfMarginTop?.value || 22),
            bottom: parseInt(App.DOMElements.pdfMarginBottom?.value || 20),
            left: parseInt(App.DOMElements.pdfMarginLeft?.value || 10),
            right: parseInt(App.DOMElements.pdfMarginRight?.value || 15)
        };
        dataToSave.pdfTextAlignment = App.DOMElements.pdfTextAlignment?.value || 'justify';

        // Extract Access Credentials
        const roles = ['site', 'contractor', 'client', 'pm', 'mep', 'str', 'arch'];
        const newCreds = {};
        roles.forEach(role => {
            const user = document.getElementById(`proj-user-${role}`)?.value.trim();
            const pass = document.getElementById(`proj-pwd-${role}`)?.value.trim();
            if (user && pass) {
                newCreds[role] = { user, pass };
            }
        });
        if (Object.keys(newCreds).length > 0) {
            dataToSave.accessCredentials = newCreds;
        }

        // Extract Site Tab Visibility Config
        if (App.DOMElements.siteTabVisibilityGrid) {
            const newRoleTabsConfig = {};
            SITE_ROLES.forEach(role => { newRoleTabsConfig[role] = []; });
            const checkboxes = App.DOMElements.siteTabVisibilityGrid.querySelectorAll('input.vis-check');
            checkboxes.forEach(cb => {
                if (cb.checked) newRoleTabsConfig[cb.dataset.role].push(cb.dataset.tab);
            });
            // Validate that we found checkboxes before wiping out potential existing config with empies
            if (checkboxes.length > 0) {
                dataToSave.siteTabVisibility = newRoleTabsConfig;
            }
        }

        return dataToSave;
    }

    async function populateTabData1(project) {
        if (!App.currentProjectJobNo) return;
        //document.querySelector('#project-specific-access p strong').textContent = `this specific project (${project.jobNo})`;
        const projSpecificAccessHeader = document.querySelector('#tools-tab .document-category h4');
        if (projSpecificAccessHeader) {
            projSpecificAccessHeader.nextElementSibling.innerHTML = `Set unique login credentials for <strong>this specific project (${project.jobNo})</strong>. These override global defaults.`;
        }
        // Load Docs info
        const masterFiles = await DB.getFiles(App.currentProjectJobNo, 'master');
        const siteFiles = await DB.getFiles(App.currentProjectJobNo, 'site');
        const fileCount = masterFiles.length + siteFiles.length;
        App.DOMElements.downloadDocCount.textContent = `(${fileCount} files found)`;
        App.DOMElements.downloadAllDocsBtn.disabled = fileCount === 0;

        // Load Project Credentials
        // Clear inputs first
        const roles = ['site', 'contractor', 'client', 'pm', 'mep', 'arch', 'str'];
        roles.forEach(role => {
            const userInput = document.getElementById(`proj-user-${role}`);
            const passInput = document.getElementById(`proj-pwd-${role}`);
            if (userInput) userInput.value = '';
            if (passInput) passInput.value = '';
        });

        // Fill if present
        const projectCreds = project.accessCredentials || {};
        roles.forEach(role => {
            const userInput = document.getElementById(`proj-user-${role}`);
            const passInput = document.getElementById(`proj-pwd-${role}`);
            if (projectCreds[role]) {
                if (userInput) userInput.value = projectCreds[role].user || '';
                if (passInput) passInput.value = projectCreds[role].pass || '';
            }
        });

        // Clear outputs
        App.DOMElements.resourcePredictionOutput.innerHTML = '';
        App.DOMElements.qrCode.innerHTML = '';
        App.DOMElements.scrumScheduleOutput.innerHTML = '';

        // Load PDF Margins
        const margins = project.pdfMargins || { top: 22, bottom: 20, left: 10, right: 15 };
        if (App.DOMElements.pdfMarginTop) {
            App.DOMElements.pdfMarginTop.value = margins.top;
            document.documentElement.style.setProperty('--pdf-margin-top', margins.top + 'mm');
        }
        if (App.DOMElements.pdfMarginBottom) {
            App.DOMElements.pdfMarginBottom.value = margins.bottom;
            document.documentElement.style.setProperty('--pdf-margin-bottom', margins.bottom + 'mm');
        }
        if (App.DOMElements.pdfMarginLeft) {
            App.DOMElements.pdfMarginLeft.value = margins.left;
            document.documentElement.style.setProperty('--pdf-margin-left', margins.left + 'mm');
        }
        if (App.DOMElements.pdfMarginRight) {
            App.DOMElements.pdfMarginRight.value = margins.right;
            document.documentElement.style.setProperty('--pdf-margin-right', margins.right + 'mm');
        }
        const alignVal = project.pdfTextAlignment || 'justify';
        if (App.DOMElements.pdfTextAlignment) {
            App.DOMElements.pdfTextAlignment.value = alignVal;
        }

        if (App.DOMElements.debugModeCheckbox) {
            App.DOMElements.debugModeCheckbox.checked = App.debugMode;
        }

        // Update Sign & Stamp buttons
        if (App.DOMElements.addSignatureBtn) {
            App.DOMElements.addSignatureBtn.textContent = project.isSigned ? 'Remove Signature' : 'Add Signature';
            App.DOMElements.addSignatureBtn.className = project.isSigned ? 'danger-button' : 'secondary-button';
            App.DOMElements.addSignatureBtn.style.flex = '1';
        }
        if (App.DOMElements.addStampBtn) {
            App.DOMElements.addStampBtn.textContent = project.isStamped ? 'Remove Stamp' : 'Add Stamp';
            App.DOMElements.addStampBtn.className = project.isStamped ? 'danger-button' : 'secondary-button';
            App.DOMElements.addStampBtn.style.flex = '1';
        }

        // Comm Groups
        D.emailGroupsList.innerHTML = '';
        D.waGroupsList.innerHTML = '';
        
        const emailGroups = project.emailGroups || [
            { name: 'Client', to: '', cc: '', bcc: '' },
            { name: 'Consultant', to: '', cc: '', bcc: '' },
            { name: 'Sub Contractor', to: '', cc: '', bcc: '' },
            { name: 'Specialist', to: '', cc: '', bcc: '' },
            { name: 'Project Updates', to: '', cc: '', bcc: '' },
            { name: 'Site Information', to: '', cc: '', bcc: '' },
            { name: 'Stakeholder 1', to: '', cc: '', bcc: '' }
        ];
        const waGroups = project.waGroups || [
            { name: 'Client', to: '' },
            { name: 'Consultant', to: '' },
            { name: 'Sub Contractor', to: '' },
            { name: 'Specialist', to: '' },
            { name: 'Project Updates', to: '' },
            { name: 'Site Information', to: '' },
            { name: 'Stakeholder 1', to: '' }
        ];

        emailGroups.forEach(g => addCommGroupRow('email', g));
        waGroups.forEach(g => addCommGroupRow('wa', g));

        if (D.toolsDesignEmail) D.toolsDesignEmail.value = project.designTeamEmail || 'design-center@urban-axis.com';
        if (D.toolsDesignWaLink) D.toolsDesignWaLink.value = project.designTeamWaLink || '';

        // Load project-specific tab visibility UI state
        // Load project-specific tab visibility UI state
        await loadTabVisibilitySettings(project);

        await calculateLiveApiMetrics(project);
    }

    async function saveProjectCredentials() {
        if (!App.currentProjectJobNo) {
            alert("Please select/save a project first.");
            return;
        }

        // Fetch current project state from DB to avoid overwriting other fields
        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) {
            alert("Error: Project not found in database.");
            return;
        }

        const roles = ['site', 'contractor', 'client', 'pm', 'mep', 'str', 'arch'];
        const newCreds = {};

        roles.forEach(role => {
            const user = document.getElementById(`proj-user-${role}`).value.trim();
            const pass = document.getElementById(`proj-pwd-${role}`).value.trim();
            if (user && pass) {

                newCreds[role] = { user, pass };

            }
        });

        // Update the specific property
        project.accessCredentials = newCreds;

        // await DB.putSetting(newCreds);
        // Save back to PROJECTS store, NOT settings
        await DB.putProject(project);
        alert(`Access credentials for Project ${App.currentProjectJobNo} saved successfully.`);

        alert('user:' + 'saved');
    }

    // --- GLOBAL CREDENTIALS MANAGEMENT ---

    function fillDefaultGlobalCredentials() {
        Object.keys(DEFAULT_CREDENTIALS).forEach(key => {
            const userInput = document.getElementById(`global-user-${key}`);
            const passInput = document.getElementById(`global-pwd-${key}`);
            if (userInput) userInput.value = DEFAULT_CREDENTIALS[key].user;
            if (passInput) passInput.value = DEFAULT_CREDENTIALS[key].pass;
        });
    }

    async function loadGlobalAccessSettings() {
        try {
            const settings = await DB.getSetting('access_control');
            if (settings && settings.credentials) {
                // Load from DB
                Object.keys(DEFAULT_CREDENTIALS).forEach(key => {
                    const saved = settings.credentials[key] || {};
                    const userInput = document.getElementById(`global-user-${key}`);
                    const passInput = document.getElementById(`global-pwd-${key}`);
                    if (userInput) userInput.value = saved.user || '';
                    if (passInput) passInput.value = saved.pass || '';
                });
            } else {
                // If no settings exist in DB, fill with Defaults
                console.log("No saved credentials found. Loading defaults.");
                fillDefaultGlobalCredentials();
            }
        } catch (e) {
            console.warn("Could not load access settings", e);
            fillDefaultGlobalCredentials(); // Fallback
        }
    }
async function populateTabData(project) {
    // Handle null/undefined project
    if (!project) return;
    
    loadDriveSettings();

    // Handle GLOBAL case
    if (project.jobNo === 'GLOBAL') {
        loadGlobalAccessSettings();
        loadNotificationSettings();
        return;
    }

    // Set current project job number if not already set
    if (!App.currentProjectJobNo) App.currentProjectJobNo = project.jobNo;

    // Update Project Actions title
    if (App.DOMElements.driveActiveProjectJobno) {
        App.DOMElements.driveActiveProjectJobno.textContent = project.jobNo;
        App.DOMElements.driveProjectActions.style.display = 'block';
    }

    // Update project-specific access header
    const projSpecificAccessHeader = document.querySelector('#tools-tab .document-category h4');
    if (projSpecificAccessHeader) {
        projSpecificAccessHeader.nextElementSibling.innerHTML = `Set unique login credentials for <strong>this specific project (${project.jobNo})</strong>. These override global defaults.`;
    }

    // Load Docs info
    const masterFiles = await DB.getFiles(App.currentProjectJobNo || project.jobNo, 'master');
    const siteFiles = await DB.getFiles(App.currentProjectJobNo || project.jobNo, 'site');
    const fileCount = masterFiles.length + siteFiles.length;
    if (App.DOMElements.downloadDocCount) {
        App.DOMElements.downloadDocCount.textContent = `(${fileCount} files found)`;
    }
    if (App.DOMElements.downloadAllDocsBtn) {
        App.DOMElements.downloadAllDocsBtn.disabled = fileCount === 0;
    }

    // Fill project credentials
    const roles = ['site', 'contractor', 'client', 'pm', 'mep', 'str', 'arch', 'draftsman', 'hr'];
    roles.forEach(role => {
        const uInput = document.getElementById(`proj-user-${role}`);
        const pInput = document.getElementById(`proj-pwd-${role}`);
        
        // Clear inputs first
        if (uInput) uInput.value = '';
        if (pInput) pInput.value = '';
        
        // Fill if present (check both credentials and accessCredentials structures)
        const creds = project.credentials || project.accessCredentials || {};
        if (creds[role]) {
            if (uInput) uInput.value = creds[role].user || '';
            if (pInput) pInput.value = creds[role].pass || '';
        }
    });

    // Load project-specific SMTP if exists
    if (project.smtp) {
        // ... (rest of SMTP population)
    }

    // Clear output elements
    if (App.DOMElements.resourcePredictionOutput) {
        App.DOMElements.resourcePredictionOutput.innerHTML = '';
    }
    if (App.DOMElements.qrCode) {
        App.DOMElements.qrCode.innerHTML = '';
    }
    if (App.DOMElements.scrumScheduleOutput) {
        App.DOMElements.scrumScheduleOutput.innerHTML = '';
    }

    // Load PDF Margins
    const margins = project.pdfMargins || { top: 22, bottom: 20, left: 10, right: 15 };
    if (App.DOMElements.pdfMarginTop) {
        App.DOMElements.pdfMarginTop.value = margins.top;
        document.documentElement.style.setProperty('--pdf-margin-top', margins.top + 'mm');
    }
    if (App.DOMElements.pdfMarginBottom) {
        App.DOMElements.pdfMarginBottom.value = margins.bottom;
        document.documentElement.style.setProperty('--pdf-margin-bottom', margins.bottom + 'mm');
    }
    if (App.DOMElements.pdfMarginLeft) {
        App.DOMElements.pdfMarginLeft.value = margins.left;
        document.documentElement.style.setProperty('--pdf-margin-left', margins.left + 'mm');
    }
    if (App.DOMElements.pdfMarginRight) {
        App.DOMElements.pdfMarginRight.value = margins.right;
        document.documentElement.style.setProperty('--pdf-margin-right', margins.right + 'mm');
    }
    
    const alignVal = project.pdfTextAlignment || 'justify';
    if (App.DOMElements.pdfTextAlignment) {
        App.DOMElements.pdfTextAlignment.value = alignVal;
    }

    // Debug mode checkbox
    if (App.DOMElements.debugModeCheckbox) {
        App.DOMElements.debugModeCheckbox.checked = App.debugMode;
    }

    // Update Sign & Stamp buttons
    if (App.DOMElements.addSignatureBtn) {
        App.DOMElements.addSignatureBtn.textContent = project.isSigned ? 'Remove Signature' : 'Add Signature';
        App.DOMElements.addSignatureBtn.className = project.isSigned ? 'danger-button' : 'secondary-button';
        App.DOMElements.addSignatureBtn.style.flex = '1';
    }
    if (App.DOMElements.addStampBtn) {
        App.DOMElements.addStampBtn.textContent = project.isStamped ? 'Remove Stamp' : 'Add Stamp';
        App.DOMElements.addStampBtn.className = project.isStamped ? 'danger-button' : 'secondary-button';
        App.DOMElements.addStampBtn.style.flex = '1';
    }

    // ── COMMUNICATION GROUPS ──────────────────────────────────────────────
    // Email groups
    if (D.emailGroupsList) {
        D.emailGroupsList.innerHTML = '';
        const emailGroups = Array.isArray(project.emailGroups) ? project.emailGroups : [
            { name: 'Client', to: '', cc: '', bcc: '' },
            { name: 'Consultant', to: '', cc: '', bcc: '' },
            { name: 'Sub Contractor', to: '', cc: '', bcc: '' },
            { name: 'Specialist', to: '', cc: '', bcc: '' },
            { name: 'Project Updates', to: '', cc: '', bcc: '' },
            { name: 'Site Information', to: '', cc: '', bcc: '' },
            { name: 'Stakeholder 1', to: '', cc: '', bcc: '' }
        ];
        (Array.isArray(emailGroups) ? emailGroups : []).forEach(g => addCommGroupRow('email', g));
    }
    
    // WhatsApp groups
    if (D.waGroupsList) {
        D.waGroupsList.innerHTML = '';
        const waGroups = Array.isArray(project.waGroups) ? project.waGroups : [
            { name: 'Client', to: '' },
            { name: 'Consultant', to: '' },
            { name: 'Sub Contractor', to: '' },
            { name: 'Specialist', to: '' },
            { name: 'Project Updates', to: '' },
            { name: 'Site Information', to: '' },
            { name: 'Stakeholder 1', to: '' }
        ];
        waGroups.forEach(g => addCommGroupRow('wa', g));
    }
    
    // Design Team (new To/CC/BCC/WA)
    const dt = project.designTeam || {};
    const designTo  = document.getElementById('tools-design-email');
    const designCc  = document.getElementById('tools-design-cc');
    const designBcc = document.getElementById('tools-design-bcc');
    const designWa  = document.getElementById('tools-design-wa-link');
    if (designTo)  designTo.value  = dt.to  || project.designTeamEmail  || 'design-center@urban-axis.com';
    if (designCc)  designCc.value  = dt.cc  || '';
    if (designBcc) designBcc.value = dt.bcc || '';
    if (designWa)  designWa.value  = dt.wa  || project.designTeamWaLink || '';
    
    // Project Updates group
    const pu = project.projectUpdatesGroup || {};
    const updTo  = document.getElementById('tools-updates-to');
    const updCc  = document.getElementById('tools-updates-cc');
    const updBcc = document.getElementById('tools-updates-bcc');
    const updWa  = document.getElementById('tools-updates-wa');
    if (updTo)  updTo.value  = pu.to  || '';
    if (updCc)  updCc.value  = pu.cc  || '';
    if (updBcc) updBcc.value = pu.bcc || '';
    if (updWa)  updWa.value  = pu.wa  || '';
    
    // Stakeholder groups (localStorage, pre-cleared so next click to tab re-renders)
    const sgList = document.getElementById('stakeholder-groups-list');
    if (sgList) sgList.innerHTML = '';

    // Load project-specific tab visibility UI state
    await loadTabVisibilitySettings(project);

    // Calculate live API metrics
    await calculateLiveApiMetrics(project);
}
    async function populateTabData2(data) {
        if (!data) return;
        
        loadDriveSettings();

        if (data.jobNo === 'GLOBAL') {
            loadGlobalAccessSettings();
            loadNotificationSettings();
            return;
        }

        // Update Project Actions title
        if (App.DOMElements.driveActiveProjectJobno) {
            App.DOMElements.driveActiveProjectJobno.textContent = data.jobNo;
            App.DOMElements.driveProjectActions.style.display = 'block';
        }

        // Fill project credentials
        const roles = ['site', 'contractor', 'client', 'pm', 'mep', 'str', 'arch'];
        roles.forEach(role => {
            const uInput = document.getElementById(`proj-user-${role}`);
            const pInput = document.getElementById(`proj-pwd-${role}`);
            if (uInput) uInput.value = (data.credentials && data.credentials[role]) ? data.credentials[role].user : '';
            if (pInput) pInput.value = (data.credentials && data.credentials[role]) ? data.credentials[role].pass : '';
        });

        // Load project-specific SMTP if exists
        if (data.smtp) {
            // ... (rest of SMTP population)
        }

        // ── COMMUNICATION GROUPS ──────────────────────────────────────────────
        // Email groups
        if (D.emailGroupsList && data.emailGroups) {
            D.emailGroupsList.innerHTML = '';
            data.emailGroups.forEach(g => addCommGroupRow('email', g));
        }
        // WhatsApp groups
        if (D.waGroupsList && data.waGroups) {
            D.waGroupsList.innerHTML = '';
            data.waGroups.forEach(g => addCommGroupRow('wa', g));
        }
        // Design Team (new To/CC/BCC/WA)
        const dt = data.designTeam || {};
        const designTo  = document.getElementById('tools-design-email');
        const designCc  = document.getElementById('tools-design-cc');
        const designBcc = document.getElementById('tools-design-bcc');
        const designWa  = document.getElementById('tools-design-wa-link');
        if (designTo)  designTo.value  = dt.to  || data.designTeamEmail  || '';
        if (designCc)  designCc.value  = dt.cc  || '';
        if (designBcc) designBcc.value = dt.bcc || '';
        if (designWa)  designWa.value  = dt.wa  || data.designTeamWaLink || '';
        // Project Updates group
        const pu = data.projectUpdatesGroup || {};
        const updTo  = document.getElementById('tools-updates-to');
        const updCc  = document.getElementById('tools-updates-cc');
        const updBcc = document.getElementById('tools-updates-bcc');
        const updWa  = document.getElementById('tools-updates-wa');
        if (updTo)  updTo.value  = pu.to  || '';
        if (updCc)  updCc.value  = pu.cc  || '';
        if (updBcc) updBcc.value = pu.bcc || '';
        if (updWa)  updWa.value  = pu.wa  || '';
        // Stakeholder groups (localStorage, pre-cleared so next click to tab re-renders)
        const sgList = document.getElementById('stakeholder-groups-list');
        if (sgList) sgList.innerHTML = '';
    }

    async function saveGlobalAccessSettings() {
        const credentials = {};

        Object.keys(DEFAULT_CREDENTIALS).forEach(key => {
            credentials[key] = {
                user: document.getElementById(`global-user-${key}`).value,
                pass: document.getElementById(`global-pwd-${key}`).value
            };
        });

        // Flatten passwords for backward compatibility with simple verifyPassword helper if needed
        const passwords = {};
        Object.keys(credentials).forEach(key => passwords[key] = credentials[key].pass);

        try {
            // Save both the full credentials object (for logins) and the password map (for approvals)
            await DB.putSetting({ id: 'access_control', credentials, passwords });
            alert("Global system credentials saved successfully.");
        } catch (e) {
            console.error("Error saving settings", e);
            alert("Failed to save settings.");
        }
    }

    // --- Existing Tab Logic (Scrum, Resources, Reports, etc.) ---
    // MODIFICATION START: New functions for Copy/Delete actions
    // MODIFICATION START: Fortified verifyActionPassword function
    async function verifyActionPassword() {
        const password = prompt("Please enter the Admin or Project Manager password to proceed:");
        //alert(password);
        if (!password) return false;

        // --- MASTER PASSWORD ---
        // This is a hardcoded fallback password. 
        // It's useful for recovery if database settings are lost or forgotten.
        // Change this value to something secure and memorable for your organization.
        const MASTER_PASSWORD = 'master_override@2024';

        if (password === MASTER_PASSWORD) {
            console.warn("Master password used for verification.");
            return true;
        }

        try {
            const settings = await DB.getSetting('access_control');
            const adminPass = settings?.credentials?.admin?.pass;
            const pmPass = settings?.credentials?.pm?.pass;

            if (password === adminPass || password === pmPass) {
                return true;
            } else {
                alert("Incorrect password.");
                return false;
            }
        } catch (e) {
            console.error("Database error during password verification:", e);
            // The catch block now primarily informs the user of a system issue,
            // as the master password check already happened.
            alert("Could not verify password due to a system error. Please check the console. The master password can still be used.");
            return false;
        }
    }
    // deleteProject and Manage Invoices Logic
    async function handleDeleteProject() {
        if (!App.currentProjectJobNo) return;

        const isVerified = await verifyActionPassword();
        if (!isVerified) return;

        if (confirm(`ARE YOU ABSOLUTELY SURE?\n\nThis will permanently delete project ${App.currentProjectJobNo} and all its associated data.\n\nThis action cannot be undone.`)) {
            try {
                await DB.deleteProject(App.currentProjectJobNo);
                alert(`Project ${App.currentProjectJobNo} has been deleted successfully.`);
                App.Bulletin.log('Project Deleted', `Project <strong>${App.currentProjectJobNo}</strong> was permanently deleted.`);
                App.showDashboard();
            } catch (error) {
                console.error("Error deleting project:", error);
                alert("An error occurred while deleting the project.");
            }
        }
    }

    async function handlePurgeDatabase() {
        const isVerified = await verifyActionPassword();
        if (!isVerified) return;

        try {
            const orphans = await DB.findOrphanedEntities();
            if (orphans.length === 0) {
                alert("No orphaned entities found. Database is clean!");
                return;
            }

            const body = App.DOMElements.purgeListBody;
            body.innerHTML = orphans.map((orphan, index) => `
                <tr>
                    <td><input type="checkbox" class="purge-select-cb" data-index="${index}"></td>
                    <td>${orphan.store}</td>
                    <td>${orphan.display}</td>
                </tr>
            `).join('');

            // Store orphans for execution
            App.DOMElements.purgeModal.dataset.orphans = JSON.stringify(orphans);
            App.DOMElements.purgeSelectAll.checked = false;
            App.DOMElements.purgeModal.style.display = 'flex';
        } catch (error) {
            console.error("Error finding orphans:", error);
            alert("An error occurred while scanning for orphaned data.");
        }
    }

    async function executePurge() {
        const modal = App.DOMElements.purgeModal;
        const orphans = JSON.parse(modal.dataset.orphans || '[]');
        const selectedCbs = Array.from(App.DOMElements.purgeListBody.querySelectorAll('.purge-select-cb:checked'));
        
        if (selectedCbs.length === 0) {
            alert("Please select at least one item to purge.");
            return;
        }

        const selectedOrphans = selectedCbs.map(cb => orphans[parseInt(cb.dataset.index, 10)]);

        if (confirm(`Are you sure you want to purge ${selectedOrphans.length} items? This action cannot be undone.`)) {
            try {
                await DB.purgeEntities(selectedOrphans);
                alert("Selected orphaned data purged successfully.");
                App.Bulletin.log('Database Purged', `${selectedOrphans.length} orphaned records were cleaned up.`);
                modal.style.display = 'none';
            } catch (error) {
                console.error("Error purging data:", error);
                alert("An error occurred during the purge process.");
            }
        }
    }

    async function handleManageInvoices() {
        if (!App.currentProjectJobNo) return;

        const isVerified = await verifyActionPassword();
        if (!isVerified) return;

        await renderManageInvoices();
        App.DOMElements.manageInvoicesModal.style.display = 'flex';
    }

    async function renderManageInvoices() {
        const project = await DB.getProject(App.currentProjectJobNo);
        const invoices = project.invoices || [];
        const body = App.DOMElements.manageInvoicesListBody;
        
        if (invoices.length === 0) {
            body.innerHTML = '<tr><td colspan="5" style="text-align:center;">No invoices found for this project.</td></tr>';
            return;
        }

        body.innerHTML = invoices.map((inv, index) => `
            <tr>
                <td><input type="checkbox" class="invoice-select-cb" data-index="${index}"></td>
                <td>${inv.no}</td>
                <td>${App.formatDate(inv.date)}</td>
                <td style="text-align:right;">${App.formatCurrency(inv.total)}</td>
                <td><span class="status-${(inv.status || '').toLowerCase()}">${inv.status}</span></td>
            </tr>
        `).join('');
        
        App.DOMElements.manageInvSelectAll.checked = false;
    }

    async function handleDeleteSelectedInvoices() {
        const selectedCbs = Array.from(App.DOMElements.manageInvoicesListBody.querySelectorAll('.invoice-select-cb:checked'));
        if (selectedCbs.length === 0) {
            alert("Please select at least one invoice to delete.");
            return;
        }

        const indices = selectedCbs.map(cb => parseInt(cb.dataset.index, 10));
        
        if (confirm(`Are you sure you want to delete ${indices.length} selected invoice(s)? This action cannot be undone.`)) {
            try {
                await DB.deleteInvoices(App.currentProjectJobNo, indices);
                alert("Selected invoices deleted successfully.");
                App.Bulletin.log('Invoices Deleted', `${indices.length} invoices were deleted from project <strong>${App.currentProjectJobNo}</strong>.`);
                
                // Refresh both the management modal and the invoicing tab
                await renderManageInvoices();
                if (App.ProjectTabs.Invoicing && typeof App.ProjectTabs.Invoicing.renderInvoicingTab === 'function') {
                    await App.ProjectTabs.Invoicing.renderInvoicingTab();
                }
                
                // If the modal is now empty, maybe close it or just keep it showing the "No invoices" message
            } catch (error) {
                console.error("Error deleting invoices:", error);
                alert("An error occurred while deleting invoices.");
            }
        }
    }
    async function handleCopyProject() {
        if (!App.currentProjectJobNo) return;

        const isVerified = await verifyActionPassword();
        if (!isVerified) return;

        try {
            const originalJobNo = App.currentProjectJobNo;

            const allProjects = await DB.getAllProjects();
            const nextId = allProjects.length > 0 ? Math.max(...(allProjects.map(p => parseInt(p.jobNo.split('/').pop(), 10) || 0))) + 1 : 1;
            const newJobNo = `RRC/${new Date().getFullYear()}/${String(nextId).padStart(3, '0')}`;

            const originalProject = await DB.getProject(originalJobNo);
            const originalFiles = await DB.getFiles(originalJobNo);
            const originalScrum = await DB.getScrumData(originalJobNo);

            const newProject = JSON.parse(JSON.stringify(originalProject));
            newProject.jobNo = newJobNo;
            newProject.isSigned = false; // Reset sign/stamp on copy
            newProject.isStamped = false;
            newProject.jobNo = newJobNo;
            newProject.agreementDate = new Date().toISOString().split('T')[0];
            newProject.clientName = `[COPY] ${originalProject.clientName}`;
            newProject.projectStatus = 'Pending';
            newProject.invoices = []; // Do not copy invoices

            await DB.putProject(newProject);

            if (originalScrum && originalScrum.tasks) {
                const newScrum = JSON.parse(JSON.stringify(originalScrum));
                newScrum.jobNo = newJobNo;
                await DB.putScrumData(newScrum);
            }

            for (const file of originalFiles) {
                const newFile = { ...file };
                delete newFile.id;
                newFile.jobNo = newJobNo;
                await DB.putFile(newFile);
            }

            alert(`Project copied successfully. New Job No: ${newJobNo}`);
            App.Bulletin.log('Project Copied', `Project <strong>${originalJobNo}</strong> was copied to <strong>${newJobNo}</strong>.`);

            App.handleEditProject(newJobNo);

        } catch (error) {
            console.error("Error copying project:", error);
            alert("An error occurred while copying the project. Check console for details.");
        }
    }
    async function scheduleScrumTasks() {
        if (!App.currentProjectJobNo) {
            alert("Please save the project first.");
            return;
        }

        const project = await DB.getProject(App.currentProjectJobNo);
        const designMonths = project.designDuration;
        const startDate = new Date(project.agreementDate + 'T00:00:00');

        if (!designMonths || designMonths <= 0 || isNaN(startDate.getTime())) {
            alert("Please set a valid Agreement Date (in Main tab) and Design Duration (in Fees tab) greater than 0.");
            return;
        }

        if (!confirm(`This will add any missing default tasks and overwrite existing due dates for all default scrum tasks for project ${App.currentProjectJobNo}. Custom tasks will not be affected. Do you want to continue?`)) {
            return;
        }

        const outputDiv = App.DOMElements.scrumScheduleOutput;
        outputDiv.innerHTML = "Processing and scheduling tasks...";

        try {
            let scrumData = await DB.getScrumData(App.currentProjectJobNo);
            if (!scrumData) {
                scrumData = { jobNo: App.currentProjectJobNo, tasks: [] };
            }

            const totalWorkDays = designMonths * 22; // Approximate work days in a month (excluding weekends)
            const defaultTasksTemplate = DESIGN_SCRUM_TEMPLATE || [];
            const totalDurationUnits = defaultTasksTemplate.reduce((sum, task) => sum + task.duration, 0);

            if (totalDurationUnits === 0) {
                outputDiv.innerHTML = "<p style='color:red;'>Error: No task durations defined in the template.</p>";
                return;
            }

            let currentDayOffset = 0;
            let scheduledCount = 0;
            let addedCount = 0;

            defaultTasksTemplate.forEach(templateTask => {
                const taskWorkDays = (templateTask.duration / totalDurationUnits) * totalWorkDays;
                currentDayOffset += taskWorkDays;

                let dueDate = new Date(startDate);
                let addedDays = 0;
                while (addedDays < Math.round(currentDayOffset)) {
                    dueDate.setDate(dueDate.getDate() + 1);
                    if (dueDate.getDay() !== 6 && dueDate.getDay() !== 0) {
                        addedDays++;
                    }
                }
                const calculatedDueDate = dueDate.toISOString().split('T')[0];

                let existingTask = scrumData.tasks.find(t => t.id === templateTask.id);

                if (existingTask) {
                    existingTask.dueDate = calculatedDueDate;
                    // Also update the planned duration in case template changed
                    existingTask.plannedDuration = templateTask.duration;
                } else {
                    const newTask = {
                        ...templateTask,
                        status: 'Up Next',
                        assigneeId: null,
                        dueDate: calculatedDueDate,
                        startDate: null,
                        completedDate: null,
                        plannedDuration: templateTask.duration,
                        dateAdded: new Date().toISOString().split('T')[0]
                    };
                    scrumData.tasks.push(newTask);
                    addedCount++;
                }
                scheduledCount++;
            });

            await DB.putScrumData(scrumData);

            outputDiv.innerHTML = `<p style='color:green;'>Successfully scheduled ${scheduledCount} default tasks. Added ${addedCount} new tasks. All tasks are scheduled over ${designMonths} months.</p>`;
            App.Bulletin.log('Scrum Tasks Scheduled', `Default design tasks for project <strong>${App.currentProjectJobNo}</strong> have been scheduled.`);

            // Notification Engine Hook
            if (window.NotificationEngine) {
                // To avoid spamming, maybe just notify once that project tasks are scheduled, 
                // OR notify the "New" tasks. User requested "when creating new scrum task".
                // Since this is a batch, let's notify the batch start.
                await window.NotificationEngine._sendNotification({
                    subject: `New Project Tasks Scheduled: ${App.currentProjectJobNo}`,
                    body: `A standard set of ${scheduledCount} tasks has been scheduled for project ${App.currentProjectJobNo} (${project.projectDescription}).\nPlease check the Design Center for assignments.`,
                    recipientType: 'DESIGN_TEAM',
                    project: project
                });
            }

            if (typeof App.refreshDesignStudioSelector === 'function') {
                await App.refreshDesignStudioSelector();
            }

        } catch (error) {
            console.error("Error scheduling scrum tasks:", error);
            outputDiv.innerHTML = "<p style='color:red;'>An error occurred during scheduling. Check the console.</p>";
        }
    }

    async function predictResources() {
        const outputDiv = App.DOMElements.resourcePredictionOutput;
        outputDiv.innerHTML = 'Calculating...';

        const project = await DB.getProject(App.currentProjectJobNo);
        const scrumData = await DB.getScrumData(App.currentProjectJobNo);
        const allStaff = await DB.getAllHRData();

        if (!project || !scrumData || !scrumData.tasks || scrumData.tasks.length === 0) {
            outputDiv.innerHTML = 'No scrum tasks found for this project. Please add tasks first.';
            return;
        }

        // 1. Calculate Project Overhead Cost based on actual task timeline
        const taskDates = scrumData.tasks.map(t => new Date(t.dueDate)).filter(d => !isNaN(d.getTime()));
        if (taskDates.length === 0) {
            outputDiv.innerHTML = 'Cannot calculate cost. No tasks have due dates set.';
            return;
        }
        const minDate = new Date(Math.min.apply(null, taskDates));
        const maxDate = new Date(Math.max.apply(null, taskDates));

        // Calculate total months spanned by the tasks, rounding up
        const totalDaysSpanned = (maxDate - minDate) / (1000 * 60 * 60 * 24);
        const projectDurationMonths = Math.max(1, Math.ceil(totalDaysSpanned / 30));

        const totalYearlyExpense = (typeof YEARLY_FIXED_EXPENSES !== 'undefined') ? YEARLY_FIXED_EXPENSES.reduce((sum, item) => sum + item.amount, 0) : 0;
        const totalMonthlyExpense = (typeof MONTHLY_OFFICE_EXPENSES !== 'undefined') ? MONTHLY_OFFICE_EXPENSES.reduce((sum, item) => sum + item.amount, 0) : 0;
        const monthlyOverhead = (totalYearlyExpense / 12) + totalMonthlyExpense;
        const projectOverheadCost = monthlyOverhead * projectDurationMonths;


        // 2. Calculate Direct Labor costs and man-days per department
        const staffSalaryMap = new Map(allStaff.map(s => [s.id, s.grossSalary]));
        const directCostsByDept = {};
        let totalDirectLaborCost = 0;
        let totalDays = 0;

        for (const task of scrumData.tasks) {
            const department = task.department || 'Default';
            const duration = task.plannedDuration || 1;

            let salary = 0;
            if (task.assigneeId && staffSalaryMap.has(task.assigneeId)) {
                salary = staffSalaryMap.get(task.assigneeId);
            } else {
                salary = DEFAULT_DEPARTMENT_SALARIES[department] || DEFAULT_DEPARTMENT_SALARIES['Default'];
            }

            const dailyRate = salary / 22; // Assuming 22 working days per month
            const taskCost = dailyRate * duration;

            if (!directCostsByDept[department]) {
                directCostsByDept[department] = { totalCost: 0, totalDays: 0 };
            }
            directCostsByDept[department].totalCost += taskCost;
            directCostsByDept[department].totalDays += duration;

            totalDirectLaborCost += taskCost;
            totalDays += duration;
        }

        // 3. Allocate overhead and build the results table
        let tableHtml = `<table class="output-table"><tr><th>Department</th><th>Est. Man-Days</th><th>Est. Total Cost (AED)</th></tr>`;
        for (const dept in directCostsByDept) {
            const directCost = directCostsByDept[dept].totalCost;
            const days = directCostsByDept[dept].totalDays;

            const workShare = totalDays > 0 ? (days / totalDays) : 0;
            const overheadShare = projectOverheadCost * workShare;
            const totalDeptCost = directCost + overheadShare;

            tableHtml += `<tr>
                <td>${dept}</td>
                <td>${days.toFixed(1)}</td>
                <td title="Direct Labor: ${App.formatCurrency(directCost)} | Allocated Overhead: ${App.formatCurrency(overheadShare)}">${App.formatCurrency(totalDeptCost)}</td>
            </tr>`;
        }

        const grandTotalCost = totalDirectLaborCost + projectOverheadCost;
        tableHtml += `<tfoot><tr><td><b>Total</b></td><td><b>${totalDays.toFixed(1)}</b></td><td><b>${App.formatCurrency(grandTotalCost)}</b></td></tr></tfoot></table>`;

        // 4. Build the final summary HTML
        const totalFee = App.ProjectTabs.Fees.getFeeDistribution(project).totalConsultancyFee;
        const profit = totalFee - grandTotalCost;
        const profitPercentage = totalFee > 0 ? ((profit / totalFee) * 100).toFixed(1) : 0;

        outputDiv.innerHTML = `
            <div class="financial-summary"><h4>Cost vs. Fee Summary (Estimated over ${projectDurationMonths} months)</h4>
                <div class="summary-line"><span>Total Consultancy Fee (A)</span><span>${App.formatCurrency(totalFee)}</span></div>
                <div class="summary-line"><span>Total Estimated Project Cost (B)</span><span>${App.formatCurrency(grandTotalCost)}</span></div>
                <div style="padding-left: 15px; font-size: 0.9em; color: #555;">
                    <div class="summary-line"><span>- Direct Labor Cost</span><span>${App.formatCurrency(totalDirectLaborCost)}</span></div>
                    <div class="summary-line"><span>- Project Overhead Cost</span><span>${App.formatCurrency(projectOverheadCost)}</span></div>
                </div>
                <div class="summary-line" style="border-top: 1px solid #ccc; margin-top: 4px; padding-top: 4px;">
                    <span><strong>Estimated Margin (A-B)</strong></span>
                    <span><strong style="color: ${profit < 0 ? '#dc3545' : 'green'};">${App.formatCurrency(profit)} (${profitPercentage}%)</strong></span>
                </div>
            </div>${tableHtml}`;
    }

    async function generateQRCode() {
        const project = await DB.getProject(App.currentProjectJobNo);
        if (!project) {
            alert("Please save the project first.");
            return;
        }
        const feeData = App.ProjectTabs.Fees.getFeeDistribution(project).totalConsultancyFee;
        const qrData = `Client:${project.clientName},Plot:${project.plotNo},Fee:${Math.round(feeData)}`;

        const qrContainer = App.DOMElements.qrCode;
        qrContainer.innerHTML = "";
        try {
            new QRCode(qrContainer, { text: qrData, width: 128, height: 128 });
        } catch (error) {
            console.error("QR Code generation failed:", error);
            qrContainer.innerHTML = "Data too long for QR Code.";
        }
    }

    async function handleDownloadAllDocs() {
        if (!App.currentProjectJobNo) return;

        const btn = App.DOMElements.downloadAllDocsBtn;
        btn.disabled = true;
        btn.textContent = 'Preparing ZIP...';

        try {
            const masterFiles = await DB.getFiles(App.currentProjectJobNo, 'master');
            const siteFiles = await DB.getFiles(App.currentProjectJobNo, 'site');
            const allFiles = [...masterFiles, ...siteFiles];

            if (allFiles.length === 0) {
                alert('No documents have been uploaded for this project.');
                return;
            }

            const zip = new JSZip();

            for (const file of allFiles) {
                const base64Data = file.dataUrl.substring(file.dataUrl.indexOf(',') + 1);
                zip.file(file.name, base64Data, { base64: true });
            }

            const content = await zip.generateAsync({ type: "blob" });

            const link = document.createElement("a");
            link.href = URL.createObjectURL(content);
            link.download = `Project_${App.currentProjectJobNo.replace(/\//g, '-')}_Documents.zip`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(link.href);

        } catch (error) {
            console.error("Error generating ZIP file:", error);
            alert("An error occurred while creating the ZIP file. Please check the console for details.");
        } finally {
            btn.disabled = false;
            btn.textContent = 'Download All as ZIP';
            populateTabData(); // Refresh file count
        }
    }

    async function renderPreview() {
        const container = App.DOMElements['project-report-preview'];
        container.innerHTML = '<h3>Generating Report... Please Wait</h3>';

        if (!App.currentProjectJobNo) {
            container.innerHTML = '<p>Please save the project first.</p>';
            return;
        }

        const selectedSections = Array.from(document.querySelectorAll('input[name="reportSection"]:checked')).map(cb => cb.value);

        // Gather all data
        const project = await DB.getProject(App.currentProjectJobNo);
        const siteData = await DB.getSiteData(App.currentProjectJobNo);
        const scrumData = await DB.getScrumData(App.currentProjectJobNo);
        const allStaff = await DB.getAllHRData();

        // Combine DB data with current UI data for accuracy
        const fullProjectData = {
            ...project,
            ...App.ProjectTabs.Main.getTabData(),
            ...App.ProjectTabs.Fees.getTabData()
        };
        const feeDistribution = App.ProjectTabs.Fees.getFeeDistribution(fullProjectData);

        // Pass all collected data to the template generator
        const reportHtml = window.PROJECT_DOCUMENT_TEMPLATES.projectReport({
            project: fullProjectData,
            siteData,
            scrumData,
            allStaff,
            feeDistribution,
            selectedSections
        });

        container.innerHTML = reportHtml;
    }

    async function handleToggleSignature() {
        if (!App.currentProjectJobNo) return;
        const isVerified = await verifyActionPassword();
        if (!isVerified) return;

        const project = await DB.getProject(App.currentProjectJobNo);
        if (project) {
            project.isSigned = !project.isSigned;
            await DB.putProject(project);
            populateTabData(project);
            if (App.refreshCurrentPreview) App.refreshCurrentPreview();
            App.Bulletin.log(project.isSigned ? 'Signature Added' : 'Signature Removed', `Project <strong>${App.currentProjectJobNo}</strong> signature status updated.`);
        }
    }

    async function handleToggleStamp() {
        if (!App.currentProjectJobNo) return;
        const isVerified = await verifyActionPassword();
        if (!isVerified) return;

        const project = await DB.getProject(App.currentProjectJobNo);
        if (project) {
            project.isStamped = !project.isStamped;
            await DB.putProject(project);
            populateTabData(project);
            if (App.refreshCurrentPreview) App.refreshCurrentPreview();
            App.Bulletin.log(project.isStamped ? 'Stamp Added' : 'Stamp Removed', `Project <strong>${App.currentProjectJobNo}</strong> stamp status updated.`);
        }
    }

    async function applyProjectCredsToAll() {
        if (!confirm("Are you sure you want to apply these credentials to ALL existing projects? This will overwrite existing project-specific credentials!")) return;
        const roles = ['site', 'contractor', 'client', 'pm', 'mep', 'str', 'arch'];
        const newCreds = {};
        roles.forEach(role => {
            const user = document.getElementById(`proj-user-${role}`).value.trim();
            const pass = document.getElementById(`proj-pwd-${role}`).value.trim();
            if (user && pass) { newCreds[role] = { user, pass }; }
        });
        try {
            const projects = await DB.getAllProjects();
            for (const p of projects) {
                p.accessCredentials = newCreds;
                await DB.putProject(p);
            }
            alert(`Access credentials applied to ${projects.length} projects successfully.`);
            App.Bulletin.log('Master Settings Applied', 'Project credentials were globally applied.');
        } catch (e) {
            console.error(e);
            alert("Error applying to all projects.");
        }
    }

    async function applyTabVisibilityToAll() {
        if (!confirm("Are you sure you want to apply these tab visibility settings to ALL existing projects?")) return;
        try {
            const newRoleTabsConfig = {};
            SITE_ROLES.forEach(role => { newRoleTabsConfig[role] = []; });
            const checkboxes = App.DOMElements.siteTabVisibilityGrid.querySelectorAll('input.vis-check');
            checkboxes.forEach(cb => {
                if (cb.checked) { newRoleTabsConfig[cb.dataset.role].push(cb.dataset.tab); }
            });
            const projects = await DB.getAllProjects();
            for (const p of projects) {
                p.siteTabVisibility = newRoleTabsConfig;
                await DB.putProject(p);
            }
            if (window.App) App.DEFAULT_SITE_ROLE_TABS = newRoleTabsConfig;
            await DB.putSetting({ id: 'site_tab_visibility', config: newRoleTabsConfig });
            
            alert(`Tab visibility settings applied to ${projects.length} projects successfully.`);
            App.Bulletin.log('Master Settings Applied', 'Site tab visibility was globally applied.');
        } catch (e) {
            console.error(e);
            alert("Error applying to all projects.");
        }
    }

    async function applyCommGroupsToAll() {
        if (!confirm("Are you sure you want to apply these communication groups to ALL existing projects?")) return;
        try {
            const emailGroups = [];
            D.emailGroupsList.querySelectorAll('.comm-group-row').forEach(row => {
                emailGroups.push({
                    name: row.querySelector('.comm-group-name')?.value || '',
                    to:   row.querySelector('.comm-group-to')?.value || '',
                    cc:   row.querySelector('.comm-group-cc')?.value || '',
                    bcc:  row.querySelector('.comm-group-bcc')?.value || ''
                });
            });
            const waGroups = [];
            D.waGroupsList.querySelectorAll('.comm-group-row').forEach(row => {
                waGroups.push({
                    name: row.querySelector('.comm-group-name')?.value || '',
                    to:   row.querySelector('.comm-group-wa')?.value || ''
                });
            });
            const designTeam = {
                to:     document.getElementById('tools-design-email')?.value || '',
                cc:     document.getElementById('tools-design-cc')?.value || '',
                bcc:    document.getElementById('tools-design-bcc')?.value || '',
                wa:     document.getElementById('tools-design-wa-link')?.value || ''
            };
            const projectUpdates = {
                to:   document.getElementById('tools-updates-to')?.value || '',
                cc:   document.getElementById('tools-updates-cc')?.value || '',
                bcc:  document.getElementById('tools-updates-bcc')?.value || '',
                wa:   document.getElementById('tools-updates-wa')?.value || ''
            };
            const projects = await DB.getAllProjects();
            for (const p of projects) {
                p.emailGroups = emailGroups;
                p.waGroups = waGroups;
                p.designTeam = designTeam;
                p.designTeamEmail = designTeam.to;
                p.designTeamWaLink = designTeam.wa;
                p.projectUpdatesGroup = projectUpdates;
                await DB.putProject(p);
            }
            alert(`Communication groups applied to ${projects.length} projects successfully.`);
            App.Bulletin.log('Master Settings Applied', 'Communication groups were globally applied.');
        } catch (e) {
            console.error(e);
            alert("Error applying to all projects.");
        }
    }

    async function handleExportProjectBackup() {
        const jobNo = App.currentProjectJobNo;
        if (!jobNo) {
            alert('Please select a project first.');
            return;
        }
        try {
            App.DOMElements.backupRestoreStatus.textContent = "Exporting data...";
            const project = await DB.getProject(jobNo);
            const siteData = DB.getSiteData ? await DB.getSiteData(jobNo) : null;
            const scrumData = DB.getScrumData ? await DB.getScrumData(jobNo) : null;

            const exportedState = { project, siteData, scrumData };
            const jsonString = JSON.stringify(exportedState, null, 2);
            const blob = new Blob([jsonString], {type: "application/json"});
            const url = URL.createObjectURL(blob);

            const a = document.createElement('a');
            a.href = url;
            a.download = `URBAN_AXIS_BACKUP_${jobNo}_${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            App.DOMElements.backupRestoreStatus.textContent = "Backup exported successfully.";
            setTimeout(() => { if(App.DOMElements.backupRestoreStatus) App.DOMElements.backupRestoreStatus.textContent = ""; }, 5000);
        } catch (err) {
            console.error('Backup Export Failed:', err);
            App.DOMElements.backupRestoreStatus.textContent = "Error exporting backup.";
            alert('Failed to export project: ' + err.message);
        }
    }

    function handleImportProjectBackup(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                App.DOMElements.backupRestoreStatus.textContent = "RESTORING... DO NOT CLOSE!";
                const data = JSON.parse(event.target.result);
                
                if (!data.project || !data.project.jobNo) {
                    throw new Error("Invalid Backup File structure. Missing primary project wrapper.");
                }
                const confirmRestore = confirm(`You are about to irreversibly OVERWRITE the state of ${data.project.jobNo} with this backup. Do you want to proceed?`);
                if (!confirmRestore) {
                    App.DOMElements.backupRestoreStatus.textContent = "Restore cancelled.";
                    e.target.value = ''; // Reset input
                    return;
                }

                await DB.putProject(data.project);
                if (data.siteData && DB.putSiteData) await DB.putSiteData(data.siteData);
                if (data.scrumData && DB.putScrumData) await DB.putScrumData(data.scrumData);

                App.DOMElements.backupRestoreStatus.textContent = "RESTORED SUCCESSFULLY!";
                alert(`Project ${data.project.jobNo} has been restored successfully! Please refresh the page to apply changes.`);
                setTimeout(() => location.reload(), 2000);
            } catch (err) {
                console.error("Backup Restore Failed:", err);
                alert("Failed to parse or restore backup: " + err.message);
                App.DOMElements.backupRestoreStatus.textContent = "Restore failed.";
                e.target.value = '';
            }
        };
        reader.readAsText(file);
    }

    async function loadWaApiSettings() {
        try {
            const data = await DB.getSetting('whatsapp_api_config');
            if (data && data.config) {
                if (App.DOMElements.waApiToken) App.DOMElements.waApiToken.value = data.config.token || '';
                if (App.DOMElements.waPhoneId) App.DOMElements.waPhoneId.value = data.config.phoneId || '';
                if (App.DOMElements.waBusinessId) App.DOMElements.waBusinessId.value = data.config.businessId || '';
            }
        } catch(e) { console.error('Failed to load WA API Settings'); }
    }

    async function saveWaApiSettings() {
        try {
            const config = {
                token: App.DOMElements.waApiToken.value.trim(),
                phoneId: App.DOMElements.waPhoneId.value.trim(),
                businessId: App.DOMElements.waBusinessId.value.trim()
            };
            await DB.putSetting({ id: 'whatsapp_api_config', config });
            App.Bulletin.log('WhatsApp Meta Settings', 'Credentials updated securely.');
            alert('WhatsApp Settings saved correctly!');
        } catch(e) { console.error(e); alert('Error saving settings.'); }
    }

    async function testWaApiSettings() {
        const token = App.DOMElements.waApiToken.value.trim();
        const phoneId = App.DOMElements.waPhoneId.value.trim();
        if (!token || !phoneId) {
            alert("Please provide the Token and Phone ID to test.");
            return;
        }

        const btn = App.DOMElements.waApiTestBtn;
        btn.textContent = "Testing...";
        btn.disabled = true;

        try {
            const res = await fetch(`https://graph.facebook.com/v19.0/${phoneId}?fields=name_or_luid`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (res.ok && !data.error) {
                alert(`Connection Successful! Verified Phone ID.`);
            } else {
                alert(`Connection Failed: ${data.error ? data.error.message : 'Invalid Credentials'}`);
            }
        } catch (e) {
            alert(`Network Error: Ensure your browser is not blocking the request. ${e.message}`);
        } finally {
            btn.textContent = "Test Connection";
            btn.disabled = false;
        }
    }

    return { init, populateTabData, getTabData, renderPreview, removeCronTask };
})();
