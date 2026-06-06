/**
 * Int_productivity.js  —  International Productivity Database  v1.0
 * ═══════════════════════════════════════════════════════════════════════════
 * Source data:
 *   • International Productivity List (Eng. Ahmed Said Refaei, 35pp)
 *   • MEP Activity Production Rate (Al Habtoor Engineering, Feb 2007)
 *
 * Compatible with:
 *   • cbs_wbs_integration.js   (uniformatData, UniFormat codes)
 *   • boq_module.js            (boq items: id, description, unit, qty, rate)
 *   • schedule_module.js       (tasks: id, name, duration, start, end, floor)
 *   • uniformat_database.js    (UniFormatDB — if available)
 *
 * ── PUBLIC API ──────────────────────────────────────────────────────────────
 *   ProductivityDB.items                   → full flat array
 *   ProductivityDB.find(query, opts)       → ranked search
 *   ProductivityDB.get(id)                 → single item by ID
 *   ProductivityDB.byUniformat(code)       → items for a UniFormat code
 *   ProductivityDB.byTrade(trade)          → items for a trade
 *
 *   LabourAnalyser.fromBoq(boqItems, mappings, workingHrsPerDay)
 *       → { items[], totals{}, tradeBreakdown{} }
 *
 *   LabourAnalyser.fromSchedule(tasks, boqItems, mappings, workingHrsPerDay)
 *       → histogram[]  (daily/weekly labour demand per trade)
 *
 *   ScheduleVerifier.verify(tasks, boqItems, mappings, workingHrsPerDay)
 *       → { ok[], warnings[], errors[] }
 *
 *   HistogramBuilder.daily(tasks, boqItems, mappings, workingHrsPerDay)
 *       → { labels[], datasets[], peakDate, peakTotal }
 *
 *   HistogramBuilder.weekly(...)  → same structure, grouped by ISO week
 *   HistogramBuilder.monthly(...) → same structure, grouped by month
 * ═══════════════════════════════════════════════════════════════════════════
 */

/* ─── LABOUR TRADE CODES ────────────────────────────────────────────────── */
export const TRADES = {
    // Civil / Structural
    LS:   { code:"LS",   name:"Labourer (Site)",         color:"#78909c", category:"Civil" },
    EW:   { code:"EW",   name:"Excavation / Earthwork",  color:"#8d6e63", category:"Civil" },
    SP:   { code:"SP",   name:"Sheet Piler",              color:"#607d8b", category:"Civil" },
    ST:   { code:"ST",   name:"Steel Fixer",              color:"#546e7a", category:"Civil" },
    CF:   { code:"CF",   name:"Carpenter / Formworker",   color:"#795548", category:"Civil" },
    CO:   { code:"CO",   name:"Concretor",                color:"#6d4c41", category:"Civil" },
    BL:   { code:"BL",   name:"Bricklayer / Block Layer", color:"#bf360c", category:"Civil" },
    PL:   { code:"PL",   name:"Plasterer",                color:"#e64a19", category:"Civil" },
    PT:   { code:"PT",   name:"Painter",                  color:"#ff7043", category:"Finishes" },
    TL:   { code:"TL",   name:"Tiler",                    color:"#ff8a65", category:"Finishes" },
    FL:   { code:"FL",   name:"Floor Layer",              color:"#ffab91", category:"Finishes" },
    GL:   { code:"GL",   name:"Glazier",                  color:"#26c6da", category:"Finishes" },
    CW:   { code:"CW",   name:"Curtain Wall Installer",   color:"#00bcd4", category:"Finishes" },
    CP:   { code:"CP",   name:"Carpenter (Joinery)",      color:"#a1887f", category:"Finishes" },
    RF:   { code:"RF",   name:"Roofer",                   color:"#9c27b0", category:"Finishes" },
    PI:   { code:"PI",   name:"Piling Operative",         color:"#673ab7", category:"Civil" },
    // MEP
    PLM:  { code:"PLM",  name:"Plumber",                  color:"#1565c0", category:"MEP-M" },
    PFT:  { code:"PFT",  name:"Pipe Fitter",              color:"#1976d2", category:"MEP-M" },
    PWD:  { code:"PWD",  name:"Pipe Welder",              color:"#1e88e5", category:"MEP-M" },
    DM:   { code:"DM",   name:"Duct Maker / Sheet Metal", color:"#42a5f5", category:"MEP-M" },
    IN:   { code:"IN",   name:"Insulator",                color:"#64b5f6", category:"MEP-M" },
    EL:   { code:"EL",   name:"Electrician",              color:"#ffc107", category:"MEP-E" },
    HL:   { code:"HL",   name:"Helper / MEP Labourer",    color:"#ffd54f", category:"MEP-E" },
    EM:   { code:"EM",   name:"Mechanical Engineer",      color:"#90caf9", category:"MEP-M" },
    // Site / Civils
    RD:   { code:"RD",   name:"Road / Paving",            color:"#66bb6a", category:"External" },
    LN:   { code:"LN",   name:"Landscape / Irrigation",   color:"#43a047", category:"External" },
    DR:   { code:"DR",   name:"Drainage / Utilities",     color:"#2e7d32", category:"External" },
    // Specialist
    SV:   { code:"SV",   name:"Surveyor",                 color:"#ec407a", category:"Specialist" },
    SF:   { code:"SF",   name:"Steel Frame Erector",      color:"#ab47bc", category:"Structural" },
    WD:   { code:"WD",   name:"Welder",                   color:"#7e57c2", category:"Structural" },
    SC:   { code:"SC",   name:"Scaffolder",               color:"#26a69a", category:"Temp Works" },
    LF:   { code:"LF",   name:"Lift / Crane Operative",   color:"#ef5350", category:"Plant" },
};

/* ─── PRODUCTIVITY ITEM SCHEMA ──────────────────────────────────────────────
 * id          {string}  unique key  e.g. "EW-001"
 * description {string}  task description
 * unit        {string}  m, m2, m3, no, tonne, hr, day, wk
 * rate_slow   {number}  slow productivity in unit/hr (or unit/day when day_rate:true)
 * rate_ave    {number}  average productivity
 * rate_fast   {number}  fast productivity
 * day_rate    {boolean} true = values are unit/day not unit/hr
 * uniformat   {string}  UniFormat code
 * trades      {Array}   [{code, count}]  labour crew composition per gang
 * gang_size   {number}  total persons in the crew
 * source      {string}  "IP" = Int. Productivity List | "MEP" = Al Habtoor MEP
 * category    {string}  grouping label
 * ref         {string}  reference number from source document
 * notes       {string}
 * ─────────────────────────────────────────────────────────────────────────*/

const _RAW_ITEMS = [

    /* ══════════════════════════════════════════════════════════════════════
       A  –  SUBSTRUCTURE
    ══════════════════════════════════════════════════════════════════════ */

    // ── Excavation ──────────────────────────────────────────────────────
    { id:"EW-001", description:"Bulk excavation – hydraulic excavator 0.3m³ bucket – sand/soil", unit:"m3", rate_slow:6.9,  rate_ave:8.7,  rate_fast:10.2, uniformat:"A2010", trades:[{code:"EW",count:1},{code:"LS",count:1}], gang_size:2, source:"IP", category:"Excavation", ref:"282" },
    { id:"EW-002", description:"Bulk excavation – hydraulic excavator 0.5m³ bucket – sand/soil", unit:"m3", rate_slow:45.5, rate_ave:50.0, rate_fast:58.0, uniformat:"A2010", trades:[{code:"EW",count:1},{code:"LS",count:1}], gang_size:2, source:"IP", category:"Excavation", ref:"284" },
    { id:"EW-003", description:"Bulk excavation – hydraulic excavator 0.3m³ bucket – clay/chalk", unit:"m3", rate_slow:5.6,  rate_ave:7.1,  rate_fast:8.3,  uniformat:"A2010", trades:[{code:"EW",count:1},{code:"LS",count:1}], gang_size:2, source:"IP", category:"Excavation", ref:"288" },
    { id:"EW-004", description:"Bulk excavation – hydraulic excavator 0.5m³ bucket – clay/chalk", unit:"m3", rate_slow:37.0, rate_ave:40.0, rate_fast:46.0, uniformat:"A2010", trades:[{code:"EW",count:1},{code:"LS",count:1}], gang_size:2, source:"IP", category:"Excavation", ref:"290" },
    { id:"EW-005", description:"Basement excavation – hydraulic excavator 0.3m³ – sand/soil",    unit:"m3", rate_slow:6.4,  rate_ave:8.0,  rate_fast:9.4,  uniformat:"A2010", trades:[{code:"EW",count:1},{code:"LS",count:1}], gang_size:2, source:"IP", category:"Excavation" },
    { id:"EW-006", description:"Basement excavation – hydraulic excavator 0.4m³ – sand/soil",    unit:"m3", rate_slow:12.6, rate_ave:15.4, rate_fast:18.9, uniformat:"A2010", trades:[{code:"EW",count:1},{code:"LS",count:1}], gang_size:2, source:"IP", category:"Excavation" },
    { id:"EW-007", description:"Trench excavation – hydraulic excavator 0.3m³ – sand/soil",      unit:"m3", rate_slow:5.6,  rate_ave:7.1,  rate_fast:8.2,  uniformat:"G1070", trades:[{code:"EW",count:1},{code:"LS",count:1}], gang_size:2, source:"IP", category:"Excavation" },
    { id:"EW-008", description:"Hauling – 12m³ dump truck – 2km round trip",                      unit:"m3", rate_slow:32.0, rate_ave:32.0, rate_fast:32.0, uniformat:"A2010", trades:[{code:"LF",count:1}],                   gang_size:1, source:"IP", category:"Hauling",    ref:"260" },
    { id:"EW-009", description:"Hauling – 12m³ dump truck – 8km round trip",                      unit:"m3", rate_slow:13.0, rate_ave:13.0, rate_fast:13.0, uniformat:"A2010", trades:[{code:"LF",count:1}],                   gang_size:1, source:"IP", category:"Hauling",    ref:"262" },
    { id:"EW-010", description:"Ground compaction – walk-behind vibrating plate 45cm – 2 passes 15cm lift", unit:"m3", rate_slow:26.0, rate_ave:26.0, rate_fast:26.0, uniformat:"A4010", trades:[{code:"EW",count:1},{code:"LS",count:1}], gang_size:2, source:"IP", category:"Compaction" },
    { id:"EW-011", description:"Ground compaction – riding vibrating roller – 2 passes 15cm lift",           unit:"m3", rate_slow:250.0, rate_ave:250.0, rate_fast:250.0, uniformat:"A4010", trades:[{code:"EW",count:1},{code:"LS",count:1}], gang_size:2, source:"IP", category:"Compaction" },
    { id:"EW-012", description:"Manual backfill no compaction – light soil",                       unit:"m3", rate_slow:1.3,  rate_ave:1.3,  rate_fast:1.3,  uniformat:"G1070", trades:[{code:"LS",count:2}], gang_size:2, source:"IP", category:"Backfill" },

    // ── Bored Piling ────────────────────────────────────────────────────
    { id:"PI-001", description:"Bored piling cycle time – 5–20m deep",  unit:"no", rate_slow:0.125, rate_ave:0.25,  rate_fast:0.25,  uniformat:"A1020", day_rate:true, trades:[{code:"PI",count:4},{code:"LS",count:2}],            gang_size:6,  source:"IP", category:"Piling", notes:"days/no converted: 1/rate_ave day" },
    { id:"PI-002", description:"Bored piling cycle time – 20–40m deep", unit:"no", rate_slow:0.1,   rate_ave:0.125, rate_fast:null,  uniformat:"A1020", day_rate:true, trades:[{code:"PI",count:4},{code:"LS",count:2}],            gang_size:6,  source:"IP", category:"Piling" },
    { id:"PI-003", description:"Fabricate reinforcement cages",          unit:"no", rate_slow:null,  rate_ave:2.5,   rate_fast:null,  uniformat:"A1020", day_rate:false, trades:[{code:"ST",count:3},{code:"LS",count:1}],            gang_size:4,  source:"IP", category:"Piling", notes:"hrs/cage" },
    { id:"PI-004", description:"Shaft concreting / extract casing 5–70m deep", unit:"no", rate_slow:null, rate_ave:12.0, rate_fast:null, uniformat:"A1020", day_rate:false, trades:[{code:"CO",count:3},{code:"LS",count:2},{code:"LF",count:1}], gang_size:6, source:"IP", category:"Piling", notes:"hrs/shaft" },

    // ── Formwork ────────────────────────────────────────────────────────
    { id:"FW-001", description:"Formwork – pile caps < 0.7m²",                   unit:"m2", rate_slow:0.9,  rate_ave:1.6,  rate_fast:2.0,  uniformat:"A1010", trades:[{code:"CF",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Formwork", ref:"350" },
    { id:"FW-002", description:"Formwork – ground beams",                          unit:"m2", rate_slow:1.1,  rate_ave:1.7,  rate_fast:1.8,  uniformat:"A1010", trades:[{code:"CF",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Formwork", ref:"354" },
    { id:"FW-003", description:"Formwork – elevated plain slab soffit",            unit:"m2", rate_slow:0.6,  rate_ave:0.8,  rate_fast:1.2,  uniformat:"B1010", trades:[{code:"CF",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Formwork", ref:"358" },
    { id:"FW-004", description:"Formwork – walls fully framed 2–5m²",             unit:"m2", rate_slow:1.0,  rate_ave:2.2,  rate_fast:2.5,  uniformat:"B1010", trades:[{code:"CF",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Formwork", ref:"366" },
    { id:"FW-005", description:"Formwork – walls stori-form shutters 5–10m²",     unit:"m2", rate_slow:2.3,  rate_ave:2.8,  rate_fast:3.5,  uniformat:"B1010", trades:[{code:"CF",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Formwork", ref:"370" },
    { id:"FW-006", description:"Formwork – columns square sides timber clamp <0.1m²", unit:"m2", rate_slow:1.3, rate_ave:1.6, rate_fast:1.8, uniformat:"B1010", trades:[{code:"CF",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Formwork", ref:"376" },
    { id:"FW-007", description:"Formwork – staircase stair soffit sloping",        unit:"m2", rate_slow:0.7,  rate_ave:0.8,  rate_fast:1.0,  uniformat:"B1080", trades:[{code:"CF",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Formwork", ref:"385" },
    { id:"FW-008", description:"Formwork – table form aluminium system 400m² bays",unit:"m2", rate_slow:2.1,  rate_ave:3.2,  rate_fast:3.8,  uniformat:"B1010", trades:[{code:"CF",count:3},{code:"LS",count:2}], gang_size:5, source:"IP", category:"Formwork", ref:"393" },
    { id:"FW-009", description:"Formwork – tunnel forms wall and slab poured as one",unit:"m2", rate_slow:null, rate_ave:15.6, rate_fast:17.5, uniformat:"B1010", trades:[{code:"CF",count:4},{code:"LS",count:2}], gang_size:6, source:"IP", category:"Formwork", ref:"395" },

    // ── Reinforcement ────────────────────────────────────────────────────
    { id:"ST-001", description:"Reinforcement – slabs/foundations 10mm",  unit:"tonne", rate_slow:22.5, rate_ave:20.6, rate_fast:20.1, uniformat:"A1010", trades:[{code:"ST",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Reinforcement", ref:"407", notes:"hrs/tonne – invert for rate" },
    { id:"ST-002", description:"Reinforcement – slabs/foundations 12mm",  unit:"tonne", rate_slow:16.9, rate_ave:16.3, rate_fast:15.4, uniformat:"A1010", trades:[{code:"ST",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Reinforcement", ref:"408" },
    { id:"ST-003", description:"Reinforcement – slabs/foundations 16mm",  unit:"tonne", rate_slow:12.0, rate_ave:11.5, rate_fast:10.9, uniformat:"A1010", trades:[{code:"ST",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Reinforcement", ref:"409" },
    { id:"ST-004", description:"Reinforcement – slabs/foundations 20mm",  unit:"tonne", rate_slow:9.2,  rate_ave:8.6,  rate_fast:8.2,  uniformat:"A1010", trades:[{code:"ST",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Reinforcement", ref:"410" },
    { id:"ST-005", description:"Reinforcement – slabs/foundations 25mm",  unit:"tonne", rate_slow:6.9,  rate_ave:6.7,  rate_fast:6.5,  uniformat:"A1010", trades:[{code:"ST",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Reinforcement", ref:"411" },
    { id:"ST-006", description:"Reinforcement – beams/columns 12mm",      unit:"tonne", rate_slow:23.4, rate_ave:22.4, rate_fast:21.9, uniformat:"B1010", trades:[{code:"ST",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Reinforcement", ref:"418" },
    { id:"ST-007", description:"Reinforcement – beams/columns 16mm",      unit:"tonne", rate_slow:16.6, rate_ave:15.8, rate_fast:15.1, uniformat:"B1010", trades:[{code:"ST",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Reinforcement", ref:"419" },
    { id:"ST-008", description:"Reinforcement – beams/columns 20mm",      unit:"tonne", rate_slow:12.4, rate_ave:11.9, rate_fast:11.3, uniformat:"B1010", trades:[{code:"ST",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Reinforcement", ref:"420" },
    { id:"ST-009", description:"Reinforcement – beams/columns 25mm",      unit:"tonne", rate_slow:9.9,  rate_ave:9.2,  rate_fast:8.7,  uniformat:"B1010", trades:[{code:"ST",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Reinforcement", ref:"421" },
    { id:"ST-010", description:"Reinforcement – walls 10mm",              unit:"tonne", rate_slow:22.7, rate_ave:22.0, rate_fast:21.2, uniformat:"B1010", trades:[{code:"ST",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Reinforcement", ref:"427" },
    { id:"ST-011", description:"Reinforcement – walls 16mm",              unit:"tonne", rate_slow:12.4, rate_ave:12.2, rate_fast:11.8, uniformat:"B1010", trades:[{code:"ST",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Reinforcement", ref:"429" },
    { id:"ST-012", description:"Reinforcement – walls 20mm",              unit:"tonne", rate_slow:9.4,  rate_ave:9.2,  rate_fast:8.7,  uniformat:"B1010", trades:[{code:"ST",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Reinforcement", ref:"430" },

    // ── Concrete Placement ───────────────────────────────────────────────
    { id:"CO-001", description:"Concrete placing – pump (lorry based)",                unit:"m3", rate_slow:30.0, rate_ave:40.0, rate_fast:50.0, uniformat:"A1010", trades:[{code:"CO",count:3},{code:"LS",count:3}], gang_size:6, source:"IP", category:"Concrete Placement", ref:"460" },
    { id:"CO-002", description:"Concrete placing – wheelbarrow 1–10m",                 unit:"m3", rate_slow:2.1,  rate_ave:2.3,  rate_fast:2.5,  uniformat:"A1010", trades:[{code:"CO",count:2},{code:"LS",count:4}], gang_size:6, source:"IP", category:"Concrete Placement", ref:"463" },
    { id:"CO-003", description:"Concrete placing – direct from readymix lorry ground slab", unit:"m3", rate_slow:2.1, rate_ave:2.3, rate_fast:2.6, uniformat:"A4010", trades:[{code:"CO",count:3},{code:"LS",count:3}], gang_size:6, source:"IP", category:"Concrete Placement", ref:"472" },
    { id:"CO-004", description:"Concrete placing – tower crane slabs <150mm",          unit:"m3", rate_slow:0.9,  rate_ave:1.3,  rate_fast:1.7,  uniformat:"B1010", trades:[{code:"CO",count:4},{code:"LS",count:4},{code:"LF",count:1}], gang_size:9, source:"IP", category:"Concrete Placement", ref:"476" },
    { id:"CO-005", description:"Concrete placing – tower crane slabs >150mm",          unit:"m3", rate_slow:1.2,  rate_ave:1.5,  rate_fast:1.8,  uniformat:"B1010", trades:[{code:"CO",count:4},{code:"LS",count:4},{code:"LF",count:1}], gang_size:9, source:"IP", category:"Concrete Placement", ref:"477" },
    { id:"CO-006", description:"Concrete placing – tower crane walls",                  unit:"m3", rate_slow:0.6,  rate_ave:1.1,  rate_fast:1.5,  uniformat:"B1010", trades:[{code:"CO",count:4},{code:"LS",count:4},{code:"LF",count:1}], gang_size:9, source:"IP", category:"Concrete Placement", ref:"483" },
    { id:"CO-007", description:"Concrete placing – tower crane columns",                unit:"m3", rate_slow:0.4,  rate_ave:0.5,  rate_fast:0.6,  uniformat:"B1010", trades:[{code:"CO",count:4},{code:"LS",count:4},{code:"LF",count:1}], gang_size:9, source:"IP", category:"Concrete Placement", ref:"484" },

    // ── Concrete Finishing & Screeding ───────────────────────────────────
    { id:"CO-010", description:"Surface finishing – power float",                      unit:"m2", rate_slow:13.9, rate_ave:20.8, rate_fast:37.0, uniformat:"B1010", trades:[{code:"CO",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Concrete Finishing", ref:"487" },
    { id:"CO-011", description:"Sand/cement floor screed 30–40mm thick",               unit:"m2", rate_slow:3.2,  rate_ave:4.2,  rate_fast:5.3,  uniformat:"C2020", trades:[{code:"PL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Screeding",          ref:"644" },
    { id:"CO-012", description:"Sand/cement floor screed 50–65mm thick",               unit:"m2", rate_slow:null, rate_ave:3.3,  rate_fast:3.9,  uniformat:"C2020", trades:[{code:"PL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Screeding",          ref:"646" },

    /* ══════════════════════════════════════════════════════════════════════
       B  –  SHELL / SUPERSTRUCTURE
    ══════════════════════════════════════════════════════════════════════ */

    // ── Structural Steelwork ─────────────────────────────────────────────
    { id:"SF-001", description:"Steel frame and roof members erection",            unit:"tonne", rate_slow:3.4,  rate_ave:null, rate_fast:4.6,  day_rate:true, uniformat:"B1010", trades:[{code:"SF",count:4},{code:"WD",count:2},{code:"LF",count:1},{code:"LS",count:2}], gang_size:9, source:"IP", category:"Structural Steel" },
    { id:"SF-002", description:"Metal decking – large areas",                      unit:"m2",    rate_slow:null, rate_ave:70.0, rate_fast:null,  day_rate:true, uniformat:"B1010", trades:[{code:"SF",count:4},{code:"LS",count:2}], gang_size:6, source:"IP", category:"Structural Steel" },
    { id:"SF-003", description:"Hollorib decking – lay deck",                      unit:"m2",    rate_slow:null, rate_ave:43.5, rate_fast:47.5, uniformat:"B1010", trades:[{code:"SF",count:3},{code:"LS",count:2}], gang_size:5, source:"IP", category:"Structural Steel", ref:"396" },
    { id:"SF-004", description:"Grit blasting structural steel SA2.5",             unit:"m2",    rate_slow:60.0, rate_ave:80.0, rate_fast:100.0, day_rate:true, uniformat:"B1010", trades:[{code:"SF",count:2},{code:"LS",count:2}], gang_size:4, source:"IP", category:"Structural Steel", ref:"1236", notes:"m2 per 12 hours" },

    // ── Masonry / Brickwork ───────────────────────────────────────────────
    { id:"BL-001", description:"Brickwork – English bond 0.5 brick thick",          unit:"m2", rate_slow:0.7,  rate_ave:0.8,  rate_fast:1.1,  uniformat:"B2010", trades:[{code:"BL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Masonry", ref:"593" },
    { id:"BL-002", description:"Brickwork – English bond 1.0 brick thick",          unit:"m2", rate_slow:0.6,  rate_ave:0.8,  rate_fast:0.9,  uniformat:"B2010", trades:[{code:"BL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Masonry", ref:"594" },
    { id:"BL-003", description:"Brickwork – stretcher bond 0.5 brick",              unit:"m2", rate_slow:1.0,  rate_ave:1.3,  rate_fast:1.6,  uniformat:"B2010", trades:[{code:"BL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Masonry", ref:"603" },
    { id:"BL-004", description:"Blockwork – lightweight concrete <100mm thick",      unit:"m2", rate_slow:1.5,  rate_ave:2.2,  rate_fast:2.9,  uniformat:"C1010", trades:[{code:"BL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Masonry" },
    { id:"BL-005", description:"Blockwork – lightweight concrete 100–150mm thick",   unit:"m2", rate_slow:1.4,  rate_ave:1.9,  rate_fast:2.1,  uniformat:"C1010", trades:[{code:"BL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Masonry" },
    { id:"BL-006", description:"Blockwork – heavyweight concrete <100mm thick",      unit:"m2", rate_slow:1.4,  rate_ave:2.1,  rate_fast:2.9,  uniformat:"C1010", trades:[{code:"BL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Masonry" },
    { id:"BL-007", description:"Common brick 10x6x20 – 10cm thick",                 unit:"m2", rate_slow:null, rate_ave:2.5,  rate_fast:null, uniformat:"C1010", trades:[{code:"BL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Masonry" },
    { id:"BL-008", description:"Common brick 10x6x20 – 20cm thick",                 unit:"m2", rate_slow:null, rate_ave:1.6,  rate_fast:null, uniformat:"C1010", trades:[{code:"BL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Masonry" },
    { id:"BL-009", description:"Concrete block 20x40 10/15cm – no scaffold",        unit:"m2", rate_slow:null, rate_ave:5.0,  rate_fast:null, uniformat:"C1010", trades:[{code:"BL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Masonry" },

    // ── Waterproofing & Roofing ───────────────────────────────────────────
    { id:"WP-001", description:"Asphalt coatings – horizontal surfaces",             unit:"m2", rate_slow:3.5,  rate_ave:4.2,  rate_fast:5.8,  uniformat:"B3010", trades:[{code:"RF",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Waterproofing", ref:"1181" },
    { id:"WP-002", description:"Bituminous sheets – horizontal surfaces",            unit:"m2", rate_slow:3.8,  rate_ave:4.0,  rate_fast:4.8,  uniformat:"B3010", trades:[{code:"RF",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Waterproofing", ref:"1185" },
    { id:"WP-003", description:"Bentonite sheets – horizontal surfaces",             unit:"m2", rate_slow:18.7, rate_ave:25.0, rate_fast:31.3, uniformat:"A2020", trades:[{code:"RF",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Waterproofing", ref:"1188" },
    { id:"WP-004", description:"Bituminous brushed application – 2 coats",           unit:"m2", rate_slow:4.8,  rate_ave:5.0,  rate_fast:6.3,  uniformat:"B3010", trades:[{code:"RF",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Waterproofing", ref:"1183" },
    { id:"WP-005", description:"Felt roofs – large areas",                            unit:"m2", rate_slow:null, rate_ave:52.0, rate_fast:null,  day_rate:true, uniformat:"B3010", trades:[{code:"RF",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Roofing" },
    { id:"WP-006", description:"Tiled roofs – concrete tiles",                        unit:"m2", rate_slow:null, rate_ave:52.0, rate_fast:null,  day_rate:true, uniformat:"B3010", trades:[{code:"RF",count:3},{code:"LS",count:1}], gang_size:4, source:"IP", category:"Roofing" },

    // ── Exterior Finishes ─────────────────────────────────────────────────
    { id:"GL-001", description:"Window glazing – single glazed units",               unit:"m2", rate_slow:null, rate_ave:2.0,  rate_fast:null, uniformat:"B2020", trades:[{code:"GL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Glazing" },
    { id:"GL-002", description:"Window glazing – double glazed units",               unit:"m2", rate_slow:null, rate_ave:1.3,  rate_fast:null, uniformat:"B2020", trades:[{code:"GL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Glazing" },
    { id:"CW-001", description:"Glazed curtain wall first fix",                      unit:"m2", rate_slow:null, rate_ave:1.2,  rate_fast:null, uniformat:"B2020", trades:[{code:"CW",count:3},{code:"LS",count:2}], gang_size:5, source:"IP", category:"Curtain Wall" },
    { id:"CW-002", description:"Glazed curtain wall second fix",                     unit:"m2", rate_slow:null, rate_ave:1.1,  rate_fast:null, uniformat:"B2020", trades:[{code:"CW",count:3},{code:"LS",count:2}], gang_size:5, source:"IP", category:"Curtain Wall" },
    { id:"CW-003", description:"Vertical glazed lights – 6m x 2.5m",                unit:"m2", rate_slow:null, rate_ave:14.5, rate_fast:null,  day_rate:true, uniformat:"B2020", trades:[{code:"CW",count:4},{code:"LS",count:2}], gang_size:6, source:"IP", category:"Curtain Wall" },

    /* ══════════════════════════════════════════════════════════════════════
       C  –  INTERIORS
    ══════════════════════════════════════════════════════════════════════ */

    // ── Plastering ────────────────────────────────────────────────────────
    { id:"PL-001", description:"Browning undercoat – internal walls <2.5m high",    unit:"m2", rate_slow:2.2,  rate_ave:2.8,  rate_fast:3.1,  uniformat:"C2010", trades:[{code:"PL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Plastering", ref:"654" },
    { id:"PL-002", description:"Skimming topcoat – internal walls <2.5m high",      unit:"m2", rate_slow:6.1,  rate_ave:6.7,  rate_fast:7.3,  uniformat:"C2010", trades:[{code:"PL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Plastering", ref:"660" },
    { id:"PL-003", description:"Plastering walls – 1 bonding 1 skimming",            unit:"m2", rate_slow:null, rate_ave:4.6,  rate_fast:null, uniformat:"C2010", trades:[{code:"PL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Plastering" },
    { id:"PL-004", description:"Plastering ceilings – 1 bonding 1 skimming",         unit:"m2", rate_slow:1.1,  rate_ave:1.7,  rate_fast:2.4,  uniformat:"C2030", trades:[{code:"PL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Plastering", ref:"666" },
    { id:"PL-005", description:"Plasterboard to ceilings",                           unit:"m2", rate_slow:3.2,  rate_ave:4.5,  rate_fast:5.5,  uniformat:"C2030", trades:[{code:"PL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Plastering", ref:"665" },
    { id:"PL-006", description:"Plasterboard boarding to stud work/metal lathes",    unit:"m2", rate_slow:4.0,  rate_ave:5.0,  rate_fast:6.7,  uniformat:"C1010", trades:[{code:"PL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Drywall" },
    { id:"PL-007", description:"Metalwork MF studding system",                       unit:"m2", rate_slow:1.6,  rate_ave:2.0,  rate_fast:2.5,  uniformat:"C1010", trades:[{code:"CP",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Drywall" },
    { id:"PL-008", description:"Suspended ceilings – office",                        unit:"m2", rate_slow:null, rate_ave:2.6,  rate_fast:3.5,  uniformat:"C1060", trades:[{code:"PL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Ceilings", ref:"722" },
    { id:"PL-009", description:"Rendering – large wall areas 2 coats",               unit:"m2", rate_slow:null, rate_ave:2.2,  rate_fast:2.7,  uniformat:"B2080", trades:[{code:"PL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Rendering" },

    // ── Painting ──────────────────────────────────────────────────────────
    { id:"PT-001", description:"Internal walls – 2 coats emulsion to plaster",       unit:"m2", rate_slow:null, rate_ave:8.0,  rate_fast:null, uniformat:"C2010", trades:[{code:"PT",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Painting", ref:"857" },
    { id:"PT-002", description:"Internal walls – 1 primer 1 undercoat 1 gloss",      unit:"m2", rate_slow:null, rate_ave:2.3,  rate_fast:null, uniformat:"C2010", trades:[{code:"PT",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Painting", ref:"861" },
    { id:"PT-003", description:"Ceilings – emulsion paint 2 coats",                  unit:"m2", rate_slow:null, rate_ave:6.1,  rate_fast:null, uniformat:"C2030", trades:[{code:"PT",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Painting", ref:"871" },
    { id:"PT-004", description:"External walls – 2 coats sandtex to render/concrete", unit:"m2", rate_slow:null, rate_ave:2.5,  rate_fast:null, uniformat:"B2080", trades:[{code:"PT",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Painting", ref:"866" },
    { id:"PT-005", description:"Floor epoxy paint",                                   unit:"m2", rate_slow:null, rate_ave:2.9,  rate_fast:null, uniformat:"C2020", trades:[{code:"PT",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Painting", ref:"870" },

    // ── Floor Finishes ─────────────────────────────────────────────────────
    { id:"FL-001", description:"Ceramic wall tiles 150×150mm – areas >2.5m²",        unit:"m2", rate_slow:1.5,  rate_ave:1.7,  rate_fast:2.1,  uniformat:"C2010", trades:[{code:"TL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Tiling", ref:"714" },
    { id:"FL-002", description:"Ceramic wall tiles 150×150mm – areas <1.5m²",        unit:"m2", rate_slow:0.9,  rate_ave:1.0,  rate_fast:1.2,  uniformat:"C2010", trades:[{code:"TL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Tiling", ref:"712" },
    { id:"FL-003", description:"Granolithic flooring",                                unit:"m2", rate_slow:null, rate_ave:3.1,  rate_fast:null, uniformat:"C2020", trades:[{code:"FL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Floor Finishes", ref:"691" },
    { id:"FL-004", description:"Terrazzo flooring – in-situ",                         unit:"m2", rate_slow:null, rate_ave:3.6,  rate_fast:null, uniformat:"C2020", trades:[{code:"FL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Floor Finishes", ref:"692" },
    { id:"FL-005", description:"Carpeting – fully fitted",                             unit:"m2", rate_slow:2.0,  rate_ave:null, rate_fast:2.8,  uniformat:"C2020", trades:[{code:"FL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Floor Finishes", ref:"704" },
    { id:"FL-006", description:"Wood block flooring – lay blocks",                    unit:"m2", rate_slow:1.5,  rate_ave:null, rate_fast:2.1,  uniformat:"C2020", trades:[{code:"FL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Floor Finishes", ref:"700" },
    { id:"FL-007", description:"Stone floor cladding",                                unit:"m2", rate_slow:6.9,  rate_ave:10.4, rate_fast:12.2, day_rate:true, uniformat:"C2020", trades:[{code:"TL",count:3},{code:"LS",count:2}], gang_size:5, source:"IP", category:"Floor Finishes" },
    { id:"FL-008", description:"Granite wall panels first fix",                       unit:"m2", rate_slow:null, rate_ave:1.3,  rate_fast:null, uniformat:"C2010", trades:[{code:"TL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Stonework" },

    // ── Doors & Windows / Carpentry ───────────────────────────────────────
    { id:"CP-001", description:"Hanging doors – softwood single pair butts",          unit:"no", rate_slow:1.3,  rate_ave:0.9,  rate_fast:0.6, uniformat:"C1020", trades:[{code:"CP",count:1},{code:"LS",count:1}], gang_size:2, source:"IP", category:"Carpentry", notes:"hrs/no" },
    { id:"CP-002", description:"Fix aluminium windows 3–7m²",                        unit:"no", rate_slow:0.5,  rate_ave:0.4,  rate_fast:0.3, uniformat:"B2050", trades:[{code:"CP",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Carpentry", notes:"hrs/no" },
    { id:"CP-003", description:"Fix aluminium windows 7–10m²",                       unit:"no", rate_slow:1.2,  rate_ave:0.8,  rate_fast:0.5, uniformat:"B2050", trades:[{code:"CP",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Carpentry", notes:"hrs/no" },
    { id:"CP-004", description:"Staircase pre-made simple straight flight",            unit:"no", rate_slow:1.9,  rate_ave:1.5,  rate_fast:1.1, uniformat:"B1080", trades:[{code:"CP",count:3},{code:"LS",count:2}], gang_size:5, source:"IP", category:"Carpentry", notes:"hrs/no" },

    /* ══════════════════════════════════════════════════════════════════════
       D  –  SERVICES  (MEP)
    ══════════════════════════════════════════════════════════════════════ */

    // ── D20 – Plumbing ────────────────────────────────────────────────────
    // Fire Fighting Pipes
    { id:"MEP-FF-001", description:"Fire fighting pipe – 25mm black seamless steel threaded",  unit:"m", rate_slow:null, rate_ave:30.0, rate_fast:null, day_rate:true, uniformat:"D4010", trades:[{code:"PFT",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Fire Fighting" },
    { id:"MEP-FF-002", description:"Fire fighting pipe – 50mm black seamless steel threaded",  unit:"m", rate_slow:null, rate_ave:30.0, rate_fast:null, day_rate:true, uniformat:"D4010", trades:[{code:"PFT",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Fire Fighting" },
    { id:"MEP-FF-003", description:"Fire fighting pipe – 65mm black seamless grooved",         unit:"m", rate_slow:null, rate_ave:20.0, rate_fast:null, day_rate:true, uniformat:"D4010", trades:[{code:"PFT",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Fire Fighting" },
    { id:"MEP-FF-004", description:"Fire fighting pipe – 80–100mm black seamless grooved",     unit:"m", rate_slow:null, rate_ave:20.0, rate_fast:null, day_rate:true, uniformat:"D4010", trades:[{code:"PFT",count:1},{code:"HL",count:2}], gang_size:3, source:"MEP", category:"Fire Fighting" },
    { id:"MEP-FF-005", description:"Fire fighting pipe – 150–200mm black seamless grooved",    unit:"m", rate_slow:null, rate_ave:18.0, rate_fast:null, day_rate:true, uniformat:"D4010", trades:[{code:"PFT",count:2},{code:"HL",count:4}], gang_size:6, source:"MEP", category:"Fire Fighting" },
    { id:"MEP-FF-006", description:"Fire fighting pipe – 250–300mm black seamless grooved",    unit:"m", rate_slow:null, rate_ave:18.0, rate_fast:null, day_rate:true, uniformat:"D4010", trades:[{code:"PFT",count:2},{code:"HL",count:4}], gang_size:6, source:"MEP", category:"Fire Fighting" },
    { id:"MEP-FF-007", description:"Fire sprinkler fixing",                                    unit:"no", rate_slow:null, rate_ave:30.0, rate_fast:null, day_rate:true, uniformat:"D4010", trades:[{code:"PFT",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Fire Fighting" },
    { id:"MEP-FF-008", description:"Fire hose cabinet installation",                           unit:"no", rate_slow:null, rate_ave:1.0,  rate_fast:null, day_rate:true, uniformat:"D4010", trades:[{code:"PFT",count:2},{code:"HL",count:2}], gang_size:4, source:"MEP", category:"Fire Fighting" },
    { id:"MEP-FF-009", description:"Fire water pump installation",                             unit:"no", rate_slow:null, rate_ave:1.0,  rate_fast:null, day_rate:true, uniformat:"D4010", trades:[{code:"PFT",count:2},{code:"HL",count:2}], gang_size:4, source:"MEP", category:"Fire Fighting" },

    // Hot & Cold Water Distribution
    { id:"MEP-PL-001", description:"CPVC pipe – 20–25mm HWS/CWS with fittings",               unit:"m", rate_slow:null, rate_ave:36.0, rate_fast:null, day_rate:true, uniformat:"D2010", trades:[{code:"PLM",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Plumbing" },
    { id:"MEP-PL-002", description:"CPVC pipe – 32–50mm HWS/CWS with fittings",               unit:"m", rate_slow:null, rate_ave:36.0, rate_fast:null, day_rate:true, uniformat:"D2010", trades:[{code:"PLM",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Plumbing" },
    { id:"MEP-PL-003", description:"CPVC pipe – 63–110mm HWS/CWS with fittings",              unit:"m", rate_slow:null, rate_ave:24.0, rate_fast:null, day_rate:true, uniformat:"D2010", trades:[{code:"PLM",count:1},{code:"HL",count:2}], gang_size:3, source:"MEP", category:"Plumbing" },
    { id:"MEP-PL-004", description:"CPVC pipe – 125–160mm HWS/CWS with fittings",             unit:"m", rate_slow:null, rate_ave:22.0, rate_fast:null, day_rate:true, uniformat:"D2010", trades:[{code:"PLM",count:1},{code:"HL",count:2}], gang_size:3, source:"MEP", category:"Plumbing" },
    // Sanitary / Rainwater Pipes
    { id:"MEP-SN-001", description:"UPVC sanitary pipe – 40–50mm with fittings",               unit:"m", rate_slow:null, rate_ave:36.0, rate_fast:null, day_rate:true, uniformat:"D2020", trades:[{code:"PLM",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Drainage" },
    { id:"MEP-SN-002", description:"UPVC sanitary pipe – 75mm with fittings",                  unit:"m", rate_slow:null, rate_ave:30.0, rate_fast:null, day_rate:true, uniformat:"D2020", trades:[{code:"PLM",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Drainage" },
    { id:"MEP-SN-003", description:"UPVC sanitary pipe – 110–125mm with fittings",             unit:"m", rate_slow:null, rate_ave:24.0, rate_fast:null, day_rate:true, uniformat:"D2020", trades:[{code:"PLM",count:1},{code:"HL",count:2}], gang_size:3, source:"MEP", category:"Drainage" },
    { id:"MEP-SN-004", description:"UPVC sanitary pipe – 160–200mm with fittings",             unit:"m", rate_slow:null, rate_ave:18.0, rate_fast:null, day_rate:true, uniformat:"D2020", trades:[{code:"PLM",count:1},{code:"HL",count:2}], gang_size:3, source:"MEP", category:"Drainage" },
    // PVC Condensate
    { id:"MEP-CN-001", description:"PVC condensate pipe 25–50mm with insulation",              unit:"m", rate_slow:null, rate_ave:30.0, rate_fast:null, day_rate:true, uniformat:"D3040", trades:[{code:"PLM",count:1},{code:"IN",count:1},{code:"HL",count:1}], gang_size:3, source:"MEP", category:"HVAC" },
    { id:"MEP-CN-002", description:"PVC condensate pipe 60–110mm with insulation",             unit:"m", rate_slow:null, rate_ave:20.0, rate_fast:null, day_rate:true, uniformat:"D3040", trades:[{code:"PLM",count:1},{code:"IN",count:1},{code:"HL",count:2}], gang_size:4, source:"MEP", category:"HVAC" },
    // Plumbing Equipment
    { id:"MEP-PE-001", description:"Water closet installation",                                unit:"no", rate_slow:null, rate_ave:1.0,  rate_fast:null, day_rate:true, uniformat:"D2010", trades:[{code:"PLM",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Plumbing" },
    { id:"MEP-PE-002", description:"Wash basin / sink installation",                           unit:"no", rate_slow:null, rate_ave:1.0,  rate_fast:null, day_rate:true, uniformat:"D2010", trades:[{code:"PLM",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Plumbing" },
    { id:"MEP-PE-003", description:"Bath tub / shower tray installation",                      unit:"no", rate_slow:null, rate_ave:1.0,  rate_fast:null, day_rate:true, uniformat:"D2010", trades:[{code:"PLM",count:1},{code:"HL",count:2}], gang_size:3, source:"MEP", category:"Plumbing" },
    { id:"MEP-PE-004", description:"Water distribution / booster pump installation (per set)", unit:"no", rate_slow:null, rate_ave:1.0,  rate_fast:null, day_rate:true, uniformat:"D2010", trades:[{code:"PFT",count:2},{code:"HL",count:2}], gang_size:4, source:"MEP", category:"Plumbing" },

    // ── D30 – HVAC ────────────────────────────────────────────────────────
    // Chilled Water / Hydronic Pipes
    { id:"MEP-CW-001", description:"Chilled water pipe – 15–50mm seamless black steel",       unit:"m", rate_slow:null, rate_ave:30.0, rate_fast:null, day_rate:true, uniformat:"D3040", trades:[{code:"PFT",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"HVAC" },
    { id:"MEP-CW-002", description:"Chilled water pipe – 65–150mm seamless black steel",      unit:"m", rate_slow:null, rate_ave:20.0, rate_fast:null, day_rate:true, uniformat:"D3040", trades:[{code:"PFT",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"HVAC" },
    { id:"MEP-CW-003", description:"Chilled water pipe – 200–300mm seamless black steel",     unit:"m", rate_slow:null, rate_ave:18.0, rate_fast:null, day_rate:true, uniformat:"D3040", trades:[{code:"PFT",count:2},{code:"HL",count:4}], gang_size:6, source:"MEP", category:"HVAC" },
    // Pipe Insulation
    { id:"MEP-IN-001", description:"Chilled water pipe insulation – 15–50mm dia",             unit:"m", rate_slow:null, rate_ave:50.0, rate_fast:null, day_rate:true, uniformat:"D3040", trades:[{code:"IN",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Insulation" },
    { id:"MEP-IN-002", description:"Chilled water pipe insulation – 65–100mm dia",            unit:"m", rate_slow:null, rate_ave:30.0, rate_fast:null, day_rate:true, uniformat:"D3040", trades:[{code:"IN",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Insulation" },
    { id:"MEP-IN-003", description:"Chilled water pipe insulation – 125–200mm dia",           unit:"m", rate_slow:null, rate_ave:20.0, rate_fast:null, day_rate:true, uniformat:"D3040", trades:[{code:"IN",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Insulation" },
    { id:"MEP-IN-004", description:"Chilled water pipe insulation – 250–300mm dia",           unit:"m", rate_slow:null, rate_ave:16.0, rate_fast:null, day_rate:true, uniformat:"D3040", trades:[{code:"IN",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Insulation" },
    // HVAC Equipment
    { id:"MEP-HV-001", description:"Fan coil unit (FCU) installation",                        unit:"no", rate_slow:null, rate_ave:4.0,  rate_fast:null, day_rate:true, uniformat:"D3050", trades:[{code:"PFT",count:2},{code:"HL",count:2}], gang_size:4, source:"MEP", category:"HVAC" },
    { id:"MEP-HV-002", description:"Air handling unit (AHU) installation",                    unit:"no", rate_slow:null, rate_ave:1.0,  rate_fast:null, day_rate:true, uniformat:"D3050", trades:[{code:"PFT",count:4},{code:"HL",count:4}], gang_size:8, source:"MEP", category:"HVAC" },
    { id:"MEP-HV-003", description:"Fresh air handling unit (FAHU) installation",             unit:"no", rate_slow:null, rate_ave:1.0,  rate_fast:null, day_rate:true, uniformat:"D3050", trades:[{code:"PFT",count:4},{code:"HL",count:4}], gang_size:8, source:"MEP", category:"HVAC" },
    { id:"MEP-HV-004", description:"Chilled water pump installation",                         unit:"no", rate_slow:null, rate_ave:1.0,  rate_fast:null, day_rate:true, uniformat:"D3030", trades:[{code:"PFT",count:2},{code:"HL",count:2}], gang_size:4, source:"MEP", category:"HVAC" },
    // Ductwork
    { id:"MEP-DT-001", description:"Duct installation (standard)",                            unit:"ft2", rate_slow:null, rate_ave:60.0, rate_fast:null, day_rate:true, uniformat:"D3040", trades:[{code:"DM",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Ductwork", notes:"sq.ft/day; ≈ 5.57 m²/day" },
    { id:"MEP-DT-002", description:"Duct insulation",                                         unit:"ft2", rate_slow:null, rate_ave:60.0, rate_fast:null, day_rate:true, uniformat:"D3040", trades:[{code:"IN",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Insulation", notes:"sq.ft/day" },
    { id:"MEP-DT-003", description:"Duct connection to FCU",                                  unit:"no", rate_slow:null, rate_ave:4.0,  rate_fast:null, day_rate:true, uniformat:"D3040", trades:[{code:"DM",count:1},{code:"HL",count:1}], gang_size:2, source:"MEP", category:"Ductwork" },
    { id:"MEP-DT-004", description:"Duct connection to AHU / FAHU",                          unit:"no", rate_slow:null, rate_ave:1.0,  rate_fast:null, day_rate:true, uniformat:"D3040", trades:[{code:"DM",count:4},{code:"HL",count:4}], gang_size:8, source:"MEP", category:"Ductwork" },

    // ── D50 – Electrical ──────────────────────────────────────────────────
    { id:"MEP-EL-001", description:"Cable installation – 1 cable in trench",                  unit:"m", rate_slow:null, rate_ave:6.2,  rate_fast:null, uniformat:"D5010", trades:[{code:"EL",count:2},{code:"HL",count:2}], gang_size:4, source:"IP", category:"Electrical" },
    { id:"MEP-EL-002", description:"Cable installation – 5 cables in trench",                 unit:"m", rate_slow:null, rate_ave:4.3,  rate_fast:null, uniformat:"D5010", trades:[{code:"EL",count:2},{code:"HL",count:2}], gang_size:4, source:"IP", category:"Electrical" },
    { id:"MEP-EL-003", description:"Cable installation – 7 cables in trench",                 unit:"m", rate_slow:null, rate_ave:3.7,  rate_fast:null, uniformat:"D5010", trades:[{code:"EL",count:2},{code:"HL",count:2}], gang_size:4, source:"IP", category:"Electrical" },
    { id:"MEP-EL-004", description:"Panelboard 1-pole 3-wire 240V 10–20 circuits",            unit:"no", rate_slow:0.7,  rate_ave:null, rate_fast:null, day_rate:true, uniformat:"D5010", trades:[{code:"EL",count:3},{code:"HL",count:2}], gang_size:5, source:"IP", category:"Electrical" },
    { id:"MEP-EL-005", description:"Steel/aluminium pole < 5m – exterior lighting",           unit:"no", rate_slow:null, rate_ave:3.0,  rate_fast:null, day_rate:true, uniformat:"D5020", trades:[{code:"EL",count:2},{code:"HL",count:2}], gang_size:4, source:"IP", category:"Electrical" },
    { id:"MEP-EL-006", description:"Steel/aluminium pole > 5m – exterior lighting",           unit:"no", rate_slow:null, rate_ave:2.5,  rate_fast:null, day_rate:true, uniformat:"D5020", trades:[{code:"EL",count:2},{code:"HL",count:2}], gang_size:4, source:"IP", category:"Electrical" },
    { id:"MEP-EL-007", description:"Interior lamp fitting installation",                       unit:"no", rate_slow:null, rate_ave:8.0,  rate_fast:null, day_rate:true, uniformat:"D5020", trades:[{code:"EL",count:1},{code:"HL",count:1}], gang_size:2, source:"IP", category:"Electrical" },
    { id:"MEP-EL-008", description:"Fluorescent fitting 60cm / 120cm installation",           unit:"no", rate_slow:null, rate_ave:3.0,  rate_fast:null, day_rate:true, uniformat:"D5020", trades:[{code:"EL",count:1},{code:"HL",count:1}], gang_size:2, source:"IP", category:"Electrical" },

    // ── D10 – Conveying ───────────────────────────────────────────────────
    { id:"LF-001", description:"Hydraulic lift installation – 2 to 3 storeys",               unit:"floor", rate_slow:null, rate_ave:3.0, rate_fast:null, day_rate:true, uniformat:"D1010", trades:[{code:"EM",count:3},{code:"EL",count:2},{code:"HL",count:3}], gang_size:8, source:"IP", category:"Lifts", notes:"wks/floor" },
    { id:"LF-002", description:"Hydraulic lift installation – 4 storeys and above",          unit:"floor", rate_slow:null, rate_ave:2.0, rate_fast:null, day_rate:true, uniformat:"D1010", trades:[{code:"EM",count:3},{code:"EL",count:2},{code:"HL",count:3}], gang_size:8, source:"IP", category:"Lifts", notes:"wks/floor" },

    /* ══════════════════════════════════════════════════════════════════════
       G  –  SITEWORK
    ══════════════════════════════════════════════════════════════════════ */

    // ── G20 – Roads & Paving ──────────────────────────────────────────────
    { id:"RD-001", description:"Asphaltic concrete – binder course <5cm",           unit:"m2", rate_slow:null, rate_ave:6450.0, rate_fast:null, day_rate:true, uniformat:"G2010.10", trades:[{code:"RD",count:5},{code:"EW",count:2},{code:"LS",count:3}], gang_size:10, source:"IP", category:"Roads" },
    { id:"RD-002", description:"Asphaltic concrete – binder course 5cm",            unit:"m2", rate_slow:null, rate_ave:5300.0, rate_fast:null, day_rate:true, uniformat:"G2010.10", trades:[{code:"RD",count:5},{code:"EW",count:2},{code:"LS",count:3}], gang_size:10, source:"IP", category:"Roads" },
    { id:"RD-003", description:"Asphaltic concrete – binder course 7.5cm",          unit:"m2", rate_slow:null, rate_ave:4100.0, rate_fast:null, day_rate:true, uniformat:"G2010.10", trades:[{code:"RD",count:5},{code:"EW",count:2},{code:"LS",count:3}], gang_size:10, source:"IP", category:"Roads" },
    { id:"RD-004", description:"Asphaltic concrete – wearing course 2.5cm",         unit:"m2", rate_slow:null, rate_ave:8800.0, rate_fast:null, day_rate:true, uniformat:"G2010.10", trades:[{code:"RD",count:5},{code:"EW",count:2},{code:"LS",count:3}], gang_size:10, source:"IP", category:"Roads" },
    { id:"RD-005", description:"Asphaltic concrete – wearing course 5cm",           unit:"m2", rate_slow:null, rate_ave:5300.0, rate_fast:null, day_rate:true, uniformat:"G2010.10", trades:[{code:"RD",count:5},{code:"EW",count:2},{code:"LS",count:3}], gang_size:10, source:"IP", category:"Roads" },
    { id:"RD-006", description:"Concrete road surfacing – 150mm thick",              unit:"m2", rate_slow:null, rate_ave:12.5, rate_fast:null, uniformat:"G2010.10", trades:[{code:"RD",count:4},{code:"CO",count:3},{code:"LS",count:3}], gang_size:10, source:"IP", category:"Roads" },
    { id:"RD-007", description:"Concrete road surfacing – 200mm thick",              unit:"m2", rate_slow:null, rate_ave:7.7,  rate_fast:null, uniformat:"G2010.10", trades:[{code:"RD",count:4},{code:"CO",count:3},{code:"LS",count:3}], gang_size:10, source:"IP", category:"Roads" },
    { id:"RD-008", description:"Pavement base – sub-base prepare & roll <2000m²",   unit:"m2", rate_slow:null, rate_ave:1250.0, rate_fast:null, day_rate:true, uniformat:"G2010.10", trades:[{code:"RD",count:3},{code:"EW",count:2},{code:"LS",count:2}], gang_size:7, source:"IP", category:"Roads" },
    { id:"RD-009", description:"Pavement base – base course 3/4″ stone 7.5cm",      unit:"m2", rate_slow:null, rate_ave:3300.0, rate_fast:null, day_rate:true, uniformat:"G2010.10", trades:[{code:"RD",count:4},{code:"EW",count:2},{code:"LS",count:2}], gang_size:8, source:"IP", category:"Roads" },
    { id:"RD-010", description:"Concrete kerbs/channels – laid straight",            unit:"m",  rate_slow:null, rate_ave:6.2,  rate_fast:null, uniformat:"G2010.20", trades:[{code:"RD",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Kerbs", ref:"997" },
    { id:"RD-011", description:"Stone/granite kerbs – laid straight",                unit:"m",  rate_slow:null, rate_ave:3.5,  rate_fast:null, uniformat:"G2010.20", trades:[{code:"RD",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Kerbs", ref:"1001" },
    { id:"RD-012", description:"Concrete slabs laid on bedding – slight falls",      unit:"m2", rate_slow:2.7,  rate_ave:null, rate_fast:4.2, uniformat:"G2030.10", trades:[{code:"RD",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Paving", ref:"984" },
    { id:"RD-013", description:"Brick paviors – in mortar straight joints",          unit:"m2", rate_slow:0.9,  rate_ave:1.3,  rate_fast:1.9, uniformat:"G2030.10", trades:[{code:"RD",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Paving", ref:"993" },
    { id:"RD-014", description:"Fence erection – chainlink posts at 2.0m",           unit:"m",  rate_slow:null, rate_ave:4.4,  rate_fast:null, uniformat:"G2060.20", trades:[{code:"RD",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Fencing" },

    // ── G30 – Drainage ────────────────────────────────────────────────────
    { id:"DR-001", description:"PVC drainage 100–150mm dia – 1m pipes – 5–30m run",  unit:"m", rate_slow:null, rate_ave:8.1,  rate_fast:null, uniformat:"G3030.20", trades:[{code:"DR",count:2},{code:"LS",count:2}], gang_size:4, source:"IP", category:"Drainage" },
    { id:"DR-002", description:"PVC drainage 100–150mm dia – 3m pipes – over 30m run",unit:"m", rate_slow:null, rate_ave:18.2, rate_fast:null, uniformat:"G3030.20", trades:[{code:"DR",count:2},{code:"LS",count:2}], gang_size:4, source:"IP", category:"Drainage" },
    { id:"DR-003", description:"PVC drainage 150–200mm dia – 3m pipes – 5–30m run",  unit:"m", rate_slow:null, rate_ave:10.6, rate_fast:null, uniformat:"G3030.20", trades:[{code:"DR",count:2},{code:"LS",count:2}], gang_size:4, source:"IP", category:"Drainage" },
    { id:"DR-004", description:"Stoneware drainage cement/sand joint 100mm – 5–30m", unit:"m", rate_slow:null, rate_ave:5.0,  rate_fast:null, uniformat:"G3020.20", trades:[{code:"DR",count:2},{code:"LS",count:2}], gang_size:4, source:"IP", category:"Drainage" },
    { id:"DR-005", description:"Concrete pipe 375mm dia – 1.5m pipes – 5–30m run",   unit:"m", rate_slow:null, rate_ave:3.4,  rate_fast:null, uniformat:"G3030.20", trades:[{code:"DR",count:3},{code:"LS",count:3},{code:"LF",count:1}], gang_size:7, source:"IP", category:"Drainage" },
    { id:"DR-006", description:"Concrete pipe 600mm dia – 1.5m pipes – 5–30m run",   unit:"m", rate_slow:null, rate_ave:2.7,  rate_fast:null, uniformat:"G3030.20", trades:[{code:"DR",count:3},{code:"LS",count:3},{code:"LF",count:1}], gang_size:7, source:"IP", category:"Drainage" },
    { id:"DR-007", description:"Brickwork manhole – 1.0 brick engineering",           unit:"m2", rate_slow:null, rate_ave:0.3,  rate_fast:null, uniformat:"G3020.50", trades:[{code:"BL",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Manholes" },
    { id:"DR-008", description:"Road gulley – 600mm deep – bed and level",            unit:"no", rate_slow:null, rate_ave:1.2,  rate_fast:null, uniformat:"G3030.40", trades:[{code:"DR",count:2},{code:"LS",count:2}], gang_size:4, source:"IP", category:"Manholes" },

    // ── G20 – Landscaping ─────────────────────────────────────────────────
    { id:"LN-001", description:"Top soil – spread level and prepare for turf",       unit:"m2", rate_slow:null, rate_ave:2.5,  rate_fast:null, uniformat:"G2080.20", trades:[{code:"LN",count:2},{code:"LS",count:2}], gang_size:4, source:"IP", category:"Landscaping" },
    { id:"LN-002", description:"Turfing – including minor preparations",              unit:"m2", rate_slow:null, rate_ave:16.8, rate_fast:null, uniformat:"G2080.20", trades:[{code:"LN",count:2},{code:"LS",count:2}], gang_size:4, source:"IP", category:"Landscaping" },
    { id:"LN-003", description:"Planting – shrubs/hedges under 750mm high",           unit:"no", rate_slow:null, rate_ave:4.0,  rate_fast:null, uniformat:"G2080.30", trades:[{code:"LN",count:2},{code:"LS",count:1}], gang_size:3, source:"IP", category:"Landscaping" },
    { id:"LN-004", description:"Planting – saplings under 3.0m high",                unit:"no", rate_slow:null, rate_ave:1.7,  rate_fast:null, uniformat:"G2080.30", trades:[{code:"LN",count:3},{code:"LS",count:2}], gang_size:5, source:"IP", category:"Landscaping" },

    /* ══════════════════════════════════════════════════════════════════════
       Z  –  GENERAL / SCAFFOLDING
    ══════════════════════════════════════════════════════════════════════ */
    { id:"SC-001", description:"Scaffolding – metal kwikstage 5 boards 2m lifts",    unit:"m",  rate_slow:11.1, rate_ave:11.9, rate_fast:12.5, uniformat:"Z1050", trades:[{code:"SC",count:4},{code:"LS",count:2}], gang_size:6, source:"IP", category:"Scaffolding" },
    { id:"SC-002", description:"Scaffolding – tube & fittings platforms 50–250m³",   unit:"m3", rate_slow:10.6, rate_ave:12.5, rate_fast:18.5, uniformat:"Z1050", trades:[{code:"SC",count:4},{code:"LS",count:2}], gang_size:6, source:"IP", category:"Scaffolding" },
    { id:"SC-003", description:"Scaffolding – tube & fittings platforms >1000m³",    unit:"m3", rate_slow:24.5, rate_ave:30.0, rate_fast:33.5, uniformat:"Z1050", trades:[{code:"SC",count:4},{code:"LS",count:2}], gang_size:6, source:"IP", category:"Scaffolding" },
];

/* ─── 2. ENRICH & INDEX ─────────────────────────────────────────────────── */

const _ID_MAP   = new Map();
const _UNI_MAP  = new Map(); // uniformat code → Set<id>
const _TRD_MAP  = new Map(); // trade code → Set<id>
const _CAT_MAP  = new Map(); // category → Set<id>
const WORKING_HRS = 8; // default working hours per day

_RAW_ITEMS.forEach(item => {
    // Compute effective rate (m or m²/hr) from day_rate items
    const eff = {};
    const factor = item.day_rate ? (1 / WORKING_HRS) : 1; // convert /day → /hr base
    eff.rate_slow = item.rate_slow ? (item.day_rate ? item.rate_slow / WORKING_HRS : item.rate_slow) : null;
    eff.rate_ave  = item.rate_ave  ? (item.day_rate ? item.rate_ave  / WORKING_HRS : item.rate_ave)  : null;
    eff.rate_fast = item.rate_fast ? (item.day_rate ? item.rate_fast / WORKING_HRS : item.rate_fast) : null;

    const enriched = { ...item, eff_rate_slow: eff.rate_slow, eff_rate_ave: eff.rate_ave, eff_rate_fast: eff.rate_fast };
    _ID_MAP.set(item.id, enriched);

    // Uniformat index — index on L1, L2, L3, L4 ancestors
    const code = item.uniformat || '';
    const ancestors = [];
    if (code) {
        ancestors.push(code);
        // Build parent codes: G2010.10 → G2010 → G20 → G
        const parts = code.split('.');
        if (parts.length > 1) ancestors.push(parts[0]);
        if (parts[0].length > 3) ancestors.push(parts[0].substring(0,3));
        if (parts[0].length > 2) ancestors.push(parts[0].substring(0,1));
    }
    ancestors.forEach(c => {
        if (!_UNI_MAP.has(c)) _UNI_MAP.set(c, new Set());
        _UNI_MAP.get(c).add(item.id);
    });

    // Trade index
    (item.trades || []).forEach(t => {
        if (!_TRD_MAP.has(t.code)) _TRD_MAP.set(t.code, new Set());
        _TRD_MAP.get(t.code).add(item.id);
    });

    // Category index
    if (item.category) {
        if (!_CAT_MAP.has(item.category)) _CAT_MAP.set(item.category, new Set());
        _CAT_MAP.get(item.category).add(item.id);
    }
});

/* ─── 3. PUBLIC DATABASE API ─────────────────────────────────────────────── */

export const ProductivityDB = {
    /** Full flat array of all productivity items */
    get items() { return Array.from(_ID_MAP.values()); },

    /** Get single item by ID */
    get(id) { return _ID_MAP.get(id) || null; },

    /** Items matching a UniFormat code (including ancestor matching) */
    byUniformat(code) {
        const ids = _UNI_MAP.get(code) || new Set();
        return Array.from(ids).map(id => _ID_MAP.get(id)).filter(Boolean);
    },

    /** Items for a specific trade code */
    byTrade(tradeCode) {
        const ids = _TRD_MAP.get(tradeCode) || new Set();
        return Array.from(ids).map(id => _ID_MAP.get(id)).filter(Boolean);
    },

    /** Items for a category */
    byCategory(cat) {
        const ids = _CAT_MAP.get(cat) || new Set();
        return Array.from(ids).map(id => _ID_MAP.get(id)).filter(Boolean);
    },

    /** Full-text search */
    find(query, opts = {}) {
        const { limit = 20, uniformat = null, trade = null, category = null } = opts;
        const q = (query || '').toLowerCase().trim();
        let results = Array.from(_ID_MAP.values());

        if (q) results = results.filter(it =>
            it.description.toLowerCase().includes(q) ||
            it.id.toLowerCase().includes(q) ||
            (it.category || '').toLowerCase().includes(q) ||
            (it.uniformat || '').toLowerCase().includes(q)
        );
        if (uniformat) results = results.filter(it => (it.uniformat || '').startsWith(uniformat));
        if (trade) results = results.filter(it => (it.trades || []).some(t => t.code === trade));
        if (category) results = results.filter(it => it.category === category);
        return results.slice(0, limit);
    },

    /** All unique categories */
    get categories() { return Array.from(_CAT_MAP.keys()).sort(); },
    /** All unique trade codes used */
    get tradesUsed() { return Array.from(_TRD_MAP.keys()).sort(); },
};

/* ─── 4. LABOUR ANALYSER ─────────────────────────────────────────────────── */

/**
 * Core labour calculation for a single BOQ item.
 *
 * @param {object} boqItem    { id, description, unit, qty, rate }
 * @param {string} prodId     ProductivityDB item ID to use
 * @param {number} hrsPerDay  working hours per day (default 8)
 * @param {string} scenario   "slow"|"ave"|"fast" (default "ave")
 * @returns {object}          labour analysis result
 */
function calcItemLabour(boqItem, prodId, hrsPerDay = 8, scenario = 'ave') {
    const prod = _ID_MAP.get(prodId);
    if (!prod) return null;

    const rateKey = `eff_rate_${scenario}`;
    const rate = prod[rateKey]; // unit/hr
    if (!rate || rate <= 0) return null;

    const qty     = parseFloat(boqItem.qty) || 0;
    const workHrs = qty / rate;                 // total man-hours for 1-gang
    const workDays= workHrs / hrsPerDay;

    // Labour per trade
    const labourByTrade = {};
    let totalMandays = 0;
    (prod.trades || []).forEach(t => {
        const mandays = workDays * t.count;
        labourByTrade[t.code] = {
            trade:    t.code,
            tradeName: (TRADES[t.code] || {}).name || t.code,
            count:    t.count,           // persons per gang
            mandays,
            manhours: mandays * hrsPerDay,
        };
        totalMandays += mandays;
    });

    return {
        boqId:          boqItem.id,
        boqDescription: boqItem.description,
        unit:           prod.unit,
        qty,
        uniformat:      prod.uniformat,
        prodId,
        prodDescription: prod.description,
        scenario,
        rate_unit_per_hr: rate,
        gang_size:      prod.gang_size,
        total_work_hrs: workHrs,
        total_work_days: workDays,
        total_mandays:  totalMandays,
        total_manhours: totalMandays * hrsPerDay,
        labourByTrade,
    };
}

export const LabourAnalyser = {

    /**
     * Analyse labour requirements for an array of BOQ items.
     *
     * @param {Array}  boqItems      array of BOQ items { id, description, unit, qty, rate }
     * @param {object} prodMappings  { boqItemId: productivityDbId }
     * @param {number} hrsPerDay     default 8
     * @param {string} scenario      "slow"|"ave"|"fast"  default "ave"
     * @returns {{ items, totals, tradeBreakdown, unmapped }}
     */
    fromBoq(boqItems, prodMappings = {}, hrsPerDay = 8, scenario = 'ave') {
        const results = [];
        const unmapped = [];
        const tradeBreakdown = {};

        boqItems.forEach(item => {
            const prodId = prodMappings[item.id];
            if (!prodId) { unmapped.push(item); return; }

            const calc = calcItemLabour(item, prodId, hrsPerDay, scenario);
            if (!calc) { unmapped.push(item); return; }

            results.push(calc);

            // Accumulate trade breakdown
            Object.values(calc.labourByTrade).forEach(lt => {
                if (!tradeBreakdown[lt.trade]) {
                    tradeBreakdown[lt.trade] = {
                        trade: lt.trade,
                        tradeName: lt.tradeName,
                        totalMandays: 0,
                        totalManhours: 0,
                        items: [],
                    };
                }
                tradeBreakdown[lt.trade].totalMandays  += lt.mandays;
                tradeBreakdown[lt.trade].totalManhours += lt.manhours;
                tradeBreakdown[lt.trade].items.push(item.id);
            });
        });

        const totals = {
            totalMandays:  results.reduce((s, r) => s + r.total_mandays,  0),
            totalManhours: results.reduce((s, r) => s + r.total_manhours, 0),
            mappedCount:   results.length,
            unmappedCount: unmapped.length,
        };

        return { items: results, totals, tradeBreakdown, unmapped };
    },

    /**
     * Auto-map BOQ items to productivity items by keyword + UniFormat matching.
     * Returns suggested prodMappings { boqItemId: prodId }.
     *
     * @param {Array}  boqItems
     * @param {object} uniformatMappings  { boqItemId: uniformatCode }
     * @returns {object}  suggested prodMappings
     */
    autoMatch: async (boqItems, uniformatMappings = {}) => {
        const suggested = {};
        const matcher = window.BOQAutomatchLatent;

        for (const item of boqItems) {
            let uniCode = uniformatMappings[item.id] || '';
            const desc = (item.description || '').toLowerCase();
            const unit = (item.unit || '').toLowerCase();

            // 1) Use AI Latent Engine to predict UniFormat if not provided
            if (!uniCode && matcher) {
                const latent = await matcher.findBestMatch(item.description);
                if (latent.confidence > 0.5) {
                    uniCode = latent.code;
                }
            }

            // 2) Find candidates by UniFormat initially
            let candidates = uniCode ? LabourAnalyser._byUniformat(uniCode) : Array.from(_ID_MAP.values());

            // 3) Score with AI engine if available, else fallback to keyword overlap
            let best = null, bestScore = -1;

            candidates.forEach(prod => {
                let score = 0;
                const pDesc = prod.description.toLowerCase();
                
                // Tier 1: Unit match is critical
                if (prod.unit && prod.unit.toLowerCase() === unit) score += 5;

                // Tier 2: Tokenized Overlap (Up to 50 tokens if matcher available)
                if (matcher && typeof matcher._tokenize === 'function') {
                    const descTokens = matcher._tokenize(desc);
                    const prodTokens = matcher._tokenize(pDesc);
                    const overlap = descTokens.filter(t => prodTokens.includes(t)).length;
                    const jaccard = overlap / Math.max(descTokens.length, prodTokens.length);
                    score += (jaccard * 20); // Significant boost for high overlap
                } else {
                    // Fallback to simple keyword overlap
                    const stopwords = ['and','for','the','with','to','in','of','on','at','by','an','a','is','are','from','was','were','be','been','being','this','that','these','those','it','its','as','or'];
                    const descWords = desc.replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w => w.length > 2 && !stopwords.includes(w));
                    const pWords    = pDesc.replace(/[^a-z0-9 ]/g,' ').split(/\s+/).filter(w => w.length > 2 && !stopwords.includes(w));
                    descWords.forEach(w => { if (pWords.includes(w)) score += 2; });
                }

                if (score > bestScore) { bestScore = score; best = prod; }
            });

            // Threshold: unit match (5) + some tokens, or very high token match
            if (best && bestScore >= 8) suggested[item.id] = best.id;
        }
        return suggested;
    },

    _byUniformat(code) {
        // Walk up the code hierarchy to find candidates
        const ids = new Set();
        const tryCode = (c) => { if (_UNI_MAP.has(c)) _UNI_MAP.get(c).forEach(id => ids.add(id)); };
        tryCode(code);
        // Try parent codes
        const parts = code.split('.');
        if (parts.length > 1) tryCode(parts[0]);
        if (parts[0].length > 3) tryCode(parts[0].substring(0,3));
        tryCode(parts[0].substring(0,1));
        return Array.from(ids).map(id => _ID_MAP.get(id)).filter(Boolean);
    },
};

/* ─── 5. SCHEDULE VERIFIER ───────────────────────────────────────────────── */

export const ScheduleVerifier = {
    /**
     * Check whether scheduled task durations are achievable given the
     * productivity rates and quantities.
     *
     * @param {Array}  tasks          schedule tasks: { id, name, start, end, qty?, unit?, boqId? }
     * @param {Array}  boqItems       BOQ items
     * @param {object} prodMappings   { boqItemId: prodId }
     * @param {object} uniformatMaps  { boqItemId: uniformatCode }
     * @param {number} hrsPerDay
     * @param {string} scenario
     * @returns {{ ok, warnings, errors }}
     */
    verify(tasks, boqItems, prodMappings = {}, uniformatMaps = {}, hrsPerDay = 8, scenario = 'ave') {
        const boqMap = {};
        boqItems.forEach(b => { boqMap[b.id] = b; });

        const ok = [], warnings = [], errors = [];

        tasks.forEach(task => {
            if (!task.start || !task.end) return;

            const startDate = new Date(task.start);
            const endDate   = new Date(task.end);
            const calDays   = Math.max(1, Math.round((endDate - startDate) / 86400000));
            const workDays  = calDays * 5 / 7; // approx 5-day week

            // Find linked BOQ item
            const boqItem = task.boqId ? boqMap[task.boqId] :
                            boqItems.find(b => b.id === task.id || b.description?.toLowerCase() === task.name?.toLowerCase());

            if (!boqItem) {
                warnings.push({ taskId: task.id, taskName: task.name, message: "No BOQ item linked – cannot verify duration" });
                return;
            }

            const prodId = prodMappings[boqItem.id];
            if (!prodId) {
                warnings.push({ taskId: task.id, taskName: task.name, message: `No productivity mapping for BOQ item ${boqItem.id}` });
                return;
            }

            const calc = calcItemLabour(boqItem, prodId, hrsPerDay, scenario);
            if (!calc) {
                warnings.push({ taskId: task.id, taskName: task.name, message: "Could not compute labour – check productivity rate" });
                return;
            }

            const requiredDays = calc.total_work_days;
            const variance     = ((workDays - requiredDays) / requiredDays) * 100;

            const result = {
                taskId:        task.id,
                taskName:      task.name,
                scheduledDays: workDays.toFixed(1),
                requiredDays:  requiredDays.toFixed(1),
                variancePct:   variance.toFixed(1),
                gangSize:      calc.gang_size,
                totalMandays:  calc.total_mandays.toFixed(1),
            };

            if (variance < -20) {
                errors.push({ ...result, message: `⛔ Schedule too tight – ${Math.abs(variance).toFixed(0)}% short. Need ${requiredDays.toFixed(1)} days, only ${workDays.toFixed(1)} scheduled.` });
            } else if (variance < -5) {
                warnings.push({ ...result, message: `⚠ Tight schedule – ${Math.abs(variance).toFixed(0)}% below required duration. Consider extra gangs.` });
            } else {
                ok.push({ ...result, message: `✅ Schedule feasible (${variance.toFixed(0)}% buffer)` });
            }
        });

        return { ok, warnings, errors };
    },
};

/* ─── 6. HISTOGRAM BUILDER ───────────────────────────────────────────────── */

/**
 * Generate date-range array between two dates.
 */
function _dateRange(start, end) {
    const dates = [];
    const d = new Date(start);
    while (d <= end) { dates.push(d.toISOString().split('T')[0]); d.setDate(d.getDate() + 1); }
    return dates;
}

/**
 * Group array of {label, trade, persons} into trade-keyed dataset for Chart.js.
 */
function _buildDatasets(grouped, labels) {
    const trades = new Set();
    labels.forEach(l => { (grouped[l] || []).forEach(e => trades.add(e.trade)); });

    return Array.from(trades).map(tr => ({
        label:           (TRADES[tr] || {}).name || tr,
        tradeCode:       tr,
        backgroundColor: (TRADES[tr] || {}).color || '#888',
        data: labels.map(l => {
            const entries = (grouped[l] || []).filter(e => e.trade === tr);
            return entries.reduce((s, e) => s + e.persons, 0);
        }),
    }));
}

export const HistogramBuilder = {

    /**
     * Build a daily labour histogram.
     *
     * @param {Array}  tasks         schedule tasks { id, name, start, end, boqId? }
     * @param {Array}  boqItems      BOQ items
     * @param {object} prodMappings  { boqItemId: prodId }
     * @param {number} hrsPerDay
     * @param {string} scenario
     * @returns {{ labels, datasets, peakDate, peakTotal, rawData }}
     */
    daily(tasks, boqItems, prodMappings = {}, hrsPerDay = 8, scenario = 'ave') {
        const boqMap = {};
        boqItems.forEach(b => { boqMap[b.id] = b; });

        const daily = {}; // date → [{trade, persons}]

        tasks.forEach(task => {
            if (!task.start || !task.end) return;

            const boqItem = task.boqId ? boqMap[task.boqId] : boqItems.find(b => b.id === task.id);
            if (!boqItem) return;

            const prodId = prodMappings[boqItem.id];
            if (!prodId) return;

            const calc = calcItemLabour(boqItem, prodId, hrsPerDay, scenario);
            if (!calc) return;

            const startDate = new Date(task.start);
            const endDate   = new Date(task.end);
            const dates     = _dateRange(startDate, endDate);
            const workDays  = dates.filter(d => { const day = new Date(d).getDay(); return day > 0 && day < 6; });
            if (workDays.length === 0) return;

            // Spread labour evenly over working days
            Object.values(calc.labourByTrade).forEach(lt => {
                workDays.forEach(date => {
                    if (!daily[date]) daily[date] = [];
                    daily[date].push({ trade: lt.trade, persons: lt.count });
                });
            });
        });

        const labels = Object.keys(daily).sort();
        const datasets = _buildDatasets(daily, labels);

        const totals = labels.map(l => (daily[l] || []).reduce((s, e) => s + e.persons, 0));
        const peakIdx = totals.indexOf(Math.max(...totals));

        return {
            labels,
            datasets,
            peakDate:  labels[peakIdx] || null,
            peakTotal: Math.max(0, ...totals),
            rawData:   daily,
        };
    },

    /**
     * Weekly histogram (ISO weeks: YYYY-WNN).
     */
    weekly(tasks, boqItems, prodMappings = {}, hrsPerDay = 8, scenario = 'ave') {
        const daily = this.daily(tasks, boqItems, prodMappings, hrsPerDay, scenario).rawData;
        const weekly = {};

        Object.entries(daily).forEach(([date, entries]) => {
            const d    = new Date(date);
            const jan4 = new Date(d.getFullYear(), 0, 4);
            const week = Math.ceil(((d - jan4) / 86400000 + jan4.getDay() + 1) / 7);
            const key  = `${d.getFullYear()}-W${String(week).padStart(2,'0')}`;
            if (!weekly[key]) weekly[key] = [];
            entries.forEach(e => weekly[key].push(e));
        });

        const labels   = Object.keys(weekly).sort();
        const datasets = _buildDatasets(weekly, labels);
        const totals   = labels.map(l => (weekly[l] || []).reduce((s, e) => s + e.persons, 0));
        const peakIdx  = totals.indexOf(Math.max(...totals));

        return { labels, datasets, peakDate: labels[peakIdx] || null, peakTotal: Math.max(0, ...totals), rawData: weekly };
    },

    /**
     * Monthly histogram (YYYY-MM).
     */
    monthly(tasks, boqItems, prodMappings = {}, hrsPerDay = 8, scenario = 'ave') {
        const daily = this.daily(tasks, boqItems, prodMappings, hrsPerDay, scenario).rawData;
        const monthly = {};

        Object.entries(daily).forEach(([date, entries]) => {
            const key = date.substring(0, 7); // YYYY-MM
            if (!monthly[key]) monthly[key] = [];
            entries.forEach(e => monthly[key].push(e));
        });

        const labels   = Object.keys(monthly).sort();
        const datasets = _buildDatasets(monthly, labels);
        const totals   = labels.map(l => (monthly[l] || []).reduce((s, e) => s + e.persons, 0));
        const peakIdx  = totals.indexOf(Math.max(...totals));

        return { labels, datasets, peakDate: labels[peakIdx] || null, peakTotal: Math.max(0, ...totals), rawData: monthly };
    },

    /**
     * Generate a plain-text summary report.
     */
    summaryReport(tasks, boqItems, prodMappings = {}, hrsPerDay = 8, scenario = 'ave') {
        const analysis  = LabourAnalyser.fromBoq(boqItems, prodMappings, hrsPerDay, scenario);
        const verif     = ScheduleVerifier.verify(tasks, boqItems, prodMappings, {}, hrsPerDay, scenario);
        const monthly   = this.monthly(tasks, boqItems, prodMappings, hrsPerDay, scenario);

        const lines = [
            '═══════════════════════════════════════════════════════════',
            '  INTERNATIONAL PRODUCTIVITY DATABASE — LABOUR REPORT',
            `  Scenario: ${scenario.toUpperCase()}   |   ${hrsPerDay} hrs/day`,
            '═══════════════════════════════════════════════════════════',
            '',
            '── OVERALL TOTALS ─────────────────────────────────────────',
            `  Total Mandays  : ${analysis.totals.totalMandays.toFixed(0)}`,
            `  Total Manhours : ${analysis.totals.totalManhours.toFixed(0)}`,
            `  Mapped Items   : ${analysis.totals.mappedCount}`,
            `  Unmapped Items : ${analysis.totals.unmappedCount}`,
            '',
            '── TRADE BREAKDOWN ────────────────────────────────────────',
            ...Object.values(analysis.tradeBreakdown)
                .sort((a, b) => b.totalMandays - a.totalMandays)
                .map(t => `  ${t.tradeName.padEnd(30)} ${t.totalMandays.toFixed(0).padStart(8)} mandays`),
            '',
            '── MONTHLY LABOUR DEMAND ──────────────────────────────────',
            ...monthly.labels.map(l => {
                const entries = monthly.rawData[l] || [];
                const total = entries.reduce((s, e) => s + e.persons, 0);
                return `  ${l}  ${String(total).padStart(5)} persons/day peak`;
            }),
            `  Peak: ${monthly.peakDate} — ${monthly.peakTotal} persons`,
            '',
            '── SCHEDULE VERIFICATION ──────────────────────────────────',
            `  OK       : ${verif.ok.length}`,
            `  Warnings : ${verif.warnings.length}`,
            `  Errors   : ${verif.errors.length}`,
            ...verif.errors.map(e => `  ⛔ ${e.taskName}: ${e.message}`),
            ...verif.warnings.map(w => `  ⚠  ${w.taskName}: ${w.message}`),
            '',
            '═══════════════════════════════════════════════════════════',
            `  Source: Int. Productivity List (Eng. Ahmed Said Refaei)`,
            `          MEP Activity Production Rate (Al Habtoor Eng.)`,
            '═══════════════════════════════════════════════════════════',
        ];

        return lines.join('\n');
    },
};

/* ─── 7. GLOBAL REGISTRATION ─────────────────────────────────────────────── */

if (typeof window !== 'undefined') {
    window.ProductivityDB    = ProductivityDB;
    window.LabourAnalyser    = LabourAnalyser;
    window.ScheduleVerifier  = ScheduleVerifier;
    window.HistogramBuilder  = HistogramBuilder;
    window.PRODUCTIVITY_TRADES = TRADES;
}
