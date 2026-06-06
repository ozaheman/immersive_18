//--- START OF FILE js/database.js ---

/**
 * @module DB
 * A self-contained module for all IndexedDB operations.
 * Explicitly attached to window to support both module and non-module contexts.
 */
(function () {
    if (window.DB) return; // Prevent multiple initializations from resetting internal 'db' state

    let db;
    let initPromise = null;
    const DB_NAME = 'UrbanAxisUnifiedDB';
    const DB_VERSION = 12;

    const STORES = {
        PROJECTS: 'projects',
        SITE_DATA: 'siteData',
        FILES: 'files',
        HR_DATA: 'hrData',
        SETTINGS: 'settings',
        OFFICE_EXPENSES: 'officeExpenses',
        FINANCIAL_TEMPLATES: 'financialTemplates',
        HOLIDAYS: 'holidays',
        STAFF_LEAVES: 'staffLeaves',
        DESIGN_SCRUM: 'designScrum',
        BULLETIN: 'bulletin',
        VENDORS: 'vendors',
        REFERRAL_ACCOUNTS: 'referralAccounts',
        OTHER_ACCOUNTS: 'otherAccounts',
        ASSETS: 'assets',
        LETTER_DRAFTS: 'letterDrafts',
        SENT_LETTERS: 'sentLetters',
        RECIPIENT_HISTORY: 'recipientHistory',
        OFFER_LETTERS: 'offerLetters',
        HR_DOCUMENTS: 'hrDocuments'
    };

    function init() {
        if (initPromise) return initPromise;
        initPromise = new Promise((resolve, reject) => {
            console.log(`Opening database ${DB_NAME} version ${DB_VERSION}...`);
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = (event) => {
                console.error("Database error:", event.target.error);
                reject(event.target.error);
            };

            request.onupgradeneeded = (event) => {
                db = event.target.result;
                const createStore = (name, options, indices = []) => {
                    if (!db.objectStoreNames.contains(name)) {
                        const store = db.createObjectStore(name, options);
                        indices.forEach(index => {
                            store.createIndex(index.name, index.keyPath, { unique: index.unique });
                        });
                    }
                };

                createStore(STORES.PROJECTS, { keyPath: 'jobNo' });
                createStore(STORES.SITE_DATA, { keyPath: 'jobNo' });
                createStore(STORES.FILES, { keyPath: 'id', autoIncrement: true }, [
                    { name: 'jobNo_source', keyPath: ['jobNo', 'source'], unique: false },
                    { name: 'jobNo_subCategory', keyPath: ['jobNo', 'subCategory'], unique: false }
                ]);
                createStore(STORES.HR_DATA, { keyPath: 'id', autoIncrement: true });
                createStore(STORES.SETTINGS, { keyPath: 'id' });
                createStore(STORES.OFFICE_EXPENSES, { keyPath: 'id', autoIncrement: true });
                createStore(STORES.FINANCIAL_TEMPLATES, { keyPath: 'id' });
                createStore(STORES.HOLIDAYS, { keyPath: 'id', autoIncrement: true }, [
                    { name: 'by_country_year', keyPath: ['countryCode', 'year'], unique: false }
                ]);
                createStore(STORES.STAFF_LEAVES, { keyPath: 'id', autoIncrement: true });
                createStore(STORES.DESIGN_SCRUM, { keyPath: 'jobNo' });
                createStore(STORES.BULLETIN, { keyPath: 'id', autoIncrement: true });
                createStore(STORES.VENDORS, { keyPath: 'id', autoIncrement: true });
                createStore(STORES.REFERRAL_ACCOUNTS, { keyPath: 'id', autoIncrement: true });
                createStore(STORES.OTHER_ACCOUNTS, { keyPath: 'id', autoIncrement: true });
                createStore(STORES.ASSETS, { keyPath: 'id', autoIncrement: true });
                createStore(STORES.LETTER_DRAFTS, { keyPath: 'id', autoIncrement: true });
                createStore(STORES.SENT_LETTERS, { keyPath: 'id', autoIncrement: true });
                createStore(STORES.RECIPIENT_HISTORY, { keyPath: 'id', autoIncrement: true }, [
                    { name: 'by_name', keyPath: 'name', unique: true }
                ]);
                createStore(STORES.OFFER_LETTERS, { keyPath: 'id', autoIncrement: true });
                createStore(STORES.HR_DOCUMENTS, { keyPath: 'id', autoIncrement: true });
            };

            request.onsuccess = async (event) => {
                db = event.target.result;
                // If Financial Data exists globally, seed it
                if (typeof window.FINANCIAL_DATA !== 'undefined') {
                    await seedFinancialTemplates();
                }
                resolve();
            };
        });
        return initPromise;
    }

    async function seedFinancialTemplates() {
        if (!db) return;
        const tx = db.transaction(STORES.FINANCIAL_TEMPLATES, 'readonly');
        const store = tx.objectStore(STORES.FINANCIAL_TEMPLATES);
        const countReq = store.count();
        const count = await new Promise(resolve => countReq.onsuccess = () => resolve(countReq.result));

        if (count === 0 && window.FINANCIAL_DATA) {
            const writeTx = db.transaction(STORES.FINANCIAL_TEMPLATES, 'readwrite');
            const writeStore = writeTx.objectStore(STORES.FINANCIAL_TEMPLATES);
            for (const key in window.FINANCIAL_DATA) {
                writeStore.put({ id: key, data: window.FINANCIAL_DATA[key] });
            }
            return new Promise(resolve => writeTx.oncomplete = resolve);
        }
    }

    async function makeRequest(storeName, mode, action) {
        await init();
        return new Promise((resolve, reject) => {
            if (!db) return reject("Database not initialized after initialization attempt.");
            if (!db.objectStoreNames.contains(storeName)) {
                console.error(`Object store '${storeName}' not found.`);
                return resolve([]);
            }
            const transaction = db.transaction(storeName, mode);
            const store = transaction.objectStore(storeName);
            const request = action(store);
            request.onerror = (event) => reject(event.target.error);
            request.onsuccess = (event) => resolve(event.target.result);
        });
    }

    // --- HELPER: Safely convert unknown inputs to Array ---
    function safeArray(val) {
        if (!val) return [];
        if (Array.isArray(val)) return val;
        // Handle XML parser converting single items to object wrapper { item: {...} }
        if (typeof val === 'object' && val.item) {
            return Array.isArray(val.item) ? val.item : [val.item];
        }
        // Fallback wrap in array
        return [val];
    }

    // --- HELPER: Collaborative List Merging ---
    // Merges two arrays of objects based on a unique key (e.g., 'id').
    function mergeLists(existingList, incomingList, uniqueKey = 'id') {
        const mergedMap = new Map();
        const eList = safeArray(existingList);
        const iList = safeArray(incomingList);

        // 1. Add existing items to map
        eList.forEach(item => {
            if (item && item[uniqueKey] !== undefined) mergedMap.set(String(item[uniqueKey]), item);
        });

        // 2. Merge incoming items (Overwrite existing if ID matches, implies newer data from import)
        iList.forEach(item => {
            if (item && item[uniqueKey] !== undefined) mergedMap.set(String(item[uniqueKey]), item);
        });

        return Array.from(mergedMap.values());
    }

    // --- HELPER: Merge Files ---
    // Avoids duplication by checking Name + Category + Source
    async function mergeFiles(jobNo, source, incomingFiles) {
        const iFiles = safeArray(incomingFiles);
        if (iFiles.length === 0) return;

        // Get existing files
        const existingFiles = await publicAPI.getFiles(jobNo, source);
        const transaction = db.transaction(STORES.FILES, 'readwrite');
        const store = transaction.objectStore(STORES.FILES);

        for (const file of iFiles) {
            if (!file || !file.name) continue;
            // Check if this specific file already exists
            const exists = existingFiles.some(ex =>
                ex.name === file.name &&
                ex.category === file.category &&
                ex.subCategory === file.subCategory
            );

            if (!exists) {
                store.add({
                    jobNo: jobNo,
                    source: source,
                    category: file.category || null,
                    subCategory: file.subCategory || null,
                    name: file.name,
                    fileType: file.type || file.fileType,
                    dataUrl: file.data || file.dataUrl,
                    expiryDate: file.expiryDate || null,
                    timestamp: new Date().toISOString()
                });
            }
        }
    }

    // --- Public API Object ---
    const publicAPI = {
        init,
        STORES, // Expose store names for external use if needed

        // --- Generic CRUD Methods ---
        get: (storeName, key) => {
            if (key === null || typeof key === 'undefined' || key === '') {
                console.warn(`[DB] Attempted to get from '${storeName}' with invalid key:`, key);
                return Promise.resolve(null);
            }
            return makeRequest(storeName, 'readonly', store => store.get(key));
        },
        getAll: (storeName) => makeRequest(storeName, 'readonly', store => store.getAll()),
        put: (storeName, data) => makeRequest(storeName, 'readwrite', store => {
            data.lastSync = new Date().toISOString();
            const kp = store.keyPath;
            if (kp && (data[kp] === null || data[kp] === undefined)) {
                delete data[kp];
            }
            const request = store.put(data);
            if (window.ApiService) window.ApiService.syncToCloud(storeName, 'put', data);
            return request;
        }),
        add: (storeName, data) => makeRequest(storeName, 'readwrite', store => {
            data.lastSync = new Date().toISOString();
            const kp = store.keyPath;
            if (kp && (data[kp] === null || data[kp] === undefined)) {
                delete data[kp];
            }
            const request = store.add(data);
            if (window.ApiService) window.ApiService.syncToCloud(storeName, 'add', data);
            return request;
        }),
        delete: (storeName, key) => makeRequest(storeName, 'readwrite', store => {
            const request = store.delete(key);
            if (window.ApiService) window.ApiService.syncToCloud(storeName, 'delete', null, key);
            return request;
        }),
        clear: (storeName) => makeRequest(storeName, 'readwrite', store => store.clear()),
        getDb: async () => {
            await init();
            return db;
        },

        // --- Project Methods ---
        getProject: (jobNo) => publicAPI.get(STORES.PROJECTS, jobNo),
        getAllProjects: () => publicAPI.getAll(STORES.PROJECTS),
        putProject: (projectData) => publicAPI.put(STORES.PROJECTS, projectData),
        deleteProject: async (jobNo) => {
            if (!jobNo) return;
            await init();
            const tx = db.transaction([STORES.PROJECTS, STORES.SITE_DATA, STORES.DESIGN_SCRUM, STORES.FILES], 'readwrite');
            
            // Delete from direct stores
            tx.objectStore(STORES.PROJECTS).delete(jobNo);
            tx.objectStore(STORES.SITE_DATA).delete(jobNo);
            tx.objectStore(STORES.DESIGN_SCRUM).delete(jobNo);
            
            // Delete from files store (using index)
            const fileStore = tx.objectStore(STORES.FILES);
            const fileIndex = fileStore.index('jobNo_source');
            const fileRange = IDBKeyRange.bound([jobNo], [jobNo, []]);
            let cursorRequest = fileIndex.openCursor(fileRange);
            
            cursorRequest.onsuccess = (e) => {
                const cursor = e.target.result;
                if (cursor) {
                    fileStore.delete(cursor.primaryKey);
                    cursor.continue();
                }
            };

            return new Promise((resolve, reject) => {
                tx.oncomplete = resolve;
                tx.onerror = () => reject(tx.error);
            });
        },
        deleteInvoices: async (jobNo, indices) => {
            const project = await publicAPI.get(STORES.PROJECTS, jobNo);
            if (!project || !project.invoices) return;
            
            project.invoices = project.invoices.filter((_, idx) => !indices.includes(idx));
            return publicAPI.putProject(project);
        },

        findOrphanedEntities: async () => {
            await init();
            const projects = await publicAPI.getAll(STORES.PROJECTS);
            const existingJobNos = new Set(projects.map(p => p.jobNo));
            const orphans = [];

            const storesToCheck = [STORES.SITE_DATA, STORES.DESIGN_SCRUM, STORES.FILES];
            for (const storeName of storesToCheck) {
                const storeData = await publicAPI.getAll(storeName);
                storeData.forEach(item => {
                    const jobNo = item.jobNo || item.projectJobNo; 
                    if (jobNo && !existingJobNos.has(jobNo)) {
                        orphans.push({ 
                            store: storeName, 
                            key: item.id || item.jobNo, 
                            display: `${storeName}: ${jobNo} (ID: ${item.id || 'N/A'})` 
                        });
                    }
                });
            }
            return orphans;
        },

        purgeEntities: async (entities) => {
            await init();
            for (const entity of entities) {
                await publicAPI.delete(entity.store, entity.key);
            }
        },

        // --- Settings Methods ---
        getSetting: (id) => publicAPI.get(STORES.SETTINGS, id),
        putSetting: (data) => publicAPI.put(STORES.SETTINGS, data),

        // --- Verification Methods ---
        verifyMasterLogin: async (role, inputPassword, inputUsername) => {
            return await publicAPI.verifyPassword(role, inputPassword, inputUsername);
        },
        verifyPassword: async (role, inputPassword, inputUsername) => {
            const standardizedRole = (role || '').toLowerCase().replace(/\s+/g, '');
            const defaultPasswords = {
                'site': 'site_eng@12345',
                'siteeng': 'site_eng@12345',
                'arch': 'arch@12345',
                'str': 'str@12345',
                'mep': 'mep@12345',
                'pm': 'pm@12345',
                'dft': 'dft@12345',
                'contractor': 'contractor@12345',
                'client': 'client@12345',
                'hr': 'hr_management',
                'admin': 'admin@12345',
                'proc': 'proc@12345',
                'design': 'design@12345'
            };

            if (inputUsername) {
                console.log(`[Auth] Attempt: Role=${role}, User=${inputUsername}`);
            }

            try {
                const settings = await publicAPI.get(STORES.SETTINGS, 'access_control');
                if (settings && settings.passwords && settings.passwords[standardizedRole]) {
                    return settings.passwords[standardizedRole] === inputPassword;
                }
            } catch (e) {
                console.error("Password verification error (Settings lookup failed):", e);
            }

            const defaultPass = defaultPasswords[standardizedRole];
            return inputPassword === defaultPass || inputPassword === 'admin@12345';
        },

        // --- Site Data Methods ---
        getSiteData: (jobNo) => publicAPI.get(STORES.SITE_DATA, jobNo),
        getAllSiteData: () => publicAPI.getAll(STORES.SITE_DATA),
        putSiteData: (data) => publicAPI.put(STORES.SITE_DATA, data),

        // --- HR & Expense Methods ---
        getAllHRData: () => publicAPI.getAll(STORES.HR_DATA),
        addHRData: (data) => publicAPI.add(STORES.HR_DATA, data),
        putHRData: (data) => publicAPI.put(STORES.HR_DATA, data),
        deleteHRData: (id) => publicAPI.delete(STORES.HR_DATA, id),
        
        getAllHRDocuments: () => publicAPI.getAll(STORES.HR_DOCUMENTS),
        addHRDocument: (data) => publicAPI.add(STORES.HR_DOCUMENTS, data),
        putHRDocument: (data) => publicAPI.put(STORES.HR_DOCUMENTS, data),
        deleteHRDocument: (id) => publicAPI.delete(STORES.HR_DOCUMENTS, id),

        getOfficeExpenses: () => publicAPI.getAll(STORES.OFFICE_EXPENSES),
        addOfficeExpense: (data) => publicAPI.add(STORES.OFFICE_EXPENSES, data),

        getAllReferralAccounts: () => publicAPI.getAll(STORES.REFERRAL_ACCOUNTS),
        addReferralAccount: (data) => publicAPI.add(STORES.REFERRAL_ACCOUNTS, data),
        deleteReferralAccount: (id) => publicAPI.delete(STORES.REFERRAL_ACCOUNTS, id),

        getAllOtherAccounts: () => publicAPI.getAll(STORES.OTHER_ACCOUNTS),
        addOtherAccount: (data) => publicAPI.add(STORES.OTHER_ACCOUNTS, data),
        deleteOtherAccount: (id) => publicAPI.delete(STORES.OTHER_ACCOUNTS, id),

        // --- Financial Template Methods ---
        getAllAssets: () => publicAPI.getAll(STORES.ASSETS),
        addAsset: (data) => publicAPI.add(STORES.ASSETS, data),
        putAsset: (data) => publicAPI.put(STORES.ASSETS, data),
        deleteAsset: (id) => publicAPI.delete(STORES.ASSETS, id),
        getFinancialTemplate: (id) => publicAPI.get(STORES.FINANCIAL_TEMPLATES, id),

        // --- Scrum Methods ---
        getScrumData: (jobNo) => publicAPI.get(STORES.DESIGN_SCRUM, jobNo),
        getAllScrumData: () => publicAPI.getAll(STORES.DESIGN_SCRUM),
        putScrumData: (data) => publicAPI.put(STORES.DESIGN_SCRUM, data),

        // --- Letter Management Methods ---
        getAllLetterDrafts: () => publicAPI.getAll(STORES.LETTER_DRAFTS),
        putLetterDraft: (data) => publicAPI.put(STORES.LETTER_DRAFTS, data),
        deleteLetterDraft: (id) => publicAPI.delete(STORES.LETTER_DRAFTS, id),

        getAllSentLetters: () => publicAPI.getAll(STORES.SENT_LETTERS),
        addSentLetter: (data) => publicAPI.add(STORES.SENT_LETTERS, data),
        deleteSentLetter: (id) => publicAPI.delete(STORES.SENT_LETTERS, id),

        // --- Offer Letter Methods ---
        getAllOfferLetters: () => publicAPI.getAll(STORES.OFFER_LETTERS),
        putOfferLetter: (data) => publicAPI.put(STORES.OFFER_LETTERS, data),
        deleteOfferLetter: (id) => publicAPI.delete(STORES.OFFER_LETTERS, id),

        // --- Recipient History Methods ---
        getRecentRecipients: async (limit = 20) => {
            const rx = await publicAPI.getAll(STORES.RECIPIENT_HISTORY);
            return rx.sort((a, b) => new Date(b.lastUsed) - new Date(a.lastUsed)).slice(0, limit);
        },
        addRecentRecipient: async (recipient) => {
            await init();
            if (!recipient.name) return;
            const tx = db.transaction(STORES.RECIPIENT_HISTORY, 'readwrite');
            const store = tx.objectStore(STORES.RECIPIENT_HISTORY);
            const index = store.index('by_name');
            const request = index.get(recipient.name);

            return new Promise((resolve) => {
                request.onsuccess = (e) => {
                    const existing = e.target.result;
                    const data = existing ? { ...existing, ...recipient } : recipient;
                    data.lastUsed = new Date().toISOString();
                    store.put(data);
                    resolve();
                };
            });
        },

        getScrumBoardData: async (jobNo) => {
            const staffList = await publicAPI.getAll(STORES.HR_DATA);
            const staffMap = new Map(staffList.map(s => [s.id, s.name]));

            const addAssigneeName = (task) => ({
                ...task,
                assigneeName: task.assigneeId ? (staffMap.get(task.assigneeId) || 'Unassigned') : 'Unassigned'
            });

            if (jobNo) {
                const scrumData = await publicAPI.get(STORES.DESIGN_SCRUM, jobNo);
                if (scrumData && scrumData.tasks) {
                    scrumData.tasks = safeArray(scrumData.tasks).map(addAssigneeName);
                }
                return { staff: staffList, scrumData: scrumData || { jobNo, tasks: [] } };
            } else {
                const allScrumData = await publicAPI.getAll(STORES.DESIGN_SCRUM);
                const cumulativeTasks = allScrumData.flatMap(projectScrum => {
                    if (projectScrum && projectScrum.tasks) {
                        return safeArray(projectScrum.tasks).map(task => ({
                            ...addAssigneeName(task),
                            jobNo: projectScrum.jobNo
                        }));
                    }
                    return [];
                });

                const cumulativeScrumData = {
                    jobNo: 'All Projects',
                    tasks: cumulativeTasks
                };

                return { staff: staffList, scrumData: cumulativeScrumData };
            }
        },

        createScrumTaskFromSiteEvent: async (jobNo, { name, department, plannedDuration = 7, status = 'To Do', relatedRfiId = null }) => {
            if (!jobNo || !name || !department) {
                console.error("Missing required data for Scrum task creation.");
                return;
            }
            let scrumData = await publicAPI.getScrumData(jobNo);
            if (!scrumData) {
                scrumData = { jobNo, tasks: [] };
            }

            scrumData.tasks = safeArray(scrumData.tasks);
            const maxId = scrumData.tasks.reduce((max, task) => Math.max(max, task.id), 999);
            const today = new Date();
            const dueDate = new Date(new Date().setDate(today.getDate() + plannedDuration)).toISOString().split('T')[0];
            const newTask = {
                id: maxId + 1,
                name: name,
                status: status,
                department: department,
                plannedDuration: plannedDuration,
                dueDate: dueDate,
                assigneeId: null,
                dateAdded: new Date().toISOString().split('T')[0],
                relatedRfiId: relatedRfiId
            };

            scrumData.tasks.push(newTask);
            await publicAPI.putScrumData(scrumData);
            console.log(`Scrum task created for ${jobNo}: "${name}"`);

            if (window.App && window.App.Bulletin) {
                window.App.Bulletin.log('Task Auto-Generated', `New task "<strong>${name}</strong>" created for project <strong>${jobNo}</strong>.`);
            }
        },

        // --- Bulletin Methods ---
        addBulletinItem: (item) => publicAPI.add(STORES.BULLETIN, item),
        getBulletinItems: (limit = 50) => {
            return makeRequest(STORES.BULLETIN, 'readonly', store => store.getAll()).then(items => {
                return items.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, limit);
            });
        },

        // --- Holiday Methods ---
        getHolidays: (countryCode, year) => makeRequest(STORES.HOLIDAYS, 'readonly', store => store.index('by_country_year').getAll([countryCode, year])),
        addHolidays: async (holidays, countryCode, year) => {
            await init();
            return new Promise((resolve, reject) => {
                const transaction = db.transaction(STORES.HOLIDAYS, 'readwrite');
                const store = transaction.objectStore(STORES.HOLIDAYS);
                safeArray(holidays).forEach(h => store.add({ ...h, countryCode, year }));
                transaction.oncomplete = resolve;
                transaction.onerror = reject;
            });
        },
        getAllHolidays: () => publicAPI.getAll(STORES.HOLIDAYS),

        // --- Unified File Methods ---
        addFile: (fileData) => publicAPI.add(STORES.FILES, fileData),
        deleteFile: (id) => publicAPI.delete(STORES.FILES, id),
        getFileById: (id) => publicAPI.get(STORES.FILES, id),
        updateFile: (fileData) => publicAPI.put(STORES.FILES, fileData),
        putFile: (fileData) => publicAPI.put(STORES.FILES, fileData),
        getFiles: (jobNo, source) => {
            if (jobNo === null || typeof jobNo === 'undefined') {
                return makeRequest(STORES.FILES, 'readonly', store => store.getAll())
                    .then(allFiles => allFiles.filter(file => file.source === source));
            }
            
            if (source === null || typeof source === 'undefined') {
                return makeRequest(STORES.FILES, 'readonly', store => {
                    const index = store.index('jobNo_source');
                    const range = IDBKeyRange.bound([jobNo], [jobNo, []]);
                    return index.getAll(range);
                });
            }

            return makeRequest(STORES.FILES, 'readonly', store => store.index('jobNo_source').getAll([jobNo, source]));
        },
        getFilesByCategory: (jobNo, source, category) => {
            return publicAPI.getFiles(jobNo, source)
                .then(files => files.filter(file => file.category === category));
        },
        getAllFiles: () => publicAPI.getAll(STORES.FILES),
        clearFilesBySource: async (jobNo, source) => {
            await init();
            const files = await publicAPI.getFiles(jobNo, source);
            if (files.length === 0) return;
            const transaction = db.transaction(STORES.FILES, 'readwrite');
            const store = transaction.objectStore(STORES.FILES);
            files.forEach(file => store.delete(file.id));
            return new Promise(resolve => transaction.oncomplete = resolve);
        },

        // --- COLLABORATIVE PROCESSING HELPERS ---

        processProjectImport: async (project) => {
            await init();
            const { masterDocuments, scrumTasks, ...importedData } = project;

            // 1. Merge Project Details
            const existingProject = await publicAPI.getProject(importedData.jobNo);
            const mergedProject = existingProject ? { ...existingProject, ...importedData } : importedData;

            // Merge Invoices separately to ensure no data loss
            if (existingProject && existingProject.invoices) {
                mergedProject.invoices = mergeLists(existingProject.invoices, importedData.invoices, 'no');
            } else {
                mergedProject.invoices = safeArray(importedData.invoices);
            }

            await publicAPI.putProject(mergedProject);

            // 2. Merge Master Files
            const mDocs = safeArray(masterDocuments);
            if (mDocs.length > 0) {
                await mergeFiles(importedData.jobNo, 'master', mDocs);
            }

            // 3. Ensure Site Data Exists
            const existingSiteData = await publicAPI.getSiteData(importedData.jobNo);
            if (!existingSiteData) {
                const boqTemplateReq = await publicAPI.getFinancialTemplate('boq');
                const boqTemplate = boqTemplateReq ? boqTemplateReq.data : [];
                await publicAPI.putSiteData({
                    jobNo: importedData.jobNo, status: 'Pending Start', progress: 0,
                    boq: JSON.parse(JSON.stringify(boqTemplate)),
                    mom: [], paymentCertificates: [], scheduleOverrides: []
                });
            }

            // 4. Merge Scrum Tasks
            let mergedScrumTasks = safeArray(scrumTasks);
            
            if (mergedScrumTasks.length === 0) {
                const defaultScrumTasks = (typeof DESIGN_SCRUM_TEMPLATE !== 'undefined' ? DESIGN_SCRUM_TEMPLATE : []).map(task => ({
                    ...task, status: 'Up Next', assigneeId: null, dueDate: null, startDate: null,
                    completedDate: null, dateAdded: new Date().toISOString().split('T')[0]
                }));
                mergedScrumTasks = defaultScrumTasks;
            }

            const existingScrumData = await publicAPI.getScrumData(importedData.jobNo);
            if (existingScrumData && existingScrumData.tasks) {
                mergedScrumTasks = mergeLists(existingScrumData.tasks, mergedScrumTasks, 'id');
            }

            await publicAPI.putScrumData({ jobNo: importedData.jobNo, tasks: mergedScrumTasks });
        },

        processSiteUpdateImport: async (update) => {
            await init();
            const { siteFiles, ...importedSiteData } = update;

            // 1. Fetch Existing Site Data
            let existingSiteData = await publicAPI.getSiteData(update.jobNo) || { jobNo: update.jobNo };

            // 2. Merge Lists
            const mergedSiteData = { ...existingSiteData, ...importedSiteData };

            mergedSiteData.rfiLog = mergeLists(existingSiteData.rfiLog, importedSiteData.rfiLog, 'id');
            mergedSiteData.materialLog = mergeLists(existingSiteData.materialLog, importedSiteData.materialLog, 'id');
            mergedSiteData.mom = mergeLists(existingSiteData.mom, importedSiteData.mom, 'ref');
            mergedSiteData.statusLog = mergeLists(existingSiteData.statusLog, importedSiteData.statusLog, 'date');

            await publicAPI.putSiteData(mergedSiteData);

            // 3. Merge Site Files
            const sFiles = safeArray(siteFiles);
            if (sFiles.length > 0) {
                await mergeFiles(update.jobNo, 'site', sFiles);
            }

            // 4. Extract and Merge Progress & Payment Certificates to Project Level
            const projectToUpdate = await publicAPI.getProject(update.jobNo);
            if (projectToUpdate) {
                let projectUpdated = false;

                const impCerts = safeArray(importedSiteData.paymentCertificates);
                if (impCerts.length > 0) {
                    if (!projectToUpdate.paymentCertificates) projectToUpdate.paymentCertificates = [];
                    projectToUpdate.paymentCertificates = mergeLists(projectToUpdate.paymentCertificates, impCerts, 'certNo');
                    projectUpdated = true;
                }

                if (importedSiteData.progress !== undefined) {
                    projectToUpdate.projectProgress = importedSiteData.progress;
                    projectUpdated = true;
                }

                if (projectUpdated) {
                    await publicAPI.putProject(projectToUpdate);
                }
            }
        }
    };

    // EXPOSE TO WINDOW
    window.DB = publicAPI;

    // --- API SERVICE AUTO-SYNC LAYER ---
    const API_BASE_URL = 'http://localhost:8080/api';

    async function netRequest(endpoint, method = 'GET', body = null) {
        const headers = { 'Content-Type': 'application/json', 'Accept': 'application/json' };
        const config = { method, headers };
        if (body) config.body = JSON.stringify(body);

        try {
            const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
            if (!response.ok) return null;
            if (response.status === 204) return true;
            return await response.json();
        } catch (error) {
            console.error(`[CloudSync] Network Offline/Error for ${endpoint}`);
            return null;
        }
    }

    const ApiService = {
        endpoints: {
            'projects': '/projects',
            'invoices': '/finance/invoices',
            'paymentCertificates': '/finance/certificates',
            'officeExpenses': '/finance/expenses',
            'rfis': '/site/rfis',
            'schedules': '/site/schedules',
            'boqItems': '/site/boq',
            'materialApprovals': '/site/materials',
            'hrData': '/hr/staff',
            'hrDocuments': '/hr/documents',
            'sentLetters': '/hr/letters'
        },

        syncToCloud: async function (storeName, action, data, id) {
            const endpoint = this.endpoints[storeName];
            if (!endpoint) return;

            try {
                if (action === 'put' || action === 'add') {
                    await netRequest(endpoint, 'POST', data);
                } else if (action === 'delete') {
                    await netRequest(`${endpoint}/${id}`, 'DELETE');
                }
            } catch (e) {
                console.warn("[CloudSync] Background sync failed:", e);
            }
        }
    };
    window.ApiService = ApiService;

})();