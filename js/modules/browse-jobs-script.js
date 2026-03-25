import { initializeDashboard } from '../dashboard-loader.js';
import { getAllOpenJobs } from './jobs.js';
import { submitProposal } from './proposals.js';
import { auth } from '../firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { showToast, toggleLoader } from '../utils.js';

let allJobs = [];

const renderJobs = (searchTerm = '') => {
    const grid = document.getElementById('jobs-grid');
    
    const filtered = allJobs.filter(j => 
        j.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        j.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="card" style="grid-column: 1 / -1; text-align: center; padding: 4rem;">
                <i class="fa-solid fa-briefcase text-muted" style="font-size: 3rem; margin-bottom: 1rem;"></i>
                <h4>No Jobs Found</h4>
                <p class="text-muted">There are currently no open jobs matching your search.</p>
            </div>
        `;
        return;
    }

    grid.innerHTML = filtered.map(job => `
        <div class="card" style="display: flex; flex-direction: column;">
            <div class="flex justify-between items-start mb-4">
                <div>
                    <span class="badge open mb-2 inline-block">${job.category}</span>
                    <h3 style="font-size: 1.25rem;">${job.title}</h3>
                </div>
                <h3 class="text-accent" style="font-size: 1.5rem;">$${job.budget}</h3>
            </div>
            <p class="text-muted flex-1" style="font-size: 0.9rem; margin-bottom: 1.5rem;">
                ${job.description.length > 150 ? job.description.substring(0, 150) + '...' : job.description}
            </p>
            <div class="flex justify-between items-center pt-4" style="border-top: 1px solid var(--border);">
                <span class="text-xs text-muted font-bold uppercase"><i class="fa-regular fa-clock"></i> Due: ${new Date(job.deadline).toLocaleDateString()}</span>
                <button class="btn btn-primary" style="padding: 0.5rem 1rem; font-size: 0.875rem;" onclick="window.openApplyModal('${job.id}', '${job.title.replace(/'/g, "\\'")}')">
                    Apply Now
                </button>
            </div>
        </div>
    `).join('');
};

const renderBrowseJobs = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData) return;

    document.getElementById('dashboard-content').classList.remove('hidden');

    try {
        allJobs = await getAllOpenJobs();
        renderJobs();
    } catch (error) {
        showToast('Failed to load jobs.', 'error');
    }

    const searchInput = document.getElementById('searchInput');
    if(searchInput) {
        searchInput.addEventListener('input', (e) => renderJobs(e.target.value));
    }
};

window.openApplyModal = (jobId, jobTitle) => {
    document.getElementById('modalJobId').value = jobId;
    document.getElementById('modalJobTitle').textContent = `Apply: ${jobTitle}`;
    document.getElementById('applyModal').classList.remove('hidden');
};

const applyForm = document.getElementById('applyForm');
if(applyForm) {
    applyForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const bidData = {
            jobId: document.getElementById('modalJobId').value,
            bidAmount: Number(document.getElementById('bidAmount').value),
            duration: Number(document.getElementById('bidDuration').value),
            message: document.getElementById('bidMessage').value.trim()
        };

        toggleLoader('submitBidBtn', true);

        try {
            await submitProposal(bidData);
            showToast('Proposal submitted successfully!', 'success');
            document.getElementById('applyModal').classList.add('hidden');
            applyForm.reset();
        } catch (error) {
            showToast(error.message, 'error');
        } finally {
            toggleLoader('submitBidBtn', false);
        }
    });
}

onAuthStateChanged(auth, (user) => {
    if (user) renderBrowseJobs(user);
});
