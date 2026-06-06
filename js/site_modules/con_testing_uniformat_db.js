// con_testing_uniformat_db.js
/**
 * @module Con_Testing_UniFormat_DB v2.0
 * Construction Testing Database with UniFormat Integration
 * 
 * Maps all testing activities to UniFormat 2010 classification codes
 * Based on UNIQUE REALTY - B+G+11+Roof Residential Building
 * Wadi Al Safa 5, Dubai
 * 
 * Features:
 * - Complete test library with UniFormat codes
 * - ITP templates by UniFormat classification
 * - Test frequency matrix with UniFormat mapping
 * - Approval workflows by work section
 */

export const CON_TESTING_UNIFORMAT_DB = {
    
    /* ═══════════════════════════════════════════════════════════
       SECTION A - SUBSTRUCTURE TESTING (UniFormat A10, A20, A40, A90)
       UniFormat Codes: A10 (Foundations), A20 (Subgrade Enclosures), 
                        A40 (Slabs-on-Grade), A90 (Related Activities)
    ═══════════════════════════════════════════════════════════ */
    "UF-A-TESTS": {
        title: "Substructure Testing",
        code: "UF-A",
        uniformatCode: "A",
        color: "#1e6f5c",
        icon: "🏛️",
        tests: [
            {
                id: "UF-A-001",
                uniformatCode: "A1010",
                uniformatTitle: "Standard Foundations",
                name: "Foundation Excavation & Bearing Capacity Testing",
                description: "Verification of foundation subgrade bearing capacity, excavation depth, and soil conditions prior to concrete placement.",
                category: "Foundation Testing",
                standards: ["BS 1377", "ASTM D1194", "BS 8004"],
                acceptanceCriteria: {
                    bearingPressure: "≥ 200 kPa for raft foundations",
                    excavationDepth: "As per drawings ±25mm",
                    subgradeCondition: "No loose/soft spots, properly compacted"
                },
                frequency: "Each foundation element",
                testMethods: [
                    "Plate Load Test (PLT)",
                    "Dynamic Cone Penetrometer (DCP)",
                    "Visual inspection by Geotechnical Engineer"
                ],
                applicableElements: ["Raft foundations", "Pad footings", "Strip footings"],
                responsible: ["Geotechnical Engineer", "Site Engineer", "QA/QC"]
            },
            {
                id: "UF-A-002",
                uniformatCode: "A1020",
                uniformatTitle: "Special Foundations",
                name: "Pile Integrity & Load Testing",
                description: "Testing of bored/driven piles for integrity, load capacity, and concrete quality per ASTM D5882 and BS 8004.",
                category: "Pile Testing",
                standards: ["ASTM D5882", "BS 8004", "ASTM D4945", "PIT", "CHSL"],
                acceptanceCriteria: {
                    loadCapacity: "≥ 1.5× working load (static load test)",
                    integrity: "No major defects (PIT velocity > 1.5 m/s)",
                    concreteStrength: "≥ 30 N/mm² @ 28 days"
                },
                testTypes: [
                    { method: "Pile Integrity Test (PIT)", coverage: "100% of piles", acceptance: "Class I or II" },
                    { method: "Cross-Hole Sonic Logging (CHSL)", coverage: "Critical piles (10%)", acceptance: "Consistent velocity profile" },
                    { method: "Static Load Test", coverage: "1% of piles (min 2)", acceptance: "≤ 10mm settlement @ working load" },
                    { method: "High-Strain Dynamic Test", coverage: "5% of piles", acceptance: "Capacity ≥ design × 1.2" }
                ],
                frequency: "Per piling contractor/mobilization",
                responsible: ["Piling Contractor", "Testing Laboratory", "Structural Engineer"]
            },
            {
                id: "UF-A-003",
                uniformatCode: "A2020",
                uniformatTitle: "Basement Walls",
                name: "Basement Waterproofing Testing & Flood Test",
                description: "Flood testing and adhesion verification for basement waterproofing systems including SBS membranes and crystalline coatings.",
                category: "Waterproofing Testing",
                standards: ["ASTM D903", "DIN 1048", "BS 8102"],
                acceptanceCriteria: {
                    floodTest: "No water ingress after 24 hours",
                    adhesion: "≥ 1.5 N/mm² pull-off strength",
                    membraneContinuity: "No voids or pinholes"
                },
                testDuration: {
                    floodTest: "24 hours minimum",
                    hoseTest: "15 minutes at 1 bar pressure"
                },
                applicableElements: ["Basement walls", "Lift pits", "Service trenches"],
                responsible: ["Waterproofing Contractor", "QA/QC Engineer", "Consultant"]
            },
            {
                id: "UF-A-004",
                uniformatCode: "A4010",
                uniformatTitle: "Standard Slabs-on-Grade",
                name: "Ground Slab Subgrade & Compaction Testing",
                description: "Testing of subgrade preparation, fill compaction, and slab thickness for ground-bearing slabs.",
                category: "Ground Slab Testing",
                standards: ["ASTM D6938", "BS 1377", "ASTM D1556"],
                acceptanceCriteria: {
                    compaction: "≥ 95% MDD (Modified Proctor)",
                    subgradeCBR: "≥ 5% for ground slab",
                    slabThickness: "Design thickness ±10mm"
                },
                frequency: "1 test per 200m² per layer",
                applicableElements: ["Ground floor slabs", "Parking slabs", "Warehouse floors"],
                responsible: ["Soil Technician", "QA/QC Engineer"]
            },
            {
                id: "UF-A-005",
                uniformatCode: "A6010",
                uniformatTitle: "Building Subdrainage",
                name: "Subdrainage & Under-Slab Drainage Testing",
                description: "Testing of foundation drainage systems, under-slab drainage layers, and groundwater management.",
                category: "Drainage Testing",
                standards: ["BS EN 752", "ASTM F2306", "BS 8301"],
                acceptanceCriteria: {
                    flowRate: "≥ design flow capacity",
                    fall: "Minimum 1:100 gradient",
                    backfillCompaction: "≥ 90% MDD around drains"
                },
                testMethods: [
                    "Smoke/ball test for drainage pipes",
                    "Flow rate measurement",
                    "CCTV survey after installation"
                ],
                responsible: ["Civil Engineer", "Plumbing Subcontractor"]
            },
            {
                id: "UF-A-006",
                uniformatCode: "A9020",
                uniformatTitle: "Construction Dewatering",
                name: "Dewatering System Performance Testing",
                description: "Testing of dewatering wells, pumps, and discharge water quality during excavation and substructure construction.",
                category: "Dewatering Testing",
                standards: ["BS 8004", "ASTM D5092"],
                acceptanceCriteria: {
                    waterLevel: "Maintained at ≥ 500mm below excavation base",
                    turbidity: "≤ 50 NTU for discharge",
                    pH: "6.5-8.5 for environmental compliance"
                },
                monitoring: {
                    frequency: "Daily during active dewatering",
                    parameters: ["Water level", "Flow rate", "Turbidity", "pH"]
                },
                responsible: ["Dewatering Specialist", "Environmental Officer"]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SECTION B - SHELL TESTING (UniFormat B10, B20, B30)
       Superstructure, Exterior Enclosures, Roofing
    ═══════════════════════════════════════════════════════════ */
    "UF-B-TESTS": {
        title: "Shell & Superstructure Testing",
        code: "UF-B",
        uniformatCode: "B",
        color: "#3b82b6",
        icon: "🏗️",
        tests: [
            {
                id: "UF-B-001",
                uniformatCode: "B1010",
                uniformatTitle: "Floor Construction",
                name: "Suspended Slab Formwork & Shoring Testing",
                description: "Verification of formwork alignment, shoring/propping systems, and falsework stability prior to concrete placement.",
                category: "Formwork Testing",
                standards: ["BS 5975", "ACI 347", "OSHA 1926.703"],
                acceptanceCriteria: {
                    alignment: "±5mm in plan, ±3mm in level",
                    propLoad: "Within design capacity (load test for > 15m spans)",
                    stability: "No movement under test load (1.25× concrete weight)"
                },
                inspectionPoints: [
                    "Prop spacing verification",
                    "Formwork level check",
                    "Edge protection inspection",
                    "Release agent application"
                ],
                responsible: ["Temporary Works Coordinator", "Structural Engineer"]
            },
            {
                id: "UF-B-002",
                uniformatCode: "B1010",
                uniformatTitle: "Floor Construction",
                name: "Post-Tensioning (PT) System Testing",
                description: "Testing of post-tensioned slab systems including tendon installation, stressing, elongation, and grouting.",
                category: "Post-Tensioning Testing",
                standards: ["PTI M50.3", "BS EN 13391", "ACI 423"],
                acceptanceCriteria: {
                    elongation: "Theoretical ±7%",
                    stressingForce: "Within ±5% of design",
                    groutStrength: "≥ 30 N/mm² @ 28 days",
                    tendonBond: "No voids > 50mm per duct"
                },
                testingSequence: [
                    { stage: "Pre-stressing", test: "Friction loss test (calibration curve)" },
                    { stage: "During stressing", test: "Elongation & jack pressure logging" },
                    { stage: "Post-stressing", test: "Grout cube sampling (3 per tendon)" },
                    { stage: "Final", test: "Duct integrity (vacuum test for bonded)" }
                ],
                responsible: ["PT Specialist", "Structural Engineer", "QA/QC"]
            },
            {
                id: "UF-B-003",
                uniformatCode: "B1020",
                uniformatTitle: "Roof Construction",
                name: "Roof Deck & Structural Topping Testing",
                description: "Testing of roof structural deck, concrete topping, and waterproofing substrate.",
                category: "Roof Testing",
                standards: ["ASTM E1646", "ASTM D4541", "BS EN 12390"],
                acceptanceCriteria: {
                    deckDeflection: "≤ L/240 under live load",
                    concreteStrength: "≥ 30 N/mm² @ 28 days",
                    substrateDryness: "≤ 75% RH before waterproofing"
                },
                testFrequency: "1 test per 100m² of roof area",
                responsible: ["Structural Engineer", "Roofing Contractor", "QA/QC"]
            },
            {
                id: "UF-B-004",
                uniformatCode: "B2010",
                uniformatTitle: "Exterior Walls",
                name: "Exterior Wall Air & Water Infiltration Testing",
                description: "Testing of exterior wall assemblies for air leakage and water penetration per ASTM standards.",
                category: "Façade Testing",
                standards: ["ASTM E1105", "ASTM E283", "AAMA 501.2", "BS EN 12155"],
                acceptanceCriteria: {
                    airInfiltration: "≤ 0.3 L/s·m² @ 75 Pa",
                    waterPenetration: "No leakage at 15% of design wind pressure",
                    structuralDeflection: "≤ L/175 at design wind load"
                },
                mockupTesting: "Full-scale mock-up testing required before production",
                frequency: "1 test per façade type + per 500m²",
                responsible: ["Façade Specialist", "Testing Laboratory", "QA/QC"]
            },
            {
                id: "UF-B-005",
                uniformatCode: "B2020",
                uniformatTitle: "Exterior Windows",
                name: "Window & Curtain Wall Performance Testing",
                description: "Testing of windows, curtain walls, and glazing systems for structural, thermal, and acoustic performance.",
                category: "Window Testing",
                standards: ["AAMA 501", "ASTM E330", "ASTM E1105", "BS EN 14351-1"],
                acceptanceCriteria: {
                    waterLeakage: "No leakage at 15% design pressure",
                    airLeakage: "≤ 0.3 L/s·m² @ 75 Pa",
                    structural: "No permanent damage at 1.5× design pressure"
                },
                testSequence: [
                    "Laboratory mock-up testing",
                    "Field testing of installed units (5% of total)",
                    "Water spray testing (hose test for spot checks)"
                ],
                responsible: ["Glazing Contractor", "Testing Laboratory"]
            },
            {
                id: "UF-B-006",
                uniformatCode: "B3010",
                uniformatTitle: "Roofing",
                name: "Roof Waterproofing & Membrane Testing",
                description: "Complete testing of roof waterproofing systems including membrane integrity, adhesion, and flood testing.",
                category: "Roof Testing",
                standards: ["ASTM D4541", "ASTM D903", "ASTM E1646"],
                acceptanceCriteria: {
                    floodTest: "No leakage after 24-hour ponding (50mm min depth)",
                    adhesion: "≥ 1.5 N/mm² pull-off strength",
                    membraneThickness: "Design ±10% (wet film gauge)"
                },
                testSchedule: [
                    "Primer adhesion test (before membrane)",
                    "Membrane lap shear test (100mm lap)",
                    "24-hour flood test (after membrane completion)",
                    "Core sample for thickness verification"
                ],
                responsible: ["Waterproofing Contractor", "Roofing Specialist", "QA/QC"]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SECTION C - INTERIORS TESTING (UniFormat C10, C20, C30)
       Partitions, Finishes, Flooring
    ═══════════════════════════════════════════════════════════ */
    "UF-C-TESTS": {
        title: "Interiors & Finishes Testing",
        code: "UF-C",
        uniformatCode: "C",
        color: "#f59e0b",
        icon: "🪟",
        tests: [
            {
                id: "UF-C-001",
                uniformatCode: "C1010",
                uniformatTitle: "Interior Partitions",
                name: "Drywall & Partition System Testing",
                description: "Testing of interior partition systems for fire rating, acoustic performance, and structural stability.",
                category: "Partition Testing",
                standards: ["ASTM E119", "ASTM E90", "ASTM C1629", "BS 476"],
                acceptanceCriteria: {
                    fireResistance: "As per building code (typically 60-120 min)",
                    soundTransmission: "STC ≥ 45 for office, STC ≥ 50 for bedrooms",
                    stability: "No deflection > L/240 under 200N point load"
                },
                testFrequency: "1 test per partition type + random site testing (5%)",
                testMethods: [
                    "Fire rating certification (lab test)",
                    "Field sound transmission class (STC) test",
                    "Impact resistance test (soft body impact)"
                ],
                responsible: ["Drywall Contractor", "Acoustic Consultant", "QA/QC"]
            },
            {
                id: "UF-C-002",
                uniformatCode: "C1030",
                uniformatTitle: "Interior Doors",
                name: "Door & Hardware Function Testing",
                description: "Testing of interior doors, frames, hardware, and fire-rated door assemblies.",
                category: "Door Testing",
                standards: ["ASTM E2074", "BS 476 Part 22", "ANSI/BHMA A156"],
                acceptanceCriteria: {
                    fireRating: "Certified as per label (20/45/60/90 min)",
                    operation: "Smooth operation without binding (50 cycles test)",
                    gapTolerance: "≤ 3mm between door and frame"
                },
                testCoverage: "100% of fire-rated doors, 10% of other doors",
                inspectionPoints: [
                    "Clearance gaps (top/sides/bottom)",
                    "Closer speed and latch engagement",
                    "Hardware torque and alignment",
                    "Self-closing device function (fire doors)"
                ],
                responsible: ["Joinery Contractor", "Fire Safety Officer", "QA/QC"]
            },
            {
                id: "UF-C-003",
                uniformatCode: "C2030",
                uniformatTitle: "Flooring",
                name: "Floor Flatness & Levelness Testing (FF/FL)",
                description: "Testing of concrete floor slabs and finished flooring for flatness and levelness per ASTM E1155.",
                category: "Floor Testing",
                standards: ["ASTM E1155", "ASTM F710", "BS 8204"],
                acceptanceCriteria: {
                    FF_Flatness: "≥ 35 for standard, ≥ 50 for VLT (very light traffic)",
                    FL_Levelness: "≥ 30 for standard, ≥ 35 for VLT",
                    localDeviation: "≤ 3mm under 3m straightedge"
                },
                measurementMethods: [
                    "F-Numbers (F-min) using Dipstick or F-meter",
                    "Straightedge test (3m, 6m)",
                    "Elevation grid survey (optional for critical areas)"
                ],
                frequency: "1 test per 500m² or per room",
                applicableFloors: ["Concrete ground slabs", "Suspended slabs", "Screeded floors"],
                responsible: ["Flooring Contractor", "Concrete Finisher", "QA/QC"]
            },
            {
                id: "UF-C-004",
                uniformatCode: "C3010",
                uniformatTitle: "Interior Wall Finishes",
                name: "Wall Finish Adhesion & Moisture Testing",
                description: "Testing of plaster, paint, wallpaper, and tile finishes for adhesion and moisture content.",
                category: "Wall Finish Testing",
                standards: ["ASTM D4541", "ASTM F1869", "BS EN 13279"],
                acceptanceCriteria: {
                    plasterAdhesion: "≥ 0.5 N/mm² (pull-off test)",
                    moistureContent: "≤ 75% RH for plaster, ≤ 4% for timber",
                    tileAdhesion: "≥ 1.0 N/mm² (large format tiles)"
                },
                testFrequency: "1 test per 100m² per finish type",
                instruments: [
                    "Pull-off adhesion tester",
                    "Moisture meter (capacitance/pin type)",
                    "Calcium chloride test (for moisture vapor emission)"
                ],
                responsible: ["Plasterer", "Painter", "Tiler", "QA/QC"]
            },
            {
                id: "UF-C-005",
                uniformatCode: "C3020",
                uniformatTitle: "Floor Finishes",
                name: "Floor Finish Slip Resistance Testing",
                description: "Testing of finished floor surfaces for slip resistance using pendulum or tribometer methods.",
                category: "Floor Finish Testing",
                standards: ["ASTM E303 (Pendulum)", "ASTM E2109 (Tribometer)", "BS 7976", "DIN 51130"],
                acceptanceCriteria: {
                    dryAreas: "PTV ≥ 36 (Pendulum) / COF ≥ 0.5",
                    wetAreas: "PTV ≥ 45 / COF ≥ 0.6 (wet condition)",
                    rampAreas: "R9 minimum (DIN 51130)"
                },
                testMethods: [
                    "Pendulum friction tester (PTV)",
                    "Tribometer (COF measurement)",
                    "Ramp test (inclined surface)"
                ],
                frequency: "1 test per floor type per 200m²",
                criticalAreas: ["Bathrooms", "Kitchens", "Entrances", "Ramps", "Stairs"],
                responsible: ["Flooring Contractor", "Safety Officer", "QA/QC"]
            },
            {
                id: "UF-C-006",
                uniformatCode: "C3030",
                uniformatTitle: "Ceiling Finishes",
                name: "Suspended Ceiling Load & Deflection Testing",
                description: "Testing of suspended ceiling systems for load capacity, deflection, and seismic performance.",
                category: "Ceiling Testing",
                standards: ["ASTM E3090", "ASTM C635", "BS EN 13964"],
                acceptanceCriteria: {
                    liveLoad: "No permanent deflection at 0.5 kPa point load",
                    windLoad: "No damage at 1.5× design wind pressure",
                    seismic: "No dislodgement during simulated seismic test"
                },
                testTypes: [
                    "Load-deflection test (point and distributed load)",
                    "Air pressure test (for exterior soffits)",
                    "Seismic restraint verification"
                ],
                responsible: ["Ceiling Installer", "Structural Engineer"]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SECTION D - SERVICES TESTING (UniFormat D20-D80)
       Plumbing, HVAC, Electrical, Fire Protection
    ═══════════════════════════════════════════════════════════ */
    "UF-D-TESTS": {
        title: "MEP Systems Testing",
        code: "UF-D",
        uniformatCode: "D",
        color: "#8b5cf6",
        icon: "⚡",
        tests: [
            {
                id: "UF-D-001",
                uniformatCode: "D2010",
                uniformatTitle: "Domestic Water Distribution",
                name: "Plumbing Pressure Testing & Leak Detection",
                description: "Pressure testing of cold water, hot water, and gas piping systems to verify integrity and leak-free installation.",
                category: "Plumbing Testing",
                standards: ["IPC", "BS EN 806", "ASTM E1186"],
                acceptanceCriteria: {
                    pressureTest: "1.5× working pressure for 1 hour (no drop)",
                    gasTest: "10 kPa for 30 minutes (no drop)",
                    leakDetection: "No leaks detected by soap solution or electronic detector"
                },
                testPressures: {
                    coldWater: "10 bar or 1.5× working pressure (min 1 hour)",
                    hotWater: "Same as cold water + thermal cycle test",
                    gas: "10 kPa air test"
                },
                frequency: "Each plumbing zone (100% of piping)",
                responsible: ["Plumbing Subcontractor", "MEP Engineer", "QA/QC"]
            },
            {
                id: "UF-D-002",
                uniformatCode: "D2020",
                uniformatTitle: "Sanitary Drainage",
                name: "Drainage System Testing (Smoke/Ball/Water)",
                description: "Testing of sanitary, waste, and vent piping systems using smoke, ball, or water tests per IPC/BS EN.",
                category: "Drainage Testing",
                standards: ["IPC Chapter 7", "BS EN 1610", "ASTM E2807"],
                acceptanceCriteria: {
                    smokeTest: "No smoke escape from joints",
                    ballTest: "Ball passes freely through pipe (no obstructions)",
                    waterTest: "No leakage at 50mm head for 15 minutes"
                },
                testTypes: [
                    "Smoke test (visual verification of joint integrity)",
                    "Ball test (verifies slope and clearance)",
                    "Water test (flood test for drainage stacks)",
                    "Air test (low-pressure pneumatic test)"
                ],
                frequency: "Each drainage branch (100% of system)",
                responsible: ["Plumbing Subcontractor", "QA/QC Engineer", "Building Inspector"]
            },
            {
                id: "UF-D-003",
                uniformatCode: "D3020",
                uniformatTitle: "Heating Systems",
                name: "HVAC System Testing & Balancing (TAB)",
                description: "Testing, adjusting, and balancing of HVAC air and hydronic systems to meet design flow rates and temperatures.",
                category: "HVAC Testing",
                standards: ["ASHRAE 111", "SMACNA TAB", "BS EN 12599", "NEBB Procedural Standards"],
                acceptanceCriteria: {
                    airFlow: "Design ±10% at each diffuser",
                    waterFlow: "Design ±10% at each coil/FCU",
                    temperature: "Design ±1.5°C at supply",
                    pressure: "Within 5% of design pressure drop"
                },
                tabProcess: [
                    "Pre-TAB verification (system complete, filters clean)",
                    "Fan/pump performance testing",
                    "Air/water flow measurement and adjustment",
                    "Temperature and pressure readings",
                    "Final certification and report"
                ],
                frequency: "100% of terminals and major equipment",
                instrumentation: ["Flow hood", "Manometer", "Thermometer", "Flow meter"],
                responsible: ["TAB Specialist", "HVAC Subcontractor", "MEP Engineer"]
            },
            {
                id: "UF-D-004",
                uniformatCode: "D3050",
                uniformatTitle: "Facility HVAC Distribution Systems",
                name: "Ductwork Air Leakage Testing",
                description: "Testing of HVAC ductwork systems for air leakage per SMACNA standards.",
                category: "HVAC Testing",
                standards: ["SMACNA HVAC Duct Leakage Test Manual", "ASHRAE 111", "BS EN 12237", "BS EN 1507"],
                acceptanceCriteria: {
                    lowPressure: "≤ 2.5 L/s·m² @ 500 Pa",
                    mediumPressure: "≤ 1.5 L/s·m² @ 750 Pa",
                    highPressure: "≤ 1.0 L/s·m² @ 1000 Pa"
                },
                testMethod: "Pressurize duct section to test pressure, measure leakage using flow meter",
                frequency: {
                    lowPressure: "1 test per 1000m² of duct surface",
                    mediumPressure: "1 test per 500m² of duct surface",
                    highPressure: "1 test per 250m² of duct surface"
                },
                responsible: ["HVAC Subcontractor", "Testing Laboratory", "QA/QC"]
            },
            {
                id: "UF-D-005",
                uniformatCode: "D4010",
                uniformatTitle: "Sprinklers",
                name: "Fire Sprinkler System Hydrostatic Testing",
                description: "Hydrostatic pressure testing of fire sprinkler piping systems per NFPA 13 requirements.",
                category: "Fire Protection Testing",
                standards: ["NFPA 13", "NFPA 25", "BS EN 12845"],
                acceptanceCriteria: {
                    hydrostaticTest: "200 psi or 1.5× working pressure for 2 hours (no drop)",
                    flowTest: "Design flow rate at hydraulically most remote area",
                    alarmTest: "Water flow alarm activates within 90 seconds"
                },
                testSequence: [
                    "Pre-test visual inspection of all piping",
                    "Hydrostatic pressure test (200 psi/2 hours)",
                    "Flushing of all branch lines",
                    "Flow test at inspector's test connection",
                    "Alarm and supervisory signal verification"
                ],
                frequency: "Each sprinkler zone (100% of system)",
                responsible: ["Fire Protection Contractor", "Civil Defence Inspector", "QA/QC"]
            },
            {
                id: "UF-D-006",
                uniformatCode: "D5020",
                uniformatTitle: "Electrical Service and Distribution",
                name: "Electrical Installation Testing (IR, Continuity, Polarity)",
                description: "Testing of electrical installations including insulation resistance, earth continuity, polarity, and loop impedance.",
                category: "Electrical Testing",
                standards: ["BS 7671 (IET Wiring Regulations)", "IEC 60364", "NFPA 70 (NEC)"],
                acceptanceCriteria: {
                    insulationResistance: "≥ 1 MΩ (500V DC test)",
                    earthContinuity: "≤ 0.5 Ω for main bonding, ≤ 1 Ω for circuit CPC",
                    polarity: "Correct throughout (no reverse polarity)",
                    loopImpedance: "≤ 0.35 Ω for final circuits (TN system)"
                },
                testSequence: [
                    "Insulation Resistance Test (dead circuit, 500V DC)",
                    "Earth Continuity Test (all CPCs and bonding)",
                    "Polarity Test (all outlets and switches)",
                    "Earth Fault Loop Impedance Test (live circuit)",
                    "RCD Trip Time Test (≤ 300ms at 1× IΔn)"
                ],
                frequency: "100% of circuits and equipment",
                responsible: ["Electrical Subcontractor", "Approved Testing Lab", "DEWA Inspector"]
            },
            {
                id: "UF-D-007",
                uniformatCode: "D5040",
                uniformatTitle: "Lighting",
                name: "Lighting Level & Emergency Lighting Testing",
                description: "Testing of general and emergency lighting systems for illuminance levels, uniformity, and battery duration.",
                category: "Electrical Testing",
                standards: ["IESNA RP-1", "BS EN 12464-1", "NFPA 101", "BS 5266-1"],
                acceptanceCriteria: {
                    averageIlluminance: "Design lux ±20%",
                    uniformity: "Uniformity ratio (min/avg) ≥ 0.7 for general areas, ≥ 0.5 for task areas",
                    emergencyDuration: "≥ 90 minutes (NFPA 101), ≥ 180 minutes (healthcare)",
                    emergencyIlluminance: "≥ 10 lux at floor level"
                },
                testTypes: [
                    "Illuminance measurement (lux meter grid survey)",
                    "Emergency lighting duration test (simulated power failure)",
                    "Battery discharge test (annual for maintenance)"
                ],
                frequency: "100% of rooms and emergency circuits",
                responsible: ["Electrical Subcontractor", "Commissioning Engineer", "Facility Manager"]
            },
            {
                id: "UF-D-008",
                uniformatCode: "D5037",
                uniformatTitle: "Fire Detection and Alarm",
                name: "Fire Alarm System Testing & Commissioning",
                description: "Complete testing and commissioning of fire alarm and detection systems per NFPA 72 standards.",
                category: "Fire Alarm Testing",
                standards: ["NFPA 72", "BS 5839-1", "UAE Civil Defence"],
                acceptanceCriteria: {
                    sensitivity: "Within manufacturer's specifications (±10%)",
                    audibility: "≥ 75 dBA at bed head, ≥ 65 dBA in corridors",
                    causeAndEffect: "All sequences function per matrix",
                    batteryCapacity: "24 hours standby + 5 minutes alarm"
                },
                testSequence: [
                    "Device sensitivity testing (smoke/heat detectors)",
                    "Audibility measurement (sound level meter)",
                    "Cause-and-effect verification (all inputs/outputs)",
                    "Battery capacity test (simulated mains failure)",
                    "Panel programming verification",
                    "Civil Defence witnessed acceptance test"
                ],
                frequency: "100% of devices (before occupancy)",
                responsible: ["Fire Alarm Contractor", "Civil Defence Inspector", "Commissioning Engineer"]
            },
            {
                id: "UF-D-009",
                uniformatCode: "D5097",
                uniformatTitle: "Lightning Protection",
                name: "Lightning Protection System Testing",
                description: "Testing of lightning protection systems including air terminals, down conductors, and earth electrodes.",
                category: "Electrical Testing",
                standards: ["NFPA 780", "BS EN 62305", "IEC 62305", "UL 96A"],
                acceptanceCriteria: {
                    earthResistance: "≤ 10 Ω for each down conductor, ≤ 1 Ω for substations",
                    continuity: "≤ 0.2 Ω between LPS components",
                    surgeProtection: "SPD coordination verified"
                },
                testMethods: [
                    "Fall-of-potential earth resistance test (3-point method)",
                    "Continuity test (milliohmmeter)",
                    "Visual inspection of all connections",
                    "SPD status verification (green = functional)"
                ],
                frequency: "Before backfill and after completion (2 tests)",
                responsible: ["LPS Specialist", "Electrical Engineer", "QA/QC"]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SECTION G - SITEWORK TESTING (UniFormat G10-G40)
       Site preparation, improvements, utilities
    ═══════════════════════════════════════════════════════════ */
    "UF-G-TESTS": {
        title: "Sitework Testing",
        code: "UF-G",
        uniformatCode: "G",
        color: "#3cb44b",
        icon: "🌳",
        tests: [
            {
                id: "UF-G-001",
                uniformatCode: "G1070",
                uniformatTitle: "Site Earthwork",
                name: "Site Grading & Compaction Testing",
                description: "Testing of site grading, fill placement, and compaction for building pads, roads, and landscaped areas.",
                category: "Earthwork Testing",
                standards: ["ASTM D6938", "BS 1377", "ASTM D1557"],
                acceptanceCriteria: {
                    buildingPad: "≥ 95% MDD",
                    roads: "≥ 98% MDD for subgrade, ≥ 100% for base course",
                    landscaped: "≥ 90% MDD"
                },
                frequency: {
                    buildingPad: "1 test per 200m² per layer",
                    roads: "1 test per 100m² per layer",
                    trenchBackfill: "1 test per 50m length"
                },
                testingMethods: [
                    "Nuclear density gauge (ASTM D6938)",
                    "Sand replacement (ASTM D1556)",
                    "Rubber balloon (ASTM D2167)"
                ],
                responsible: ["Earthworks Contractor", "Soil Technician", "QA/QC"]
            },
            {
                id: "UF-G-002",
                uniformatCode: "G2010",
                uniformatTitle: "Roadways",
                name: "Asphalt Pavement Testing (Cores & Density)",
                description: "Testing of asphalt pavement layers including core sampling, density, and thickness verification.",
                category: "Pavement Testing",
                standards: ["ASTM D2950", "ASTM D3549", "BS EN 12697-6", "BS EN 12697-36"],
                acceptanceCriteria: {
                    density: "≥ 92% of Marshall density (binder), ≥ 94% (wearing)",
                    thickness: "Design ±6mm (binder), ±3mm (wearing)",
                    airVoids: "3-6% for wearing course",
                    smoothness: "≤ 6mm deviation under 3m straightedge"
                },
                frequency: {
                    cores: "1 per 500m² per layer",
                    density: "1 per 200m² (nuclear gauge)",
                    smoothness: "Continuous (rolling straightedge)"
                },
                testSchedule: [
                    "Subgrade compaction verification",
                    "Base course density and thickness",
                    "Asphalt binder course cores",
                    "Asphalt wearing course cores",
                    "Final smoothness survey"
                ],
                responsible: ["Paving Contractor", "Testing Laboratory", "RTA Inspector"]
            },
            {
                id: "UF-G-003",
                uniformatCode: "G3010",
                uniformatTitle: "Water Utilities",
                name: "Site Water Line Pressure Testing",
                description: "Pressure testing of site water mains, fire hydrant lines, and irrigation systems.",
                category: "Site Utilities Testing",
                standards: ["AWWA C600", "BS EN 805", "ASTM F2164"],
                acceptanceCriteria: {
                    pressureTest: "1.5× working pressure for 2 hours (no drop)",
                    leakageAllowance: "≤ 2.5 L/hr·mm·km (AWWA)",
                    disinfection: "Free chlorine residual ≥ 0.5 mg/L after 24 hours"
                },
                testProcedure: [
                    "Pre-test flushing and cleaning",
                    "Hydrostatic pressure test",
                    "Leakage measurement and calculation",
                    "Disinfection (chlorination)",
                    "Bacteriological sampling"
                ],
                responsible: ["Utility Contractor", "Testing Laboratory", "Authority Inspector"]
            },
            {
                id: "UF-G-004",
                uniformatCode: "G3030",
                uniformatTitle: "Storm Drainage Utilities",
                name: "Storm Drain CCTV & Flow Testing",
                description: "CCTV inspection and flow testing of storm drainage systems to verify installation and performance.",
                category: "Drainage Testing",
                standards: ["ASTM F2550", "BS EN 13508-2", "WRC Manual"],
                acceptanceCriteria: {
                    pipeIntegrity: "No cracks, joint offsets, or deformations",
                    slope: "Minimum design slope maintained",
                    flowCapacity: "Design flow rate achieved",
                    watertightness: "No visible infiltration"
                },
                testingMethods: [
                    "CCTV survey (100% of pipes)",
                    "Low-pressure air test (for smaller pipes)",
                    "Flow measurement (weir or flow meter)",
                    "Water infiltration test (for groundwater areas)"
                ],
                defectClassification: [
                    "Grade A: Immediate repair required",
                    "Grade B: Monitor, repair within 6 months",
                    "Grade C: Acceptable, no action"
                ],
                responsible: ["Civil Contractor", "CCTV Specialist", "Municipality Inspector"]
            },
            {
                id: "UF-G-005",
                uniformatCode: "G2080",
                uniformatTitle: "Landscaping",
                name: "Landscaping & Irrigation Testing",
                description: "Testing of landscape planting, irrigation systems, and drainage for proper function and coverage.",
                category: "Landscaping Testing",
                standards: ["ASTM F2400", "BS 4428", "ISO 11545"],
                acceptanceCriteria: {
                    irrigationCoverage: "≥ 90% coverage of planted areas",
                    uniformity: "Distribution uniformity ≥ 75%",
                    headPressure: "Design ±15% at each sprinkler",
                    planting: "≥ 90% survival rate after 30 days"
                },
                testProcedures: [
                    "Irrigation pressure test (all zones)",
                    "Coverage audit (catch can test)",
                    "Backflow prevention test",
                    "Plant health inspection",
                    "Soil moisture verification"
                ],
                frequency: "100% of irrigation zones",
                responsible: ["Landscaping Contractor", "Irrigation Specialist", "QA/QC"]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       SECTION Z - GENERAL REQUIREMENTS (Quality Management)
    ═══════════════════════════════════════════════════════════ */
    "UF-Z-TESTS": {
        title: "Quality Management & General Requirements",
        code: "UF-Z",
        uniformatCode: "Z",
        color: "#a9a9a9",
        icon: "📋",
        documents: [
            {
                id: "ITP-UNI-001",
                uniformatCode: "Z1070",
                uniformatTitle: "Execution and Closeout Requirements",
                name: "Master Inspection & Test Plan (ITP) by UniFormat",
                description: "Comprehensive ITP matrix organized by UniFormat classification for all construction activities and tests.",
                category: "Quality Management",
                sections: [
                    "A - Substructure (Foundations, Basement, Slabs-on-Grade)",
                    "B - Shell (Superstructure, Exterior Walls, Roofing)",
                    "C - Interiors (Partitions, Finishes, Flooring)",
                    "D - Services (Plumbing, HVAC, Electrical, Fire)",
                    "E - Equipment (Commercial, Institutional, Residential)",
                    "F - Special Construction (Remediation, Demolition)",
                    "G - Sitework (Earthwork, Pavement, Utilities, Landscaping)"
                ],
                itpMatrix: {
                    A1010: { activity: "Foundations", holdPoints: ["H1: Excavation", "H2: Rebar", "H3: Pour"], witnessPoints: ["W1: Soil test", "W2: Cube test"] },
                    A2020: { activity: "Basement Walls", holdPoints: ["H1: Formwork", "H2: Rebar", "H3: Waterproofing"], witnessPoints: ["W1: Flood test"] },
                    B1010: { activity: "Floor Construction", holdPoints: ["H1: Formwork", "H2: Rebar", "H3: Pour", "H4: Striking"], witnessPoints: ["W1: Cube test"] },
                    B2010: { activity: "Exterior Walls", holdPoints: ["H1: Substrate", "H2: Cladding", "H3: Sealant"], witnessPoints: ["W1: Air/water test"] },
                    B3010: { activity: "Roofing", holdPoints: ["H1: Substrate", "H2: Membrane", "H3: Flood"], witnessPoints: ["W1: Adhesion test"] },
                    C1010: { activity: "Partitions", holdPoints: ["H1: Track", "H2: Studs", "H3: Boarding"], witnessPoints: ["W1: Fire rating cert"] },
                    D2010: { activity: "Plumbing", holdPoints: ["H1: Rough-in", "H2: Pressure test", "H3: Final"], witnessPoints: ["W1: Smoke test"] },
                    D3020: { activity: "HVAC", holdPoints: ["H1: Ductwork", "H2: TAB"], witnessPoints: ["W1: Air leakage"] },
                    D4010: { activity: "Sprinklers", holdPoints: ["H1: Hydro test", "H2: Flow test"], witnessPoints: ["W1: Civil Defence"] },
                    D5020: { activity: "Electrical", holdPoints: ["H1: Rough-in", "H2: IR test", "H3: Final"], witnessPoints: ["W1: DEWA"] },
                    G1070: { activity: "Earthwork", holdPoints: ["H1: Subgrade", "H2: Compaction"], witnessPoints: ["W1: Density test"] }
                },
                responsible: ["QA/QC Manager", "Site Engineer", "Consultant"]
            },
            {
                id: "FRM-UNI-001",
                uniformatCode: "Z1040",
                uniformatTitle: "Quality Requirements",
                name: "UniFormat Quality Control Log",
                description: "Quality control log organized by UniFormat classification for tracking inspections, tests, and NCRs.",
                category: "Quality Management",
                logFields: [
                    "UniFormat Code",
                    "Element Description",
                    "Inspection Date",
                    "Test Type",
                    "Result (Pass/Fail)",
                    "NCR Number (if any)",
                    "Corrective Action",
                    "Verified By",
                    "Date Closed"
                ],
                reporting: [
                    "Weekly QC summary by UniFormat section",
                    "Monthly NCR analysis by element",
                    "Quarterly trend analysis"
                ],
                responsible: ["QA/QC Engineer", "Document Controller"]
            }
        ]
    },

    /* ═══════════════════════════════════════════════════════════
       TESTING FREQUENCY MATRIX with UniFormat Mapping
    ═══════════════════════════════════════════════════════════ */
    "UF-MATRIX": {
        title: "Master Testing Frequency by UniFormat",
        code: "UF-MATRIX",
        uniformatCode: "Z1090",
        color: "#00695c",
        icon: "📊",
        frequencyMatrix: [
            { uniformatCode: "A1010", element: "Foundations", test: "Bearing Capacity", frequency: "Each foundation", standard: "BS 8004" },
            { uniformatCode: "A1020", element: "Piles", test: "PIT / Load Test", frequency: "100% PIT, 1% static load", standard: "ASTM D5882" },
            { uniformatCode: "A2020", element: "Basement Walls", test: "Flood Test", frequency: "Each wall section", standard: "BS 8102" },
            { uniformatCode: "A4010", element: "Slab-on-Grade", test: "Compaction", frequency: "1 per 200m² per layer", standard: "ASTM D6938" },
            { uniformatCode: "B1010", element: "Suspended Slab", test: "Cube Compression", frequency: "1 per 50m³ foundation / 100m³ slab", standard: "BS EN 12390" },
            { uniformatCode: "B1010", element: "Post-Tensioning", test: "Elongation", frequency: "Each tendon", standard: "PTI M50.3" },
            { uniformatCode: "B2010", element: "Exterior Walls", test: "Air/Water", frequency: "Per façade type + 500m²", standard: "ASTM E1105" },
            { uniformatCode: "B2020", element: "Windows", test: "Water/Air", frequency: "Per type + 5% of units", standard: "AAMA 501" },
            { uniformatCode: "B3010", element: "Roofing", test: "Flood Test", frequency: "Each roof area", standard: "ASTM E1646" },
            { uniformatCode: "C2030", element: "Flooring", test: "FF/FL", frequency: "1 per 500m²", standard: "ASTM E1155" },
            { uniformatCode: "C3020", element: "Floor Finishes", test: "Slip Resistance", frequency: "1 per floor type per 200m²", standard: "ASTM E303" },
            { uniformatCode: "D2010", element: "Plumbing", test: "Pressure Test", frequency: "100% of circuits", standard: "IPC/BS EN 806" },
            { uniformatCode: "D2020", element: "Drainage", test: "Smoke/Ball Test", frequency: "100% of systems", standard: "IPC/BS EN 1610" },
            { uniformatCode: "D3020", element: "HVAC", test: "TAB", frequency: "100% of terminals", standard: "ASHRAE 111" },
            { uniformatCode: "D3050", element: "Ductwork", test: "Air Leakage", frequency: "Per SMACNA class", standard: "SMACNA" },
            { uniformatCode: "D4010", element: "Sprinklers", test: "Hydrostatic", frequency: "100% of zones", standard: "NFPA 13" },
            { uniformatCode: "D5020", element: "Electrical", test: "IR/Continuity", frequency: "100% of circuits", standard: "BS 7671" },
            { uniformatCode: "D5097", element: "Lightning Protection", test: "Earth Resistance", frequency: "Each down conductor", standard: "NFPA 780" },
            { uniformatCode: "G1070", element: "Earthwork", test: "Compaction", frequency: "1 per 200m² per layer", standard: "ASTM D6938" },
            { uniformatCode: "G2010", element: "Asphalt", test: "Core Density", frequency: "1 per 500m² per layer", standard: "ASTM D2950" }
        ]
    }
};

/* ═══════════════════════════════════════════════════════════
   UTILITY FUNCTIONS
═══════════════════════════════════════════════════════════ */

/**
 * Flat array of all tests with UniFormat metadata
 */
export function getAllUniformatTests() {
    const result = [];
    for (const [sectionKey, section] of Object.entries(CON_TESTING_UNIFORMAT_DB)) {
        const items = section.tests || section.documents || section.frequencyMatrix || [];
        for (const item of items) {
            result.push({
                ...item,
                sectionKey,
                sectionTitle: section.title,
                sectionCode: section.code,
                sectionColor: section.color,
                sectionIcon: section.icon,
                uniformatCode: item.uniformatCode || section.uniformatCode || null,
                uniformatTitle: item.uniformatTitle || null,
                itemType: section.tests ? 'test' : (section.documents ? 'document' : 'matrix')
            });
        }
    }
    return result;
}

/**
 * Get tests by UniFormat code
 */
export function getTestsByUniFormat(uniformatCode) {
    if (!uniformatCode) return [];
    const all = getAllUniformatTests();
    return all.filter(t => 
        t.uniformatCode === uniformatCode ||
        t.uniformatCode?.startsWith(uniformatCode) ||
        t.sectionCode === uniformatCode
    );
}

/**
 * Get ITP matrix for a specific UniFormat code
 */
export function getITPByUniFormat(uniformatCode) {
    const itpDoc = CON_TESTING_UNIFORMAT_DB["UF-Z-TESTS"]?.documents?.find(d => d.id === "ITP-UNI-001");
    if (!itpDoc || !itpDoc.itpMatrix) return null;
    return itpDoc.itpMatrix[uniformatCode] || null;
}

/**
 * Search across all tests by UniFormat code or keyword
 */
export function searchUniformatTests(keyword) {
    if (!keyword || !keyword.trim()) return getAllUniformatTests();
    const kw = keyword.toLowerCase().trim();
    return getAllUniformatTests().filter(t =>
        t.name?.toLowerCase().includes(kw) ||
        t.description?.toLowerCase().includes(kw) ||
        (t.standards || []).some(s => s.toLowerCase().includes(kw)) ||
        t.category?.toLowerCase().includes(kw) ||
        t.uniformatCode?.toLowerCase().includes(kw) ||
        t.uniformatTitle?.toLowerCase().includes(kw) ||
        t.sectionTitle?.toLowerCase().includes(kw)
    );
}

/**
 * Get frequency matrix as table data
 */
export function getUniformatFrequencyMatrix() {
    const section = CON_TESTING_UNIFORMAT_DB["UF-MATRIX"];
    return section ? section.frequencyMatrix : [];
}

/**
 * Generate test report with UniFormat classification
 */
export function generateUniformatTestReport(testId) {
    const test = getAllUniformatTests().find(t => t.id === testId);
    if (!test) return null;
    
    return [
        `CONSTRUCTION TEST REPORT (UniFormat Classified)`,
        `═══════════════════════════════════════════════════════════════`,
        ``,
        `Test ID          : ${test.id}`,
        `Test Name        : ${test.name}`,
        `UniFormat Code   : ${test.uniformatCode || test.sectionCode}`,
        `UniFormat Title  : ${test.uniformatTitle || test.sectionTitle}`,
        `Category         : ${test.category || 'N/A'}`,
        `Standards        : ${(test.standards || []).join(', ')}`,
        `Responsible      : ${(test.responsible || []).join(', ')}`,
        ``,
        `DESCRIPTION`,
        `───────────────────────────────────────────────────────────────`,
        test.description,
        ``,
        `ACCEPTANCE CRITERIA`,
        `───────────────────────────────────────────────────────────────`,
        ...(test.acceptanceCriteria ? Object.entries(test.acceptanceCriteria).map(([k, v]) => `${k}: ${v}`) : ['See test procedure']),
        ``,
        `TEST FREQUENCY / METHOD`,
        `───────────────────────────────────────────────────────────────`,
        typeof test.frequency === 'object' ? JSON.stringify(test.frequency, null, 2) : (test.frequency || 'As per ITP'),
        ``,
        test.testMethods ? `TEST METHODS:\n${test.testMethods.join('\n')}\n` : '',
        test.applicableElements ? `APPLICABLE ELEMENTS:\n${test.applicableElements.join(', ')}\n` : '',
        `This report is to be signed by the QA/QC Engineer and witnessed by the Consultant.`
    ].join('\n');
}

// Export for use in modules
export const ConTestingUniformatDB = CON_TESTING_UNIFORMAT_DB;
if (typeof window !== 'undefined') {
    window.ConTestingUniformatDB = CON_TESTING_UNIFORMAT_DB;
    window.getAllUniformatTests = getAllUniformatTests;
    window.getTestsByUniFormat = getTestsByUniFormat;
    window.getITPByUniFormat = getITPByUniFormat;
}