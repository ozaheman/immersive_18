/**
 * sch_from_boq.js  —  Automatic Schedule Generator from BOQ  v1.0
 * ═══════════════════════════════════════════════════════════════════════════
 * Generates construction schedule tasks automatically from BOQ items using
 * productivity rates from the International Productivity Database.
 *
 * Compatible with:
 *   • boq_module.js          (siteData.boq items: id, description, unit, qty, rate)
 *   • schedule_module.js     (task schema: id, name, duration, start, end, floor, dependencies)
 *   • cbs_wbs_integration.js (uniformatData — UniFormat codes)
 *   • mos_module.js / mos_database.js (ProductivityDB if available)
 *
 * ── PUBLIC API ──────────────────────────────────────────────────────────────
 *
 *   SchFromBoq.generate(boqItems, options)
 *       → { tasks[], summary{}, warnings[], unmapped[] }
 *       Main entry point. Converts BOQ items to schedule tasks.
 *
 *   SchFromBoq.generateAndSave(jobNo, options)
 *       → saves generated tasks to siteData.customTasks via window.DB
 *
 *   SchFromBoq.previewModal(jobNo)
 *       → opens a modal UI to review and confirm before saving
 *
 *   SchFromBoq.mapBoqToProductivity(boqItems, uniformatMappings)
 *       → { mapped: [{boqItem, prodId, prodItem}], unmapped: [] }
 *       Auto-matches BOQ items to productivity rates.
 *
 *   SchFromBoq.calcDuration(qty, unit, prodId, options)
 *       → { days, hours, gangSize, tradeBreakdown[] }
 *       Calculate duration for a single activity.
 *
 * ── OPTIONS ─────────────────────────────────────────────────────────────────
 *   projectStartDate  {Date|string}  Project start date (default: today)
 *   workingHrsPerDay  {number}       Working hours per day (default: 8)
 *   workingDaysPerWeek {number}      Working days per week (default: 6, Fri off)
 *   crewMultiplier    {number}       Scale crew count (default: 1)
 *   scenario          {string}       "slow"|"ave"|"fast" (default: "ave")
 *   defaultFloor      {string}       Floor label for generated tasks (default: "")
 *   groupByUniformat  {boolean}      Group tasks by UniFormat section (default: true)
 *   addLogicLinks     {boolean}      Auto-assign FS dependencies (default: true)
 *   calendarMode      {string}       "6day"|"5day" working week (default: "6day")
 *
 * ── TASK SCHEMA (output) ────────────────────────────────────────────────────
 *   id           {number}   Unique integer ID (starts at 20000)
 *   name         {string}   Activity description from BOQ / productivity DB
 *   duration     {number}   Working days (ceil)
 *   start        {string}   "YYYY-MM-DD"
 *   end          {string}   "YYYY-MM-DD"
 *   floor        {string}   Floor/zone label
 *   dependencies {number[]} Array of predecessor task IDs
 *   boqId        {string}   Source BOQ item ID
 *   prodId       {string}   Source productivity DB item ID
 *   uniformat    {string}   UniFormat code
 *   qty          {number}   Quantity from BOQ
 *   unit         {string}   Unit of measure
 *   gangSize     {number}   Labour gang size
 *   tradeBreakdown {object} Labour by trade
 *   isCritical   {boolean}  Set after CPM calculation
 *   totalFloat   {number}   Total float in days
 *   source       {string}   "boq-auto"
 * ═══════════════════════════════════════════════════════════════════════════
 */

/* ─── 1. BUILT-IN PRODUCTIVITY RATE TABLE ───────────────────────────────────
 * Condensed from Int. Productivity List & MEP Al Habtoor data.
 * rate_ave is in UNIT/HR unless day_rate:true (then UNIT/DAY).
 * ────────────────────────────────────────────────────────────────────────── */
const _BUILT_IN_RATES = [
    // Excavation
    { id:"EW-001", desc:"Bulk excavation – hydraulic excavator 0.3m³ – sand/soil", unit:"m3", rate_ave:8.7,  day_rate:false, gang:2, uniformat:"A2010", keywords:["excavat","bulk","earthwork"] },
    { id:"EW-002", desc:"Bulk excavation – hydraulic excavator 0.5m³ – sand/soil", unit:"m3", rate_ave:50.0, day_rate:false, gang:2, uniformat:"A2010", keywords:["excavat","bulk"] },
    { id:"EW-007", desc:"Trench excavation – sand/soil",                           unit:"m3", rate_ave:7.1,  day_rate:false, gang:2, uniformat:"G1070", keywords:["trench","excavat"] },
    { id:"EW-012", desc:"Manual backfill – light soil",                            unit:"m3", rate_ave:1.3,  day_rate:false, gang:2, uniformat:"G1070", keywords:["backfill","fill"] },
    // Piling
    { id:"PI-001", desc:"Bored piling – 5–20m deep",   unit:"no", rate_ave:0.25, day_rate:true,  gang:6, uniformat:"A1020", keywords:["pil","bore"] },
    // Formwork
    { id:"FW-001", desc:"Formwork – pile caps",               unit:"m2", rate_ave:1.6,  day_rate:false, gang:3, uniformat:"A1010", keywords:["formwork","shutt","pilecap"] },
    { id:"FW-002", desc:"Formwork – ground beams",            unit:"m2", rate_ave:1.7,  day_rate:false, gang:3, uniformat:"A1010", keywords:["formwork","ground beam"] },
    { id:"FW-003", desc:"Formwork – elevated slab soffit",    unit:"m2", rate_ave:0.8,  day_rate:false, gang:3, uniformat:"B1010", keywords:["formwork","slab","soffit"] },
    { id:"FW-004", desc:"Formwork – walls fully framed",      unit:"m2", rate_ave:2.2,  day_rate:false, gang:3, uniformat:"B1010", keywords:["formwork","wall"] },
    { id:"FW-006", desc:"Formwork – columns square",          unit:"m2", rate_ave:1.6,  day_rate:false, gang:3, uniformat:"B1010", keywords:["formwork","column"] },
    { id:"FW-008", desc:"Formwork – table form aluminium",    unit:"m2", rate_ave:3.2,  day_rate:false, gang:5, uniformat:"B1010", keywords:["table form","alumin","system form"] },
    // Reinforcement (hrs/tonne → inverted to tonne/hr)
    { id:"ST-003", desc:"Reinforcement – slabs/foundations 16mm", unit:"tonne", rate_ave:1/11.5, day_rate:false, gang:4, uniformat:"A1010", keywords:["reinf","steel","rebar","16mm","slab"] },
    { id:"ST-007", desc:"Reinforcement – beams/columns 16mm",     unit:"tonne", rate_ave:1/15.8, day_rate:false, gang:4, uniformat:"B1010", keywords:["reinf","steel","rebar","16mm","beam","column"] },
    { id:"ST-010", desc:"Reinforcement – walls 16mm",              unit:"tonne", rate_ave:1/12.2, day_rate:false, gang:4, uniformat:"B1010", keywords:["reinf","steel","rebar","16mm","wall"] },
    { id:"ST-004", desc:"Reinforcement – slabs 20mm",              unit:"tonne", rate_ave:1/8.6,  day_rate:false, gang:4, uniformat:"A1010", keywords:["reinf","steel","rebar","20mm","slab","found"] },
    { id:"ST-008", desc:"Reinforcement – beams/columns 20mm",      unit:"tonne", rate_ave:1/11.9, day_rate:false, gang:4, uniformat:"B1010", keywords:["reinf","steel","rebar","20mm","beam","column"] },
    // Concrete
    { id:"CO-001", desc:"Concrete placing – pump",                        unit:"m3", rate_ave:40.0, day_rate:false, gang:6, uniformat:"A1010", keywords:["concret","pour","pump"] },
    { id:"CO-003", desc:"Concrete placing – direct from readymix – slab", unit:"m3", rate_ave:2.3,  day_rate:false, gang:6, uniformat:"A4010", keywords:["concret","ground slab","blinding","mass"] },
    { id:"CO-010", desc:"Surface finishing – power float",                unit:"m2", rate_ave:20.8, day_rate:false, gang:3, uniformat:"B1010", keywords:["power float","finish","surface"] },
    { id:"CO-011", desc:"Sand/cement floor screed 30–40mm",               unit:"m2", rate_ave:4.2,  day_rate:false, gang:3, uniformat:"C2020", keywords:["screed","floor screed"] },
    // Masonry
    { id:"BL-004", desc:"Blockwork – lightweight concrete <100mm",  unit:"m2", rate_ave:2.2,  day_rate:false, gang:3, uniformat:"C1010", keywords:["block","blockwork","lightweight"] },
    { id:"BL-005", desc:"Blockwork – lightweight concrete 100–150mm",unit:"m2", rate_ave:1.9,  day_rate:false, gang:3, uniformat:"C1010", keywords:["block","blockwork","100mm","150mm"] },
    { id:"BL-003", desc:"Brickwork – stretcher bond 0.5 brick",     unit:"m2", rate_ave:1.3,  day_rate:false, gang:3, uniformat:"B2010", keywords:["brick","brickwork"] },
    // Waterproofing
    { id:"WP-001", desc:"Asphalt waterproofing – horizontal",        unit:"m2", rate_ave:4.2,  day_rate:false, gang:3, uniformat:"B3010", keywords:["waterproof","asphalt","bitumen"] },
    { id:"WP-002", desc:"Bituminous sheets – horizontal",             unit:"m2", rate_ave:4.0,  day_rate:false, gang:3, uniformat:"B3010", keywords:["bituminous sheet","waterproof"] },
    // Plastering
    { id:"PL-001", desc:"Browning undercoat – internal walls",       unit:"m2", rate_ave:2.8,  day_rate:false, gang:3, uniformat:"C2010", keywords:["plast","browning","undercoat","render"] },
    { id:"PL-002", desc:"Skimming topcoat – internal walls",         unit:"m2", rate_ave:6.7,  day_rate:false, gang:3, uniformat:"C2010", keywords:["skim","topcoat","plast"] },
    { id:"PL-004", desc:"Plastering ceilings",                       unit:"m2", rate_ave:1.7,  day_rate:false, gang:3, uniformat:"C2030", keywords:["plast","ceiling"] },
    { id:"PL-008", desc:"Suspended ceilings – office",               unit:"m2", rate_ave:2.6,  day_rate:false, gang:3, uniformat:"C1060", keywords:["suspended ceiling","gypsum","ceiling tile"] },
    // Tiling / Flooring
    { id:"FL-001", desc:"Ceramic wall tiles 150×150mm – areas >2.5m²", unit:"m2", rate_ave:1.7,  day_rate:false, gang:3, uniformat:"C2010", keywords:["tile","tiling","ceramic","wall tile"] },
    { id:"FL-003", desc:"Granolithic flooring",                          unit:"m2", rate_ave:3.1,  day_rate:false, gang:3, uniformat:"C2020", keywords:["granolithic","floor"] },
    { id:"FL-004", desc:"Terrazzo flooring",                             unit:"m2", rate_ave:3.6,  day_rate:false, gang:3, uniformat:"C2020", keywords:["terrazzo"] },
    { id:"FL-005", desc:"Carpeting – fully fitted",                      unit:"m2", rate_ave:2.4,  day_rate:false, gang:3, uniformat:"C2020", keywords:["carpet"] },
    { id:"FL-007", desc:"Stone floor cladding",                          unit:"m2", rate_ave:10.4, day_rate:true,  gang:5, uniformat:"C2020", keywords:["stone","marble","floor clad","granite floor"] },
    // Painting
    { id:"PT-001", desc:"Internal walls – 2 coats emulsion",          unit:"m2", rate_ave:8.0,  day_rate:false, gang:3, uniformat:"C2010", keywords:["paint","emulsion","internal wall"] },
    { id:"PT-003", desc:"Ceilings – emulsion paint 2 coats",           unit:"m2", rate_ave:6.1,  day_rate:false, gang:3, uniformat:"C2030", keywords:["paint","emulsion","ceiling"] },
    { id:"PT-004", desc:"External walls – 2 coats sandtex",            unit:"m2", rate_ave:2.5,  day_rate:false, gang:3, uniformat:"B2080", keywords:["paint","external","sandtex","exterior"] },
    // Glazing / Curtain Wall
    { id:"GL-001", desc:"Window glazing – single glazed",              unit:"m2", rate_ave:2.0,  day_rate:false, gang:3, uniformat:"B2020", keywords:["glaz","window","single glaz"] },
    { id:"GL-002", desc:"Window glazing – double glazed",              unit:"m2", rate_ave:1.3,  day_rate:false, gang:3, uniformat:"B2020", keywords:["glaz","window","double glaz","DGU"] },
    { id:"CW-001", desc:"Glazed curtain wall first fix",               unit:"m2", rate_ave:1.2,  day_rate:false, gang:5, uniformat:"B2020", keywords:["curtain wall","facade"] },
    // Structural Steel
    { id:"SF-001", desc:"Steel frame erection",                        unit:"tonne", rate_ave:4.0, day_rate:true,  gang:9, uniformat:"B1010", keywords:["steel frame","structural steel","erect"] },
    { id:"SF-002", desc:"Metal decking – large areas",                 unit:"m2",    rate_ave:70.0,day_rate:true,  gang:6, uniformat:"B1010", keywords:["metal deck","decking","hollorib"] },
    // Doors / Carpentry
    { id:"CP-001", desc:"Hanging doors",                               unit:"no", rate_ave:1/0.9, day_rate:false, gang:2, uniformat:"C1020", keywords:["door","hang door"] },
    { id:"CP-002", desc:"Fix aluminium windows 3–7m²",                 unit:"no", rate_ave:1/0.4, day_rate:false, gang:3, uniformat:"B2050", keywords:["window","aluminium","fix window"] },
    // Roofing / Waterproofing
    { id:"WP-005", desc:"Felt roofs – large areas",                    unit:"m2", rate_ave:52.0, day_rate:true,  gang:4, uniformat:"B3010", keywords:["felt roof","roofing","roof cover"] },
    { id:"WP-006", desc:"Tiled roofs – concrete tiles",                unit:"m2", rate_ave:52.0, day_rate:true,  gang:4, uniformat:"B3010", keywords:["tile roof","concrete tile"] },
    // Roads / External
    { id:"RD-001", desc:"Asphalt binder course <5cm",                  unit:"m2", rate_ave:6450, day_rate:true,  gang:10, uniformat:"G2010", keywords:["asphalt","binder","road"] },
    { id:"RD-012", desc:"Concrete slabs – slight falls",                unit:"m2", rate_ave:2.7,  day_rate:false, gang:3,  uniformat:"G2030", keywords:["paving","concrete slab","pav"] },
    { id:"DR-001", desc:"PVC drainage 100–150mm – 5–30m run",          unit:"m",  rate_ave:8.1,  day_rate:false, gang:4,  uniformat:"G3030", keywords:["drain","pvc pipe","drainage"] },
    { id:"DR-007", desc:"Brickwork manhole",                            unit:"m2", rate_ave:0.3,  day_rate:false, gang:3,  uniformat:"G3020", keywords:["manhole","inspection"] },
    // Landscaping
    { id:"LN-001", desc:"Top soil – spread and prepare",               unit:"m2", rate_ave:2.5,  day_rate:false, gang:4, uniformat:"G2080", keywords:["topsoil","landscape","soil"] },
    { id:"LN-002", desc:"Turfing",                                     unit:"m2", rate_ave:16.8, day_rate:false, gang:4, uniformat:"G2080", keywords:["turf","grass","lawn"] },
    // Scaffolding
    { id:"SC-001", desc:"Scaffolding – metal kwikstage",                unit:"m",  rate_ave:11.9, day_rate:false, gang:6, uniformat:"Z1050", keywords:["scaffold"] },
    { id:"SC-002", desc:"Scaffolding – tube & fittings 50–250m³",       unit:"m3", rate_ave:12.5, day_rate:false, gang:6, uniformat:"Z1050", keywords:["scaffold"] },
    // MEP – Plumbing
    { id:"MEP-PL-001", desc:"CPVC pipe 20–25mm HWS/CWS",   unit:"m", rate_ave:36.0, day_rate:true, gang:2, uniformat:"D2010", keywords:["cpvc","pipe","water","cold","hot","plumb"] },
    { id:"MEP-PL-003", desc:"CPVC pipe 63–110mm HWS/CWS",  unit:"m", rate_ave:24.0, day_rate:true, gang:3, uniformat:"D2010", keywords:["cpvc","pipe","100mm","water"] },
    { id:"MEP-SN-001", desc:"UPVC sanitary pipe 40–50mm",   unit:"m", rate_ave:36.0, day_rate:true, gang:2, uniformat:"D2020", keywords:["upvc","sanitary","waste","sewer","drain"] },
    { id:"MEP-SN-003", desc:"UPVC sanitary pipe 110–125mm", unit:"m", rate_ave:24.0, day_rate:true, gang:3, uniformat:"D2020", keywords:["upvc","sanitary","110mm","soil"] },
    { id:"MEP-PE-001", desc:"Water closet installation",    unit:"no",rate_ave:1.0,  day_rate:true, gang:2, uniformat:"D2010", keywords:["wc","toilet","water closet","sanitary ware"] },
    { id:"MEP-PE-002", desc:"Wash basin / sink installation",unit:"no",rate_ave:1.0, day_rate:true, gang:2, uniformat:"D2010", keywords:["basin","sink","wash"] },
    { id:"MEP-PE-003", desc:"Bath tub / shower installation",unit:"no",rate_ave:1.0, day_rate:true, gang:3, uniformat:"D2010", keywords:["bath","shower","tub"] },
    // MEP – Fire Fighting
    { id:"MEP-FF-001", desc:"Fire fighting pipe 25–50mm",   unit:"m", rate_ave:30.0, day_rate:true, gang:2, uniformat:"D4010", keywords:["fire","firefight","ff pipe","sprinkler pipe"] },
    { id:"MEP-FF-003", desc:"Fire fighting pipe 65mm",       unit:"m", rate_ave:20.0, day_rate:true, gang:2, uniformat:"D4010", keywords:["fire","firefight","65mm"] },
    { id:"MEP-FF-007", desc:"Fire sprinkler fixing",         unit:"no",rate_ave:30.0, day_rate:true, gang:2, uniformat:"D4010", keywords:["sprinkler","head"] },
    { id:"MEP-FF-008", desc:"Fire hose cabinet",             unit:"no",rate_ave:1.0,  day_rate:true, gang:4, uniformat:"D4010", keywords:["hose","hose reel","fire cabinet"] },
    // MEP – HVAC
    { id:"MEP-CW-001", desc:"Chilled water pipe 15–50mm",   unit:"m", rate_ave:30.0, day_rate:true, gang:2, uniformat:"D3040", keywords:["chilled","chill","hvac","mech pipe","ahu pipe"] },
    { id:"MEP-CW-002", desc:"Chilled water pipe 65–150mm",  unit:"m", rate_ave:20.0, day_rate:true, gang:2, uniformat:"D3040", keywords:["chilled","chill","65mm","100mm","150mm"] },
    { id:"MEP-IN-001", desc:"Pipe insulation 15–50mm",       unit:"m", rate_ave:50.0, day_rate:true, gang:2, uniformat:"D3040", keywords:["insul","lagging","pipe insul"] },
    { id:"MEP-HV-001", desc:"Fan coil unit (FCU) installation", unit:"no",rate_ave:4.0, day_rate:true, gang:4, uniformat:"D3050", keywords:["fcu","fan coil"] },
    { id:"MEP-HV-002", desc:"AHU installation",                 unit:"no",rate_ave:1.0, day_rate:true, gang:8, uniformat:"D3050", keywords:["ahu","air handling"] },
    { id:"MEP-DT-001", desc:"Duct installation",                unit:"ft2",rate_ave:60.0,day_rate:true, gang:2, uniformat:"D3040", keywords:["duct","ductwork"] },
    // MEP – Electrical
    { id:"MEP-EL-001", desc:"Cable installation – single",    unit:"m", rate_ave:6.2,  day_rate:false, gang:4, uniformat:"D5010", keywords:["cable","conduit","electric","wir"] },
    { id:"MEP-EL-007", desc:"Interior lamp fitting",           unit:"no",rate_ave:8.0,  day_rate:true,  gang:2, uniformat:"D5020", keywords:["light","lamp","fixture","fitting"] },
    { id:"MEP-EL-005", desc:"Exterior pole <5m",               unit:"no",rate_ave:3.0,  day_rate:true,  gang:4, uniformat:"D5020", keywords:["pole","exterior light","street light"] },
    // Lifts
    { id:"LF-001", desc:"Hydraulic lift – 2–3 storeys",        unit:"floor",rate_ave:3.0, day_rate:true, gang:8, uniformat:"D1010", keywords:["lift","elevator","escalator"] },
];

/* ─── 2. UNIFORMAT CONSTRUCTION SEQUENCE ────────────────────────────────────
 * Standard construction logic — defines predecessor UniFormat codes.
 * Used to auto-assign FS dependencies between task groups.
 * ────────────────────────────────────────────────────────────────────────── */
const _SEQUENCE = [
    { code:"A1010", name:"Foundations",      predecessors:[] },
    { code:"A1020", name:"Piling",           predecessors:[] },
    { code:"A2010", name:"Excavation",       predecessors:[] },
    { code:"A4010", name:"Ground Slab",      predecessors:["A1010","A2010"] },
    { code:"B1010", name:"Superstructure",   predecessors:["A4010","A1010"] },
    { code:"B2010", name:"Ext Walls",        predecessors:["B1010"] },
    { code:"B2020", name:"Windows/Glazing",  predecessors:["B2010"] },
    { code:"B2050", name:"Ext Doors",        predecessors:["B2010"] },
    { code:"B2080", name:"Ext Finishes",     predecessors:["B2010"] },
    { code:"B3010", name:"Roofing/WP",       predecessors:["B1010"] },
    { code:"C1010", name:"Int Partitions",   predecessors:["B1010"] },
    { code:"C1020", name:"Int Doors",        predecessors:["C1010"] },
    { code:"C1060", name:"Ceilings",         predecessors:["C1010","D3040","D5010"] },
    { code:"C2010", name:"Wall Finishes",    predecessors:["C1010","D5010"] },
    { code:"C2020", name:"Floor Finishes",   predecessors:["C2010"] },
    { code:"C2030", name:"Ceil Finishes",    predecessors:["C1060"] },
    { code:"D1010", name:"Conveyance",       predecessors:["B1010"] },
    { code:"D2010", name:"Plumbing",         predecessors:["B1010"] },
    { code:"D2020", name:"Sanitary",         predecessors:["D2010"] },
    { code:"D3040", name:"HVAC Pipework",    predecessors:["B1010"] },
    { code:"D3050", name:"HVAC Equip",       predecessors:["D3040"] },
    { code:"D4010", name:"Fire Fighting",    predecessors:["B1010"] },
    { code:"D5010", name:"Electrical",       predecessors:["B1010"] },
    { code:"D5020", name:"Lighting",         predecessors:["D5010","C1060"] },
    { code:"G1070", name:"Drainage/Ext",     predecessors:["A2010"] },
    { code:"G2010", name:"Roads",            predecessors:["G1070"] },
    { code:"G2030", name:"Paving",           predecessors:["G2010"] },
    { code:"G2060", name:"Fencing",          predecessors:[] },
    { code:"G2080", name:"Landscaping",      predecessors:["G2030"] },
    { code:"G3020", name:"Manholes",         predecessors:["G1070"] },
    { code:"G3030", name:"Ext Drainage",     predecessors:["A2010"] },
    { code:"Z1050", name:"Scaffolding",      predecessors:["A4010"] },
];

/* ─── 3. HELPER UTILITIES ───────────────────────────────────────────────── */

/**
 * Get off-days based on calendar mode.
 * 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
 */
function _getOffDays(mode) {
    switch (mode) {
        case '5day-fs': return [5, 6]; // Friday + Saturday
        case '5day-ss': return [0, 6]; // Saturday + Sunday
        case '6day-fri': return [5];   // Friday
        case '6day-sat': return [6];   // Saturday
        case '6day-sun': return [0];   // Sunday
        default: return [5];           // Default 6-day (Fri off)
    }
}

function _addWorkDays(startDate, days, calendarMode = '6day-fri') {
    const offDay = _getOffDays(calendarMode);
    let current = new Date(startDate);
    let added = 0;
    const intDays = Math.ceil(days);
    if (intDays <= 0) return current;
    
    while (added < intDays) {
        current.setDate(current.getDate() + 1);
        if (!offDay.includes(current.getDay())) added++;
    }
    return current;
}

function _formatDate(date) {
    return date instanceof Date
        ? date.toISOString().split('T')[0]
        : String(date).split('T')[0];
}

function _parseDate(str) {
    if (!str) return new Date();
    const d = new Date(str);
    return isNaN(d.getTime()) ? new Date() : d;
}

function _tokenize(str) {
    const stopwords = ['and','for','the','with','to','in','of','on','at','by','an','a','is','are','was','from','were','be','been','being','this','that','these','those','it','its','as','or'];
    return (str || '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2 && !stopwords.includes(w));
} 

/* ─── 4. PRODUCTIVITY LOOKUP ────────────────────────────────────────────── */

/**
 * Get the full productivity rate list.
 * Prefers window.ProductivityDB (from mos_database.js) if available,
 * falls back to built-in _BUILT_IN_RATES.
 */
function _getProductivityDB() {
    if (typeof window !== 'undefined' && window.ProductivityDB) {
        // Adapt the external DB items to our internal schema
        return window.ProductivityDB.items.map(item => ({
            id:       item.id,
            desc:     item.description,
            unit:     item.unit,
            rate_ave: item.eff_rate_ave || item.rate_ave || 0,
            day_rate: !!item.day_rate,
            gang:     item.gang_size || 1,
            uniformat:item.uniformat || '',
            keywords: _tokenize(item.description),
        }));
    }
    return _BUILT_IN_RATES.map(r => ({
        ...r,
        keywords: r.keywords || _tokenize(r.desc),
    }));
}

/**
 * Match a BOQ item description + unit + uniformat to best productivity rate.
 * Returns the best prod item or null.
 */
function _matchRate(boqItem, uniformatCode) {
    const db = _getProductivityDB();
    const descTokens = _tokenize(boqItem.description);
    const unit       = (boqItem.unit || '').toLowerCase().replace(/[^a-z0-9]/g,'');

    let best = null, bestScore = -1;

    db.forEach(prod => {
        let score = 0;

        // Unit match
        const pUnit = (prod.unit || '').toLowerCase().replace(/[^a-z0-9]/g,'');
        if (pUnit && unit && pUnit === unit) score += 10;
        else if (pUnit && unit && (pUnit.startsWith(unit) || unit.startsWith(pUnit))) score += 5;

        // UniFormat match
        const pUni = (prod.uniformat || '').substring(0,5);
        const bUni = (uniformatCode || '').substring(0,5);
        if (pUni && bUni) {
            if (pUni === bUni) score += 8;
            else if (pUni.substring(0,3) === bUni.substring(0,3)) score += 4;
            else if (pUni[0] === bUni[0]) score += 2;
        }

        // Keyword overlap
        const kws = Array.isArray(prod.keywords) ? prod.keywords : _tokenize(prod.desc || '');
        kws.forEach(kw => { if (descTokens.some(t => t.includes(kw) || kw.includes(t))) score += 3; });
        descTokens.forEach(t => { if (kws.some(kw => t.includes(kw) || kw.includes(t))) score += 1; });

        if (score > bestScore && score >= 5) { bestScore = score; best = { ...prod, _score: score }; }
    });

    return best;
}

/* ─── 5. DURATION CALCULATOR ─────────────────────────────────────────────── */

/**
 * Calculate duration in working days for a single activity.
 *
 * @param {number}  qty            Quantity from BOQ
 * @param {string}  unit           Unit of measure
 * @param {object}  prodItem       Productivity rate item
 * @param {object}  opts           { workingHrsPerDay, crewMultiplier, scenario }
 * @returns {{ days, hours, gangSize }}
 */
function _calcDuration(qty, prodItem, opts = {}) {
    const hrsPerDay  = opts.workingHrsPerDay  || 8;
    const crewMult   = opts.crewMultiplier    || 1;

    if (!prodItem || !prodItem.rate_ave || prodItem.rate_ave <= 0) {
        return { days: 1, hours: hrsPerDay, gangSize: 1, warning: 'No valid rate found, defaulted to 1 day' };
    }

    let effectiveRatePerHr;
    if (prodItem.day_rate) {
        effectiveRatePerHr = prodItem.rate_ave / hrsPerDay;
    } else {
        effectiveRatePerHr = prodItem.rate_ave;
    }

    // With crew multiplier, output scales proportionally
    effectiveRatePerHr *= crewMult;

    const totalHours = qty / effectiveRatePerHr;
    const days = Math.max(1, Math.ceil(totalHours / hrsPerDay));

    return {
        days,
        hours:    totalHours,
        gangSize: Math.ceil((prodItem.gang || 1) * crewMult),
    };
}

/* ─── 6. DEPENDENCY LOGIC ────────────────────────────────────────────────── */

/**
 * Auto-assign FS dependencies based on UniFormat sequence.
 * Tasks with a later code that depends on an earlier code get that group's
 * last task as a predecessor.
 *
 * @param {Array}  tasks   Generated tasks with .uniformat set
 * @returns {Array}        Same tasks with .dependencies populated
 */
function _assignDependencies(tasks) {
    // Group tasks by first 5 chars of uniformat code
    const byCode = {};
    tasks.forEach(t => {
        const code = (t.uniformat || '').substring(0, 5);
        if (!byCode[code]) byCode[code] = [];
        byCode[code].push(t);
    });

    tasks.forEach(task => {
        if (task.dependencies && task.dependencies.length > 0) return; // already set

        const code = (task.uniformat || '').substring(0, 5);
        const seq  = _SEQUENCE.find(s => code.startsWith(s.code.substring(0, 5)));
        if (!seq || !seq.predecessors.length) return;

        const predIds = [];
        seq.predecessors.forEach(predCode => {
            // Find all tasks with this UniFormat prefix
            const predGroup = tasks.filter(t => (t.uniformat || '').startsWith(predCode.substring(0, 3)));
            if (predGroup.length) {
                // Use the last task in that group as predecessor
                const lastTask = predGroup[predGroup.length - 1];
                if (lastTask.id !== task.id) predIds.push(lastTask.id);
            }
        });

        task.dependencies = predIds;
    });

    return tasks;
}

/* ─── 7. FORWARD-PASS SCHEDULER ─────────────────────────────────────────── */

/**
 * Perform forward-pass CPM to assign start/end dates to all tasks.
 */
function _schedule(tasks, projectStartDate, calendarMode = '6day') {
    const startDate = _parseDate(projectStartDate);
    const taskMap   = new Map(tasks.map(t => [t.id, t]));
    const scheduled = new Set();
    const queue     = [...tasks];
    let iterations  = 0;
    const maxIter   = tasks.length * 3 + 100;

    while (queue.length > 0 && iterations++ < maxIter) {
        const task = queue.shift();

        const depsOk = !task.dependencies || task.dependencies.length === 0 ||
            task.dependencies.every(depId => scheduled.has(depId));

        if (!depsOk) {
            queue.push(task); // re-queue
            continue;
        }

        let taskStart = new Date(startDate);

        if (task.dependencies && task.dependencies.length > 0) {
            let latestEnd = startDate;
            task.dependencies.forEach(depId => {
                const dep = taskMap.get(depId);
                if (dep && dep._endDate) {
                    const depEnd = _parseDate(dep._endDate);
                    if (depEnd > latestEnd) latestEnd = depEnd;
                }
            });
            // Start the day after predecessor ends
            taskStart = new Date(latestEnd);
            taskStart.setDate(taskStart.getDate() + 1);
            // Skip off-days
            const offDay = _getOffDays(calendarMode);
            while (offDay.includes(taskStart.getDay())) {
                taskStart.setDate(taskStart.getDate() + 1);
            }
        }

        task._startDate = new Date(taskStart);
        task._endDate   = _addWorkDays(taskStart, task.duration - 1, calendarMode);
        task.start      = _formatDate(task._startDate);
        task.end        = _formatDate(task._endDate);

        scheduled.add(task.id);
    }

    // Any remaining unscheduled tasks (circular deps) get project start
    tasks.forEach(t => {
        if (!t.start) {
            t._startDate = new Date(startDate);
            t._endDate   = _addWorkDays(startDate, t.duration - 1, calendarMode);
            t.start      = _formatDate(t._startDate);
            t.end        = _formatDate(t._endDate);
        }
    });

    return tasks;
}

/* ─── 8. CRITICAL PATH ────────────────────────────────────────────────────── */

function _calcCriticalPath(tasks) {
    if (!tasks.length) return tasks;

    const taskMap = new Map(tasks.map(t => [t.id, t]));

    // Backward pass
    const projectEnd = new Date(Math.max(...tasks.map(t => _parseDate(t.end))));

    // Process in reverse topological order
    const reverseTopo = [...tasks].reverse();

    reverseTopo.forEach(task => {
        const successors = tasks.filter(t => (t.dependencies || []).includes(task.id));

        if (successors.length === 0) {
            task._lateEnd   = new Date(projectEnd);
        } else {
            task._lateEnd = new Date(Math.min(...successors.map(s =>
                _parseDate(s._lateStart || s.start).getTime()
            )));
        }

        const endMs   = task._lateEnd.getTime();
        const durMs   = task.duration * 24 * 60 * 60 * 1000;
        task._lateStart = new Date(endMs - durMs);
        task.totalFloat = Math.round((_parseDate(task._lateEnd) - _parseDate(task.end)) / (1000*60*60*24));
        task.isCritical = task.totalFloat <= 0;
    });

    return tasks;
}

/* ─── 9. MAIN PUBLIC API ──────────────────────────────────────────────────── */

export const SchFromBoq = {

    /**
     * Map BOQ items to productivity rates.
     *
     * @param {Array}  boqItems           BOQ items from siteData.boq
     * @param {object} uniformatMappings  { boqItemId: uniformatCode } from siteData.boqUniformatMapping
     * @returns {{ mapped, unmapped }}
     */
    mapBoqToProductivity(boqItems, uniformatMappings = {}) {
        const mapped   = [];
        const unmapped = [];

        boqItems.forEach(item => {
            const uniCode = uniformatMappings[item.id] || '';
            const prod    = _matchRate(item, uniCode);
            if (prod && prod.rate_ave > 0) {
                mapped.push({ boqItem: item, prodItem: prod, prodId: prod.id, uniCode });
            } else {
                unmapped.push(item);
            }
        });

        return { mapped, unmapped };
    },

    /**
     * Calculate duration for a single activity.
     */
    calcDuration(qty, prodId, opts = {}) {
        const db   = _getProductivityDB();
        const prod = db.find(p => p.id === prodId);
        return _calcDuration(qty, prod, opts);
    },

    /**
     * Generate schedule tasks from BOQ items.
     *
     * @param {Array}  boqItems           BOQ items: { id, description, unit, qty, rate }
     * @param {object} uniformatMappings  { boqItemId: uniformatCode }
     * @param {object} options            Generation options
     * @returns {{ tasks, summary, warnings, unmapped }}
     */
    generate(boqItems, uniformatMappings = {}, options = {}) {
        const opts = {
            projectStartDate:  options.projectStartDate  || new Date(),
            workingHrsPerDay:  options.workingHrsPerDay  || 8,
            workingDaysPerWeek:options.workingDaysPerWeek || 6,
            crewMultiplier:    options.crewMultiplier    || 1,
            scenario:          options.scenario          || 'ave',
            defaultFloor:      options.defaultFloor      || '',
            addLogicLinks:     options.addLogicLinks     !== false,
            calendarMode:      options.calendarMode      || '6day-fri',
            idStartAt:         options.idStartAt         || 20000,
        };

        const warnings = [];
        const { mapped, unmapped } = this.mapBoqToProductivity(boqItems, uniformatMappings);

        if (unmapped.length > 0) {
            warnings.push(`⚠ ${unmapped.length} BOQ item(s) could not be matched to productivity rates and were skipped.`);
        }

        let idCounter = opts.idStartAt;
        const tasks = [];

        // Sort mapped items by UniFormat sequence order
        mapped.sort((a, b) => {
            const seqA = _SEQUENCE.findIndex(s => (a.uniCode || '').startsWith(s.code.substring(0,4)));
            const seqB = _SEQUENCE.findIndex(s => (b.uniCode || '').startsWith(s.code.substring(0,4)));
            const iA = seqA === -1 ? 99 : seqA;
            const iB = seqB === -1 ? 99 : seqB;
            return iA - iB;
        });

        mapped.forEach(({ boqItem, prodItem, uniCode }) => {
            const qty = parseFloat(boqItem.qty) || 0;

            if (qty <= 0) {
                warnings.push(`⚠ BOQ item "${boqItem.description}" has qty=${qty} — skipped.`);
                return;
            }

            const durResult = _calcDuration(qty, prodItem, opts);

            if (durResult.warning) {
                warnings.push(`⚠ ${boqItem.description}: ${durResult.warning}`);
            }

            const task = {
                id:           idCounter++,
                name:         boqItem.description || prodItem.desc,
                duration:     durResult.days,
                start:        null,
                end:          null,
                floor:        opts.defaultFloor,
                dependencies: [],
                // metadata
                boqId:        boqItem.id,
                prodId:       prodItem.id,
                uniformat:    uniCode || prodItem.uniformat || '',
                qty:          qty,
                unit:         boqItem.unit || prodItem.unit || '',
                gangSize:     durResult.gangSize,
                source:       'boq-auto',
                isCritical:   false,
                totalFloat:   0,
            };

            tasks.push(task);
        });

        // Auto-assign FS dependencies
        if (opts.addLogicLinks && tasks.length > 1) {
            _assignDependencies(tasks);
        }

        // Forward pass scheduling
        _schedule(tasks, opts.projectStartDate, opts.calendarMode);

        // Critical path
        _calcCriticalPath(tasks);

        // Summary
        const projectEndDate = tasks.length
            ? new Date(Math.max(...tasks.map(t => _parseDate(t.end))))
            : _parseDate(opts.projectStartDate);

        const totalDays = tasks.length
            ? Math.round((_parseDate(projectEndDate) - _parseDate(opts.projectStartDate)) / (1000*60*60*24))
            : 0;

        const summary = {
            totalTasks:     tasks.length,
            unmappedCount:  unmapped.length,
            projectStart:   _formatDate(_parseDate(opts.projectStartDate)),
            projectEnd:     _formatDate(projectEndDate),
            totalCalDays:   totalDays,
            criticalCount:  tasks.filter(t => t.isCritical).length,
            warningCount:   warnings.length,
        };

        return { tasks, summary, warnings, unmapped };
    },

    /**
     * Generate and save tasks to siteData.customTasks via window.DB.
     *
     * @param {string} jobNo    Project job number
     * @param {object} options  Same options as generate()
     * @returns {Promise<{ tasks, summary, warnings, unmapped }>}
     */
    async generateAndSave(jobNo, options = {}) {
        if (!window.DB) throw new Error('window.DB is not available');

        const siteData = await window.DB.getSiteData(jobNo);
        if (!siteData) throw new Error(`No siteData found for job ${jobNo}`);

        const boqItems          = siteData.boq || [];
        const uniformatMappings = siteData.boqUniformatMapping || {};

        const result = this.generate(boqItems, uniformatMappings, options);

        // Merge into siteData.customTasks (replace existing boq-auto tasks)
        if (!siteData.customTasks) siteData.customTasks = [];
        siteData.customTasks = siteData.customTasks.filter(t => t.source !== 'boq-auto');
        siteData.customTasks.push(...result.tasks);

        await window.DB.putSiteData(siteData);

        console.log(`[SchFromBoq] Generated ${result.tasks.length} tasks for job ${jobNo}. Saved to customTasks.`);
        return result;
    },

    /**
     * Show a preview modal to review generated tasks before saving.
     * Requires window.DB, window.AppState, and DOM access.
     *
     * @param {string} jobNo
     */
    async previewModal(jobNo) {
        // Remove existing modal if any
        const existing = document.getElementById('sch-from-boq-modal');
        if (existing) existing.remove();

        const siteData = await window.DB.getSiteData(jobNo);
        const boqItems = siteData?.boq || [];
        const uniformatMappings = siteData?.boqUniformatMapping || {};

        if (!boqItems.length) {
            alert('No BOQ items found. Please add BOQ items first.');
            return;
        }

        // Default options — build modal form
        const modal = document.createElement('div');
        modal.id = 'sch-from-boq-modal';
        modal.style.cssText = `
            position:fixed; inset:0; background:rgba(0,0,0,0.55);
            display:flex; align-items:center; justify-content:center;
            z-index:9999; font-family:system-ui,sans-serif;
        `;
        modal.innerHTML = `
            <div style="background:#fff; border-radius:10px; width:min(700px,95vw);
                        max-height:90vh; display:flex; flex-direction:column;
                        box-shadow:0 20px 60px rgba(0,0,0,0.3); overflow:hidden;">

                <div style="background:linear-gradient(135deg,#1a3a5c,#2d6a9f); color:#fff;
                             padding:18px 24px; display:flex; justify-content:space-between; align-items:center;">
                    <div>
                        <div style="font-size:1.2em;font-weight:700;">⚙ Auto-Schedule from BOQ</div>
                        <div style="font-size:0.82em;opacity:0.85;margin-top:3px;">${boqItems.length} BOQ items detected</div>
                    </div>
                    <button id="sfb-modal-close" style="background:rgba(255,255,255,0.2);border:none;color:#fff;
                            border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:1.2em;">✕</button>
                </div>

                <div style="padding:20px 24px; overflow-y:auto; flex:1;">
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:14px; margin-bottom:18px;">
                        <label style="display:flex;flex-direction:column;gap:4px;font-size:0.88em;font-weight:600;color:#444;">
                            Start Date
                            <input type="date" id="sfb-start-date"
                                   value="${_formatDate(new Date())}"
                                   style="padding:8px;border:1px solid #ccc;border-radius:6px;">
                        </label>
                        <label style="display:flex;flex-direction:column;gap:4px;font-size:0.88em;font-weight:600;color:#444;">
                            Calendar
                            <select id="sfb-calendar" style="padding:8px;border:1px solid #ccc;border-radius:6px;">
                                <option value="6day-fri">6-Day Week (Friday Off)</option>
                                <option value="6day-sat">6-Day Week (Saturday Off)</option>
                                <option value="6day-sun">6-Day Week (Sunday Off)</option>
                                <option value="5day-fs" selected>5-Day Week (Fri-Sat Off)</option>
                                <option value="5day-ss">5-Day Week (Sat-Sun Off)</option>
                            </select>
                        </label>
                        <label style="display:flex;flex-direction:column;gap:4px;font-size:0.88em;font-weight:600;color:#444;">
                            Working Hrs/Day
                            <input type="number" id="sfb-hrs" value="8" min="4" max="12"
                                   style="padding:8px;border:1px solid #ccc;border-radius:6px;">
                        </label>
                        <label style="display:flex;flex-direction:column;gap:4px;font-size:0.88em;font-weight:600;color:#444;">
                            Productivity Scenario
                            <select id="sfb-scenario" style="padding:8px;border:1px solid #ccc;border-radius:6px;">
                                <option value="ave" selected>Average</option>
                                <option value="slow">Conservative (Slow)</option>
                                <option value="fast">Optimistic (Fast)</option>
                            </select>
                        </label>
                        <label style="display:flex;flex-direction:column;gap:4px;font-size:0.88em;font-weight:600;color:#444;">
                            Crew Multiplier
                            <input type="number" id="sfb-crew" value="1" min="0.5" max="5" step="0.5"
                                   style="padding:8px;border:1px solid #ccc;border-radius:6px;">
                            <small style="color:#888;font-weight:400;">1 = standard crew, 2 = double crew</small>
                        </label>
                        <label style="display:flex;flex-direction:column;gap:4px;font-size:0.88em;font-weight:600;color:#444;">
                            Floor / Zone Label
                            <input type="text" id="sfb-floor" placeholder="e.g. GF, F1, all"
                                   style="padding:8px;border:1px solid #ccc;border-radius:6px;">
                        </label>
                    </div>

                    <label style="display:flex;align-items:center;gap:8px;font-size:0.88em;cursor:pointer;margin-bottom:16px;">
                        <input type="checkbox" id="sfb-logic" checked style="width:16px;height:16px;">
                        <span>Auto-assign logic links (FS dependencies by construction sequence)</span>
                    </label>

                    <div id="sfb-preview-area" style="background:#f8f9fa;border-radius:8px;padding:16px;min-height:80px;
                            border:1px solid #e0e0e0;font-size:0.85em;">
                        <em style="color:#888;">Click "Preview" to see generated tasks before saving.</em>
                    </div>
                </div>

                <div style="padding:14px 24px; border-top:1px solid #eee; display:flex; gap:10px; justify-content:flex-end; flex-wrap:wrap;">
                    <button id="sfb-preview-btn" style="padding:9px 20px;border:none;border-radius:6px;
                            background:#2d6a9f;color:#fff;font-weight:600;cursor:pointer;font-size:0.9em;">
                        🔍 Preview
                    </button>
                    <button id="sfb-save-btn" disabled style="padding:9px 20px;border:none;border-radius:6px;
                            background:#27ae60;color:#fff;font-weight:600;cursor:pointer;font-size:0.9em;opacity:0.5;">
                        💾 Save to Schedule
                    </button>
                    <button id="sfb-export-btn" disabled style="padding:9px 20px;border:1px solid #ccc;border-radius:6px;
                            background:#fff;color:#333;font-weight:600;cursor:pointer;font-size:0.9em;opacity:0.5;">
                        📥 Export CSV
                    </button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);

        let _lastResult = null;

        const getOpts = () => ({
            projectStartDate:  document.getElementById('sfb-start-date').value || new Date(),
            workingHrsPerDay:  parseInt(document.getElementById('sfb-hrs').value) || 8,
            calendarMode:      document.getElementById('sfb-calendar').value || '6day-fri',
            crewMultiplier:    parseFloat(document.getElementById('sfb-crew').value) || 1,
            scenario:          document.getElementById('sfb-scenario').value || 'ave',
            defaultFloor:      document.getElementById('sfb-floor').value || '',
            addLogicLinks:     document.getElementById('sfb-logic').checked,
        });

        // Preview button
        document.getElementById('sfb-preview-btn').onclick = () => {
            const opts   = getOpts();
            const result = this.generate(boqItems, uniformatMappings, opts);
            _lastResult  = result;

            const area = document.getElementById('sfb-preview-area');
            area.innerHTML = _buildPreviewHTML(result);

            document.getElementById('sfb-save-btn').disabled = false;
            document.getElementById('sfb-save-btn').style.opacity = '1';
            document.getElementById('sfb-export-btn').disabled = false;
            document.getElementById('sfb-export-btn').style.opacity = '1';
        };

        // Save button
        document.getElementById('sfb-save-btn').onclick = async () => {
            if (!_lastResult) return;
            const btn = document.getElementById('sfb-save-btn');
            btn.textContent = '⏳ Saving...';
            btn.disabled = true;
            try {
                const opts = getOpts();
                await this.generateAndSave(jobNo, opts);
                btn.textContent = '✅ Saved!';
                setTimeout(() => {
                    modal.remove();
                    // Refresh schedule module if available
                    if (window.ScheduleModule) window.ScheduleModule.render(jobNo);
                    else location.reload();
                }, 1200);
            } catch (err) {
                btn.textContent = '❌ Error';
                btn.disabled = false;
                console.error('[SchFromBoq] Save error:', err);
                alert('Error saving tasks: ' + err.message);
            }
        };

        // Export CSV
        document.getElementById('sfb-export-btn').onclick = () => {
            if (!_lastResult) return;
            _exportCSV(_lastResult.tasks);
        };

        // Close
        document.getElementById('sfb-modal-close').onclick = () => modal.remove();
        modal.addEventListener('click', e => { if (e.target === modal) modal.remove(); });
    },
};

/* ─── 10. PREVIEW HTML BUILDER ───────────────────────────────────────────── */

function _buildPreviewHTML(result) {
    const { tasks, summary, warnings, unmapped } = result;

    let html = `
        <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:14px;">
            ${_stat('Tasks', summary.totalTasks, '#2d6a9f')}
            ${_stat('Cal Duration', summary.totalCalDays + ' days', '#27ae60')}
            ${_stat('End Date', summary.projectEnd, '#e67e22')}
            ${_stat('Critical', summary.criticalCount, '#e74c3c')}
        </div>
    `;

    if (warnings.length) {
        html += `<div style="background:#fff8e1;border:1px solid #ffe082;border-radius:6px;padding:10px;margin-bottom:12px;font-size:0.82em;">
            ${warnings.map(w => `<div>${w}</div>`).join('')}
        </div>`;
    }

    if (unmapped.length) {
        html += `<div style="background:#ffeaea;border:1px solid #ffcdd2;border-radius:6px;padding:10px;margin-bottom:12px;font-size:0.82em;">
            <strong>⚠ ${unmapped.length} unmapped item(s):</strong>
            ${unmapped.map(u => `<div style="color:#c0392b;">• ${u.description} (${u.unit})</div>`).join('')}
        </div>`;
    }

    if (tasks.length === 0) return html + '<em style="color:#999">No tasks generated.</em>';

    html += `<div style="overflow-x:auto;">
        <table style="width:100%;border-collapse:collapse;font-size:0.82em;">
            <thead>
                <tr style="background:#1a3a5c;color:#fff;">
                    <th style="padding:7px 10px;text-align:left;border-radius:4px 0 0 4px">ID</th>
                    <th style="padding:7px 10px;text-align:left">Activity</th>
                    <th style="padding:7px 10px;text-align:center">Qty</th>
                    <th style="padding:7px 10px;text-align:center">Dur (d)</th>
                    <th style="padding:7px 10px;text-align:left">Start</th>
                    <th style="padding:7px 10px;text-align:left">End</th>
                    <th style="padding:7px 10px;text-align:center;border-radius:0 4px 4px 0">CP</th>
                </tr>
            </thead>
            <tbody>
                ${tasks.map((t, i) => `
                    <tr style="background:${i%2===0?'#fff':'#f5f8ff'};${t.isCritical?'border-left:3px solid #e74c3c;':''}" >
                        <td style="padding:6px 10px;color:#888;">${t.id}</td>
                        <td style="padding:6px 10px;font-weight:500;">${t.name}</td>
                        <td style="padding:6px 10px;text-align:center;color:#555;">${t.qty} ${t.unit}</td>
                        <td style="padding:6px 10px;text-align:center;font-weight:600;color:#2d6a9f;">${t.duration}</td>
                        <td style="padding:6px 10px;color:#555;">${t.start}</td>
                        <td style="padding:6px 10px;color:#555;">${t.end}</td>
                        <td style="padding:6px 10px;text-align:center;">${t.isCritical?'<span style="color:#e74c3c;font-weight:700;">✕</span>':''}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    </div>`;

    return html;
}

function _stat(label, value, color) {
    return `<div style="background:${color}15;border:1px solid ${color}30;border-radius:6px;padding:10px;text-align:center;">
        <div style="font-size:1.3em;font-weight:700;color:${color};">${value}</div>
        <div style="font-size:0.78em;color:#666;margin-top:2px;">${label}</div>
    </div>`;
}

/* ─── 11. CSV EXPORT ────────────────────────────────────────────────────── */

function _exportCSV(tasks) {
    const headers = ['ID','Name','BOQ ID','Qty','Unit','Duration (days)','Start','End','Dependencies','UniFormat','Gang Size','Critical','Float (days)'];
    const rows = tasks.map(t => [
        t.id,
        `"${(t.name || '').replace(/"/g, '""')}"`,
        t.boqId || '',
        t.qty || '',
        t.unit || '',
        t.duration,
        t.start,
        t.end,
        (t.dependencies || []).join(';'),
        t.uniformat || '',
        t.gangSize || '',
        t.isCritical ? 'Yes' : 'No',
        t.totalFloat ?? '',
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csv], { type:'text/csv' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = `schedule_from_boq_${_formatDate(new Date())}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

/* ─── 12. GLOBAL REGISTRATION ───────────────────────────────────────────── */

if (typeof window !== 'undefined') {
    window.SchFromBoq = SchFromBoq;
}
