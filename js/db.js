// js/db.js
const DB_NAME = 'LocalLedgerDB';
const DB_VERSION = 9; // UPGRADED for Period Locking
let db = null;

async function initDB() {
    return new Promise((resolve) => {
        if (!window.indexedDB) return resolve(false);
        const request = indexedDB.open(DB_NAME, DB_VERSION);
        const timeout = setTimeout(() => { resolve(false); }, 3000);
        
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            if (!db.objectStoreNames.contains('transactions')) db.createObjectStore('transactions', { keyPath: 'id', autoIncrement: true });
            if (!db.objectStoreNames.contains('journal')) db.createObjectStore('journal', { keyPath: 'id', autoIncrement: true });
            if (!db.objectStoreNames.contains('invoices')) db.createObjectStore('invoices', { keyPath: 'id', autoIncrement: true });
            if (!db.objectStoreNames.contains('suppliers')) db.createObjectStore('suppliers', { keyPath: 'id', autoIncrement: true });
            if (!db.objectStoreNames.contains('inventory')) db.createObjectStore('inventory', { keyPath: 'id', autoIncrement: true });
            if (!db.objectStoreNames.contains('employees')) db.createObjectStore('employees', { keyPath: 'id', autoIncrement: true });
            if (!db.objectStoreNames.contains('settings')) db.createObjectStore('settings', { keyPath: 'key' });
            // NEW: Periods store to track closed months
            if (!db.objectStoreNames.contains('periods')) db.createObjectStore('periods', { keyPath: 'month' });
        };
        
        request.onsuccess = (event) => {
            clearTimeout(timeout);
            db = event.target.result;
            resolve(true);
        };
        request.onerror = () => { clearTimeout(timeout); resolve(false); };
    });
}

// --- TRANSACTIONS ---
async function addTransaction(transaction) { return new Promise((resolve, reject) => { if (!db) return reject("No database"); const tx = db.transaction('transactions', 'readwrite'); tx.objectStore('transactions').add(transaction); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); }); }
async function getAllTransactions() { return new Promise((resolve, reject) => { if (!db) return resolve([]); const tx = db.transaction('transactions', 'readonly'); const request = tx.objectStore('transactions').getAll(); request.onsuccess = () => resolve(request.result || []); request.onerror = () => reject(request.error); }); }

// --- JOURNAL ---
async function addJournalEntry(entry) { return new Promise((resolve, reject) => { if (!db) return reject("No database"); const tx = db.transaction('journal', 'readwrite'); tx.objectStore('journal').add(entry); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); }); }
async function getAllJournalEntries() { return new Promise((resolve, reject) => { if (!db) return resolve([]); const tx = db.transaction('journal', 'readonly'); const request = tx.objectStore('journal').getAll(); request.onsuccess = () => resolve(request.result || []); request.onerror = () => reject(request.error); }); }

// --- INVOICES ---
async function addInvoice(invoice) { return new Promise((resolve, reject) => { if (!db) return reject("No database"); const tx = db.transaction('invoices', 'readwrite'); tx.objectStore('invoices').add(invoice); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); }); }
async function getAllInvoices() { return new Promise((resolve, reject) => { if (!db) return resolve([]); const tx = db.transaction('invoices', 'readonly'); const request = tx.objectStore('invoices').getAll(); request.onsuccess = () => resolve(request.result || []); request.onerror = () => reject(request.error); }); }
async function updateInvoice(id, updatedData) { return new Promise((resolve, reject) => { if (!db) return reject("No database"); const tx = db.transaction('invoices', 'readwrite'); const store = tx.objectStore('invoices'); const request = store.get(id); request.onsuccess = () => { if (!request.result) { reject(new Error("Invoice not found")); tx.abort(); return; } Object.assign(request.result, updatedData); store.put(request.result); }; tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error || new Error("Update aborted")); }); }

// --- SUPPLIERS (AP) ---
async function addSupplierBill(bill) { return new Promise((resolve, reject) => { if (!db) return reject("No database"); const tx = db.transaction('suppliers', 'readwrite'); tx.objectStore('suppliers').add(bill); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); }); }
async function getAllSupplierBills() { return new Promise((resolve, reject) => { if (!db) return resolve([]); const tx = db.transaction('suppliers', 'readonly'); const request = tx.objectStore('suppliers').getAll(); request.onsuccess = () => resolve(request.result || []); request.onerror = () => reject(request.error); }); }
async function updateSupplierBill(id, updatedData) { return new Promise((resolve, reject) => { if (!db) return reject("No database"); const tx = db.transaction('suppliers', 'readwrite'); const store = tx.objectStore('suppliers'); const request = store.get(id); request.onsuccess = () => { if (!request.result) { reject(new Error("Bill not found")); tx.abort(); return; } Object.assign(request.result, updatedData); store.put(request.result); }; tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error || new Error("Update aborted")); }); }

// --- INVENTORY ---
async function addInventoryItem(item) { return new Promise((resolve, reject) => { if (!db) return reject("No database"); const tx = db.transaction('inventory', 'readwrite'); tx.objectStore('inventory').add(item); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); }); }
async function getAllInventory() { return new Promise((resolve, reject) => { if (!db) return resolve([]); const tx = db.transaction('inventory', 'readonly'); const request = tx.objectStore('inventory').getAll(); request.onsuccess = () => resolve(request.result || []); request.onerror = () => reject(request.error); }); }
async function updateInventoryItem(id, updatedData) { return new Promise((resolve, reject) => { if (!db) return reject("No database"); const tx = db.transaction('inventory', 'readwrite'); const store = tx.objectStore('inventory'); const request = store.get(id); request.onsuccess = () => { const data = request.result; Object.assign(data, updatedData); store.put(data); }; tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); }); }

// --- EMPLOYEES ---
async function addEmployee(employee) { return new Promise((resolve, reject) => { if (!db) return reject("No database"); const tx = db.transaction('employees', 'readwrite'); tx.objectStore('employees').add(employee); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); }); }
async function getAllEmployees() { return new Promise((resolve, reject) => { if (!db) return resolve([]); const tx = db.transaction('employees', 'readonly'); const request = tx.objectStore('employees').getAll(); request.onsuccess = () => resolve(request.result || []); request.onerror = () => reject(request.error); }); }

// --- SETTINGS & BUSINESS PROFILE ---
async function saveSetting(key, value) { return new Promise((resolve, reject) => { if (!db) return reject("No database"); const tx = db.transaction('settings', 'readwrite'); tx.objectStore('settings').put({ key, value }); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); }); }
async function getSetting(key) { return new Promise((resolve, reject) => { if (!db) return resolve(null); const tx = db.transaction('settings', 'readonly'); const request = tx.objectStore('settings').get(key); request.onsuccess = () => resolve(request.result ? request.result.value : null); request.onerror = () => reject(request.error); }); }

// --- PERIOD CLOSING ---
async function closePeriod(month) { return new Promise((resolve, reject) => { if (!db) return reject("No database"); const tx = db.transaction('periods', 'readwrite'); tx.objectStore('periods').put({ month, status: 'Closed', closedAt: Date.now() }); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); }); }
async function reopenPeriod(month) { return new Promise((resolve, reject) => { if (!db) return reject("No database"); const tx = db.transaction('periods', 'readwrite'); tx.objectStore('periods').delete(month); tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); }); }
async function getClosedPeriods() { return new Promise((resolve, reject) => { if (!db) return resolve([]); const tx = db.transaction('periods', 'readonly'); const request = tx.objectStore('periods').getAll(); request.onsuccess = () => resolve(request.result || []); request.onerror = () => reject(request.error); }); }

// --- BACKUP & RESTORE ---
async function exportBackup() {
    if (!db) return alert("Database not ready.");
    const data = {};
    const stores = ['transactions', 'journal', 'invoices', 'suppliers', 'inventory', 'employees', 'settings', 'periods'];
    for (const store of stores) {
        data[store] = await new Promise((resolve) => {
            const tx = db.transaction(store, 'readonly');
            const request = tx.objectStore(store).getAll();
            request.onsuccess = () => resolve(request.result);
        });
    }
    const jsonStr = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `local-ledger-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function restoreBackup(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const data = JSON.parse(e.target.result);
                if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error("Invalid backup format");
                const stores = ['transactions', 'journal', 'invoices', 'suppliers', 'inventory', 'employees', 'settings', 'periods'];
                for (const store of stores) {
                    await new Promise((res) => {
                        const tx = db.transaction(store, 'readwrite');
                        tx.objectStore(store).clear();
                        tx.oncomplete = () => res();
                    });
                }
                for (const store of stores) {
                    if (data[store] && data[store].length > 0) {
                        await new Promise((res) => {
                            const tx = db.transaction(store, 'readwrite');
                            data[store].forEach(item => tx.objectStore(store).put(item));
                            tx.oncomplete = () => res();
                        });
                    }
                }
                resolve(true);
            } catch (err) { reject(err); }
        };
        reader.readAsText(file);
    });
}
