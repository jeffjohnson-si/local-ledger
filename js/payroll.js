// js/payroll.js - Payroll logic

async function renderPayroll() {
    const employees = await getAllEmployees();
    const tbody = document.getElementById('payroll-body');
    
    tbody.innerHTML = '';

    if (employees.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color:#888;">No employees added yet.</td></tr>';
        return;
    }

    employees.forEach(emp => {
        const gross = emp.hours * emp.rate;
        const paye = gross * 0.10; 
        const social = gross * 0.05; 
        const net = gross - paye - social;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${escapeHtml(emp.name)}</td>
            <td>${escapeHtml(emp.role)}</td>
            <td style="text-align: right;">${emp.hours}</td>
            <td style="text-align: right;">${formatCurrency(emp.rate)}</td>
            <td style="text-align: right;">${formatCurrency(gross)}</td>
            <td style="text-align: right; font-weight: bold; color: var(--income-color);">${formatCurrency(net)}</td>
        `;
        tbody.appendChild(tr);
    });
}
