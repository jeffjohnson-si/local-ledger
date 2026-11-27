// js/accounts.js - Chart of Accounts
const CHART_OF_ACCOUNTS = [
    { code: '100', name: 'Cash on Hand', type: 'Asset' },
    { code: '110', name: 'Bank', type: 'Asset' },
    { code: '120', name: 'Accounts Receivable', type: 'Asset' },
    { code: '130', name: 'Inventory', type: 'Asset' },
    { code: '140', name: 'Equipment', type: 'Asset' },
    { code: '200', name: 'Accounts Payable', type: 'Liability' },
    { code: '210', name: 'Accrued Wages', type: 'Liability' },
    { code: '300', name: 'Capital', type: 'Equity' },
    { code: '310', name: 'Drawings', type: 'Equity' },
    { code: '320', name: 'Retained Earnings', type: 'Equity' },
    { code: '400', name: 'Sales', type: 'Revenue' },
    { code: '500', name: 'Cost of Goods Sold', type: 'Expense' },
    { code: '510', name: 'Rent', type: 'Expense' },
    { code: '520', name: 'Wages', type: 'Expense' },
    { code: '530', name: 'Supplies', type: 'Expense' },
    { code: '540', name: 'Transport', type: 'Expense' },
    { code: '550', name: 'Utilities', type: 'Expense' },
    { code: '560', name: 'Bank Fees', type: 'Expense' }
];

// Helper function to get account by name
function getAccountByName(name) {
    return CHART_OF_ACCOUNTS.find(a => a.name.toLowerCase().includes(name.toLowerCase())) || CHART_OF_ACCOUNTS.find(a => a.code === '530'); // Default to Supplies if not found
}
