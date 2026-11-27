// seed-data.js - Injects multi-month demo data for testing

async function seedDemoData() {
    console.log("Starting data injection across multiple months...");

    // 1. Transaction & Journal Data (Sept, Oct, Nov)
    const txs = [
        // SEPTEMBER 2026
        { type: 'income', description: 'Sept - Market sales (Kopi)', category: 'Kopi', amount: 600.00, date: '2026-09-05' },
        { type: 'income', description: 'Sept - Wholesale Copra', category: 'Copra', amount: 1500.00, date: '2026-09-12' },
        { type: 'expense', description: 'Sept - Shop Rent', category: 'Rent', amount: 200.00, date: '2026-09-01' },
        { type: 'expense', description: 'Sept - Transport', category: 'Transport', amount: 150.00, date: '2026-09-15' },
        
        // OCTOBER 2026
        { type: 'income', description: 'Oct - Fish sales', category: 'Fish', amount: 900.00, date: '2026-10-08' },
        { type: 'income', description: 'Oct - Retail sales', category: 'Sales', amount: 1200.00, date: '2026-10-20' },
        { type: 'expense', description: 'Oct - Shop Rent', category: 'Rent', amount: 200.00, date: '2026-10-01' },
        { type: 'expense', description: 'Oct - Electricity', category: 'Utilities', amount: 160.00, date: '2026-10-18' },
        { type: 'expense', description: 'Oct - Stock purchase', category: 'Supplies', amount: 350.00, date: '2026-10-25' },
        
        // NOVEMBER 2026
        { type: 'income', description: 'Nov - Fish & Copra', category: 'Fish', amount: 2500.00, date: '2026-11-10' },
        { type: 'income', description: 'Nov - Store sales', category: 'Sales', amount: 1150.00, date: '2026-11-22' },
        { type: 'expense', description: 'Nov - Shop Rent', category: 'Rent', amount: 200.00, date: '2026-11-01' },
        { type: 'expense', description: 'Nov - Transport to Honiara', category: 'Transport', amount: 120.00, date: '2026-11-12' },
        { type: 'expense', description: 'Nov - Internet', category: 'Utilities', amount: 100.00, date: '2026-11-24' },
    ];

    // Clear existing data (optional, but ensures clean slate)
    // Note: If you don't want to clear existing data, comment out these 6 lines:
    /*
    const stores = ['transactions', 'journal', 'invoices', 'suppliers', 'inventory', 'employees'];
    for (const store of stores) {
        await new Promise((res) => {
            const tx = db.transaction(store, 'readwrite');
            tx.objectStore(store).clear();
            tx.oncomplete = () => res();
        });
    }
    */

    for (let i = 0; i < txs.length; i++) {
        const tx = txs[i];
        tx.timestamp = Date.now() + i;
        await addTransaction(tx);
        
        // Create balanced journal entry
        let entry;
        if (tx.type === 'income') {
            entry = { date: tx.date, description: tx.description, timestamp: tx.timestamp, lines: [
                { account: '100', type: 'debit', amount: tx.amount },
                { account: '400', type: 'credit', amount: tx.amount }
            ]};
        } else {
            let expCode = '530'; // Supplies
            if (tx.category === 'Rent') expCode = '510';
            if (tx.category === 'Transport') expCode = '540';
            if (tx.category === 'Utilities') expCode = '550';
            
            entry = { date: tx.date, description: tx.description, timestamp: tx.timestamp, lines: [
                { account: expCode, type: 'debit', amount: tx.amount },
                { account: '100', type: 'credit', amount: tx.amount }
            ]};
        }
        await addJournalEntry(entry);
    }

    // 2. Invoices (AR)
    await addInvoice({
        invoiceNo: 'INV-0001', customer: 'John\'s General Store', date: '2026-10-15', status: 'Unpaid',
        lines: [{ item: 'Rice bags', qty: 20, price: 27 }], total: 540.00, timestamp: Date.now()
    });
    await addInvoice({
        invoiceNo: 'INV-0002', customer: 'Honiara Wholesalers', date: '2026-11-05', status: 'Paid', // Paid invoice
        lines: [{ item: 'Copra sacks', qty: 50, price: 12 }], total: 600.00, timestamp: Date.now() + 1
    });

    // 3. Supplier Bills (AP)
    await addSupplierBill({
        supplier: 'SolTuna', description: '50kg fish', amount: 400.00, date: '2026-10-20', status: 'Unpaid', timestamp: Date.now()
    });
    await addSupplierBill({
        supplier: 'Kopi Supplies Ltd', description: 'Coffee beans', amount: 800.00, date: '2026-11-02', status: 'Paid', timestamp: Date.now() + 1
    });

    // 4. Inventory
    await addInventoryItem({ name: 'Ice blocks (10kg)', qty: 8, cost: 5.00, reorderPoint: 15, timestamp: Date.now() }); // Low stock
    await addInventoryItem({ name: 'Cardboard Boxes (Large)', qty: 50, cost: 1.50, reorderPoint: 20, timestamp: Date.now() + 1 }); // In stock
    await addInventoryItem({ name: 'Kopi beans (1kg)', qty: 5, cost: 25.00, reorderPoint: 10, timestamp: Date.now() + 2 }); // Low stock

    // 5. Payroll
    await addEmployee({ name: 'Anna Tasi', role: 'Cashier', hours: 35, rate: 12.00, timestamp: Date.now() });
    await addEmployee({ name: 'Peter Ken', role: 'Loader', hours: 40, rate: 10.00, timestamp: Date.now() + 1 });

    console.log("Multi-month data injection complete!");
}

// Trigger the function immediately
seedDemoData().then(() => {
    alert("Demo data loaded successfully! Click OK to refresh and see the results.");
    window.location.reload();
});
