export async function runMiniSync() {
    if (!window.DriveManager) {
        alert("Drive manager not loaded. Cannot sync.");
        return;
    }
    
    // Check auth
    if (!window.DriveManager.gdToken) {
        try {
            await window.DriveManager.gdSignIn();
        } catch(e) {
            alert("Sign in failed: " + e.message);
            return;
        }
    }

    const btn = document.getElementById('gdrive-sync-btn');
    if (btn) btn.disabled = true;

    const p = document.createElement('div');
    p.style.cssText = "position:fixed;bottom:20px;right:20px;background:#2c3e50;color:#fff;padding:15px;border-radius:8px;z-index:99999;box-shadow:0 4px 15px rgba(0,0,0,0.3);font-family:sans-serif;font-size:14px;";
    p.innerText = "Syncing data to Google Drive...";
    document.body.appendChild(p);

    try {
        const rootId = window.DriveManager.config.gdRootId;
        
        let processed = 0;
        
        // 1. Sync tasks (Scrum Board Data)
        if (window.DB && window.DB.getScrumBoardData) {
            try {
                const scrumBoard = await DB.getScrumBoardData();
                const scrumJson = JSON.stringify(scrumBoard, null, 2);
                p.innerText = "Syncing Tasks Data...";
                await window.DriveManager.uploadGoogleDriveFile('Design_Center_Tasks_Backup.json', 'application/json', scrumJson, rootId);
                processed++;
            } catch(e) { console.warn("Failed to sync tasks", e); }
        }

        // 2. Sync HR documents
        if (window.DB && window.DB.getAllHRDocuments) {
            try {
                p.innerText = "Syncing HR Documents...";
                const hrDocs = await DB.getAllHRDocuments();
                const hrFolder = await window.DriveManager.findOrCreateGoogleFolder('02_HR_MANAGEMENT', rootId);
                
                const getMimeType = (url, fallback) => {
                    if (url && url.startsWith('data:')) return url.split(';')[0].split(':')[1];
                    return fallback;
                };

                for (const doc of hrDocs) {
                    if (!doc.fileUrl) continue;
                    const mimeType = getMimeType(doc.fileUrl, doc.fileType || 'application/pdf');
                    const fileName = doc.fileName || `HR_Doc_${doc.description || doc.category}.pdf`;
                    await window.DriveManager.uploadGoogleDriveFile(fileName, mimeType, doc.fileUrl, hrFolder.id);
                    processed++;
                }
            } catch(e) { console.warn("Failed to sync HR Docs", e); }
        }

        p.innerText = "Sync Configuration and Uploads Completed! (" + processed + " files synced)";
        setTimeout(() => p.remove(), 4000);
    } catch(err) {
        p.innerText = "Sync Error: " + err.message;
        setTimeout(() => p.remove(), 6000);
    } finally {
        if (btn) btn.disabled = false;
    }
}

window.runMiniSync = runMiniSync;
