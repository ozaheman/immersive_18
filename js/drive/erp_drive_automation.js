require('dotenv').config();
const { google } = require('googleapis');
const { Client } = require('@microsoft/microsoft-graph-client');
require('isomorphic-fetch'); // Required for Microsoft Graph Client in Node.js

/**
 * @module ERPDriveAutomation
 * Node.js backend module for automating Google Drive and OneDrive folder creation 
 * and hierarchy management for the ERP.
 */

// --- GOOGLE DRIVE AUTHENTICATION ---
// Expects a Service Account JSON key path in GOOGLE_APPLICATION_CREDENTIALS
const auth = new google.auth.GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/drive']
});
const drive = google.drive({ version: 'v3', auth });

// --- ONEDRIVE (MICROSOFT GRAPH) AUTHENTICATION ---
// Uses Client Credentials flow for daemon app
const msal = require('@azure/msal-node');

const msalConfig = {
    auth: {
        clientId: process.env.ONEDRIVE_CLIENT_ID,
        clientSecret: process.env.ONEDRIVE_CLIENT_SECRET,
        authority: `https://login.microsoftonline.com/${process.env.ONEDRIVE_TENANT_ID}`,
    }
};

const cca = new msal.ConfidentialClientApplication(msalConfig);

const getGraphClient = () => {
    return Client.init({
        authProvider: async (done) => {
            try {
                const result = await cca.acquireTokenByClientCredential({
                    scopes: ['https://graph.microsoft.com/.default']
                });
                done(null, result.accessToken);
            } catch (err) {
                console.error("Error acquiring Graph token", err);
                done(err, null);
            }
        }
    });
};

const graphClient = getGraphClient();

// --- FOLDER HIERARCHY DEFINITIONS ---
const GOOGLE_DRIVE_ROOT_ID = process.env.GOOGLE_ERP_ROOT_ID;
const ONEDRIVE_SITE_ID = process.env.ONEDRIVE_SITE_ID; // Site ID where Document Library lives

const ERP_HIERARCHY = {
    GOOGLE_DRIVE: {
        '01_MAIN_PROJECTS': {
            folderPattern: '{Project_ID}_{ProjectName}',
            subFolders: {
                '00_Client_Documents': { subFolders: ['Passport', 'Emirates_ID', 'Company_Profile'] },
                '01_Scope_of_Work': {},
                '02_Tender': { subFolders: ['RFP', 'BOQ', 'Addendums'] },
                '03_Drawings': { subFolders: ['Received_from_Client', 'Issued_to_Client'] },
                '04_Letters': {},
                '05_Project_Invoices': {},
                '06_Certificates': {},
                '07_Project_Reports': {}
            }
        },
        '02_HR_MANAGEMENT': {
            subFolders: {
                'Staff_Records': { 
                    folderPattern: 'EMP_{Employee_ID}_{LastName}_{FirstName}',
                    subFolders: ['Passport_Copy', 'Emirates_ID', 'Authority_Car_Docs', 'Contracts', 'Training_Certs']
                },
                'Accounts': { subFolders: ['Salary_Slips', 'Receipts', 'Expense_Reports'] },
                'HR_Letters': { subFolders: ['Offer_Letters', 'Warning_Letters', 'Experience_Letters'] }
            }
        },
        '03_DESIGN_CENTER': {
            subFolders: {
                'Projects': {
                    folderPattern: '{Project_ID}_{ProjectName}',
                    subFolders: {
                        'CAD': {
                            subFolders: {
                                'Arch': { subFolders: ['CAD', 'PDF', 'DWF', 'Chief_Architect', 'Revit'] },
                                'Str': { subFolders: ['CAD', 'PDF', 'DWF'] },
                                'MEP': { subFolders: ['CAD', 'PDF', 'DWF'] }
                            }
                        },
                        'DOC': {},
                        'NOC': {},
                        'Sent': {},
                        'Received': {},
                        'Tender': {},
                        'Transit': { folderPattern: 'Task_{TaskID}_{TaskName}', subFolders: ['Drawings', 'Documents', 'Reference'] },
                        'Final': { folderPattern: '{Category}' },
                        'Authority_Submission': { folderPattern: '{YYYYMMDD}_Rev{XX}' },
                        'Developer_Submission': { folderPattern: '{YYYYMMDD}_Rev{XX}' }
                    }
                },
                'Task_Board_Metadata': { subFolders: ['Calendar', 'Upcoming', 'ToDo', 'InProcess', 'OverDue', 'Done'] }
            }
        },
        '04_VENDOR_MANAGEMENT': {
            subFolders: {
                'Vendors': {
                    folderPattern: '{Vendor_CompanyName_ID}',
                    subFolders: ['Product_Catalogs', 'Technical_Sheets', 'Price_Lists', 'Compliance_Docs']
                }
            }
        }
    },
    ONE_DRIVE: {
        '05_SITE_MANAGEMENT': {
            subFolders: {
                'Sites': {
                    folderPattern: '{Site_Name_LinkedToProjectID}',
                    subFolders: {
                        'Site_Information': { subFolders: ['Address', 'Permits', 'Utilities'] },
                        'Site_Photos': { folderPattern: '{YYYYMMDD}' },
                        'RFI': {},
                        'Material_Approvals': {},
                        'Drawings': { subFolders: ['Issued_for_Construction', 'Shop_Drawings'] },
                        'Project_Reports': {},
                        'Snag_List': {},
                        'Payment_Certificates': {},
                        'Application_Forms': {}
                    }
                }
            }
        }
    }
};

// --- GOOGLE DRIVE HELPER METHODS ---

async function createGoogleFolder(name, parentId = GOOGLE_DRIVE_ROOT_ID) {
    try {
        const fileMetadata = {
            name: name,
            mimeType: 'application/vnd.google-apps.folder',
            parents: [parentId]
        };
        const file = await drive.files.create({
            resource: fileMetadata,
            fields: 'id, name'
        });
        console.log(`[Google Drive] Created folder '${name}' with ID: ${file.data.id}`);
        return file.data;
    } catch (err) {
        console.error(`[Google Drive] Error creating folder '${name}':`, err.message);
        throw err;
    }
}

async function createGoogleShareLink(fileId, role = 'reader', type = 'anyone') {
    try {
        await drive.permissions.create({
            fileId: fileId,
            requestBody: { role: role, type: type },
        });
        const file = await drive.files.get({
            fileId: fileId,
            fields: 'webViewLink, webContentLink'
        });
        return file.data;
    } catch (err) {
        console.error(`[Google Drive] Error creating share link for ${fileId}:`, err.message);
        throw err;
    }
}

// --- MICROSOFT ONEDRIVE/SHAREPOINT HELPER METHODS ---

async function createOneDriveFolder(name, parentPath = '') {
    try {
        // Create folder inside a specific site library's drive
        let url = `/sites/${ONEDRIVE_SITE_ID}/drive/root`;
        if (parentPath) {
            url += `:/${parentPath}:`;
        }
        url += `/children`;
        
        const folder = {
            name: name,
            folder: { },
            "@microsoft.graph.conflictBehavior": "rename"
        };
        
        const createdFolder = await graphClient.api(url).post(folder);
        console.log(`[OneDrive] Created folder '${name}' with ID: ${createdFolder.id}`);
        return createdFolder;
    } catch (err) {
        console.error(`[OneDrive] Error creating folder '${name}':`, err.message);
        throw err;
    }
}

async function createOneDriveShareLink(itemId, type = 'view', scope = 'anonymous') {
    try {
        const linkPayload = {
            type: type,
            scope: scope
        };
        const result = await graphClient
            .api(`/sites/${ONEDRIVE_SITE_ID}/drive/items/${itemId}/createLink`)
            .post(linkPayload);
        return result.link;
    } catch (err) {
        console.error(`[OneDrive] Error creating share link for ${itemId}:`, err.message);
        throw err;
    }
}

// --- RECURSIVE HIERARCHY INITIALIZERS ---

async function initGoogleDriveSubtree(parentId, structure) {
    if (Array.isArray(structure)) {
        for (const fName of structure) {
            await createGoogleFolder(fName, parentId);
        }
    } else {
        for (const folderName in structure) {
            const rules = structure[folderName];
            // Provide default creation assuming no pattern injection needed here 
            // OR patterns are injected prior to passing to init
            const newFolder = await createGoogleFolder(folderName, parentId);
            if (rules.subFolders) {
                await initGoogleDriveSubtree(newFolder.id, rules.subFolders);
            }
        }
    }
}

async function initOneDriveSubtree(parentPath, structure) {
    if (Array.isArray(structure)) {
        for (const fName of structure) {
            await createOneDriveFolder(fName, parentPath);
        }
    } else {
        for (const folderName in structure) {
            const rules = structure[folderName];
            const newFolder = await createOneDriveFolder(folderName, parentPath);
            const nextPath = parentPath ? `${parentPath}/${folderName}` : folderName;
            if (rules.subFolders) {
                await initOneDriveSubtree(nextPath, rules.subFolders);
            }
        }
    }
}

// --- HIGH-LEVEL INTEGRATION HOOKS ---

/**
 * Initialize new Project Folders on both Google Drive and OneDrive
 * @param {Object} projectData - Requires { jobNo, clientName }
 */
async function triggerProjectCreation(projectData) {
    const { jobNo, clientName } = projectData;
    const gDriveFolderName = `${jobNo}_${clientName.replace(/\s+/g, '_')}`;
    const oneDriveFolderName = `${jobNo}_${clientName.replace(/\s+/g, '_')}`;
    
    console.log(`Starting Cloud Automation for Project: ${jobNo}`);
    
    // 1. Google Drive (01_MAIN_PROJECTS + 03_DESIGN_CENTER)
    // You would typically lookup the folder ID of '01_MAIN_PROJECTS' dynamically
    // Here we assume GOOGLE_MAIN_PROJECTS_ID is known or fetched
    const mainProjectsId = process.env.GOOGLE_MAIN_PROJECTS_ID;
    const designProjectsId = process.env.GOOGLE_DESIGN_PROJECTS_ID;
    
    let gDriveFolder, designFolder;
    if (mainProjectsId) {
        gDriveFolder = await createGoogleFolder(gDriveFolderName, mainProjectsId);
        await initGoogleDriveSubtree(gDriveFolder.id, ERP_HIERARCHY.GOOGLE_DRIVE['01_MAIN_PROJECTS'].subFolders);
    }
    
    if (designProjectsId) {
        designFolder = await createGoogleFolder(gDriveFolderName, designProjectsId);
        await initGoogleDriveSubtree(designFolder.id, ERP_HIERARCHY.GOOGLE_DRIVE['03_DESIGN_CENTER'].subFolders['Projects'].subFolders);
    }

    // 2. OneDrive (05_SITE_MANAGEMENT)
    const siteManagementPath = '05_SITE_MANAGEMENT/Sites'; // Assuming base structure exists
    const oneDriveFolder = await createOneDriveFolder(oneDriveFolderName, siteManagementPath);
    await initOneDriveSubtree(`${siteManagementPath}/${oneDriveFolderName}`, ERP_HIERARCHY.ONE_DRIVE['05_SITE_MANAGEMENT'].subFolders['Sites'].subFolders);
    
    // 3. Generate Share Links
    const gDriveShareLink = gDriveFolder ? await createGoogleShareLink(gDriveFolder.id) : null;
    const oneDriveShareLink = oneDriveFolder ? await createOneDriveShareLink(oneDriveFolder.id) : null;
    
    return {
        googleDrive: {
            folderId: gDriveFolder?.id,
            designFolderId: designFolder?.id,
            shareLink: gDriveShareLink?.webViewLink
        },
        oneDrive: {
            folderId: oneDriveFolder?.id,
            shareLink: oneDriveShareLink?.webUrl
        }
    };
}

module.exports = {
    createGoogleFolder,
    createGoogleShareLink,
    createOneDriveFolder,
    createOneDriveShareLink,
    triggerProjectCreation,
    ERP_HIERARCHY
};
