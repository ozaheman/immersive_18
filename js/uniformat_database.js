/**
 * uniformat_database.js
 * ─────────────────────────────────────────────────────────────────────────────
 * Optimized UniFormat 2010 database with Lazy-Loading.
 * Loads core L1-L3 data immediately and fetches L4-L5 data in sections.
 * ─────────────────────────────────────────────────────────────────────────────
 */

/* ─── 1. CORE DATA (Always available) ────────────────────────────────────── */
const _RAW = [
  { code: "A", title: "SUBSTRUCTURE", level: "L1", color: "#1e6f5c", keywords: "substructure foundation basement" },
  { code: "B", title: "SHELL", level: "L1", color: "#3b82b6", keywords: "shell superstructure roof exterior" },
  { code: "C", title: "INTERIORS", level: "L1", color: "#f39c12", keywords: "interiors partitions finishes stairs" },
  { code: "D", title: "SERVICES", level: "L1", color: "#e74c3c", keywords: "services plumbing hvac electrical fire" },
  { code: "E", title: "EQUIPMENT & FURNISHINGS", level: "L1", color: "#9b59b6", keywords: "equipment furnishings commercial institutional" },
  { code: "F", title: "SPECIAL CONSTRUCTION", level: "L1", color: "#7f8c8d", keywords: "special construction demolition hazardous" },
  { code: "G", title: "BUILDING SITEWORK", level: "L1", color: "#27ae60", keywords: "sitework site improvements utilities landscaping" },
  { code: "H", title: "GENERAL", level: "L1", color: "#1abc9c", keywords: "healthcare industrial specialties laboratories" },
  { code: "Z", title: "GENERAL REQUIREMENTS", level: "L1", color: "#7f8c8d", keywords: "general requirements allowances contingencies overhead" },

  // Level 2
  { code: "A10", title: "Foundations", level: "L2", parent: "A", keywords: "foundations" },
  { code: "A20", title: "Basement Construction", level: "L2", parent: "A", keywords: "basement excavation walls" },
  { code: "B10", title: "Superstructure", level: "L2", parent: "B", keywords: "superstructure floor roof stairs" },
  { code: "B20", title: "Exterior Closure", level: "L2", parent: "B", keywords: "exterior closure walls windows doors" },
  { code: "B30", title: "Roofing", level: "L2", parent: "B", keywords: "roofing roof coverings openings" },
  { code: "C10", title: "Interior Construction", level: "L2", parent: "C", keywords: "interior construction partitions doors fittings" },
  { code: "C20", title: "Interior Finishes", level: "L2", parent: "C", keywords: "interior finishes walls floors ceilings" },
  { code: "D10", title: "Conveying Systems", level: "L2", parent: "D", keywords: "conveying elevators escalators lifts" },
  { code: "D20", title: "Plumbing", level: "L2", parent: "D", keywords: "plumbing fixtures water sanitary" },
  { code: "D30", title: "HVAC", level: "L2", parent: "D", keywords: "hvac heating cooling ventilation" },
  { code: "D40", title: "Fire Protection", level: "L2", parent: "D", keywords: "fire protection sprinklers standpipes" },
  { code: "D50", title: "Electrical", level: "L2", parent: "D", keywords: "electrical service lighting communications" },
  { code: "G10", title: "Site Preparation", level: "L2", parent: "G", keywords: "site clearing earthwork" },
  { code: "G20", title: "Site Improvements", level: "L2", parent: "G", keywords: "roadways parking landscaping" },
  { code: "G30", title: "Site Utilities", level: "L2", parent: "G", keywords: "water sanitary storm" }
];

/* ─── 2. LAZY LOADING ENGINE ─────────────────────────────────────────────── */
const _LOADED_SECTIONS = new Set();
const _LOADING_PROMISES = new Map();

let _worker = null;
if (typeof window !== 'undefined' && window.Worker) {
  _worker = new Worker('./js/site_modules/uniformat_worker.js');
  _worker.onmessage = (e) => {
    const { type, section, data, message } = e.data;
    if (type === 'success') {
      data.forEach(item => {
        if (!_CODE_MAP.has(item.code)) {
          const enriched = { ...item, description: item.keywords || '', color: item.color || null };
          _RAW.push(item);
          _CODE_MAP.set(item.code, enriched);
          const terms = tokenize(`${item.code} ${item.title} ${item.keywords || ''}`);
          terms.forEach(tok => {
            if (!_INDEX.has(tok)) _INDEX.set(tok, new Set());
            _INDEX.get(tok).add(item.code);
          });
        }
      });
      _LOADED_SECTIONS.add(section);
      console.log(`UniFormatDB (Worker): Section ${section} loaded (${data.length} items)`);
      window.dispatchEvent(new CustomEvent('UniFormatDBLoaded', { detail: { section } }));
      
      // Resolve any pending promises
      if (_LOADING_PROMISES.has(section)) {
        const { resolve } = _LOADING_PROMISES.get(section);
        resolve();
        _LOADING_PROMISES.delete(section);
      }
    } else {
      console.warn(`UniFormatDB (Worker): Section ${section} failed: ${message}`);
      if (_LOADING_PROMISES.has(section)) {
        const { reject } = _LOADING_PROMISES.get(section);
        reject(new Error(message));
        _LOADING_PROMISES.delete(section);
      }
    }
  };
}

async function _lazyLoad(section) {
  if (!section || section === 'undefined') {
    console.warn(`[UniFormatDB] Aborting lazy load for invalid section: ${section}`);
    return;
  }
  if (_LOADED_SECTIONS.has(section)) return;
  if (_LOADING_PROMISES.has(section)) return _LOADING_PROMISES.get(section).promise;

  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  _LOADING_PROMISES.set(section, { promise, resolve, reject });

  if (_worker) {
    const baseUrl = window.location.origin + (window.location.pathname.startsWith('/') ? '' : '/') + window.location.pathname.split('/').slice(0, -1).join('/');
    _worker.postMessage({ section, baseUrl });
  } else {
    // Fallback to direct fetch if no worker support
    try {
      const response = await fetch(`./js/uniformat/${section}.js`);
      const text = await response.text();
      const startIdx = text.indexOf('[');
      const endIdx = text.lastIndexOf(']');
      if (startIdx !== -1 && endIdx !== -1) {
        const arrayStr = text.substring(startIdx, endIdx + 1);
        const data = (new Function('return ' + arrayStr))();
        data.forEach(item => {
          if (!_CODE_MAP.has(item.code)) {
            const enriched = { ...item, description: item.keywords || '', color: item.color || null };
            _RAW.push(item);
            _CODE_MAP.set(item.code, enriched);
            const terms = tokenize(`${item.code} ${item.title} ${item.keywords || ''}`);
            terms.forEach(tok => {
              if (!_INDEX.has(tok)) _INDEX.set(tok, new Set());
              _INDEX.get(tok).add(item.code);
            });
          }
        });
        _LOADED_SECTIONS.add(section);
        resolve();
      }
    } catch (e) {
      reject(e);
    } finally {
      _LOADING_PROMISES.delete(section);
    }
  }
  return promise;
}

// Auto-trigger loading of main sections in background
setTimeout(() => {
  ['intro', 'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'Z'].forEach((s, i) => {
    setTimeout(() => _lazyLoad(s), i * 400); // Staggered to avoid blocking
  });
}, 1000);

/* ─── 3. SEARCH ENGINE LOGIC ────────────────────────────────────────────── */
const STOP = new Set(["and","the","for","with","of","in","on","at","to","a","an","is","are","be","by","or","not","as","it","its","from","that","this","into","also","both","type","types","system","systems","only","fixing","work","works","mm","kg","m2","m3","sqm","sqft","ls","nos","nr","cm","inc","incl","including","all","other", "any", "which"]);

function tokenize(str) {
  if (!str) return [];
  return [...new Set(
    str.toLowerCase()
       .replace(/[^a-z0-9 ]/g, ' ')
       .split(/\s+/)
       .filter(w => w.length >= 2 && !STOP.has(w) && !/^\d+$/.test(w)) // Ignore pure numbers which don't map to Uniformat well
       .map(w => {
           if (w.length > 5 && w.endsWith('ing')) return w.slice(0, -3);
           if (w.length > 4 && w.endsWith('es')) return w.slice(0, -2);
           if (w.length > 3 && w.endsWith('s')) return w.slice(0, -1);
           return w;
       })
  )];
}

const _INDEX = new Map();
const _CODE_MAP = new Map();

// Initial indexing
_RAW.forEach(item => {
  const enriched = { ...item, description: item.keywords || '', color: item.color || null };
  _CODE_MAP.set(item.code, enriched);
  const terms = tokenize(`${item.code} ${item.title} ${item.keywords || ''}`);
  terms.forEach(tok => {
    if (!_INDEX.has(tok)) _INDEX.set(tok, new Set());
    _INDEX.get(tok).add(item.code);
  });
});

function _resolveColor(code) {
  let item = _CODE_MAP.get(code);
  while (item) {
    if (item.color) return item.color;
    item = item.parent ? _CODE_MAP.get(item.parent) : null;
  }
  return '#888888';
}

function _score(item, queryTokens) {
  const itemTokens = tokenize(`${item.code} ${item.title} ${item.keywords || ''}`);
  let score = 0;
  queryTokens.forEach(qt => {
    if (itemTokens.includes(qt)) {
      score += 15;
      if (item.code.toLowerCase().includes(qt)) score += 20; // Direct code match is huge
      if (item.title.toLowerCase().includes(qt)) score += 10; // Title match gives extra
    } else {
      if (qt.length >= 3) {
          const partial = itemTokens.some(it => it.includes(qt) || qt.includes(it));
          if (partial) score += 5;
      }
    }
  });
  
  // Dense match bonus: if item matches a large % of the query
  const matchRatio = score / (queryTokens.length * 15 || 1);
  if (matchRatio > 0.5) score += 10;

  const levelBonus = { L1: 0, L2: 2, L3: 4, L4: 5, L5: 6 };
  score += levelBonus[item.level] || 0;
  return score;
}

/* ─── 4. PUBLIC API ───────────────────────────────────────────────────────── */
export const UniFormatDB = {
  get data() {
    return _RAW.map(item => ({ ...item, color: _resolveColor(item.code) }));
  },
  get(code) {
    if (!code) return null;
    const cleanCode = code.toUpperCase();
    const item = _CODE_MAP.get(cleanCode) || _CODE_MAP.get(code);
    
    // Lazy check based on code prefix
    const first = cleanCode[0];
    if (['A','B','C','D','E','F','G','H','Z'].includes(first) && !_LOADED_SECTIONS.has(first)) {
        _lazyLoad(first);
    }

    if (!item) return null;
    return { ...item, color: _resolveColor(item.code) };
  },
  find(query, opts = {}) {
    const { limit = 20, level = null, parent = null, minScore = 1 } = opts;
    const queryTokens = tokenize(query);
    if (queryTokens.length === 0) return [];

    // Hint: if query starts with a known section letter, ensure it's loading
    const firstChar = query.trim()[0]?.toUpperCase();
    if (['A','B','C','D','E','F','G','H','Z'].includes(firstChar)) {
        _lazyLoad(firstChar);
    }

    const candidates = new Set();
    queryTokens.forEach(qt => {
      if (_INDEX.has(qt)) _INDEX.get(qt).forEach(c => candidates.add(c));
      _INDEX.forEach((codes, tok) => {
        if (tok.startsWith(qt) || qt.startsWith(tok)) codes.forEach(c => candidates.add(c));
      });
    });

    let results = [];
    candidates.forEach(code => {
      const item = _CODE_MAP.get(code);
      if (!item) return;
      if (level && item.level !== level) return;
      if (parent && item.parent !== parent) return;
      const score = _score(item, queryTokens);
      if (score >= minScore) results.push({ ...item, color: _resolveColor(code), score });
    });
    results.sort((a, b) => b.score - a.score || a.code.localeCompare(b.code));
    return results.slice(0, limit);
  },
  suggest(text, limit = 5) { return this.find(text, { limit }); },
  autoClassify(text, threshold = 8) {
    const results = this.find(text, { limit: 1, minScore: threshold });
    return results.length > 0 ? results[0] : null;
  },
  children(code) {
    return _RAW.filter(item => item.parent === code).map(item => ({ ...item, color: _resolveColor(item.code) }));
  },
  ancestors(code) {
    const chain = [];
    let current = _CODE_MAP.get(code);
    while (current) {
      chain.unshift({ ...current, color: _resolveColor(current.code) });
      current = current.parent ? _CODE_MAP.get(current.parent) : null;
    }
    return chain;
  },
  // Ensure a section is loaded before continuing (useful for bulk operations)
  async ensureSection(section) {
    if (Array.isArray(section)) {
        return Promise.all(section.map(s => _lazyLoad(s)));
    }
    return _lazyLoad(section);
  },
  sortByUniFormat(items, mappings = {}, idField = 'id') {
    return [...items].sort((a, b) => {
      const ca = mappings[a[idField]] || 'ZZZ';
      const cb = mappings[b[idField]] || 'ZZZ';
      return ca.localeCompare(cb);
    });
  },
  batchClassify(items, descField = 'description', idField = 'id', existingMapping = {}) {
    const mappings = { ...existingMapping };
    let matched = 0, unmatched = 0;
    items.forEach(item => {
      if (mappings[item[idField]]) return;
      const text = (item[descField] || '') + ' ' + (item.name || '');
      const best = this.autoClassify(text);
      if (best) { mappings[item[idField]] = best.code; matched++; }
      else { unmatched++; }
    });
    return { mappings, matched, unmatched };
  },
};

export const uniformatData = UniFormatDB.data;
if (typeof window !== 'undefined') { window.UniFormatDB = UniFormatDB; }