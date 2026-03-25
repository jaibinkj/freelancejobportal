import { initializeDashboard } from '../dashboard-loader.js';
import { getFreelancerProjects, updateProjectStatus } from './projects.js';
import { auth } from '../firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { showToast, toggleLoader } from '../utils.js';

let projects = [];

const renderProjects = () => {
    const grid = document.getElementById('projects-grid');
    if (projects.length === 0) {
        grid.innerHTML = '<div class="empty-state card"><i class="fa-solid fa-laptop-code"></i><p>You have no assigned projects yet. Keep bidding!</p></div>';
        return;
    }

    grid.innerHTML = projects.map(p => `
        <div class="card" style="padding: 1.5rem;" id="proj-${p.id}">
            <div class="flex justify-between items-center mb-4">
                <div>
                    <h3 class="mb-1">${p.jobTitle}</h3>
                    <p class="text-muted text-sm font-bold">Client: <span class="text-secondary">${p.clientName}</span></p>
                </div>
                <div style="text-align: right;">
                    <h3 class="text-accent mb-1">$${p.bidAmount}</h3>
                    <span class="badge ${p.status.toLowerCase().replace(' ', '-')}">${p.status}</span>
                </div>
            </div>
            
            ${p.status === 'In Progress' ? `
                <div class="mt-4 pt-4 flex gap-4" style="border-top: 1px solid var(--border);">
                    <button class="btn btn-primary" onclick="window.openSubmitModal('${p.id}')">
                        <i class="fa-solid fa-arrow-up-from-bracket"></i> Upload Work
                    </button>
                </div>
            ` : p.status === 'Under Review' ? `
                <div class="mt-4 pt-4" style="border-top: 1px solid var(--border);">
                    <p class="text-warning font-bold text-sm"><i class="fa-solid fa-hourglass-half"></i> Waiting for client approval...</p>
                </div>
            ` : `
                <div class="mt-4 pt-4" style="border-top: 1px solid var(--border);">
                    <p class="text-success font-bold text-sm"><i class="fa-solid fa-check-circle"></i> Project Completed. Funds released.</p>
                </div>
            `}
        </div>
    `).join('');
};

const renderFreelancerProjects = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData) return;
    document.getElementById('dashboard-content').classList.remove('hidden');

    try {
        projects = await getFreelancerProjects(user.uid);
        renderProjects();
    } catch (error) {
        showToast('Failed to load projects', 'error');
    }
};

window.openSubmitModal = (projectId) => {
    document.getElementById('modalProjectId').value = projectId;
    document.getElementById('submitModal').classList.remove('hidden');
};

const submitForm = document.getElementById('submitForm');
if(submitForm) {
    submitForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const pId = document.getElementById('modalProjectId').value;
        const subUrl = document.getElementById('subUrl').value.trim();
        const subNotes = document.getElementById('subNotes').value.trim();

        toggleLoader('submitWorkBtn', true);

        try {
            await updateProjectStatus(pId, 'Under Review', {
                submissionUrl: subUrl,
                notes: subNotes
            });
            const project = projects.find(x => x.id === pId);
            if(project) project.status = 'Under Review';
            renderProjects();
            
            showToast('Work submitted for review!', 'success');
            document.getElementById('submitModal').classList.add('hidden');
            submitForm.reset();
        } catch (error) {
            showToast('Failed to submit work', 'error');
        } finally {
            toggleLoader('submitWorkBtn', false);
        }
    });
}

onAuthStateChanged(auth, (user) => {
    if (user) renderFreelancerProjects(user);
});
