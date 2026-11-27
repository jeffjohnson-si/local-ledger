// js/inventory.js - Inventory logic

async function renderInventory() {
    const items = await getAllInventory();
    const tbody = document.getElementById('inv-body');
    const totalValueEl = document.getElementById('total-inv-value');
    
    tbody.innerHTML = '';
    let totalValue = 0;

    if (items.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#888;">No items in stock.</td></tr>';
        totalValueEl.textContent = 'S$0.00';
        return;
    }

    const svgAlert = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 4px; vertical-align: text-bottom;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;

    items.forEach(item => {
        const itemValue = item.qty * item.cost;
        totalValue += itemValue;
        
        const isLowStock = item.qty <= item.reorderPoint;
        const tr = document.createElement('tr');
        
        tr.innerHTML = `
            <td>${escapeHtml(item.name)}</td>
            <td style="text-align: center;">
                ${item.qty} 
                ${isLowStock ? `<span style="color: white; background-color: var(--expense-color); padding: 2px 8px; border-radius: 12px; font-size: 0.75rem; margin-left: 8px; font-weight: bold; display: inline-flex; align-items: center;">${svgAlert} LOW</span>` : ''}
            </td>
            <td style="text-align: right;">${formatCurrency(item.cost)}</td>
            <td style="text-align: right;">${formatCurrency(itemValue)}</td>
            <td style="text-align: center;">${item.reorderPoint}</td>
            <td style="text-align: center;">
                <button onclick="adjustStock(${item.id}, 1)" style="padding: 5px 10px; font-size: 0.8rem; background-color: var(--primary-color); margin-right: 5px;">+1</button>
                <button onclick="adjustStock(${item.id}, -1)" style="padding: 5px 10px; font-size: 0.8rem; background-color: var(--expense-color);">-1</button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    totalValueEl.textContent = formatCurrency(totalValue);
}

async function adjustStock(id, change) {
    const items = await getAllInventory();
    const item = items.find(i => i.id === id);
    if (!item) return;

    const newQty = item.qty + change;
    if (newQty < 0) return alert("Cannot reduce stock below zero!");

    await updateInventoryItem(id, { qty: newQty });
    await renderInventory();
}
