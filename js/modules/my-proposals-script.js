import { initializeDashboard } from '../dashboard-loader.js';
import { getFreelancerProposals } from './proposals.js';
import { auth } from '../firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { showToast } from '../utils.js';

const renderProposals = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData) return;

    document.getElementById('dashboard-content').classList.remove('hidden');

    try {
        const proposals = await getFreelancerProposals(user.uid);
        const tbody = document.getElementById('proposals-table');
        
        if (proposals.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5">
                        <div class="empty-state">
                            <i class="fa-regular fa-paper-plane"></i>
                            <h4>No Proposals Sent</h4>
                            <p>You haven't applied to any jobs yet.</p>
                            <a href="browse-jobs.html" class="btn btn-primary mt-4" style="padding: 0.5rem 1rem;">Browse Jobs</a>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = proposals.map(p => `
            <tr>
                <td class="font-bold">${p.jobTitle}</td>
                <td class="text-accent font-bold">$${p.bidAmount}</td>
                <td>${p.duration} Days</td>
                <td>${new Date(p.createdAt).toLocaleDateString()}</td>
                <td><span class="badge ${p.status.toLowerCase()}">${p.status}</span></td>
            </tr>
        `).join('');

    } catch (error) {
        showToast('Failed to load proposals.', 'error');
    }
};

onAuthStateChanged(auth, (user) => {
    if (user) renderProposals(user);
});
