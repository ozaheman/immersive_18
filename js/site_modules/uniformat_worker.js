/**
 * UniFormat Data Loader Worker
 * fetches and parses UniFormat section files in the background.
 */

self.onmessage = async (e) => {
    const { section, baseUrl } = e.data;
    
    try {
        // Construct full URL. We use baseUrl to ensure we find the files from the worker's perspective.
        const url = `${baseUrl}/js/uniformat/${section}.js`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const text = await response.text();
        
        // The files are formatted as: export const data = [ ... ];
        // We extract the array part to parse it as JSON.
        const startIdx = text.indexOf('[');
        const endIdx = text.lastIndexOf(']');
        
        if (startIdx === -1 || endIdx === -1) {
            throw new Error("Invalid file format: could not find data array.");
        }
        
        const arrayStr = text.substring(startIdx, endIdx + 1);
        
        // Parse the data. 
        // The objects have unquoted keys so JSON.parse will fail. 
        // We evaluate it securely using Function.
        const data = (new Function('return ' + arrayStr))();
        
        self.postMessage({
            type: 'success',
            section,
            data
        });
        
    } catch (err) {
        self.postMessage({
            type: 'error',
            section,
            message: err.message
        });
    }
};
