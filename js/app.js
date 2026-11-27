// js/app.js
let currentTransactions = [];

document.addEventListener('DOMContentLoaded', async () => {
    await initDB();
    await loadBusinessName();
    populateAllFilters();
    populateDateForms();
    setupEventListeners();
    setupBackupRestore();
    setupKeyboardShortcuts();
    setupTabs();
    await loadTransactions();
    await renderClosedPeriods();

    // Wire up all View Type filter listeners
    const tabsWithFilters = ['dash', 'journal', 'tb', 'report', 'bankrec', 'tax'];
    tabsWithFilters.forEach(prefix => {
        const viewSelect = document.getElementById(`${prefix}-view-type`);
        if (viewSelect) {
            viewSelect.addEventListener('change', (e) => {
                const monthSelect = document.getElementById(`${prefix}-month-filter`);
                const yearSelect = document.getElementById(`${prefix}-year-filter`);
                
                if (e.target.value === 'year' || e.target.value === 'all') {
                    monthSelect.style.display = 'none';
                } else {
                    monthSelect.style.display = 'block';
                }
                
                if (e.target.value === 'all') {
                    yearSelect.style.display = 'none';
                } else {
                    yearSelect.style.display = 'block';
                }

                triggerTabRefresh(prefix);
            });
        }

        const mSelect = document.getElementById(`${prefix}-month-filter`);
        const ySelect = document.getElementById(`${prefix}-year-filter`);
        if (mSelect && ySelect) {
            mSelect.addEventListener('change', () => triggerTabRefresh(prefix));
            ySelect.addEventListener('change', () => triggerTabRefresh(prefix));
        }
    });
});

function triggerTabRefresh(prefix) {
    if (prefix === 'dash') loadTransactions();
    if (prefix === 'journal') renderJournal();
    if (prefix === 'tb') renderTrialBalance();
    if (prefix === 'report') { renderProfitAndLoss(); renderBalanceSheet(); renderCashFlow(); }
    if (prefix === 'bankrec') renderBankRec();
    if (prefix === 'tax') renderTaxCenter();
}

function populateAllFilters() {
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const currentYear = new Date().getFullYear();
    const prefixes = ['dash', 'journal', 'tb', 'report', 'bankrec', 'tax', 'period-close'];
    
    prefixes.forEach(prefix => {
        const mSelect = document.getElementById(`${prefix}-month-filter`);
        const ySelect = document.getElementById(`${prefix}-year-filter`);
        if (!mSelect || !ySelect) return;

        months.forEach((m, i) => {
            const val = String(i + 1).padStart(2, '0');
            mSelect.innerHTML += `<option value="${val}">${m}</option>`;
        });
        for (let y = currentYear + 2; y >= currentYear - 5; y--) {
            ySelect.innerHTML += `<option value="${y}">${y}</option>`;
        }
        
        mSelect.value = String(new Date().getMonth() + 1).padStart(2, '0');
        ySelect.value = currentYear;
    });
}

function populateDateForms() {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const currentYear = new Date().getFullYear();
    const forms = ['sale', 'expense', 'inv', 'ap'];

    forms.forEach(form => {
        const daySelect = document.getElementById(`${form}-date-day`);
        const monthSelect = document.getElementById(`${form}-date-month`);
        const yearSelect = document.getElementById(`${form}-date-year`);
        if (!daySelect || !monthSelect || !yearSelect) return;

        for (let d = 1; d <= 31; d++) daySelect.innerHTML += `<option value="${String(d).padStart(2, '0')}">${d}</option>`;
        months.forEach((m, i) => monthSelect.innerHTML += `<option value="${String(i + 1).padStart(2, '0')}">${m}</option>`);
        for (let y = currentYear + 2; y >= currentYear - 5; y--) yearSelect.innerHTML += `<option value="${y}">${y}</option>`;

        daySelect.value = String(new Date().getDate()).padStart(2, '0');
        monthSelect.value = String(new Date().getMonth() + 1).padStart(2, '0');
        yearSelect.value = currentYear;
    });
}

function getFormDate(formPrefix) {
    const d = document.getElementById(`${formPrefix}-date-day`).value;
    const m = document.getElementById(`${formPrefix}-date-month`).value;
    const y = document.getElementById(`${formPrefix}-date-year`).value;
    return `${y}-${m}-${d}`;
}

function resetFormDate(formPrefix) {
    const d = document.getElementById(`${formPrefix}-date-day`);
    const m = document.getElementById(`${formPrefix}-date-month`);
    const y = document.getElementById(`${formPrefix}-date-year`);
    if (d) d.value = String(new Date().getDate()).padStart(2, '0');
    if (m) m.value = String(new Date().getMonth() + 1).padStart(2, '0');
    if (y) y.value = new Date().getFullYear();
}

function getDateRangeForTab(prefix) {
    const type = document.getElementById(`${prefix}-view-type`).value;
    const month = document.getElementById(`${prefix}-month-filter`).value;
    const year = document.getElementById(`${prefix}-year-filter`).value;

    if (type === 'all') return { start: '0000-00-00', end: '9999-99-99' };
    if (type === 'year') return { start: `${year}-01-01`, end: `${year}-12-31` };
    if (type === 'month') return { start: `${year}-${month}-01`, end: `${year}-${month}-31` };
    
    if (type === 'quarter') {
        const q = Math.ceil(parseInt(month) / 3);
        const startMonth = String((q - 1) * 3 + 1).padStart(2, '0');
        const endMonth = String(q * 3).padStart(2, '0');
        return { start: `${year}-${startMonth}-01`, end: `${year}-${endMonth}-31` };
    }
    return { start: `${year}-${month}-01`, end: `${year}-${month}-31` }; 
}

async function isPeriodClosed(dateStr) {
    const month = dateStr.substring(0, 7);
    const closed = await getClosedPeriods();
    return closed.some(p => p.month === month);
}

async function loadBusinessName() {
    const name = await getSetting('businessName');
    if (name) document.getElementById('header-title').textContent = name;
}

function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); document.getElementById('search-input').focus(); }
        if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); const activeForm = document.querySelector('.tab-content:not([style*="display: none"]) form'); if (activeForm) activeForm.requestSubmit(); }
        if (e.key.toLowerCase() === 'n' && document.activeElement.tagName !== 'INPUT') { document.getElementById('sale-desc').focus(); }
        if (e.key.toLowerCase() === 'e' && document.activeElement.tagName !== 'INPUT') { document.getElementById('expense-desc').focus(); }
    });
}

function setupEventListeners() {
    document.getElementById('sale-form').addEventListener('submit', (e) => handleFormSubmit(e, 'income'));
    document.getElementById('expense-form').addEventListener('submit', (e) => handleFormSubmit(e, 'expense'));
    document.getElementById('invoice-form').addEventListener('submit', handleInvoiceSubmit);
    document.getElementById('ap-form').addEventListener('submit', handleAPSubmit);
    document.getElementById('inv-item-form').addEventListener('submit', handleInventorySubmit);
    document.getElementById('payroll-form').addEventListener('submit', handlePayrollSubmit);

    document.getElementById('chat-submit').addEventListener('click', handleChatSubmit);
    document.getElementById('chat-input').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleChatSubmit();
    });
}

async function handlePayrollSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('emp-name').value;
    const role = document.getElementById('emp-role').value;
    const hours = parseFloat(document.getElementById('emp-hours').value);
    const rate = parseFloat(document.getElementById('emp-rate').value);
    const employee = { name, role, hours, rate, timestamp: Date.now() };
    await addEmployee(employee);
    e.target.reset();
    document.getElementById('emp-hours').value = '40';
    document.getElementById('emp-rate').value = '12.00';
    await renderPayroll();
}

async function handleInventorySubmit(e) {
    e.preventDefault();
    const name = document.getElementById('item-name').value;
    const qty = parseFloat(document.getElementById('item-qty').value);
    const cost = parseFloat(document.getElementById('item-cost').value);
    const reorderPoint = parseFloat(document.getElementById('item-reorder').value);
    const item = { name, qty, cost, reorderPoint, timestamp: Date.now() };
    await addInventoryItem(item);
    e.target.reset();
    document.getElementById('item-qty').value = '0';
    document.getElementById('item-reorder').value = '5';
    await renderInventory();
}

async function handleInvoiceSubmit(e) {
    e.preventDefault();
    const date = getFormDate('inv');
    if (await isPeriodClosed(date)) { alert("❌ This month is closed. You cannot create invoices in a locked period."); return; }

    const customer = document.getElementById('inv-customer').value;
    const item = document.getElementById('inv-item').value;
    const qty = parseFloat(document.getElementById('inv-qty').value);
    const price = parseFloat(document.getElementById('inv-price').value);
    const existingInvoices = await getAllInvoices();
    const invoiceNo = generateInvoiceNumber(existingInvoices);
    const total = qty * price;
    const invoice = { invoiceNo, customer, date, status: 'Unpaid', lines: [{ item, qty, price }], total, timestamp: Date.now() };
    await addInvoice(invoice);
    e.target.reset();
    document.getElementById('inv-qty').value = '1';
    resetFormDate('inv');
    alert(`Invoice ${invoiceNo} created for ${formatCurrency(total)}`);
    renderInvoices();
}

async function handleAPSubmit(e) {
    e.preventDefault();
    const date = getFormDate('ap');
    if (await isPeriodClosed(date)) { alert("❌ This month is closed. You cannot enter bills in a locked period."); return; }

    const supplier = document.getElementById('ap-supplier').value;
    const description = document.getElementById('ap-desc').value;
    const amount = parseFloat(document.getElementById('ap-amount').value);
    const bill = { supplier, description, amount, date, status: 'Unpaid', timestamp: Date.now() };
    await addSupplierBill(bill);
    e.target.reset();
    resetFormDate('ap');
    renderAP();
}

async function saveTransactionWithJournal(transaction) {
    if (await isPeriodClosed(transaction.date)) {
        alert(`❌ Cannot save: The month ${transaction.date.substring(0,7)} is closed. Please reopen it in Settings to make changes.`);
        return;
    }
    await addTransaction(transaction);
    const journalEntry = createJournalEntry(transaction);
    if (journalEntry) await addJournalEntry(journalEntry);
}

async function handleChatSubmit() {
    const input = document.getElementById('chat-input');
    const feedback = document.getElementById('chat-feedback');
    const text = input.value.trim();
    if (!text) return;
    const parsed = parseText(text);
    if (!parsed.isValid) { feedback.textContent = "Could not understand. Please include a valid amount."; feedback.className = 'chat-feedback feedback-error'; return; }
    const transaction = { type: parsed.type, description: parsed.description, category: parsed.category, amount: parsed.amount, date: parsed.date, timestamp: Date.now() };
    
    if (await isPeriodClosed(transaction.date)) { feedback.textContent = `❌ Cannot save: The month ${transaction.date.substring(0,7)} is closed.`; feedback.className = 'chat-feedback feedback-error'; return; }

    await saveTransactionWithJournal(transaction);
    const actionLabel = parsed.type === 'income' ? 'Income' : 'Expense';
    feedback.innerHTML = `Logged as ${actionLabel} · ${parsed.category} · ${formatCurrency(parsed.amount)}`;
    feedback.className = 'chat-feedback feedback-success';
    input.value = '';
    await loadTransactions();
}

async function handleFormSubmit(e, type) {
    e.preventDefault();
    const isSale = type === 'income';
    const desc = document.getElementById(isSale ? 'sale-desc' : 'expense-desc').value;
    const category = document.getElementById(isSale ? 'sale-category' : 'expense-category').value;
    const amount = parseFloat(document.getElementById(isSale ? 'sale-amount' : 'expense-amount').value);
    const date = getFormDate(isSale ? 'sale' : 'expense');

    if (await isPeriodClosed(date)) { alert(`❌ Cannot save: The month ${date.substring(0,7)} is closed.`); return; }

    const transaction = { type: type, description: desc, category: category, amount: amount, date: date, timestamp: Date.now() };
    await saveTransactionWithJournal(transaction);
    e.target.reset();
    resetFormDate(isSale ? 'sale' : 'expense');
    await loadTransactions();
}

async function loadTransactions() {
    const allTransactions = await getAllTransactions();
    const range = getDateRangeForTab('dash');
    
    currentTransactions = allTransactions.filter(t => t.date >= range.start && t.date <= range.end);
    
    renderTransactions();
    updateTotals();
}

function updateTotals() {
    let income = 0;
    let expense = 0;
    currentTransactions.forEach(t => {
        if (t.type === 'income') income += t.amount;
        if (t.type === 'expense') expense += t.amount;
    });
    
    document.getElementById('total-income').textContent = formatCurrency(income);
    document.getElementById('total-expense').textContent = formatCurrency(expense);
    document.getElementById('net-profit').textContent = formatCurrency(income - expense);

    // Chart calculation
    const maxVal = Math.max(income, expense, 1); // Avoid division by zero
    const chartMaxHeight = 200; // Max height in pixels
    
    const incomeBar = document.getElementById('chart-income-bar');
    const expenseBar = document.getElementById('chart-expense-bar');

    if (incomeBar && expenseBar) {
        incomeBar.style.height = `${(income / maxVal) * chartMaxHeight}px`;
        expenseBar.style.height = `${(expense / maxVal) * chartMaxHeight}px`;
    }
}

function formatCurrency(amount) {
    return 'S$' + amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
}

function renderTransactions() {
    const list = document.getElementById('transaction-list');
    list.innerHTML = '';
    if (currentTransactions.length === 0) {
        list.innerHTML = '<li style="justify-content: center; color: #888;">No transactions for this period.</li>';
        return;
    }
    currentTransactions.sort((a, b) => b.timestamp - a.timestamp).forEach(t => {
        const li = document.createElement('li');
        const amountClass = t.type === 'income' ? 'amount-income' : 'amount-expense';
        const sign = t.type === 'income' ? '+' : '-';
        li.innerHTML = `
            <div>
                <strong>${t.description}</strong><br>
                <small>${t.category} · ${t.date}</small>
            </div>
            <div class="${amountClass}">${sign} ${formatCurrency(t.amount)}</div>
        `;
        list.appendChild(li);
    });
}
