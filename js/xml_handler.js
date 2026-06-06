/**
 * Escapes special characters in a string for use in XML content.
 * This is the correct implementation.
 * @param {string} unsafe The string to escape.
 * @returns {string} The escaped string.
 */
function escapeXml(unsafe) {
    if (typeof unsafe !== 'string') return unsafe;
    // The order is important here, especially for the ampersand.
    return unsafe.replace(/&/g, "&amp;")
                 .replace(/</g, "&lt;")
                 .replace(/>/g, "&gt;")
                 .replace(/"/g, "&quot;")
                 .replace(/'/g, "&apos;");
}

/**
 * Converts a JavaScript object to an XML string recursively with robust tag name sanitization.
 * @param {object} obj The object to convert.
 * @returns {string} The resulting XML string.
 */
function objectToXml(obj) {
    let xml = '';
    for (const key in obj) {
        if (!obj.hasOwnProperty(key) || typeof obj[key] === 'undefined' || obj[key] === null) continue;

        // --- START OF NEW, MORE ROBUST FIX ---
        // 1. Sanitize the key to create a valid XML tag name.
        //    XML allows dots, hyphens, and underscores.
        let tagName = key.replace(/[^a-zA-Z0-9._-]/g, '_');
        
        // 2. XML tag names cannot start with a number, a dot, or a hyphen.
        if (!/^[a-zA-Z_]/.test(tagName)) {
            tagName = 'key_' + tagName;
        }
        // --- END OF NEW, MORE ROBUST FIX ---

        xml += `<${tagName}>`;
        const value = obj[key];
        
        if (Array.isArray(value)) {
            value.forEach(item => {
                // Use a consistent wrapper for all array items for simpler parsing.
                const itemTagName = 'item'; 
                xml += `<${itemTagName}>`;
                if (typeof item === 'object' && item !== null) {
                    xml += objectToXml(item);
                } else {
                    xml += escapeXml(String(item));
                }
                xml += `</${itemTagName}>`;
            });
        } else if (typeof value === 'object') {
            xml += objectToXml(value);
        } else {
            xml += escapeXml(String(value));
        }
        xml += `</${tagName}>`;
    }
    return xml;
}

/**
 * Saves projects and system settings to a complete XML string.
 * @param {Array<object>} projects The array of project objects.
 * @param {object} systemSettings Optional system-wide settings.
 * @returns {string} The complete XML document as a string.
 */
function saveProjectsToXmlString(projects, systemSettings = null) {
    let xml = '<?xml version="1.0" encoding="UTF-8"?>\n<database>\n';
    if (systemSettings) {
        xml += `  <systemSettings>${objectToXml(systemSettings)}</systemSettings>\n`;
    }
    projects.forEach(project => {
        xml += `  <project>${objectToXml(project)}</project>\n`;
    });
    xml += '</database>';
    return xml;
}

/**
 * Parses an XML string and converts it into an object containing projects and settings.
 * @param {string} xmlString The XML string to parse.
 * @returns {object|null} { projects: [], systemSettings: {} } or null.
 */
function loadProjectsFromXmlString(xmlString) {
    try {
        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlString, "application/xml");
        
        const errorNode = xmlDoc.querySelector("parsererror");
        if (errorNode) {
            console.error("XML Parsing Error:", errorNode.textContent);
            return null;
        }

        // List of keys that should always be treated as arrays
        const arrayTags = [
            'invoices', 'items', 'feeMilestones', 'boq', 'mom', 'siteFiles', 
            'masterDocuments', 'paymentCertificates', 'scheduleTasks', 'vendors'
        ];

        const xmlNodeToJs = (node) => {
            if (node.nodeType === 3) return node.nodeValue.trim();
            if (node.nodeType !== 1) return null;

            if (node.childNodes.length === 1 && node.childNodes[0].nodeType === 3) {
                const textContent = node.textContent.trim();
                if (textContent === 'true') return true;
                if (textContent === 'false') return false;
                if (!isNaN(Number(textContent)) && textContent !== '' && !/\s/.test(textContent) && textContent.length < 15) {
                    return Number(textContent);
                }
                return textContent;
            }

            let data = {};
            for (const child of node.childNodes) {
                if (child.nodeType !== 1) continue;
                let nodeName = child.nodeName;
                if (nodeName.startsWith('key_')) nodeName = nodeName.substring(4);
                const childData = xmlNodeToJs(child);
                if (data.hasOwnProperty(nodeName)) {
                    if (!Array.isArray(data[nodeName])) data[nodeName] = [data[nodeName]];
                    data[nodeName].push(childData);
                } else {
                    data[nodeName] = childData;
                }
            }
            for (const key in data) {
                 if (data[key] && typeof data[key] === 'object' && !Array.isArray(data[key]) && data[key].item && Object.keys(data[key]).length === 1) {
                    data[key] = Array.isArray(data[key].item) ? data[key].item : [data[key].item];
                }
            }
            return data;
        };

        const projects = [];
        const systemSettings = xmlNodeToJs(xmlDoc.getElementsByTagName('systemSettings')[0] || { nodeType: 0 }) || {};

        const rootElementName = xmlDoc.documentElement.nodeName;

        if (rootElementName === 'master_export') {
            const parsedData = xmlNodeToJs(xmlDoc.documentElement);
            // Ensure projects array exists for backward compatibility with import logic
            if (parsedData.projects && !Array.isArray(parsedData.projects)) {
                parsedData.projects = [parsedData.projects];
            }
            return parsedData;
        }

        const itemTag = (rootElementName === 'database' || rootElementName === 'projects') ? 'project' : 'update';
        const itemNodes = xmlDoc.getElementsByTagName(itemTag);

        for (const node of itemNodes) {
            let projectData = xmlNodeToJs(node);
            arrayTags.forEach(tag => {
                if (projectData.hasOwnProperty(tag)) {
                    if (projectData[tag] && !Array.isArray(projectData[tag])) projectData[tag] = [projectData[tag]];
                } else {
                    projectData[tag] = [];
                }
            });
            projects.push(projectData);
        }

        return { projects, systemSettings };
    } catch(e) {
        console.error("Critical error in XML parser:", e);
        return null;
    }
}

window.saveProjectsToXmlString = saveProjectsToXmlString;
window.loadProjectsFromXmlString = loadProjectsFromXmlString;
window.objectToXml = objectToXml;