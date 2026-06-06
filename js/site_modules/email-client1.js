// Email Client JavaScript with SMTP Support
// Refactored for robust backend detection and CORS handling

class EmailClient {
    constructor() {
        this.attachments = [];
        this.testAttachments = [];
        this.outgoingQueue = JSON.parse(localStorage.getItem('outgoingQueue') || '[]');
        this.backendUrl = '';
        this.isBackendConnected = false;
        
        this.initializeEventListeners();
        this.loadSavedConfig();
        this.detectBackend();
        
        // Progress UI references
        this.progressContainer = document.getElementById('email-progress-container');
        this.progressBar = document.getElementById('email-progress-bar');
        this.progressCount = document.getElementById('email-progress-count');
        this.progressStatus = document.getElementById('email-progress-status');

        this.autoPingInterval = null;
        this.isAutoPinging = false;
        this.pingCount = 0;

        setTimeout(() => this.renderQueue(), 500); // Initial render
    }

    async detectBackend() {
        const savedUrl = localStorage.getItem('emailBackendUrl');
        if (savedUrl) {
            try {
                // Changed /api/ping to /api/health to match backend
                const res = await fetch(`${savedUrl}/api/health`);
                if (res.ok) {
                    this.backendUrl = savedUrl;
                    this.isBackendConnected = true;
                    this.updateConnectionStatusUI(true);
                    return;
                }
            } catch (e) { console.warn("Saved backend URL failed, redetecting..."); }
        }

        const candidates = [
            'http://127.0.0.1:3000', 'http://localhost:3000',
            'http://127.0.0.1:3001', 'http://localhost:3001',
            'http://127.0.0.1:8080', 'http://localhost:8080',
            'http://127.0.0.1:8000', 'http://localhost:8000',
            'http://127.0.0.1:5000', 'http://localhost:5000'
        ];
        for (const base of candidates) {
            try {
                // Changed /api/ping to /api/health to match backend
                const response = await fetch(`${base}/api/health`, { 
                    mode: 'cors',
                    method: 'GET',
                    headers: { 'Accept': 'application/json' }
                });
                if (response.ok) {
                    this.backendUrl = base;
                    this.isBackendConnected = true;
                    console.log(`%c✅ Email Backend detected at: ${base}`, "color: green; font-weight: bold;");
                    this.updateConnectionStatusUI(true);
                    return;
                } else {
                    console.warn(`⚠️ Backend at ${base} returned status: ${response.status}`);
                }
            } catch (e) { 
                console.error(`❌ Failed to connect to ${base}: ${e.message}`);
            }
        }
        console.warn("⚠️ No active Email Backend detected on standard ports (3000, 3001, 8080, etc.).");
        this.isBackendConnected = false;
        this.updateConnectionStatusUI(false);
    }

    updateConnectionStatusUI(connected, customMsg = null) {
        const area = document.getElementById('diagnostic-feedback');
        const statusMsg = document.getElementById('diagnostic-status-msg');
        if (!area || !statusMsg) return;

        area.style.display = 'block';
        if (connected) {
            area.style.background = '#f0fff4';
            area.style.border = '1px solid #9ae6b4';
            
            let portInfo = '';
            if (this.backendUrl) {
                const parts = this.backendUrl.split(':');
                if (parts.length > 2) portInfo = ` (Port ${parts[2]})`;
            }

            statusMsg.innerHTML = customMsg || `✅ SMTP Backend Service: Connected${portInfo}`;
            statusMsg.style.color = '#2f855a';
        } else {
            area.style.background = '#fffbeb';
            area.style.border = '1px solid #fef3c7';
            statusMsg.innerHTML = customMsg || '💡 Backend Service: Offline (Connect to port 3000)';
            statusMsg.style.color = '#92400e';
        }
    }

    initializeEventListeners() {
        this.setupAttachmentLogic('attachmentArea', 'fileInput', 'fileList', this.attachments);
        this.setupAttachmentLogic('testAttachmentArea', 'testFileInput', 'testFileList', this.testAttachments);

        const sendBtn = document.getElementById('sendButton');
        if (sendBtn) sendBtn.addEventListener('click', () => this.sendEmail());

        const sendGroupBtn = document.getElementById('send-group-email-btn');
        if (sendGroupBtn) sendGroupBtn.addEventListener('click', () => this.sendGroupEmail());

        const testSendBtn = document.getElementById('send-test-email-btn');
        if (testSendBtn) testSendBtn.addEventListener('click', () => this.sendTestEmail());

        const validateBtn = document.getElementById('validate-smtp-config-btn');
        if (validateBtn) validateBtn.addEventListener('click', () => this.toggleAutoPing());

        const explicitSaveBtn = document.getElementById('save-smtp-config-btn');
        if (explicitSaveBtn) explicitSaveBtn.addEventListener('click', () => {
            this.saveSMTPConfig();
            this.runDiagnostics();
            alert('SMTP Configuration saved successfully!');
        });

        ['smtpServer', 'smtpPort', 'smtpUser', 'smtpPass', 'smtpSecure', 'smtpDirectMode'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('change', () => { this.saveSMTPConfig(); this.runDiagnostics(); });
            if (el && el.tagName === 'INPUT') el.addEventListener('input', () => { this.saveSMTPConfig(); this.runDiagnostics(); });
        });

        const quickSetup = document.getElementById('smtpProviderQuick');
        if (quickSetup) {
            quickSetup.addEventListener('change', (e) => {
                const val = e.target.value;
                const sv = document.getElementById('smtpServer');
                const pt = document.getElementById('smtpPort');
                const sc = document.getElementById('smtpSecure');
                if (val === 'gmail') { if (sv) sv.value = 'smtp.gmail.com'; if (pt) pt.value = '587'; if (sc) sc.checked = true; }
                else if (val === 'yahoo') { if (sv) sv.value = 'smtp.mail.yahoo.com'; if (pt) pt.value = '587'; if (sc) sc.checked = true; }
                else if (val === 'outlook') { if (sv) sv.value = 'smtp.office365.com'; if (pt) pt.value = '587'; if (sc) sc.checked = true; }
                this.saveSMTPConfig();
                this.runDiagnostics();
            });
        }

        const sendAllBtn = document.getElementById('send-all-outgoing-btn');
        if (sendAllBtn) sendAllBtn.addEventListener('click', () => this.sendAllOutgoing());

        const clearBtn = document.getElementById('clear-outgoing-btn');
        if (clearBtn) clearBtn.addEventListener('click', () => this.clearQueue());
    }

    setupAttachmentLogic(areaId, inputId, listId, pool) {
        const area = document.getElementById(areaId);
        const input = document.getElementById(inputId);
        if (!area || !input) return;
        area.addEventListener('click', () => input.click());
        area.addEventListener('dragover', (e) => { e.preventDefault(); area.style.background = '#e2e8f0'; });
        area.addEventListener('dragleave', () => { area.style.background = areaId.includes('test') ? '#ebf8ff' : ''; });
        area.addEventListener('drop', (e) => {
            e.preventDefault();
            area.style.background = areaId.includes('test') ? '#ebf8ff' : '';
            this.addFilesToPool(Array.from(e.dataTransfer.files), pool, listId);
        });
        input.addEventListener('change', (e) => this.addFilesToPool(Array.from(e.target.files), pool, listId));
    }

    addFilesToPool(files, pool, listId) {
        const MAX = 5 * 1024 * 1024;
        files.forEach(f => {
            if (f.size > MAX) { this.showStatus(`${f.name} exceeds 5MB`, 'error'); return; }
            const r = new FileReader();
            r.onload = (e) => {
                pool.push({ name: f.name, type: f.type, size: f.size, dataUrl: e.target.result });
                this.renderFileList(listId, pool);
            };
            r.readAsDataURL(f);
        });
    }

    renderFileList(listId, pool) {
        const div = document.getElementById(listId);
        if (!div) return;
        div.innerHTML = '';
        pool.forEach((f, i) => {
            const chip = document.createElement('div');
            chip.style = "background: #edf2f7; padding: 4px 8px; border-radius: 4px; font-size: 0.8em; display: flex; align-items: center; gap: 5px; border: 1px solid #cbd5e0;";
            chip.innerHTML = `<span>📎 ${f.name}</span><button style="border:none; background:transparent; color:#e53e3e; cursor:pointer; font-weight:bold;" onclick="emailClient.removeFileFromPool('${listId}', ${i})">×</button>`;
            div.appendChild(chip);
        });
    }

    removeFileFromPool(listId, i) {
        const pool = listId === 'testFileList' ? this.testAttachments : this.attachments;
        pool.splice(i, 1);
        this.renderFileList(listId, pool);
    }

    saveSMTPConfig() {
        const config = {
            server: document.getElementById('smtpServer')?.value || '',
            port: document.getElementById('smtpPort')?.value || '',
            user: document.getElementById('smtpUser')?.value || '',
            pass: document.getElementById('smtpPass')?.value || '',
            secure: document.getElementById('smtpSecure')?.checked || false,
            directMode: document.getElementById('smtpDirectMode')?.checked || false
        };
        localStorage.setItem('smtpConfig', JSON.stringify(config));
    }

    loadSavedConfig() {
        const saved = localStorage.getItem('smtpConfig');
        if (saved) {
            const c = JSON.parse(saved);
            const sV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
            const sC = (id, v) => { const el = document.getElementById(id); if (el) el.checked = !!v; };
            sV('smtpServer', c.server || 'smtp.gmail.com'); sV('smtpPort', c.port || '587');
            sV('smtpUser', c.user || ''); sV('smtpPass', c.pass || '');
            sC('smtpSecure', c.secure !== undefined ? c.secure : true);
            sC('smtpDirectMode', c.directMode !== undefined ? c.directMode : false);
            this.runDiagnostics();
        }
    }

    runDiagnostics() {
        const area = document.getElementById('diagnostic-feedback');
        if (!area) return;
        const server = document.getElementById('smtpServer')?.value || '';
        const user = document.getElementById('smtpUser')?.value || '';
        const pass = document.getElementById('smtpPass')?.value || '';
        const isDirect = document.getElementById('smtpDirectMode')?.checked;
        const isValid = !!(server && user && pass);

        if (isDirect) {
            // SmtpJS (smtpjs.com) blocks browser CORS requests — direct mode does not work.
            this.isBackendConnected = false;
            this.updateConnectionStatusUI(false, "⚠️ Direct Mode unavailable: smtpjs.com blocks browser CORS. Disable Direct Mode and use the backend server on port 3000.");
        } else {
            this.updateConnectionStatusUI(this.isBackendConnected);
        }

        const workarounds = document.getElementById('diagnostic-workarounds');
        if (server.includes('gmail.com') && pass.length < 16) {
            workarounds.innerHTML = "<strong>⚠️ Gmail Warning:</strong> Use a 16-character App Password.";
        } else if (isValid) {
            workarounds.innerHTML = isDirect ? "Direct mode bypasses browser CORS. Ideal for any device." : "Configuration patterns look standard. Perform a ping to verify.";
        }
    }

    toggleAutoPing() {
        const btn = document.getElementById('validate-smtp-config-btn');
        if (this.isAutoPinging) {
            this.stopAutoPing();
            if (btn) btn.innerHTML = 'Connect to validate email ping';
        } else {
            this.isAutoPinging = true;
            this.pingCount = 0;
            if (btn) btn.classList.add('pulse-animation');
            this.validateSMTPConnection(); // Initial call
            this.autoPingInterval = setInterval(() => this.validateSMTPConnection(), 10000); // Ping every 10s
        }
    }

    stopAutoPing() {
        if (this.autoPingInterval) clearInterval(this.autoPingInterval);
        this.autoPingInterval = null;
        this.isAutoPinging = false;
        const btn = document.getElementById('validate-smtp-config-btn');
        if (btn) btn.classList.remove('pulse-animation');
    }

    async validateSMTPConnection() {
        const btn = document.getElementById('validate-smtp-config-btn');
        const config = JSON.parse(localStorage.getItem('smtpConfig') || '{}');
        if (!config.server || !config.user) { 
            this.showStatus('Incomplete settings.', 'error'); 
            this.stopAutoPing();
            return; 
        }

        if (this.isAutoPinging) {
            this.pingCount++;
            if (btn) btn.innerHTML = `🔄 Pinging... (Attempt ${this.pingCount}) [Stop]`;
        } else {
            if (btn) { btn.disabled = true; btn.innerHTML = '🔄 Pinging...'; }
        }

        try {
            if (!this.backendUrl) await this.detectBackend();
            if (!this.backendUrl) throw new Error("Backend not found on port 3000.");

            // FIX: Send smtpConfig as application/x-www-form-urlencoded
            const bodyParams = new URLSearchParams();
            bodyParams.append('smtpConfig', JSON.stringify(config));

            const response = await fetch(`${this.backendUrl}/api/validate-email`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded' // Crucial: Set Content-Type
                },
                body: bodyParams.toString(), // Send URL-encoded string
                mode: 'cors'
            });

            if (!response.ok) {
                let errorMessage = `Server Error (${response.status})`;
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    const res = await response.json().catch(() => null);
                    if (res && res.message) {
                        errorMessage = res.message;
                    } else if (response.statusText) {
                        errorMessage = response.statusText;
                    }
                } else if (response.statusText) {
                    errorMessage = response.statusText;
                }
                throw new Error(errorMessage);
            }

            const result = await response.json();
            // FIX: Remove specific handling for "SMTP Backend Engine Running Normally"
            // The backend /api/validate-email endpoint now returns explicit success/failure.
            if (result.success) {
                this.showStatus('✅ Connection successful!', 'success');
                this.isBackendConnected = true;
                this.updateConnectionStatusUI(true);
            } else {
                // This is a genuine validation failure message from the backend
                throw new Error(result.message || 'Validation failed');
            }
        } catch (e) { 
            console.warn(`SMTP Ping Failed: ${e.message}`);
            // Display the specific error message from the backend if available
            if (!this.isAutoPinging) this.showStatus(`Error: ${e.message}`, 'error'); 
            this.isBackendConnected = false;
            this.updateConnectionStatusUI(false);
        } finally { 
            if (!this.isAutoPinging) {
                if (btn) { btn.disabled = false; btn.innerHTML = 'Connect to validate email ping'; } 
            }
        }
    }

    async sendTestEmail() {
        const to = document.getElementById('testToEmail')?.value;
        const subject = document.getElementById('testSubject')?.value;
        const msg = document.getElementById('testMessage')?.value;
        const btn = document.getElementById('send-test-email-btn');

        if (!to || !subject || !msg) { this.showStatus('Fill all fields.', 'error'); return; }
        if (btn) { btn.disabled = true; btn.innerHTML = '🚀 Sending Test...'; }

        try {
            // FIX: /api/send -> /api/send-email (to match backend rename)
            await this.sendDirect(to, subject, msg, this.testAttachments);
            this.showStatus('✅ Test Email Sent!', 'success');
            this.testAttachments = [];
            this.renderFileList('testFileList', []);
        } catch (e) { this.showStatus(`Failed: ${e.message}`, 'error'); }
        finally { if (btn) { btn.disabled = false; btn.innerHTML = 'Send Test Email Now'; } }
    }

    async sendDirect(to, subject, message, attachments = []) {
        const config = JSON.parse(localStorage.getItem('smtpConfig'));
        
        if (!this.backendUrl) await this.detectBackend();
        if (!this.backendUrl) throw new Error("Email Backend Service not found on port 3000. Please start the backend and refresh.");

        const formData = new FormData();
        formData.append('to', to);
        formData.append('subject', subject);
        formData.append('message', message);
        formData.append('smtpConfig', JSON.stringify(config));

        attachments.forEach((f, i) => {
            if (f.dataUrl) {
                const b = this.base64ToBlob(f.dataUrl.split(',')[1], f.type);
                formData.append(`attachment_${i}`, b, f.name);
            }
        });

        const response = await fetch(`${this.backendUrl}/api/send-email`, {
            method: 'POST',
            body: formData,
            mode: 'cors'
        });

        if (!response.ok) {
            const errBody = await response.json().catch(() => ({}));
            throw new Error(errBody.message || 'Failed to send via backend server.');
        }
        return await response.json();
    }

    async sendWithSmtpJS(to, subject, message, attachments, config) {
        // SmtpJS (smtpjs.com) blocks CORS requests from browsers — it returns 403.
        // This mode cannot work in a standard browser environment.
        // FIX: Use backend mode (keep the Node.js server running on port 3000).
        // To send without a local server, deploy email-server.js to a remote host
        // (e.g. Railway, Render, or a VPS) and update backendUrl accordingly.
        throw new Error(
            "Direct/SmtpJS mode is unavailable: smtpjs.com blocks browser requests (CORS 403). " +
            "Please disable 'Direct Mode' and ensure the backend server is running on port 3000."
        );
    }

    base64ToBlob(b64, type) {
        const bin = atob(b64);
        const arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        return new Blob([arr], { type });
    }

    showStatus(msg, type) {
        const div = document.getElementById('status');
        if (!div) { alert(msg); return; }
        div.className = `status ${type}`; div.innerHTML = msg;
        setTimeout(() => div.className = 'status', 5000);
    }

    addToQueue(to, subject, message, attachments = [], cc = '', bcc = '', meta = {}) {
        const item = {
            id: `OUT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            to, subject, message, attachments, cc, bcc,
            timestamp: new Date().toISOString(),
            status: 'staged',
            meta
        };
        this.outgoingQueue.push(item);
        localStorage.setItem('outgoingQueue', JSON.stringify(this.outgoingQueue));
        this.renderQueue();
        this.showStatus(`Added to outgoing queue: ${subject}`, 'success');
    }

    renderQueue() {
        const list = document.getElementById('outgoing-list');
        const empty = document.getElementById('empty-queue-msg');
        if (!list || !empty) return;

        if (this.outgoingQueue.length === 0) {
            list.style.display = 'none';
            empty.style.display = 'block';
        } else {
            list.style.display = 'block';
            empty.style.display = 'none';
            list.innerHTML = this.outgoingQueue.map((item, idx) => `
                <div class="outgoing-item" style="padding: 12px 15px; border-bottom: 1px solid #edf2f7; display: flex; align-items: flex-start; gap: 12px; transition: background 0.2s; cursor: pointer;">
                    <div style="width: 10px; height: 10px; border-radius: 50%; background: #e17055; margin-top: 5px; flex-shrink: 0;"></div>
                    <div style="flex: 1;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
                            <span style="font-weight: 700; color: #2d3436; font-size: 0.95em;">${item.to}</span>
                            <span style="font-size: 0.75em; color: #b2bec3;">${new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                        <div style="font-weight: 600; color: #2d3436; font-size: 0.9em; margin-bottom: 2px;">${item.subject}</div>
                        <div style="font-size: 0.85em; color: #636e72; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 500px;">
                            ${item.message.substring(0, 100)}...
                        </div>
                        ${item.attachments && item.attachments.length > 0 ? `<div style="font-size: 0.75em; color: #0984e3; margin-top: 5px;">📎 ${item.attachments.length} attachments</div>` : ''}
                        ${item.meta && item.meta.scheduledFor ? `<div style="font-size: 0.75em; color: #d97706; margin-top: 5px; font-weight: bold;">📅 Scheduled: ${new Date(item.meta.scheduledFor).toLocaleString()}</div>` : ''}
                    </div>
                    <div style="display: flex; gap: 5px;">
                        <button onclick="emailClient.removeFromQueue(${idx})" style="border: none; background: transparent; color: #fab1a0; cursor: pointer; font-size: 1.2em;" title="Remove">✕</button>
                    </div>
                </div>
            `).join('');
        }
    }

    removeFromQueue(idx) {
        this.outgoingQueue.splice(idx, 1);
        localStorage.setItem('outgoingQueue', JSON.stringify(this.outgoingQueue));
        this.renderQueue();
    }

    clearQueue() {
        if (confirm("Clear all staged notifications?")) {
            this.outgoingQueue = [];
            localStorage.setItem('outgoingQueue', JSON.stringify(this.outgoingQueue));
            this.renderQueue();
        }
    }

    async sendEmail() {
        const to = document.getElementById('to')?.value;
        const subject = document.getElementById('subject')?.value;
        const message = document.getElementById('message')?.value;
        const btn = document.getElementById('sendButton');

        if (!to || !subject || !message) {
            this.showStatus('Please fill all required fields', 'error');
            return;
        }

        if (btn) { btn.disabled = true; btn.innerHTML = '📤 Sending...'; }

        try {
            await this.sendDirect(to, subject, message, this.attachments);
            this.showStatus('✅ Email sent successfully!', 'success');
            document.getElementById('to').value = '';
            document.getElementById('subject').value = '';
            document.getElementById('message').value = '';
            this.attachments = [];
            this.renderFileList('fileList', []);
        } catch (e) {
            this.showStatus(`Failed to send: ${e.message}`, 'error');
        } finally {
            if (btn) { btn.disabled = false; btn.innerHTML = '📤 Send Email'; }
        }
    }

    async sendGroupEmail() {
        const groupEmailsText = document.getElementById('groupEmails')?.value;
        const subject = document.getElementById('groupSubject')?.value;
        const message = document.getElementById('groupMessage')?.value;
        const btn = document.getElementById('send-group-email-btn');

        if (!groupEmailsText || !subject || !message) {
            this.showStatus('Please fill all required fields for group email', 'error');
            return;
        }

        const emailList = groupEmailsText
            .split(/[,\n]/)
            .map(e => e.trim())
            .filter(e => e && e.includes('@'));

        if (emailList.length === 0) {
            this.showStatus('No valid email addresses found', 'error');
            return;
        }

        const config = JSON.parse(localStorage.getItem('smtpConfig') || '{}');
        if (!config.directMode && !this.isBackendConnected) {
            this.showStatus('⚠️ Backend not connected. Switching to Direct Mode is recommended.', 'warning');
            await this.detectBackend();
        }

        if (btn) {
            btn.disabled = true;
            btn.innerHTML = `📨 Dispatching to ${emailList.length} recipients...`;
        }

        try {
            const formData = new FormData();
            formData.append('recipients', JSON.stringify(emailList));
            formData.append('subject', subject);
            formData.append('message', message);
            formData.append('smtpConfig', JSON.stringify(config));

            this.attachments.forEach((f, i) => {
                if (f.dataUrl) {
                    const b = this.base64ToBlob(f.dataUrl.split(',')[1], f.type);
                    formData.append(`attachment_${i}`, b, f.name);
                }
            });

            const response = await fetch(`${this.backendUrl}/api/send-batch`, {
                method: 'POST',
                body: formData,
                mode: 'cors'
            });

            if (!response.ok) {
                const errBody = await response.json().catch(() => ({}));
                throw new Error(errBody.message || 'Batch send failed');
            }

            const result = await response.json();
            this.showBatchProgress(result);
            this.showStatus(`✅ Processed ${result.summary.total} emails (${result.summary.successful} sent)`, 'success');

            // Clear form
            document.getElementById('groupEmails').value = '';
            document.getElementById('groupSubject').value = '';
            document.getElementById('groupMessage').value = '';
            this.attachments = [];
            this.renderFileList('fileList', []);

        } catch (e) {
            this.showStatus(`Failed to send batch: ${e.message}`, 'error');
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '📨 Send Group Email';
            }
        }
    }

    showBatchProgress(result) {
        const progressDiv = document.getElementById('batch-progress');
        if (!progressDiv) return;

        let html = `
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 10px 0;">
                <div style="font-weight: 700; color: #2d3436; margin-bottom: 10px;">📊 Batch Send Report</div>
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 10px;">
                    <div style="background: #fff; padding: 10px; border-radius: 6px; border-left: 4px solid #2ecc71;">
                        <div style="font-size: 0.75em; color: #636e72;">✅ Successful</div>
                        <div style="font-weight: 700; color: #2ecc71; font-size: 1.2em;">${result.summary.successful}</div>
                    </div>
                    <div style="background: #fff; padding: 10px; border-radius: 6px; border-left: 4px solid #f39c12;">
                        <div style="font-size: 0.75em; color: #636e72;">📤 Total</div>
                        <div style="font-weight: 700; color: #f39c12; font-size: 1.2em;">${result.summary.total}</div>
                    </div>
                    <div style="background: #fff; padding: 10px; border-radius: 6px; border-left: 4px solid #e74c3c;">
                        <div style="font-size: 0.75em; color: #636e72;">❌ Failed</div>
                        <div style="font-weight: 700; color: #e74c3c; font-size: 1.2em;">${result.summary.failed}</div>
                    </div>
                </div>
                <div style="font-size: 0.85em;">
                    <strong>Details:</strong>
                    <ul style="margin: 5px 0; padding-left: 20px;">
        `;

        result.results.forEach(r => {
            const icon = r.status === 'sent' ? '✅' : '❌';
            const color = r.status === 'sent' ? '#2ecc71' : '#e74c3c';
            html += `<li style="color: ${color}; margin: 3px 0;">${icon} ${r.email} - ${r.status}</li>`;
        });

        html += `
                    </ul>
                </div>
            </div>
        `;

        progressDiv.innerHTML = html;
        progressDiv.style.display = 'block';
    }

    updateProgress(current, total, statusText = '') {
        if (!this.progressContainer) return;
        this.progressContainer.style.display = 'block';
        const percent = total > 0 ? (current / total) * 100 : 0;
        this.progressBar.style.width = `${percent}%`;
        this.progressCount.innerText = `${current} / ${total}`;
        if (statusText) this.progressStatus.innerText = statusText;

        if (current === total && total > 0) {
            setTimeout(() => {
                this.progressContainer.style.display = 'none';
                this.updateProgress(0, 0, ''); 
            }, 3000);
        }
    }

    async sendAllOutgoing() {
        if (this.outgoingQueue.length === 0) return;
        
        const config = JSON.parse(localStorage.getItem('smtpConfig') || '{}');
        if (!config.directMode && !this.isBackendConnected) { 
            alert("Local Backend offline. Switch to Direct Mode or start the server."); 
            return; 
        }
        
        const btn = document.getElementById('send-all-outgoing-btn');
        if (btn) { btn.disabled = true; btn.innerHTML = 'Sending Queue...'; }

        const total = this.outgoingQueue.length;
        let successCount = 0;
        const items = [...this.outgoingQueue];
        
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            this.updateProgress(i, total, `Sending to ${item.to}...`);
            
            try {
                const atts = item.attachments || [];
                const res = await this.sendDirect(item.to, item.subject, item.message, atts);
                if (res.success) {
                    successCount++;
                    const idx = this.outgoingQueue.findIndex(q => q.id === item.id);
                    if (idx > -1) this.outgoingQueue.splice(idx, 1);
                    localStorage.setItem('outgoingQueue', JSON.stringify(this.outgoingQueue));
                    this.renderQueue();
                }
            } catch (e) {
                console.error(`Failed to send queued item ${item.id}:`, e);
                this.progressStatus.innerText = `Error: ${e.message.substring(0, 30)}...`;
            }
        }

        this.updateProgress(total, total, `Completed: ${successCount} sent.`);
        if (btn) { btn.disabled = false; btn.innerHTML = '🚀 Send All Pending'; }
    }

    setManualBackend() {
        const url = document.getElementById('manualBackendUrl')?.value;
        if (!url || !url.startsWith('http')) {
            alert("Please enter a valid URL (e.g., http://127.0.0.1:3000)");
            return;
        }
        localStorage.setItem('emailBackendUrl', url);
        this.backendUrl = url;
        this.isBackendConnected = true;
        this.updateConnectionStatusUI(true, `✅ Connected to manual backend: ${url}`);
        this.showStatus(`Backend set to ${url}`, 'success');
    }
}

let emailClient;
document.addEventListener('DOMContentLoaded', () => { 
    emailClient = new EmailClient();
    window.emailClient = emailClient; 
});// Email Client JavaScript with SMTP Support
// Refactored for robust backend detection and CORS handling

class EmailClient {
    constructor() {
        this.attachments = [];
        this.testAttachments = [];
        this.outgoingQueue = JSON.parse(localStorage.getItem('outgoingQueue') || '[]');
        this.backendUrl = '';
        this.isBackendConnected = false;
        
        this.initializeEventListeners();
        this.loadSavedConfig();
        this.detectBackend();
        
        // Progress UI references
        this.progressContainer = document.getElementById('email-progress-container');
        this.progressBar = document.getElementById('email-progress-bar');
        this.progressCount = document.getElementById('email-progress-count');
        this.progressStatus = document.getElementById('email-progress-status');

        this.autoPingInterval = null;
        this.isAutoPinging = false;
        this.pingCount = 0;

        setTimeout(() => this.renderQueue(), 500); // Initial render
    }

    async detectBackend() {
        const savedUrl = localStorage.getItem('emailBackendUrl');
        if (savedUrl) {
            try {
                // Changed /api/ping to /api/health to match backend
                const res = await fetch(`${savedUrl}/api/health`);
                if (res.ok) {
                    this.backendUrl = savedUrl;
                    this.isBackendConnected = true;
                    this.updateConnectionStatusUI(true);
                    return;
                }
            } catch (e) { console.warn("Saved backend URL failed, redetecting..."); }
        }

        const candidates = [
            'http://127.0.0.1:3000', 'http://localhost:3000',
            'http://127.0.0.1:3001', 'http://localhost:3001',
            'http://127.0.0.1:8080', 'http://localhost:8080',
            'http://127.0.0.1:8000', 'http://localhost:8000',
            'http://127.0.0.1:5000', 'http://localhost:5000'
        ];
        for (const base of candidates) {
            try {
                // Changed /api/ping to /api/health to match backend
                const response = await fetch(`${base}/api/health`, { 
                    mode: 'cors',
                    method: 'GET',
                    headers: { 'Accept': 'application/json' }
                });
                if (response.ok) {
                    this.backendUrl = base;
                    this.isBackendConnected = true;
                    console.log(`%c✅ Email Backend detected at: ${base}`, "color: green; font-weight: bold;");
                    this.updateConnectionStatusUI(true);
                    return;
                } else {
                    console.warn(`⚠️ Backend at ${base} returned status: ${response.status}`);
                }
            } catch (e) { 
                console.error(`❌ Failed to connect to ${base}: ${e.message}`);
            }
        }
        console.warn("⚠️ No active Email Backend detected on standard ports (3000, 3001, 8080, etc.).");
        this.isBackendConnected = false;
        this.updateConnectionStatusUI(false);
    }

    updateConnectionStatusUI(connected, customMsg = null) {
        const area = document.getElementById('diagnostic-feedback');
        const statusMsg = document.getElementById('diagnostic-status-msg');
        if (!area || !statusMsg) return;

        area.style.display = 'block';
        if (connected) {
            area.style.background = '#f0fff4';
            area.style.border = '1px solid #9ae6b4';
            
            let portInfo = '';
            if (this.backendUrl) {
                const parts = this.backendUrl.split(':');
                if (parts.length > 2) portInfo = ` (Port ${parts[2]})`;
            }

            statusMsg.innerHTML = customMsg || `✅ SMTP Backend Service: Connected${portInfo}`;
            statusMsg.style.color = '#2f855a';
        } else {
            area.style.background = '#fffbeb';
            area.style.border = '1px solid #fef3c7';
            statusMsg.innerHTML = customMsg || '💡 Backend Service: Offline (Connect to port 3000)';
            statusMsg.style.color = '#92400e';
        }
    }

    initializeEventListeners() {
        this.setupAttachmentLogic('attachmentArea', 'fileInput', 'fileList', this.attachments);
        this.setupAttachmentLogic('testAttachmentArea', 'testFileInput', 'testFileList', this.testAttachments);

        const sendBtn = document.getElementById('sendButton');
        if (sendBtn) sendBtn.addEventListener('click', () => this.sendEmail());

        const sendGroupBtn = document.getElementById('send-group-email-btn');
        if (sendGroupBtn) sendGroupBtn.addEventListener('click', () => this.sendGroupEmail());

        const testSendBtn = document.getElementById('send-test-email-btn');
        if (testSendBtn) testSendBtn.addEventListener('click', () => this.sendTestEmail());

        const validateBtn = document.getElementById('validate-smtp-config-btn');
        if (validateBtn) validateBtn.addEventListener('click', () => this.toggleAutoPing());

        const explicitSaveBtn = document.getElementById('save-smtp-config-btn');
        if (explicitSaveBtn) explicitSaveBtn.addEventListener('click', () => {
            this.saveSMTPConfig();
            this.runDiagnostics();
            alert('SMTP Configuration saved successfully!');
        });

        ['smtpServer', 'smtpPort', 'smtpUser', 'smtpPass', 'smtpSecure', 'smtpDirectMode'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('change', () => { this.saveSMTPConfig(); this.runDiagnostics(); });
            if (el && el.tagName === 'INPUT') el.addEventListener('input', () => { this.saveSMTPConfig(); this.runDiagnostics(); });
        });

        const quickSetup = document.getElementById('smtpProviderQuick');
        if (quickSetup) {
            quickSetup.addEventListener('change', (e) => {
                const val = e.target.value;
                const sv = document.getElementById('smtpServer');
                const pt = document.getElementById('smtpPort');
                const sc = document.getElementById('smtpSecure');
                if (val === 'gmail') { if (sv) sv.value = 'smtp.gmail.com'; if (pt) pt.value = '587'; if (sc) sc.checked = true; }
                else if (val === 'yahoo') { if (sv) sv.value = 'smtp.mail.yahoo.com'; if (pt) pt.value = '587'; if (sc) sc.checked = true; }
                else if (val === 'outlook') { if (sv) sv.value = 'smtp.office365.com'; if (pt) pt.value = '587'; if (sc) sc.checked = true; }
                this.saveSMTPConfig();
                this.runDiagnostics();
            });
        }

        const sendAllBtn = document.getElementById('send-all-outgoing-btn');
        if (sendAllBtn) sendAllBtn.addEventListener('click', () => this.sendAllOutgoing());

        const clearBtn = document.getElementById('clear-outgoing-btn');
        if (clearBtn) clearBtn.addEventListener('click', () => this.clearQueue());
    }

    setupAttachmentLogic(areaId, inputId, listId, pool) {
        const area = document.getElementById(areaId);
        const input = document.getElementById(inputId);
        if (!area || !input) return;
        area.addEventListener('click', () => input.click());
        area.addEventListener('dragover', (e) => { e.preventDefault(); area.style.background = '#e2e8f0'; });
        area.addEventListener('dragleave', () => { area.style.background = areaId.includes('test') ? '#ebf8ff' : ''; });
        area.addEventListener('drop', (e) => {
            e.preventDefault();
            area.style.background = areaId.includes('test') ? '#ebf8ff' : '';
            this.addFilesToPool(Array.from(e.dataTransfer.files), pool, listId);
        });
        input.addEventListener('change', (e) => this.addFilesToPool(Array.from(e.target.files), pool, listId));
    }

    addFilesToPool(files, pool, listId) {
        const MAX = 5 * 1024 * 1024;
        files.forEach(f => {
            if (f.size > MAX) { this.showStatus(`${f.name} exceeds 5MB`, 'error'); return; }
            const r = new FileReader();
            r.onload = (e) => {
                pool.push({ name: f.name, type: f.type, size: f.size, dataUrl: e.target.result });
                this.renderFileList(listId, pool);
            };
            r.readAsDataURL(f);
        });
    }

    renderFileList(listId, pool) {
        const div = document.getElementById(listId);
        if (!div) return;
        div.innerHTML = '';
        pool.forEach((f, i) => {
            const chip = document.createElement('div');
            chip.style = "background: #edf2f7; padding: 4px 8px; border-radius: 4px; font-size: 0.8em; display: flex; align-items: center; gap: 5px; border: 1px solid #cbd5e0;";
            chip.innerHTML = `<span>📎 ${f.name}</span><button style="border:none; background:transparent; color:#e53e3e; cursor:pointer; font-weight:bold;" onclick="emailClient.removeFileFromPool('${listId}', ${i})">×</button>`;
            div.appendChild(chip);
        });
    }

    removeFileFromPool(listId, i) {
        const pool = listId === 'testFileList' ? this.testAttachments : this.attachments;
        pool.splice(i, 1);
        this.renderFileList(listId, pool);
    }

    saveSMTPConfig() {
        const config = {
            server: document.getElementById('smtpServer')?.value || '',
            port: document.getElementById('smtpPort')?.value || '',
            user: document.getElementById('smtpUser')?.value || '',
            pass: document.getElementById('smtpPass')?.value || '',
            secure: document.getElementById('smtpSecure')?.checked || false,
            directMode: document.getElementById('smtpDirectMode')?.checked || false
        };
        localStorage.setItem('smtpConfig', JSON.stringify(config));
    }

    loadSavedConfig() {
        const saved = localStorage.getItem('smtpConfig');
        if (saved) {
            const c = JSON.parse(saved);
            const sV = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ''; };
            const sC = (id, v) => { const el = document.getElementById(id); if (el) el.checked = !!v; };
            sV('smtpServer', c.server || 'smtp.gmail.com'); sV('smtpPort', c.port || '587');
            sV('smtpUser', c.user || ''); sV('smtpPass', c.pass || '');
            sC('smtpSecure', c.secure !== undefined ? c.secure : true);
            sC('smtpDirectMode', c.directMode !== undefined ? c.directMode : false);
            this.runDiagnostics();
        }
    }

    runDiagnostics() {
        const area = document.getElementById('diagnostic-feedback');
        if (!area) return;
        const server = document.getElementById('smtpServer')?.value || '';
        const user = document.getElementById('smtpUser')?.value || '';
        const pass = document.getElementById('smtpPass')?.value || '';
        const isDirect = document.getElementById('smtpDirectMode')?.checked;
        const isValid = !!(server && user && pass);

        if (isDirect) {
            // SmtpJS (smtpjs.com) blocks browser CORS requests — direct mode does not work.
            this.isBackendConnected = false;
            this.updateConnectionStatusUI(false, "⚠️ Direct Mode unavailable: smtpjs.com blocks browser CORS. Disable Direct Mode and use the backend server on port 3000.");
        } else {
            this.updateConnectionStatusUI(this.isBackendConnected);
        }

        const workarounds = document.getElementById('diagnostic-workarounds');
        if (server.includes('gmail.com') && pass.length < 16) {
            workarounds.innerHTML = "<strong>⚠️ Gmail Warning:</strong> Use a 16-character App Password.";
        } else if (isValid) {
            workarounds.innerHTML = isDirect ? "Direct mode bypasses browser CORS. Ideal for any device." : "Configuration patterns look standard. Perform a ping to verify.";
        }
    }

    toggleAutoPing() {
        const btn = document.getElementById('validate-smtp-config-btn');
        if (this.isAutoPinging) {
            this.stopAutoPing();
            if (btn) btn.innerHTML = 'Connect to validate email ping';
        } else {
            this.isAutoPinging = true;
            this.pingCount = 0;
            if (btn) btn.classList.add('pulse-animation');
            this.validateSMTPConnection(); // Initial call
            this.autoPingInterval = setInterval(() => this.validateSMTPConnection(), 10000); // Ping every 10s
        }
    }

    stopAutoPing() {
        if (this.autoPingInterval) clearInterval(this.autoPingInterval);
        this.autoPingInterval = null;
        this.isAutoPinging = false;
        const btn = document.getElementById('validate-smtp-config-btn');
        if (btn) btn.classList.remove('pulse-animation');
    }

    async validateSMTPConnection() {
        const btn = document.getElementById('validate-smtp-config-btn');
        const config = JSON.parse(localStorage.getItem('smtpConfig') || '{}');
        if (!config.server || !config.user) { 
            this.showStatus('Incomplete settings.', 'error'); 
            this.stopAutoPing();
            return; 
        }

        if (this.isAutoPinging) {
            this.pingCount++;
            if (btn) btn.innerHTML = `🔄 Pinging... (Attempt ${this.pingCount}) [Stop]`;
        } else {
            if (btn) { btn.disabled = true; btn.innerHTML = '🔄 Pinging...'; }
        }

        try {
            if (!this.backendUrl) await this.detectBackend();
            if (!this.backendUrl) throw new Error("Backend not found on port 3000.");

            // FIX: Send smtpConfig as application/x-www-form-urlencoded
            const bodyParams = new URLSearchParams();
            bodyParams.append('smtpConfig', JSON.stringify(config));

            const response = await fetch(`${this.backendUrl}/api/validate-email`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded' // Crucial: Set Content-Type
                },
                body: bodyParams.toString(), // Send URL-encoded string
                mode: 'cors'
            });

            if (!response.ok) {
                let errorMessage = `Server Error (${response.status})`;
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    const res = await response.json().catch(() => null);
                    if (res && res.message) {
                        errorMessage = res.message;
                    } else if (response.statusText) {
                        errorMessage = response.statusText;
                    }
                } else if (response.statusText) {
                    errorMessage = response.statusText;
                }
                throw new Error(errorMessage);
            }

            const result = await response.json();
            // FIX: Remove specific handling for "SMTP Backend Engine Running Normally"
            // The backend /api/validate-email endpoint now returns explicit success/failure.
            if (result.success) {
                this.showStatus('✅ Connection successful!', 'success');
                this.isBackendConnected = true;
                this.updateConnectionStatusUI(true);
            } else {
                // This is a genuine validation failure message from the backend
                throw new Error(result.message || 'Validation failed');
            }
        } catch (e) { 
            console.warn(`SMTP Ping Failed: ${e.message}`);
            // Display the specific error message from the backend if available
            if (!this.isAutoPinging) this.showStatus(`Error: ${e.message}`, 'error'); 
            this.isBackendConnected = false;
            this.updateConnectionStatusUI(false);
        } finally { 
            if (!this.isAutoPinging) {
                if (btn) { btn.disabled = false; btn.innerHTML = 'Connect to validate email ping'; } 
            }
        }
    }

    async sendTestEmail() {
        const to = document.getElementById('testToEmail')?.value;
        const subject = document.getElementById('testSubject')?.value;
        const msg = document.getElementById('testMessage')?.value;
        const btn = document.getElementById('send-test-email-btn');

        if (!to || !subject || !msg) { this.showStatus('Fill all fields.', 'error'); return; }
        if (btn) { btn.disabled = true; btn.innerHTML = '🚀 Sending Test...'; }

        try {
            // FIX: /api/send -> /api/send-email (to match backend rename)
            await this.sendDirect(to, subject, msg, this.testAttachments);
            this.showStatus('✅ Test Email Sent!', 'success');
            this.testAttachments = [];
            this.renderFileList('testFileList', []);
        } catch (e) { this.showStatus(`Failed: ${e.message}`, 'error'); }
        finally { if (btn) { btn.disabled = false; btn.innerHTML = 'Send Test Email Now'; } }
    }

    async sendDirect(to, subject, message, attachments = []) {
        const config = JSON.parse(localStorage.getItem('smtpConfig'));
        
        if (!this.backendUrl) await this.detectBackend();
        if (!this.backendUrl) throw new Error("Email Backend Service not found on port 3000. Please start the backend and refresh.");

        const formData = new FormData();
        formData.append('to', to);
        formData.append('subject', subject);
        formData.append('message', message);
        formData.append('smtpConfig', JSON.stringify(config));

        attachments.forEach((f, i) => {
            if (f.dataUrl) {
                const b = this.base64ToBlob(f.dataUrl.split(',')[1], f.type);
                formData.append(`attachment_${i}`, b, f.name);
            }
        });

        const response = await fetch(`${this.backendUrl}/api/send-email`, {
            method: 'POST',
            body: formData,
            mode: 'cors'
        });

        if (!response.ok) {
            const errBody = await response.json().catch(() => ({}));
            throw new Error(errBody.message || 'Failed to send via backend server.');
        }
        return await response.json();
    }

    async sendWithSmtpJS(to, subject, message, attachments, config) {
        // SmtpJS (smtpjs.com) blocks CORS requests from browsers — it returns 403.
        // This mode cannot work in a standard browser environment.
        // FIX: Use backend mode (keep the Node.js server running on port 3000).
        // To send without a local server, deploy email-server.js to a remote host
        // (e.g. Railway, Render, or a VPS) and update backendUrl accordingly.
        throw new Error(
            "Direct/SmtpJS mode is unavailable: smtpjs.com blocks browser requests (CORS 403). " +
            "Please disable 'Direct Mode' and ensure the backend server is running on port 3000."
        );
    }

    base64ToBlob(b64, type) {
        const bin = atob(b64);
        const arr = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
        return new Blob([arr], { type });
    }

    showStatus(msg, type) {
        const div = document.getElementById('status');
        if (!div) { alert(msg); return; }
        div.className = `status ${type}`; div.innerHTML = msg;
        setTimeout(() => div.className = 'status', 5000);
    }

    addToQueue(to, subject, message, attachments = [], cc = '', bcc = '', meta = {}) {
        const item = {
            id: `OUT-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            to, subject, message, attachments, cc, bcc,
            timestamp: new Date().toISOString(),
            status: 'staged',
            meta
        };
        this.outgoingQueue.push(item);
        localStorage.setItem('outgoingQueue', JSON.stringify(this.outgoingQueue));
        this.renderQueue();
        this.showStatus(`Added to outgoing queue: ${subject}`, 'success');
    }

    renderQueue() {
        const list = document.getElementById('outgoing-list');
        const empty = document.getElementById('empty-queue-msg');
        if (!list || !empty) return;

        if (this.outgoingQueue.length === 0) {
            list.style.display = 'none';
            empty.style.display = 'block';
        } else {
            list.style.display = 'block';
            empty.style.display = 'none';
            list.innerHTML = this.outgoingQueue.map((item, idx) => `
                <div class="outgoing-item" style="padding: 12px 15px; border-bottom: 1px solid #edf2f7; display: flex; align-items: flex-start; gap: 12px; transition: background 0.2s; cursor: pointer;">
                    <div style="width: 10px; height: 10px; border-radius: 50%; background: #e17055; margin-top: 5px; flex-shrink: 0;"></div>
                    <div style="flex: 1;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 3px;">
                            <span style="font-weight: 700; color: #2d3436; font-size: 0.95em;">${item.to}</span>
                            <span style="font-size: 0.75em; color: #b2bec3;">${new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                        <div style="font-weight: 600; color: #2d3436; font-size: 0.9em; margin-bottom: 2px;">${item.subject}</div>
                        <div style="font-size: 0.85em; color: #636e72; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 500px;">
                            ${item.message.substring(0, 100)}...
                        </div>
                        ${item.attachments && item.attachments.length > 0 ? `<div style="font-size: 0.75em; color: #0984e3; margin-top: 5px;">📎 ${item.attachments.length} attachments</div>` : ''}
                        ${item.meta && item.meta.scheduledFor ? `<div style="font-size: 0.75em; color: #d97706; margin-top: 5px; font-weight: bold;">📅 Scheduled: ${new Date(item.meta.scheduledFor).toLocaleString()}</div>` : ''}
                    </div>
                    <div style="display: flex; gap: 5px;">
                        <button onclick="emailClient.removeFromQueue(${idx})" style="border: none; background: transparent; color: #fab1a0; cursor: pointer; font-size: 1.2em;" title="Remove">✕</button>
                    </div>
                </div>
            `).join('');
        }
    }

    removeFromQueue(idx) {
        this.outgoingQueue.splice(idx, 1);
        localStorage.setItem('outgoingQueue', JSON.stringify(this.outgoingQueue));
        this.renderQueue();
    }

    clearQueue() {
        if (confirm("Clear all staged notifications?")) {
            this.outgoingQueue = [];
            localStorage.setItem('outgoingQueue', JSON.stringify(this.outgoingQueue));
            this.renderQueue();
        }
    }

    async sendEmail() {
        const to = document.getElementById('to')?.value;
        const subject = document.getElementById('subject')?.value;
        const message = document.getElementById('message')?.value;
        const btn = document.getElementById('sendButton');

        if (!to || !subject || !message) {
            this.showStatus('Please fill all required fields', 'error');
            return;
        }

        if (btn) { btn.disabled = true; btn.innerHTML = '📤 Sending...'; }

        try {
            await this.sendDirect(to, subject, message, this.attachments);
            this.showStatus('✅ Email sent successfully!', 'success');
            document.getElementById('to').value = '';
            document.getElementById('subject').value = '';
            document.getElementById('message').value = '';
            this.attachments = [];
            this.renderFileList('fileList', []);
        } catch (e) {
            this.showStatus(`Failed to send: ${e.message}`, 'error');
        } finally {
            if (btn) { btn.disabled = false; btn.innerHTML = '📤 Send Email'; }
        }
    }

    async sendGroupEmail() {
        const groupEmailsText = document.getElementById('groupEmails')?.value;
        const subject = document.getElementById('groupSubject')?.value;
        const message = document.getElementById('groupMessage')?.value;
        const btn = document.getElementById('send-group-email-btn');

        if (!groupEmailsText || !subject || !message) {
            this.showStatus('Please fill all required fields for group email', 'error');
            return;
        }

        const emailList = groupEmailsText
            .split(/[,\n]/)
            .map(e => e.trim())
            .filter(e => e && e.includes('@'));

        if (emailList.length === 0) {
            this.showStatus('No valid email addresses found', 'error');
            return;
        }

        const config = JSON.parse(localStorage.getItem('smtpConfig') || '{}');
        if (!config.directMode && !this.isBackendConnected) {
            this.showStatus('⚠️ Backend not connected. Switching to Direct Mode is recommended.', 'warning');
            await this.detectBackend();
        }

        if (btn) {
            btn.disabled = true;
            btn.innerHTML = `📨 Dispatching to ${emailList.length} recipients...`;
        }

        try {
            const formData = new FormData();
            formData.append('recipients', JSON.stringify(emailList));
            formData.append('subject', subject);
            formData.append('message', message);
            formData.append('smtpConfig', JSON.stringify(config));

            this.attachments.forEach((f, i) => {
                if (f.dataUrl) {
                    const b = this.base64ToBlob(f.dataUrl.split(',')[1], f.type);
                    formData.append(`attachment_${i}`, b, f.name);
                }
            });

            const response = await fetch(`${this.backendUrl}/api/send-batch`, {
                method: 'POST',
                body: formData,
                mode: 'cors'
            });

            if (!response.ok) {
                const errBody = await response.json().catch(() => ({}));
                throw new Error(errBody.message || 'Batch send failed');
            }

            const result = await response.json();
            this.showBatchProgress(result);
            this.showStatus(`✅ Processed ${result.summary.total} emails (${result.summary.successful} sent)`, 'success');

            // Clear form
            document.getElementById('groupEmails').value = '';
            document.getElementById('groupSubject').value = '';
            document.getElementById('groupMessage').value = '';
            this.attachments = [];
            this.renderFileList('fileList', []);

        } catch (e) {
            this.showStatus(`Failed to send batch: ${e.message}`, 'error');
        } finally {
            if (btn) {
                btn.disabled = false;
                btn.innerHTML = '📨 Send Group Email';
            }
        }
    }

    showBatchProgress(result) {
        const progressDiv = document.getElementById('batch-progress');
        if (!progressDiv) return;

        let html = `
            <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin: 10px 0;">
                <div style="font-weight: 700; color: #2d3436; margin-bottom: 10px;">📊 Batch Send Report</div>
                <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 10px;">
                    <div style="background: #fff; padding: 10px; border-radius: 6px; border-left: 4px solid #2ecc71;">
                        <div style="font-size: 0.75em; color: #636e72;">✅ Successful</div>
                        <div style="font-weight: 700; color: #2ecc71; font-size: 1.2em;">${result.summary.successful}</div>
                    </div>
                    <div style="background: #fff; padding: 10px; border-radius: 6px; border-left: 4px solid #f39c12;">
                        <div style="font-size: 0.75em; color: #636e72;">📤 Total</div>
                        <div style="font-weight: 700; color: #f39c12; font-size: 1.2em;">${result.summary.total}</div>
                    </div>
                    <div style="background: #fff; padding: 10px; border-radius: 6px; border-left: 4px solid #e74c3c;">
                        <div style="font-size: 0.75em; color: #636e72;">❌ Failed</div>
                        <div style="font-weight: 700; color: #e74c3c; font-size: 1.2em;">${result.summary.failed}</div>
                    </div>
                </div>
                <div style="font-size: 0.85em;">
                    <strong>Details:</strong>
                    <ul style="margin: 5px 0; padding-left: 20px;">
        `;

        result.results.forEach(r => {
            const icon = r.status === 'sent' ? '✅' : '❌';
            const color = r.status === 'sent' ? '#2ecc71' : '#e74c3c';
            html += `<li style="color: ${color}; margin: 3px 0;">${icon} ${r.email} - ${r.status}</li>`;
        });

        html += `
                    </ul>
                </div>
            </div>
        `;

        progressDiv.innerHTML = html;
        progressDiv.style.display = 'block';
    }

    updateProgress(current, total, statusText = '') {
        if (!this.progressContainer) return;
        this.progressContainer.style.display = 'block';
        const percent = total > 0 ? (current / total) * 100 : 0;
        this.progressBar.style.width = `${percent}%`;
        this.progressCount.innerText = `${current} / ${total}`;
        if (statusText) this.progressStatus.innerText = statusText;

        if (current === total && total > 0) {
            setTimeout(() => {
                this.progressContainer.style.display = 'none';
                this.updateProgress(0, 0, ''); 
            }, 3000);
        }
    }

    async sendAllOutgoing() {
        if (this.outgoingQueue.length === 0) return;
        
        const config = JSON.parse(localStorage.getItem('smtpConfig') || '{}');
        if (!config.directMode && !this.isBackendConnected) { 
            alert("Local Backend offline. Switch to Direct Mode or start the server."); 
            return; 
        }
        
        const btn = document.getElementById('send-all-outgoing-btn');
        if (btn) { btn.disabled = true; btn.innerHTML = 'Sending Queue...'; }

        const total = this.outgoingQueue.length;
        let successCount = 0;
        const items = [...this.outgoingQueue];
        
        for (let i = 0; i < items.length; i++) {
            const item = items[i];
            this.updateProgress(i, total, `Sending to ${item.to}...`);
            
            try {
                const atts = item.attachments || [];
                const res = await this.sendDirect(item.to, item.subject, item.message, atts);
                if (res.success) {
                    successCount++;
                    const idx = this.outgoingQueue.findIndex(q => q.id === item.id);
                    if (idx > -1) this.outgoingQueue.splice(idx, 1);
                    localStorage.setItem('outgoingQueue', JSON.stringify(this.outgoingQueue));
                    this.renderQueue();
                }
            } catch (e) {
                console.error(`Failed to send queued item ${item.id}:`, e);
                this.progressStatus.innerText = `Error: ${e.message.substring(0, 30)}...`;
            }
        }

        this.updateProgress(total, total, `Completed: ${successCount} sent.`);
        if (btn) { btn.disabled = false; btn.innerHTML = '🚀 Send All Pending'; }
    }

    setManualBackend() {
        const url = document.getElementById('manualBackendUrl')?.value;
        if (!url || !url.startsWith('http')) {
            alert("Please enter a valid URL (e.g., http://127.0.0.1:3000)");
            return;
        }
        localStorage.setItem('emailBackendUrl', url);
        this.backendUrl = url;
        this.isBackendConnected = true;
        this.updateConnectionStatusUI(true, `✅ Connected to manual backend: ${url}`);
        this.showStatus(`Backend set to ${url}`, 'success');
    }
}

let emailClient;
document.addEventListener('DOMContentLoaded', () => { 
    emailClient = new EmailClient();
    window.emailClient = emailClient; 
});