import { initializeDashboard } from '../dashboard-loader.js';
import { getClientInvoices, markInvoicePaid } from './invoices.js';
import { auth, db } from '../firebase-config.js';
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { showToast } from '../utils.js';

let invoices = [];
let clientName = '';

const renderInvoices = () => {
    const tbody = document.getElementById('invoices-table');
    if (invoices.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6"><div class="empty-state"><p>No invoices generated yet.</p></div></td></tr>';
        return;
    }

    tbody.innerHTML = invoices.map(inv => `
        <tr>
            <td class="font-bold text-muted">#${inv.id.substring(0,8).toUpperCase()}</td>
            <td class="font-bold">${inv.projectTitle}</td>
            <td class="font-bold text-accent">$${inv.amount}</td>
            <td>${new Date(inv.createdAt).toLocaleDateString()}</td>
            <td><span class="badge ${inv.status.toLowerCase()}">${inv.status}</span></td>
            <td>
                <div class="flex gap-2">
                    ${inv.status === 'Unpaid' ? `
                    <button class="btn btn-success" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;" onclick="window.payInvoice('${inv.id}')">
                        Pay Invoice
                    </button>
                    ` : ''}
                    <button class="btn btn-outline" style="padding: 0.25rem 0.5rem; font-size: 0.75rem;" onclick="window.printInvoice('${inv.id}')">
                        <i class="fa-solid fa-print"></i> Download/Print
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
};

const renderClientInvoices = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData) return;
    clientName = userData.fullName;

    document.getElementById('dashboard-content').classList.remove('hidden');

    try {
        invoices = await getClientInvoices(user.uid);
        renderInvoices();
    } catch (error) {
        showToast('Failed to load invoices', 'error');
    }
};

window.payInvoice = async (invId) => {
    try {
        await markInvoicePaid(invId);
        const inv = invoices.find(i => i.id === invId);
        if(inv) inv.status = 'Paid';
        renderInvoices();
        showToast('Invoice Paid Successfully', 'success');
    } catch (error) {
        showToast('Payment Failed', 'error');
    }
};

window.printInvoice = async (invId) => {
    const inv = invoices.find(i => i.id === invId);
    if(!inv) return;

    // Fetch freelancer name for the printable receipt
    let freelancerName = 'Freelancer';
    try {
        const fDoc = await getDoc(doc(db, 'users', inv.freelancerId));
        if (fDoc.exists()) freelancerName = fDoc.data().fullName;
    } catch (e) {
        console.error(e);
    }

    // Populate print areas
    document.getElementById('print-inv-id').textContent = `#${inv.id.substring(0,8).toUpperCase()}`;
    document.getElementById('print-date').textContent = `Date: ${new Date(inv.createdAt).toLocaleDateString()}`;
    document.getElementById('print-client').textContent = clientName;
    document.getElementById('print-freelancer').textContent = freelancerName;
    document.getElementById('print-project').textContent = inv.projectTitle;
    document.getElementById('print-amount').textContent = `$${inv.amount.toFixed(2)}`;
    document.getElementById('print-total').textContent = `$${inv.amount.toFixed(2)}`;
    document.getElementById('print-status').textContent = inv.status;
    
    // Trigger browser print (CSS media query hides everything except #printable-invoice)
    window.print();
};

onAuthStateChanged(auth, (user) => {
    if (user) renderClientInvoices(user);
});
