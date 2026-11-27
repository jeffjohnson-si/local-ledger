// js/settings.js - Settings, Backup & Restore, Period Closing

function setupBackupRestore() {
    document.getElementById('btn-export').addEventListener('click', async () => { await exportBackup(); });
    const restoreInput = document.getElementById('restore-file');
    restoreInput.addEventListener('change', async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        if (!confirm("Are you sure? This will overwrite all current data with the backup file.")) { restoreInput.value = ''; return; }
        try { await restoreBackup(file); alert("Backup restored successfully! The page will now reload."); window.location.reload(); } 
        catch (err) { alert("Error restoring backup: " + err.message); }
        restoreInput.value = '';
    });

    document.getElementById('btn-save-business').addEventListener('click', async () => {
        const name = document.getElementById('business-name-input').value;
        if (!name) return alert("Please enter a name.");
        await saveSetting('businessName', name);
        document.getElementById('header-title').textContent = name;
        alert("Business name saved!");
    });

    document.getElementById('btn-close-period').addEventListener('click', async () => {
        const m = document.getElementById('period-close-month').value;
        const y = document.getElementById('period-close-year').value;
        const month = `${y}-${m}`;
        
        if (!confirm(`Are you sure you want to lock ${month}? You will not be able to add, edit, or delete transactions in this month.`)) return;
        await closePeriod(month);
        alert(`Period ${month} locked successfully.`);
        renderClosedPeriods();
    });
}

async function renderClosedPeriods() {
    const closed = await getClosedPeriods();
    const list = document.getElementById('closed-periods-list');
    if (closed.length === 0) {
        list.innerHTML = '<li style="padding: 10px; color: #888;">No periods closed yet.</li>';
        return;
    }
    list.innerHTML = '';
    closed.sort((a, b) => b.month.localeCompare(a.month)).forEach(p => {
        const li = document.createElement('li');
        li.style.cssText = 'display: flex; justify-content: space-between; align-items: center; padding: 10px; border-bottom: 1px solid #eee;';
        
        // Format date explicitly in English
        const d = new Date(p.closedAt);
        const dateStr = `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`;
        
        li.innerHTML = `
            <span><strong>${p.month}</strong> (Closed on ${dateStr})</span>
            <button onclick="reopenMonth('${p.month}')" style="padding: 5px 10px; font-size: 0.8rem; background-color: var(--expense-color);">Reopen</button>
        `;
        list.appendChild(li);
    });
}

async function reopenMonth(month) {
    if (!confirm(`Are you sure you want to reopen ${month}? This allows backdated transactions to be entered.`)) return;
    await reopenPeriod(month);
    await renderClosedPeriods();
}
