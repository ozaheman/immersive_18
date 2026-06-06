/**
 * @module DriveManager
 * Centralized manager for Google Drive and OneDrive integration in the ERP.
 */
class DriveManager {
    constructor() {
        this.msalApp = null;
        this.msAccessToken = null;
        this.msAccount = null;
        this.gdToken = null;
        this.gdTokenExpiry = 0;
        this.config = {
            msClientId: '',
            msTenantId: 'common',
            msSite: '',
            gdClientId: '',
        };
        this.loadConfig();
    }

    loadConfig() {
        const s = localStorage.getItem('erp_drive_cfg');
        if (s) {
            try {
                this.config = Object.assign(this.config, JSON.parse(s));
            } catch (e) {
                console.error("DriveManager: Error loading config", e);
            }
        }
    }

    saveConfig(cfg) {
        this.config = Object.assign(this.config, cfg);
        localStorage.setItem('erp_drive_cfg', JSON.stringify(this.config));
    }

    // --- MICROSOFT MSAL ---
    async initMSAL() {
        if (!this.config.msClientId) return;
        if (typeof window.msal === 'undefined') {
            await this.loadScript('https://alcdn.msauth.net/browser/2.30.0/js/msal-browser.min.js');
        }
        
        this.msalApp = new msal.PublicClientApplication({
            auth: {
                clientId: this.config.msClientId,
                authority: `https://login.microsoftonline.com/${this.config.msTenantId}`,
                redirectUri: window.location.origin + window.location.pathname,
            },
            cache: { cacheLocation: 'localStorage', storeAuthStateInCookie: false }
        });

        try {
            const resp = await this.msalApp.handleRedirectPromise();
            if (resp && resp.accessToken) {
                this.msTokenReceived(resp);
            } else {
                const accounts = this.msalApp.getAllAccounts();
                if (accounts.length) {
                    this.msAccount = accounts[0];
                    await this.msAcquireToken();
                }
            }
        } catch (e) {
            console.error('MSAL handleRedirectPromise error', e);
            if (e && e.message && e.message.includes('AADSTS9002326')) {
                alert("Azure Configuration Error:\n\nCross-origin token redemption is blocked because your Microsoft Client ID is configured as a 'Web' application.\n\nPlease go to Microsoft Entra ID (Azure Portal) -> App Registrations -> Authentication, and add a 'Single-page application' (SPA) platform.");
            }
        }
    }

    msTokenReceived(resp) {
        this.msAccessToken = resp.accessToken;
        this.msAccount = resp.account || this.msalApp.getAllAccounts()[0];
        console.log('MSAL Connected:', this.msAccount.name);
    }
// Inside DriveManager object:
async findOrCreateOneDriveFolder(folderName, parentId = null) {
    const path = parentId ? `/items/${parentId}/children` : '/root/children';
    // 1. Try to find
    const check = await fetch(`https://graph.microsoft.com/v1.0/me/drive${path}?$filter=name eq '${folderName}'`, {
        headers: { Authorization: `Bearer ${this.msAccessToken}` }
    });
    const data = await check.json();
    if (data.value && data.value.length > 0) return data.value[0];

    // 2. Create if not found
    const create = await fetch(`https://graph.microsoft.com/v1.0/me/drive${path}`, {
        method: 'POST',
        headers: { 
            Authorization: `Bearer ${this.msAccessToken}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            name: folderName,
            folder: {},
            "@microsoft.graph.conflictBehavior": "replace"
        })
    });
    return await create.json();
}
    async msAcquireToken() {
        if (!this.msalApp || !this.msAccount) return;
        const scopes = ['Files.ReadWrite', 'Sites.ReadWrite.All', 'User.Read'];
        try {
            const resp = await this.msalApp.acquireTokenSilent({ scopes, account: this.msAccount });
            this.msTokenReceived(resp);
        } catch (e) {
            console.warn('MSAL silent token acquisition failed, popping up...', e);
            try {
                const resp = await this.msalApp.acquireTokenPopup({ scopes });
                this.msTokenReceived(resp);
            } catch (popupErr) {
                console.error("Popup interaction failed:", popupErr);
            }
        }
    }

    async msSignIn() {
        if (!this.config.msClientId) throw new Error('Microsoft Client ID not configured');
        if (!this.msalApp) await this.initMSAL();
        if (this.msAccessToken) return this.msAccessToken; // Already signed in
        const scopes = ['Files.ReadWrite', 'Sites.ReadWrite.All', 'User.Read'];
        
        try {
            const resp = await this.msalApp.loginPopup({ scopes });
            this.msTokenReceived(resp);
            return this.msAccessToken;
        } catch (e) {
            if (e.errorCode === 'interaction_in_progress') {
                console.warn("MSAL Interaction already in progress.");
            } else {
                throw e;
            }
        }
    }

    // --- GOOGLE DRIVE ---
    async initGD() {
        if (!this.config.gdClientId) return;
        
        if (typeof google === 'undefined') {
            await this.loadScript('https://accounts.google.com/gsi/client');
        }
        
        return new Promise((resolve) => {
            this.gdTokenClient = google.accounts.oauth2.initTokenClient({
                client_id: this.config.gdClientId,
                scope: 'https://www.googleapis.com/auth/drive.file https://www.googleapis.com/auth/drive.readonly',
                callback: (resp) => {
                    if (resp.error) {
                        console.error('Google Auth Error:', resp.error);
                        return;
                    }
                    this.gdToken = resp.access_token;
                    this.gdTokenExpiry = Date.now() + (resp.expires_in * 1000);
                    console.log('Google Drive Connected');
                    resolve(resp);
                }
            });
        });
    }

    async gdSignIn() {
        if (!this.config.gdClientId) throw new Error('Google Client ID not configured');
        if (!this.gdTokenClient) await this.initGD();
        if (this.gdToken && Date.now() < this.gdTokenExpiry) return this.gdToken;
        return this.gdTokenClient.requestAccessToken({ prompt: 'consent' });
    }

    // --- UTILS ---
    loadScript(src) {
        return new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src;
            s.onload = resolve;
            s.onerror = reject;
            document.head.appendChild(s);
        });
    }

    async initGoogleDrive() { return this.gdSignIn(); }
    async initOneDrive() { return this.msSignIn(); }

    // --- FOLDER OPERATIONS ---
    async createGoogleFolder(name, parentId) {
        if (!this.gdToken) await this.gdSignIn();
        const resp = await fetch('https://www.googleapis.com/drive/v3/files', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.gdToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: name,
                mimeType: 'application/vnd.google-apps.folder',
                parents: parentId ? [parentId] : []
            })
        });
        if (!resp.ok) throw new Error('Google Drive API Error: ' + await resp.text());
        return await resp.json();
    }

    async uploadGoogleDriveFile(name, mimeType, content, parentId) {
        if (!this.gdToken) await this.gdSignIn();
        
        const metadata = {
            name: name,
            parents: parentId ? [parentId] : []
        };
        
        const boundary = '-------314159265358979323846';
        const delimiter = "\r\n--" + boundary + "\r\n";
        const close_delim = "\r\n--" + boundary + "--";

        let multipartRequestBody;
        if (typeof content === 'string' && !content.startsWith('data:')) {
            multipartRequestBody =
                delimiter +
                'Content-Type: application/json\r\n\r\n' +
                JSON.stringify(metadata) +
                delimiter +
                'Content-Type: ' + (mimeType || 'text/plain') + '\r\n\r\n' +
                content +
                close_delim;
        } else {
            const base64Str = content.split(',')[1] || content;
            multipartRequestBody =
                delimiter +
                'Content-Type: application/json\r\n\r\n' +
                JSON.stringify(metadata) +
                delimiter +
                'Content-Type: ' + mimeType + '\r\n' +
                'Content-Transfer-Encoding: base64\r\n\r\n' +
                base64Str +
                close_delim;
        }

        const resp = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.gdToken}`,
                'Content-Type': `multipart/related; boundary=${boundary}`
            },
            body: multipartRequestBody
        });
        
        if (!resp.ok) throw new Error('Google Drive API Error (Upload): ' + await resp.text());
        return await resp.json();
    }
// --- FOLDER OPERATIONS ---
    // NEW: Find existing Google Drive folder
    async findGoogleFolder(name, parentId) {
        if (!this.gdToken) await this.gdSignIn();
        const safeName = name.replace(/'/g, "\\'");
        const q = `mimeType='application/vnd.google-apps.folder' and name='${safeName}' and '${parentId}' in parents and trashed=false`;
        const resp = await fetch(`https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=files(id,name)`, {
            headers: { 'Authorization': `Bearer ${this.gdToken}` }
        });
        if (!resp.ok) throw new Error('Google Drive API Error (Find): ' + await resp.text());
        const data = await resp.json();
        return data.files && data.files.length > 0 ? data.files[0] : null;
    }

    // NEW: Find or create Google Drive folder
    async findOrCreateGoogleFolder(name, parentId) {
        const existing = await this.findGoogleFolder(name, parentId);
        if (existing) return existing;
        return await this.createGoogleFolder(name, parentId);
    }
    async createOneDriveFolder(name, parentPathOrId) {
        if (!this.msAccessToken) await this.msAcquireToken();
        const url = parentPathOrId.startsWith('01') // Likely an ID
            ? `https://graph.microsoft.com/v1.0/me/drive/items/${parentPathOrId}/children`
            : `https://graph.microsoft.com/v1.0/me/drive/root:/${parentPathOrId}:/children`;
            
        const resp = await fetch(url, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${this.msAccessToken}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: name,
                folder: {},
                "@microsoft.graph.conflictBehavior": "rename"
            })
        });
        if (!resp.ok) throw new Error('OneDrive API Error: ' + await resp.text());
        return await resp.json();
    }

    async uploadOneDriveFile(name, mimeType, content, parentId) {
        if (!this.msAccessToken) await this.msAcquireToken();
        const url = parentId 
            ? `https://graph.microsoft.com/v1.0/me/drive/items/${parentId}:/${encodeURIComponent(name)}:/content`
            : `https://graph.microsoft.com/v1.0/me/drive/root:/${encodeURIComponent(name)}:/content`;

        let fetchBody;
        if (typeof content === 'string' && !content.startsWith('data:')) {
            fetchBody = content; // JSON strings, text files, etc.
        } else {
            // Need to convert Base64 Data URL to Blob for binary upload
            const response = await fetch(content);
            fetchBody = await response.blob(); 
        }

        const resp = await fetch(url, {
            method: 'PUT',
            headers: {
                'Authorization': `Bearer ${this.msAccessToken}`,
                'Content-Type': mimeType || 'application/octet-stream'
            },
            body: fetchBody
        });
        
        if (!resp.ok) throw new Error('OneDrive API Error (Upload): ' + await resp.text());
        return await resp.json();
    }

    // --- ERP HIERARCHY INITIALIZATION ---
    async initializeProjectHierarchy(project) {
        const googleRootId = this.config.gdRootId;
        const oneDriveSitePath = this.config.msSite || 'Documents';

        if (!googleRootId) throw new Error('Google Drive Root ID not configured in Tools.');

        const projectFolderName = `${project.jobNo}_${project.projectDescription || project.clientName}`.replace(/[/\\?%*:|"<>]/g, '-');
        
        // 1. Create Main Project Folder in Google Drive (under 01_MAIN_PROJECTS logic)
        // We look for 01_MAIN_PROJECTS ID under googleRootId if it exists, otherwise use googleRootId
        const mainFolder = await this.createGoogleFolder(projectFolderName, googleRootId);
        
        // 2. Create standardized subfolders RECURSIVELY for Google Drive
        const gHierarchy = window.ERP_HIERARCHY?.GOOGLE_DRIVE?.['01_MAIN_PROJECTS']?.subFolders || {};
        await this.createHierarchyRecursive(mainFolder.id, gHierarchy, 'gd');

        // 3. Create OneDrive Folder and Hierarchy
        let odResults = null;
        try {
            const odRoot = await this.createOneDriveFolder(projectFolderName, oneDriveSitePath);
            const odHierarchy = window.ERP_HIERARCHY?.ONE_DRIVE?.['05_SITE_MANAGEMENT']?.subFolders || {};
            await this.createHierarchyRecursive(odRoot.id, odHierarchy, 'od');
            odResults = odRoot;
        } catch (e) {
            console.warn("OneDrive hierarchy creation failed:", e);
        }

        return { google: mainFolder, oneDrive: odResults };
    }

    async createHierarchyRecursive(parentId, hierarchy, provider) {
        for (const [name, config] of Object.entries(hierarchy)) {
            let folder;
            if (provider === 'gd') {
                folder = await this.createGoogleFolder(name, parentId);
            } else {
                folder = await this.createOneDriveFolder(name, parentId);
            }

            if (config.subFolders) {
                const subHierarchy = Array.isArray(config.subFolders) 
                    ? config.subFolders.reduce((acc, n) => ({ ...acc, [n]: {} }), {})
                    : config.subFolders;
                await this.createHierarchyRecursive(folder.id, subHierarchy, provider);
            }
        }
    }
}

export { DriveManager };
window.DriveManager = new DriveManager();
