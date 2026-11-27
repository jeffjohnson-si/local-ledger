// js/reports.js - Financial Statements Logic

function getAccountBalance(entries, accountCodes, type) {
    let total = 0;
    const range = getDateRangeForTab('report');
    
    entries.forEach(entry => {
        if (entry.date < range.start || entry.date > range.end) return;

        entry.lines.forEach(line => {
            if (accountCodes.includes(line.account)) {
                if (type === 'debit') {
                    if (line.type === 'debit') total += line.amount;
                    if (line.type === 'credit') total -= line.amount;
                } 
                if (type === 'credit') {
                    if (line.type === 'credit') total += line.amount;
                    if (line.type === 'debit') total -= line.amount;
                }
            }
        });
    });
    return total;
}

function downloadCSV(filename, rows) {
    let csvContent = "data:text/csv;charset=utf-8,";
    rows.forEach(function(rowArray) {
        let row = rowArray.join(",");
        csvContent += row + "\r\n";
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename + ".csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function printReport() { window.print(); }

async function renderProfitAndLoss() {
    const entries = await getAllJournalEntries();
    const container = document.getElementById('pl-content');
    
    const revenue = getAccountBalance(entries, ['400'], 'credit');
    const cogs = getAccountBalance(entries, ['500'], 'debit');
    const rent = getAccountBalance(entries, ['510'], 'debit');
    const wages = getAccountBalance(entries, ['520'], 'debit');
    const supplies = getAccountBalance(entries, ['530'], 'debit');
    const transport = getAccountBalance(entries, ['540'], 'debit');
    const utilities = getAccountBalance(entries, ['550'], 'debit');
    const totalExpenses = cogs + rent + wages + supplies + transport + utilities;
    const netProfit = revenue - totalExpenses;

    container.innerHTML = `
        <div class="report-section">
            <h4>Revenue</h4>
            <div class="report-line"><span>Sales Revenue</span><span>${formatCurrency(revenue)}</span></div>
            <div class="report-line total-line"><span>Total Revenue</span><span>${formatCurrency(revenue)}</span></div>
        </div>
        <div class="report-section">
            <h4>Expenses</h4>
            <div class="report-line"><span>Cost of Goods Sold</span><span>${formatCurrency(cogs)}</span></div>
            <div class="report-line"><span>Rent</span><span>${formatCurrency(rent)}</span></div>
            <div class="report-line"><span>Wages</span><span>${formatCurrency(wages)}</span></div>
            <div class="report-line"><span>Supplies</span><span>${formatCurrency(supplies)}</span></div>
            <div class="report-line"><span>Transport</span><span>${formatCurrency(transport)}</span></div>
            <div class="report-line"><span>Utilities</span><span>${formatCurrency(utilities)}</span></div>
            <div class="report-line total-line"><span>Total Expenses</span><span>${formatCurrency(totalExpenses)}</span></div>
        </div>
        <div class="report-final">
            <span>Net Profit</span>
            <span class="${netProfit >= 0 ? 'amount-income' : 'amount-expense'}">${formatCurrency(netProfit)}</span>
        </div>
    `;
}

async function renderBalanceSheet() {
    const entries = await getAllJournalEntries();
    const container = document.getElementById('bs-content');
    
    const cash = getAccountBalance(entries, ['100', '110'], 'debit'); 
    const ar = getAccountBalance(entries, ['120'], 'debit');
    const inventory = getAccountBalance(entries, ['130'], 'debit');
    const equipment = getAccountBalance(entries, ['140'], 'debit');
    const totalAssets = cash + ar + inventory + equipment;
    
    const ap = getAccountBalance(entries, ['200'], 'credit');
    const wagesPayable = getAccountBalance(entries, ['210'], 'credit');
    const totalLiabilities = ap + wagesPayable;
    
    const revenue = getAccountBalance(entries, ['400'], 'credit');
    const totalExpenses = getAccountBalance(entries, ['500','510','520','530','540','550','560'], 'debit');
    const netProfit = revenue - totalExpenses;
    
    const capital = getAccountBalance(entries, ['300'], 'credit');
    const drawings = getAccountBalance(entries, ['310'], 'debit');
    const retained = getAccountBalance(entries, ['320'], 'credit') + netProfit; 
    
    const totalEquity = capital - drawings + retained;
    const totalLiabAndEquity = totalLiabilities + totalEquity;
    const isBalanced = Math.abs(totalAssets - totalLiabAndEquity) < 0.01;

    container.innerHTML = `
        <div class="report-section">
            <h4>Assets</h4>
            <div class="report-line"><span>Cash & Bank</span><span>${formatCurrency(cash)}</span></div>
            <div class="report-line"><span>Accounts Receivable</span><span>${formatCurrency(ar)}</span></div>
            <div class="report-line"><span>Inventory</span><span>${formatCurrency(inventory)}</span></div>
            <div class="report-line"><span>Equipment</span><span>${formatCurrency(equipment)}</span></div>
            <div class="report-line total-line"><span>Total Assets</span><span>${formatCurrency(totalAssets)}</span></div>
        </div>
        <div class="report-section">
            <h4>Liabilities</h4>
            <div class="report-line"><span>Accounts Payable</span><span>${formatCurrency(ap)}</span></div>
            <div class="report-line"><span>Accrued Wages</span><span>${formatCurrency(wagesPayable)}</span></div>
            <div class="report-line total-line"><span>Total Liabilities</span><span>${formatCurrency(totalLiabilities)}</span></div>
        </div>
        <div class="report-section">
            <h4>Equity</h4>
            <div class="report-line"><span>Capital</span><span>${formatCurrency(capital)}</span></div>
            <div class="report-line"><span>Retained Earnings</span><span>${formatCurrency(retained)}</span></div>
            <div class="report-line"><span>Drawings</span><span>(${formatCurrency(drawings)})</span></div>
            <div class="report-line total-line"><span>Total Equity</span><span>${formatCurrency(totalEquity)}</span></div>
        </div>
        <div class="report-final ${isBalanced ? 'success' : 'error'}">
            <span>Liabilities + Equity</span>
            <span>${formatCurrency(totalLiabAndEquity)}</span>
        </div>
    `;
}

async function renderCashFlow() {
    const entries = await getAllJournalEntries();
    const container = document.getElementById('cf-content');
    const range = getDateRangeForTab('report');
    
    let netCashChange = 0;
    entries.forEach(entry => {
        if (entry.date < range.start || entry.date > range.end) return;
        entry.lines.forEach(line => {
            if (line.account === '100' || line.account === '110') {
                if (line.type === 'debit') netCashChange += line.amount;
                if (line.type === 'credit') netCashChange -= line.amount;
            }
        });
    });
    
    container.innerHTML = `
        <div class="report-section">
            <h4>Operating Activities</h4>
            <div class="report-line"><span>Net Cash from Operations</span><span>${formatCurrency(netCashChange)}</span></div>
        </div>
        <div class="report-section">
            <h4>Investing Activities</h4>
            <div class="report-line"><span>Net Cash from Investing</span><span>S$0.00</span></div>
        </div>
        <div class="report-section">
            <h4>Financing Activities</h4>
            <div class="report-line"><span>Net Cash from Financing</span><span>S$0.00</span></div>
        </div>
        <div class="report-final">
            <span>Net Change in Cash</span>
            <span class="${netCashChange >= 0 ? 'amount-income' : 'amount-expense'}">${formatCurrency(netCashChange)}</span>
        </div>
    `;
}
