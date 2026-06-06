/* word_generator.js */
window.WordGenerator = (() => {

    async function exportToWord({ previewId, fileName }) {
        const sourceElement = document.getElementById(previewId);
        if (!sourceElement) return;

        // 1. Clone content to prevent UI flicker
        const contentClone = sourceElement.cloneNode(true);
        
        // 2. Cleanup: Remove UI elements and manual page breaks
        const elementsToRemove = '.preview-header-image, .preview-footer, button, .zoom-controls, .no-print, .auto-page-break, .page-break, .auto-page-break-label';
        contentClone.querySelectorAll(elementsToRemove).forEach(el => el.remove());

        // 3. Fix Layout: Word hates Flexbox. Convert to block.
        contentClone.querySelectorAll('[style*="display: flex"]').forEach(el => {
            el.style.display = 'block';
        });

        // 4. Table Management: Keep Data/Fee tables, convert layout tables to text
        contentClone.querySelectorAll('table').forEach(table => {
            const isFeeTable = table.querySelector('th') || table.innerText.includes('AED') || table.classList.contains('document-table');
            
            if (isFeeTable) {
                // Style for Word
                table.setAttribute('border', '1');
                table.style.borderCollapse = 'collapse';
                table.style.width = '100%';
                table.querySelectorAll('td, th').forEach(cell => {
                    cell.style.border = '1px solid #000000';
                    cell.style.padding = '5pt';
                });
            } else {
                // Convert Layout table to plain text blocks
                const container = document.createElement('div');
                table.querySelectorAll('tr').forEach(row => {
                    const p = document.createElement('p');
                    p.style.margin = '0 0 4pt 0';
                    p.innerHTML = Array.from(row.querySelectorAll('td')).map(c => c.innerHTML).join(' &nbsp; ');
                    container.appendChild(p);
                });
                table.parentNode.replaceChild(container, table);
            }
        });

        // 5. Get Images (Base64)
        const logoImg = (typeof LOGO_BASE64 !== 'undefined') ? LOGO_BASE64 : null;
        const wmImg = (typeof WM_BASE64 !== 'undefined') ? WM_BASE64 : null;

        // 6. Build the MSO (Microsoft Office) XML Shell
        // This specific structure prevents corruption and enables native headers/footers
        const htmlHead = `
            <head>
                <meta charset="utf-8">
                <style>
                    @page WordSection1 {
                        size: 595.3pt 841.9pt; /* A4 */
                        margin: 100pt 40pt 80pt 40pt; 
                        mso-header-margin: 30pt;
                        mso-footer-margin: 30pt;
                        mso-header: h1;
                        mso-footer: f1;
                    }
                    div.WordSection1 { page: WordSection1; }
                    
                    body { font-family: "Arial", sans-serif; font-size: 11pt; }
                    p { margin: 0 0 10pt 0; line-height: 1.2; }
                    table { border-collapse: collapse; width: 100%; margin-bottom: 10pt; }
                    
                    /* MSO Header/Footer Elements */
                    #h1 { mso-element: header; }
                    #f1 { mso-element: footer; }
                </style>
            </head>
        `;

        const htmlBody = `
            <body>
                <div class="WordSection1">
                    
                    <!-- Main content -->
                    ${contentClone.innerHTML}

                    <!-- Native Header (Logo + Watermark) -->
                    <div style="mso-element:header" id="h1">
                        <p style="text-align: center; margin: 0;">
                            ${logoImg ? `<img width="550" src="${logoImg}" style="width:100%;">` : ''}
                        </p>
                        
                        <!-- Watermark: Positioned absolute behind text -->
                        ${wmImg ? `
                        <div style="position:absolute; z-index:-1000; left:50pt; top:200pt; width:400pt; height:400pt; opacity:0.1;">
                            <img width="500" src="${wmImg}" style="width:100%; opacity:0.1;">
                        </div>
                        ` : ''}
                    </div>

                    <!-- Native Footer -->
                    <div style="mso-element:footer" id="f1">
                        <div style="text-align: center; font-size: 9pt; color: #666; border-top: 1px solid #ccc; padding-top: 10pt;">
                            <p style="margin:0;">P.O. BOX 341763, DUBAI, U.A.E. Tel. 04262336, E-mail: projects@immersive.ae</p>
                            <p style="margin:0;">Website: www.immersiveec.ae</p>
                        </div>
                    </div>
                </div>
            </body>
        `;

        const fullContent = `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">${htmlHead}${htmlBody}</html>`;

        try {
            const converted = htmlDocx.asBlob(fullContent);
            saveAs(converted, `${fileName}.docx`);
        } catch (error) {
            console.error("Export Error:", error);
            alert("Failed to create Word document.");
        }
    }

    return { export: exportToWord };
})();