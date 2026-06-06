/**
 * @module MoS_Database  v2.0
 * Method of Statements (MoS) Master Database
 * Architectural & Civil Construction Projects — UAE / GCC
 *
 * Complete SES-C series (00 → 32) + Vol-I series (A → F)
 *
 * SES-C-00  Document Index & Register
 * SES-C-01  General Requirements & Preliminary Works
 * SES-C-02  Site Preparation & Demolition / Earthworks
 * SES-C-03  Concrete Works (General)
 * SES-C-04  Masonry Works
 * SES-C-05  Waterproofing (General)
 * SES-C-06  Substructure
 * SES-C-07  Superstructure
 * SES-C-08  Exterior Enclosure / Façade
 * SES-C-09  Roofing
 * SES-C-10  Interior Construction & Finishes
 * SES-C-11  Conveying Systems
 * SES-C-12  MEP – Mechanical, Electrical & Plumbing
 * SES-C-20  Sitework & External Works
 * SES-C-21  Landscaping
 * SES-C-31  Structural Concrete (Detail)
 * SES-C-32  Structural Steelwork
 * Vol-I-A   Project Management & Mobilisation
 * Vol-I-B   Health, Safety & Environment
 * Vol-I-C   Quality Management
 * Vol-I-D   Environmental Management
 * Vol-I-E   Materials & Submittals
 * Vol-I-F   Testing & Commissioning
 */

export const MOS_DATABASE = {

    /* ═══════════════════════════════════════════════════════════
       SES-C-00  |  DOCUMENT INDEX & REGISTER
    ═══════════════════════════════════════════════════════════ */
    "SES-C-00": {
        title: "Document Index & Register",
        code: "SES-C-00",
        color: "#6c757d",
        icon: "🗂️",
        documents: [
            {
                id: "SES-C-00-001",
                name: "MoS – Master Document Register & Revision Control",
                description: "Establishes the Master Document Register (MDR) for the project, defining document numbering conventions, revision codes, transmittal procedures, supersession protocols, electronic filing structure and records retention for handover.",
                category: "Administration",
                tags: ["document control", "MDR", "revision", "transmittal", "filing", "records"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Document Controller", "Project Manager", "Site Engineer"],
                sections: [
                    "1.0 Purpose & Scope",
                    "2.0 Document Numbering Convention",
                    "3.0 Master Document Register (MDR) Format",
                    "4.0 Revision Status Codes (A, B, C … 0, 1, 2)",
                    "5.0 Document Transmittal Procedure",
                    "6.0 Superseded Document Control",
                    "7.0 Electronic Filing Structure & Access Rights",
                    "8.0 Hard-Copy Distribution Matrix",
                    "9.0 Consultant Review Response Tracking",
                    "10.0 Records Retention & Project Handover"
                ]
            },
            {
                id: "SES-C-00-002",
                name: "MoS – Method Statement Index & Submittal Schedule",
                description: "Master index of all Method of Statements required for the project, aligned to the construction programme with planned and actual submission/approval dates tracked.",
                category: "Administration",
                tags: ["MoS index", "submittal schedule", "tracking", "programme alignment"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Document Controller", "Site Engineer", "QA/QC Engineer"],
                sections: [
                    "1.0 MoS Numbering System",
                    "2.0 Required MoS Matrix (by Work Activity)",
                    "3.0 Consultant Approval Workflow",
                    "4.0 Submission & Approval Date Tracker",
                    "5.0 Pre-Work Requirement (Approved MoS Before Activity)",
                    "6.0 Superseded MoS Withdrawal Procedure"
                ]
            },
            {
                id: "SES-C-00-003",
                name: "MoS – Drawing Management & IFC Issue Control",
                description: "Controls Issued-for-Construction drawings, shop drawing submissions, consultant comment responses and as-built drawing compilation throughout the project lifecycle.",
                category: "Administration",
                tags: ["IFC drawings", "shop drawings", "as-built", "drawing register", "RFI"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Document Controller", "Design Engineer", "Site Engineer"],
                sections: [
                    "1.0 Drawing Numbering & Titling Convention",
                    "2.0 IFC Drawing Issue to Contractor",
                    "3.0 Shop Drawing Submission Process",
                    "4.0 Consultant Review Stamps (A / B / C / D)",
                    "5.0 Revision Cloud & Delta Marking Requirements",
                    "6.0 Superseded Drawing Withdrawal from Site",
                    "7.0 Request for Information (RFI) Procedure",
                    "8.0 As-Built Drawing Requirements & Format",
                    "9.0 O&M Manual Drawing Set Compilation"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-01  |  GENERAL REQUIREMENTS & PRELIMINARY WORKS
    ═══════════════════════════════════════════════════════════ */
    "SES-C-01": {
        title: "General Requirements & Preliminary Works",
        code: "SES-C-01",
        color: "#795548",
        icon: "🏗️",
        documents: [
            {
                id: "SES-C-01-001",
                name: "MoS – Project Mobilisation & Site Establishment",
                description: "Complete method for mobilising on a new construction site: authority NOCs, site hoarding, access roads, welfare facilities, temporary utilities, site offices, storage areas and security setup.",
                category: "Preliminary Works",
                tags: ["mobilisation", "site setup", "hoarding", "temporary works", "welfare", "NOC"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Project Manager", "Site Engineer", "Contractor"],
                sections: [
                    "1.0 Purpose & Scope",
                    "2.0 Responsibilities Matrix",
                    "3.0 Pre-Mobilisation Checklist",
                    "3.1 Authority Permits & NOCs",
                    "3.2 Site Boundary Survey & Hoarding",
                    "3.3 Access Routes & Traffic Management Plan",
                    "4.0 Temporary Site Offices & Welfare Facilities",
                    "5.0 Temporary Utilities (Power, Water, Telecoms)",
                    "6.0 Site Security & Access Control System",
                    "7.0 Signage, Notice Boards & Safety Signs",
                    "8.0 Emergency Assembly Points",
                    "9.0 Environmental Controls (Dust, Noise, Wheel Wash)",
                    "10.0 Demobilisation & Reinstatement Procedure"
                ]
            },
            {
                id: "SES-C-01-002",
                name: "MoS – Survey, Setting Out & Benchmark Establishment",
                description: "Survey control network, benchmark establishment and setting-out procedures for all structural elements using total station and GPS, with tolerance requirements and record keeping.",
                category: "Preliminary Works",
                tags: ["survey", "setting out", "benchmark", "coordinates", "total station", "TBM"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Licensed Surveyor", "Site Engineer"],
                sections: [
                    "1.0 Survey Control Network Setup",
                    "2.0 Temporary Bench Mark (TBM) Establishment",
                    "3.0 Survey Instrument Calibration Records",
                    "4.0 Grid Line & Column Setting Out",
                    "5.0 Wall & Slab Level Control",
                    "6.0 Floor-to-Floor Height Verification",
                    "7.0 Tolerance Requirements (±5mm Structural; ±3mm Finishes)",
                    "8.0 Survey Records & As-Built Survey Deliverables"
                ]
            },
            {
                id: "SES-C-01-003",
                name: "MoS – Temporary Works Design & Management",
                description: "Management of all temporary works including scaffolding, formwork, shoring, dewatering and temporary structural supports in compliance with BS 5975.",
                category: "Preliminary Works",
                tags: ["temporary works", "scaffolding", "propping", "BS 5975", "TWC"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Temporary Works Coordinator", "Structural Engineer"],
                sections: [
                    "1.0 Temporary Works Register",
                    "2.0 Design Brief & Third-Party Approval",
                    "3.0 Permit-to-Load & Permit-to-Strike System",
                    "4.0 Scaffold Inspection & Tag System (Green / Red)",
                    "5.0 Propping & Back-Propping Design",
                    "6.0 Dewatering System Design Criteria",
                    "7.0 Monitoring & Inspection Frequency",
                    "8.0 Striking & Removal Procedure"
                ]
            },
            {
                id: "SES-C-01-004",
                name: "MoS – Construction Programme Management",
                description: "Preparation, baselining, monthly updating and communication of the master construction programme including 4-week look-ahead schedules and recovery plans.",
                category: "Preliminary Works",
                tags: ["programme", "schedule", "lookahead", "Primavera", "delay", "EOT"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Planning Engineer", "Project Manager"],
                sections: [
                    "1.0 Programme Preparation (Primavera P6 / MS Project)",
                    "2.0 Baseline Setting & Consultant Approval",
                    "3.0 4-Week Look-Ahead Updates",
                    "4.0 Progress Measurement Method (Earned Value / % Complete)",
                    "5.0 Delay Analysis & Extension of Time (EOT)",
                    "6.0 Recovery Programme Submission",
                    "7.0 Weekly & Monthly Progress Reporting"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-02  |  SITE PREPARATION & DEMOLITION / EARTHWORKS
    ═══════════════════════════════════════════════════════════ */
    "SES-C-02": {
        title: "Site Preparation, Demolition & Earthworks",
        code: "SES-C-02",
        color: "#f57c00",
        icon: "🔨",
        documents: [
            {
                id: "SES-C-02-001",
                name: "MoS – Bulk Excavation & Earthworks",
                description: "Complete method for bulk earthworks including pre-excavation utility survey, plant selection, cut-and-fill strategy, spoil disposal, slope stability, compaction testing and dust controls.",
                category: "Earthworks",
                tags: ["excavation", "earthworks", "cut and fill", "grading", "compaction", "MDD"],
                revision: "Rev 2",
                status: "Approved",
                applicableTrades: ["Civil Works", "Plant Operator", "Site Engineer"],
                sections: [
                    "1.0 Pre-Excavation Utility Survey (Cat Scan + Trial Pits)",
                    "2.0 Excavation Permit & Authority NOC",
                    "3.0 Plant & Equipment Selection",
                    "4.0 Cut-and-Fill Strategy & Levels Control",
                    "5.0 Soil Classification & Suitability",
                    "6.0 Disposal Routes, Disposal Sites & Skip Tickets",
                    "7.0 Dewatering Method During Excavation",
                    "8.0 Slope Stability & Safe Batter Angles",
                    "9.0 Compaction Method & Testing (95% MDD per ASTM D1557)",
                    "10.0 Finished Level Tolerances (±20mm)",
                    "11.0 Environmental Controls (Dust Suppression, Wheel Wash)"
                ]
            },
            {
                id: "SES-C-02-002",
                name: "MoS – Demolition & Structural Breaking Works",
                description: "Controlled demolition of existing structures including pre-demolition survey, hazardous material identification (asbestos, lead paint), sequence, dust management and waste disposal.",
                category: "Demolition",
                tags: ["demolition", "breaking", "asbestos", "top-down", "debris", "hazmat"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Licensed Demolition Specialist", "Safety Officer"],
                sections: [
                    "1.0 Pre-Demolition Structural Survey",
                    "2.0 Hazardous Material Survey (Asbestos / Lead Paint)",
                    "3.0 Utility Isolation Confirmation",
                    "4.0 Exclusion Zone, Hoarding & Overhead Protection",
                    "5.0 Demolition Sequence (Top-Down Principle)",
                    "6.0 Breaking, Cutting & Grinding Method",
                    "7.0 Debris Sorting, Recycling & Manifest",
                    "8.0 Dust, Noise & Vibration Controls",
                    "9.0 Adjacent Structure Protection",
                    "10.0 Site Clearance & Ground Verification"
                ]
            },
            {
                id: "SES-C-02-003",
                name: "MoS – Ground Improvement & Soil Stabilisation",
                description: "Methods for treating unsuitable bearing ground using dynamic compaction, vibro-compaction, lime/cement stabilisation or stone columns, with acceptance testing.",
                category: "Earthworks",
                tags: ["ground improvement", "stabilisation", "vibro", "lime", "stone columns", "CBR"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Geotechnical Specialist", "Civil Works"],
                sections: [
                    "1.0 Geotechnical Assessment Review",
                    "2.0 Treatment Zone Mapping",
                    "3.0 Dynamic Compaction Grid Pattern",
                    "4.0 Lime / Cement Stabilisation Mix Design",
                    "5.0 Vibro-Compaction / Stone Column Method",
                    "6.0 Post-Treatment Testing (Plate Load / CBR / CPT)",
                    "7.0 Acceptance Criteria & Sign-Off"
                ]
            },
            {
                id: "SES-C-02-004",
                name: "MoS – Dewatering & Groundwater Control",
                description: "Wellpoint, deep well or sump dewatering to maintain dry excavation conditions in high water table environments.",
                category: "Earthworks",
                tags: ["dewatering", "wellpoint", "deep well", "groundwater", "sump", "piezometer"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Dewatering Specialist", "Civil Works"],
                sections: [
                    "1.0 Hydrogeological Assessment",
                    "2.0 Dewatering System Selection (Wellpoint / Deep Well / Sump)",
                    "3.0 Well / Wellpoint Installation Method",
                    "4.0 Pump Sizing & Discharge Consent",
                    "5.0 Monitoring Piezometers Placement",
                    "6.0 Discharge Water Treatment (Silt Trap)",
                    "7.0 Settlement Monitoring of Adjacent Structures",
                    "8.0 System Decommissioning & Well Grouting"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-03  |  CONCRETE WORKS (GENERAL)
    ═══════════════════════════════════════════════════════════ */
    "SES-C-03": {
        title: "Concrete Works — General",
        code: "SES-C-03",
        color: "#607d8b",
        icon: "🏛️",
        documents: [
            {
                id: "SES-C-03-001",
                name: "MoS – Concrete Mix Design Submission & Approval",
                description: "Procedure for preparing, trialling and obtaining consultant approval for all structural ready-mix concrete grades on the project, covering cement, SCMs, aggregates, w/c ratio and admixtures.",
                category: "Concrete",
                tags: ["mix design", "concrete grade", "w/c ratio", "SCM", "GGBS", "admixture", "trial mix"],
                revision: "Rev 2",
                status: "Approved",
                applicableTrades: ["Structural Engineer", "QA/QC Engineer", "Ready-Mix Plant"],
                sections: [
                    "1.0 Mix Design Brief (Exposure Class, Grade, Cover)",
                    "2.0 Cement Type & SCM Selection (GGBS, PFA, Microsilica)",
                    "3.0 Aggregate Selection, Grading & Soundness",
                    "4.0 Water-Cement Ratio Limits",
                    "5.0 Admixture Type, Dosage & Compatibility",
                    "6.0 Trial Mix Programme (Lab + Site)",
                    "7.0 Slump / Flow Class Requirements",
                    "8.0 28-Day Cube Strength & Chloride Content",
                    "9.0 Consultant Approval Submission Format",
                    "10.0 Mix Design Register & Change Control"
                ]
            },
            {
                id: "SES-C-03-002",
                name: "MoS – Formwork Erection, Inspection & Striking",
                description: "Complete procedure for designing, erecting, inspecting and striking all formwork types including slabs, columns, beams, walls and staircases, with back-propping requirements.",
                category: "Concrete",
                tags: ["formwork", "shuttering", "falsework", "striking", "back-propping", "props"],
                revision: "Rev 2",
                status: "Approved",
                applicableTrades: ["Formwork Carpenter", "Structural Engineer", "QA/QC"],
                sections: [
                    "1.0 Formwork Design & Loading Calculations",
                    "2.0 Material Inspection (Plywood, Steel Props, Walers)",
                    "3.0 Erection Sequence by Element Type",
                    "4.0 Alignment & Plumb Tolerances (±5mm)",
                    "5.0 Tie Rod & Form Tie Design",
                    "6.0 Mould Release Agent Application",
                    "7.0 Pre-Pour Checklist & ITP Sign-Off",
                    "8.0 De-shuttering Criteria (Minimum Days – Hot Climate)",
                    "9.0 Back-Propping Design & Extent",
                    "10.0 Formwork Cleaning, Maintenance & Reuse Limit"
                ]
            },
            {
                id: "SES-C-03-003",
                name: "MoS – Reinforcement Bar Fixing & Inspection",
                description: "Cover requirements, lap lengths, spacer selection, tying methods and ITP inspection hold points for reinforcement fixing in all concrete elements.",
                category: "Concrete",
                tags: ["rebar", "steel fixing", "lap length", "cover", "spacer", "BBS", "mill cert"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Steel Fixer", "QA/QC Engineer"],
                sections: [
                    "1.0 Bar Bending Schedule (BBS) Interpretation",
                    "2.0 Mill Certificate Verification",
                    "3.0 Cutting & Bending (BS 8666 / ASTM A615)",
                    "4.0 Lap & Anchorage Lengths per Structural Drawings",
                    "5.0 Cover Requirements & Spacer Type Selection",
                    "6.0 Mechanical Couplers — Type & Torque Where Applicable",
                    "7.0 Tying Wire Method & Sequence",
                    "8.0 Stirrup & Link Bending Radii",
                    "9.0 Pre-Pour Inspection Checklist (ITP)"
                ]
            },
            {
                id: "SES-C-03-004",
                name: "MoS – Concrete Placement, Compaction & Curing",
                description: "Receiving, placing and compacting ready-mix concrete with correct vibration, finishing and curing to achieve design strength and durability.",
                category: "Concrete",
                tags: ["concrete placement", "vibration", "curing", "slump test", "cube sampling", "curing compound"],
                revision: "Rev 3",
                status: "Approved",
                applicableTrades: ["Structural Contractor", "Civil Works", "Ready-Mix Supplier"],
                sections: [
                    "1.0 Pre-Pour Inspection Sign-Off (ITP Hold Point)",
                    "2.0 Ready-Mix Delivery Docket Checks",
                    "3.0 Slump / Flow Test on Arrival",
                    "4.0 Concrete Pump Location & Boom Reach Plan",
                    "5.0 Placement Lift Height (Max 450mm per Layer)",
                    "6.0 Vibrator Type, Size & Insertion Spacing",
                    "7.0 Construction Joint Preparation (Saw Cut / Scabble)",
                    "8.0 Surface Finishing & Level Tolerance (Floor ±3mm per 3m)",
                    "9.0 Curing Methods (Membrane / Wet Hessian / Compound)",
                    "10.0 Minimum Curing Duration (7 Days in UAE Heat)",
                    "11.0 Cube Sampling Frequency & Labelling"
                ]
            },
            {
                id: "SES-C-03-005",
                name: "MoS – Hot Weather Concreting (UAE / GCC Climate)",
                description: "Special precautions for concrete works at ambient temperatures exceeding 35°C, including ice dosing, chilled water, night pours, shading and accelerated curing measures.",
                category: "Concrete",
                tags: ["hot weather", "UAE", "ice dosing", "night pour", "temperature control", "retarder"],
                revision: "Rev 2",
                status: "Approved",
                applicableTrades: ["Site Engineer", "Ready-Mix Plant", "Structural Contractor"],
                sections: [
                    "1.0 Temperature Monitoring Protocol (Ambient + Concrete)",
                    "2.0 Max Concrete Temperature at Discharge (≤35°C)",
                    "3.0 Ice & Chilled Water Dosing at Plant",
                    "4.0 Aggregate Pre-Wetting & Shading at Plant",
                    "5.0 Night Pour Scheduling (Avoid 10:00–18:00 in Summer)",
                    "6.0 Immediate Misting / Fogging After Finishing",
                    "7.0 Shade Structure Over Fresh Concrete",
                    "8.0 Retarder Admixture Dosage Adjustment",
                    "9.0 Concrete Temperature & Cube Logging Records"
                ]
            },
            {
                id: "SES-C-03-006",
                name: "MoS – Concrete Repair & Remedial Works",
                description: "Identification, mapping, consultant approval and repair of defective concrete including honeycombing, cracks, spalling and delamination, with protective coating application.",
                category: "Concrete",
                tags: ["concrete repair", "honeycombing", "spalling", "epoxy injection", "polymer mortar"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Repair Specialist", "QA/QC Engineer"],
                sections: [
                    "1.0 Defect Identification & Photographic Mapping",
                    "2.0 Consultant Notification & Repair Method Approval",
                    "3.0 Breakout Limits & Surface Profile Preparation",
                    "4.0 Crack Injection (Epoxy Resin / PU Foam)",
                    "5.0 Polymer-Modified Repair Mortar Application",
                    "6.0 Hand-Packing Honeycombs",
                    "7.0 Anti-Carbonation / Protective Coating",
                    "8.0 Cure, Testing & Documentation",
                    "9.0 Warranty & Acceptance"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-04  |  MASONRY WORKS
    ═══════════════════════════════════════════════════════════ */
    "SES-C-04": {
        title: "Masonry Works",
        code: "SES-C-04",
        color: "#8d6e63",
        icon: "🧱",
        documents: [
            {
                id: "SES-C-04-001",
                name: "MoS – Concrete Block Wall Construction (Load-Bearing & Non-Load-Bearing)",
                description: "Hollow and solid concrete block wall construction including mortar mix, coursing, wall ties, vertical reinforcement, lintel installation and frame connections.",
                category: "Masonry",
                tags: ["blockwork", "masonry", "mortar", "wall", "block", "CMU", "wall tie"],
                revision: "Rev 2",
                status: "Approved",
                applicableTrades: ["Mason", "Civil Works"],
                sections: [
                    "1.0 Block Delivery, Inspection & On-Site Storage",
                    "2.0 Mortar Mix Design (1:4 Cement:Sand, Mixed on Site)",
                    "3.0 Block Laying Sequence & Bond Pattern",
                    "4.0 Perpend & Bed Joint Width (10mm ±2mm)",
                    "5.0 Frame Connection Wall Ties",
                    "6.0 Vertical Reinforcement (Filled-Cell Method)",
                    "7.0 Lintel Bearing & Installation",
                    "8.0 Opening & Service Chase Locations",
                    "9.0 Damp-Proofing at Floor-Wall Interface",
                    "10.0 Tolerance Check (Plumb ≤±5mm per 3m Height)"
                ]
            },
            {
                id: "SES-C-04-002",
                name: "MoS – AAC (Autoclaved Aerated Concrete) Block Installation",
                description: "Lightweight AAC block installation for partitions using thin-bed adhesive mortar, with reinforcement mesh at openings and flexible head joint at soffit.",
                category: "Masonry",
                tags: ["AAC", "aerated block", "Ytong", "thin bed mortar", "lightweight partition"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Mason", "Plasterer"],
                sections: [
                    "1.0 Block Size Selection & Wall Layout",
                    "2.0 Thin-Bed Adhesive Mortar Mix Ratio",
                    "3.0 First Course Bedding & Level Check",
                    "4.0 Block Cutting (Hand Saw / Band Saw)",
                    "5.0 Reinforcement Mesh at Openings & Corners",
                    "6.0 Flexible Compressible Head Joint (Top Course)",
                    "7.0 Service Chase Routing",
                    "8.0 Surface Preparation Prior to Render / Plaster"
                ]
            },
            {
                id: "SES-C-04-003",
                name: "MoS – Facing Brick & Natural Stone Cladding",
                description: "Decorative facing brick and natural or reconstituted stone cladding installation including tie systems, movement joint placement, pointing and protective cleaning.",
                category: "Masonry",
                tags: ["brick cladding", "stone cladding", "movement joint", "brick tie", "pointing"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Bricklayer", "Stone Mason"],
                sections: [
                    "1.0 Substrate Preparation & DPC",
                    "2.0 Brick / Stone Material Approval & Mock-Up Panel",
                    "3.0 Brick Tie Pattern & Embedment Depth",
                    "4.0 Bond Pattern (Stretcher / English / Flemish)",
                    "5.0 Mortar Colour, Mixing & Pointing",
                    "6.0 Movement Joint Locations, Width & Filler",
                    "7.0 Protective Cleaning Method",
                    "8.0 Mock-Up Sign-Off Before Full Application"
                ]
            },
            {
                id: "SES-C-04-004",
                name: "MoS – Precast Concrete Masonry Panel Erection",
                description: "Large-format precast concrete panel erection including factory acceptance, crane lifting, alignment, structural connection and joint sealing.",
                category: "Masonry",
                tags: ["precast panel", "CMU", "crane lift", "grout", "panel connection"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Precast Specialist", "Crane Operator"],
                sections: [
                    "1.0 Factory Acceptance Inspection & QAP Review",
                    "2.0 Transport, Offload & Storage Dunnage",
                    "3.0 Lifting Insert Checks & Sling Angle Limits",
                    "4.0 Crane Selection & Certified Lift Plan",
                    "5.0 Panel Setting Out & Plumb Tolerance",
                    "6.0 Structural Connection (Weld / Bolt) Inspection",
                    "7.0 Grout Fill & Pocket Grouting",
                    "8.0 Joint Backer Rod & Sealant Application"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-05  |  WATERPROOFING — GENERAL
    ═══════════════════════════════════════════════════════════ */
    "SES-C-05": {
        title: "Waterproofing — General",
        code: "SES-C-05",
        color: "#1565c0",
        icon: "💧",
        documents: [
            {
                id: "SES-C-05-001",
                name: "MoS – Substructure Waterproofing (Torch-Applied SBS Bituminous Membrane)",
                description: "Full torch-applied SBS bituminous membrane waterproofing to basement slabs, blinding and walls, including primer, two-layer application, detail treatment at penetrations and 24-hour flood test.",
                category: "Waterproofing",
                tags: ["waterproofing", "SBS", "bituminous membrane", "basement", "torch applied", "flood test"],
                revision: "Rev 2",
                status: "Approved",
                applicableTrades: ["Licensed Waterproofing Specialist"],
                sections: [
                    "1.0 Substrate Acceptance (Dry, Smooth, Grout-Filled Voids)",
                    "2.0 Solvent-Based Primer Application & Drying",
                    "3.0 SBS Torch-Applied Membrane – First Layer",
                    "4.0 SBS Torch-Applied Membrane – Second Layer (Cross Direction)",
                    "5.0 Lap Width (100mm Side Laps / 150mm End Laps)",
                    "6.0 Upstand & Cove Fillet Detail (Min. 200mm High)",
                    "7.0 Detail Treatment at Penetrations, Drains & Re-Entrant Corners",
                    "8.0 Flood Test (24-Hour Pond Test)",
                    "9.0 Drainage Protection Board Installation",
                    "10.0 Backfill Timing & Protection of Membrane"
                ]
            },
            {
                id: "SES-C-05-002",
                name: "MoS – Crystalline Cementitious Waterproofing (Xypex / Kryton Type)",
                description: "Application of crystalline waterproofing slurry coating to concrete surfaces by brush or spray as positive or negative-side treatment, with curing and penetration sealing.",
                category: "Waterproofing",
                tags: ["crystalline", "Xypex", "Kryton", "cementitious", "permeability", "concrete protection"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Waterproofing Specialist", "Civil Works"],
                sections: [
                    "1.0 Product Datasheet & Consultant Approval",
                    "2.0 Surface Preparation (SSD — Saturated Surface Dry)",
                    "3.0 Slurry Coat Application — Coat 1 (Brush / Spray)",
                    "4.0 Slurry Coat Application — Coat 2 (Opposite Direction)",
                    "5.0 Mist Curing (3–5 Days)",
                    "6.0 Penetration & Construction Joint Treatment",
                    "7.0 Negative-Side Application Technique",
                    "8.0 Inspection, Testing & Acceptance Criteria"
                ]
            },
            {
                id: "SES-C-05-003",
                name: "MoS – Wet Area Waterproofing (Bathroom, Kitchen & Balcony)",
                description: "Liquid-applied polyurethane or cementitious membrane waterproofing for all internal wet areas prior to tiling, with cove detailing, upstand heights and flood testing.",
                category: "Waterproofing",
                tags: ["wet area", "bathroom", "balcony", "liquid membrane", "PU", "cove detail"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Waterproofing Applicator", "Tiler"],
                sections: [
                    "1.0 Substrate Preparation & Priming",
                    "2.0 Cove Fillet at Floor-Wall Junction (Min. 25mm Radius)",
                    "3.0 Liquid Membrane — Coat 1 Application",
                    "4.0 Liquid Membrane — Coat 2 (Cross Direction)",
                    "5.0 Upstand Height (Min. 200mm Walls / 300mm Shower)",
                    "6.0 Reinforcement Fabric at Joints & External Corners",
                    "7.0 Flood Test (24-Hour, Min. 25mm Water Level)",
                    "8.0 Protection Board / Screed Before Tiling"
                ]
            },
            {
                id: "SES-C-05-004",
                name: "MoS – Flat Roof Waterproofing & Insulation (Inverted Warm Roof)",
                description: "Inverted warm flat roof system with screeded falls, vapour barrier, XPS insulation, two-layer SBS membrane, parapet detail and ballast or protection screed.",
                category: "Waterproofing",
                tags: ["flat roof", "roof waterproofing", "XPS", "falls screed", "inverted roof", "SBS"],
                revision: "Rev 2",
                status: "Approved",
                applicableTrades: ["Waterproofing Specialist", "Roofing Contractor"],
                sections: [
                    "1.0 Structural Slab Acceptance & Cleanliness Check",
                    "2.0 Falls Screed (Min. 1:80 Gradient)",
                    "3.0 Vapour Control Layer",
                    "4.0 XPS Thermal Insulation Board Laying",
                    "5.0 SBS Two-Layer Membrane System",
                    "6.0 Parapet & Upstand Treatment",
                    "7.0 Roof Outlet Detailing",
                    "8.0 Flood Test (24-Hour)",
                    "9.0 Protection Screed or Paving Slab on Pads"
                ]
            },
            {
                id: "SES-C-05-005",
                name: "MoS – Water Tank & Reservoir Waterproofing (Food-Grade Lining)",
                description: "Internal waterproofing of potable and non-potable water tanks using food-grade cementitious or epoxy coating systems with full water fill and disinfection.",
                category: "Waterproofing",
                tags: ["water tank", "cistern", "reservoir", "food grade", "epoxy lining", "WRAS"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Specialist Waterproofer"],
                sections: [
                    "1.0 Tank Surface Acceptance & Concrete Quality",
                    "2.0 Product Approval (Food-Grade / WRAS Compliant)",
                    "3.0 Primer Coat Application",
                    "4.0 Cementitious / Epoxy Lining Coats",
                    "5.0 Cove & Corner Treatment",
                    "6.0 Cure Period (Min. 7 Days)",
                    "7.0 Full Water Fill Test (24-Hour Pond Test)",
                    "8.0 Disinfection, Flush-Out & Suitability Certificate"
                ]
            },
            {
                id: "SES-C-05-006",
                name: "MoS – Cavity Drain (Dimple Membrane) Basement System",
                description: "Dimple membrane cavity drain system for basement walls as a type C waterproofing solution, with channel drains, sump and pump installation.",
                category: "Waterproofing",
                tags: ["cavity drain", "dimple membrane", "type C", "sump pump", "Newton", "basement"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Waterproofing Specialist"],
                sections: [
                    "1.0 Wall Substrate & Drainage Design",
                    "2.0 Dimple Membrane Fixing & Overlap",
                    "3.0 Channel Drain at Wall / Floor Junction",
                    "4.0 Sump Chamber Construction",
                    "5.0 Submersible Pump & Alarm Installation",
                    "6.0 Discharge Pipe Routing",
                    "7.0 Inspection Chamber & Access Covers"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-06  |  SUBSTRUCTURE
    ═══════════════════════════════════════════════════════════ */
    "SES-C-06": {
        title: "Substructure Works",
        code: "SES-C-06",
        color: "#4e342e",
        icon: "⛏️",
        documents: [
            {
                id: "SES-C-06-001",
                name: "MoS – Bored Pile Foundation Works",
                description: "Bored pile installation including layout setting out, boring, casing, cage fabrication, tremie concrete placement and integrity testing.",
                category: "Substructure",
                tags: ["piling", "bored pile", "foundation", "tremie", "PIT", "cross-hole sonic"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Piling Subcontractor", "Structural Engineer"],
                sections: [
                    "1.0 Pile Layout Setting Out & ID Numbering",
                    "2.0 Boring & Temporary Casing Installation",
                    "3.0 Base Cleanliness Verification",
                    "4.0 Reinforcement Cage Fabrication & Lowering",
                    "5.0 Tremie Pipe Concrete Placement",
                    "6.0 Pile Integrity Testing (PIT / CHSL)",
                    "7.0 Pile Cut-Off Level & Head Preparation",
                    "8.0 Static / High-Strain Load Testing"
                ]
            },
            {
                id: "SES-C-06-002",
                name: "MoS – Raft Foundation Construction",
                description: "Complete raft slab procedure from blinding through to backfill, including waterproofing, reinforcement, kicker formwork and concrete placement.",
                category: "Substructure",
                tags: ["raft", "foundation slab", "blinding", "kicker", "starter bar"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Structural Contractor", "Civil Works"],
                sections: [
                    "1.0 Blinding Concrete Placement (C15/C20)",
                    "2.0 Waterproofing Application (Ref SES-C-05)",
                    "3.0 Bottom Reinforcement Layer",
                    "4.0 Chairs, Spacers & Service Sleeves",
                    "5.0 Top Reinforcement Layer",
                    "6.0 Starter Bars & Kicker Formwork",
                    "7.0 Concrete Placement & Curing",
                    "8.0 Controlled Backfill Sequence"
                ]
            },
            {
                id: "SES-C-06-003",
                name: "MoS – Basement & Retaining Wall Construction",
                description: "In-situ RC retaining and basement wall construction with form tie design, waterstop placement, pour lift sequence and backfill timing.",
                category: "Substructure",
                tags: ["retaining wall", "basement wall", "waterstop", "pour lift", "hydrophilic strip"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Structural Contractor"],
                sections: [
                    "1.0 Kicker & Starter Bar Inspection",
                    "2.0 Waterstop Type & Location (PVC / Hydrophilic)",
                    "3.0 Formwork & Form Tie Design",
                    "4.0 Reinforcement Inspection Checklist",
                    "5.0 Pour Lift Height (Max 3m per Lift)",
                    "6.0 Window Vibration & Observation",
                    "7.0 Construction Joint Preparation",
                    "8.0 Striking Criteria & Backfill Timing",
                    "9.0 Drainage Layer Behind Retaining Wall"
                ]
            },
            {
                id: "SES-C-06-004",
                name: "MoS – Sheet Pile & Ground Anchor Temporary Shoring",
                description: "Temporary earth retention using sheet piles or soldier piles with tie-back anchors, monitoring programme and decommissioning.",
                category: "Substructure",
                tags: ["shoring", "sheet pile", "ground anchor", "soldier pile", "inclinometer"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Shoring Specialist"],
                sections: [
                    "1.0 Shoring Design Basis & Approval",
                    "2.0 Sheet Pile / Soldier Pile Installation",
                    "3.0 Lagging / Infill Panels",
                    "4.0 Tie-Back Anchor Drilling & Grouting",
                    "5.0 Anchor Load Testing",
                    "6.0 Monitoring (Inclinometers, Settlement Pins)",
                    "7.0 Decommissioning & Removal"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-07  |  SUPERSTRUCTURE
    ═══════════════════════════════════════════════════════════ */
    "SES-C-07": {
        title: "Superstructure Works",
        code: "SES-C-07",
        color: "#546e7a",
        icon: "🏗️",
        documents: [
            {
                id: "SES-C-07-001",
                name: "MoS – RC Columns, Shear Walls & Core Walls",
                description: "In-situ reinforced concrete columns and wall elements above ground including setting out, formwork, reinforcement, concrete and curing.",
                category: "Superstructure",
                tags: ["RC column", "shear wall", "core wall", "in-situ concrete", "superstructure"],
                revision: "Rev 2",
                status: "Approved",
                applicableTrades: ["Structural Contractor"],
                sections: [
                    "1.0 Setting Out & Kicker Inspection",
                    "2.0 Reinforcement Cage Assembly & Check",
                    "3.0 Formwork Erection & Alignment Tolerance",
                    "4.0 Pre-Pour Inspection (ITP Hold Point)",
                    "5.0 Concrete Placement (Window / Elephant Trunk)",
                    "6.0 Vibration Procedure",
                    "7.0 De-shuttering Criteria",
                    "8.0 Surface Finish & Defect Check",
                    "9.0 Curing Method & Duration"
                ]
            },
            {
                id: "SES-C-07-002",
                name: "MoS – RC Suspended Slabs, Beams & Transfer Structures",
                description: "Procedure for in-situ suspended slabs and beams including propping, reinforcement, pour sequence and back-propping.",
                category: "Superstructure",
                tags: ["RC slab", "beam", "transfer slab", "propping", "pour sequence"],
                revision: "Rev 3",
                status: "Approved",
                applicableTrades: ["Structural Contractor", "Civil Works"],
                sections: [
                    "1.0 Slab Thickness & Level Control",
                    "2.0 Propping Grid & Spacing Design",
                    "3.0 Beam Formwork & Side Form",
                    "4.0 Bottom Reinforcement Layer",
                    "5.0 MEP Sleeves & Block-Outs",
                    "6.0 Top Reinforcement Layer",
                    "7.0 Pour Sequence & Construction Joint Locations",
                    "8.0 Concrete Pump Placement & Spread",
                    "9.0 Slab Level Control (±3mm per 3m)",
                    "10.0 De-propping Criteria & Back-Propping"
                ]
            },
            {
                id: "SES-C-07-003",
                name: "MoS – Post-Tensioned Flat Slab (Bonded & Unbonded Systems)",
                description: "PT slab method including tendon profile, pocket formers, stressing sequence, elongation records and grouting.",
                category: "Superstructure",
                tags: ["post-tension", "PT slab", "stressing", "unbonded tendon", "elongation"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["PT Specialist", "Structural Engineer"],
                sections: [
                    "1.0 Tendon Layout Profile & Drawing Review",
                    "2.0 Pocket Former & Dead-End Anchor Casting",
                    "3.0 PT Tendon / Duct Installation",
                    "4.0 Concrete Placement & Curing to Required Strength",
                    "5.0 Stressing Age (Min. Cube Strength Before Stressing)",
                    "6.0 Stressing Sequence & Jack Calibration Certificate",
                    "7.0 Elongation Measurement vs Theoretical (±7%)",
                    "8.0 Grout Injection — Bonded System",
                    "9.0 Tail Cutting & Pocket Grouting",
                    "10.0 As-Built Stressing Records Submission"
                ]
            },
            {
                id: "SES-C-07-004",
                name: "MoS – Precast Concrete Element Erection",
                description: "Factory acceptance, transport, storage, crane erection and connection of precast columns, beams, hollow-core slabs, stairs and cladding panels.",
                category: "Superstructure",
                tags: ["precast", "hollow core slab", "precast stairs", "crane erection", "structural topping"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Precast Specialist", "Crane Operator"],
                sections: [
                    "1.0 Factory Acceptance & QAP Review",
                    "2.0 Transport & Delivery Documentation",
                    "3.0 Dunnage Storage on Site",
                    "4.0 Certified Lift Plan & Crane Selection",
                    "5.0 Bearing Length & Setting-Out Accuracy",
                    "6.0 Temporary Bracing Until Grouted",
                    "7.0 Grout Pocket, Structural Topping & Tying Bars",
                    "8.0 Connection Weld or Mechanical Fix Inspection"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-08  |  EXTERIOR ENCLOSURE / FAÇADE
    ═══════════════════════════════════════════════════════════ */
    "SES-C-08": {
        title: "Exterior Enclosure & Façade",
        code: "SES-C-08",
        color: "#00838f",
        icon: "🏢",
        documents: [
            {
                id: "SES-C-08-001",
                name: "MoS – Aluminium Curtain Wall, Windows & Louvres",
                description: "System aluminium curtain walling installation — anchor brackets, mullion/transom, glazing, gasket sealing and water/air infiltration testing per ASTM/BS EN standards.",
                category: "Façade",
                tags: ["curtain wall", "aluminium", "glazing", "window", "unitised", "water test"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Façade / Glazing Specialist"],
                sections: [
                    "1.0 Anchor Bracket Fixing & Levelling",
                    "2.0 Structural Mullion Alignment",
                    "3.0 Transom, Infill Panel & Vision Panel Installation",
                    "4.0 Gasket, Silicone Seal & Pressure Plate",
                    "5.0 Mock-Up Test Panel Fabrication",
                    "6.0 Water Infiltration Test (ASTM E1105 / BS EN 12155)",
                    "7.0 Air Permeability Test (BS EN 12153)",
                    "8.0 Wind Resistance Deflection Test",
                    "9.0 Touch-Up, Protection Film & Final Cleaning"
                ]
            },
            {
                id: "SES-C-08-002",
                name: "MoS – External Wall Insulation & Render (ETICS / EIFS)",
                description: "ETICS / EIFS external thermal insulation composite system on block or concrete substrates with mesh reinforcement, base coat and textured decorative render.",
                category: "Façade",
                tags: ["ETICS", "EIFS", "EPS insulation", "external render", "base coat", "mesh"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Façade Specialist", "Plasterer"],
                sections: [
                    "1.0 Substrate Flatness Check (±5mm per 2m)",
                    "2.0 EPS Board Adhesive (Dab & Bead Method)",
                    "3.0 Mechanical Fastener Pattern (6 per m²)",
                    "4.0 Fibreglass Mesh Reinforcement Layer",
                    "5.0 Base Coat Application (Min. 6mm)",
                    "6.0 Decorative Textured Render Coat",
                    "7.0 Movement & Expansion Joint Details",
                    "8.0 Window Reveal, Sill & Parapet Capping"
                ]
            },
            {
                id: "SES-C-08-003",
                name: "MoS – Natural Stone & GRC Cladding Panel Installation",
                description: "Natural stone or glass-fibre reinforced concrete (GRC) panel cladding system — back-up wall, bracket fixing, panel erection, movement joints and silicone sealing.",
                category: "Façade",
                tags: ["stone cladding", "GRC cladding", "bracket system", "movement joint", "silicone"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Stone / GRC Cladding Specialist"],
                sections: [
                    "1.0 Structural Substrate Assessment",
                    "2.0 Anchor Bracket System Installation",
                    "3.0 Panel Grid Setting-Out",
                    "4.0 Panel Handling, Lifting & Installation",
                    "5.0 Movement Joint Width & Compressible Filler",
                    "6.0 Low-Modulus Silicone Sealant Application",
                    "7.0 Final Cleaning & Protection"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-09  |  ROOFING
    ═══════════════════════════════════════════════════════════ */
    "SES-C-09": {
        title: "Roofing Works",
        code: "SES-C-09",
        color: "#37474f",
        icon: "🏠",
        documents: [
            {
                id: "SES-C-09-001",
                name: "MoS – Flat Roof Waterproofing, Insulation & Ballast",
                description: "Complete flat roof build-up: slab acceptance, falls screed, vapour barrier, XPS insulation, two-layer SBS membrane, parapet detailing and protection.",
                category: "Roofing",
                tags: ["flat roof", "SBS membrane", "XPS insulation", "falls screed", "parapet"],
                revision: "Rev 2",
                status: "Approved",
                applicableTrades: ["Waterproofing Specialist", "Roofer"],
                sections: [
                    "1.0 Slab Acceptance & Cleaning",
                    "2.0 Falls Screed (Min. 1:80)",
                    "3.0 Vapour Control Layer",
                    "4.0 XPS / EPS Thermal Insulation",
                    "5.0 SBS Membrane Layer 1 & 2",
                    "6.0 Parapet, Upstand & Outlet Detailing",
                    "7.0 24-Hour Flood Test",
                    "8.0 Protection Screed or Paving Slabs on Pedestals"
                ]
            },
            {
                id: "SES-C-09-002",
                name: "MoS – Standing Seam Metal Deck Roofing",
                description: "Standing seam metal roof panel installation on purlins with thermal break, ridge/valley/eaves detailing and leak testing.",
                category: "Roofing",
                tags: ["metal deck", "standing seam", "metal roof", "purlin", "eaves flashing"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Metal Roof Specialist"],
                sections: [
                    "1.0 Purlin Alignment & Spacing Check",
                    "2.0 Thermal Break Layer",
                    "3.0 Metal Panel Profile Selection",
                    "4.0 Panel Installation & Seaming",
                    "5.0 Ridge, Valley & Hip Details",
                    "6.0 Eaves, Fascia & Gutter Flashing",
                    "7.0 Penetration Flashings & Seals",
                    "8.0 Hose Test After Completion"
                ]
            },
            {
                id: "SES-C-09-003",
                name: "MoS – Roof Drainage, Gutters & Rainwater Downpipes",
                description: "Drainage outlet positions, gutter sizing, downpipe routing to underground storm system and overflow provision.",
                category: "Roofing",
                tags: ["roof drainage", "gutter", "downpipe", "rainwater", "overflow"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Plumber", "Roofer"],
                sections: [
                    "1.0 Outlet & Sump Position",
                    "2.0 Gravity Gradient Check (Min. 1:60)",
                    "3.0 Gutter Type & Bracket Spacing",
                    "4.0 Expansion Joints in Long Gutter Runs",
                    "5.0 Downpipe Connection to Underground",
                    "6.0 Overflow Provision & Scupper Size",
                    "7.0 Flow Rate Acceptance Test"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-10  |  INTERIOR CONSTRUCTION & FINISHES
    ═══════════════════════════════════════════════════════════ */
    "SES-C-10": {
        title: "Interior Construction & Finishes",
        code: "SES-C-10",
        color: "#6a1b9a",
        icon: "🪟",
        documents: [
            {
                id: "SES-C-10-001",
                name: "MoS – Internal Plastering (Sand-Cement & Gypsum Systems)",
                description: "Scratch coat, browning coat and gypsum finish coat application on block, concrete and stud walls with corner bead installation.",
                category: "Interior Finishes",
                tags: ["plastering", "gypsum", "skim coat", "render", "browning", "corner bead"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Plasterer"],
                sections: [
                    "1.0 Substrate Preparation & Dampening",
                    "2.0 PVA Bonding Agent on Concrete Substrate",
                    "3.0 Mechanical Key (Scratch Coat)",
                    "4.0 Plaster Dot & Screed Line Setting",
                    "5.0 Browning / Float Coat",
                    "6.0 Gypsum / Multi-Finish Top Coat",
                    "7.0 Corner Bead & Stop Bead Installation",
                    "8.0 Cure & Drying Time Before Painting"
                ]
            },
            {
                id: "SES-C-10-002",
                name: "MoS – Wall & Floor Tiling (Porcelain, Marble, Ceramic)",
                description: "Large-format tile installation including setting-out, adhesive selection, grout joint sizing, movement joints, stone sealing and protection.",
                category: "Interior Finishes",
                tags: ["tiling", "porcelain", "marble", "grout", "large format", "expansion joint"],
                revision: "Rev 2",
                status: "Approved",
                applicableTrades: ["Tiler", "Stone Mason"],
                sections: [
                    "1.0 Substrate Flatness (3mm under 2m)",
                    "2.0 Layout & Centre-Line Setting-Out",
                    "3.0 Adhesive Selection & Notched Trowel Size",
                    "4.0 Tile Cutting & Aluminium Edge Profiles",
                    "5.0 Spacer Size & Grout Joint Width",
                    "6.0 Movement & Expansion Joints (6mm min. at Perimeter)",
                    "7.0 Grouting Method, Colour & Sealant",
                    "8.0 Stone Impregnation Sealer Application",
                    "9.0 Protection Film & Curing Board Until Handover"
                ]
            },
            {
                id: "SES-C-10-003",
                name: "MoS – Suspended Ceiling Systems (Metal Grid & Plasterboard)",
                description: "Metal grid exposed/concealed ceiling systems and plasterboard suspended ceilings with hanger wire, level control and service coordination.",
                category: "Interior Finishes",
                tags: ["suspended ceiling", "false ceiling", "grid ceiling", "plasterboard", "MEP coordination"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Drywall / Ceiling Specialist"],
                sections: [
                    "1.0 MEP Service Coordination Above Ceiling Zone",
                    "2.0 Grid Layout & Centre-Line Setting-Out",
                    "3.0 Hanger Wire & Main Runner Installation",
                    "4.0 Cross-T & Secondary Grid",
                    "5.0 Tile / Board Placement",
                    "6.0 Light Fitting & Vent Framing",
                    "7.0 Access Panel Positions",
                    "8.0 Level & Deflection Check (±3mm)"
                ]
            },
            {
                id: "SES-C-10-004",
                name: "MoS – Metal Stud Partition & Drywall Systems",
                description: "Metal stud partition wall construction with plasterboard, acoustic mineral wool, fire-rated assemblies and moisture-resistant board in wet areas.",
                category: "Interior Finishes",
                tags: ["drylining", "stud partition", "plasterboard", "acoustic", "fire rated", "drywall"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Drywall Specialist"],
                sections: [
                    "1.0 Wall Layout & Setting-Out",
                    "2.0 Track & Stud Selection (Acoustic / Structural)",
                    "3.0 Mineral Wool Acoustic Infill",
                    "4.0 Fire-Rated Assembly Requirements",
                    "5.0 Plasterboard Fixing (Staggered Joints)",
                    "6.0 Tape, Joint Compound & Skim Finish",
                    "7.0 Door & Opening Frames",
                    "8.0 Moisture-Resistant Board in Wet Areas"
                ]
            },
            {
                id: "SES-C-10-005",
                name: "MoS – Internal Painting & Decorating",
                description: "Interior paint system on walls and ceilings: surface preparation, alkali-resisting primer, undercoat and minimum two finish coats.",
                category: "Interior Finishes",
                tags: ["painting", "emulsion", "primer", "finish coats", "coverage rate"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Painter / Decorator"],
                sections: [
                    "1.0 Surface Condition Check (Dry, Crack-Free)",
                    "2.0 Filling, Sanding & Spot-Priming",
                    "3.0 Alkali-Resisting Primer Coat",
                    "4.0 Undercoat Application (Where Specified)",
                    "5.0 Finish Coats (Minimum 2 Full Coats)",
                    "6.0 Coverage Rate Verification",
                    "7.0 Adjacent Finish Protection",
                    "8.0 Touch-Up & Final Sheen Check"
                ]
            },
            {
                id: "SES-C-10-006",
                name: "MoS – Raised Access Flooring & Anti-Static Systems",
                description: "Pedestal-supported raised access floor installation for offices and data centres with level tolerance, load rating and anti-static earthing.",
                category: "Interior Finishes",
                tags: ["raised floor", "access floor", "pedestal", "data centre", "anti-static"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Raised Floor Specialist"],
                sections: [
                    "1.0 Sub-Floor Preparation & Cleanliness",
                    "2.0 Grid Layout & Starting Point",
                    "3.0 Pedestal Height Levelling (±1mm)",
                    "4.0 Panel Installation & Clip-In",
                    "5.0 Service Cutouts",
                    "6.0 Anti-Static Earthing Connections",
                    "7.0 Load Rating Verification"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-11  |  CONVEYING SYSTEMS
    ═══════════════════════════════════════════════════════════ */
    "SES-C-11": {
        title: "Conveying Systems",
        code: "SES-C-11",
        color: "#1a237e",
        icon: "🛗",
        documents: [
            {
                id: "SES-C-11-001",
                name: "MoS – Passenger Lift Installation & Statutory Commissioning",
                description: "Lift shaft preparation, guide rail installation, car assembly, machine room/MRL drive, safety gear tests and civil authority commissioning certificate.",
                category: "Conveying Systems",
                tags: ["lift", "elevator", "guide rail", "MRL", "safety gear", "DDA"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Lift OEM Specialist", "Civil Works"],
                sections: [
                    "1.0 Shaft Dimensional Tolerance Verification",
                    "2.0 Guide Rail Bracket Fixing & Plumb",
                    "3.0 Machine Room / MRL Drive Installation",
                    "4.0 Car Sling, Cabin & Counterweight Assembly",
                    "5.0 Electrical Wiring & Controller Connection",
                    "6.0 Safety Device Testing (Overspeed Governor & Buffer)",
                    "7.0 Load Test (125% Rated Load)",
                    "8.0 Authority Inspection (DDA / Municipality) & Certificate"
                ]
            },
            {
                id: "SES-C-11-002",
                name: "MoS – Escalator & Moving Walk Installation",
                description: "Escalator and moving walkway erection including civil support verification, truss installation, step chain, drive, handrail and safety commissioning.",
                category: "Conveying Systems",
                tags: ["escalator", "moving walk", "travelator", "step chain", "handrail drive"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Escalator OEM Specialist"],
                sections: [
                    "1.0 Civil Support Truss & Pit Verification",
                    "2.0 Escalator Truss Lifting & Alignment",
                    "3.0 Step Chain & Sprocket Assembly",
                    "4.0 Main Drive & Motor Connection",
                    "5.0 Handrail Drive & Pressure Adjustment",
                    "6.0 Safety Comb, Step Demarcation & Lighting",
                    "7.0 Braking Distance & Safety System Test",
                    "8.0 Authority Commissioning Sign-Off"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-12  |  MEP
    ═══════════════════════════════════════════════════════════ */
    "SES-C-12": {
        title: "MEP — Mechanical, Electrical & Plumbing",
        code: "SES-C-12",
        color: "#1b5e20",
        icon: "⚡",
        documents: [
            {
                id: "SES-C-12-001",
                name: "MoS – HVAC Ductwork Fabrication & Installation",
                description: "Sheet metal ductwork fabrication, support hangers, thermal insulation, AHU/FCU connections and TAB per SMACNA standards.",
                category: "Mechanical",
                tags: ["HVAC", "ducting", "AHU", "FCU", "SMACNA", "TAB", "duct insulation"],
                revision: "Rev 2",
                status: "Approved",
                applicableTrades: ["HVAC Subcontractor"],
                sections: [
                    "1.0 Duct Sizing & Fabrication (SMACNA)",
                    "2.0 Hanger & Support Spacing",
                    "3.0 Duct Insulation (Fire-Rated in Risers)",
                    "4.0 Flexible Connector at Equipment",
                    "5.0 Air Leakage Test (Class B / C)",
                    "6.0 TAB – Testing, Adjusting & Balancing",
                    "7.0 As-Built Drawings"
                ]
            },
            {
                id: "SES-C-12-002",
                name: "MoS – Chilled & Hot Water Pipework Systems",
                description: "Chilled water and LPHW supply/return pipework installation including insulation, pressure testing and chemical cleaning.",
                category: "Mechanical",
                tags: ["chilled water", "LPHW", "pipework", "insulation", "pressure test"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Mechanical Plumber"],
                sections: [
                    "1.0 Pipe Material & Jointing Method",
                    "2.0 Hanger & Support Criteria",
                    "3.0 Closed-Cell Pipe Insulation",
                    "4.0 Pressure Test (1.5× Working Pressure, 24hrs)",
                    "5.0 Chemical Flush & Inhibitor",
                    "6.0 Flow Rate Balancing"
                ]
            },
            {
                id: "SES-C-12-003",
                name: "MoS – Plumbing – Sanitary, Cold & Hot Water Supply",
                description: "Internal CW/HW supply and sanitary drainage pipe installation with pressure tests, drainage falls and commissioning.",
                category: "Plumbing",
                tags: ["plumbing", "sanitary", "CPVC", "PPR", "UPVC", "drainage fall"],
                revision: "Rev 2",
                status: "Approved",
                applicableTrades: ["Plumbing Subcontractor"],
                sections: [
                    "1.0 Pipe Material Selection (CPVC / PPR / UPVC)",
                    "2.0 Pipe Routing & Sleeve Locations",
                    "3.0 Hot Water Insulation",
                    "4.0 Cold Water Pressure Test (10 bar, 1hr)",
                    "5.0 Sanitary Drainage Fall (Min. 1:40)",
                    "6.0 Smoke / Ball Test for Drainage",
                    "7.0 Flow Rate & Commissioning"
                ]
            },
            {
                id: "SES-C-12-004",
                name: "MoS – Fire Sprinkler System (Wet-Pipe, NFPA 13)",
                description: "NFPA 13 wet-pipe sprinkler installation, hydrostatic test and Civil Defence authority inspection.",
                category: "Fire Protection",
                tags: ["sprinkler", "fire suppression", "NFPA 13", "wet pipe", "Civil Defence"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Fire Protection Specialist"],
                sections: [
                    "1.0 Hydraulic Design Approval",
                    "2.0 Pipe Installation (Schedule 40 Black Steel)",
                    "3.0 Head Selection, Type & Coverage Area",
                    "4.0 Hydrostatic Test (200 psi / 2hrs)",
                    "5.0 Alarm Valve & Detection Loop",
                    "6.0 Civil Defence Inspection & Approval"
                ]
            },
            {
                id: "SES-C-12-005",
                name: "MoS – Electrical Containment, Cabling & LV Wiring",
                description: "Cable tray, conduit routing, LV cabling, DB terminations, IR testing and earth continuity testing.",
                category: "Electrical",
                tags: ["electrical", "cable tray", "conduit", "LV wiring", "IR test", "earth continuity"],
                revision: "Rev 2",
                status: "Approved",
                applicableTrades: ["Electrical Subcontractor"],
                sections: [
                    "1.0 Cable Tray / Ladder Routing & Clearances",
                    "2.0 Conduit Sizing & Installation",
                    "3.0 Cable Selection, Pulling & Pulling Tension",
                    "4.0 Termination at DBs & MCCs",
                    "5.0 Insulation Resistance Test (IR — 500V DC)",
                    "6.0 Earth Continuity Test",
                    "7.0 DEWA / Authority Inspection"
                ]
            },
            {
                id: "SES-C-12-006",
                name: "MoS – Earthing & Lightning Protection (IEC 62305)",
                description: "Earthing electrode network, main bonding, air terminals and down conductors per IEC 62305.",
                category: "Electrical",
                tags: ["earthing", "lightning protection", "IEC 62305", "LPS", "SPD", "grounding"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Electrical Subcontractor", "LPS Specialist"],
                sections: [
                    "1.0 Earth Electrode Installation",
                    "2.0 Earth Resistance Test (< 1Ω Target)",
                    "3.0 Main Equipotential Bonding Bar",
                    "4.0 Air Terminal & Down Conductors",
                    "5.0 SPD at Main LV Panel",
                    "6.0 Authority Inspection"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-20  |  SITEWORK & EXTERNAL WORKS
    ═══════════════════════════════════════════════════════════ */
    "SES-C-20": {
        title: "Sitework & External Works",
        code: "SES-C-20",
        color: "#e65100",
        icon: "🛣️",
        documents: [
            {
                id: "SES-C-20-001",
                name: "MoS – Roads, Car Parks & Interlocking Paving",
                description: "Sub-base, asphalt layers and interlocking paver installation for roads, driveways and car parks.",
                category: "External Works",
                tags: ["asphalt", "interlocking paver", "road", "car park", "subbase", "CBR"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Civil / Roads Contractor"],
                sections: [
                    "1.0 Sub-Grade Preparation & Proof Roll",
                    "2.0 Sub-Base (CBR ≥ 30%)",
                    "3.0 Aggregate Base Course",
                    "4.0 Binder Course Asphalt",
                    "5.0 Wearing Course Asphalt",
                    "6.0 Core Samples & Density Testing",
                    "7.0 Interlocking Paver Bedding Sand & Setting-Out"
                ]
            },
            {
                id: "SES-C-20-002",
                name: "MoS – Storm Water Drainage & Manholes",
                description: "Storm water trench excavation, bedding, pipe installation, manhole construction, backfill and CCTV survey.",
                category: "External Works",
                tags: ["storm water", "drainage", "manhole", "HDPE", "CCTV", "backfill"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Civil Works"],
                sections: [
                    "1.0 Trench Excavation & Shoring",
                    "2.0 Pipe Bedding (10mm Gravel)",
                    "3.0 HDPE / RCC Pipe Jointing",
                    "4.0 Manhole Construction (Precast / Brick)",
                    "5.0 Backfill & Compaction (95% Proctor)",
                    "6.0 CCTV Drainage Survey"
                ]
            },
            {
                id: "SES-C-20-003",
                name: "MoS – Boundary Wall, Gate & Perimeter Fence",
                description: "Masonry or precast boundary wall, automated sliding gate and security fencing installation.",
                category: "External Works",
                tags: ["boundary wall", "gate", "fence", "perimeter", "security"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Civil Works", "Steel Fabricator"],
                sections: [
                    "1.0 Setting Out & Strip Foundation",
                    "2.0 Masonry / Precast Panel Erection",
                    "3.0 Steel Gate Frame Fabrication & Welding",
                    "4.0 Gate Motor & Access Control",
                    "5.0 Anti-Corrosion Paint & Finishing"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-21  |  LANDSCAPING
    ═══════════════════════════════════════════════════════════ */
    "SES-C-21": {
        title: "Landscaping & Soft Works",
        code: "SES-C-21",
        color: "#2e7d32",
        icon: "🌿",
        documents: [
            {
                id: "SES-C-21-001",
                name: "MoS – Landscape Planting, Turfing & Drip Irrigation",
                description: "Topsoil preparation, tree planting, turf laying and automated drip irrigation installation.",
                category: "Landscaping",
                tags: ["landscaping", "irrigation", "planting", "turf", "trees", "drip system"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Landscaping Subcontractor"],
                sections: [
                    "1.0 Topsoil Preparation & Amendment",
                    "2.0 Tree Pit Construction & Guying",
                    "3.0 Planting Schedule & Species Approval",
                    "4.0 Drip Irrigation Main & Lateral Lines",
                    "5.0 Controller & Solenoid Programming",
                    "6.0 Turf Laying / Grass Seeding",
                    "7.0 Defects Period Maintenance Watering"
                ]
            },
            {
                id: "SES-C-21-002",
                name: "MoS – Hardscape Paving, Decking & External Furniture",
                description: "External stone/porcelain paving, timber decking, pergola structures and street furniture installation.",
                category: "Landscaping",
                tags: ["hardscape", "decking", "pergola", "external paving", "street furniture"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Landscaping Subcontractor", "Civil Works"],
                sections: [
                    "1.0 Sub-Base & Bedding Layer",
                    "2.0 Stone / Porcelain Paver Setting",
                    "3.0 Deck Board Fixing & Gap Setting",
                    "4.0 Pergola Steel Frame & Anchor",
                    "5.0 Furniture Anchorage & Levelling",
                    "6.0 External Lighting Integration"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-31  |  STRUCTURAL CONCRETE (DETAIL)
    ═══════════════════════════════════════════════════════════ */
    "SES-C-31": {
        title: "Structural Concrete — Detail Works",
        code: "SES-C-31",
        color: "#455a64",
        icon: "🏗️",
        documents: [
            {
                id: "SES-C-31-001",
                name: "MoS – Concrete Pour — Slabs & Suspended Decks",
                description: "In-situ slab pour with pump layout, vibration strategy, level control and curing.",
                category: "Structural Concrete",
                tags: ["concrete pour", "slab", "construction joint", "pump", "curing compound"],
                revision: "Rev 3",
                status: "Approved",
                applicableTrades: ["Structural Contractor", "Ready-Mix Supplier"],
                sections: [
                    "1.0 Pre-Pour ITP Hold Point Inspection",
                    "2.0 Pour Sequence & Construction Joint Map",
                    "3.0 Ready-Mix Delivery Schedule",
                    "4.0 Pump Boom Reach Plan",
                    "5.0 Vibrator Insertion Spacing",
                    "6.0 Level Screed Tolerance (±3mm per 3m)",
                    "7.0 Curing Compound or Wet Curing",
                    "8.0 Cube Sampling Frequency"
                ]
            },
            {
                id: "SES-C-31-002",
                name: "MoS – Rebar Fixing & Mechanical Coupler Installation",
                description: "Detailed rebar fixing with BBS, cover spacers, mechanical couplers and ITP pre-pour sign-off.",
                category: "Structural Concrete",
                tags: ["rebar", "BBS", "cover spacer", "mechanical coupler", "pre-pour check"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Steel Fixer", "QA/QC Engineer"],
                sections: [
                    "1.0 BBS Interpretation & Verification",
                    "2.0 Lap & Anchorage Length Check",
                    "3.0 Cover Spacer Selection & Placement",
                    "4.0 Mechanical Coupler Type & Torque",
                    "5.0 Tying Wire Method",
                    "6.0 Pre-Pour Inspection Checklist"
                ]
            },
            {
                id: "SES-C-31-003",
                name: "MoS – Concrete Repair, Grouting & Stitching",
                description: "Honeycombing, crack and delamination repair using polymer mortars and epoxy injection.",
                category: "Structural Concrete",
                tags: ["concrete repair", "epoxy injection", "polymer mortar", "stitching"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Repair Specialist", "QA/QC Engineer"],
                sections: [
                    "1.0 Defect Mapping & Consultant Approval",
                    "2.0 Breakout Profile Preparation",
                    "3.0 Crack Injection (Epoxy / PU Foam)",
                    "4.0 Polymer Repair Mortar Placement",
                    "5.0 Stitching Bar Technique",
                    "6.0 Anti-Carbonation Coating",
                    "7.0 Records & Warranty"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-32  |  STRUCTURAL STEELWORK
    ═══════════════════════════════════════════════════════════ */
    "SES-C-32": {
        title: "Structural Steelwork",
        code: "SES-C-32",
        color: "#212121",
        icon: "⚙️",
        documents: [
            {
                id: "SES-C-32-001",
                name: "MoS – Structural Steel Fabrication, Surface Prep & Erection",
                description: "Factory fabrication, Sa 2.5 blast cleaning, primer coating, transport, erection sequence and final coating.",
                category: "Structural Steel",
                tags: ["steel fabrication", "erection", "Sa 2.5", "primer", "steelwork"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Steel Fabricator", "Erection Crew"],
                sections: [
                    "1.0 Mill Certificate & Material Certification",
                    "2.0 Fabrication Shop Inspection",
                    "3.0 Surface Preparation (Sa 2.5 Abrasive Blast)",
                    "4.0 Primer & Protective Coating System",
                    "5.0 Transport & Lifting Plan",
                    "6.0 Erection Sequence & Alignment Tolerance",
                    "7.0 Connection Inspection (Bolted & Welded)",
                    "8.0 Final Topcoat & Touch-Up"
                ]
            },
            {
                id: "SES-C-32-002",
                name: "MoS – Structural Welding (WPS / WQT / NDT)",
                description: "Weld procedure specification, welder qualification and NDT inspection (UT/MPI) for all structural connections.",
                category: "Structural Steel",
                tags: ["WPS", "WQT", "NDT", "UT", "MPI", "weld inspection"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Certified Welders", "NDE Inspector"],
                sections: [
                    "1.0 Welding Procedure Specification (WPS)",
                    "2.0 Welder Qualification Test (WQT)",
                    "3.0 Pre-Heat & Interpass Temperature",
                    "4.0 Visual Weld Inspection (VT)",
                    "5.0 NDT — Ultrasonic (UT) / Magnetic Particle (MPI)",
                    "6.0 Weld Defect Repair Procedure"
                ]
            },
            {
                id: "SES-C-32-003",
                name: "MoS – High-Strength Friction Grip (HSFG) Bolt Installation",
                description: "Snug-tighten and final torque procedure for HSFG slip-critical bolted connections.",
                category: "Structural Steel",
                tags: ["HSFG", "bolt", "torque", "slip critical", "BS EN 1090"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Steel Erection Crew"],
                sections: [
                    "1.0 Bolt Material Certification",
                    "2.0 Hole Tolerance & Fit-Up",
                    "3.0 Snug-Tighten Pass",
                    "4.0 Final Torque (Calibrated Torque Wrench)",
                    "5.0 Inspection Marking, Records & Witness"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       Vol-I-A  |  PROJECT MANAGEMENT & MOBILISATION
    ═══════════════════════════════════════════════════════════ */
    "Vol-I-A": {
        title: "Project Management & Mobilisation",
        code: "Vol-I-Section-A",
        color: "#4a148c",
        icon: "📋",
        documents: [
            {
                id: "VOL-A-001",
                name: "MoS – Project Execution Plan (PEP)",
                description: "Overarching project execution plan covering organisation chart, communication matrix, programme strategy, procurement approach and key performance targets.",
                category: "Project Management",
                tags: ["PEP", "execution plan", "organisation", "KPI", "communication matrix"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Project Manager", "Site Manager"],
                sections: [
                    "1.0 Project Overview & Contract Summary",
                    "2.0 Organisation Chart & Key Personnel",
                    "3.0 Communication & Reporting Matrix",
                    "4.0 Programme & Milestone Strategy",
                    "5.0 Procurement & Subcontracting Approach",
                    "6.0 HSE & Quality Performance Targets",
                    "7.0 Risk Register Overview"
                ]
            },
            {
                id: "VOL-A-002",
                name: "MoS – Subcontractor Onboarding & Coordination",
                description: "Procedure for prequalifying, mobilising, monitoring and coordinating all specialist subcontractors on site.",
                category: "Project Management",
                tags: ["subcontractor", "coordination", "prequalification", "onboarding", "RAMS"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Project Manager", "Contracts Engineer"],
                sections: [
                    "1.0 Subcontractor Prequalification Criteria",
                    "2.0 Scope of Work & IFC Drawing Issue",
                    "3.0 Site Induction & RAMS Review",
                    "4.0 Progress Monitoring & Reporting",
                    "5.0 Interface & Coordination Meetings",
                    "6.0 Payment Applications & Claims"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       Vol-I-B  |  HEALTH, SAFETY & ENVIRONMENT
    ═══════════════════════════════════════════════════════════ */
    "Vol-I-B": {
        title: "Health, Safety & Environment (HSE)",
        code: "Vol-I-Section-B",
        color: "#b71c1c",
        icon: "⛑️",
        documents: [
            {
                id: "VOL-B-001",
                name: "MoS – Site HSE Induction & Toolbox Talk Programme",
                description: "Mandatory site induction for all workers and structured weekly toolbox talk administration.",
                category: "HSE",
                tags: ["induction", "safety", "toolbox talk", "PPE", "emergency"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["All Trades"],
                sections: [
                    "1.0 Site Induction Content & Duration",
                    "2.0 Mandatory PPE Requirements",
                    "3.0 Emergency Assembly Points & Procedures",
                    "4.0 Weekly Toolbox Talk Schedule",
                    "5.0 Attendance & Record Keeping"
                ]
            },
            {
                id: "VOL-B-002",
                name: "MoS – Working at Height (Scaffold, MEWP & Ladders)",
                description: "All working-at-height controls including scaffold erection, green/red tag inspection, MEWP pre-checks and fall arrest systems.",
                category: "HSE",
                tags: ["working at height", "scaffold", "MEWP", "fall arrest", "green tag"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Scaffolders", "All Trades at Height"],
                sections: [
                    "1.0 Task-Specific Risk Assessment",
                    "2.0 Scaffold Erection & Inspection (Green/Red Tag)",
                    "3.0 MEWP Pre-Use Inspection Checklist",
                    "4.0 Ladder 4:1 Angle & Securing Method",
                    "5.0 Fall Arrest Harness & Anchor Requirements",
                    "6.0 Emergency Rescue at Height Plan"
                ]
            },
            {
                id: "VOL-B-003",
                name: "MoS – Excavation Safety & Confined Space Entry",
                description: "Permit-to-work for deep excavations and confined spaces including edge protection, shoring, gas testing and emergency rescue.",
                category: "HSE",
                tags: ["excavation safety", "confined space", "permit to work", "gas test", "rescue"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Civil Works", "MEP", "Safety Officer"],
                sections: [
                    "1.0 Excavation Edge Protection & Barriers",
                    "2.0 Shoring / Batter Angle Requirements",
                    "3.0 Confined Space Permit-to-Work",
                    "4.0 Multi-Gas Atmospheric Testing",
                    "5.0 Rescue Plan & Stand-By Attendant"
                ]
            },
            {
                id: "VOL-B-004",
                name: "MoS – Hot Works Permit (Welding, Cutting & Grinding)",
                description: "Fire prevention controls for all hot works including fire watch requirements and extinguisher positioning.",
                category: "HSE",
                tags: ["hot works", "welding", "fire watch", "grinding", "cutting"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Welders", "Structural Steel", "MEP"],
                sections: [
                    "1.0 Hot Works Permit Issuance",
                    "2.0 Combustible Material Clearance",
                    "3.0 Fire Watch During & After",
                    "4.0 Extinguisher Position",
                    "5.0 30-Minute Post-Work Inspection"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       Vol-I-C  |  QUALITY MANAGEMENT
    ═══════════════════════════════════════════════════════════ */
    "Vol-I-C": {
        title: "Quality Management",
        code: "Vol-I-Section-C",
        color: "#0277bd",
        icon: "✅",
        documents: [
            {
                id: "VOL-C-001",
                name: "MoS – Inspection & Test Plan (ITP) Administration",
                description: "Preparing, issuing and closing ITPs with Hold Points and Witness Points for all major site activities.",
                category: "Quality",
                tags: ["ITP", "hold point", "witness point", "QA", "inspection"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["QA/QC Engineer", "Site Engineer"],
                sections: [
                    "1.0 ITP Matrix Structure",
                    "2.0 Hold Points (H) vs Witness Points (W)",
                    "3.0 Consultant Notification Period",
                    "4.0 Inspection Record Forms",
                    "5.0 NCR Raise & Close-Out",
                    "6.0 ITP Filing & Archiving"
                ]
            },
            {
                id: "VOL-C-002",
                name: "MoS – Non-Conformance Report (NCR) Procedure",
                description: "Full NCR lifecycle from identification through root cause analysis, corrective action and trend reporting.",
                category: "Quality",
                tags: ["NCR", "non-conformance", "corrective action", "RCA", "trending"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["QA/QC Engineer", "All Trades"],
                sections: [
                    "1.0 NCR Identification & Issuance",
                    "2.0 Root Cause Analysis Method",
                    "3.0 Corrective Action Plan",
                    "4.0 Verification & Close-Out",
                    "5.0 Monthly NCR Trend Analysis"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       Vol-I-D  |  ENVIRONMENTAL MANAGEMENT
    ═══════════════════════════════════════════════════════════ */
    "Vol-I-D": {
        title: "Environmental Management",
        code: "Vol-I-Section-D",
        color: "#1b5e20",
        icon: "🌍",
        documents: [
            {
                id: "VOL-D-001",
                name: "MoS – Dust, Noise & Vibration Control",
                description: "Site environmental controls for dust suppression, noise barriers and vibration monitoring in urban construction.",
                category: "Environmental",
                tags: ["dust control", "noise", "vibration monitoring", "wheel wash", "Estidama"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Environmental Officer", "Site Engineer"],
                sections: [
                    "1.0 Dust Suppression (Water Bowser & Wheel Wash)",
                    "2.0 Perimeter Hoarding & Dust Netting",
                    "3.0 Noise Level Monitoring (dBA Threshold)",
                    "4.0 Restricted Working Hours for Noisy Activity",
                    "5.0 Vibration Monitoring Programme (PPV mm/s)",
                    "6.0 Community Notification Procedure",
                    "7.0 Environmental Incident Reporting"
                ]
            },
            {
                id: "VOL-D-002",
                name: "MoS – Construction Waste Management & Recycling",
                description: "Waste segregation, licensed skip management, disposal manifests and monthly reporting for LEED/Estidama compliance.",
                category: "Environmental",
                tags: ["waste management", "recycling", "skip", "LEED", "Estidama", "manifest"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Environmental Officer", "All Trades"],
                sections: [
                    "1.0 Waste Segregation Categories on Site",
                    "2.0 Skip Labelling & Positioning",
                    "3.0 Licensed Waste Carrier Contracts",
                    "4.0 Hazardous Waste Manifest",
                    "5.0 LEED / Estidama Recycling Targets",
                    "6.0 Monthly Waste Data Record"
                ]
            },
            {
                id: "VOL-D-003",
                name: "MoS – Spill Prevention & Hazardous Chemical Storage",
                description: "COSHH storage, secondary containment, spill kit placement and emergency spill response.",
                category: "Environmental",
                tags: ["spill prevention", "COSHH", "chemical storage", "secondary containment"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Environmental Officer", "Store Keeper"],
                sections: [
                    "1.0 COSHH Assessment per Chemical",
                    "2.0 Secondary Containment (110% Volume)",
                    "3.0 Spill Kit Locations & Contents",
                    "4.0 Emergency Spill Response",
                    "5.0 Contaminated Material Disposal",
                    "6.0 Weekly Inspection Records"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       Vol-I-E  |  MATERIALS & SUBMITTALS
    ═══════════════════════════════════════════════════════════ */
    "Vol-I-E": {
        title: "Materials & Submittals",
        code: "Vol-I-Section-E",
        color: "#e65100",
        icon: "📦",
        documents: [
            {
                id: "VOL-E-001",
                name: "MoS – Material Submittal & Approval Procedure",
                description: "End-to-end submittal workflow for material datasheets, sample boards, consultant review and MIR on delivery.",
                category: "Materials",
                tags: ["submittal", "material approval", "MIR", "sample", "approved equal"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Site Engineer", "Procurement", "QA/QC"],
                sections: [
                    "1.0 Submittal Log Format & Numbering",
                    "2.0 Sample Board Preparation Requirements",
                    "3.0 Consultant Review Period",
                    "4.0 Approved Equal Procedure",
                    "5.0 Material Inspection Report (MIR) on Delivery",
                    "6.0 Rejected Material Removal & Reorder"
                ]
            },
            {
                id: "VOL-E-002",
                name: "MoS – Material Storage, Handling & Shelf-Life Control",
                description: "On-site storage standards for all construction materials to prevent damage, contamination and shelf-life expiry.",
                category: "Materials",
                tags: ["storage", "material handling", "dunnage", "shelf life", "protection"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Store Keeper", "All Trades"],
                sections: [
                    "1.0 Covered vs Uncovered Storage Matrix",
                    "2.0 Hazardous Chemical Storage (COSHH)",
                    "3.0 Rebar & Steel Dunnage Requirements",
                    "4.0 Tile & Stone Vertical Stacking Method",
                    "5.0 MEP Equipment Preservation",
                    "6.0 Shelf-Life Tracking & Expiry Removal"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       Vol-I-F  |  TESTING & COMMISSIONING
    ═══════════════════════════════════════════════════════════ */
    "Vol-I-F": {
        title: "Testing & Commissioning",
        code: "Vol-I-Section-F",
        color: "#006064",
        icon: "🔬",
        documents: [
            {
                id: "VOL-F-001",
                name: "MoS – Pre-Commissioning, Snagging & Practical Completion",
                description: "System-by-system pre-commissioning checklist, snagging list management and consultant sign-off prior to PC certificate.",
                category: "Commissioning",
                tags: ["pre-commissioning", "snagging", "practical completion", "PC certificate"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["Site Engineer", "MEP Subcontractors", "QA/QC"],
                sections: [
                    "1.0 Sectional Completion Programme",
                    "2.0 System Isolation, Labelling & Tagging",
                    "3.0 Equipment Pre-Commissioning Checks",
                    "4.0 Witnessed Testing (Contractor + Consultant)",
                    "5.0 Snag List Generation & Status Tracking",
                    "6.0 Remedial Works Completion Verification",
                    "7.0 Final Inspection & PC Certificate Issue"
                ]
            },
            {
                id: "VOL-F-002",
                name: "MoS – MEP Systems Commissioning (HVAC, Plumbing, Electrical)",
                description: "TAB reports, flow balancing, power-on tests and authority submissions for all MEP systems.",
                category: "Commissioning",
                tags: ["commissioning", "TAB", "HVAC", "electrical test", "authority inspection"],
                revision: "Rev 1",
                status: "Approved",
                applicableTrades: ["MEP Subcontractors", "Commissioning Engineer"],
                sections: [
                    "1.0 Commissioning Programme & Phasing",
                    "2.0 HVAC TAB Reports",
                    "3.0 Chilled & Hot Water Flow Rate Verification",
                    "4.0 Electrical IR & Earth Continuity Tests",
                    "5.0 Fire Alarm & Detection Loop Test",
                    "6.0 Sprinkler Flush & Acceptance",
                    "7.0 Authority Inspections (DEWA, Civil Defence, Trakhees)"
                ]
            },
            {
                id: "VOL-F-003",
                name: "MoS – Handover Package: O&M Manuals, As-Builts & Training",
                description: "Compilation and submission of O&M manuals, as-built drawings, equipment warranties, spare parts lists and operator training records for client handover.",
                category: "Commissioning",
                tags: ["handover", "O&M manual", "as-built", "warranty", "training", "spare parts"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Project Manager", "Document Controller"],
                sections: [
                    "1.0 O&M Manual Scope, Format & Submission",
                    "2.0 As-Built Drawing Set",
                    "3.0 Equipment Warranty Register",
                    "4.0 Spare Parts List",
                    "5.0 Operator Training Records",
                    "6.0 Keys, Access Cards & Handover Certificate"
                ]
            }
        ]
    }
,

    // ─── PROJECT-SPECIFIC ADDITIONS (from Vol I + Vol II) ───

    /* ═══════════════════════════════════════════════════════════
       PROJECT-SPECIFIC  |  Al Furjan Mixed-Use (Plot AFMU029A)
       Source: Vol I Conditions of Contract + Vol II Specs
       Client: Satguru Holdings | Engineer: Arkiplan C.A.E.
    ═══════════════════════════════════════════════════════════ */
    "SES-PROJ": {
        title: "Project-Specific Requirements — Al Furjan (AFMU029A)",
        code: "SES-PROJ",
        color: "#8e24aa",
        icon: "🏙️",
        documents: [
            {
                id: "PROJ-001",
                name: "MoS – Contract Obligations & Programme Management (Al Furjan)",
                description: "Project-specific obligations for the 2B+G+14 Mixed-Use Development, Plot AFMU029A at Al Furjan, Dubai. Contract duration 630 working days + 21 days mobilisation. Client: Satguru Holdings Limited. Engineer / Consultant: Arkiplan Consulting Architects & Engineers. Performance Bond 10% of Contract Sum within 7 days of Commencement Date. Advance Payment Bond equal to 10% advance. Liquidated Damages: AED 35,000 per calendar day, capped at 10% of Contract Sum. Defects Liability Period: 365 days from Taking-Over Certificate.",
                category: "Contract Administration",
                tags: ["Al Furjan", "AFMU029A", "Satguru Holdings", "Arkiplan", "programme", "bonds", "liquidated damages", "DLP"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Project Manager", "Contracts Engineer", "Planning Engineer"],
                sections: [
                    "1.0 Project Particulars (Client, Engineer, Plot, Location)",
                    "2.0 Contract Duration: 630 Days + 21 Days Mobilisation",
                    "3.0 Commencement Date (NOC / Demarcation – Whichever Later)",
                    "4.0 Performance Bond – 10% of Contract Sum, within 7 Days",
                    "5.0 Advance Payment Bond – 10% Advance Payment",
                    "6.0 Liquidated Damages – AED 35,000 per Calendar Day",
                    "7.0 Defects Liability Period – 365 Days",
                    "8.0 Programme Submission – Within 14 Days of Commencement",
                    "9.0 Monthly Progress Reporting & Cash-Flow Estimates",
                    "10.0 Subcontractor Commencement Notice – 28 Days in Advance",
                    "11.0 Retention – 10% During Construction; 5% During DLP",
                    "12.0 Interim Certificates – Monthly (30-Day Cycle)",
                    "13.0 Third-Party Insurance – Min. AED 10,000,000 per Incident",
                    "14.0 Building Permit & DM Certificate of Completion (Clause 34)",
                    "15.0 Qibla Orientation Certification to Dubai Municipality Surveying"
                ]
            },
            {
                id: "PROJ-002",
                name: "MoS – Safety Programme Submission & Administration (Vol I Cl. 10.2)",
                description: "Mandatory Safety Programme to be submitted to the Engineer within 7 days of the Commencement Date as required by Clause 10.2 of the Conditions of Contract. Covers Safety Officer appointment, PPE criteria, fire-fighting procedures, new-employee induction, toolbox talks and accident reporting within 24 hours. Full-time Safety Officer required on Site throughout the contract.",
                category: "HSE",
                tags: ["safety programme", "safety officer", "PPE", "accident reporting", "Clause 10.2", "Vol I"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Safety Officer", "Project Manager", "All Trades"],
                sections: [
                    "1.0 Safety Programme Document Scope & Submission (7 Days)",
                    "2.0 Safety Officer Designation & Reporting Line",
                    "3.0 Reporting Procedures & Forms",
                    "3.1 Accident Report to Engineer within 24 Hours",
                    "4.0 Mandatory Employee PPE Criteria (Site-Wide)",
                    "5.0 Safety Practices – All Phases of Construction",
                    "6.0 Site Housekeeping: Neat, Orderly, Sanitary & Safe",
                    "7.0 Fire-Hazard Minimisation, Equipment & Training",
                    "8.0 New-Employee Induction & Regular Safety Meetings",
                    "9.0 Working Hours – Compliance with Conditions of Contract",
                    "10.0 Insurance Company Cooperation (Clause 10.2h)",
                    "11.0 Safety Records Maintenance & Monthly Reporting"
                ]
            },
            {
                id: "PROJ-003",
                name: "MoS – Quality Assurance System (Vol I Cl. 6.8 & Vol II Div 1)",
                description: "Quality Assurance system required by Clause 6.8 of the Conditions of Contract. All procedures and compliance documents to be submitted to the Engineer before each execution stage commences. QA system subject to Engineer audit at any time. All technical documents to show prior Contractor approval before issue to Engineer. Submittal review period: 21 days unless otherwise stated in Schedule of Project Requirements.",
                category: "Quality",
                tags: ["QA", "quality assurance", "Clause 6.8", "submittal", "compliance", "audit"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["QA/QC Engineer", "Project Manager", "Site Engineer"],
                sections: [
                    "1.0 QA System Scope & Compliance with Contract Clause 6.8",
                    "2.0 QA System Documentation Structure",
                    "3.0 Pre-Stage Submission of Procedures & Compliance Docs",
                    "4.0 Contractor Internal Approval Before Issue to Engineer",
                    "5.0 Engineer Audit Rights & Access Provisions",
                    "6.0 21-Day Submittal Review Period (Default)",
                    "7.0 Submittal Log & Response Tracking (Ref. SES-C-00-002)",
                    "8.0 Shop Drawing Approval Workflow",
                    "9.0 Notification to Engineer – 3 Working Days Before Work",
                    "10.0 Defective Work Identification & Rectification Proposals",
                    "11.0 Independent Testing Laboratory Requirements",
                    "12.0 QA Records Archiving & Handover Package"
                ]
            },
            {
                id: "PROJ-004",
                name: "MoS – As-Built Drawings, O&M Manuals & Handover (Vol I Cl. 5.6)",
                description: "Pre-condition to Taking-Over Certificate: submission of as-built drawings and draft O&M manuals per Clause 5.6. Final Certificate requires approved as-built set. O&M manuals to comply with BSRIA Application Guide 1/87.1 for building services. Hard copy and CD format required. Includes spare parts lists, equipment warranties, operator training records and keys/access card register.",
                category: "Commissioning",
                tags: ["as-built", "O&M manual", "BSRIA", "taking-over", "final certificate", "handover", "Clause 5.6"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Project Manager", "Document Controller", "MEP Subcontractors"],
                sections: [
                    "1.0 As-Built Drawing Requirements – Scope & Format",
                    "2.0 As-Built Drawing Submission Prior to Taking-Over Certificate",
                    "3.0 O&M Manuals – Draft Submission for Taking-Over",
                    "4.0 O&M Manuals – Approved Set for Final Certificate",
                    "5.0 BSRIA AG 1/87.1 Compliance (Building Services Installations)",
                    "6.0 Hard Copy + CD/Digital Format Submission",
                    "7.0 Equipment Warranty Register & Spare Parts List",
                    "8.0 Operator Training Records",
                    "9.0 Keys, Access Cards & Handover Certificate",
                    "10.0 Sectional vs. Whole-Works Handover Phasing"
                ]
            },
            {
                id: "PROJ-005",
                name: "MoS – Authority Permits, NOCs & Dubai Municipality Requirements",
                description: "Contractor's obligations to obtain and maintain all permits, NOCs and licences per Clause 9.6. Employer pays Building Permit fees (Dubai Municipality, Clause 34.1). Contractor obtains all other permits. Certificate of Completion from DM required (Clause 34.2). Qibla orientation certification required from DM Surveying Department. All works to comply with Dubai Municipal Authority by-laws and Local Authority Building Regulations.",
                category: "Administration",
                tags: ["NOC", "building permit", "DM", "Dubai Municipality", "Qibla", "authority", "Clause 9.6", "Clause 34"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Project Manager", "Site Engineer", "Document Controller"],
                sections: [
                    "1.0 Building Permit – DM Application & Fee (Employer Pays)",
                    "2.0 Certificate of Completion – Dubai Municipality (Clause 34.2)",
                    "3.0 Contractor NOC Obligations – All Other Permits & Licences",
                    "4.0 Authority Notification – Existing Services & Utilities",
                    "5.0 RTA Road Works – Nominated Sub-Contractor & NOCs",
                    "6.0 Qibla Orientation Certification (DM Surveying Department)",
                    "7.0 DEWA Electrical Connection & Approval",
                    "8.0 Dubai Civil Defence Approvals (Fire Suppression, Fire Alarm)",
                    "9.0 DU / Etisalat Telecom System Approvals",
                    "10.0 Trakhees / DM MEP Authority Inspections",
                    "11.0 Environmental Permit & Soil Disposal Manifests"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-03 ADDENDUM  |  CONCRETE — PROJECT SPEC (Vol II Div 3)
       Spec Ref: Section 03 30 00 / 03 21 00 / 03 10 00
    ═══════════════════════════════════════════════════════════ */
    "SES-C-03A": {
        title: "Concrete Works — Project Specification Requirements",
        code: "SES-C-03A",
        color: "  #546e7a",
        icon: "🧱",
        documents: [
            {
                id: "SES-C-03A-001",
                name: "MoS – Concrete Mix Design per BS 8110 / BS 5328 (Project Spec Section 03 30 00)",
                description: "Project-specific concrete mix design requirements per BS 8110 and BS 5328. Cementitious materials: OPC, SRC or MSRC cement plus GGBS and/or Micro silica. Trial mixes to be completed at least 35 days before commencement of concreting. Target mean strength = specified strength + margin. Hot weather defined as ambient > 40°C (rising) or > 43°C (falling). Max water permeability (DIN 1048): 10 mm penetration at 28 days. Water absorption limit: 2% after 30 min (BS 1881 Part 122). RCP testing per ASTM C1202. All mix design data to be submitted including w/c ratio, GGBS, MS contents, slump profile, temperature, RCP and chloride content.",
                category: "Concrete",
                tags: ["concrete mix", "BS 8110", "BS 5328", "GGBS", "micro silica", "SRC", "hot weather", "ACI 305", "DIN 1048", "permeability", "RCP"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Structural Engineer", "QA/QC Engineer", "Ready-Mix Plant"],
                contractRef: "Vol II Section 03 30 00",
                sections: [
                    "1.0 Governing Standards: BS 8110, BS 5328, ACI 305, ACI 308",
                    "2.0 Cementitious Materials: OPC / SRC / MSRC + GGBS + Micro Silica",
                    "3.0 Hot Weather Definition: >40°C Rising / >43°C Falling Thermometer",
                    "4.0 Mix Design Submittal – Full Data Package (w/c, GGBS, MS, RCP, Cl)",
                    "5.0 Trial Mix Programme – Minimum 35 Days Before First Pour",
                    "6.0 Trial Mix Testing: Bleeding ≤0.5%, Permeability ≤10mm (DIN 1048)",
                    "7.0 Target Mean Strength Calculation (CCS + Margin)",
                    "8.0 Cube Sampling: 3 Cubes per Sample at 7 & 28 Days",
                    "9.0 Cube Failure Action Plan: Coring / Load Test / Cut-Out",
                    "10.0 Durability Tests: Absorption ≤2% (BS 1881 Pt 122), Permeability",
                    "11.0 Ready-Mix: Within 1 Hour of Cement Introduction (BS 5328)",
                    "12.0 Delivery Ticket Requirements – Duplicate to Engineer's Rep",
                    "13.0 Slump Tolerance: ±25 mm from Designated Consistency",
                    "14.0 Drying Shrinkage ≤0.05%; Wetting Expansion ≤0.03%",
                    "15.0 Mix Change Control – Engineer Approval Required"
                ]
            },
            {
                id: "SES-C-03A-002",
                name: "MoS – Reinforcing Steel Fixing per BS 4449 / BS 8110 / BS 4466 (Section 03 21 00)",
                description: "Project-specific rebar requirements per BS 4449 (min yield 460 N/mm² HY deformed bars; mild steel plain bars 250 N/mm²). Welded wire fabric to BS 4483. Mechanical couplers: Dywidag extruded type. Lap lengths: plain round bars 60× dia, deformed bars 50× dia, fabric 300 mm min. All rebar properly stored off-ground under cover, away from salts and UV. Mill test reports required for every delivery. Engineer to inspect in place and provide 24-hour advance notice before pour. Bar bending to BS 4466; do not re-bend or field-cut without Engineer's written approval.",
                category: "Concrete",
                tags: ["BS 4449", "rebar", "460 N/mm2", "BS 8110", "BS 4466", "Dywidag coupler", "lap length", "mill cert", "BS 4483"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Steel Fixer", "QA/QC Engineer", "Structural Engineer"],
                contractRef: "Vol II Section 03 21 00",
                sections: [
                    "1.0 Standards: BS 4449, BS 8110, BS 4466, BS 4483",
                    "2.0 HY Deformed Bars – Min. Yield 460 N/mm² (BS 4449)",
                    "3.0 Mild Steel Plain Bars – Min. Yield 250 N/mm²",
                    "4.0 Welded Wire Fabric – BS 4483",
                    "5.0 Mill Test Reports – Required per Delivery & Bar Diameter",
                    "6.0 Testing: 15 Tensile + 15 Bend Specimens per Delivery per Dia",
                    "7.0 Lap Lengths: Plain 60× dia; Deformed 50× dia; Fabric 300mm",
                    "8.0 Mechanical Couplers – Dywidag Extruded Type; Stagger Required",
                    "9.0 Storage: Off-Ground, Under Cover, Black PVC Sheeting (UV/Salt)",
                    "10.0 Tying Wire: Annealed Iron, Min. 16 Gauge",
                    "11.0 Pre-Pour Inspection: Engineer Notified 24 Hours in Advance",
                    "12.0 No Field Re-Bending / Cutting Without Engineer Written Approval",
                    "13.0 Coupler Shop Drawings Submission to Engineer",
                    "14.0 Construction Joint Reinforcement Continuity Requirements"
                ]
            },
            {
                id: "SES-C-03A-003",
                name: "MoS – Formwork Design & Removal per BS 5975 / BS 6566 (Section 03 10 00)",
                description: "Project formwork to comply with BS 5975 (falsework) and BS 6566 (plywood), with tolerances to DIN 18202 and BS 7307. Exposed concrete: plastic-coated plywood or metal-framed panels, min 16 mm thickness. Form ties: factory-fabricated snap-off type; remaining concrete element min 60 mm from face; max 25 mm dia hole. Non-structural forms: remove not less than 24 hours after pour. Structural forms: reshores kept in place min 15 days after upper tier or until 28-day strength achieved. Third-party specialist shop drawings and erection certificate required before concrete placement.",
                category: "Concrete",
                tags: ["formwork", "BS 5975", "BS 6566", "DIN 18202", "falsework", "reshore", "form tie", "snap-off", "exposed concrete"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Formwork Carpenter", "Structural Engineer", "QA/QC"],
                contractRef: "Vol II Section 03 10 00",
                sections: [
                    "1.0 Standards: BS 5975, BS 6566 Parts 1 & 8, DIN 18202, BS 7307",
                    "2.0 Exposed Concrete Formwork – Plastic-Coated Ply Min 16mm",
                    "3.0 Form Tie Specification: Factory-Fabricated Snap-Off Type",
                    "3.1 Remaining Tie Min 60mm from Face; Hole Max 25mm Dia",
                    "4.0 Third-Party Specialist Shop Drawings & Stability Certificate",
                    "5.0 Survey of Completed Formwork Before Concrete Placement",
                    "6.0 Non-Structural Form Removal – Not Less Than 24 Hours",
                    "7.0 Structural Form Removal – Engineer Approval Required",
                    "8.0 Reshoring – Min 15 Days After Upper Tier / Until 28-Day Strength",
                    "9.0 24-Hour Notice to Engineer Before Concrete Placement",
                    "10.0 Mock-Up / Sample Panel Approval Before Structure Formwork"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-02A  |  EARTHWORKS — PROJECT SPEC (Vol II Div 2)
       Spec Ref: Section 02 20 00 / 02 90 00
    ═══════════════════════════════════════════════════════════ */
    "SES-C-02A": {
        title: "Earthworks & Excavation — Project Specification",
        code: "SES-C-02A",
        color: "#bf360c",
        icon: "⛏️",
        documents: [
            {
                id: "SES-C-02A-001",
                name: "MoS – Earthworks & Anti-Termite Treatment per BS 1377 (Section 02 20 00)",
                description: "Earthworks for the Al Furjan project to comply with BS 1377 (Methods of Test for Soils). Subgrade tolerance: ±20 mm. Anti-termite treatment by specialist sub-contractor with double guarantee: sub-contractor guarantee plus Contractor counter-guarantee. Termite-free guarantee period: minimum 10 years from issue of Completion Certificate. Method statement for treatment works to be submitted and approved by Engineer before commencement. Soil Investigation Report (Volume V) to be reviewed. Subsurface investigation at agreed locations prior to commencement.",
                category: "Earthworks",
                tags: ["earthworks", "BS 1377", "anti-termite", "soil investigation", "Vol V", "subgrade tolerance", "specialist"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Civil Works", "Anti-Termite Specialist", "Site Engineer"],
                contractRef: "Vol II Section 02 20 00",
                sections: [
                    "1.0 Scope: Site Clearance, Excavation, Backfill, Compaction, Filling",
                    "2.0 Governing Standard: BS 1377 (All Parts)",
                    "3.0 Soil Investigation Report Review (Volume V – Site Investigation)",
                    "4.0 Subsurface Investigation – Pre-Commencement, Agreed Locations",
                    "5.0 Subgrade Tolerance: Finish Level ±20mm from Required Elevation",
                    "6.0 Anti-Termite Treatment – Specialist Sub-Contractor MoS Approval",
                    "7.0 Counter-Guarantee: 10-Year Termite-Free from Completion Certificate",
                    "8.0 Borrow Fill Material Approval & Disposal of Surplus to Approved Sites",
                    "9.0 Subgrade Protection from Traffic & Erosion",
                    "10.0 Reconditioning of Disturbed Compacted Areas"
                ]
            },
            {
                id: "SES-C-02A-002",
                name: "MoS – Excavation, Shoring & Dewatering Design (Section 02 90 00)",
                description: "Design, supply and installation of excavation support and protection system along the plot limits of AFMU029A without damage to existing structures, utilities and boundary elements. Includes design, installation and maintenance of dewatering system sufficient to keep the excavated area dry. Works to comply with British Standards (BS) and Codes of Practice (CP) current at date of tender, Local Authority By-Laws, Dubai Building Regulations and to the satisfaction of Building Authorities. Soil Investigation Report (Volume V) to be referenced for groundwater and sub-surface conditions.",
                category: "Earthworks",
                tags: ["shoring", "dewatering", "excavation support", "BS", "CP", "ground anchor", "plot limits", "AFMU029A"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Shoring Specialist", "Dewatering Specialist", "Geotechnical Engineer"],
                contractRef: "Vol II Section 02 90 00",
                sections: [
                    "1.0 Design Brief: Excavation Support System Along Plot AFMU029A Limits",
                    "2.0 Protection of Adjacent Structures, Utilities & Boundaries",
                    "3.0 Dewatering System Design – Keep Excavation Area Dry",
                    "4.0 Standards: BS & CP Current at Tender Date; Dubai Building Regs",
                    "5.0 Soil Investigation Report (Volume V) Review – GW Conditions",
                    "6.0 Design Submission for Engineer's Approval",
                    "7.0 Installation & Commissioning Method Statement",
                    "8.0 Monitoring Programme (Inclinometers, Settlement Pins)",
                    "9.0 Dewatering Maintenance During Excavation & Foundation Works",
                    "10.0 Decommissioning, Well Grouting & Reinstatement"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-08A  |  EXTERNAL ROAD / PAVEMENT (Vol II Sec 02 36 00)
    ═══════════════════════════════════════════════════════════ */
    "SES-C-20A": {
        title: "External Road, Pavement & Traffic — Project Specification",
        code: "SES-C-20A",
        color: "#4e342e",
        icon: "🛣️",
        documents: [
            {
                id: "SES-C-20A-001",
                name: "MoS – External Road & Pavement Works per RTA Standards (Section 02 36 00)",
                description: "Asphalt road construction, pavement, concrete works, signboard restoration and ancillary works to RTA regulations, specifications and standards. Works to be carried out by RTA-approved nominated sub-contractor. All NOCs and approvals from concerned local authorities (RTA, DM) to be obtained prior to execution. Coatings: Engineer approval required before application; complete all adjacent construction, surface preparation, structural continuity and weather checks confirmed first.",
                category: "External Works",
                tags: ["RTA", "road", "asphalt", "pavement", "NOC", "nominated sub-contractor", "coating approval", "Dubai Municipality"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Civil / Roads Contractor (RTA-Approved)", "Site Engineer"],
                contractRef: "Vol II Section 02 36 00",
                sections: [
                    "1.0 Scope: Asphalt, Pavement, Concrete, Signboards & Ancillary Works",
                    "2.0 RTA-Approved Nominated Sub-Contractor Requirement",
                    "3.0 Pre-Commencement Survey of Structures to be Removed",
                    "4.0 NOCs & Approvals from RTA / Dubai Municipality / Authorities",
                    "5.0 Demolition: Foundations to Min. 1m Below Ground Unless Directed",
                    "6.0 Existing Services – Location, Protect & Diversion Protocol",
                    "7.0 Temporary Diversion at Contractor's Expense",
                    "8.0 Coating Application: Engineer Approval Required Prior",
                    "8.1 Pre-Coating Checklist: Adjacent Work Complete, Surface Prep Done",
                    "8.2 Weather Conditions Comply with Manufacturer's Directions",
                    "9.0 Traffic Control (Refer Section 01 55 26)",
                    "10.0 Dust & Mud Control – Water Bowser / Tanker Spray Attachment"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-12A  |  MEP — PROJECT SPEC (Vol II Part 2)
       Client: Satguru Holdings | MEP Consultant: Electrowat
       Supply: DEWA 380/220V 50Hz 3-Phase 4-Wire
    ═══════════════════════════════════════════════════════════ */
    "SES-C-12A": {
        title: "MEP — Project-Specific Requirements (Al Furjan AFMU029A)",
        code: "SES-C-12A",
        color: "#1a237e",
        icon: "⚡",
        documents: [
            {
                id: "SES-C-12A-001",
                name: "MoS – MEP General Requirements, Design & Authority Submissions (Vol II Part 2 Sec 1.0)",
                description: "General MEP requirements for the 2B+G+14 mixed-use development. MEP Consultant: Electrowat. Electrical supply: 3-phase, 4-wire, 380/220V, 50Hz earthed neutral (DEWA). All equipment rated for 50°C ambient; metal surfaces exposed to sun 80°C. Equipment must be corrosion-proof including saline air; anti-condensation heaters on humidity-sensitive items. HVAC summer design: 46°C dry bulb / 30.2°C wet bulb; winter: 12°C DB / 100% RH. All systems designed for continuous full-load at 52°C shade temperature. Authorities: DEWA, Civil Defence, DU/Etisalat, Dubai Municipality. EMC to BS 6328, BS 6701, BS EN 41003, ECA cable separation guidance.",
                category: "MEP General",
                tags: ["DEWA", "380V", "50Hz", "Electrowat", "MEP", "EMC", "BS 6328", "ambient 52°C", "HVAC design conditions", "authority approvals"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["MEP Subcontractor", "Electrical Engineer", "HVAC Engineer"],
                contractRef: "Vol II Part 2 Section 1.0",
                sections: [
                    "1.0 MEP Scope: HVAC, Fire Fighting, Plumbing/Drainage, Electrical, Fire Alarm, Telecom",
                    "2.0 Electrical Supply: DEWA 380/220V 50Hz 3-Ph 4-Wire Earthed Neutral",
                    "3.0 Design Ambient: Equipment Rated for 50°C; Metal Surfaces 80°C Under Sun",
                    "4.0 Full-Load Continuous Operation at 52°C Shade Temperature",
                    "5.0 HVAC Summer Design: 46°C DB / 30.2°C WB; Winter: 12°C DB / 100% RH",
                    "6.0 Anti-Condensation Heaters on Humidity-Sensitive Equipment",
                    "7.0 Corrosion & Saline Atmosphere Protection (UAE Coastal Environment)",
                    "8.0 EMC Compliance: BS 6328, BS 6701, BS EN 41003, ECA Guidance",
                    "9.0 Design Responsibility – Full Functional & Compliance Ownership",
                    "10.0 Authority Submissions: DEWA, Civil Defence, DU/Etisalat, DM/Trakhees",
                    "11.0 Spares Standardisation, Maintenance Intervals & UAE Parts Availability",
                    "12.0 As-Installed Drawings, Plant Room Schedules & O&M Manuals",
                    "13.0 Testing & Commissioning – Definitions, Programme & Witnessing",
                    "14.0 Interface with Client-Supplied Equipment & Sub-Systems"
                ]
            },
            {
                id: "SES-C-12A-002",
                name: "MoS – HVAC System (Vol II Part 2 Sec 2.0)",
                description: "HVAC system installation for the 2B+G+14 mixed-use development including all air conditioning, ventilation and refrigeration equipment. Full-load summer design at 46°C DB / 30.2°C WB; winter 12°C DB. All plant and equipment to be suitable for continuous operation at 52°C shade. Comply with DEWA requirements. TAB reports, flow balancing, authority submissions and maintenance documentation required. Equipment selected for maximum UAE parts availability.",
                category: "Mechanical",
                tags: ["HVAC", "air conditioning", "46°C", "TAB", "DEWA", "Vol II", "Section 2.0", "Electrowat"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["HVAC Subcontractor", "MEP Coordinator"],
                contractRef: "Vol II Part 2 Section 2.0",
                sections: [
                    "1.0 System Design Compliance with DEWA & Authority Requirements",
                    "2.0 Equipment Selection for 52°C Full-Load Continuous Operation",
                    "3.0 Ductwork Fabrication, Installation & Insulation (SMACNA)",
                    "4.0 Air Leakage Testing (Class per SMACNA)",
                    "5.0 TAB – Testing, Adjusting & Balancing Reports",
                    "6.0 Equipment O&M Manuals, Spare Parts & Warranty",
                    "7.0 Authority Inspections & Sign-Off"
                ]
            },
            {
                id: "SES-C-12A-003",
                name: "MoS – Plumbing System (Vol II Part 2 Sec 3.0)",
                description: "Domestic water service installation for the 2B+G+14 development including cold water, hot water and associated plumbing. Covers all pipework, fixings, testing and commissioning to DEWA and authority requirements. All materials to be corrosion-resistant for UAE saline environment.",
                category: "Plumbing",
                tags: ["plumbing", "domestic water", "cold water", "hot water", "DEWA", "Vol II", "Section 3.0"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Plumbing Subcontractor"],
                contractRef: "Vol II Part 2 Section 3.0",
                sections: [
                    "1.0 Cold Water Supply System – Materials, Routing & Pressure Testing",
                    "2.0 Hot Water System – Insulation, Temperature Control & Legionella",
                    "3.0 Pipe Material Selection for UAE Saline / High-Temp Environment",
                    "4.0 Pressure Test (CW – 10 bar, 1hr minimum)",
                    "5.0 Commissioning, Flush-Out & Flow Rate Verification",
                    "6.0 Authority Submission & Approval"
                ]
            },
            {
                id: "SES-C-12A-004",
                name: "MoS – Soil, Waste & Rainwater Drainage System (Vol II Part 2 Sec 4.0)",
                description: "Soil, waste and rainwater drainage installation for the 2B+G+14 development. All pipework, manholes, gullies and drainage falls to comply with project specification and authority requirements. Smoke/ball tests for drainage. Authority approvals from Dubai Municipality.",
                category: "Plumbing",
                tags: ["drainage", "soil pipe", "waste pipe", "rainwater", "DM", "Vol II", "Section 4.0"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Plumbing Subcontractor", "Civil Works"],
                contractRef: "Vol II Part 2 Section 4.0",
                sections: [
                    "1.0 Soil & Waste Pipework Material, Gradients & Stack Sizing",
                    "2.0 Rainwater Drainage – Gutters, Outlets & Underground Connection",
                    "3.0 Ventilation of Drainage System",
                    "4.0 Smoke / Ball Test for Drainage Acceptance",
                    "5.0 Manhole Construction & Access Cover Specification",
                    "6.0 DM Authority Approval"
                ]
            },
            {
                id: "SES-C-12A-005",
                name: "MoS – Fire Protection & Fire Fighting System per NFPA / Civil Defence (Vol II Part 2 Sec 5.0)",
                description: "Fire protection and fire fighting system for the mixed-use development. All works to comply with UAE Civil Defence requirements and relevant NFPA standards. Civil Defence design approval, installation inspection, hydrostatic testing and final commissioning certificate required. Contractor to include all Civil Defence authority fees and interfacing with building management system.",
                category: "Fire Protection",
                tags: ["fire fighting", "Civil Defence", "NFPA", "sprinkler", "hose reel", "hydrostatic test", "Vol II", "Section 5.0"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Fire Protection Specialist", "MEP Coordinator"],
                contractRef: "Vol II Part 2 Section 5.0",
                sections: [
                    "1.0 Civil Defence Design Approval – Pre-Installation",
                    "2.0 Sprinkler System – NFPA 13 / Civil Defence Requirements",
                    "3.0 Hose Reel, Landing Valve & Fire Hydrant Installation",
                    "4.0 Fire Pump Set, Jockey Pump & Control Panel",
                    "5.0 Hydrostatic Test (200 psi / 2 hrs per NFPA 13)",
                    "6.0 Civil Defence Inspection, Witnessing & Certificate",
                    "7.0 BMS Interface & Fire Alarm Integration (Ref. Section 11.0)"
                ]
            },
            {
                id: "SES-C-12A-006",
                name: "MoS – Electrical Works per DEWA Regulations (Vol II Part 2 Sec 8.0)",
                description: "Electrical installation for the 2B+G+14 development including LV switchgear, distribution boards, cable containment, wiring and all final connections. Supply: DEWA 380/220V, 50Hz, 3-phase 4-wire earthed neutral. All wiring and cabling systems per DEWA regulations. IR testing at 500V DC. Earth continuity testing. DEWA inspection and no-objection certificate for energisation. Emergency lighting per Section 9.0 covered separately.",
                category: "Electrical",
                tags: ["electrical", "DEWA", "380V", "LV", "cable tray", "IR test", "earth continuity", "Vol II", "Section 8.0"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Electrical Subcontractor"],
                contractRef: "Vol II Part 2 Section 8.0",
                sections: [
                    "1.0 DEWA Supply Parameters: 380/220V, 50Hz, 3-Ph 4-Wire",
                    "2.0 LV Switchgear, MDB, DBs & MCCs",
                    "3.0 Cable Containment: Tray, Ladder, Conduit",
                    "4.0 Cable Selection, Pulling & Termination",
                    "5.0 IR Test (500V DC) – All Circuits Before Energisation",
                    "6.0 Earth Continuity Test",
                    "7.0 DEWA Inspection, NOC & Energisation Certificate",
                    "8.0 Painting & Identification of All Services"
                ]
            },
            {
                id: "SES-C-12A-007",
                name: "MoS – Lightning Protection System per BS 6651 (Vol II Part 2 Sec 14.0)",
                description: "Lightning protection system design and installation for the 2B+G+14 development per BS 6651. Air terminals, down conductors, earth electrode network and equipotential bonding. Earth resistance test target and authority inspection. Electromagnetic compatibility compliance with BS 6651 per MEP General Requirements.",
                category: "Electrical",
                tags: ["lightning protection", "BS 6651", "LPS", "air terminal", "earth electrode", "EMC", "Vol II", "Section 14.0"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["LPS Specialist", "Electrical Subcontractor"],
                contractRef: "Vol II Part 2 Section 14.0",
                sections: [
                    "1.0 Design to BS 6651 – LPS Risk Assessment",
                    "2.0 Air Terminal Type, Height & Spacing",
                    "3.0 Down Conductors – Material, Routing & Test Links",
                    "4.0 Earth Electrode Installation & Earth Resistance Test",
                    "5.0 Equipotential Bonding – Main & Supplementary",
                    "6.0 SPD at Main LV Panel",
                    "7.0 Authority Inspection & Certificate"
                ]
            },
            {
                id: "SES-C-12A-008",
                name: "MoS – Fire Alarm System (Vol II Part 2 Sec 11.0)",
                description: "Addressable fire alarm and detection system for the 2B+G+14 mixed-use development. Full Civil Defence design approval, loop installation, device commissioning, cause-and-effect matrix verification and Civil Defence final inspection certificate. Integration with BMS, fire fighting system and emergency lighting.",
                category: "Fire Protection",
                tags: ["fire alarm", "detection", "Civil Defence", "addressable", "cause and effect", "BMS", "Vol II", "Section 11.0"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Fire Alarm Specialist", "Electrical Subcontractor"],
                contractRef: "Vol II Part 2 Section 11.0",
                sections: [
                    "1.0 Civil Defence Design Approval",
                    "2.0 Addressable Fire Alarm Panel & Loop Wiring",
                    "3.0 Detector, Call Point & Sounder Installation",
                    "4.0 Cause-and-Effect Matrix Verification",
                    "5.0 Integration: BMS / Fire Fighting / Emergency Lighting",
                    "6.0 Civil Defence Inspection & Certificate"
                ]
            },
            {
                id: "SES-C-12A-009",
                name: "MoS – Telecom, LPG & Low-Current Systems (Vol II Part 2 Sec 12.0–15.0)",
                description: "Telecommunications (structured cabling), TV/Access/CCTV, LPG system and low-current system installation for the 2B+G+14 development. All systems to comply with DU/Etisalat, relevant UAE authority requirements and project specification Sections 12.0–15.0. LPG system design, installation, testing and Civil Defence approval included.",
                category: "Low Current / Special Systems",
                tags: ["telecom", "structured cabling", "CCTV", "TV", "LPG", "DU", "Etisalat", "low current", "Vol II", "Sections 12-15"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Low Current Specialist", "LPG Specialist", "MEP Coordinator"],
                contractRef: "Vol II Part 2 Sections 12.0–15.0",
                sections: [
                    "1.0 Structured Cabling System (Section 12.0) – DU/Etisalat Compliance",
                    "2.0 TV / Access Control / CCTV (Section 13.0)",
                    "3.0 LPG System Design, Supply, Install & Test (Section 15.0)",
                    "4.0 Civil Defence LPG Approval & Commissioning",
                    "5.0 Authority Submissions: DU, Etisalat, Civil Defence, DM",
                    "6.0 Testing & Commissioning (Electrical/Low Current – Section 16.0)",
                    "7.0 Particular Specification & Scope of Works (Section 17.0)"
                ]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SES-C-01A  |  LOCAL CONDITIONS & SITE ADMIN (Vol II Div 1)
       Spec Ref: Sections 01 01 10 / 01 05 00 / 01 31 19 / 01 50 00
    ═══════════════════════════════════════════════════════════ */
    "SES-C-01A": {
        title: "General Requirements & Local Conditions — Project Specification",
        code: "SES-C-01A",
        color: "#33691e",
        icon: "📋",
        documents: [
            {
                id: "SES-C-01A-001",
                name: "MoS – Local Conditions & Climatic Design Parameters (Section 01 01 10)",
                description: "Project site climate and design conditions for Al Furjan, Dubai. Max ambient temperature: 55°C; min: 1°C. Design ambient temperature: 55°C. Max metal surface under sun: 85°C. Design wind velocity: 160 km/hr. Yearly rainfall: 80–150 mm. Max relative humidity: 100%. Seismic coefficient: 0.07g. Particular attention required to hot weather concrete pouring, curing and steel corrosion. High saline atmosphere causes severe corrosion; all exposed steel to be protected accordingly.",
                category: "Preliminary Works",
                tags: ["local conditions", "55°C", "160 km/h wind", "seismic 0.07g", "humidity 100%", "saline", "Al Furjan", "Dubai", "hot weather"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["All Trades", "Structural Engineer", "MEP Engineer"],
                contractRef: "Vol II Section 01 01 10",
                sections: [
                    "1.0 Ambient Temperature Range: 1°C Min to 55°C Max",
                    "2.0 Design Ambient: 55°C; Metal Under Sun: 85°C",
                    "3.0 Design Wind Velocity: 160 km/hr",
                    "4.0 Rainfall: 80–150 mm/year",
                    "5.0 Max Relative Humidity: 100%; Min: 20%",
                    "6.0 Seismic Coefficient: 0.07g",
                    "7.0 Barometric Pressure: Min 998 mb / Avg 1015 mb",
                    "8.0 Hot Weather Concrete – Special Precautions (See SES-C-03-005)",
                    "9.0 Steel Corrosion Protection – Saline & High-Humidity Environment",
                    "10.0 Condensation Risk – Combinations of Heat & Humidity"
                ]
            },
            {
                id: "SES-C-01A-002",
                name: "MoS – Job-Site Administration, Working Hours & Labour Records (Section 01 05 00)",
                description: "Job-site administration requirements per Section 01 05 00. All work under observation of Engineer's Representative or authorised delegate. Work done in absence of Engineer's Rep subject to rejection. 3 working days advance notice required for inspections. Supervisory staff: minimum 7 years' experience, at least 3 similar projects. Daily labour record (number, duration, trade) and daily plant/equipment record required – both incorporated in Contractor's Daily Report. Emergency contacts register to be filed with Engineer's Rep. No advertising on site without written approval.",
                category: "Administration",
                tags: ["job site", "working hours", "labour record", "daily report", "supervisory staff", "7 years experience", "advance notice", "Engineer's Rep"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Project Manager", "Site Manager", "Document Controller"],
                contractRef: "Vol II Section 01 05 00",
                sections: [
                    "1.0 All Works Under Observation of Engineer's Representative",
                    "2.0 Works Without Engineer's Rep: Subject to Rejection",
                    "3.0 3 Working Days Advance Notice to Engineer's Rep for Inspections",
                    "4.0 Supervisory Staff: Min 7 Years' Experience, 3 Similar Projects",
                    "5.0 Daily Labour Record (Number, Duration, Trade Description)",
                    "6.0 Daily Plant & Equipment Record (Type, Model, Hours, Capacity)",
                    "7.0 Contractor's Daily Report – Incorporates Both Records",
                    "8.0 Overtime Work – Per Annexure B of Volume I",
                    "9.0 Defective Work: Contractor to Submit Proposals for Rectification",
                    "10.0 Emergency Contacts Register Filed with Engineer's Rep",
                    "11.0 Existing Facilities – No Interruption Without Authority Permission",
                    "12.0 Notice of Intent – Formal NOI Before Commencing Near Services",
                    "13.0 No Advertising / Photography Without Written Approval"
                ]
            },
            {
                id: "SES-C-01A-003",
                name: "MoS – Project Meetings: Pre-Construction, Progress & Subcontractor (Section 01 31 19)",
                description: "Pre-construction conference, regular progress meetings and subcontractor site meetings per Section 01 31 19. Covers agenda setting, minutes preparation, attendance and action tracking. Contractor to coordinate activities across all sections of the specification to ensure orderly execution. Meetings to include scheduling, submittal processing, progress reporting and project closeout activities.",
                category: "Administration",
                tags: ["progress meeting", "pre-construction conference", "subcontractor meeting", "minutes", "agenda", "coordination"],
                revision: "Rev 0",
                status: "Approved",
                applicableTrades: ["Project Manager", "Site Manager", "All Subcontractors"],
                contractRef: "Vol II Section 01 31 19",
                sections: [
                    "1.0 Pre-Construction Conference – Agenda, Attendees & Action Items",
                    "2.0 Weekly Progress Meetings – Format, Frequency & Minutes",
                    "3.0 Subcontractor Site Coordination Meetings",
                    "4.0 Meeting Minutes Distribution & Action Tracking",
                    "5.0 Submittal Processing Review During Meetings",
                    "6.0 Project Closeout Meeting Programme"
                ]
            }
        ]
    }

};

/* ═══════════════════════════════════════════════════════════
   DATABASE UTILITY FUNCTIONS
═══════════════════════════════════════════════════════════ */

/**
 * Flat array of all documents with section metadata merged in.
 */
export function getAllMosDocuments() {
    const result = [];
    for (const [sectionKey, section] of Object.entries(MOS_DATABASE)) {
        for (const doc of section.documents) {
            result.push({
                ...doc,
                sectionKey,
                sectionTitle: section.title,
                sectionCode:  section.code,
                sectionColor: section.color,
                sectionIcon:  section.icon
            });
        }
    }
    return result;
}

/**
 * Full-text search across name, description, tags, sections, category and code.
 * @param {string} keyword
 */
export function searchMosDocuments(keyword) {
    if (!keyword || !keyword.trim()) return getAllMosDocuments();
    const kw = keyword.toLowerCase().trim();
    return getAllMosDocuments().filter(d =>
        d.name.toLowerCase().includes(kw) ||
        d.description.toLowerCase().includes(kw) ||
        (d.tags || []).some(t => t.toLowerCase().includes(kw)) ||
        (d.sections || []).some(s => s.toLowerCase().includes(kw)) ||
        d.sectionTitle.toLowerCase().includes(kw) ||
        (d.category || '').toLowerCase().includes(kw) ||
        (d.sectionCode || '').toLowerCase().includes(kw)
    );
}

/** Documents for one section key e.g. "SES-C-03". */
export function getMosBySection(sectionKey) {
    const sec = MOS_DATABASE[sectionKey];
    if (!sec) return [];
    return sec.documents.map(d => ({
        ...d,
        sectionKey,
        sectionTitle: sec.title,
        sectionCode:  sec.code,
        sectionColor: sec.color,
        sectionIcon:  sec.icon
    }));
}

/** All unique category strings. */
export function getAllCategories() {
    const s = new Set();
    getAllMosDocuments().forEach(d => s.add(d.category));
    return Array.from(s).sort();
}

/** All unique tag strings. */
export function getAllTags() {
    const s = new Set();
    getAllMosDocuments().forEach(d => (d.tags || []).forEach(t => s.add(t)));
    return Array.from(s).sort();
}

/** Summary stats object. */
export function getDatabaseStats() {
    const all  = getAllMosDocuments();
    const keys = Object.keys(MOS_DATABASE);
    return {
        totalDocuments: all.length,
        totalSections:  keys.length,
        byStatus:   all.reduce((a, d) => { a[d.status]   = (a[d.status]   || 0) + 1; return a; }, {}),
        byCategory: all.reduce((a, d) => { a[d.category] = (a[d.category] || 0) + 1; return a; }, {}),
        sections: keys.map(k => ({
            code:  k,
            title: MOS_DATABASE[k].title,
            color: MOS_DATABASE[k].color,
            icon:  MOS_DATABASE[k].icon,
            count: MOS_DATABASE[k].documents.length
        }))
    };
}

/**
 * Inject all master library documents into window.DB for a given jobNo.
 * @param {string} jobNo
 * @returns {Promise<number>} count of documents injected
 */
export async function injectMasterMosLibrary(jobNo) {
    if (!window.DB) { console.error('[MoS_DB] window.DB unavailable.'); return 0; }
    const all = getAllMosDocuments();
    let count = 0;
    for (const doc of all) {
        try {
            await window.DB.addFile({
                jobNo,
                source:           'master',
                type:             'method_statement',
                name:             doc.name,
                fileType:         'application/pdf',
                dataUrl:          'data:application/pdf;base64,JVBERi0xLjQKJ...placeholder',
                timestamp:        new Date().toISOString(),
                docDate:          new Date().toISOString().split('T')[0],
                description:      doc.description,
                category:         doc.category,
                sectionCode:      doc.sectionCode,
                sectionTitle:     doc.sectionTitle,
                sectionColor:     doc.sectionColor,
                sectionIcon:      doc.sectionIcon,
                tags:             doc.tags,
                revision:         doc.revision,
                status:           doc.status,
                sections:         doc.sections,
                applicableTrades: doc.applicableTrades,
                contractRef:      doc.contractRef || null,
                mosId:            doc.id
            });
            count++;
        } catch (e) {
            console.warn(`[MoS_DB] Inject failed for ${doc.id}:`, e);
        }
    }
    console.log(`[MoS_DB] Injected ${count}/${all.length} docs for job ${jobNo}.`);
    return count;
}

/**
 * Generate a plain-text document body for preview or PDF generation.
 * @param {string} docId
 * @returns {string|null}
 */
export function generateMosDocumentBody(docId) {
    const doc = getAllMosDocuments().find(d => d.id === docId);
    if (!doc) return null;
    return [
        `METHOD OF STATEMENT`,
        `═══════════════════════════════════════════════════`,
        ``,
        `Document ID    : ${doc.id}`,
        `Section        : ${doc.sectionCode}  —  ${doc.sectionTitle}`,
        `Title          : ${doc.name}`,
        `Category       : ${doc.category}`,
        `Contract Ref   : ${doc.contractRef || 'N/A'}`,
        `Revision       : ${doc.revision}`,
        `Status         : ${doc.status}`,
        `Applicable To  : ${(doc.applicableTrades || []).join(', ')}`,
        `Keywords       : ${(doc.tags || []).join(', ')}`,
        ``,
        `DESCRIPTION`,
        `───────────────────────────────────────────────────`,
        doc.description,
        ``,
        `TABLE OF CONTENTS`,
        `───────────────────────────────────────────────────`,
        ...(doc.sections || []).map(s => `  ${s}`),
        ``,
        `GENERAL NOTES`,
        `───────────────────────────────────────────────────`,
        `• Refer to the approved ITP and relevant specification clause before commencing.`,
        `• All deviations require Engineer/Consultant approval via RFI.`,
        `• Read in conjunction with: Project Spec Vol. I, Approved IFC Drawings,`,
        `  HSE Plan (Vol-I-Section-B) and QMP (Vol-I-Section-C).`,
        `• A signed copy of this MoS must be available on site during the activity.`
    ].join('\n');
}
