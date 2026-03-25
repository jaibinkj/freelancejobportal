import { initializeDashboard } from '../dashboard-loader.js';
import { getClientJobs, deleteJob, updateJobStatus } from './jobs.js';
import { getProposalsForJob } from './proposals.js';
import { createProjectFromProposal, rejectProposal } from './projects.js';
import { auth } from '../firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { showToast, toggleLoader } from '../utils.js';

let currentJobs = [];
let jobToDelete = null;

const renderJobs = () => {
    const tbody = document.getElementById('jobs-table');
    
    if (currentJobs.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">
                    <div class="empty-state">
                        <i class="fa-regular fa-folder-open"></i>
                        <h4>No Jobs Posted</h4>
                        <p>You haven't posted any jobs yet.</p>
                        <a href="post-job.html" class="btn btn-primary mt-4" style="padding: 0.5rem 1rem;">Post Job</a>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = currentJobs.map(job => `
        <tr>
            <td>
                <p class="font-bold">${job.title}</p>
                <p class="text-muted" style="font-size: 0.75rem;">ID: ${job.id.substring(0,8)}</p>
            </td>
            <td>${job.category}</td>
            <td class="font-bold">$${job.budget}</td>
            <td>${new Date(job.deadline).toLocaleDateString()}</td>
            <td>
                <span class="badge ${job.status.toLowerCase()}">${job.status}</span>
            </td>
            <td>
                <div class="flex gap-2">
                    <button class="btn btn-primary" style="padding: 0.35rem 0.6rem; font-size: 0.8rem;" onclick="window.viewProposals('${job.id}', '${job.title.replace(/'/g, "\\'")}')" title="View Proposals">
                        <i class="fa-solid fa-users"></i>
                    </button>
                    <button class="btn btn-outline" style="padding: 0.35rem 0.6rem; font-size: 0.8rem;" onclick="window.toggleStatus('${job.id}')" title="${job.status === 'Open' ? 'Close Job' : 'Reopen Job'}">
                        <i class="fa-solid fa-power-off"></i>
                    </button>
                    <button class="btn btn-outline" style="padding: 0.35rem 0.6rem; font-size: 0.8rem; color: var(--danger); border-color: rgba(239, 68, 68, 0.2);" onclick="window.confirmDelete('${job.id}')" title="Delete">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
};

const renderManageJobs = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData) return;

    document.getElementById('dashboard-content').classList.remove('hidden');

    try {
        currentJobs = await getClientJobs(user.uid);
        renderJobs();
    } catch (error) {
        console.error(error);
        showToast('Failed to load jobs.', 'error');
    }
};

window.toggleStatus = async (jobId) => {
    const job = currentJobs.find(j => j.id === jobId);
    const newStatus = job.status === 'Open' ? 'Closed' : 'Open';
    
    try {
        await updateJobStatus(jobId, newStatus);
        job.status = newStatus;
        renderJobs();
        showToast(`Job marked as ${newStatus}`, 'success');
    } catch (error) {
        showToast('Failed to update status', 'error');
    }
};

window.confirmDelete = (jobId) => {
    jobToDelete = jobId;
    document.getElementById('deleteModal').classList.remove('hidden');
    document.getElementById('deleteModal').style.display = 'flex';
};

document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
    if (!jobToDelete) return;
    const btn = document.getElementById('confirmDeleteBtn');
    btn.innerHTML = '<div class="loader-spinner"></div>';
    
    try {
        await deleteJob(jobToDelete);
        currentJobs = currentJobs.filter(j => j.id !== jobToDelete);
        renderJobs();
        showToast('Job deleted successfully', 'success');
        document.getElementById('deleteModal').classList.add('hidden');
        document.getElementById('deleteModal').style.display = 'none';
    } catch (error) {
        showToast('Failed to delete job', 'error');
    } finally {
        btn.innerHTML = 'Delete';
        jobToDelete = null;
    }
});

// Proposals Management
window.viewProposals = async (jobId, title) => {
    document.getElementById('modalProposalsTitle').textContent = `Proposals for: ${title}`;
    document.getElementById('proposalsModal').classList.remove('hidden');
    document.getElementById('proposalsListLoader').classList.remove('hidden');
    document.getElementById('proposalsListContent').classList.add('hidden');

    try {
        const proposals = await getProposalsForJob(jobId);
        const content = document.getElementById('proposalsListContent');
        
        if (proposals.length === 0) {
            content.innerHTML = '<div class="empty-state"><i class="fa-regular fa-folder-open"></i><p>No proposals received yet.</p></div>';
        } else {
            content.innerHTML = proposals.map(p => `
                <div class="card mb-4" style="padding: 1.5rem; border: 1px solid var(--border); box-shadow: none;" id="prop-view-${p.id}">
                    <div class="flex justify-between items-start mb-2">
                        <div>
                            <h4 class="font-bold text-secondary">${p.freelancerName}</h4>
                            <span class="badge ${p.status.toLowerCase()}">${p.status}</span>
                        </div>
                        <h3 class="text-accent">$${p.bidAmount} <span style="font-size: 0.75rem; color: var(--text-muted); font-weight: 500;">/ ${p.duration} Days</span></h3>
                    </div>
                    <p class="text-muted mt-2" style="font-size: 0.9rem; background: var(--bg-light); padding: 1rem; border-radius: 8px;">"${p.message}"</p>
                    
                    ${p.status === 'Pending' ? `
                    <div class="flex gap-2 mt-4 pt-4" style="border-top: 1px solid var(--border);">
                        <button class="btn btn-success flex-1" onclick="window.acceptBid('${p.id}', '${jobId}')">Accept & Hire</button>
                        <button class="btn btn-outline flex-1 text-danger" onclick="window.rejectBid('${p.id}')">Reject</button>
                    </div>
                    ` : ''}
                </div>
            `).join('');
        }
        
        document.getElementById('proposalsListLoader').classList.add('hidden');
        content.classList.remove('hidden');
    } catch (error) {
        showToast('Failed to load proposals', 'error');
        document.getElementById('proposalsModal').classList.add('hidden');
    }
};

window.acceptBid = async (proposalId, jobId) => {
    try {
        await createProjectFromProposal(proposalId);
        showToast('Proposal accepted! Project created.', 'success');
        document.getElementById('proposalsModal').classList.add('hidden');
        // Update local job status
        const job = currentJobs.find(j => j.id === jobId);
        if(job) job.status = 'Closed';
        renderJobs();
    } catch (error) {
        showToast(error.message, 'error');
    }
};

window.rejectBid = async (proposalId) => {
    try {
        await rejectProposal(proposalId);
        document.getElementById(`prop-view-${proposalId}`).querySelector('.badge').className = 'badge rejected';
        document.getElementById(`prop-view-${proposalId}`).querySelector('.badge').textContent = 'Rejected';
        const actions = document.getElementById(`prop-view-${proposalId}`).querySelector('.mt-4.pt-4');
        if(actions) actions.remove();
        showToast('Proposal rejected.', 'info');
    } catch (error) {
        showToast('Failed to reject proposal', 'error');
    }
};

onAuthStateChanged(auth, (user) => {
    if (user) renderManageJobs(user);
});
