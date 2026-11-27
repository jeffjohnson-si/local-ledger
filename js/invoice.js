// js/invoice.js - Invoice and Aging logic

// Generate a new Invoice Number like INV-0001
function generateInvoiceNumber(invoices) {
    if (!invoices || invoices.length === 0) return 'INV-0001';
    let maxNumber = 0;
    invoices.forEach(invoice => {
        const match = String(invoice.invoiceNo || '').match(/(\d+)$/);
        if (match) maxNumber = Math.max(maxNumber, Number(match[1]));
    });
    return 'INV-' + String(maxNumber + 1).padStart(4, '0');
}

// Calculate aging bucket based on date (0-30, 31-60, 60+)
function getAgingBucket(invoiceDateStr) {
    const today = new Date();
    const invDate = new Date(invoiceDateStr);
    const diffTime = Math.abs(today - invDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 30) return 'Current (0-30)';
    if (diffDays <= 60) return '31-60 Days';
    return '60+ Days';
}

// Calculate subtotal from line items
function calculateInvoiceTotal(lines) {
    return lines.reduce((sum, line) => sum + (line.qty * line.price), 0);
}
