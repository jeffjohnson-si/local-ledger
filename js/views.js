// js/views.js - Tab navigation and rendering

let activeTab = 'dashboard';
let selectedYear = null;
let selectedMonth = null;
let currentArchiveData = [];

function setupTabs() {
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');

            activeTab = tab.dataset.target;
            document.querySelectorAll('.tab-content').forEach(sec => sec.style.display = 'none');
            document.getElementById(activeTab).style.display = 'block';

            if (activeTab === 'journal-tab') renderJournal();
            if (activeTab === 'trial-balance-tab') renderTrialBalance();
            if (activeTab === 'invoices-tab') { renderInvoices(); renderAP(); }
            if (activeTab === 'inventory-tab') renderInventory();
            if (activeTab === 'payroll-tab') renderPayroll();
            if (activeTab === 'reports-tab') { renderProfitAndLoss(); renderBalanceSheet(); renderCashFlow(); }
            if (activeTab === 'bankrec-tab') renderBankRec();
            if (activeTab === 'tax-tab') renderTaxCenter();
            if (activeTab === 'records-tab') renderArchive();
        });
    });

    const subTabs = document.querySelectorAll('.sub-tab-btn');
    subTabs.forEach(subTab => {
        subTab.addEventListener('click', () => {
            subTabs.forEach(t => t.classList.remove('active'));
            subTab.classList.add('active');

            document.querySelectorAll('.sub-tab-content').forEach(sec => sec.style.display = 'none');
            document.getElementById(subTab.dataset.subtarget).style.display = 'block';
        });
    });
}

async function renderArchive() {
    const transactions = await getAllTransactions();
    const years = [...new Set(transactions.map(t => t.date.substring(0, 4)))].sort((a, b) => b - a);
    const yearsContainer = document.getElementById('years-container');
    yearsContainer.innerHTML = '';
    
    if (years.length === 0) { yearsContainer.innerHTML = '<p style="color: var(--text-muted);">No records found.</p>'; return; }

    years.forEach(year => {
        const btn = document.createElement('button');
        btn.textContent = year;
        btn.style.cssText = `padding: 10px 20px; font-size: 1.1rem; border-radius: 8px; border: 1px solid var(--border-color); cursor: pointer; background: ${selectedYear === year ? 'var(--primary-color)' : '#fff'}; color: ${selectedYear === year ? '#fff' : 'var(--text-main)'};`;
        btn.onclick = () => { selectedYear = year; selectedMonth = null; renderArchive(); };
        yearsContainer.appendChild(btn);
    });

    const monthsContainer = document.getElementById('months-container');
    monthsContainer.innerHTML = '';
    
    if (selectedYear) {
        monthsContainer.style.display = 'flex';
        const monthsInYear = [...new Set(transactions.filter(t => t.date.startsWith(selectedYear)).map(t => t.date.substring(0, 7)))].sort();
        
        monthsInYear.forEach(month => {
            const btn = document.createElement('button');
            const monthName = new Date(month + '-01').toLocaleString('en-US', { month: 'long' });
            btn.textContent = monthName;
            btn.style.cssText = `padding: 8px 16px; font-size: 1rem; border-radius: 6px; border: 1px solid var(--border-color); cursor: pointer; background: ${selectedMonth === month ? 'var(--primary-color)' : '#f9fafb'}; color: ${selectedMonth === month ? '#fff' : 'var(--text-main)'};`;
            btn.onclick = () => { selectedMonth = month; renderArchive(); };
            monthsContainer.appendChild(btn);
        });
    } else {
        monthsContainer.style.display = 'none';
    }

    const displayContainer = document.getElementById('records-display');
    
    if (selectedMonth) {
        displayContainer.style.display = 'block';
        const monthName = new Date(selectedMonth + '-01').toLocaleString('en-US', { month: 'long' });
        document.getElementById('records-title').textContent = `${monthName} ${selectedYear} Records`;
        
        const monthData = transactions.filter(t => t.date.startsWith(selectedMonth)).sort((a, b) => new Date(b.date) - new Date(a.date));
        currentArchiveData = monthData; 
        
        const tbody = document.getElementById('records-body');
        tbody.innerHTML = '';
        
        if (monthData.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">No records found for this month.</td></tr>';
            return;
        }

        monthData.forEach(t => {
            const sign = t.type === 'income' ? '+' : '-';
            const color = t.type === 'income' ? 'var(--income-color)' : 'var(--expense-color)';
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${escapeHtml(t.date)}</td><td>${escapeHtml(t.description)}</td><td>${escapeHtml(t.category)}</td><td style="text-align: right; font-weight: bold; color: ${color};">${sign} ${formatCurrency(t.amount)}</td>`;
            tbody.appendChild(tr);
        });
    } else {
        displayContainer.style.display = 'none';
    }
}

function downloadMonthCSV() {
    if (currentArchiveData.length === 0) return alert("No data to export.");
    let csvContent = "data:text/csv;charset=utf-8,Date,Description,Category,Amount,Type\r\n";
    currentArchiveData.forEach(t => {
        const escapeCsv = value => {
            let text = String(value ?? '');
            if (/^[=+\-@]/.test(text)) text = "'" + text;
            return `"${text.replace(/"/g, '""')}"`;
        };
        const row = [t.date, t.description, t.category, Number(t.amount).toFixed(2), t.type].map(escapeCsv).join(',');
        csvContent += row + "\r\n";
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Records_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

async function renderJournal() {
    const range = getDateRangeForTab('journal');
    const list = document.getElementById('journal-list');
    list.innerHTML = 'Loading...';
    const entries = await getAllJournalEntries();
    if (entries.length === 0) { list.innerHTML = '<p style="text-align:center; color:#888;">No journal entries yet.</p>'; return; }
    list.innerHTML = '';
    entries.filter(e => e.date >= range.start && e.date <= range.end).sort((a, b) => b.timestamp - a.timestamp).forEach(entry => {
        const div = document.createElement('div');
        div.className = 'journal-entry';
        let linesHtml = '';
        entry.lines.forEach(line => {
            const account = CHART_OF_ACCOUNTS.find(a => a.code === line.account);
            const accountName = account ? account.name : 'Unknown';
            const isDr = line.type === 'debit';
            linesHtml += `<div class="journal-line"><span class="indent">${isDr ? accountName : ''}</span><span class="amount">${isDr ? formatCurrency(line.amount) : ''}</span><span class="indent">${!isDr ? accountName : ''}</span><span class="amount">${!isDr ? formatCurrency(line.amount) : ''}</span></div>`;
        });
        div.innerHTML = `<div class="journal-header"><strong>${escapeHtml(entry.description)}</strong><span>${escapeHtml(entry.date)}</span></div><div class="journal-table"><div class="journal-line header"><span>Account</span><span>Debit</span><span>Account</span><span>Credit</span></div>${linesHtml}</div>`;
        list.appendChild(div);
    });
}

async function renderTrialBalance() {
    const range = getDateRangeForTab('tb');
    const tbody = document.getElementById('trial-balance-body');
    tbody.innerHTML = '<tr><td colspan="3" style="text-align:center;">Loading...</td></tr>';
    const entries = await getAllJournalEntries();
    const balances = {};
    CHART_OF_ACCOUNTS.forEach(acc => { balances[acc.code] = { code: acc.code, name: acc.name, debit: 0, credit: 0 }; });
    
    entries.forEach(entry => {
        if (entry.date < range.start || entry.date > range.end) return; 
        entry.lines.forEach(line => { if (balances[line.account]) { if (line.type === 'debit') balances[line.account].debit += line.amount; if (line.type === 'credit') balances[line.account].credit += line.amount; } }); 
    });

    tbody.innerHTML = '';
    let totalDr = 0; let totalCr = 0;
    Object.values(balances).forEach(b => {
        if (b.debit === 0 && b.credit === 0) return;
        let netDr = 0; let netCr = 0;
        const diff = b.debit - b.credit;
        if (diff > 0) netDr = diff;
        if (diff < 0) netCr = Math.abs(diff);
        totalDr += netDr; totalCr += netCr;
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${b.code} - ${b.name}</td><td class="dr-col">${netDr > 0 ? formatCurrency(netDr) : '-'}</td><td class="cr-col">${netCr > 0 ? formatCurrency(netCr) : '-'}</td>`;
        tbody.appendChild(tr);
    });
    const trTotal = document.createElement('tr');
    trTotal.className = 'total-row';
    trTotal.innerHTML = `<td><strong>Totals</strong></td><td class="dr-col"><strong>${formatCurrency(totalDr)}</strong></td><td class="cr-col"><strong>${formatCurrency(totalCr)}</strong></td>`;
    tbody.appendChild(trTotal);
    
    const checkMsg = document.getElementById('tb-check');
    const svgCheck = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: text-bottom; margin-right: 5px;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
    const svgX = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: text-bottom; margin-right: 5px;"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>`;

    if (Math.abs(totalDr - totalCr) < 0.01) { checkMsg.innerHTML = `${svgCheck} <strong>Balanced:</strong> Dr = Cr`; checkMsg.className = 'tb-check success'; }
    else { checkMsg.innerHTML = `${svgX} <strong>Error:</strong> Out of balance by ${formatCurrency(Math.abs(totalDr - totalCr))}`; checkMsg.className = 'tb-check error'; }
}

// --- NEW: Invoice & Modal Logic ---
async function renderInvoices() {
    const invoices = await getAllInvoices();
    const tbody = document.getElementById('ar-body');
    tbody.innerHTML = '';
    const unpaid = invoices.filter(inv => inv.status === 'Unpaid');
    if (unpaid.length === 0) { tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#888;">No outstanding invoices.</td></tr>'; return; }
    unpaid.forEach(inv => {
        const aging = getAgingBucket(inv.date);
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${escapeHtml(inv.invoiceNo)}</td><td>${escapeHtml(inv.customer)}</td><td>${escapeHtml(aging)}</td>
            <td style="text-align: right;">${formatCurrency(inv.total)}</td>
            <td style="text-align: center; display: flex; gap: 5px; justify-content: center;">
                <button onclick="openInvoiceModal(${inv.id})" style="padding: 5px 10px; font-size: 0.8rem; background-color: #4b5563;">Print</button>
                <button onclick="markInvoicePaid(${inv.id})" style="padding: 5px 10px; font-size: 0.8rem; background-color: var(--primary-color);">Mark Paid</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

let currentModalInvoice = null;

async function openInvoiceModal(id) {
    const invoices = await getAllInvoices();
    const inv = invoices.find(i => i.id === id);
    if (!inv) return;
    
    currentModalInvoice = inv;
    
    const businessName = await getSetting('businessName') || 'Local Ledger';
    document.getElementById('modal-business-name').textContent = businessName;
    document.getElementById('modal-customer').textContent = inv.customer;
    document.getElementById('modal-date').textContent = inv.date;
    document.getElementById('modal-inv-no').textContent = inv.invoiceNo;
    
    const itemsBody = document.getElementById('modal-items');
    itemsBody.innerHTML = '';
    inv.lines.forEach(line => {
        const tr = document.createElement('tr');
        tr.style.borderBottom = '1px solid #eee';
        tr.innerHTML = `
            <td style="padding: 10px 0;">${escapeHtml(line.item)}</td>
            <td style="text-align: center; padding: 10px 0;">${line.qty}</td>
            <td style="text-align: right; padding: 10px 0;">${formatCurrency(line.price)}</td>
            <td style="text-align: right; padding: 10px 0;">${formatCurrency(line.qty * line.price)}</td>
        `;
        itemsBody.appendChild(tr);
    });
    
    document.getElementById('modal-subtotal').textContent = formatCurrency(inv.total);
    document.getElementById('modal-total').textContent = formatCurrency(inv.total);
    
    document.getElementById('invoice-modal').style.display = 'flex';
}

function closeInvoiceModal() {
    document.getElementById('invoice-modal').style.display = 'none';
}

function printInvoiceModal() {
    window.print();
}

async function markInvoicePaid(id) {
    const invoices = await getAllInvoices();
    const inv = invoices.find(i => i.id === id);
    if (!inv) return;
    if (await isPeriodClosed(inv.date)) {
        alert("❌ This invoice belongs to a closed period.");
        return;
    }
    await updateInvoice(id, { status: 'Paid' });
    await addJournalEntry({
        date: inv.date,
        description: `Payment received - ${inv.invoiceNo}`,
        timestamp: Date.now(),
        lines: [
            { account: '100', type: 'debit', amount: inv.total, description: 'Cash received' },
            { account: '120', type: 'credit', amount: inv.total, description: 'Accounts receivable settled' }
        ]
    });
    await renderInvoices();
}

async function renderAP() {
    const bills = await getAllSupplierBills();
    const tbody = document.getElementById('ap-body');
    tbody.innerHTML = '';
    const unpaid = bills.filter(b => b.status === 'Unpaid');
    if (unpaid.length === 0) { tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; color:#888;">No outstanding bills.</td></tr>'; return; }
    unpaid.forEach(bill => {
        const aging = getAgingBucket(bill.date);
        const tr = document.createElement('tr');
        tr.innerHTML = `<td>${escapeHtml(bill.supplier)}</td><td>${escapeHtml(bill.description)}</td><td>${escapeHtml(aging)}</td><td style="text-align: right;">${formatCurrency(bill.amount)}</td><td style="text-align: center;"><button onclick="markBillPaid(${bill.id})" style="padding: 5px 10px; font-size: 0.8rem; background-color: var(--primary-color);">Mark Paid</button></td>`;
        tbody.appendChild(tr);
    });
}
async function markBillPaid(id) {
    const bills = await getAllSupplierBills();
    const bill = bills.find(b => b.id === id);
    if (!bill) return;
    if (await isPeriodClosed(bill.date)) {
        alert("❌ This bill belongs to a closed period.");
        return;
    }
    await updateSupplierBill(id, { status: 'Paid' });
    await addJournalEntry({
        date: bill.date,
        description: `Bill paid - ${bill.supplier}`,
        timestamp: Date.now(),
        lines: [
            { account: '200', type: 'debit', amount: bill.amount, description: 'Accounts payable settled' },
            { account: '100', type: 'credit', amount: bill.amount, description: 'Cash paid' }
        ]
    });
    await renderAP();
}
