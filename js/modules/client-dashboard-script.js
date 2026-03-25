import { initializeDashboard } from '../dashboard-loader.js';
import { getClientJobs } from './jobs.js';
import { getClientProjects } from './projects.js';
import { getClientInvoices } from './invoices.js';
import { auth } from '../firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const renderClientDashboard = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData) return;
    document.getElementById('dashboard-content').classList.remove('hidden');

    try {
        const jobs = await getClientJobs(user.uid);
        const projects = await getClientProjects(user.uid);
        const invoices = await getClientInvoices(user.uid);

        // Populate Stats
        document.getElementById('stat-active-jobs').textContent = jobs.filter(j => j.status === 'Open').length;
        document.getElementById('stat-proposals').textContent = '...'; // To be exact we'd need a proposal count query. Hard to do without a specific function, leaving static for now.
        
        const spent = invoices.filter(i => i.status === 'Paid').reduce((sum, curr) => sum + curr.amount, 0);
        document.getElementById('stat-spent').textContent = `$${spent.toFixed(2)}`;

        // Populate Recent Jobs Table
        const tbody = document.getElementById('recent-jobs-table');
        if (jobs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" class="text-center text-muted py-4">No jobs posted yet.</td></tr>';
        } else {
            tbody.innerHTML = jobs.slice(0, 5).map(j => `
                <tr>
                    <td class="font-bold">${j.title}</td>
                    <td><span class="badge ${j.status.toLowerCase()}">${j.status}</span></td>
                    <td><a href="manage-jobs.html" class="text-accent underline">View</a></td>
                </tr>
            `).join('');
        }
    } catch (error) {
        console.error("Dashboard error:", error);
    }
};

onAuthStateChanged(auth, (user) => {
    if (user) renderClientDashboard(user);
});
