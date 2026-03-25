import { initializeDashboard } from '../dashboard-loader.js';
import { createJob } from './jobs.js';
import { getCategories } from './admin.js';
import { auth } from '../firebase-config.js';
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { showToast, toggleLoader } from '../utils.js';

const renderPostJob = async (user) => {
    const userData = await initializeDashboard(user);
    if (!userData) return;

    // Show content
    document.getElementById('dashboard-content').classList.remove('hidden');

    // Populate dynamic categories (simulated for simplicity, or fetched from DB)
    const catSelect = document.getElementById('jobCategory');
    const categories = getCategories();
    if(catSelect) {
        catSelect.innerHTML = '<option value="">Select a Category</option>';
        categories.forEach(c => {
            catSelect.innerHTML += `<option value="${c.name}">${c.name}</option>`;
        });
    }

    // Handle Form Submit
    const form = document.getElementById('postJobForm');
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const jobData = {
            title: document.getElementById('jobTitle').value.trim(),
            category: document.getElementById('jobCategory').value,
            budget: Number(document.getElementById('jobBudget').value),
            deadline: document.getElementById('jobDeadline').value,
            description: document.getElementById('jobDescription').value.trim(),
        };

        if (new Date(jobData.deadline) < new Date()) {
            showToast('Deadline cannot be in the past', 'error');
            return;
        }

        toggleLoader('submitJobBtn', true);

        try {
            await createJob(jobData);
            showToast('Job posted successfully!', 'success');
            form.reset();
        } catch (error) {
            console.error(error);
            showToast('Failed to post job.', 'error');
        } finally {
            toggleLoader('submitJobBtn', false);
        }
    });
};

onAuthStateChanged(auth, (user) => {
    if (user) renderPostJob(user);
});
