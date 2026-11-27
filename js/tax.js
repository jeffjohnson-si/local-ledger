// js/tax.js - Tax Center logic

async function renderTaxCenter() {
    const entries = await getAllJournalEntries();
    const range = getDateRangeForTab('tax');
    
    let totalRevenue = 0;
    let totalExpenses = 0;
    
    entries.forEach(entry => {
        if (entry.date < range.start || entry.date > range.end) return;
        entry.lines.forEach(line => {
            if (line.account === '400') totalRevenue += line.amount; 
            if (['500','510','520','530','540','550','560'].includes(line.account)) {
                totalExpenses += line.amount;
            }
        });
    });

    const SAMPLE_TAX_RATE = 0.15; 
    const sampleTaxDue = Math.max(0, (totalRevenue - totalExpenses) * SAMPLE_TAX_RATE);

    const svgAlert = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink: 0;"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`;
    const svgBox = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="margin-right: 10px; color: var(--text-muted);"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect></svg>`;

    const container = document.getElementById('tax-content');
    container.innerHTML = `
        <div style="background-color: #fffbeb; color: #b45309; padding: 20px; border-radius: 8px; margin-bottom: 30px; border: 1px solid #fde68a; display: flex; align-items: flex-start; gap: 15px;">
            ${svgAlert}
            <div>
                <strong style="display: block; margin-bottom: 5px;">EXAMPLE DATA ONLY</strong> 
                Official IRIS/IRD rules, rates, thresholds, forms and deadlines must be verified with the Inland Revenue Department before filing. Never file from these estimates.
            </div>
        </div>

        <div class="summary-cards" style="margin-bottom: 30px;">
            <div class="card">
                <h3>Sales Collected</h3>
                <p style="color: var(--primary-color); font-size: 1.5rem;">${formatCurrency(totalRevenue)}</p>
            </div>
            <div class="card">
                <h3>Deductible Expenses</h3>
                <p style="color: var(--expense-color); font-size: 1.5rem;">${formatCurrency(totalExpenses)}</p>
            </div>
            <div class="card" style="border: 2px solid var(--primary-color);">
                <h3>Tax-Due Estimate (15%)</h3>
                <p style="color: var(--text-main); font-size: 1.5rem; font-weight: bold;">${formatCurrency(sampleTaxDue)}</p>
                <small style="color: var(--text-muted);">Based on estimated net profit</small>
            </div>
        </div>

        <h3 style="margin-top: 30px;">Filing Checklist</h3>
        <ul style="list-style-type: none; padding: 0; margin: 0;">
            <li style="padding: 15px; border-bottom: 1px solid var(--border-color); display: flex; align-items: center;">${svgBox} Register for TFN (Tax File Number)</li>
            <li style="padding: 15px; border-bottom: 1px solid var(--border-color); display: flex; align-items: center;">${svgBox} Keep a daily record of sales and expenses</li>
            <li style="padding: 15px; border-bottom: 1px solid var(--border-color); display: flex; align-items: center;">${svgBox} Reconcile bank accounts monthly</li>
            <li style="padding: 15px; border-bottom: 1px solid var(--border-color); display: flex; align-items: center;">${svgBox} Review deductible business expenses</li>
            <li style="padding: 15px; border-bottom: 1px solid var(--border-color); display: flex; align-items: center;">${svgBox} Prepare and submit tax return</li>
            <li style="padding: 15px; border-bottom: 1px solid var(--border-color); display: flex; align-items: center;">${svgBox} Keep records for the required period</li>
        </ul>
    `;
}
