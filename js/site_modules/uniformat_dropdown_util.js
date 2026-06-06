/**
 * UniFormat Dropdown Utility
 * Provides a searchable, custom-styled dropdown for UniFormat selection.
 */

export const UniFormatDropdownUtil = {
    /**
     * Creates a custom dropdown in the specified container.
     */
    create: (container, options) => {
          // Add validation
    if (!container) {
        console.error('UniFormatDropdownUtil.create: container is null or undefined');
        return null;
    }
        const {
            items = [],
            highlightCodes = new Set(),
            onSelect = null,
            selectedValue = '',
            highlightMode = true,
            placeholder = 'Select item...'
        } = options;

        container.innerHTML = '';
        container.classList.add('custom-dropdown-container');

        const selectedItem = items.find(u => u.code === selectedValue);
        const displayLabel = selectedItem ? `[${selectedItem.code}] ${selectedItem.title}` : placeholder;

        const input = document.createElement('div');
        input.className = 'custom-dropdown-input';
        input.innerHTML = `
            <span class="selected-text" title="${displayLabel}">${displayLabel}</span>
            <span class="arrow"></span>
        `;
        container.appendChild(input);

        const menu = document.createElement('div');
        menu.className = 'custom-dropdown-menu';
        menu.innerHTML = `
            <input type="text" class="custom-dropdown-filter" placeholder="Search...">
            <div class="custom-dropdown-options"></div>
        `;
        container.appendChild(menu);

        const filterInput = menu.querySelector('.custom-dropdown-filter');
        const optionsList = menu.querySelector('.custom-dropdown-options');

        const renderItems = (filter = '') => {
            optionsList.innerHTML = '';
            const filtered = items.filter(u => {
                const txt = `[${u.code}] ${u.title}`.toLowerCase();
                return txt.includes(filter.toLowerCase());
            });
            
            filterInput.placeholder = filter ? `Search... (${filtered.length} found)` : `Search... (${filtered.length} items)`;

            filtered.forEach(u => {
                const div = document.createElement('div');
                div.className = 'custom-dropdown-option';
                if (u.code === selectedValue) div.classList.add('selected');
                
                // Apply highlight if code is in BIM model
                if (highlightMode && highlightCodes.has(u.code)) {
                    div.classList.add('custom-dropdown-highlight');
                }

                div.textContent = `[${u.code}] ${u.title}`;
                div.title = u.title;
                div.onclick = (e) => {
                    e.stopPropagation();
                    if (onSelect) onSelect(u.code);
                    container.classList.remove('active');
                };
                optionsList.appendChild(div);
            });

            if (filtered.length === 0) {
                const noResults = document.createElement('div');
                noResults.className = 'custom-dropdown-option';
                noResults.style.color = '#94a3b8';
                noResults.style.cursor = 'default';
                noResults.textContent = 'No results found';
                optionsList.appendChild(noResults);
            }
        };

        input.onclick = (e) => {
            e.stopPropagation();
            const isActive = container.classList.contains('active');
            
            // Close all other dropdowns
            document.querySelectorAll('.custom-dropdown-container').forEach(c => {
                if (c !== container) c.classList.remove('active');
            });

            container.classList.toggle('active');
            if (!isActive) {
                renderItems('');
                filterInput.value = '';
                filterInput.focus();
            }
        };

        filterInput.onkeyup = (e) => {
            e.stopPropagation();
            renderItems(filterInput.value);
        };

        filterInput.onclick = (e) => e.stopPropagation();

        // Global click handler to close menu
        const closeMenu = (e) => {
            if (!container.contains(e.target)) {
                container.classList.remove('active');
            }
        };

        window.removeEventListener('click', closeMenu);
        window.addEventListener('click', closeMenu);

        return {
            updateSelected: (val) => {
                const newItem = items.find(u => u.code === val);
                const label = newItem ? `[${newItem.code}] ${newItem.title}` : placeholder;
                input.querySelector('.selected-text').textContent = label;
                input.querySelector('.selected-text').title = label;
            }
        };
    }
};
