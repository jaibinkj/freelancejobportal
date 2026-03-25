import { initializeDashboard } from '../dashboard-loader.js';
import { getFreelancerEarnings } from './invoices.js';
import { auth } from '../firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { showToast } from '../utils.js';

const renderFreelancerEarnings = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData) return;
    document.getElementById('dashboard-content').classList.remove('hidden');

    try {
        const earnings = await getFreelancerEarnings(user.uid);
        
        // Calculate Totals
        const total = earnings.filter(e => e.status === 'Paid').reduce((sum, curr) => sum + curr.amount, 0);
        document.getElementById('total-earnings').textContent = `$${total.toFixed(2)}`;

        const tbody = document.getElementById('earnings-table');
        if (earnings.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4"><div class="empty-state"><p>No earnings yet. Complete projects to get paid!</p></div></td></tr>';
            return;
        }

        tbody.innerHTML = earnings.map(inv => `
            <tr>
                <td class="font-bold">${inv.projectTitle}</td>
                <td class="font-bold text-accent">$${inv.amount.toFixed(2)}</td>
                <td>${new Date(inv.createdAt).toLocaleDateString()}</td>
                <td><span class="badge ${inv.status.toLowerCase()}">${inv.status}</span></td>
            </tr>
        `).join('');
    } catch (error) {
        showToast('Failed to load earnings', 'error');
    }
};

onAuthStateChanged(auth, (user) => {
    if (user) renderFreelancerEarnings(user);
});
