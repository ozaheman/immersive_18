/**
 * Raw Backup/Restore System
 * Safely exports and imports all localStorage and IndexedDB data as a JSON file, allowing full system reverts.
 */
document.addEventListener('DOMContentLoaded', () => {
    // Inject the buttons immediately adjacent to the existing XML exports if they exist
    const optionsMenu = document.getElementById('more-actions-menu');
    if (optionsMenu) {
        
        // Ensure buttons exist in index.html (they are added via multi_replace in index.html)
        const exportBtn = document.getElementById('raw-export-btn');
        const importBtn = document.getElementById('raw-import-btn');
        const fileInput = document.getElementById('raw-json-file-input');

        if (exportBtn) {
            exportBtn.addEventListener('click', exportRawBackup);
        }

        if (importBtn && fileInput) {
            importBtn.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', (e) => {
                if (e.target.files.length > 0) {
                    importRawBackup(e.target.files[0]);
                    e.target.value = ''; // reset
                }
            });
        }
    }
});

async function exportRawBackup() {
    if (!confirm("This will generate a complete RAW JSON dump of all local data (Projects, Settings, Tasks, HR, etc). Proceed?")) return;
    
    document.getElementById('raw-export-btn').textContent = 'Gathering...';

    try {
        const backup = {
            timestamp: new Date().toISOString(),
            version: '20-IMM',
            localStorage: {},
            indexedDB: {}
        };

        // 1. Export localStorage
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            backup.localStorage[key] = localStorage.getItem(key);
        }

        // 2. Export IndexedDB
        if (window.DB && window.DB.STORES) {
            for (const storeKey in window.DB.STORES) {
                const storeName = window.DB.STORES[storeKey];
                try {
                    const data = await window.DB.getAll(storeName);
                    backup.indexedDB[storeName] = data;
                } catch (e) {
                    console.error("Backup failed for store: " + storeName, e);
                }
            }
        }

        // 3. Trigger Download
        const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Immersive_RAW_Backup_${backup.timestamp.replace(/:/g, '-').split('.')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } catch (e) {
        alert("Export failed: " + e.message);
    } finally {
        document.getElementById('raw-export-btn').textContent = 'Export Backup (JSON)';
    }
}

async function importRawBackup(file) {
    if (!file) return;

    try {
        const text = await file.text();
        const backup = JSON.parse(text);

        if (!backup.localStorage || !backup.indexedDB) {
            throw new Error("Invalid RAW backup file format.");
        }

        if (!confirm("⚠️ SEVERE WARNING ⚠️\n\nThis action will COMPLETELY WIPE ALL CURRENT DATA and replace it exactly with the backup file.\n\nAre you absolutely sure you want to revert your project?")) {
            return;
        }

        document.getElementById('raw-import-btn').textContent = 'Restoring...';

        // 1. Restore localStorage
        localStorage.clear();
        for (const key in backup.localStorage) {
            localStorage.setItem(key, backup.localStorage[key]);
        }

        // 2. Restore IndexedDB using exact PUTs to preserve ID keys
        if (window.DB && window.DB.STORES) {
            const db = await window.DB.getDb();
            
            for (const storeKey in window.DB.STORES) {
                const storeName = window.DB.STORES[storeKey];
                const dump = backup.indexedDB[storeName];
                
                if (dump) {
                    // Clear the store first
                    await window.DB.clear(storeName);
                    
                    if (dump.length > 0) {
                        const tx = db.transaction(storeName, 'readwrite');
                        const store = tx.objectStore(storeName);
                        
                        dump.forEach(item => {
                            store.put(item); 
                        });
                        
                        await new Promise((resolve, reject) => {
                            tx.oncomplete = resolve;
                            tx.onerror = reject;
                        });
                    }
                }
            }
        }

        alert("System Successfully Reverted! The page will now reload to apply the data.");
        window.location.reload();

    } catch (e) {
        document.getElementById('raw-import-btn').textContent = 'Restore Backup (JSON)';
        alert("Restore failed: " + e.message);
    }
}
