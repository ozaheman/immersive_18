/* templates.js - Helper snippet for Scope rendering */

const renderRecursiveScope = (sectionId, scopeData, data, options = {}) => {
    const { isBrief = false, parentCounter = null, level = 0 } = options;
    const definitions = CONTENT.SCOPE_DEFINITIONS[sectionId] || [];
    const selectedItems = definitions.filter(item => scopeData?.[sectionId]?.[item.id]);

    if (selectedItems.length === 0 && !scopeData?.[sectionId]?.additional) return '';

    let itemsHtml = '';
    selectedItems.forEach((item, index) => {
        let text = getFormattedText(isBrief ? item.brief : (item.detailed || item.brief), data);
        
        // Handle Prefix
        let prefix = '';
        if (level === 0) prefix = `<b>${index + 1}. </b>`;
        else if (level === 1) prefix = `<b>${parentCounter}.${index + 1} </b>`;
        else prefix = `<b>• </b>`;

        const subHtml = renderRecursiveScope(item.id, scopeData, data, { 
            isBrief, level: level + 1, parentCounter: level === 0 ? (index + 1) : parentCounter 
        });

        // Use DIVs with margins instead of tables
        itemsHtml += `
            <div style="margin-left: ${level * 20}pt; margin-bottom: 6pt; text-indent: -20pt; padding-left: 20pt;">
                ${prefix} ${text}
                ${subHtml ? `<div style="text-indent: 0;">${subHtml}</div>` : ''}
            </div>`;
    });
    return itemsHtml;
};