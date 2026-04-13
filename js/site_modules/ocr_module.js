/**
 * @module OcrModule
 * Handles business card scanning and data extraction using Tesseract.js.
 */

export const OcrModule = {
    async scanBusinessCard(file, onProgress) {
        if (!window.Tesseract) {
            throw new Error("Tesseract.js not loaded. Please check your internet connection.");
        }

        const worker = Tesseract.createWorker({
            logger: m => {
                if (onProgress) onProgress(m);
            }
        });

        await worker.load();
        await worker.loadLanguage('eng');
        await worker.initialize('eng');
        
        const { data: { text } } = await worker.recognize(file);
        await worker.terminate();

        return this.parseBusinessCardText(text);
    },

    parseBusinessCardText(text) {
        const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 0);
        const data = {
            name: '',
            phone: '',
            email: '',
            company: '',
            designation: '',
            address: ''
        };

        // RegEx patterns
        const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
        const phoneRegex = /(\+?\d{1,3}[-.\s]?)?(\(?\d{3}\)?[-.\s]?)?\d{3}[-.\s]?\d{4,}/;

        lines.forEach((line, index) => {
            // Email
            if (!data.email && emailRegex.test(line)) {
                data.email = line.match(emailRegex)[0];
            }
            // Phone
            else if (!data.phone && phoneRegex.test(line)) {
                data.phone = line.match(phoneRegex)[0];
            }
            // Likely company (check for common keywords or assume first few lines)
            else if (!data.company && (line.toLowerCase().includes('ltd') || line.toLowerCase().includes('inc') || line.toLowerCase().includes('corp') || line.toLowerCase().includes('group') || line.toLowerCase().includes('consultant'))) {
                data.company = line;
            }
            // Name/Designation (Heuristic: First line is usually name)
            else if (index === 0 && !data.name) {
                data.name = line;
            } else if (index === 1 && !data.designation && line.length < 30) {
                data.designation = line;
            }
        });

        // Address (Heuristic: lines with keywords)
        const addressKeywords = ['st', 'road', 'rd', 'floor', 'building', 'box', 'uae', 'dubai', 'abu dhabi'];
        data.address = lines.filter(line => 
            addressKeywords.some(kw => line.toLowerCase().includes(kw))
        ).join(', ');

        return data;
    }
};
