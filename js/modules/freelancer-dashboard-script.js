import { initializeDashboard } from '../dashboard-loader.js';
import { getFreelancerProjects } from './projects.js';
import { getFreelancerProposals } from './proposals.js';
import { getFreelancerEarnings } from './invoices.js';
import { auth } from '../firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const renderFreelancerDashboard = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData) return;
    document.getElementById('dashboard-content').classList.remove('hidden');

    try {
        const projects = await getFreelancerProjects(user.uid);
        const proposals = await getFreelancerProposals(user.uid);
        const earnings = await getFreelancerEarnings(user.uid);

        // Populate Stats
        document.getElementById('stat-active-projects').textContent = projects.filter(p => p.status === 'In Progress' || p.status === 'Under Review').length;
        document.getElementById('stat-proposals').textContent = proposals.length;
        
        const earned = earnings.filter(e => e.status === 'Paid').reduce((sum, curr) => sum + curr.amount, 0);
        document.getElementById('stat-earnings').textContent = `$${earned.toFixed(2)}`;

        // Populate Recent Proposals Table
        const tbody = document.getElementById('recent-proposals-table');
        if (proposals.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-4">No proposals sent yet.</td></tr>';
        } else {
            tbody.innerHTML = proposals.slice(0, 5).map(p => `
                <tr>
                    <td class="font-bold">${p.jobTitle}</td>
                    <td class="text-accent font-bold">$${p.bidAmount}</td>
                    <td><span class="badge ${p.status.toLowerCase()}">${p.status}</span></td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error("Dashboard error:", error);
    }
};

onAuthStateChanged(auth, (user) => {
    if (user) renderFreelancerDashboard(user);
});
