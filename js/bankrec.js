// js/bankrec.js - Bank Reconciliation Logic

async function renderBankRec() {
    const entries = await getAllJournalEntries();
    const range = getDateRangeForTab('bankrec');
    
    // 1. Calculate Book Balance (Cash on Hand - Account 100)
    let bookBalance = 0;
    entries.forEach(entry => {
        if (entry.date < range.start || entry.date > range.end) return;
        entry.lines.forEach(line => {
            if (line.account === '100') {
                if (line.type === 'debit') bookBalance += line.amount;
                if (line.type === 'credit') bookBalance -= line.amount;
            }
        });
    });

    // 2. Simulate a "Bank Statement"
    const bankFee = 15.00; 
    const statementBalance = bookBalance - bankFee; 

    const container = document.getElementById('bank-rec-content');
    container.innerHTML = `
        <div class="report-section">
            <h4>Cash Book (Internal)</h4>
            <div class="report-line"><span>Balance per Books</span><span>${formatCurrency(bookBalance)}</span></div>
        </div>
        
        <div class="report-section">
            <h4>Bank Statement (External)</h4>
            <div class="report-line"><span>Balance per Bank</span><span>${formatCurrency(statementBalance)}</span></div>
            <div class="report-line"><span>Less: Unpresented Cheques</span><span>S$0.00</span></div>
            <div class="report-line"><span>Add: Deposits in Transit</span><span>S$0.00</span></div>
        </div>

        <div class="report-section" style="background: #fff3cd; padding: 20px; border-radius: 8px; border: 1px solid #ffeeba;">
            <h4 style="border-bottom: none; color: #856404; display: flex; align-items: center; gap: 8px;">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
                Discrepancy Found
            </h4>
            <p style="margin: 5px 0; font-size: 0.95rem;">The bank statement is lower than your books by <strong>${formatCurrency(bankFee)}</strong>. This is likely an unrecorded bank fee.</p>
            <button onclick="recordBankFee(${bankFee})" style="margin-top: 15px; padding: 10px 20px; font-size: 0.9rem;">Record S$${bankFee.toFixed(2)} Bank Fee</button>
        </div>

        <div class="report-final" id="recon-status">
            <span>Status</span>
            <span class="amount-expense">Unreconciled</span>
        </div>
    `;
}

async function recordBankFee(amount) {
    const date = new Date().toISOString().split('T')[0];
    if (await isPeriodClosed(date)) {
        alert("❌ Cannot record a bank fee in a closed period.");
        return;
    }
    const transaction = {
        type: 'expense', description: 'Bank Fee', category: 'Bank Fees', amount: amount,
        date, timestamp: Date.now()
    };
    await addTransaction(transaction);
    
    const entry = {
        date: transaction.date, description: transaction.description, timestamp: transaction.timestamp,
        lines: [ { account: '560', type: 'debit', amount: amount }, { account: '100', type: 'credit', amount: amount } ]
    };
    await addJournalEntry(entry);

    await renderBankRec();
    
    const statusBox = document.getElementById('recon-status');
    const svgCheck = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align: text-bottom; margin-right: 5px;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`;
    
    statusBox.innerHTML = `<span>Status</span><span class="amount-income" style="display:flex; align-items:center;">${svgCheck} Reconciled</span>`;
    
    const container = document.getElementById('bank-rec-content');
    container.innerHTML += `
        <div class="report-section" style="margin-top: 20px; text-align: center; color: var(--income-color);">
            <strong>Books adjusted successfully.</strong><br>
            The Bank Fee has been recorded as an expense, bringing the Cash Book balance down to match the bank statement.
        </div>
    `;
}
