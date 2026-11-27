// js/journal.js - Double-entry logic

// This function turns a simple transaction into balanced journal lines
function createJournalEntry(transaction) {
    let lines = [];
    const amount = transaction.amount;

    if (transaction.type === 'income') {
        // INCOME: Dr Cash on Hand, Cr Sales
        lines.push({ account: '100', type: 'debit', amount: amount, description: transaction.description });
        lines.push({ account: '400', type: 'credit', amount: amount, description: transaction.description });
    } else if (transaction.type === 'expense') {
        // EXPENSE: Dr [Expense Account], Cr Cash on Hand
        // We map the category to the correct expense account code
        let expenseCode = '530'; // Default to Supplies
        if (transaction.category === 'Rent') expenseCode = '510';
        if (transaction.category === 'Transport') expenseCode = '540';
        if (transaction.category === 'Utilities') expenseCode = '550';

        lines.push({ account: expenseCode, type: 'debit', amount: amount, description: transaction.description });
        lines.push({ account: '100', type: 'credit', amount: amount, description: transaction.description });
    }

    // Verify the entry balances (Dr total == Cr total)
    const debitTotal = lines.filter(l => l.type === 'debit').reduce((sum, l) => sum + l.amount, 0);
    const creditTotal = lines.filter(l => l.type === 'credit').reduce((sum, l) => sum + l.amount, 0);

    if (Math.abs(debitTotal - creditTotal) > 0.001) {
        console.error("Unbalanced journal entry!", lines);
        return null;
    }

    return {
        date: transaction.date,
        description: transaction.description,
        lines: lines,
        timestamp: transaction.timestamp
    };
}
