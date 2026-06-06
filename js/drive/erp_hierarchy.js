/**
 * @module ERP_Hierarchy
 * Defines the folder structure and rules for the ERP Cloud Drive integration.
 */
const ERP_HIERARCHY = {
    ROOT: '/ERP_Root/',
    GOOGLE_DRIVE: {
        '01_MAIN_PROJECTS': {
            adminOnly: true,
            folderPattern: '{Project_ID}_{ProjectName}',
            subFolders: {
                '00_Client_Documents': { subFolders: ['Passport', 'Emirates_ID', 'Company_Profile'] },
                '01_Scope_of_Work': {},
                '02_Tender': { subFolders: ['RFP', 'BOQ', 'Addendums'] },
                '03_Drawings': { subFolders: ['Received_from_Client', 'Issued_to_Client'] },
                '04_Letters': {},
                '05_Project_Invoices': {},
                '06_Certificates': {}
            }
        },
        '02_HR_MANAGEMENT': {
            adminOnly: true,
            subFolders: {
                'Staff_Records': { folderPattern: 'EMP_{ID}_{Name}' },
                'Payroll': {},
                'Recruitment': {}
            }
        },
        '03_DESIGN_CENTER': {
            subFolders: {
                'Scrum_Tasks': { subFolders: ['Transit', 'Final'] },
                'Standard_Details': {},
                'Library': {}
            }
        },
        '04_VENDOR_MANAGEMENT': {
            subFolders: {
                'Approved_Vendors': {},
                'Vendor_Prequalification': {}
            }
        }
    },
    ONE_DRIVE: {
        '05_SITE_MANAGEMENT': {
            folderPattern: 'PRJ_{JobNo}_{ProjectName}',
            subFolders: {
                '01_RFI': {},
                '02_Material_Submittals': {},
                '03_Site_Photos': {},
                '04_MoM': {},
                '05_Reports': {}
            }
        }
    }
};

window.ERP_HIERARCHY = ERP_HIERARCHY;
