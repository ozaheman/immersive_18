// module_loader.js
/**
 * @module ModuleLoader v1.0
 * On-Demand Module Loader for Construction Testing System
 * 
 * Features:
 * - Lazy loading of modules
 * - Module caching
 * - Dependency management
 * - Load progress tracking
 * - Error handling with retry
 * - Preloading strategies
 */

const ModuleLoader = (function() {
    
    /* ─────────────────────────────────────────────────────────────
       CONFIGURATION
    ───────────────────────────────────────────────────────────── */
    const CONFIG = {
        // Base paths for modules (adjust to your structure)
        basePaths: {
            database: './',
            modules: './',
            vendors: 'https://cdn.jsdelivr.net/npm/'
        },
        
        // Module definitions
        modules: {
            // Testing modules
            'con-testing-db': {
                path: 'con_testing_database.js',
                type: 'database',
                dependencies: [],
                exports: ['CON_TESTING_DB', 'getAllTests', 'searchTests', 'getTestsBySection', 
                          'getAllTestCategories', 'getAllStandards', 'getFrequencyMatrix', 
                          'getApprovedLaboratories', 'generateTestReport']
            },
            'con-testing-module': {
                path: 'con_testing_module.js',
                type: 'ui',
                dependencies: ['con-testing-db'],
                exports: ['ConTestingModule']
            },
            'con-testing-uniformat-db': {
                path: 'con_testing_uniformat_db.js',
                type: 'database',
                dependencies: [],
                exports: ['CON_TESTING_UNIFORMAT_DB', 'getAllUniformatTests', 'getTestsByUniFormat',
                          'getITPByUniFormat', 'getUniformatFrequencyMatrix', 'generateUniformatTestReport']
            },
            'con-testing-uniformat-module': {
                path: 'con_testing_uniformat_module.js',
                type: 'ui',
                dependencies: ['con-testing-uniformat-db'],
                exports: ['ConTestingUniFormatModule']
            },
            'mos-db': {
                path: 'mos_database.js',
                type: 'database',
                dependencies: [],
                exports: ['MOS_DATABASE', 'getAllMosDocuments', 'searchMosDocuments', 
                          'getMosBySection', 'getAllCategories', 'getDatabaseStats', 
                          'injectMasterMosLibrary', 'generateMosDocumentBody']
            },
            'mos-module': {
                path: 'mos_module.js',
                type: 'ui',
                dependencies: ['mos-db'],
                exports: ['MosModule']
            }
        },
        
        // Load options
        options: {
            debug: true,
            cacheModules: true,
            retryCount: 3,
            retryDelay: 1000,
            timeout: 30000,
            preloadStrategy: 'on-demand' // 'on-demand', 'idle', 'eager'
        },
        
        // Preload after idle time (ms)
        idlePreloadDelay: 3000
    };
    
    /* ─────────────────────────────────────────────────────────────
       STATE
    ───────────────────────────────────────────────────────────── */
    let loadedModules = new Map();      // module name -> exports
    let loadingPromises = new Map();     // module name -> Promise
    let loadCallbacks = new Map();       // module name -> callbacks
    let moduleStats = new Map();          // module name -> stats
    
    let eventListeners = new Map();       // event name -> listeners
    
    /* ─────────────────────────────────────────────────────────────
       HELPER FUNCTIONS
    ───────────────────────────────────────────────────────────── */
    
    /**
     * Log message if debug is enabled
     */
    function log(level, message, data = null) {
        if (!CONFIG.options.debug) return;
        
        const prefix = '[ModuleLoader]';
        const timestamp = new Date().toISOString().substring(11, 19);
        
        switch(level) {
            case 'error':
                console.error(`${timestamp} ${prefix} ❌ ${message}`, data || '');
                break;
            case 'warn':
                console.warn(`${timestamp} ${prefix} ⚠️ ${message}`, data || '');
                break;
            case 'info':
                console.log(`${timestamp} ${prefix} ℹ️ ${message}`, data || '');
                break;
            case 'success':
                console.log(`${timestamp} ${prefix} ✅ ${message}`, data || '');
                break;
            default:
                console.log(`${timestamp} ${prefix} 📦 ${message}`, data || '');
        }
    }
    
    /**
     * Emit event to listeners
     */
    function emitEvent(event, data) {
        const listeners = eventListeners.get(event) || [];
        listeners.forEach(listener => {
            try {
                listener(data);
            } catch(e) {
                log('error', `Event handler error for ${event}:`, e);
            }
        });
    }
    
    /**
     * Load a script dynamically
     */
    function loadScript(url, moduleName) {
        return new Promise((resolve, reject) => {
            const existingScript = document.querySelector(`script[src="${url}"]`);
            if (existingScript) {
                log('info', `Script already loaded: ${moduleName}`);
                resolve();
                return;
            }
            
            const script = document.createElement('script');
            script.src = url;
            script.type = 'module';
            script.async = true;
            
            const timeoutId = setTimeout(() => {
                reject(new Error(`Timeout loading ${moduleName} after ${CONFIG.options.timeout}ms`));
            }, CONFIG.options.timeout);
            
            script.onload = () => {
                clearTimeout(timeoutId);
                log('success', `Loaded: ${moduleName}`);
                resolve();
            };
            
            script.onerror = () => {
                clearTimeout(timeoutId);
                reject(new Error(`Failed to load ${moduleName} from ${url}`));
            };
            
            document.head.appendChild(script);
        });
    }
    
    /**
     * Verify exports are available
     */
    function verifyExports(moduleName, expectedExports) {
        const missing = [];
        for (const exp of expectedExports) {
            if (typeof window[exp] === 'undefined') {
                missing.push(exp);
            }
        }
        
        if (missing.length > 0) {
            log('warn', `Module ${moduleName} missing exports: ${missing.join(', ')}`);
            return false;
        }
        
        return true;
    }
    
    /**
     * Collect exports from window
     */
    function collectExports(moduleName, expectedExports) {
        const exports = {};
        for (const exp of expectedExports) {
            if (typeof window[exp] !== 'undefined') {
                exports[exp] = window[exp];
            }
        }
        return exports;
    }
    
    /**
     * Load a module with retry logic
     */
    async function loadWithRetry(moduleName, retryCount = 0) {
        const module = CONFIG.modules[moduleName];
        if (!module) {
            throw new Error(`Module ${moduleName} not found in configuration`);
        }
        
        const url = CONFIG.basePaths[module.type === 'ui' ? 'modules' : 'database'] + module.path;
        
        try {
            await loadScript(url, moduleName);
            
            // Wait a tick for exports to be available
            await new Promise(resolve => setTimeout(resolve, 50));
            
            if (!verifyExports(moduleName, module.exports)) {
                throw new Error(`Exports verification failed for ${moduleName}`);
            }
            
            const exports = collectExports(moduleName, module.exports);
            
            // Update stats
            moduleStats.set(moduleName, {
                loaded: true,
                loadedAt: new Date(),
                loadTime: moduleStats.get(moduleName)?.loadTime || 0,
                size: module.path.length
            });
            
            return exports;
            
        } catch (error) {
            if (retryCount < CONFIG.options.retryCount) {
                log('warn', `Retrying ${moduleName} (${retryCount + 1}/${CONFIG.options.retryCount})`);
                await new Promise(resolve => setTimeout(resolve, CONFIG.options.retryDelay));
                return loadWithRetry(moduleName, retryCount + 1);
            }
            throw error;
        }
    }
    
    /**
     * Load dependencies recursively
     */
    async function loadDependencies(moduleName, visited = new Set()) {
        if (visited.has(moduleName)) {
            log('warn', `Circular dependency detected: ${moduleName}`);
            return;
        }
        visited.add(moduleName);
        
        const module = CONFIG.modules[moduleName];
        if (!module) return;
        
        // Load dependencies first
        for (const dep of module.dependencies) {
            if (!loadedModules.has(dep)) {
                log('info', `Loading dependency: ${dep} for ${moduleName}`);
                await loadModule(dep);
            }
        }
    }
    
    /* ─────────────────────────────────────────────────────────────
       PUBLIC API
    ───────────────────────────────────────────────────────────── */
    
    /**
     * Load a module (main entry point)
     */
    async function loadModule(moduleName, options = {}) {
        // Check if already loaded
        if (loadedModules.has(moduleName)) {
            log('info', `Module already loaded: ${moduleName}`);
            return loadedModules.get(moduleName);
        }
        
        // Check if currently loading
        if (loadingPromises.has(moduleName)) {
            log('info', `Module already loading: ${moduleName}`);
            return loadingPromises.get(moduleName);
        }
        
        // Start loading
        const startTime = Date.now();
        log('info', `Loading module: ${moduleName}`);
        emitEvent('module-load-start', { moduleName });
        
        const loadPromise = (async () => {
            try {
                // Load dependencies
                await loadDependencies(moduleName);
                
                // Load the module
                const exports = await loadWithRetry(moduleName);
                
                // Store in cache
                if (CONFIG.options.cacheModules) {
                    loadedModules.set(moduleName, exports);
                }
                
                // Update stats
                const stats = moduleStats.get(moduleName) || {};
                stats.loadTime = Date.now() - startTime;
                stats.loaded = true;
                moduleStats.set(moduleName, stats);
                
                emitEvent('module-load-success', { moduleName, loadTime: stats.loadTime });
                log('success', `Module ${moduleName} loaded in ${stats.loadTime}ms`);
                
                // Execute callbacks
                const callbacks = loadCallbacks.get(moduleName) || [];
                callbacks.forEach(cb => {
                    try { cb(exports); } catch(e) { log('error', 'Callback error:', e); }
                });
                loadCallbacks.delete(moduleName);
                
                return exports;
                
            } catch (error) {
                log('error', `Failed to load ${moduleName}:`, error);
                emitEvent('module-load-error', { moduleName, error: error.message });
                loadingPromises.delete(moduleName);
                throw error;
            }
        })();
        
        loadingPromises.set(moduleName, loadPromise);
        return loadPromise;
    }
    
    /**
     * Load multiple modules in parallel
     */
    async function loadModules(moduleNames, options = {}) {
        const { parallel = true, onProgress = null } = options;
        
        const results = {};
        let completed = 0;
        
        if (parallel) {
            const promises = moduleNames.map(async (name) => {
                try {
                    results[name] = await loadModule(name);
                    completed++;
                    if (onProgress) onProgress({ name, completed, total: moduleNames.length, status: 'loaded' });
                } catch (error) {
                    results[name] = { error: error.message };
                    if (onProgress) onProgress({ name, completed, total: moduleNames.length, status: 'failed', error: error.message });
                }
            });
            await Promise.all(promises);
        } else {
            for (const name of moduleNames) {
                try {
                    results[name] = await loadModule(name);
                    completed++;
                    if (onProgress) onProgress({ name, completed, total: moduleNames.length, status: 'loaded' });
                } catch (error) {
                    results[name] = { error: error.message };
                    if (onProgress) onProgress({ name, completed, total: moduleNames.length, status: 'failed', error: error.message });
                }
            }
        }
        
        return results;
    }
    
    /**
     * Check if module is loaded
     */
    function isLoaded(moduleName) {
        return loadedModules.has(moduleName);
    }
    
    /**
     * Get loaded module exports
     */
    function getModule(moduleName) {
        return loadedModules.get(moduleName) || null;
    }
    
    /**
     * Register callback for when module loads
     */
    function onLoad(moduleName, callback) {
        if (loadedModules.has(moduleName)) {
            setTimeout(() => callback(loadedModules.get(moduleName)), 0);
            return;
        }
        
        if (!loadCallbacks.has(moduleName)) {
            loadCallbacks.set(moduleName, []);
        }
        loadCallbacks.get(moduleName).push(callback);
    }
    
    /**
     * Add event listener
     */
    function on(event, callback) {
        if (!eventListeners.has(event)) {
            eventListeners.set(event, []);
        }
        eventListeners.get(event).push(callback);
    }
    
    /**
     * Remove event listener
     */
    function off(event, callback) {
        if (!eventListeners.has(event)) return;
        const listeners = eventListeners.get(event);
        const index = listeners.indexOf(callback);
        if (index > -1) listeners.splice(index, 1);
    }
    
    /**
     * Get loading statistics
     */
    function getStats() {
        return {
            modules: Array.from(moduleStats.entries()).map(([name, stats]) => ({
                name,
                loaded: stats.loaded || false,
                loadTime: stats.loadTime || null,
                loadedAt: stats.loadedAt || null
            })),
            loadedCount: loadedModules.size,
            loadingCount: loadingPromises.size,
            totalModules: Object.keys(CONFIG.modules).length,
            config: {
                debug: CONFIG.options.debug,
                cacheModules: CONFIG.options.cacheModules,
                retryCount: CONFIG.options.retryCount
            }
        };
    }
    
    /**
     * Preload modules during idle time
     */
    function preloadOnIdle(moduleNames = []) {
        if (CONFIG.options.preloadStrategy !== 'idle') return;
        
        if ('requestIdleCallback' in window) {
            requestIdleCallback(() => {
                log('info', `Preloading modules during idle: ${moduleNames.join(', ')}`);
                loadModules(moduleNames).catch(e => log('warn', 'Preload error:', e));
            }, { timeout: CONFIG.idlePreloadDelay });
        } else {
            setTimeout(() => {
                loadModules(moduleNames).catch(e => log('warn', 'Preload error:', e));
            }, CONFIG.idlePreloadDelay);
        }
    }
    
    /**
     * Preload all modules eagerly
     */
    function preloadAll() {
        if (CONFIG.options.preloadStrategy !== 'eager') return;
        
        log('info', 'Eager preloading all modules');
        const allModules = Object.keys(CONFIG.modules);
        loadModules(allModules).catch(e => log('warn', 'Preload error:', e));
    }
    
    /**
     * Clear module cache (for development/testing)
     */
    function clearCache() {
        loadedModules.clear();
        loadingPromises.clear();
        moduleStats.clear();
        log('info', 'Module cache cleared');
    }
    
    /**
     * Configure loader
     */
    function configure(config) {
        Object.assign(CONFIG.options, config.options || {});
        if (config.basePaths) {
            Object.assign(CONFIG.basePaths, config.basePaths);
        }
        if (config.modules) {
            Object.assign(CONFIG.modules, config.modules);
        }
        log('info', 'Configuration updated');
    }
    
    /* ─────────────────────────────────────────────────────────────
       EXPORTS
    ───────────────────────────────────────────────────────────── */
    return {
        // Core API
        load: loadModule,
        loadMany: loadModules,
        isLoaded: isLoaded,
        get: getModule,
        onLoad: onLoad,
        
        // Events
        on: on,
        off: off,
        
        // Utilities
        getStats: getStats,
        clearCache: clearCache,
        configure: configure,
        preloadOnIdle: preloadOnIdle,
        preloadAll: preloadAll,
        
        // Convenience methods for specific modules
        loadTestingDB: () => loadModule('con-testing-db'),
        loadTestingModule: () => loadModule('con-testing-module'),
        loadUniformatDB: () => loadModule('con-testing-uniformat-db'),
        loadUniformatModule: () => loadModule('con-testing-uniformat-module'),
        loadMosDB: () => loadModule('mos-db'),
        loadMosModule: () => loadModule('mos-module')
    };
})();

// Export for use in modules
if (typeof window !== 'undefined') {
    window.ModuleLoader = ModuleLoader;
}

export default ModuleLoader;