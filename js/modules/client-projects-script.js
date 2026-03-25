import { initializeDashboard } from '../dashboard-loader.js';
import { getClientProjects, updateProjectStatus } from './projects.js';
import { createInvoice } from './invoices.js';
import { auth } from '../firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { showToast } from '../utils.js';

let projects = [];

const renderProjects = () => {
    const grid = document.getElementById('projects-grid');
    if (projects.length === 0) {
        grid.innerHTML = '<div class="empty-state card"><i class="fa-solid fa-list-check"></i><p>You have no active projects yet. Accept a proposal to begin!</p></div>';
        return;
    }

    grid.innerHTML = projects.map(p => `
        <div class="card" style="padding: 1.5rem;" id="proj-${p.id}">
            <div class="flex justify-between items-center mb-4">
                <div>
                    <h3 class="mb-1">${p.jobTitle}</h3>
                    <p class="text-muted text-sm font-bold">Freelancer: <span class="text-secondary">${p.freelancerName}</span></p>
                </div>
                <div style="text-align: right;">
                    <h3 class="text-accent mb-1">$${p.bidAmount}</h3>
                    <span class="badge ${p.status.toLowerCase().replace(' ', '-')}">${p.status}</span>
                </div>
            </div>
            
            ${p.status === 'Under Review' ? `
                <div class="mt-4 pt-4 flex gap-4" style="border-top: 1px solid var(--border);">
                    <button class="btn btn-primary" onclick="window.openReviewModal('${p.id}')">
                        <i class="fa-solid fa-magnifying-glass"></i> Review Submission
                    </button>
                </div>
            ` : p.status === 'Completed' ? `
                <div class="mt-4 pt-4" style="border-top: 1px solid var(--border);">
                    <p class="text-success font-bold text-sm"><i class="fa-solid fa-check-circle"></i> Project Completed. Invoice generated.</p>
                </div>
            ` : `
                <div class="mt-4 pt-4" style="border-top: 1px solid var(--border);">
                    <p class="text-muted text-sm italic"><i class="fa-solid fa-hourglass-half"></i> Waiting for freelancer to submit work...</p>
                </div>
            `}
        </div>
    `).join('');
};

const renderClientProjects = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData) return;
    document.getElementById('dashboard-content').classList.remove('hidden');

    try {
        projects = await getClientProjects(user.uid);
        renderProjects();
    } catch (error) {
        showToast('Failed to load projects', 'error');
    }
};

window.openReviewModal = (projectId) => {
    const p = projects.find(x => x.id === projectId);
    document.getElementById('modalProjectId').value = projectId;
    document.getElementById('subUrl').href = p.submissionUrl;
    document.getElementById('subUrl').textContent = p.submissionUrl;
    document.getElementById('subNotes').textContent = p.notes || "No additional notes provided.";
    document.getElementById('reviewModal').classList.remove('hidden');
};

window.finalizeAction = async (action) => {
    const pId = document.getElementById('modalProjectId').value;
    const project = projects.find(x => x.id === pId);
    
    try {
        if (action === 'Approve') {
            await updateProjectStatus(pId, 'Completed');
            // Core Spec: Automatically generate invoice when project is Completed
            await createInvoice(project);
            showToast('Project Completed! Invoice generated.', 'success');
        } else {
            await updateProjectStatus(pId, 'In Progress');
            showToast('Revision requested. Project is back in progress.', 'info');
        }
        
        project.status = action === 'Approve' ? 'Completed' : 'In Progress';
        renderProjects();
        document.getElementById('reviewModal').classList.add('hidden');
    } catch (error) {
        showToast('Failed to update project status', 'error');
    }
};

onAuthStateChanged(auth, (user) => {
    if (user) renderClientProjects(user);
});
