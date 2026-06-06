//--- START OF FILE js/sample_projects.js ---
const SAMPLE_PROJECT_TEMPLATES = {
    "Villa": {
        "projectStatus": "In Progress",
        "clientName": "Mr. Sample Client",
        "clientMobile": "+971 50 123 4567",
        "clientEmail": "sample.client@example.com",
        "clientPOBox": "12345, Dubai",
        "clientTrn": "100123456789012",
        "scopeOfWorkTypes": {
            "Architectural": true,
            "Structural": true,
            "MEP": true,
            "Supervision": true
        },
        "authority": "DM",
        "projectType": "Villa",
        "projectDescription": "G+1 Sample Villa Project",
        "plotNo": "SMPL-001",
        "area": "Al Barsha South",
        "builtUpArea": 7500,
        "remunerationType": "percentage",
        "constructionCostRate": 320,
        "consultancyFeePercentage": 4.5,
        "designFeeSplit": 60,
        "designDuration": 5,
        "constructionDuration": 16,
        "extendedSupervisionFee": 8000,
        "vatRate": 5,
        "feeMilestones": [
            { "id": "1.1", "text": "Upon Signing the Agreement.", "percentage": 10 },
            { "id": "2.1", "text": "Upon Submission of Concept Design.", "percentage": 15 },
            { "id": "3.1", "text": "Upon Submission of Preliminary Design to authorities.", "percentage": 25 },
            { "id": "4.1", "text": "Upon getting Building Permit.", "percentage": 30 },
            { "id": "4.2", "text": "Upon Submission of Final Design (Tender documents).", "percentage": 10 },
            { "id": "4.3", "text": "Upon Submission of Interior Design.", "percentage": 10 }
        ],
        "scope": {
            "1": { "1.1": true, "1.2": true, "1.3": true },
            "2": { "2.1": true, "2.2": true, "2.3": true, "2.4": true, "2.5": true },
            "3": { "3.1": true, "3.2": true, "3.3": true, "3.4": true },
            "3.2": { "3.2.1": true, "3.2.2": true, "3.2.3": true, "3.2.4": true, "3.2.5": true },
            "5": { "5.1": true, "5.2": true, "5.3": true }
        },
        "invoices": [
            {
                "no": "UA-SAMPLE-01",
                "date": "2023-10-01",
                "type": "Tax Invoice",
                "status": "Paid",
                "items": [
                    { "type": "milestone", "milestoneId": "1.1", "description": "1st payment on Design fees: Upon Signing the Agreement.", "amount": 15187.5 }
                ],
                "subtotal": 15187.5, "vat": 759.38, "total": 15946.88,
                "paymentDetails": { "method": "Bank Transfer", "amountPaid": 15946.88, "date": "2023-10-05" }
            },
            {
                "no": "UA-SAMPLE-02",
                "date": "2023-10-25",
                "type": "Tax Invoice",
                "status": "Raised",
                "items": [
                    { "type": "milestone", "milestoneId": "2.1", "description": "2nd payment on Design fees: Upon Submission of Concept Design.", "amount": 22781.25 }
                ],
                "subtotal": 22781.25, "vat": 1139.06, "total": 23920.31
            }
        ],
        "scrumTasks": [
            { "id": "arch_01", "name": "Concept Design & Mood Board", "department": "ARCH", "duration": 5, "status": "Done", "assigneeId": "some_id", "dueDate": "2023-10-20", "completedDate": "2023-10-19" },
            { "id": "arch_02", "name": "Schematic Design and 3D Views", "department": "ARCH", "duration": 8, "status": "In Progress", "assigneeId": "some_id", "dueDate": "2023-11-15" },
            { "id": "str_01", "name": "Concept Structural System", "department": "STR", "duration": 3, "status": "Up Next", "assigneeId": null, "dueDate": "2023-11-20" }
        ]
    },
    "Tower Project": {
        "projectStatus": "Concept",
        "clientName": "Tower Dev Corp",
        "authority": "DM",
        "projectType": "Tower",
        "projectDescription": "High-Rise Tower (5B+G+2P+60+R)",
        "configStr": "5B+G+2P+60+R",
        "designDuration": 9,
        "constructionDuration": 40,
        "remunerationType": "percentage",
        "consultancyFeePercentage": 3.5,
        "builtUpArea": 450000,
        "constructionCostRate": 450
    },
    "Residential Building": {
        "projectStatus": "Tender",
        "clientName": "Resi Properties Ltd",
        "authority": "DM",
        "projectType": "Building",
        "projectDescription": "Residential Building (B+G+M+10+R)",
        "configStr": "B+G+M+10+R",
        "designDuration": 12,
        "constructionDuration": 24,
        "remunerationType": "percentage",
        "consultancyFeePercentage": 5.0,
        "builtUpArea": 120000,
        "constructionCostRate": 380
    },
    "Warehouse": {
        "projectStatus": "Permit",
        "clientName": "Logistics Hub",
        "authority": "DDA",
        "projectType": "Warehouse",
        "projectDescription": "Industrial Warehouse Project",
        "designDuration": 6,
        "constructionDuration": 18,
        "remunerationType": "lumpsum",
        "builtUpArea": 25000,
        "constructionCostRate": 220
    },
    "Villa Group (261 Units)": {
        "projectStatus": "In Progress",
        "clientName": "Premium Estates",
        "authority": "Meydan",
        "projectType": "Villa",
        "projectDescription": "Group of 261 Villas (211 Type A, 50 Type B)",
        "groupConfig": { "total": 261, "types": { "Type A": 211, "Type B": 50 } },
        "designDuration": 12,
        "constructionDuration": 36,
        "remunerationType": "percentage",
        "consultancyFeePercentage": 4.0,
        "builtUpArea": 1300000,
        "constructionCostRate": 310
    },
    "Warehouse Complex": {
        "projectStatus": "Design",
        "clientName": "Global Logistics",
        "authority": "JAFZA",
        "projectType": "Warehouse",
        "projectDescription": "Group of Warehouses with Office Block",
        "groupConfig": { "count": 10, "hasOffice": true },
        "designDuration": 6,
        "constructionDuration": 18,
        "remunerationType": "percentage",
        "consultancyFeePercentage": 4.5,
        "builtUpArea": 150000,
        "constructionCostRate": 240
    },
    "School Project": {
        "projectStatus": "Concept",
        "clientName": "Educational Excellence",
        "authority": "KHDA",
        "projectType": "School",
        "projectDescription": "International School Campus",
        "designDuration": 6,
        "constructionDuration": 18,
        "remunerationType": "percentage",
        "consultancyFeePercentage": 5.5,
        "builtUpArea": 85000,
        "constructionCostRate": 350
    },
    "Shopping Mall": {
        "projectStatus": "Design",
        "clientName": "Retail Giant",
        "authority": "DM",
        "projectType": "Mall",
        "projectDescription": "High-End Shopping Mall",
        "designDuration": 6,
        "constructionDuration": 18,
        "remunerationType": "percentage",
        "consultancyFeePercentage": 4.0,
        "builtUpArea": 250000,
        "constructionCostRate": 400
    },
    "Commercial Building": {
        "projectStatus": "Design",
        "clientName": "Business Center LLC",
        "authority": "DM",
        "projectType": "Building",
        "projectDescription": "Commercial / Mixed-Use Building",
        "configStr": "3B+G+M+15+R",
        "designDuration": 6,
        "constructionDuration": 18,
        "remunerationType": "percentage",
        "consultancyFeePercentage": 4.8,
        "builtUpArea": 180000,
        "constructionCostRate": 420
    },
    "Office Building": {
        "projectStatus": "Approved",
        "clientName": "Corporate Tower Ltd",
        "authority": "DIFC",
        "projectType": "Building",
        "projectDescription": "Premium Office Building",
        "configStr": "4B+G+M+25+R",
        "designDuration": 6,
        "constructionDuration": 18,
        "remunerationType": "percentage",
        "consultancyFeePercentage": 4.2,
        "builtUpArea": 220000,
        "constructionCostRate": 440
    },
    "Civil Infrastructure": {
        "projectStatus": "In Progress",
        "clientName": "Public Works Dept",
        "authority": "RTA",
        "projectType": "Infrastructure",
        "projectDescription": "Main Road & Drainage Network Improvement",
        "designDuration": 8,
        "constructionDuration": 24,
        "remunerationType": "lumpsum",
        "lumpSumFee": 1250000,
        "builtUpArea": 50000,
        "constructionCostRate": 1500
    },
    "Luxury Fit-out": {
        "projectStatus": "Execution",
        "clientName": "Elite Retails",
        "authority": "Mall mgmt",
        "projectType": "Fit-out",
        "projectDescription": "Interior Fit-out for Luxury Flagship Store",
        "designDuration": 3,
        "constructionDuration": 6,
        "remunerationType": "percentage",
        "consultancyFeePercentage": 8.0,
        "builtUpArea": 3500,
        "constructionCostRate": 650
    },
    "MEP Upgrade": {
        "projectStatus": "Site",
        "clientName": "Facility Mgmt Group",
        "authority": "DEWA / DCD",
        "projectType": "MEP",
        "projectDescription": "HVAC and Firefighting System Retrofit",
        "designDuration": 4,
        "constructionDuration": 8,
        "remunerationType": "lumpsum",
        "lumpSumFee": 450000,
        "builtUpArea": 12000,
        "constructionCostRate": 200
    }
};

window.SAMPLE_PROJECT_TEMPLATES = SAMPLE_PROJECT_TEMPLATES;